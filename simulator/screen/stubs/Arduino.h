// Stand-in for the touchscreen's Arduino.h, for its real pages and its real network code inside a web page: text, time,
// one task and queues. The task takes turns with the drawing (screen_web.cpp). C and C++.
#pragma once
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
uint32_t millis(void);
#ifdef __cplusplus
}
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <deque>
#include <string>
#include <vector>
#define constrain(v, low, high) ((v) < (low) ? (low) : ((v) > (high) ? (high) : (v)))
struct String : public std::string {
  String() {}
  String(const char* s) : std::string(s ? s : "") {}
  String(const std::string& s) : std::string(s) {}
  explicit String(int v) : std::string(std::to_string(v)) {}
  String& append(const char* s) { std::string::append(s); return *this; }               // (so that ArduinoJson sees a text it can write to)
  String& append(const char* s, size_t n) { std::string::append(s, n); return *this; }
};
inline String operator+(const char* a, const String& b) { return String(std::string(a) + std::string(b)); }
inline String operator+(const String& a, const String& b) { return String(std::string(a) + std::string(b)); }
inline String operator+(const String& a, const char* b) { return String(std::string(a) + b); }
struct IPAddress {
  uint8_t b[4];
  IPAddress(uint8_t a = 0, uint8_t c = 0, uint8_t d = 0, uint8_t e = 0) { b[0] = a; b[1] = c; b[2] = d; b[3] = e; }
  bool operator==(const IPAddress& o) const { return memcmp(b, o.b, 4) == 0; }
  bool operator!=(const IPAddress& o) const { return !(*this == o); }
  String toString() const { char t[20]; snprintf(t, sizeof(t), "%d.%d.%d.%d", b[0], b[1], b[2], b[3]); return String(t); }
  bool fromString(const char*) { return false; }
};
inline void* ps_malloc(size_t n) { return malloc(n); }
struct EspClass { void restart(); };
extern EspClass ESP;
struct SerialClass { void println(const char*) {} void printf(const char*, ...) {} };
extern SerialClass Serial;
void sleepTask(uint32_t ms);                    // screen_web.cpp: the network task lets the drawing go on for this long
// FreeRTOS, as far as the touchscreen uses it. There is only ever one thing running at a time here, so nothing needs locking.
typedef int* SemaphoreHandle_t;
#define portMAX_DELAY 0xffffffffu
#define pdTRUE 1
#define pdMS_TO_TICKS(x) (x)
inline SemaphoreHandle_t xSemaphoreCreateMutex() { return new int(0); }
inline int xSemaphoreTake(SemaphoreHandle_t, uint32_t) { return pdTRUE; }
inline int xSemaphoreGive(SemaphoreHandle_t) { return pdTRUE; }
struct PretendQueue { size_t max, size; std::deque<std::vector<uint8_t>> items; };
typedef PretendQueue* QueueHandle_t;
inline QueueHandle_t xQueueCreate(size_t n, size_t size) { PretendQueue* q = new PretendQueue; q->max = n; q->size = size; return q; }
inline int xQueueSend(QueueHandle_t q, const void* item, uint32_t) { if (q->items.size() >= q->max) return 0; const uint8_t* p = (const uint8_t*)item; q->items.push_back(std::vector<uint8_t>(p, p + q->size)); return pdTRUE; }
inline int xQueueReceive(QueueHandle_t q, void* item, uint32_t) { if (q->items.empty()) return 0; memcpy(item, q->items.front().data(), q->size); q->items.pop_front(); return pdTRUE; }
inline void vTaskDelay(uint32_t ms) { sleepTask(ms); }
typedef void* TaskHandle_t;
int xTaskCreatePinnedToCore(void (*f)(void*), const char*, uint32_t, void* arg, int, TaskHandle_t*, int);
#endif
