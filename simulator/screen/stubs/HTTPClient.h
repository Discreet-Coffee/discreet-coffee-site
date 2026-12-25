// The touchscreen's requests go to the machine in the same web page, whatever address it thinks it has.
#pragma once
#include <Arduino.h>
struct HTTPClient {
  void setConnectTimeout(int) {} void setTimeout(uint16_t) {} void setReuse(bool) {}
  bool begin(const String& url) { url_ = url; return true; }
  void addHeader(const char*, const char*) {}
  int sendRequest(const char* method, const String& body);
  String getString() { return reply_; }
  void end() {}
 private:
  String url_, reply_;
};
