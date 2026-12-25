// The touchscreen's own memory. The page keeps a copy, so that it survives the touchscreen's restarts.
#pragma once
#include <Arduino.h>
#include <map>
void keepPreference(const char* key, const char* value);      // screen_web.cpp
struct Preferences {
  static std::map<std::string, std::string>& all() { static std::map<std::string, std::string> m; return m; }
  bool begin(const char*, bool) { return true; }
  void end() {}
  String getString(const char* k, const char* d) { auto i = all().find(k); return i == all().end() ? String(d) : String(i->second); }
  void putString(const char* k, const char* v) { all()[k] = v; keepPreference(k, v); }
  int  getInt(const char* k, int d) { const String s = getString(k, ""); return s.empty() ? d : atoi(s.c_str()); }
  bool getBool(const char* k, bool d) { return getInt(k, d) != 0; }
  void putInt(const char* k, int v) { putString(k, std::to_string(v).c_str()); }
  void putBool(const char* k, bool v) { putInt(k, v); }
};
