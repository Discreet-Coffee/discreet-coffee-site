// What goes where, and when: the way Skorch does it (his words of 26 December 2026). Time T: 0 the machine as it is, 1 its top is off, and then one whole number for each step.
// ORDER is the order of the steps. The same order: VIEWS in scene.js (what each is seen from) and steps in src/data/wire.ts (the words). To put one in between: add its name here, and one in each of those.
import { V, PRONG, HOLE, LOOM, X, Y, Z, neg } from './machine.js';
import { TOP, SSR, DRIVER, DIMMER, SOCKET, BACK_PRONG, GREEN_WIRES, MAX, FORK, SPLIT, RED, BLUE, YELLOW, ORANGE, WHITE, INK } from './parts.js';
import { THREE } from '../board/shapes.js';

export const ORDER = ['open', 'heater', 'sensor', 'forks', 'live', 'out', 'neutral', 'power', 'dc', 'done'], LAST = ORDER.length;
/** when a step begins: it plays from there to the next whole number */
const [, HEATER, SENSOR, FORKS, LIVE, OUT, NEUTRAL, POWER, DC] = ORDER.map((_, i) => i);

const clamp = (x) => Math.max(0, Math.min(1, x)); export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** where something is and which way it looks: `to` is where its mouth or its prong points, `flat` where its flat side faces */
const pose = (at, to, flat) => { const t = to.clone().normalize(), x = t.clone().cross(flat).normalize(); return { at, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, t, x.clone().cross(t))) }; };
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
/** something that sits on something else and goes where that goes */
const riding = (p, on, off = 0) => { const q = pose(on.at.clone().addScaledVector(on.to, -off), on.to, on.flat); return { at: q.at.applyQuaternion(p.q).add(p.at), q: p.q.clone().multiply(q.q) }; };
// the thermocouple board out of its socket: straight up, and then turned over in front of you
const maxIn = { at: MAX.at, q: MAX.q }, maxUp = { at: MAX.at.clone().addScaledVector(Y, 21), q: MAX.q }, maxOut = { at: V(-207, TOP + 45, -40), q: new THREE.Quaternion().setFromAxisAngle(X, 0.42).multiply(new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2)) }, small = (x, z, a) => lies(x, z, a, TOP + 2.5);
/** kind, colour, how far behind its mouth its wire comes out, and its way: [time, pose, by way of, turns of a screw]. rides: from then on it goes where another one goes */
export const PLUGS = {
  heat1: { kind: 'machine', tail: 21.4, way: [[HEATER, on(PRONG.brew1)], [HEATER + 0.2, on(PRONG.brew1, 17)], [HEATER + 0.5, under(H1, 3)], [HEATER + 0.84, under(H1, 3)], [HEATER + 0.88, under(H1)]] },
  heat2: { kind: 'machine', tail: 21.4, way: [[HEATER + 0.05, on(PRONG.brew2)], [HEATER + 0.26, on(PRONG.brew2, 17)], [HEATER + 0.56, under(H2, 3)], [HEATER + 0.92, under(H2, 3)], [HEATER + 0.96, under(H2)]] },
  ssr1: { kind: 'male', color: RED, tail: 14.2, way: [[HEATER + 0.12, lies(-139, 20, -0.5)], [HEATER + 0.6, facing(H1, 24), over(-104, 40)], [HEATER + 0.7, facing(H1, 22)], [HEATER + 0.86, facing(H1)]] },
  ssr2: { kind: 'male', color: RED, tail: 14.2, way: [[HEATER + 0.18, lies(-139, 72, 0.4)], [HEATER + 0.68, facing(H2, 24), over(-104, 70)], [HEATER + 0.78, facing(H2, 22)], [HEATER + 0.94, facing(H2)]] },
  thermostat: { kind: 'thermostat', set: 'thermostat', way: [[SENSOR, on(HOLE), null, 0], [SENSOR + 0.22, on(HOLE, 9), null, -2.5], [SENSOR + 0.5, pose(V(-182, TOP + 8.2, 82), dir(-1, 0, 0.2), Y), over(-112, 72), -2.5]] },
  sensor: { kind: 'sensor', set: 'temp', tail: 9.4, way: [[SENSOR + 0.24, lies(-318, 122, 0.5, TOP + 3.7), null, 0], [SENSOR + 0.66, on(HOLE, 24), over(-150, 96), 0], [SENSOR + 0.74, on(HOLE, 8.2), null, 0], [SENSOR + 0.97, on(HOLE), null, 3]] },
  split: { kind: 'split', set: 'temp', tail: 8, way: [[SENSOR + 0.2, small(-320, -44, -Math.PI / 2)], [SENSOR + 0.6, small(-203, 0, -1.68)], [FORKS + 0.3, small(-203, 0, -1.68)], [FORKS + 0.5, pose(V(-206, TOP + 30, 4), dir(0, 0.35, -1), Y)], [FORKS + 0.7, pose(V(-206, TOP + 30, 4), dir(0, 0.35, -1), Y)], [FORKS + 0.95, pose(V(-209, TOP + 7.6, -21), dir(-0.1, 0.12, -1), Y)]] },
  forkR: { kind: 'fork', set: 'temp', color: RED, tail: 14, rides: { on: 'max', from: FORKS + 0.6, at: FORK.red }, way: [[SENSOR + 0.2, small(-314, -68, -1.45)], [SENSOR + 0.6, small(-198.5, -23, -1.45)], [FORKS + 0.36, small(-198.5, -23, -1.45)], [FORKS + 0.5, riding(maxOut, FORK.red, 13)], [FORKS + 0.6, riding(maxOut, FORK.red)]] },
  forkB: { kind: 'fork', set: 'temp', color: BLUE, tail: 14, rides: { on: 'max', from: FORKS + 0.64, at: FORK.blue }, way: [[SENSOR + 0.2, small(-325, -68, -1.7)], [SENSOR + 0.6, small(-208.5, -23, -1.72)], [FORKS + 0.38, small(-208.5, -23, -1.72)], [FORKS + 0.54, riding(maxOut, FORK.blue, 13)], [FORKS + 0.64, riding(maxOut, FORK.blue)]] },
  max: { kind: 'max', set: 'max', way: [[FORKS, maxIn], [FORKS + 0.12, maxUp], [FORKS + 0.34, maxOut], [FORKS + 0.7, maxOut], [FORKS + 0.9, maxUp], [FORKS + 0.99, maxIn]] },
  live: { kind: 'machine', tail: 21.4, way: [[LIVE, on(PRONG.live)], [LIVE + 0.2, on(PRONG.live, 16)], [LIVE + 0.52, under(L, 3), V(-34, 226, -76)], [LIVE + 0.86, under(L, 3)], [LIVE + 0.9, under(L)]] },
  inL: { kind: 'male', color: YELLOW, tail: 14.2, way: [[LIVE + 0.1, lies(-142, -36, -0.1)], [LIVE + 0.64, facing(L, 24), over(-98, -58)], [LIVE + 0.72, facing(L, 22)], [LIVE + 0.88, facing(L)]] },
  out: { kind: 'female', color: RED, tail: 22, way: [[OUT + 0.04, lies(-139, -58, -0.2)], [OUT + 0.5, on(PRONG.live, 74), over(-88, -92)], [OUT + 0.72, on(PRONG.live, 20), V(-20, 206, -58)], [OUT + 0.94, on(PRONG.live)]] },
  neutral: { kind: 'machine', tail: 21.4, way: [[NEUTRAL, on(PRONG.neutral)], [NEUTRAL + 0.16, on(PRONG.neutral, 16)], [NEUTRAL + 0.44, under(NN, 3), V(-36, 222, -78)], [NEUTRAL + 0.68, under(NN, 3)], [NEUTRAL + 0.71, under(NN)]] },
  inN: { kind: 'male', color: BLUE, tail: 14.2, way: [[NEUTRAL + 0.06, lies(-142, -15)], [NEUTRAL + 0.52, facing(NN, 24), over(-104, -44)], [NEUTRAL + 0.58, facing(NN, 22)], [NEUTRAL + 0.7, facing(NN)]] },
  link: { kind: 'female', color: BLUE, tail: 22, way: [[NEUTRAL + 0.06, lies(-139, 3, 0.1)], [NEUTRAL + 0.56, pose(V(-34, 236, -84), dir(0.5, 0.75, 0.2), neg(Z)), over(-92, -96)], [NEUTRAL + 0.8, on(PRONG.neutral, 19), V(-10, 214, -70)], [NEUTRAL + 0.96, on(PRONG.neutral)]] },
  power1: { kind: 'machine', tail: 21.4, way: [[POWER, on(PRONG.power1)], [POWER + 0.14, on(PRONG.power1, 16)], [POWER + 0.32, pose(V(-46, 334, 66), dir(0.25, -0.45, 0.8), dir(0, 0.8, 0.45))], [POWER + 0.62, on(BACK1, 15)], [POWER + 0.8, on(BACK1)]] },
  power2: { kind: 'machine', tail: 21.4, way: [[POWER + 0.05, on(PRONG.power2)], [POWER + 0.19, on(PRONG.power2, 16)], [POWER + 0.38, pose(V(-26, 336, 62), dir(0.1, -0.45, 0.85), dir(0, 0.85, 0.45))], [POWER + 0.74, on(BACK2, 15)], [POWER + 0.94, on(BACK2)]] },
  jump1: { kind: 'jumper', color: RED, tail: 22, way: [[POWER + 0.04, lies(-138, 96, -0.2, TOP + 4.6)], [POWER + 0.42, jump(PRONG.power1, 20), over(-86, 84)], [POWER + 0.58, jump(PRONG.power1)]] },
  jump2: { kind: 'jumper', color: BLUE, tail: 22, way: [[POWER + 0.1, lies(-138, 122, 0.25, TOP + 4.6)], [POWER + 0.5, jump(PRONG.power2, 20), over(-80, 92)], [POWER + 0.68, jump(PRONG.power2)]] },
  board1: { kind: 'green', tail: 9.4, way: [[DC + 0.2, pose(V(-240, TOP + 3.9, -4), dir(-0.1, 0, -1), Y)], [DC + 0.42, socket(SOCKET.ssr, 9)], [DC + 0.56, socket(SOCKET.ssr)]] },
  board2: { kind: 'green', tail: 9.4, way: [[DC + 0.4, pose(V(-216, TOP + 3.9, 2), dir(0.12, 0, -1), Y)], [DC + 0.7, socket(SOCKET.in12, 9)], [DC + 0.86, socket(SOCKET.in12)]] },
};
export function poseAt({ way, rides }, T) {
  if (rides && T >= rides.from) return riding(poseAt(PLUGS[rides.on], T), rides.at); const turned = (q, n) => (n ? q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, n * Math.PI * 2)) : q);
  if (T <= way[0][0]) return way[0][1]; for (let i = 1; i < way.length; i++) if (T < way[i][0]) { const [a, A, , m = 0] = way[i - 1], [b, B, by, n = 0] = way[i], x = smooth((T - a) / (b - a)), at = V(0, 0, 0); if (by) { const c = by.clone().multiplyScalar(2).addScaledVector(A.at, -0.5).addScaledVector(B.at, -0.5), y = 1 - x; at.addScaledVector(A.at, y * y).addScaledVector(c, 2 * x * y).addScaledVector(B.at, x * x); } else at.lerpVectors(A.at, B.at, x); return { at, q: turned(A.q.clone().slerp(B.q, x), m + (n - m) * x) }; } const [, e, , n] = way.at(-1); return { at: e.at, q: turned(e.q, n) };
}

// ---------------------------------------------------------------- the wires: from, to, and what they run past before and after their moment ----
const from = (part, end, d) => ({ at: part.at.clone().add(part.ends[end]), to: d }), fixed = (x, y, z, d) => ({ at: V(x, y, z), to: d }), W = (...l) => l.map((p) => V(...p));
export const CABLES = {
  heat1: { set: 'heat', color: '#e9e9e4', r: 1.35, a: fixed(-79, LOOM.y - 2, 40, dir(0.2, -0.5, 1)), b: 'heat1', when: [HEATER + 0.1, HEATER + 0.55], before: W([-80, 300, 48], [-80, 254, 52]), after: W([-82, 296, 40], [-77, 264, 44]) },
  heat2: { set: 'heat', color: '#33363b', r: 1.35, a: fixed(-75, LOOM.y - 2, 54, dir(0.2, -0.5, 1)), b: 'heat2', when: [HEATER + 0.15, HEATER + 0.6], before: W([-76, 300, 63], [-77, 254, 67]), after: W([-74, 298, 73], [-73, 266, 76]) },
  ssr1: { set: 'heat', color: ORANGE, a: from(SSR, 'ac1', X), b: 'ssr1', when: [HEATER + 0.12, HEATER + 0.62], before: W([-147, TOP + 9, 28], [-146, TOP + 4, 24]), after: W([-138, 268, 36], [-114, 334, 42]), top: V(-90, 357, 45) },
  ssr2: { set: 'heat', color: ORANGE, a: from(SSR, 'ac2', X), b: 'ssr2', when: [HEATER + 0.18, HEATER + 0.7], before: W([-147, TOP + 9, 64], [-146, TOP + 4, 69]), after: W([-138, 268, 62], [-112, 334, 68]), top: V(-88, 357, 72) },
  temp: { set: 'temp', color: '#8d8474', r: 1.5, braid: 0.3, a: 'split', b: 'sensor', when: [SENSOR + 0.24, SENSOR + 0.68], before: W([-332, TOP + 1.7, -14], [-304, TOP + 1.7, 20], [-334, TOP + 1.7, 56], [-306, TOP + 1.7, 90]), after: W([-196, TOP + 2, 11], [-168, TOP + 2.4, 14], [-141, 262, 14], [-114, 334, 14]), top: V(-90, 357, 15), tail: W([-82, 322, 18], [-79, 280, 32], [-68, 250, 53]), reachB: 17 },
  tempR: { set: 'temp', color: '#cdbdb2', r: 0.8, reach: 5, a: { plug: 'split', at: SPLIT.red, to: Y }, b: 'forkR', when: [SENSOR, FORKS], before: [], after: [] },
  tempB: { set: 'temp', color: '#b4bcc8', r: 0.8, reach: 5, a: { plug: 'split', at: SPLIT.blue, to: Y }, b: 'forkB', when: [SENSOR, FORKS], before: [], after: [] },
  live: { set: 'live', color: '#8f949b', r: 1.35, a: fixed(LOOM.x - 1, 300, -25, dir(0.2, -1, -0.4)), b: 'live', when: [LIVE + 0.1, LIVE + 0.55], before: W([-76, 244, -48], [-40, 222, -62]), after: W([-82, 262, -40], [-64, 248, -56]) },
  inL: { set: 'live', color: YELLOW, a: { at: DIMMER.l, to: Z }, b: 'inL', when: [LIVE + 0.1, LIVE + 0.66], before: W([-187, MAT + 3, -15], [-172, MAT, -14], [-163, MAT, -30]), after: W([-184, 248, -16], [-152, 276, -14], [-122, 334, -34]), top: V(-90, 356, -52) },
  out: { set: 'out', color: WHITE, a: { at: DIMMER.out, to: Z }, b: 'out', when: [OUT + 0.04, OUT + 0.6], before: W([-182, MAT + 4, -25], [-172, MAT, -26], [-166, MAT, -46]), after: W([-179, 249, -20], [-148, 280, -28], [-120, 334, -56]), top: V(-90, 354, -74), tail: W([-68, 306, -88], [-44, 234, -84]) },
  neutral: { set: 'neutral', color: '#e9e9e4', r: 1.35, a: fixed(LOOM.x, 292, -27, dir(0.3, -1, -0.4)), b: 'neutral', when: [NEUTRAL + 0.05, NEUTRAL + 0.46], before: W([-70, 234, -54], [-24, 216, -64]), after: W([-86, 262, -32], [-78, 250, -40]) },
  inN: { set: 'neutral', color: BLUE, a: { at: DIMMER.n, to: Z }, b: 'inN', when: [NEUTRAL + 0.06, NEUTRAL + 0.54], before: W([-193, MAT + 3, -8], [-178, MAT, -3], [-166, MAT, -10]), after: W([-190, 247, -10], [-156, 272, 2], [-124, 332, -16]), top: V(-95, 357, -36) },
  link: { set: 'neutral', color: BLUE, a: 'inN', b: 'link', when: [NEUTRAL + 0.06, NEUTRAL + 0.6], before: W([-168, MAT, -9], [-168, MAT, -1]), after: W([-62, 326, -62], [-44, 304, -90], [-24, 232, -88]) },
  power1: { set: 'power', color: '#e9e9e4', r: 1.35, a: fixed(-67, 333, 78, dir(0.8, -0.1, -0.8)), b: 'power1', when: [POWER, POWER + 0.7], before: W([-50, 322, 60]), after: W([-46, 343, 80], [-58, 339, 82]) },
  power2: { set: 'power', color: '#7a5138', r: 1.35, a: fixed(-65, 331, 81, dir(0.8, -0.1, -0.8)), b: 'power2', when: [POWER + 0.05, POWER + 0.8], before: W([-38, 316, 58]), after: W([-33, 345, 78], [-52, 344, 82]) },
  jump1: { set: 'power', color: WHITE, a: from(DRIVER, 'a', X), b: 'jump1', when: [POWER + 0.04, POWER + 0.46], before: W([-160, MAT + 3, 103]), after: W([-146, 256, 106], [-112, 338, 92]), top: V(-80, 357, 82) },
  jump2: { set: 'power', color: WHITE, a: from(DRIVER, 'b', X), b: 'jump2', when: [POWER + 0.1, POWER + 0.54], before: W([-160, MAT + 3, 120]), after: W([-144, 256, 114], [-106, 340, 100]), top: V(-74, 358, 90) },
  dc1m: { set: 'signal', color: INK, r: 1.0, a: from(SSR, 'minus', neg(X)), b: 'board1', pin: 0, when: [DC + 0.2, DC + 0.5], before: W([-250, TOP + 8, 28], [-252, TOP + 3, 14]), after: W([-250, TOP + 10, 26], [-248, TOP + 6, 2]) },
  dc1p: { set: 'signal', color: RED, r: 1.0, a: from(SSR, 'plus', neg(X)), b: 'board1', pin: 1, when: [DC + 0.2, DC + 0.5], before: W([-254, TOP + 8, 52], [-257, TOP + 3, 20]), after: W([-254, TOP + 10, 48], [-251, TOP + 6, 6]) },
  dc2m: { set: 'supply', color: INK, r: 1.0, a: from(DRIVER, 'minus', neg(X)), b: 'board2', pin: 0, when: [DC + 0.4, DC + 0.8], before: W([-262, TOP + 5, 104], [-276, TOP + 2, 60], [-248, TOP + 2, 14], [-222, TOP + 3, 18]), after: W([-262, TOP + 5, 104], [-274, TOP + 2, 56], [-246, TOP + 2, 4], [-224, TOP + 4, -2]) },
  dc2p: { set: 'supply', color: RED, r: 1.0, a: from(DRIVER, 'plus', neg(X)), b: 'board2', pin: 1, when: [DC + 0.4, DC + 0.8], before: W([-264, TOP + 5, 112], [-280, TOP + 2, 58], [-250, TOP + 2, 18], [-218, TOP + 3, 22]), after: W([-264, TOP + 5, 112], [-278, TOP + 2, 54], [-248, TOP + 2, 8], [-220, TOP + 4, 2]) },
};
/** the points a wire runs through at a moment. plugs: where they are then */
export function cableAt(c, T, plugs) {
  const end = (e, pin) => { if (e.plug) { const p = plugs[e.plug]; return { at: e.at.clone().applyQuaternion(p.q).add(p.at), to: e.to.clone().applyQuaternion(p.q) }; } if (typeof e !== 'string') return e; const p = plugs[e], back = V(0, -1, 0).applyQuaternion(p.q), o = pin === undefined ? V(0, -PLUGS[e].tail, 0) : GREEN_WIRES[pin].clone(); return { at: o.applyQuaternion(p.q).add(p.at), to: back }; }, a = end(c.a), b = end(c.b, c.pin), x = smooth((T - c.when[0]) / (c.when[1] - c.when[0])), before = c.before, after = [...c.after, ...(c.top ? [c.top] : []), ...(c.tail ?? [])], n = after.length;
  // before its moment it has fewer places to run past: the missing ones are put along its way, and spread out as it goes
  const early = Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) * (before.length - 1) : 0, j = Math.min(before.length - 1, Math.floor(t)), k = Math.min(before.length - 1, j + 1); return before[j].clone().lerp(before[k], t - j); }), outside = c.after.length, mid = early.map((p, i) => { const q = p.clone().lerp(after[i], x); if (c.top) q.y += Math.sin(Math.PI * x) * (i > outside ? 128 : i === outside ? 34 : 10); else if (c.b === 'link') q.y += Math.sin(Math.PI * x) * 120; return q; }), reach = c.reach ?? 9 * (c.r ? 0.9 : 1);
  return [a.at, a.at.clone().addScaledVector(a.to, reach), ...mid, b.at.clone().addScaledVector(b.to, c.reachB ?? reach), b.at];
}
