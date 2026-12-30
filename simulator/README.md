# The machine in a web page

The real, whole firmware of the Discreet machine and the real program of its touchscreen, built with Emscripten so that they run in a browser. Behind the firmware is a small
model of the boiler, the pump, the coffee, the water tank and the scale, fitted to Skorch's logged shots (`machine/machine_web.cpp`). Nothing goes over a network: the
touchscreen and the machine's own web page ask the firmware directly, in the same page.

It only reads the two firmware repositories (`Discreet_v2.0`, `Screen_Discreet`), next to this one in Skorch's workspace. Never edit them from here.

| Folder | What |
|---|---|
| `machine/` | the firmware's stand-in world: `vm_boot`, `vm_run(ms)`, `vm_request(method, path, body)`, `vm_set("switch=1&grind=0.19")`, `vm_get(n)` |
| `screen/` | the touchscreen's stand-in board: a canvas of 1024 x 600, a finger, Wi-Fi that is always there. Its network task takes turns with the drawing (fibers) |
| `phone/` | the one file added to the machine's own web page, which sends its questions to the page around it |
| `art/` | photographs the 3D drawing of the machine (from the promo video) with every level of coffee: `node stills.cjs <three.js> <screen.png> <out> <ffmpeg>`, then copy the three `.webp` to `src/assets/sim/` and `art.json` to `src/data/sim-art.json` |
| `tests/` | the machine with no browser: `shot.mjs` pulls one, `breaks.mjs` breaks it ten ways, `steam.mjs` steams (`vm_set("steam=1")` opens the steam valve), `both.mjs` adds the touchscreen |

Build (about 3 minutes the first time, seconds after that), in WSL, with emsdk in `~/emsdk`:

    wsl bash -l /mnt/c/.../GIT/discreet-coffee-site/simulator/build.sh [machine] [screen] [phone]

After a firmware release put `CLEAN=1` in front of it: a changed header does not rebuild the files that use it, and a half-old build misbehaves in ways that look like faults in the firmware (30 December 2026: the valve never opened).

Each build goes to `public/sim/<name made from its content>/`, so browsers can keep it for good; delete the old folder it names. **After a firmware or touchscreen release: build,
run `tests/`, and look at a shot.** What the page promises about each accident is checked by `tests/journeys.spec.mjs`.

What is in it, and whose: the Discreet firmware and touchscreen (PolyForm Noncommercial, Skorch), LVGL 8.4.0 and its Montserrat font (MIT, OFL), ArduinoJson 7.4.3 (MIT), the Arduino PID
library (MIT). Their notices: `public/sim/LICENSES.txt`.
