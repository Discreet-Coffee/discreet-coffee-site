// The firmware tests' own pretend web server, with the one thing the page needs added: handleClient() says where it is.
#pragma once
#define WebServer PretendWebServer
#include "env_web/WebServer.h"
#undef WebServer
class WebServer : public PretendWebServer {
 public:
  WebServer(int port = 80) : PretendWebServer(port) {}
  void handleClient();        // machine_web.cpp
};
