// The pretend boiler, with a steam valve on it. Three masses: the heating element, the metal (where the thermocouple sits) and the water. Fitted to Skorch's own steaming and
// install test (December 2026), and so are its pressure and its own steam thermostat. Temperatures here are as the sensor reads them: 8 more than the machine shows.
#pragma once
#include <math.h>
struct Boiler {
  // heater; element to metal and metal to water, each seen from both sides; loss; the sensor's lag and dead time (s); how fast the open valve cools the water at 135 C (C a second)
  static constexpr double a = 12.5, k1 = 0.08528, k2 = 0.1035, k3 = 0.3998, k5 = 0.02265, k4 = 0.003318, ts = 0.3248, L = 2.811, kq = 1.333, STEP = 0.125, wand = 0.9;
  double E = 30, B = 30, M = 30, S = 30, bar = 3; bool full = true, cut = false;      // element, metal, water, sensor; full: no steam in it yet
  static const int kBuf = 64; double buf[kBuf]; int j = 0;
  void begin(double metal, double water) { E = B = S = metal; M = water; bar = 3; full = true; cut = false; for (double& x : buf) x = metal; }
  static double steamBar(double shownC) { return pow(10, 5.11564 - 1687.537 / (shownC + 230.17)); }       // water at this heat, absolute
  void step(bool heater, bool valve, double flow) {
    const double w = M - 8, q = valve && w > 100 ? kq * (steamBar(w) - 0.6) / (steamBar(127) - 0.6) : 0;
    if (B >= 147) cut = true; if (B <= 118) cut = false;                                                  // the machine's own steam thermostat
    const double dE = a * (heater && !cut) - k1 * (E - B), dB = k2 * (E - B) - k3 * (B - M) - k4 * (B - 30), dM = k5 * (B - M) - q - flow * (M - 30) - k4 * .3 * (M - 30);
    E += dE * STEP; B += dB * STEP; M += dM * STEP; S += (B - S) / ts * STEP; if (valve) full = false; if (flow > 0) { full = true; bar = 0; }
    if (full) bar = fmin(12, fmax(0, bar + 0.3 * dB * STEP));                                             // full of water: it climbs as the water swells
    else { const double steam = fmax(0, steamBar(B) - 1.013), net = 0.55 * ((wand + 1.013) * (steam - bar) / fmax(0.3, steam - wand) - valve * (bar + 1.013)); bar = fmin(12, fmax(0, bar + fmax(-0.36 * bar / STEP, net * (net < 0 ? 6 : 1)) * STEP)); }
    j = (j + 1) % kBuf; buf[j] = S;
  }
  double sensor() const { return buf[(j - (int)lround(L / STEP) + kBuf) % kBuf]; }
};
