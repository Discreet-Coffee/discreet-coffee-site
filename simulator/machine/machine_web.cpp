// ============================================================================
//  A Discreet machine inside a web page: the real, whole firmware (repository Discreet_v2.0), with a simple model of the
//  boiler, the pump, the coffee, the water tank and the scale behind it. The model came from tools/virtual_machine in
//  Skorch's workspace (23 December 2026), fitted to his logged shots and OPV tests; the sockets are gone and the page
//  asks through vm_request() instead. See ../README.md.
// ============================================================================
#include <Arduino.h>
#include <HX711.h>
#include <WebServer.h>
#include <WiFi.h>
#include <dimmable_light.h>
#include <emscripten.h>
#include <max6675.h>

#include <algorithm>
#include <cmath>
#include <map>
#include <sstream>

#include "boiler.h"
#include "Discreet_V2.0.ino"
#include "faults.h"
#include "load_cell.h"
#include "pins.h"
#include "settings.h"

// ---------------------------------------------------------------- the world
struct World {
  // the person
  bool   switchOn = false;
  int    basket = 1;             // 0 none (portafilter out), 1 coffee, 2 blind
  bool   scale = true;           // a load cell is fitted and under the cup
  bool   thermo = true;          // the thermocouple is connected
  double grind = 0.19;           // how easily the coffee lets water through: g/s for each bar
  double soak = 27;              // grams of water that go in before the first drops
  double erode = 0;              // how much more easily, for every 10 g through it (0 = the same all the way)
  double wet = 0;                // how long the water takes to find its way through: bar times seconds before the first drops (0 = only the soak decides)
  double wetted = 0;
  double roomC = 22;
  double opvBar = 12.0;
  int    sensorStuck = -1;       // 0 to 4095: the pressure sensor says this whatever happens
  double pumpFactor = 0.95;      // this machine's pump against Skorch's
  double knockG = 0;             // someone leans on the scale
  double dripG = 2.0;            // the last drops, after the stop (1.7 to 3.4 g in his last 8 logged shots)
  bool   homeWifi = true;        // the home Wi-Fi "Home", password homepass1, is there
  // the machine
  double waterG = 2100;          // really in the tank
  double boilerC = 22, wallC = 22;   // the water, and the metal the thermocouple sits in
  bool   steamValve = false;     // the steam valve is open
  double groupG = 0;             // water in the group and the coffee
  double bar = 0, closedBar = 1;
  double cupG = 0, throughG = 0;
  double usedG = 0, dripping = 0;
  bool   heater = false, relay = false;
  int    power = 0;
} w;

// Fitted to Skorch's logged shots 9, 12 and 13 and his OPV tests: about 27 g go in before the first drops, at about 3 bar;
// after that each gram more is a bar more, and a blind basket climbs about 2.3 bar a second at power 150.
static double groupHoldsG() { return w.basket == 2 ? 15.0 : w.soak; }   // the space above the basket, and what the coffee soaks up
static double barAt(double g) {
  const double full = groupHoldsG(), part = g / full;
  if (part < 1.0) return 3.2 * pow(part, 1.8);
  return 3.2 + (g - full) / (w.basket == 2 ? 0.75 : 1.0);
}
// What the pump really moves, from his pump test (open flow at each power) and the flow into the cup in 13 logged shots:
// each bar takes about 3.75 of the pump's power away, and nothing moves at 18 bar.
static double openFlow(double power) {
  static const double t[][2] = {{100, 0}, {120, 2.33}, {130, 3.59}, {140, 4.61}, {150, 5.56}, {160, 6.40}, {170, 6.93}, {180, 7.37}, {190, 7.75}, {200, 8.03}, {220, 8.33}, {255, 8.35}};
  if (power <= 100) return 0;
  for (int i = 1; i < 12; i++) if (power <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (power - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
  return t[11][1];
}
static double realFlow() { return openFlow(w.power - 3.75 * w.bar) * std::max(0.0, 1.0 - w.bar / 18.0) * w.pumpFactor; }

static void physics(double dt) {                                        // seconds
  w.heater = pinLevels()[pins::kHeaterSsr] == HIGH;
  w.relay = pinModes()[pins::kValveRelay] == OUTPUT && pinLevels()[pins::kValveRelay] == (settings::active().valveRelayHigh ? HIGH : LOW);   // its jumper is always where the setting says (V2.4.8). No signal yet: off
  w.power = DimHistory::last();
  double flow = 0;
  if (w.switchOn && !w.relay) {
    flow = w.waterG > 0 ? realFlow() : 0;                               // an empty tank: the pump sucks air
    if (w.basket == 0) { w.bar = 0.25; flow = w.waterG > 0 ? realFlow() : 0; w.cupG += flow * dt; }
    else {
      double out = 0, back = 0;
      w.wetted += w.bar * dt;
      if (w.basket == 1 && w.groupG > 0.9 * groupHoldsG() && w.wetted >= w.wet) out = w.grind * (1 + w.erode * w.throughG / 10) * w.bar * std::min(1.0, (w.groupG / groupHoldsG() - 0.9) / 0.1);
      if (w.bar > w.opvBar) back = (w.bar - w.opvBar) * 6.0;            // the OPV sends the rest back to the tank
      w.groupG = std::max(0.0, w.groupG + (flow - out - back) * dt);
      if (w.waterG <= 0) w.groupG = std::max(0.0, w.groupG - 8 * dt);
      w.cupG += out * dt; w.throughG += out * dt;
      w.waterG += back * dt; w.usedG -= back * dt;
      w.bar = barAt(w.groupG); w.dripping = w.basket == 1 && w.throughG > 5 ? w.dripG : 0;
    }
    w.waterG = std::max(0.0, w.waterG - flow * dt);
    w.usedG += flow * dt;
    w.closedBar = w.bar;
  } else {                                                              // the 3-way valve lets the group empty into the drip tray
    w.groupG = 0;
    const double d = w.dripping * std::min(1.0, 2.2 * dt); w.dripping -= d; w.cupG += d;
    w.bar = std::max(0.0, w.bar - 40 * dt);
  }
  static Boiler b; static bool made = false; static double behind = 0;
  if (!made || w.boilerC != b.M - 8) { b.begin(w.wallC + 8, w.boilerC + 8); made = true; }      // at first, or set by hand
  for (behind += dt; behind >= Boiler::STEP; behind -= Boiler::STEP) b.step(w.heater, w.steamValve, flow * 4.19 / 1600.0);
  if (w.switchOn && !w.relay) { b.bar = std::min(12.0, w.bar); b.full = true; }                 // the group valve is open: the pump's pressure, or none
  w.boilerC = b.M - 8; w.wallC = b.B - 8; w.closedBar = b.bar;

  // what the firmware's sensors say
  ThermoFake::value() = w.thermo ? round((b.sensor() - 8 + settings::active().tempOffsetC) * 4) / 4 : NAN;     // steps of 0.25, a few seconds late, and the metal reads hotter than the water
  const double sensorBar = w.switchOn && !w.relay ? w.bar : (w.switchOn ? 0 : std::min(12.0, w.closedBar));
  analogValues()[pins::kPressureSensor] = w.sensorStuck >= 0 ? w.sensorStuck : std::max(0, std::min(4095, (int)(sensorBar / 12.0 * 4095 + (rand() % 9) - 4)));
  pinInputs()[pins::kDimmerSync] = w.switchOn ? ((fakeNow() % 10 != 9) ? 0 : 1) : 1;   // mains through the brew switch, seen by the dimmer
  HxFake::fitted() = w.scale;
  wifiUp() = w.homeWifi && !strcmp(settings::active().wifiSsid, "Home") && !strcmp(settings::active().wifiPassword, "homepass1");
  const double onScale = 180.0 + w.cupG + w.knockG;                     // a 180 g cup
  static int tares = 0; static double zero = 0;
  if (HxFake::tares() != tares) { tares = HxFake::tares(); zero = onScale; }           // the library's own tare, once at start-up
  HxFake::units() = (float)(onScale - zero + ((rand() % 11) - 5) * 0.01);              // and a little noise
}

// ---------------------------------------------------------------- the web server: the page asks here instead of over Wi-Fi
static WebServer* s_server = nullptr;
void WebServer::handleClient() { s_server = this; }

static std::string unescape(const std::string& s) {
  std::string o;
  for (size_t i = 0; i < s.size(); i++) {
    if (s[i] == '+') o += ' ';
    else if (s[i] == '%' && i + 2 < s.size()) { o += (char)strtol(s.substr(i + 1, 2).c_str(), nullptr, 16); i += 2; }
    else o += s[i];
  }
  return o;
}
static std::map<std::string, std::string> queryOf(const std::string& q) {
  std::map<std::string, std::string> m; std::stringstream ss(q); std::string p;
  while (std::getline(ss, p, '&')) { const size_t e = p.find('='); if (!p.empty()) m[unescape(p.substr(0, e))] = e == std::string::npos ? "" : unescape(p.substr(e + 1)); }
  return m;
}
static FakeResponse s_reply;
static std::string s_text;

extern "C" {
// Switches it on. The SD card is the folder /card in the module's own memory: the page puts the files there first.
EMSCRIPTEN_KEEPALIVE void vm_boot(double boilerC, double waterG, int startMs) {
  fakeState().root = "/card"; w.boilerC = w.wallC = boilerC; w.waterG = waterG; fakeNow() = startMs;
  FILE* f = fopen("/card/config.json", "r"); std::string c; if (f) { char b[2048]; const size_t n = fread(b, 1, sizeof(b), f); c.assign(b, n); fclose(f); }
  physics(0.001);
  wifiUp() = w.homeWifi && c.find("\"Home\"") != std::string::npos && c.find("\"homepass1\"") != std::string::npos;     // (the settings are read inside setup(), which also waits for the Wi-Fi)
  setup();
  loop();
}
// Lets this many milliseconds pass, one at a time, as on the ESP32
EMSCRIPTEN_KEEPALIVE void vm_run(int ms) {
  for (int i = 0; i < ms; i++) { fakeNow()++; physics(0.001); if (fakeNow() % 20 == 0) load_cell::step(fakeNow()); loop(); }
  if (DimHistory::v().size() > 100000) DimHistory::v().clear();
}
EMSCRIPTEN_KEEPALIVE int vm_request(const char* method, const char* target, const char* body, int size) {
  if (!s_server) return 0;
  const std::string t(target), m(method); const size_t q = t.find('?'); const std::string path = unescape(t.substr(0, q));
  const std::map<std::string, std::string> query = q == std::string::npos ? std::map<std::string, std::string>() : queryOf(t.substr(q + 1));
  std::map<String, String> headers; headers["Host"] = "discreet.local"; if (size) headers["Content-Type"] = "application/json"; s_server->testHeaders(headers);
  fakeRequestLocalIp() = IPAddress(192, 168, 1, 22);
  s_reply = s_server->request(m == "GET" ? HTTP_GET : m == "POST" ? HTTP_POST : m == "PUT" ? HTTP_PUT : HTTP_DELETE, path, std::map<String, String>(query.begin(), query.end()), String(body, size));
  return s_reply.code;
}
EMSCRIPTEN_KEEPALIVE const char* vm_reply() { return s_reply.body.data(); }
EMSCRIPTEN_KEEPALIVE int vm_reply_size() { return (int)s_reply.body.size(); }
EMSCRIPTEN_KEEPALIVE const char* vm_reply_type() { return s_reply.type.c_str(); }

// The person at the machine: "switch=1&basket=coffee&grind=0.19"
EMSCRIPTEN_KEEPALIVE void vm_set(const char* what) {
  for (const auto& kv : queryOf(what)) {
    const std::string& k = kv.first; const double v = atof(kv.second.c_str());
    if (k == "switch") { if (v != 0 && !w.switchOn) w.throughG = w.wetted = 0; w.switchOn = v != 0; }
    else if (k == "basket") w.basket = kv.second == "none" ? 0 : kv.second == "blind" ? 2 : 1;
    else if (k == "scale") w.scale = v != 0;
    else if (k == "thermo") w.thermo = v != 0;
    else if (k == "cup") w.cupG = v;
    else if (k == "tank") w.waterG = v;
    else if (k == "grind") w.grind = v;
    else if (k == "soak") w.soak = v;
    else if (k == "erode") w.erode = v;
    else if (k == "wet") w.wet = v;
    else if (k == "pump") w.pumpFactor = v;
    else if (k == "boiler") w.boilerC = w.wallC = v;
    else if (k == "opv") w.opvBar = v;
    else if (k == "sensor") w.sensorStuck = (int)v;
    else if (k == "knock") w.knockG = v;
    else if (k == "drip") w.dripG = v;
    else if (k == "steam") w.steamValve = v != 0;
    else if (k == "wifi") w.homeWifi = v != 0;
  }
}
// 0 time, 1 brew switch, 2 pump power, 3 bar, 4 grams in the cup, 5 boiler, 6 heater, 7 relay, 8 tank, 9 buzzer, 10 error, 11 own Wi-Fi, 12 water used, 13 steam valve, 14 the pressure in the boiler
EMSCRIPTEN_KEEPALIVE double vm_get(int what) {
  switch (what) {
    case 0: return fakeNow(); case 1: return w.switchOn; case 2: return w.power; case 3: return w.bar; case 4: return w.cupG; case 5: return w.boilerC; case 6: return w.heater; case 7: return w.relay;
    case 8: return w.waterG; case 9: return pinLevels()[pins::kBuzzer]; case 10: return (int)faults::current(); case 11: return wifiApOn(); case 12: return w.usedG;
    case 13: return w.steamValve; case 14: return w.closedBar;
  }
  return -1;
}
// How the buzzer went since a moment: "s" for a short beep, "l" for a long one
EMSCRIPTEN_KEEPALIVE const char* vm_beeps(int since) {
  s_text.clear(); bool on = false; uint32_t t0 = 0; for (const Edge& e : edges()) { if (e.t < (uint32_t)since) continue; if (e.level == 1) { on = true; t0 = e.t; } else if (on) { s_text += (e.t - t0 >= 500) ? 'l' : 's'; on = false; } } return s_text.c_str();
}
}
int main() { return 0; }
