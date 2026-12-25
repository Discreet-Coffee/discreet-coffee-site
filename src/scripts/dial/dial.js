// "Dial in your own bag" (src/pages/dial-in.astro): from the shots somebody pulled, the grinder setting to try next. No made-up numbers about grinders: with one shot it
// only knows the direction, and from the second on it goes by the person's own shots.
// A shot is { x: the grinder's number, g: grams in the cup, s: seconds }. A bag also has aimG, aimS, and way: 1 if a bigger number is coarser on this grinder, -1 if finer.
export const NEAR = 2;                                                     // seconds either side that count as there
/** the seconds this shot would have taken for the weight you're after. Half of a shot's time goes with its weight, the other half is the wait at the start: on the
    developer's sixteen logged shots that's typically half a second out (tests/dial.spec.mjs) */
export const even = (shot, aimG) => shot.s * (1 + aimG / shot.g) / 2;
const places = (shots) => Math.min(2, Math.max(0, ...shots.map((q) => (String(q.x).split('.')[1] || '').length))), near = (x, n) => +x.toFixed(n);

/** what to do next: { kind, x, word, t, a, b }. kind: none; first (one shot: only the direction); bigger (that step made no difference); between and beyond the shots there are
    (x is the setting to try); there; steps (the grinder has nothing in between); odd (finer ran faster) */
export function next(shots, { aimG = 36, aimS = 30, way = 1 } = {}) {
  const all = shots.map((q, i) => ({ ...q, i, t: even(q, aimG) })), last = all.at(-1); if (!last) return { kind: 'none' }; const word = last.t < aimS ? 'finer' : 'coarser';
  if (Math.abs(last.t - aimS) <= NEAR) return { kind: 'there', x: last.x, t: last.t, word };
  const latest = new Map(); for (const q of all) latest.set(q.x, q); const list = [...latest.values()].sort((a, b) => a.x - b.x); if (list.length < 2) return { kind: 'first', word, t: last.t };
  // the nearest shot that was too fast and the nearest that was too slow; if they were all on one side, the nearest and the one furthest from it: the longer the step, the surer
  const quick = list.filter((q) => q.t < aimS).sort((a, b) => b.t - a.t)[0], slow = list.filter((q) => q.t >= aimS).sort((a, b) => a.t - b.t)[0], off = (q) => Math.abs(Math.log(q.t / aimS)), kind = quick && slow ? 'between' : 'beyond', close = [...list].sort((p, q) => off(p) - off(q))[0], [a, b] = quick && slow ? [quick, slow] : [close, [...list].sort((p, q) => Math.abs(q.x - close.x) - Math.abs(p.x - close.x))[0]];
  const slope = Math.log(b.t / a.t) / (b.x - a.x); if (!(slope * way < -1e-6)) return { kind: Math.abs(a.t - b.t) > 1.6 ? 'odd' : 'bigger', word, t: last.t, a, b };            // (times are rounded: a second either way says nothing)
  // equal steps of the grinder change the time by about equal parts, so the time's logarithm goes along a straight line
  let x = a.x + Math.log(aimS / a.t) / slope; const far = Math.abs(a.x - b.x) * Math.max(1, Math.min(4, Math.abs(a.t - b.t) / 1.2)); if (kind === 'beyond') { const from = off(a) < off(b) ? a : b; x = Math.max(from.x - far, Math.min(from.x + far, x)); }
  const n = places(shots), try_ = near(x, n); if (latest.has(try_)) { const between = kind === 'between' && Math.abs(a.x - b.x) > 10 ** -n * 1.01; if (!between) return { kind: 'steps', x: off(a) < off(b) ? a.x : b.x, word, t: last.t, a, b }; const mid = near((a.x + b.x) / 2, n); return { kind, x: latest.has(mid) ? near(a.x + Math.sign(b.x - a.x) * 10 ** -n, n) : mid, word: (mid - last.x) * way > 0 ? 'coarser' : 'finer', t: last.t, a, b, slope }; }
  return { kind, x: try_, word: (try_ - last.x) * way > 0 ? 'coarser' : 'finer', t: last.t, a, b, slope };
}
