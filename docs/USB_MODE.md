# USB MODE (Burger firmware bs20)

MENU > AUDIO > USB MODE: SLAVE or MOTHER. It is not saved: every power-on starts as SLAVE.

- **SLAVE** (the start): the USB port is a device, as always. A tablet or computer (Burger Studio) leads it.
- **MOTHER**: the port is a MIDI host (felucca-bsp `docs/USB_HOST.md`) and this FM-1 leads the MIDI device on it, for
  example a second FM-1 on SLAVE. It sends Clock (24 per quarter, from the song tempo), Start and Stop, and the
  sequencer's notes (the MIDI channel of each track). A clock that comes from the device is not followed.
  Clock goes out only on the internal clock (CLK INT); on an external clock the MOTHER does not lead.

The FM-1 gives the port no power: use a powered hub or adapter. The screen says `MOTHER: DEVICE READY`,
`NOT A MIDI DEVICE`, `LOW-SPEED: NOT USED` or `MOTHER: DEVICE LOST`.

While it is a MOTHER there is no computer on the port: USB audio, the serial console, the editor and Burger Studio wait
until USB MODE is back to SLAVE. Not tested on two FM-1s yet.

Code: `firmware/src/usb_mother.c`; test: `tests/mother_test.c`.
