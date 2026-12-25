// One shot from a bag, at a grinder setting: a new machine every time, so that everybody who grinds the same gets the same shot, to a tenth of a second.
import { Machine, grindOf } from '../sim/machine.js';
import { GRAMS } from './bag.js';
export async function pull(bag, notch) {
  const m = await Machine.on({ settings: { profile: 'Classic', tankLitres: 0, targetWeightG: GRAMS }, boiler: 90, tank: 2100, world: `${bag.world}&basket=coffee&grind=${(grindOf(notch) * bag.ease).toFixed(5)}` }), run = (ms) => m.m._vm_run(ms); run(2500); m.set('switch=1'); const points = []; let from = 0, was = 0, end = 0;
  for (let i = 0; i < 1100; i++) { run(100); const p = m.power, t = m.time; if (!from) { if (!p) continue; from = t - 100; points.push([0, 0, 0]); } const s = Math.round((t - from) / 100) / 10; points.push([s, m.bar, Math.max(0, m.grams)]); if (!end && !p && was && ['weightReached', 'aborted'].includes(m.status().shotState)) end = s; was = p; if (end && s > end + 3) break; }
  return { notch, s: end || 90, grams: points.at(-1)[2], points };
}
