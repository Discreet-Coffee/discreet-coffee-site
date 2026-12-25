#!/bin/bash
# Builds the simulator for the website from the two firmware repositories, which it only reads. In WSL (needs ~/emsdk):
#   wsl bash -l .../GIT/discreet-coffee-site/simulator/build.sh [machine] [screen] [phone]
# It expects Skorch's workspace round it: GIT/Discreet_V2.0, GIT/Screen_Discreet and libraries/. See README.md.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; SITE="$(cd "$HERE/.." && pwd)"; WS="$(cd "$SITE/../.." && pwd)"; PUB="$SITE/public/sim"; OUT="$HOME/.cache/discreet_web/out"; mkdir -p "$PUB" "$OUT"
export EMSDK_QUIET=1; source "$HOME/emsdk/emsdk_env.sh" > /dev/null 2>&1; WHAT="${*:-machine screen phone}"; JOBS="${JOBS:-6}"
run() { while [ "$(jobs -rp | wc -l)" -ge "$JOBS" ]; do wait -n || exit 1; done; "$@" & }
LINK="-sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=web,worker,node -sALLOW_MEMORY_GROWTH=1 -sFILESYSTEM=1 -sFORCE_FILESYSTEM=1 -sEXPORTED_RUNTIME_METHODS=ccall,cwrap,FS,HEAPU8,HEAPU16,UTF8ToString --no-entry"

if [[ " $WHAT " == *" machine "* ]]; then
  R="${MACHINE_REPO:-$WS/GIT/Discreet_V2.0}"; D="$R/Discreet_V2.0"; T="$R/tests"; L="$WS/libraries/discreet_libraries"; B="$HOME/.cache/discreet_web/machine"; mkdir -p "$B"
  INC="-I$HERE/machine -I$T -I$T/env_web -I$T/env_modules -I$L/ArduinoJson/src -I$L/PID -I$D"; FL="-std=gnu++17 -O2 -w $INC"
  for f in "$D"/*.cpp "$L/PID/PID_v1.cpp" "$HERE/machine/machine_web.cpp"; do o="$B/$(basename "$f" .cpp).o"; X=""; [ "$(basename "$f")" = PID_v1.cpp ] && X="-DARDUINO=10819"      # (ArduinoJson must not think it is on an Arduino)
    [ "$o" -nt "$f" ] && [ "$o" -nt "$HERE/machine/machine_web.cpp" ] && [ -z "$CLEAN" ] && continue; run em++ $FL $X -c "$f" -o "$o"; done; wait
  em++ -O2 "$B"/*.o $LINK -sEXPORT_NAME=makeMachine -o "$OUT/machine.js"
fi
if [[ " $WHAT " == *" screen "* ]]; then
  S="${SCREEN_REPO:-$WS/GIT/Screen_Discreet}"; U="$S/Screen_Discreet"; L="$WS/libraries/screen_libraries"; B="$HOME/.cache/discreet_web/screen"; mkdir -p "$B/lv"
  INC="-I$HERE/screen/stubs -I$L/lvgl -I$S/lvgl_settings -I$U -I$L/ArduinoJson/src"; FL="-O2 -w -DLV_CONF_INCLUDE_SIMPLE $INC"
  # the graphics library takes the longest, so it is kept until its settings change
  MARK="$(cat "$S/lvgl_settings/lv_conf.h" "$HERE/screen/stubs/lv_conf.h" "$L/lvgl/lvgl.h" | cksum) $FL"
  if [ ! -f "$B/liblvgl.a" ] || [ "$(cat "$B/mark" 2>/dev/null)" != "$MARK" ]; then
    (cd "$L/lvgl" && find src -name '*.c' | FLAGS="$FL" DIR="$B/lv" xargs -P "$JOBS" -I{} bash -c 'emcc $FLAGS -c "{}" -o "$DIR/$(echo "{}" | tr / _ | sed "s/\.c$/.o/")"') || exit 1
    emar rcs "$B/liblvgl.a" "$B"/lv/*.o; echo "$MARK" > "$B/mark"
  fi
  run emcc $FL -c "$U/screen_discreet_logo.c" -o "$B/logo.o"; run em++ -std=gnu++17 $FL -DARDUINO=10819 -c "$U/screen_discreet_ui.cpp" -o "$B/ui.o"
  run em++ -std=gnu++17 $FL -c "$U/screen_discreet_net.cpp" -o "$B/net.o"; run em++ -std=gnu++17 $FL -c "$HERE/screen/screen_web.cpp" -o "$B/screen_web.o"; wait
  em++ -O2 "$B"/{logo,ui,net,screen_web}.o "$B/liblvgl.a" $LINK -sASYNCIFY=1 -sASYNCIFY_IGNORE_INDIRECT=1 "-sASYNCIFY_ADD=['networkBegins(void*)','dynCall_vi']" -sASYNCIFY_STACK_SIZE=65536 -sEXPORT_NAME=makeScreen -o "$OUT/screen.js"
fi
if [[ " $WHAT " == *" phone "* ]]; then
  # the machine's own web page, as it is on its SD card. Only what git knows (never his own config.json), and one line added: its questions go to the page around it
  R="${MACHINE_REPO:-$WS/GIT/Discreet_V2.0}"; mkdir -p "$PUB/phone"
  for f in $(git -C "$R" ls-files sdcard | grep -vE 'config\.json|/profiles/'); do tr -d '\r' < "$R/$f" > "$PUB/phone/$(basename "$f")"; done; cp "$R"/sdcard/*.png "$PUB/phone/"
  for f in "$PUB"/phone/*.html; do sed -i '0,/<head>/s||<head>\n  <meta name="robots" content="noindex">\n  <script src="bridge.js"></script>|' "$f"; done; sed -i 's|href="/wall.png"|href="wall.png"|' "$PUB"/phone/*.html; cp "$HERE/phone/bridge.js" "$PUB/phone/"
fi
# each build in a folder named after what is in it, so that browsers can keep it for good and never mix two of them; the pages find it through src/data/sim.json
node="$HOME/npm_tool/node22/bin/node"; "$node" "$HERE/publish.mjs" "$OUT" "$PUB" "$SITE/src/data/sim.json" "$WS/GIT"
