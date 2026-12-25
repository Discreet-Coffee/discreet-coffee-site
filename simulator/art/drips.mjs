// The last seconds of five shots, one for each weight offset from 0 to 4 grams, pulled by the real firmware: src/data/drips.json, for "The last drips" on /brew-by-weight.
// After a new firmware or a change to the pretend coffee: node simulator/art/drips.mjs. A test compares them (tests/weight.spec.mjs).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { machine } from '../tests/kit.mjs';
export async function drips(offset) {
  const m = await machine({ boiler: 90, settings: { tankLitres: 0 } }); m.run(1500); if (m.post('/api/config', { weightOffsetG: offset }).code !== 200) throw new Error('the offset was refused'); m.run(500); m.set('switch=1'); let from = 0, was = 0, stop = 0, at = 0; const points = [];
  for (let i = 0; i < 700; i++) { m.run(100); const p = m.v(2), t = m.v(0); if (!from) { if (!p) continue; from = t - 100; } const s = (t - from) / 1000, g = m.v(4); points.push([+s.toFixed(1), +g.toFixed(2)]); if (!stop && !p && was && m.status().shotState === 'weightReached') { stop = s; at = g; } was = p; if (stop && s > stop + 7) break; }
  return { offset, stop: +stop.toFixed(1), at: +at.toFixed(1), cup: +points.at(-1)[1].toFixed(1), points: points.filter((q) => q[0] > 19.9 && Math.round(q[0] * 10) % 2 === 0) };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) { const all = []; for (let o = 0; o <= 4; o++) all.push(await drips(o)); fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/data/drips.json'), JSON.stringify(all) + '\n'); console.log(all.map((d) => `${d.offset} g: ${d.at} when it stopped, ${d.cup} in the cup`).join('\n')); process.exit(0); }
