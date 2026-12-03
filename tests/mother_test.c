/* SPDX-License-Identifier: GPL-3.0-only
 * bs20: usb_mother.c's clock and transport (MOTHER): 24 pulses per quarter at the song tempo, Start with the first pulse,
 * Stop; nothing as a SLAVE, on an external clock, or while stopped. Stubs for the BSP and the song. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#define MOTHER_TEST 1
#define FELUCCA_USB_HOST 1
enum { G_CLOCK = 0, G_COUNT };
static struct { int16_t g[G_COUNT]; uint8_t playing; } song;
static uint32_t host_on;
static uint32_t out_pkt[4096], out_n;
static uint32_t usb_host_active(void) { return host_on; }
static int midi_out_try(uint32_t p) { if (out_n < 4096) out_pkt[out_n++] = p; return 1; }
#include "../firmware/src/usb_mother.c"

static int fails;
#define CHECK(c, ...) do { if (!(c)) { fails++; printf("FAIL line %d: ", __LINE__); printf(__VA_ARGS__); printf("\n"); } } while (0)
static uint32_t count(uint32_t status) { uint32_t i, n = 0; for (i = 0; i < out_n; i++) n += out_pkt[i] == (0x0Fu | status << 8); return n; }
static void run(uint32_t samples, uint32_t block, uint32_t beat)
{
    uint32_t done;
    for (done = 0; done < samples; done += block) mother_clock_block(block, beat);
}
int main(void)
{
    uint32_t beat = 22050;                          /* 120 BPM at 44.1 kHz */
    /* MOTHER, playing, internal clock: Start, 24 pulses a quarter (+ the first), Stop */
    host_on = 1; song.playing = 1; song.g[G_CLOCK] = 0; out_n = 0;
    mother_transport(0xFAu);
    run(beat * 4u, 64u, beat);                      /* 4 quarters */
    CHECK(count(0xFA) == 1, "Start %u", count(0xFA));
    CHECK(out_pkt[0] == (0x0Fu | 0xFAu << 8), "Start is the first event");
    CHECK(count(0xF8) == 4u * 24u + 1u, "pulses in 4 quarters: %u (96 + the first)", count(0xF8));
    song.playing = 0; mother_transport(0xFCu);
    CHECK(count(0xFC) == 1, "Stop %u", count(0xFC));
    { uint32_t n = out_n; run(beat * 2u, 64u, beat); CHECK(out_n == n, "nothing after Stop"); }
    /* a tempo change: 60 BPM (beat 44100): half the pulses a second, 24 a quarter still */
    out_n = 0; song.playing = 1; mother_transport(0xFAu); run(44100u * 2u, 100u, 44100u);
    CHECK(count(0xF8) == 2u * 24u + 1u, "60 BPM, 2 quarters: %u", count(0xF8));
    /* SLAVE: nothing at all */
    host_on = 0; out_n = 0; mother_transport(0xFAu); run(beat * 2u, 64u, beat); song.playing = 0; mother_transport(0xFCu);
    CHECK(out_n == 0, "SLAVE sends %u events", out_n);
    /* MOTHER, external clock: nothing (the clock leads) */
    host_on = 1; song.g[G_CLOCK] = 1; song.playing = 1; out_n = 0; mother_transport(0xFAu); run(beat, 64u, beat);
    CHECK(out_n == 0, "external clock sends %u events", out_n);
    /* MOTHER, internal clock, stopped: no pulses */
    song.g[G_CLOCK] = 0; song.playing = 0; out_n = 0; run(beat, 64u, beat);
    CHECK(out_n == 0, "stopped sends %u events", out_n);
    /* big block, high tempo (300 BPM: beat 8820): the pulses of a block all go out */
    song.playing = 1; out_n = 0; mother_transport(0xFAu); run(8820u * 8u, 512u, 8820u);
    CHECK(count(0xF8) >= 8u * 24u && count(0xF8) <= 8u * 24u + 2u, "300 BPM, 8 quarters: %u", count(0xF8));
    printf(fails ? "mother_test: %d FAILED\n" : "mother_test: ok\n", fails);
    return fails != 0;
}
