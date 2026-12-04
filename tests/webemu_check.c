/* SPDX-License-Identifier: GPL-3.0-only */
/* Native check of tests/webemu.c (the browser build's glue): boot, the screen draws, PLAY makes sound, a key makes
 * sound, a knob changes the screen. usage: webemu_check [OUT.ppm] */
#include <stdio.h>
#define main webemu_unused_main
#include "webemu.c"
#undef main
static int fails;
static void ck(const char *w, int ok) { printf("webemu: %-60s %s\n", w, ok ? "ok" : "FAIL"); fails += !ok; }
static uint32_t shash(void) { uint32_t h = 2166136261u, i; for (i = 0; i < 240u * 240u; i++) h = (h ^ host_screen[i]) * 16777619u; return h; }
static double energy(uint32_t ms)
{
    double e = 0; uint32_t done = 0;
    while (done < ms * 48u) { web_render(512); for (uint32_t i = 0; i < 512u; i++) e += out_l[i] * out_l[i] + out_r[i] * out_r[i]; done += 512u; }
    return e;
}
int main(int argc, char **argv)
{
    uint32_t h0, nonbg = 0, i;
    double e;
    web_master(4096);
    web_boot();
    e = energy(300);
    ck("boot: no sound while stopped", e < 1e-3);
    for (i = 0; i < 240u * 240u; i++) nonbg += host_screen[i] != host_screen[0];
    ck("boot: the screen is drawn (not one colour)", nonbg > 2000u);
    h0 = shash();
    web_buttons(1u << B_PLAY); energy(40); web_buttons(0);
    e = energy(2000);
    ck("PLAY: the default patterns make sound", e > 1.0);
    ck("PLAY: the screen changes", shash() != h0);
    web_buttons(1u << B_PLAY); energy(40); web_buttons(0);
    energy(1500);
    e = energy(500);
    ck("PLAY again: stops (the tails die out)", e < 1.0);
    web_key(7, 100, 0); e = energy(400); web_key(7, 0, 0);
    ck("a key makes sound", e > 0.01);
    h0 = shash();
    web_enc(3, 3); energy(100);
    ck("a knob turn changes the screen", shash() != h0);
    if (argc > 1) {
        FILE *f = fopen(argv[1], "wb");
        fprintf(f, "P6\n240 240\n255\n");
        for (i = 0; i < 240u * 240u; i++) {
            uint16_t p = host_screen[i];
            putc((p >> 11) * 255 / 31, f); putc(((p >> 5) & 63) * 255 / 63, f); putc((p & 31) * 255 / 31, f);
        }
        fclose(f);
    }
    return fails ? 1 : 0;
}
