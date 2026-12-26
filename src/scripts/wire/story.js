// What goes where, and when: the way Skorch does it (his words of 26 December 2026). Time T: 0 the machine as it is, 1 its top is off, and then one whole number for each step of STEPS.
//   2 the heater's two plugs go to the SSR     3 the pump's live goes to the dimmer     4 the dimmer's output goes to the pump
//   5 the neutral goes through     6 the LED driver on the on/off switch     7 the two plugs into the board
import { V, PRONG, LOOM, X, Y, Z, neg } from './machine.js';
import { TOP, SSR, DRIVER, DIMMER, SOCKET, BACK_PRONG, GREEN_WIRES, RED, BLUE, YELLOW, ORANGE, WHITE, INK } from './parts.js';
import { THREE } from '../board/shapes.js';

const clamp = (x) => Math.max(0, Math.min(1, x)); export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** where something is and which way it looks: `to` is where its mouth or its prong points, `flat` where its flat side faces */
const pose = (at, to, flat) => ({ at, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(to.clone().cross(flat).normalize(), to.clone().normalize(), flat.clone().normalize())) });
/** pushed onto a prong, or still `off` millimetres away from it */
const on = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, off), neg(p.out), p.flat);
const inWorld = (p, prong) => ({ at: prong.at.clone().applyQuaternion(p.q).add(p.at), out: prong.out.clone().applyQuaternion(p.q), flat: prong.flat.clone().applyQuaternion(p.q) });
const dir = (x, y, z) => V(x, y, z).normalize(), MAT = TOP + 3.2;

// ---------------------------------------------------------------- the plugs: [time, pose, by way of] ----
const down = neg(Y), H1 = { at: V(-64, 296, 47), out: down, flat: X }, H2 = { at: V(-64, 296, 77), out: down, flat: X }, L = { at: V(-54, 286, -60), out: down, flat: X }, NN = { at: V(-70, 286, -46), out: down, flat: X };     // the four places where a plug of the machine meets one of ours: ours comes down into it
const facing = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, -off), p.out, p.flat);                                     // our prong, pointing down
const under = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, off), neg(p.out), p.flat);                                 // the machine's plug, waiting under it
const lies = (x, z, a = 0, y = MAT) => pose(V(x, y, z), dir(Math.cos(a), 0, Math.sin(a)), Y), jump = (p, off = 0) => on(p, off), BACK1 = inWorld(on(PRONG.power1), BACK_PRONG), BACK2 = inWorld(on(PRONG.power2), BACK_PRONG), over = (x, z) => V(x, 374, z);
const socket = (s, off = 0) => pose(s.clone().addScaledVector(Z, off), neg(Z), Y);
/** kind, colour, how far behind its mouth its wire comes out, and its way */
export const PLUGS = {
  heat1: { kind: 'machine', tail: 21.4, way: [[1, on(PRONG.brew1)], [1.2, on(PRONG.brew1, 17)], [1.5, under(H1, 3)], [1.84, under(H1, 3)], [1.88, under(H1)]] },
  heat2: { kind: 'machine', tail: 21.4, way: [[1.05, on(PRONG.brew2)], [1.26, on(PRONG.brew2, 17)], [1.56, under(H2, 3)], [1.92, under(H2, 3)], [1.96, under(H2)]] },
  ssr1: { kind: 'male', color: RED, tail: 14.2, way: [[1.12, lies(-139, 20, -0.5)], [1.6, facing(H1, 24), over(-104, 40)], [1.7, facing(H1, 22)], [1.86, facing(H1)]] },
  ssr2: { kind: 'male', color: RED, tail: 14.2, way: [[1.18, lies(-139, 72, 0.4)], [1.68, facing(H2, 24), over(-104, 70)], [1.78, facing(H2, 22)], [1.94, facing(H2)]] },
  live: { kind: 'machine', tail: 21.4, way: [[2, on(PRONG.live)], [2.2, on(PRONG.live, 16)], [2.52, under(L, 3), V(-34, 226, -76)], [2.86, under(L, 3)], [2.9, under(L)]] },
  inL: { kind: 'male', color: YELLOW, tail: 14.2, way: [[2.1, lies(-142, -36, -0.1)], [2.64, facing(L, 24), over(-98, -58)], [2.72, facing(L, 22)], [2.88, facing(L)]] },
  out: { kind: 'female', color: RED, tail: 22, way: [[3.04, lies(-139, -58, -0.2)], [3.5, on(PRONG.live, 74), over(-88, -92)], [3.72, on(PRONG.live, 20), V(-20, 206, -58)], [3.94, on(PRONG.live)]] },
  neutral: { kind: 'machine', tail: 21.4, way: [[4, on(PRONG.neutral)], [4.16, on(PRONG.neutral, 16)], [4.44, under(NN, 3), V(-36, 222, -78)], [4.68, under(NN, 3)], [4.71, under(NN)]] },
  inN: { kind: 'male', color: BLUE, tail: 14.2, way: [[4.06, lies(-142, -15)], [4.52, facing(NN, 24), over(-104, -44)], [4.58, facing(NN, 22)], [4.7, facing(NN)]] },
  link: { kind: 'female', color: BLUE, tail: 22, way: [[4.06, lies(-139, 3, 0.1)], [4.56, pose(V(-34, 236, -84), dir(0.5, 0.75, 0.2), neg(Z)), over(-92, -96)], [4.8, on(PRONG.neutral, 19), V(-10, 214, -70)], [4.96, on(PRONG.neutral)]] },
  power1: { kind: 'machine', tail: 21.4, way: [[5, on(PRONG.power1)], [5.14, on(PRONG.power1, 16)], [5.32, pose(V(-46, 334, 66), dir(0.25, -0.45, 0.8), dir(0, 0.8, 0.45))], [5.62, on(BACK1, 15)], [5.8, on(BACK1)]] },
  power2: { kind: 'machine', tail: 21.4, way: [[5.05, on(PRONG.power2)], [5.19, on(PRONG.power2, 16)], [5.38, pose(V(-26, 336, 62), dir(0.1, -0.45, 0.85), dir(0, 0.85, 0.45))], [5.74, on(BACK2, 15)], [5.94, on(BACK2)]] },
  jump1: { kind: 'jumper', color: RED, tail: 22, way: [[5.04, lies(-138, 96, -0.2, TOP + 4.6)], [5.42, jump(PRONG.power1, 20), over(-86, 84)], [5.58, jump(PRONG.power1)]] },
  jump2: { kind: 'jumper', color: BLUE, tail: 22, way: [[5.1, lies(-138, 122, 0.25, TOP + 4.6)], [5.5, jump(PRONG.power2, 20), over(-80, 92)], [5.68, jump(PRONG.power2)]] },
  board1: { kind: 'green', tail: 9.4, way: [[6.2, pose(V(-240, TOP + 3.9, -4), dir(-0.1, 0, -1), Y)], [6.42, socket(SOCKET.ssr, 9)], [6.56, socket(SOCKET.ssr)]] },
  board2: { kind: 'green', tail: 9.4, way: [[6.4, pose(V(-216, TOP + 3.9, 2), dir(0.12, 0, -1), Y)], [6.7, socket(SOCKET.in12, 9)], [6.86, socket(SOCKET.in12)]] },
};
export function poseAt({ way }, T) {
  if (T <= way[0][0]) return way[0][1]; for (let i = 1; i < way.length; i++) if (T < way[i][0]) { const [a, A] = way[i - 1], [b, B, by] = way[i], x = smooth((T - a) / (b - a)), at = V(0, 0, 0); if (by) { const c = by.clone().multiplyScalar(2).addScaledVector(A.at, -0.5).addScaledVector(B.at, -0.5), y = 1 - x; at.addScaledVector(A.at, y * y).addScaledVector(c, 2 * x * y).addScaledVector(B.at, x * x); } else at.lerpVectors(A.at, B.at, x); return { at, q: A.q.clone().slerp(B.q, x) }; } return way.at(-1)[1];
}

// ---------------------------------------------------------------- the wires: from, to, and what they run past before and after their moment ----
const from = (part, end, d) => ({ at: part.at.clone().add(part.ends[end]), to: d }), fixed = (x, y, z, d) => ({ at: V(x, y, z), to: d }), W = (...l) => l.map((p) => V(...p));
export const CABLES = {
  heat1: { set: 'heat', color: '#e9e9e4', r: 1.35, a: fixed(-79, LOOM.y - 2, 40, dir(0.2, -0.5, 1)), b: 'heat1', when: [1.1, 1.55], before: W([-80, 300, 48], [-80, 254, 52]), after: W([-82, 296, 40], [-77, 264, 44]) },
  heat2: { set: 'heat', color: '#33363b', r: 1.35, a: fixed(-75, LOOM.y - 2, 54, dir(0.2, -0.5, 1)), b: 'heat2', when: [1.15, 1.6], before: W([-76, 300, 63], [-77, 254, 67]), after: W([-74, 298, 73], [-73, 266, 76]) },
  ssr1: { set: 'heat', color: ORANGE, a: from(SSR, 'ac1', X), b: 'ssr1', when: [1.12, 1.62], before: W([-147, TOP + 9, 28], [-146, TOP + 4, 24]), after: W([-138, 268, 36], [-114, 334, 42]), top: V(-90, 357, 45) },
  ssr2: { set: 'heat', color: ORANGE, a: from(SSR, 'ac2', X), b: 'ssr2', when: [1.18, 1.7], before: W([-147, TOP + 9, 64], [-146, TOP + 4, 69]), after: W([-138, 268, 62], [-112, 334, 68]), top: V(-88, 357, 72) },
  live: { set: 'live', color: '#8f949b', r: 1.35, a: fixed(LOOM.x - 1, 300, -25, dir(0.2, -1, -0.4)), b: 'live', when: [2.1, 2.55], before: W([-76, 244, -48], [-40, 222, -62]), after: W([-82, 262, -40], [-64, 248, -56]) },
  inL: { set: 'live', color: YELLOW, a: { at: DIMMER.l, to: Z }, b: 'inL', when: [2.1, 2.66], before: W([-187, MAT + 3, -15], [-172, MAT, -14], [-163, MAT, -30]), after: W([-184, 248, -16], [-152, 276, -14], [-122, 334, -34]), top: V(-90, 356, -52) },
  out: { set: 'out', color: WHITE, a: { at: DIMMER.out, to: Z }, b: 'out', when: [3.04, 3.6], before: W([-182, MAT + 4, -25], [-172, MAT, -26], [-166, MAT, -46]), after: W([-179, 249, -20], [-148, 280, -28], [-120, 334, -56]), top: V(-90, 354, -74), tail: W([-68, 306, -88], [-44, 234, -84]) },
  neutral: { set: 'neutral', color: '#e9e9e4', r: 1.35, a: fixed(LOOM.x, 292, -27, dir(0.3, -1, -0.4)), b: 'neutral', when: [4.05, 4.46], before: W([-70, 234, -54], [-24, 216, -64]), after: W([-86, 262, -32], [-78, 250, -40]) },
  inN: { set: 'neutral', color: BLUE, a: { at: DIMMER.n, to: Z }, b: 'inN', when: [4.06, 4.54], before: W([-193, MAT + 3, -8], [-178, MAT, -3], [-166, MAT, -10]), after: W([-190, 247, -10], [-156, 272, 2], [-124, 332, -16]), top: V(-95, 357, -36) },
  link: { set: 'neutral', color: BLUE, a: 'inN', b: 'link', when: [4.06, 4.6], before: W([-168, MAT, -9], [-168, MAT, -1]), after: W([-62, 326, -62], [-44, 304, -90], [-24, 232, -88]) },
  power1: { set: 'power', color: '#e9e9e4', r: 1.35, a: fixed(-67, 333, 78, dir(0.8, -0.1, -0.8)), b: 'power1', when: [5, 5.7], before: W([-50, 322, 60]), after: W([-46, 343, 80], [-58, 339, 82]) },
  power2: { set: 'power', color: '#7a5138', r: 1.35, a: fixed(-65, 331, 81, dir(0.8, -0.1, -0.8)), b: 'power2', when: [5.05, 5.8], before: W([-38, 316, 58]), after: W([-33, 345, 78], [-52, 344, 82]) },
  jump1: { set: 'power', color: WHITE, a: from(DRIVER, 'a', X), b: 'jump1', when: [5.04, 5.46], before: W([-160, MAT + 3, 103]), after: W([-146, 256, 106], [-112, 338, 92]), top: V(-80, 357, 82) },
  jump2: { set: 'power', color: WHITE, a: from(DRIVER, 'b', X), b: 'jump2', when: [5.1, 5.54], before: W([-160, MAT + 3, 120]), after: W([-144, 256, 114], [-106, 340, 100]), top: V(-74, 358, 90) },
  dc1m: { set: 'signal', color: INK, r: 1.0, a: from(SSR, 'minus', neg(X)), b: 'board1', pin: 0, when: [6.2, 6.5], before: W([-250, TOP + 8, 28], [-252, TOP + 3, 14]), after: W([-250, TOP + 10, 26], [-248, TOP + 6, 2]) },
  dc1p: { set: 'signal', color: RED, r: 1.0, a: from(SSR, 'plus', neg(X)), b: 'board1', pin: 1, when: [6.2, 6.5], before: W([-254, TOP + 8, 52], [-257, TOP + 3, 20]), after: W([-254, TOP + 10, 48], [-251, TOP + 6, 6]) },
  dc2m: { set: 'supply', color: INK, r: 1.0, a: from(DRIVER, 'minus', neg(X)), b: 'board2', pin: 0, when: [6.4, 6.8], before: W([-262, TOP + 5, 104], [-276, TOP + 2, 60], [-248, TOP + 2, 14], [-222, TOP + 3, 18]), after: W([-262, TOP + 5, 104], [-274, TOP + 2, 56], [-246, TOP + 2, 4], [-224, TOP + 4, -2]) },
  dc2p: { set: 'supply', color: RED, r: 1.0, a: from(DRIVER, 'plus', neg(X)), b: 'board2', pin: 1, when: [6.4, 6.8], before: W([-264, TOP + 5, 112], [-280, TOP + 2, 58], [-250, TOP + 2, 18], [-218, TOP + 3, 22]), after: W([-264, TOP + 5, 112], [-278, TOP + 2, 54], [-248, TOP + 2, 8], [-220, TOP + 4, 2]) },
};
/** the points a wire runs through at a moment. plugs: where they are then */
export function cableAt(c, T, plugs) {
  const end = (e, pin) => { if (typeof e !== 'string') return e; const p = plugs[e], back = V(0, -1, 0).applyQuaternion(p.q), o = pin === undefined ? V(0, -PLUGS[e].tail, 0) : GREEN_WIRES[pin].clone(); return { at: o.applyQuaternion(p.q).add(p.at), to: back }; }, a = end(c.a), b = end(c.b, c.pin), x = smooth((T - c.when[0]) / (c.when[1] - c.when[0])), before = c.before, after = [...c.after, ...(c.top ? [c.top] : []), ...(c.tail ?? [])], n = after.length;
  // before its moment it has fewer places to run past: the missing ones are put along its way, and spread out as it goes
  const early = Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) * (before.length - 1) : 0, j = Math.min(before.length - 1, Math.floor(t)), k = Math.min(before.length - 1, j + 1); return before[j].clone().lerp(before[k], t - j); }), outside = c.after.length, mid = early.map((p, i) => { const q = p.clone().lerp(after[i], x); if (c.top) q.y += Math.sin(Math.PI * x) * (i > outside ? 128 : i === outside ? 34 : 10); else if (c.b === 'link') q.y += Math.sin(Math.PI * x) * 120; return q; }), reach = 9 * (c.r ? 0.9 : 1);
  return [a.at, a.at.clone().addScaledVector(a.to, reach), ...mid, b.at.clone().addScaledVector(b.to, reach), b.at];
}
