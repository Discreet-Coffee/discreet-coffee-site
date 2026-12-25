// The pretend radio: the home Wi-Fi "Home" (password homepass1), and the machine's own while the machine runs it.
#pragma once
#include <Arduino.h>
#define WIFI_STA 1
#define WL_CONNECTED 3
#define WL_DISCONNECTED 6
#define WIFI_SCAN_FAILED (-2)
#define WIFI_AUTH_OPEN 0
struct PretendWifi {
  void mode(int) {} void setSleep(bool) {} void setAutoReconnect(bool) {}
  void begin(const char* ssid, const char* pass);
  void disconnect(bool, bool);
  int status();
  int scanNetworks(bool, bool);
  void scanDelete() {}
  String SSID(); String SSID(int i);
  int RSSI() { return -52; } int RSSI(int i);
  int encryptionType(int) { return 3; }
  IPAddress localIP(); IPAddress gatewayIP();
  int hostByName(const char* host, IPAddress& ip);
};
extern PretendWifi WiFi;
