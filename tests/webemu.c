/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 Maker Hip (after tests/ui_test.c, Leo Kuroshita, Hugelton Instruments, and fm1-base's
 * web/emu/emu_web.c, Charles Vestal, MPL-2.0) */
/* The Burger firmware in the browser: the firmware's own UI (firmware/src/ui*.c), sequencer and sound sources
 * (the same files tests/ui_test.c builds on the host), against a simulated FM-1: a 240x240 screen in RAM, the
 * panel's buttons, keys and knobs as bits, and the audio taken block by block (fx.c mix_block). Built with Emscripten
 * by .github/workflows/firmware.yml (tools/build_emu.sh) into web/emu/; the page is fm1-base's (web/emu/).
 * The page reads the screen, lights and audio, and sends input, through the web_* exports below (the same names
 * as fm1-base's, so its page and worklet run as they are). Not in it: flash (no saved settings, projects or user
 * samples across a reload), USB, Bluetooth, MIDI, the second core. Native check: tests/webemu_check.c. */
#include <stddef.h>
#include <stdint.h>
#ifndef FELUCCA_CDC
#define FELUCCA_CDC 1
#endif
static uint32_t host_slots[3u * 0x14000u / 4u];
#define SMP_USER_XIP(k) ((const uint8_t *)host_slots + (k) * SMP_USER_SIZE)
#ifdef WEB_SHIM                                    /* WebAssembly: no processes (hostsim.c's multi-process renders are not run here) */
#include <unistd.h>
#define _SYS_WAIT_H
#define fork() (-1)
#define pipe(f) (-1)
#define waitpid(p, s, o) (-1)
#define WIFEXITED(x) 0
#define WEXITSTATUS(x) 0
#endif
#define main hostsim_main
#include "hostsim.c"
#undef main

/* ------------------------------------------------------------ HAL stubs (as tests/ui_test.c) --- */
#define FM1_NCOL 11u
static const int8_t FM1_KEYMAP[6][FM1_NCOL];
static uint8_t fm1_led[FM1_NCOL], fm1_led_dim[FM1_NCOL], fm1_led_breath[FM1_NCOL], fm1_led_mid[FM1_NCOL];
static uint32_t host_dim_lo;
static void fm1_led_dim_level(uint32_t lo) { host_dim_lo = lo; }
static int host_anim, host_idle, host_idle_glow;
static int fm1_led_anim_on(void) { return host_anim || host_idle; }
static void fm1_led_idle_start(uint32_t glow) { host_idle = 1; host_idle_glow = (int)glow; }
static int fm1_led_idle_on(void) { return host_idle; }
static void fm1_led_anim_stop(void) { host_anim = host_idle = 0; }
#define FM1_TICKS_PER_US 1u
static uint32_t host_ticks, host_pressed, host_notes;
static int32_t host_enc[7];
static uint32_t fm1_ticks(void) { return host_ticks; }
static uint32_t fm1_input_edges(int x) { uint32_t p = host_pressed; (void)x; host_pressed = 0; return p; }
static uint32_t fm1_input_note_edges(void) { uint32_t n = host_notes; host_notes = 0; return n; }
static int32_t host_enc_late[7];
static int32_t fm1_enc_take(uint32_t e)
{
    int32_t s = host_enc[e % 7u];
    host_enc[e % 7u] = host_enc_late[e % 7u];
    host_enc_late[e % 7u] = 0;
    return s;
}
static void (*host_wdt_hook)(void);
static void fm1_wdt_feed(void) { if (host_wdt_hook) host_wdt_hook(); }
static void fm1_irq_off(void) {}
static void fm1_irq_on(void) {}
static uint16_t host_screen[240 * 240];
static uint32_t host_blits;
static void host_put(uint32_t k, uint16_t v) { host_screen[k] = v; }
static void lcd_fill(uint32_t x, uint32_t y, uint32_t w, uint32_t h, uint16_t c)
{
    uint32_t i, j;
    for (j = 0; j < h && y + j < 240u; j++)
        for (i = 0; i < w && x + i < 240u; i++)
            host_put((y + j) * 240u + x + i, (uint16_t)((c >> 8) | (c << 8)));
}
static void lcd_sync(void) {}
static void lcd_power(uint32_t s) { (void)s; }
static void lcd_wake_now(void) {}
static uint32_t host_blit_rows;
static void lcd_blit(uint32_t x, uint32_t y, uint32_t w, uint32_t h, const uint16_t *p)
{
    uint32_t i, j;
    host_blit_rows += h;
    host_blits++;
    for (j = 0; j < h && y + j < 240u; j++)
        for (i = 0; i < w && x + i < 240u; i++)
            host_put((y + j) * 240u + x + i, p[j * w + i]);
}
static struct { uint32_t stage; } felucca_dbg;
#define FELUCCA_FLASH 0
#ifndef FELUCCA_VERSION
#define FELUCCA_VERSION "WEB"
#endif
#include "../firmware/src/gfx.c"
#include "../firmware/src/panel.c"
#include "../firmware/src/ui.c"
#include "../firmware/src/menu_items.c"
#include "../firmware/src/icons.c"
#include "../firmware/src/ui_graph.c"
#include "../firmware/src/ui_draw.c"
static void burger_app_rec(void) {}
static int burger_bounce_write(uint32_t k, uint32_t n, uint32_t div, uint32_t layer)
{
    (void)k; (void)n; (void)div; (void)layer;
    return -1;                                     /* (no flash to write a take to) */
}
#include "../firmware/src/ui_menu.c"
#include "../firmware/src/ui_input.c"
#include "../firmware/src/ui_layer.c"
#include "../firmware/src/upreset.c"
#include "../firmware/src/project.c"

/* main.c felucca_init, as tests/ui_test.c's ui_power_on: the eight tracks' default sounds and patterns */
static void web_power_on(void)
{
    uint32_t i;
    memset(trk, 0, sizeof trk);
    memset(&song, 0, sizeof song);
    memset(midi_lit_ms, 0, sizeof midi_lit_ms); midi_seen = 0;
    memset(&chain, 0, sizeof chain);
    chain_defaults(&chain_config);
    memset(&ui, 0, sizeof ui);
    page_over = 0;
    cin_left = cin_total = 0;
    memset(&nm, 0, sizeof nm);
    memset(&mom, 0, sizeof mom);
    proj_name[0] = 0;
    proj_cur = PROJ_NO_SLOT;
    memset(&favorites, 0, sizeof favorites);
    ml_off();
    memset(&undo, 0, sizeof undo);
    memset(&tk, 0, sizeof tk);
    memset(&clku, 0, sizeof clku);
    fop_op = fop_stg = 0;
    memset(pat_last, 0, sizeof pat_last);
    memset(pat_from, 0, sizeof pat_from);
    memset(proj_slot, 0, sizeof proj_slot);
    memset(up_bank, 0, sizeof up_bank);
    for (i = 0; i < G_COUNT; i++)
        song.g[i] = GP[i].def;
    undo_depth++;
    for (i = 0; i < NTRK; i++) {
        track_t *t = &trk[i];
        track_defaults(t);
        set_engine_of(t, TRK_DEF[i][0]);
        apply_preset_to(t, TRK_DEF[i][1]);
        t->engine = t->eng_req;
        track_defaults_steps(t);
        if (TRK_DEF[i][2])
            load_pat16(t, PATTERNS[TRK_DEF[i][2] - 1u].note, PATTERNS[TRK_DEF[i][2] - 1u].flags);
        pat_sig[i] = steps_sig(t);
        pat_last[i] = TRK_DEF[i][2];
    }
    undo_depth--;
    song.sel = 0;
    song.master_q12 = 2048;
    ui.home = 1;
    ui.force = 1;
    panel = PANEL_DEFAULT;
    transport_req = 0;
    panic_req = 0;
    mi_r = mi_w = midi_in_overflow = 0;
    memset(midi_sel_on, 0, sizeof midi_sel_on);
    memset(midi_ch, 0, sizeof midi_ch);
    memset(midi_owners, 0, sizeof midi_owners);
    memset(midi_bend_q8, 0, sizeof midi_bend_q8);
    memset(midi_bend_target, 0, sizeof midi_bend_target);
    memset(kb_chn, 0, sizeof kb_chn);
    memset(mchord, 0, sizeof mchord);
    memset(chord_last, 0, sizeof chord_last);
    perf_held = perf_act = kb_layer = perf_mask = 0;
    perf_latched = 0;
    memcpy((void *)perf_map, PF_DEF, sizeof PF_DEF);
    perf_remap = 0;
    memset(kb_fx, 0, sizeof kb_fx);
    perf_kill = 0;
    perf_mask = 1u << panel.btn[B_FX];
    kb_mask = layer_bits();
    perf_solo = 0;
    memset(&lys, 0, sizeof lys);
    perf_k[0] = perf_k[1] = perf_k[2] = perf_k[3] = 0;
    settings_hold = HOLD_DEF;
    fm1_in.buttons = fm1_in.notes = 0;
    memset(&motion, 0, sizeof motion);
    memset(motion_active, 0, sizeof motion_active);
    memset(motion_locked, 0, sizeof motion_locked);
    motion_base_valid = motion_full = 0;
    memset(snd_said, 0, sizeof snd_said);
    memset(&scrn, 0, sizeof scrn);
    scrn.idle = fm1_ms;
    kb_asleep = 0;
    panel_moved = 0;
}

/* ------------------------------------------------------------ the page's side --- */
#define WEB_EXPORT __attribute__((used, visibility("default")))
#define RING 4096u
static float ring[RING * 2u];
static uint32_t ring_w, ring_r, now_ms, ui_acc;
static uint32_t held_btn, held_keys, up_blk;      /* up_blk: samples left in the UI's 16 ms */
static int booted;
/* the page's button bits are the labels' (FX 0 .. OCT+ 13, fm1-base's panel); the firmware's are matrix ids (panel.btn) */
static uint32_t matrix_bits(uint32_t labels)
{
    uint32_t b, m = 0;
    for (b = 0; b < NB; b++)
        if (labels >> b & 1u)
            m |= 1u << panel.btn[b];
    return m;
}
static float out_l[1024], out_r[1024];

/* one millisecond of the device: the audio it makes (FS / 1000 samples, in CTL blocks), and the UI every 16 ms */
#define MS_FRAMES (FS / 1000u)
static void run_ms(void)
{
    static int32_t pend[2u * CTL];
    static uint32_t pn;                            /* samples of the block kept for the next ms */
    uint32_t need = MS_FRAMES, k;
    while (need) {
        if (pn == 0) {
            memset(pend, 0, sizeof pend);
            mix_block(pend, CTL);
            pn = CTL;
        }
        k = pn < need ? pn : need;
        for (uint32_t i = 0; i < k; i++) {
            uint32_t s = CTL - pn + i, r = (ring_w++ % RING) * 2u;
            ring[r] = (float)pend[2u * s] / 32768.0f;
            ring[r + 1u] = (float)pend[2u * s + 1u] / 32768.0f;
        }
        pn -= k;
        need -= k;
    }
    now_ms++;
    fm1_ms++;
    host_ticks += 1000u;
    if (++ui_acc >= 16u) {
        ui_acc = 0;
        fm1_in.buttons = matrix_bits(held_btn);
        fm1_in.notes = held_keys;
        ui_input();
        ui_draw();
    }
}

WEB_EXPORT void web_boot(void)
{
    if (booted)
        return;
    booted = 1;
    web_power_on();
    palette_set(settings.palette);
}
WEB_EXPORT float *web_out_l(void) { return out_l; }
WEB_EXPORT float *web_out_r(void) { return out_r; }
WEB_EXPORT void web_render(uint32_t n)
{
    uint32_t k;
    if (n > 1024u)
        n = 1024u;
    if (!booted)
        web_boot();
    while (ring_w - ring_r < n)
        run_ms();
    for (k = 0; k < n; k++) {
        uint32_t i = (ring_r++ % RING) * 2u;
        out_l[k] = ring[i];
        out_r[k] = ring[i + 1u];
    }
}
WEB_EXPORT void web_buttons(uint32_t m)
{
    host_pressed |= matrix_bits(m & ~held_btn);    /* (the edges the UI reads: a press between two frames is kept) */
    held_btn = m;
}
WEB_EXPORT void web_keys(uint32_t m)
{
    host_notes |= m & ~held_keys;
    held_keys = m;
}
WEB_EXPORT void web_key(uint32_t k, uint32_t vel, uint32_t press)
{
    (void)press;
    if (k >= 27u)
        return;
    if (vel) {
        host_notes |= 1u << k;
        held_keys |= 1u << k;
    } else
        held_keys &= ~(1u << k);
}
WEB_EXPORT void web_enc(int role, int32_t n)
{
    if (role >= 0 && role < (int)NE)
        host_enc[panel.enc[role]] += n * panel.dir[role];
}
WEB_EXPORT void web_master(uint32_t v) { song.master_q12 = v > 4096u ? 4096u : v; }
/* the lights: not drawn from the firmware's LED columns yet (the keys and buttons show only their own state) */
WEB_EXPORT uint32_t web_lit_buttons(void) { return 0; }
WEB_EXPORT uint32_t web_lit_keys(void) { return 0; }
WEB_EXPORT uint32_t web_dim_buttons(void) { return 0; }
WEB_EXPORT uint32_t web_dim_keys(void) { return 0; }
WEB_EXPORT uint32_t web_dim_ns(void) { return 0; }
WEB_EXPORT uint16_t *web_fb(void) { return host_screen; }
WEB_EXPORT uint32_t web_blits(void) { return host_blits; }
WEB_EXPORT uint32_t web_now(void) { return now_ms; }
WEB_EXPORT uint32_t web_cpu(void) { return 0; }
/* saved objects: none (no flash: the page's store is empty and stays so) */
WEB_EXPORT uint32_t web_nobj(void) { return 0; }
WEB_EXPORT uint32_t web_store_max(void) { return 0; }
WEB_EXPORT uint8_t *web_store(uint32_t obj) { (void)obj; return 0; }
WEB_EXPORT int web_store_len(uint32_t obj) { (void)obj; return -1; }
WEB_EXPORT void web_store_set_len(uint32_t obj, int n) { (void)obj; (void)n; }
WEB_EXPORT uint32_t web_store_writes(void) { return 0; }
/* the screen reader's exports (fm1-base's page and worklet call them): nothing said, nothing heard */
static uint8_t said_buf[16], sx_in[64];
WEB_EXPORT uint8_t *web_said_buf(void) { return said_buf; }
WEB_EXPORT uint32_t web_said_len(void) { return 0; }
WEB_EXPORT void web_said_clear(void) {}
WEB_EXPORT uint8_t *web_sysex_buf(void) { return sx_in; }
WEB_EXPORT void web_sysex(uint32_t n) { (void)n; }
WEB_EXPORT void web_reader(int on) { (void)on; }
