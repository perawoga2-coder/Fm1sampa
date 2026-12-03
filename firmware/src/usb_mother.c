/* SPDX-License-Identifier: GPL-3.0-only
 * Burger Studio bs20: MENU > AUDIO > USB MODE, SLAVE or MOTHER.
 * SLAVE (the start, every power-on; never saved): the USB port is a device, as always. MOTHER: the port is a MIDI host
 * (bsp/chip/usb_host.c, docs/USB_HOST.md) and this FM-1 leads the device on it, for example a second FM-1 on SLAVE: its
 * Clock, Start and Stop go out (24 per quarter, from the song tempo, only on the internal clock), and so do the
 * sequencer's notes (seq.c midi_out_event: the MIDI channel of the track). A clock that comes from the device
 * is not followed (seq.c): the MOTHER leads. The FM-1 gives the port no power: a powered hub or adapter. While it is a
 * MOTHER there is no computer on the port (USB audio, the serial console and the editor wait for SLAVE). */
#if !FELUCCA_USB_HOST                                  /* (a build without the BSP's host mode, the host tests: always a device) */
static uint32_t usb_host_active(void) { return 0; }
#endif
static uint8_t usb_mode;                               /* 0 SLAVE, 1 MOTHER (MENU > AUDIO > USB MODE) */
static uint32_t mother_acc;                            /* sample counts towards the next clock pulse (x 24) */
static uint8_t mother_first;                           /* the Start's first pulse goes out with step 0 */

static void mother_send(uint32_t status)               /* one real-time byte, USB-MIDI "single byte" event on cable 0 */
{
    if (usb_host_active())
        (void)midi_out_try(0x0Fu | status << 8);
}
/* Start / Stop from seq_start / seq_stop: only on the internal clock (an external one leads) */
static void mother_transport(uint32_t status)
{
    if (song.g[G_CLOCK] || !usb_host_active())
        return;
    mother_acc = 0;
    mother_first = status == 0xFAu;
    mother_send(status);
}
/* n samples were rendered: the pulses that fall in them, 24 per quarter of the song tempo (beat = samples per quarter) */
static void mother_clock_block(uint32_t n, uint32_t beat)
{
    if (!song.playing || song.g[G_CLOCK] || !usb_host_active() || !beat) {
        mother_acc = 0;
        mother_first = 0;
        return;
    }
    if (mother_first) {                                /* the first pulse right after Start, with step 0 */
        mother_first = 0;
        mother_send(0xF8u);
    }
    mother_acc += n * 24u;
    while (mother_acc >= beat) {
        mother_acc -= beat;
        mother_send(0xF8u);
    }
}
#if FELUCCA_USB_HOST && !defined(MOTHER_TEST)
static void ui_message(const char *s);                 /* (ui.c) */
/* All Notes Off on the 16 channels, to a device that has just come (or an old session's notes: the BSP drops
 * its queue but cannot know the notes) */
static void mother_quiet(void)
{
    uint32_t ch;
    if (midi_out_room() < 16u)
        return;
    for (ch = 0; ch < 16u; ch++)
        (void)midi_out_try(0x0Bu | (0xB0u | ch) << 8 | 123u << 16);
}
/* every main-loop pass, before usb_retry (the BSP's contract) */
static void usb_mother_service(uint32_t now)
{
    uint32_t msg;
    if ((usb_host_active() != 0u) != (usb_mode != 0u))
        usb_host_switch(usb_mode);
    usb_host_task(now);
    msg = usb_host_message();
    switch (msg) {
    case UH_MSG_ON: ui_message("USB: MOTHER (HOST)"); break;
    case UH_MSG_OFF: ui_message("USB: SLAVE (DEVICE)"); break;
    case UH_MSG_MIDI: mother_quiet(); ui_message("MOTHER: DEVICE READY"); break;
    case UH_MSG_NOMIDI: ui_message("NOT A MIDI DEVICE"); break;
    case UH_MSG_LOW: ui_message("LOW-SPEED: NOT USED"); break;
    case UH_MSG_LOST: ui_message("MOTHER: DEVICE LOST"); break;
    default: break;
    }
}
#endif
