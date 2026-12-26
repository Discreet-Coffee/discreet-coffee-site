// Pretend coffees for the dial-in test: how each one pours, and how easily it lets water through. Number n is always the same coffee.
// The words on /dial-in ("about three in four were right by the third shot") were measured on the first two hundred, so leave the numbers alone.
const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// the model's own numbers (simulator/machine/machine_web.cpp: soak, erode), and the grinder setting that gives 30 seconds with a coffee as open as Skorch's
const KINDS = [['soak=27&erode=0', 12.3], ['soak=36&erode=0', 12.75], ['soak=18&erode=0', 12.15], ['soak=27&erode=0.12', 10.4], ['soak=27&erode=-0.06', 13.8]];
export const coffee = (n) => { const r = dice(n * 7919 + 17), [world, usual] = KINDS[Math.floor(r() * KINDS.length)], wants = 5 + r() * 20; return { world, ease: 1.085 ** (usual - wants) }; };
