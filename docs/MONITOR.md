# FM MONITOR (Burger firmware bs23)

Burger Studio (3.70 and later: Home > FM MONITOR) shows the FM-1's own screen over the USB cable.

- **SLAVE only.** The USB port must be the device (MENU > AUDIO > USB MODE: SLAVE, the start). As MOTHER the port is the host and nothing is sent.
- **Off until the app asks.** The app sends a request about every 2 s (the firmware stops by itself after 6 s without one, or when the cable is pulled or another host asks). While off it costs only a flag test in `lcd_blit` and `lcd_fill`.
- **The music comes first.** The frames go in their own ring (`mr_q`, 4 KB), sent after the notes, the clock and the SysEx. A frame that finds it full is dropped; the rows are marked and the UI is asked to draw again (`ui.force`). What the app already has is not sent again (a hash per row; fm1-base keeps 8 a row, Burger's RAM has room for one, so a row that changed anywhere is sent whole).
- **Nothing is written to the flash**, nothing on the FM-1 changes, and the update (M-UPGRADE) ends the monitor first.
- **Not in bs23:** the panel remote, the input reports (cmd 0x53) and the events mode of fm1-base's mirror: Burger Studio does not use them.

The format is fm1-base's (`device/mirror.c`, MPL-2.0, Charles Vestal; see STACK's `docs/PROTOCOL.md`, "FM MONITOR"): `F0 pack7(00 59 cmd len24 body ~sum8) F7`, cmd 0x50 request / hello, 0x51 rect (run-length RGB565), 0x52 fill. `firmware/src/mirror.c` is that file cut down; it keeps its MPL-2.0 header, and a changed copy is published under MPL-2.0 (it is, here). The rest of the repository keeps its own licences.

Tests: `tests/mirror_test.c` (decodes the frames the way the app's codec does and compares them with the panel: blits, fills, repeats skipped, a full ring, keep-alive, timeout, a second host). Not tested here: the real USB cable and Burger Studio on a tablet.
