// The coffee in a logged shot, in the three numbers the pretend machine knows it by (simulator/machine/machine_web.cpp): how easily it lets water through (grams a
// second for each bar), how much more easily after every 10 grams, and how long the water needs to find its way through (bar times seconds before the first drops).
// Skorch's sixteen logged shots, pulled again on the pretend machine with the coffee read off each log, end within about a second of the real ones (tests/shot.spec.mjs).
const USUAL = 0.19, SOAK = 20;                                             // USUAL: grindOf(14), the pretend machine's usual coffee
export function coffeeOf(shot) {
  const P = shot.points, { first, seconds } = shot; if (!(first > 0) || seconds - first < 5) return null; let wet = 0; for (let i = 1; i < P.length && P[i][0] <= first - 0.4; i++) wet += (P[i][1] + P[i - 1][1]) / 2 * (P[i][0] - P[i - 1][0]);
  // the weight that the measured pressure would have pushed through, against the weight that was measured
  const off = (k, e) => { let g = 0, sum = 0; for (let i = 1; i < P.length && P[i][0] <= seconds; i++) { if (P[i][0] > first - 0.6) g += Math.max(0, k * (1 + e * g / 10)) * (P[i][1] + P[i - 1][1]) / 2 * (P[i][0] - P[i - 1][0]); if (P[i][0] > first) sum += (g - P[i][2]) ** 2; } return sum; };
  let best = [Infinity, USUAL, 0]; for (let e = -0.12; e <= 1.21; e += 0.02) { let lo = 0.01, hi = 1.2; for (let i = 0; i < 34; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (off(a, e) < off(b, e)) hi = b; else lo = a; } const k = (lo + hi) / 2, x = off(k, e); if (x < best[0]) best = [x, k, e]; }
  return { open: +best[1].toFixed(3), more: +best[2].toFixed(2), wet: Math.round(wet), seconds: Math.round(seconds) };
}
export const coffeeCode = (c) => [c.open, c.more, c.wet, c.seconds].join('_');
export function coffeeFrom(code) { const m = String(code || '').match(/^(\d?\.?\d+)_(-?\d?\.?\d+)_(\d+)_(\d+)$/); if (!m) return null; const [open, more, wet, seconds] = m.slice(1).map(Number); return open >= 0.01 && open <= 1.2 && Math.abs(more) <= 1.3 && wet <= 400 ? { open, more, wet, seconds } : null; }
/** for the pretend machine: how it pours, and how much more easily than the usual coffee it lets water through at the same grinder setting */
export const worldOf = (c) => `soak=${SOAK}&erode=${c.more}&wet=${c.wet}`, easeOf = (c) => c.open / USUAL;
