/* SPDX-License-Identifier: GPL-3.0-only
 * bs23: mirror.c (FM MONITOR). The frames it puts in the ring are decoded the way Burger Studio's MirrorCodec does (unpack
 * 7-bit, header, sum, the pixel code, seq) onto a "viewer" screen, and the viewer is compared with the panel's pixels:
 * blits (full-width, partial, narrow), fills, the same drawing twice (skipped), a full ring (dropped, redrawn, the viewer
 * converges), the request / keep-alive / timeout / second host, and the hello. Stubs for the BSP. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#define MIRROR_TEST 1
#define FELUCCA_USB_HOST 0
#define MRQ 4096u

static uint8_t mirror_on;
static uint32_t now_ms;
static uint8_t ring[MRQ];
static uint32_t rw, rr;
static int link_id = 1, busy, redraws;
static uint32_t ctl_n, ctl_len[64];
static uint8_t ctl_buf[64][64];
static uint32_t mr_now(void) { return now_ms; }
static uint32_t mr_free(void) { return MRQ - (rw - rr); }
static void mr_put(const uint8_t *p, uint32_t n) { for (uint32_t i = 0; i < n; i++) ring[(rw + i) % MRQ] = p[i]; rw += n; }
static int mr_link(void) { return link_id; }
static int mr_busy(void) { return busy; }
static int mr_ctl_send(const uint8_t *p, uint32_t n) { if (ctl_n < 64 && n <= 64) { memcpy(ctl_buf[ctl_n], p, n); ctl_len[ctl_n++] = n; } return 0; }
static void mr_redraw(void) { redraws++; }
static void mr_pump(void) { now_ms++; }   /* (time passes while a frame waits for room) */
#include "../firmware/src/mirror.c"

static int fails;
static int autodrain = 1;                          /* the host takes frames as they come (a USB cable keeps up) */
#define CHECK(c, ...) do { if (!(c)) { fails++; printf("FAIL line %d: ", __LINE__); printf(__VA_ARGS__); printf("\n"); } } while (0)

/* the panel (what lcd_blit / lcd_fill drew: byte-swapped RGB565 as stored) and the viewer (plain RGB565) */
static uint16_t panel[240][240], viewer[240][240];
static uint32_t viewer_seq, seq_gaps, bad_frames, rects_seen, fills_seen;

static uint32_t unpack7(const uint8_t *in, uint32_t n, uint8_t *out)
{
    uint32_t acc = 0, nb = 0, o = 0, i;
    for (i = 0; i < n; i++) { acc |= (uint32_t)in[i] << nb; nb += 7; while (nb >= 8) { out[o++] = (uint8_t)acc; acc >>= 8; nb -= 8; } }
    return o;
}
static uint16_t sw(uint16_t v) { return (uint16_t)(v >> 8 | v << 8); }
/* the codec, as the viewer's: one rect body */
static int decode_rect(const uint8_t *b, uint32_t n)
{
    uint32_t x = b[0], y = b[1], w = b[2], h = b[3], seq = b[4], i = 5, px = 0, total = w * h, cur = 0, cache[64] = {0};
    if (seq != (viewer_seq & 255u)) seq_gaps++;
    viewer_seq = seq + 1u;
    while (i < n && px < total) {
        uint32_t c = b[i++], cnt;
        if (!(c & 0x80u)) cnt = c + 1u;
        else if (!(c & 0x40u)) { cur = cache[c & 63u]; cnt = 1; }
        else { cnt = (c & 63u) + 1u; cur = (uint32_t)b[i] << 8 | b[i + 1]; i += 2; cache[MR_HASH(cur)] = cur; }
        while (cnt-- && px < total) { viewer[y + px / w][x + px % w] = (uint16_t)cur; px++; }
    }
    return px == total && i == n;
}
static void drain(void)
{
    while (rr != rw) {
        uint8_t wire[1500], msg[1500];
        uint32_t n = 0, d, s = 0, i;
        if (ring[rr % MRQ] != 0xF0) { bad_frames++; rr = rw; return; }
        rr++;
        while (ring[rr % MRQ] != 0xF7) wire[n++] = ring[rr++ % MRQ];
        rr++;
        d = unpack7(wire, n, msg);
        if (d < 7 || msg[0] != 0 || msg[1] != 0x59) { bad_frames++; continue; }
        {
            uint32_t len = msg[3] | msg[4] << 8 | msg[5] << 16;
            if (len + 7u != d) { bad_frames++; continue; }
            for (i = 6; i + 1 < d; i++) s += msg[i];
            if ((uint8_t)~s != msg[d - 1]) { bad_frames++; continue; }
            if (msg[2] == MR_RECT) { rects_seen++; if (!decode_rect(msg + 6, len)) bad_frames++; }
            else if (msg[2] == MR_FILL) {
                uint32_t x = msg[6], y = msg[7], w = msg[8], h = msg[9], yy, xx;
                fills_seen++;
                if (msg[10] != (viewer_seq & 255u)) seq_gaps++;
                viewer_seq = msg[10] + 1u;
                for (yy = y; yy < y + h; yy++) for (xx = x; xx < x + w; xx++) viewer[yy][xx] = (uint16_t)(msg[11] << 8 | msg[12]);
            } else bad_frames++;
        }
    }
}
static int same(void)
{
    int bad = 0;
    for (int y = 0; y < 240; y++) for (int x = 0; x < 240; x++) bad += viewer[y][x] != sw(panel[y][x]);
    return bad;
}
/* what lcd_blit / lcd_fill do: the panel, then the mirror */
static void blit(uint32_t x, uint32_t y, uint32_t w, uint32_t h, const uint16_t *px)
{
    for (uint32_t r = 0; r < h && y + r < 240; r++) for (uint32_t c = 0; c < w && x + c < 240; c++) panel[y + r][x + c] = px[r * w + c];
    if (mirror_on) mirror_blit(x, y, w, h, px);
    if (autodrain) drain();
}
static void fill(uint32_t x, uint32_t y, uint32_t w, uint32_t h, uint16_t c)
{
    if (x + w > 240) w = 240 - x;
    if (y + h > 240) h = 240 - y;
    for (uint32_t r = y; r < y + h; r++) for (uint32_t k = x; k < x + w; k++) panel[r][k] = sw(c);
    if (mirror_on) mirror_fill(x, y, w, h, c);
    if (autodrain) drain();
}
static uint32_t rng = 12345;
static uint32_t rnd(void) { rng = rng * 1664525u + 1013904223u; return rng >> 8; }
/* a UI-like screen: a background, text-like noise in a few colours, a bar */
static void draw_screen_x(uint32_t variant, int bg)
{
    static uint16_t buf[240 * 16];
    if (bg)
        fill(0, 0, 240, 240, 0x0841);
    for (uint32_t band = 0; band < 15; band++) {
        for (uint32_t i = 0; i < 240 * 16; i++) {
            uint32_t r = rnd();
            buf[i] = (r & 7) < 5 ? sw(0x0841) : (r & 7) == 5 ? sw(0xFFFF) : sw((uint16_t)(0x07E0 + variant));
        }
        blit(0, band * 16, 240, 16, buf);
    }
}
static void draw_screen(uint32_t variant) { draw_screen_x(variant, 1); }

int main(void)
{
    uint16_t buf[240 * 40];
    now_ms = 1000;

    /* off: nothing is drawn into the ring (the hook is not called: lcd.c tests mirror_on) */
    fill(0, 0, 240, 240, 0x1234);
    CHECK(rw == 0, "nothing sent while off");

    /* a request: on, the hello (version, on, 239, 239), the screen asked again */
    mirror_cmd(1);
    CHECK(mirror_on == 1, "on after request 1");
    CHECK(ctl_n == 1, "one hello");
    {
        uint8_t msg[64];
        uint32_t n = unpack7(ctl_buf[0] + 1, ctl_len[0] - 2, msg);
        CHECK(ctl_buf[0][0] == 0xF0 && ctl_buf[0][ctl_len[0] - 1] == 0xF7, "hello framed");
        CHECK(n >= 11 && msg[1] == 0x59 && msg[2] == 0x50 && msg[3] == 4, "hello header");
        CHECK(msg[6] == MR_VERSION && msg[7] == 1 && msg[8] == 239 && msg[9] == 239, "hello body %u %u %u %u", msg[6], msg[7], msg[8], msg[9]);
    }
    mirror_step();
    CHECK(redraws == 1, "the UI is asked to draw everything: %d", redraws);

    /* the UI draws: the viewer ends up with exactly the panel */
    draw_screen(0);
    drain();
    CHECK(bad_frames == 0, "no bad frame (%u)", bad_frames);
    CHECK(seq_gaps == 0, "seq in order (%u gaps)", seq_gaps);
    CHECK(same() == 0, "the viewer equals the panel after the first screen: %d pixels differ", same());
    CHECK(rects_seen > 0 && fills_seen > 0, "rects and fills seen (%u, %u)", rects_seen, fills_seen);

    /* the same bands drawn again (a UI that redraws what did not change): the viewer has them, nothing is sent */
    { uint32_t b0 = mr.bytes; rng = 12345; draw_screen_x(0, 0); drain(); CHECK(same() == 0, "same after a repeat");
      CHECK(mr.bytes - b0 == 0, "a repeated screen sends nothing: %u bytes", mr.bytes - b0); }

    /* a few narrow changes (a playhead), partial blits (x > 0): the viewer follows */
    for (uint32_t i = 0; i < 40 * 14; i++) buf[i] = sw((uint16_t)(0xF800 + (i & 3)));
    blit(100, 50, 14, 40, buf);
    blit(5, 200, 30, 20, buf);
    fill(10, 10, 60, 12, 0xABCD);
    fill(230, 230, 40, 40, 0x1111);                    /* clipped by the caller (lcd_fill) in the firmware; here too */
    drain();
    CHECK(same() == 0, "same after narrow and partial draws: %d", same());
    CHECK(seq_gaps == 0 && bad_frames == 0, "still in order");

    /* a full ring: the frames are dropped, rows go dirty, the UI is asked again, the viewer converges */
    {
        uint32_t d0 = mr.drops;
        int r0;
        busy = 0;
        autodrain = 0;
        rng = 777; draw_screen(1);                     /* never drained: the ring fills (MRQ 4096) */
        CHECK(mr.drops > d0, "some frames dropped when the ring is full (%u)", mr.drops - d0);
        drain();                                       /* the host takes what is there */
        CHECK(seq_gaps == 0, "dropped frames are not sent, so seq has no gap here (%u)", seq_gaps);
        r0 = redraws;
        now_ms += 100;
        mirror_step();
        CHECK(redraws == r0 + 1, "dirty rows ask for a redraw");
        autodrain = 1;
        rng = 777; draw_screen(1);                     /* the UI draws again, the host keeping up */
        drain();
        for (int pass = 0; pass < 6 && same(); pass++) { now_ms += 100; mirror_step(); rng = 777; draw_screen(1); drain(); }
        CHECK(same() == 0, "the viewer converges after drops: %d pixels differ", same());
    }

    /* busy (suspended): nothing goes in, the rows are dirty for later */
    {
        uint32_t w0 = rw;
        busy = 1;
        fill(0, 0, 240, 240, 0x2222);
        CHECK(rw == w0, "nothing sent while busy");
        busy = 0;
        now_ms += 100; mirror_step();
        fill(0, 0, 240, 240, 0x2222);
        drain();
        CHECK(same() == 0, "same after busy ended");
    }

    /* keep-alive, then the timeout, a new host, off */
    now_ms += 5000; mirror_cmd(1); mirror_step();
    CHECK(mirror_on == 1, "the keep-alive holds it on");
    now_ms += 5000; mirror_step();
    CHECK(mirror_on == 1, "5 s after the keep-alive: still on");
    now_ms += 2000; mirror_step();
    CHECK(mirror_on == 0, "6 s without a request: off");
    mirror_cmd(1);
    CHECK(mirror_on == 1, "asked again: on");
    link_id = 2; mirror_step();
    CHECK(mirror_on == 0, "the cable replugged (another link): off");
    link_id = -1; { uint32_t n = ctl_n; mirror_cmd(1); CHECK(mirror_on == 0 && ctl_n == n, "no USB: a request is ignored"); }
    link_id = 3; mirror_cmd(1); mirror_cmd(0);
    CHECK(mirror_on == 0, "request 0: off");

    /* refresh (2): the whole screen asked for again */
    link_id = 3; mirror_cmd(1); { int r0 = redraws; mirror_cmd(2); now_ms += 100; mirror_step(); CHECK(redraws == r0 + 1, "refresh asks for a redraw"); }

    /* memory: the buffers the firmware keeps for this */
    printf("mirror buffers: seg %zu, mh %zu, msg %zu, wire %zu, state %zu = %zu bytes (+ ring %u)\n", sizeof mr_seg, sizeof mr_mh, sizeof mr_msg,
           sizeof mr_wire, sizeof mr, sizeof mr_seg + sizeof mr_mh + sizeof mr_msg + sizeof mr_wire + sizeof mr, MRQ);
    if (fails) { printf("mirror_test: %d FAILED\n", fails); return 1; }
    printf("mirror_test: ok (%u frames, %u bytes, %u drops, %u skipped rows)\n", mr.frames, mr.bytes, mr.drops, mr.skipped);
    return 0;
}
