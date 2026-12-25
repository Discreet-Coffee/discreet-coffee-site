// Nothing is remembered by the pretend Wi-Fi chip.
#pragma once
#include <stdint.h>
struct wifi_config_t { struct { uint8_t ssid[32]; uint8_t password[64]; } sta; };
#define WIFI_IF_STA 0
#define ESP_OK 0
inline int esp_wifi_get_config(int, wifi_config_t*) { return -1; }
