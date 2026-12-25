// ============================================================================
//  The Discreet touchscreen inside a web page: its real pages and its real network code (repository Screen_Discreet),
//  drawn into a picture of 1024 x 600 that the page shows. What it asks the machine goes to the machine in the same
//  page. See ../README.md.
// ============================================================================
#include <emscripten.h>
#include <emscripten/fiber.h>

#include "Arduino.h"
#include "HTTPClient.h"
#include "Preferences.h"
#include "WiFi.h"
#include "lvgl.h"
#include "screen_discreet_net.h"
#include "screen_discreet_photos.h"
#include "screen_discreet_ui.h"

static const int W = 1024, H = 600;
static uint32_t s_now = 1000;
extern "C" uint32_t millis(void) { return s_now; }
SerialClass Serial; PretendWifi WiFi; EspClass ESP;

// ---- to the page: Module.ask(method, path, body) answers { code, text }; Module.keep(key, value); Module.restart() ----
EM_JS(int, askMachine, (const char* method, const char* path, const char* body, int size), {
  const r = Module.ask(UTF8ToString(method), UTF8ToString(path), UTF8ToString(body, size)); Module.lastText = r.text || ''; return r.code;
});
EM_JS(int, replySize, (), { return lengthBytesUTF8(Module.lastText); });
EM_JS(void, replyInto, (char* to, int size), { stringToUTF8(Module.lastText, to, size); });
EM_JS(void, jsKeep, (const char* k, const char* v), { if (Module.keep) Module.keep(UTF8ToString(k), UTF8ToString(v)); });
EM_JS(void, jsRestart, (), { if (Module.restart) Module.restart(); });
EM_JS(int, ownWifiOn, (), { return Module.ownWifi && Module.ownWifi() ? 1 : 0; });
void keepPreference(const char* k, const char* v) { jsKeep(k, v); }
void EspClass::restart() { jsRestart(); }
extern "C" void screenGaveUp(const char* file, int line) { emscripten_log(EM_LOG_ERROR, "the graphics library stopped at %s:%d", file, line); emscripten_throw_string("touchscreen stopped"); }

// ---- the network task takes turns with the drawing: it runs until it wants to wait ----
static emscripten_fiber_t s_drawing, s_network;
alignas(16) static char s_netStack[192 * 1024], s_netKept[64 * 1024], s_drawKept[32 * 1024];
static void (*s_task)(void*) = nullptr; static bool s_inTask = false; static uint32_t s_wakeAt = 0;
static void networkBegins(void*) { s_task(nullptr); }
int xTaskCreatePinnedToCore(void (*f)(void*), const char*, uint32_t, void*, int, TaskHandle_t*, int) {
  s_task = f; emscripten_fiber_init_from_current_context(&s_drawing, s_drawKept, sizeof(s_drawKept));
  emscripten_fiber_init(&s_network, networkBegins, nullptr, s_netStack, sizeof(s_netStack), s_netKept, sizeof(s_netKept)); return pdTRUE;
}
void sleepTask(uint32_t ms) { if (!s_inTask) return; s_wakeAt = s_now + ms; s_inTask = false; emscripten_fiber_swap(&s_network, &s_drawing); s_inTask = true; }
static void networkTurn() { if (!s_task || (int32_t)(s_now - s_wakeAt) < 0) return; s_inTask = true; emscripten_fiber_swap(&s_drawing, &s_network); s_inTask = false; }

// ---- the pretend radio ----
static std::string s_ssid; static bool s_right = false; static uint32_t s_joinAt = 0; static std::vector<std::string> s_found;
static bool there(const std::string& n) { return n == "Home" || (n == "Discreet Coffee" && ownWifiOn()); }
void PretendWifi::begin(const char* ssid, const char* pass) { if (s_ssid == ssid && s_right) return; s_ssid = ssid; s_right = !strcmp(ssid, "Home") ? !strcmp(pass, "homepass1") : !strcmp(ssid, "Discreet Coffee") && !strcmp(pass, "discreetcoffee"); s_joinAt = s_now + 300; }
void PretendWifi::disconnect(bool, bool) { s_ssid.clear(); s_right = false; }
int PretendWifi::status() { return s_right && (int32_t)(s_now - s_joinAt) >= 0 && there(s_ssid) ? WL_CONNECTED : WL_DISCONNECTED; }
int PretendWifi::scanNetworks(bool, bool) { sleepTask(1500); s_found = {"Home"}; if (ownWifiOn()) s_found.push_back("Discreet Coffee"); s_found.push_back("Next door"); return (int)s_found.size(); }
String PretendWifi::SSID(int i) { return String(s_found[i]); }
int PretendWifi::RSSI(int i) { return -45 - 12 * i; }
String PretendWifi::SSID() { return status() == WL_CONNECTED ? String(s_ssid) : String(); }
IPAddress PretendWifi::localIP() { const String s = SSID(); return s == "Home" ? IPAddress(192, 168, 1, 21) : s.empty() ? IPAddress() : IPAddress(192, 168, 4, 2); }
IPAddress PretendWifi::gatewayIP() { const String s = SSID(); return s == "Home" ? IPAddress(192, 168, 1, 1) : s.empty() ? IPAddress() : IPAddress(192, 168, 4, 1); }
int PretendWifi::hostByName(const char*, IPAddress& ip) { if (SSID() == "Home" && !ownWifiOn()) { ip = IPAddress(192, 168, 1, 22); return 1; } return 0; }
int HTTPClient::sendRequest(const char* method, const String& body) {
  if (WiFi.status() != WL_CONNECTED) return -1;
  const size_t p = url_.find('/', url_.find("://") + 3); const int code = askMachine(method, url_.c_str() + p, body.c_str(), (int)body.size());
  if (code <= 0) { sleepTask(400); return -1; }                         // the machine is off
  std::string r(replySize() + 1, 0); replyInto(&r[0], (int)r.size()); r.resize(r.size() - 1); reply_ = String(r); return code;
}

// ---- the photo frame is not part of this ----
void photos_tick(bool) {}
void photos_status(char* out, size_t n) { if (n) out[0] = 0; }
int  photos_starts_in_s() { return -1; }
void photos_hold(bool) {}

// ---- the glass ----
static lv_color_t s_buf1[W * 100]; static uint32_t s_picture[W * H]; static int s_x = 0, s_y = 0; static bool s_down = false; static int s_changed = 0;
static void flush(lv_disp_drv_t* drv, const lv_area_t* a, lv_color_t* px) {
  for (int y = a->y1; y <= a->y2; y++) { uint32_t* to = &s_picture[y * W + a->x1]; for (int x = a->x1; x <= a->x2; x++, px++) { const uint32_t v = px->full, r = v >> 11, g = (v >> 5) & 63, b = v & 31; *to++ = 0xff000000u | ((b * 527 + 23) >> 6) << 16 | ((g * 259 + 33) >> 6) << 8 | ((r * 527 + 23) >> 6); } }
  s_changed++; lv_disp_flush_ready(drv);
}
// Where on the glass something says this, or ends in it (a button may have a small picture before its words); the n-th that does: a question on top first, then the page under it. The live pictures in the guides press things by their words
static int s_skip = 0;
static bool ends(const char* all, const char* with) { const size_t a = strlen(all), w = strlen(with); return a >= w && !strcmp(all + a - w, with); }
static bool says(lv_obj_t* o, const char* text, lv_area_t* where) {
  if (lv_obj_has_flag(o, LV_OBJ_FLAG_HIDDEN)) return false;
  if (lv_obj_check_type(o, &lv_label_class) && ends(lv_label_get_text(o), text)) { lv_obj_get_coords(o, where); if (lv_area_get_width(where) > 0 && where->x1 >= 0 && where->x2 < W && s_skip-- == 0) return true; }
  for (uint32_t i = 0; i < lv_obj_get_child_cnt(o); i++) if (says(lv_obj_get_child(o, i), text, where)) return true;
  return false;
}
static void touch(lv_indev_drv_t*, lv_indev_data_t* d) { d->point.x = s_x; d->point.y = s_y; d->state = s_down ? LV_INDEV_STATE_PR : LV_INDEV_STATE_REL; }

extern "C" {
EMSCRIPTEN_KEEPALIVE void scr_preference(const char* k, const char* v) { Preferences::all()[k] = v; }      // before scr_boot
EMSCRIPTEN_KEEPALIVE void scr_boot() {
  lv_init(); static lv_disp_draw_buf_t draw; lv_disp_draw_buf_init(&draw, s_buf1, nullptr, W * 100);
  static lv_disp_drv_t disp; lv_disp_drv_init(&disp); disp.hor_res = W; disp.ver_res = H; disp.flush_cb = flush; disp.draw_buf = &draw; lv_disp_drv_register(&disp);
  static lv_indev_drv_t in; lv_indev_drv_init(&in); in.type = LV_INDEV_TYPE_POINTER; in.read_cb = touch; lv_indev_drv_register(&in);
  net_start(); ui_init();
}
// Lets this many milliseconds pass. (It can't answer anything itself: when the network takes its turn, the page gets control back early.)
EMSCRIPTEN_KEEPALIVE void scr_run(int ms) { for (int t = 0; t < ms; t += 5) { s_now += 5; lv_tick_inc(5); lv_timer_handler(); networkTurn(); } }
// Has the picture changed since the last time it was asked?
EMSCRIPTEN_KEEPALIVE int scr_changed() { const int n = s_changed; s_changed = 0; return n; }
EMSCRIPTEN_KEEPALIVE void scr_touch(int x, int y, int down) { s_x = x < 0 ? 0 : x >= W ? W - 1 : x; s_y = y < 0 ? 0 : y >= H ? H - 1 : y; s_down = down; }
EMSCRIPTEN_KEEPALIVE uint32_t* scr_picture() { return s_picture; }
// x + y * 1024 of the middle of the words, or -1: it isn't there
EMSCRIPTEN_KEEPALIVE int scr_find(const char* text, int nth) { lv_area_t a; for (lv_obj_t* from : {lv_layer_top(), lv_scr_act()}) { s_skip = nth; if (says(from, text, &a)) return (a.x1 + a.x2) / 2 + W * ((a.y1 + a.y2) / 2); } return -1; }
}
int main() { return 0; }
