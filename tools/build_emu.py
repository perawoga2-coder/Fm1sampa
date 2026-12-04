#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""The Burger firmware in the browser: tests/webemu.c (the firmware's own UI, sequencer and sound sources against a
simulated FM-1) compiled by Emscripten, and fm1-base's emulator page (web/emu/, MPL-2.0, Charles Vestal) around it.

    tools/build_emu.py OUTDIR      OUTDIR/index.html worklet.js app.wasm, and OUTDIR/../fonts (the page's fonts)
    tools/build_emu.py --gen       only the generated headers (build/gen)

Needs emcc (Emscripten 3.1.74, as STACK's emulator) and python3 for the generated headers (build/gen). Run by
.github/workflows/firmware.yml into site/webapp/emu/."""
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "build" / "gen"


def generate():
    GEN.mkdir(parents=True, exist_ok=True)
    t = ROOT / "tools"
    cmds = [["gen_aa_font.py", "ui_fonts.h", "--preset", "inter-tight"], ["gen_aa_icons.py", "ui_icons.h"],
            ["gen_aa_keycaps.py", "ui_keycaps.h"], ["gen_ui_palettes.py", "ui_palettes.h"],
            ["gen_tables.py", "felucca_tables.h"], ["gen_fm6_patches.py", "felucca_fm6.h"],
            ["gen_samples.py", "felucca_samples.h"], ["gen_adpcm.py", "felucca_adpcm.h"]]
    procs = [subprocess.Popen([sys.executable, str(t / c[0]), str(GEN / c[1]), *c[2:]], stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT, text=True) for c in cmds]
    bad = []
    for c, p in zip(cmds, procs):
        out = p.communicate()[0]
        if p.returncode:
            sys.stderr.write(out)
            bad.append(c[0])
    if bad:
        raise SystemExit("build_emu: " + ", ".join(bad) + " failed")


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    if sys.argv[1] == "--gen":                       # only the generated headers (the native check, tests/webemu_check.c)
        generate()
        return
    out = Path(sys.argv[1]).resolve()
    out.mkdir(parents=True, exist_ok=True)
    generate()
    version = (ROOT / "BURGER_VERSION").read_text().strip()
    inc = [f"-I{ROOT / d}" for d in ("firmware/hal", "firmware/bsp/chip", "firmware/bsp/boards/fm1", "firmware/src", "tests")]
    cmd = ["emcc", "-O2", "-w", "-DWEB_SHIM", f'-DFELUCCA_VERSION="{version}"', *inc, f"-I{GEN}", "--no-entry",
           "-sSTANDALONE_WASM", "-sSTACK_SIZE=1048576", "-sINITIAL_MEMORY=67108864", "-sFILESYSTEM=0",
           "-o", str(out / "app.wasm"), str(ROOT / "tests" / "webemu.c")]
    r = subprocess.run(cmd, capture_output=True, text=True)
    sys.stderr.write(r.stderr)
    if r.returncode:
        raise SystemExit("build_emu: the emulator did not compile (emcc)")
    web = ROOT / "web" / "emu"
    page = (web / "index.html").read_text()
    page = page.replace("{{NAME}}", "Burger firmware").replace("{{ID}}", "burger")
    page = page.replace("{{PANEL_JS}}", re.sub(r"^export\s+", "", (web / "fm1panel.js").read_text(), flags=re.M))
    (out / "index.html").write_text(page)
    shutil.copy(web / "worklet.js", out / "worklet.js")
    shutil.copytree(web / "fonts", out.parent / "fonts", dirs_exist_ok=True)
    print(f"emu: {out} ({(out / 'app.wasm').stat().st_size} B wasm, {version})")


main()
