// What goes where, and when: the way Skorch does it (his words of 26 December 2026). Time T: 0 the machine as it is, 1 its top is off, and then one whole number for each step.
// ORDER is the order of the steps. The same order: VIEWS in scene.js (what each is seen from) and steps in src/data/wire.ts (the words). To put one in between: add its name here, and one in each of those.
import { V, PRONG, HOLE, RED_HOSE, LOOM, X, Y, Z, neg } from './machine.js';
import { TOP, SSR, DRIVER, DIMMER, SOCKET, BACK_PRONG, greenWire, MAX, FORK, SPLIT, TEE, RELAY, HX, FACE_UP, FACE_DOWN, POWER as POWER_IN, WHITE_WIRES, PLUNGER, RED, BLUE, YELLOW, ORANGE, WHITE, INK, GREEN } from './parts.js';
import { THREE } from '../board/shapes.js';

export const ORDER = ['open', 'heater', 'sensor', 'forks', 'live', 'out', 'neutral', 'tee', 'gauge', 'valve', 'power', 'plugs', 'scale', 'screen', 'done'], LAST = ORDER.length;
/** when a step begins: it plays from there to the next whole number */
const [, HEATER, SENSOR, FORKS, LIVE, OUT, NEUTRAL, CUT, GAUGE, VALVE, POWER, PLUGS_IN, CELL, LCD, DONE] = ORDER.map((_, i) => i);

const clamp = (x) => Math.max(0, Math.min(1, x)); export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** where something is and which way it looks: `to` is where its mouth or its prong points, `flat` where its flat side faces */
const pose = (at, to, flat) => { const t = to.clone().normalize(), x = t.clone().cross(flat).normalize(); return { at, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, t, x.clone().cross(t))) }; };
/** pushed onto a prong, or still `off` millimetres away from it */
const on = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, off), neg(p.out), p.flat);
const inWorld = (p, prong) => ({ at: prong.at.clone().applyQuaternion(p.q).add(p.at), out: prong.out.clone().applyQuaternion(p.q), flat: prong.flat.clone().applyQuaternion(p.q) });
const dir = (x, y, z) => V(x, y, z).normalize(), MAT = TOP + 3.2;

// ---------------------------------------------------------------- the plugs: [time, pose, by way of] ----
const CLEAR = '#d9e2e8', PURPLE = '#7a5ab2', on2 = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, off), p.out, p.flat);
const down = neg(Y), H1 = { at: V(-64, 296, 47), out: down, flat: X }, H2 = { at: V(-64, 296, 77), out: down, flat: X }, L = { at: V(-54, 286, -60), out: down, flat: X }, NN = { at: V(-70, 286, -46), out: down, flat: X };     // the four places where a plug of the machine meets one of ours: ours comes down into it
const facing = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, -off), p.out, p.flat);                                     // our prong, pointing down
const under = (p, off = 0) => pose(p.at.clone().addScaledVector(p.out, off), neg(p.out), p.flat);                                 // the machine's plug, waiting under it
const lies = (x, z, a = 0, y = MAT) => pose(V(x, y, z), dir(Math.cos(a), 0, Math.sin(a)), Y), jump = (p, off = 0) => on(p, off), BACK1 = inWorld(on(PRONG.power1), BACK_PRONG), BACK2 = inWorld(on(PRONG.power2), BACK_PRONG), over = (x, z) => V(x, 374, z);
const socket = (s, off = 0) => pose(s.clone().addScaledVector(Z, off), neg(Z), Y);
/** a green plug that lies ready in front of the board */
const ready = (x, z, a = 0) => pose(V(x, TOP + 3.9, z), dir(a, 0, -1), Y);
/** something that sits on something else and goes where that goes */
const riding = (p, on, off = 0) => { const q = pose(on.at.clone().addScaledVector(on.to, -off), on.to, on.flat); return { at: q.at.applyQuaternion(p.q).add(p.at), q: p.q.clone().multiply(q.q) }; };
// the thermocouple board out of its socket: straight up, and then turned over in front of you
const maxIn = { at: MAX.at, q: MAX.q }, maxUp = { at: MAX.at.clone().addScaledVector(Y, 21), q: MAX.q }, maxOut = { at: V(-207, TOP + 45, -40), q: new THREE.Quaternion().setFromAxisAngle(X, 0.42).multiply(new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2)) }, small = (x, z, a) => lies(x, z, a, TOP + 2.5);
// the syringe: where it lies, and with its tip in the hole of the thermostat, or that far away from it
const slant = dir(0.46, -0.66, 0.6), into = (off) => pose(HOLE.at.clone().add(V(-0.8, 0.5, -0.4)).addScaledVector(slant, -off), slant, X), onMat = pose(V(-226, TOP + 5.3, 197), X, Y), aloft = V(-110, 600, 130);        // high up: lower, it would fly past the camera
// ---- the tee in the hose from the pump to the boiler: where it is cut, and which way the hose runs there
const C = V(41, 257, 8), UP = dir(0.145, 0.97, -0.195), teeIn = pose(C, UP, dir(0.1, 0, -1)), LEG = Z.clone().applyQuaternion(teeIn.q), foot = C.clone().addScaledVector(LEG, TEE.leg), along = (d, n) => C.clone().addScaledVector(d, n);
const whole = [pose(C, neg(UP), LEG), pose(C, UP, LEG)], apart = [pose(V(47, 287, -2), dir(0.06, -1, -0.12), LEG), pose(V(43, 228, 9), dir(0.35, 0.92, -0.12), LEG)], near = [pose(along(UP, TEE.half + 19), neg(UP), LEG), pose(along(UP, -TEE.half - 19), UP, LEG)], closed = [pose(along(UP, TEE.half), neg(UP), LEG), pose(along(UP, -TEE.half), UP, LEG)];
const slice = dir(0.12, 0, 1), blade = (off, side = 0) => pose(C.clone().addScaledVector(slice, -off).addScaledVector(X, side), slice, UP), ring = { at: V(0, -8.5, 0), to: Y, flat: Z }, flat = (x, z) => pose(V(x, TOP + 3.3, z), Y, Z);
// the bit of hose for the pressure sensor: its foot on the tee, its other end up
const hoseUp = { at: V(48, 277, -76), out: Y, flat: X }, legOn = (off = 0) => pose(foot.clone().addScaledVector(LEG, off), neg(LEG), UP);
// where the plug of the 3-way valve meets the relay's lead
const V1 = { at: V(-62, 300, -30), out: down, flat: X };
/** kind, colour, how far behind its mouth its wire comes out, and its way: [time, pose, by way of, turns of a screw]. shows: you only see it from then on. rides: from then on it goes where another one goes.
    scale: how big it is at a moment */
export const PLUGS = {
  heat1: { kind: 'machine', tail: 21.4, way: [[HEATER, on(PRONG.brew1)], [HEATER + 0.2, on(PRONG.brew1, 17)], [HEATER + 0.5, under(H1, 3)], [HEATER + 0.84, under(H1, 3)], [HEATER + 0.88, under(H1)]] },
  heat2: { kind: 'machine', tail: 21.4, way: [[HEATER + 0.05, on(PRONG.brew2)], [HEATER + 0.26, on(PRONG.brew2, 17)], [HEATER + 0.56, under(H2, 3)], [HEATER + 0.92, under(H2, 3)], [HEATER + 0.96, under(H2)]] },
  ssr1: { kind: 'male', color: RED, tail: 14.2, way: [[HEATER + 0.12, lies(-139, 20, -0.5)], [HEATER + 0.6, facing(H1, 24), over(-104, 40)], [HEATER + 0.7, facing(H1, 22)], [HEATER + 0.86, facing(H1)]] },
  ssr2: { kind: 'male', color: RED, tail: 14.2, way: [[HEATER + 0.18, lies(-139, 72, 0.4)], [HEATER + 0.68, facing(H2, 24), over(-104, 70)], [HEATER + 0.78, facing(H2, 22)], [HEATER + 0.94, facing(H2)]] },
  thermostat: { kind: 'thermostat', set: 'thermostat', way: [[SENSOR, on(HOLE), null, 0], [SENSOR + 0.14, on(HOLE, 9), null, -2.5], [SENSOR + 0.3, pose(V(-182, TOP + 8.2, 82), dir(-1, 0, 0.2), Y), over(-112, 72), -2.5]] },
  // thermal paste in the hole. The syringe comes in from above, at a slant: straight in, it would have to go through the side of the machine
  syringe: { kind: 'syringe', set: 'paste', way: [[SENSOR + 0.18, onMat], [SENSOR + 0.38, into(26), aloft], [SENSOR + 0.44, into(0.4)], [SENSOR + 0.55, into(1.6)], [SENSOR + 0.6, into(26)], [SENSOR + 0.78, onMat, aloft]] },
  plunger: { kind: 'plunger', set: 'paste', rides: { on: 'syringe', from: 0, at: (T) => ({ ...PLUNGER, at: PLUNGER.at.clone().add(V(0, 7 * smooth((T - SENSOR - 0.45) / 0.1), 0)) }) }, way: [] },
  paste: { kind: 'blob', set: 'paste', shows: SENSOR + 0.455, way: [[0, pose(HOLE.at, HOLE.out, Y)]], scale: (T) => { const s = Math.max(0.05, smooth((T - SENSOR - 0.45) / 0.1)), f = smooth((T - SENSOR - 0.9) / 0.08); return [s * (1 + 0.75 * f), s * (1 - 0.72 * f), s * (1 + 0.75 * f)]; } },
  sensor: { kind: 'sensor', set: 'temp', tail: 9.4, way: [[SENSOR + 0.52, lies(-318, 98, 0.5, TOP + 3.7), null, 0], [SENSOR + 0.8, on(HOLE, 24), over(-150, 96), 0], [SENSOR + 0.86, on(HOLE, 8.2), null, 0], [SENSOR + 0.985, on(HOLE), null, 3]] },
  split: { kind: 'split', set: 'temp', tail: 8, way: [[SENSOR + 0.5, small(-320, -44, -Math.PI / 2)], [SENSOR + 0.78, small(-203, 0, -1.68)], [FORKS + 0.3, small(-203, 0, -1.68)], [FORKS + 0.5, pose(V(-206, TOP + 30, 4), dir(0, 0.35, -1), Y)], [FORKS + 0.7, pose(V(-206, TOP + 30, 4), dir(0, 0.35, -1), Y)], [FORKS + 0.95, pose(V(-209, TOP + 7.6, -21), dir(-0.1, 0.12, -1), Y)]] },
  forkR: { kind: 'fork', set: 'temp', color: RED, tail: 14, rides: { on: 'max', from: FORKS + 0.6, at: FORK.red }, way: [[SENSOR + 0.5, small(-314, -68, -1.45)], [SENSOR + 0.78, small(-198.5, -23, -1.45)], [FORKS + 0.36, small(-198.5, -23, -1.45)], [FORKS + 0.5, riding(maxOut, FORK.red, 13)], [FORKS + 0.6, riding(maxOut, FORK.red)]] },
  forkB: { kind: 'fork', set: 'temp', color: BLUE, tail: 14, rides: { on: 'max', from: FORKS + 0.64, at: FORK.blue }, way: [[SENSOR + 0.5, small(-325, -68, -1.7)], [SENSOR + 0.78, small(-208.5, -23, -1.72)], [FORKS + 0.38, small(-208.5, -23, -1.72)], [FORKS + 0.54, riding(maxOut, FORK.blue, 13)], [FORKS + 0.64, riding(maxOut, FORK.blue)]] },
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
  cutA: { kind: 'end', color: RED_HOSE.color, r: RED_HOSE.r, set: 'hose', tail: -0.3, shows: CUT + 0.17, way: [[CUT + 0.17, whole[0]], [CUT + 0.27, apart[0]], [CUT + 0.62, apart[0]], [CUT + 0.74, near[0]], [CUT + 0.84, closed[0]]] },
  cutB: { kind: 'end', color: RED_HOSE.color, r: RED_HOSE.r, set: 'hose', tail: -0.3, shows: CUT + 0.17, way: [[CUT + 0.17, whole[1]], [CUT + 0.27, apart[1]], [CUT + 0.68, apart[1]], [CUT + 0.8, near[1]], [CUT + 0.9, closed[1]]] },
  knife: { kind: 'knife', set: 'tee', way: [[CUT, pose(V(-206, TOP + 4.5, 176), X, Y)], [CUT + 0.1, blade(58, 10), V(-30, 400, 30)], [CUT + 0.18, blade(20, -4)], [CUT + 0.24, blade(60, -12)], [CUT + 0.44, pose(V(-206, TOP + 4.5, 176), X, Y), V(-30, 400, 0)]] },
  tee: { kind: 'tee', set: 'tee', way: [[CUT + 0.26, pose(V(-190, TOP + 5.6, 152), X, Z)], [CUT + 0.52, pose(along(LEG, 34).add(V(14, 0, 0)), UP, LEG), V(-20, 402, 50)], [CUT + 0.6, teeIn]] },
  clampA: { kind: 'clamp', r: RED_HOSE.r, set: 'tee', rides: { on: 'cutA', from: CUT + 0.6, at: ring }, way: [[CUT + 0.3, flat(-224, 152)], [CUT + 0.52, riding(apart[0], ring, -21), V(-20, 408, 0)], [CUT + 0.6, riding(apart[0], ring)]] },
  clampB: { kind: 'clamp', r: RED_HOSE.r, set: 'tee', rides: { on: 'cutB', from: CUT + 0.66, at: ring }, way: [[CUT + 0.34, flat(-240, 152)], [CUT + 0.56, riding(apart[1], ring, -21), V(-10, 404, 40)], [CUT + 0.66, riding(apart[1], ring)]] },
  hoseA: { kind: 'end', color: CLEAR, r: 5.3, set: 'tee', tail: -0.3, way: [[GAUGE + 0.04, pose(V(-292, TOP + 5.5, 156), X, Y)], [GAUGE + 0.32, legOn(26), V(-40, 404, 40)], [GAUGE + 0.42, legOn()]] },
  hoseB: { kind: 'end', color: CLEAR, r: 5.3, set: 'tee', tail: -0.3, way: [[GAUGE + 0.04, pose(V(-340, TOP + 5.5, 160), neg(X), Y)], [GAUGE + 0.34, pose(V(54, 270, -94), dir(0.1, 0.8, -0.6), X), V(-60, 420, 20)], [GAUGE + 0.42, on2(hoseUp)]] },
  clampC: { kind: 'clamp', r: 5.3, set: 'tee', rides: { on: 'hoseA', from: 0, at: ring }, way: [] },
  clampD: { kind: 'clamp', r: 5.3, set: 'tee', rides: { on: 'hoseB', from: 0, at: ring }, way: [] },
  gauge: { kind: 'gauge', set: 'gauge', tail: 49, way: [[GAUGE + 0.4, pose(V(-306, TOP + 12.4, 128), X, Y)], [GAUGE + 0.78, on(hoseUp, 24), over(-30, 40)], [GAUGE + 0.92, on(hoseUp)]] },
  gaugeS: { kind: 'split', set: 'gauge', tail: 8, way: [[PLUGS_IN + 0.04, pose(V(-260, TOP + 3.4, 31), neg(Z), Y)], [PLUGS_IN + 0.14, pose(V(-257, TOP + 11, 6), dir(0.05, 0, -1), Y)], [PLUGS_IN + 0.24, pose(V(-254, TOP + 9, -5), dir(0.05, 0, -1), Y)]] },
  gaugeP: { kind: 'green', n: 3, set: 'gauge', tail: 9.4, way: [[PLUGS_IN + 0.04, ready(-260, 6)], [PLUGS_IN + 0.16, socket(SOCKET.gauge, 9)], [PLUGS_IN + 0.24, socket(SOCKET.gauge)]] },
  relayP: { kind: 'green', n: 3, set: 'relay', tail: 9.4, way: [[PLUGS_IN + 0.26, ready(-246, 6)], [PLUGS_IN + 0.38, socket(SOCKET.relay, 9)], [PLUGS_IN + 0.46, socket(SOCKET.relay)]] },
  valveP: { kind: 'machine', set: 'valve', tail: 21.4, way: [[VALVE, on(PRONG.valve)], [VALVE + 0.16, on(PRONG.valve, 15)], [VALVE + 0.44, under(V1, 3), V(-70, 250, -14)], [VALVE + 0.74, under(V1, 3)], [VALVE + 0.78, under(V1)]] },
  comP: { kind: 'male', color: RED, set: 'valve', tail: 14.2, way: [[VALVE + 0.1, lies(-143, -146)], [VALVE + 0.54, facing(V1, 24), over(-104, -30)], [VALVE + 0.62, facing(V1, 22)], [VALVE + 0.76, facing(V1)]] },
  ncP: { kind: 'female', color: BLUE, set: 'valve', tail: 22, way: [[VALVE + 0.3, lies(-141, -129, 0.05)], [VALVE + 0.76, pose(V(-62, 252, -6), dir(0.5, -0.85, 0.3), Y), over(-104, -16)], [VALVE + 0.88, on(PRONG.valve, 14)], [VALVE + 0.98, on(PRONG.valve)]] },
  board1: { kind: 'green', tail: 9.4, way: [[PLUGS_IN + 0.48, ready(-234, 3)], [PLUGS_IN + 0.62, socket(SOCKET.ssr, 9)], [PLUGS_IN + 0.7, socket(SOCKET.ssr)]] },
  board2: { kind: 'green', tail: 9.4, way: [[PLUGS_IN + 0.72, ready(-216, 4, 0.06)], [PLUGS_IN + 0.86, socket(SOCKET.in12, 9)], [PLUGS_IN + 0.95, socket(SOCKET.in12)]] },
  cellP: { kind: 'green', n: 4, set: 'cell', tail: 9.4, way: [[CELL + 0.3, ready(-278, 8)], [CELL + 0.62, socket(SOCKET.cell, 9), V(-272, TOP + 24, -8)], [CELL + 0.84, socket(SOCKET.cell)]] },
  lcd: { kind: 'lcd', set: 'screen', way: [[LCD, FACE_UP], [LCD + 0.26, FACE_DOWN, V(-408, TOP + 108, 48)], [DONE + 0.02, FACE_DOWN], [DONE + 0.42, FACE_UP, V(-424, TOP + 122, 66)]] },
  whiteP: { kind: 'white', set: 'screen', tail: 9, rides: { on: 'lcd', from: LCD + 0.56, at: POWER_IN }, way: [[LCD + 0.2, small(-346, 24, Math.PI)], [LCD + 0.44, riding(FACE_DOWN, POWER_IN, 15), V(-376, TOP + 66, 26)], [LCD + 0.56, riding(FACE_DOWN, POWER_IN)]] },
  lcdP: { kind: 'green', set: 'screen', tail: 9.4, way: [[LCD + 0.6, ready(-300, 10)], [LCD + 0.84, socket(SOCKET.out5, 10), V(-262, TOP + 52, 4)], [LCD + 0.96, socket(SOCKET.out5)]] },
};
// ---------------------------------------------------------------- a smaller build: only some of the steps, and only what those need ----
/** steps: which, in their order. starts: how much of a step is skipped, when the first part of it is about something that isn't there. still: the machine's own things, that stay as they were. Every other plug
    and wire that isn't in `moves` isn't there at all, and neither are the `groups`. board: what its board doesn't have (parts.js) */
export const BUILDS = {
  pid: {
    steps: ['open', 'heater', 'sensor', 'forks', 'power', 'plugs', 'done'], starts: { plugs: 0.46 }, groups: ['relay', 'cell', 'screen'], board: { without: ['dimmer'], connectors: [3, 5] },
    moves: ['heat1', 'heat2', 'ssr1', 'ssr2', 'thermostat', 'syringe', 'plunger', 'paste', 'sensor', 'split', 'forkR', 'forkB', 'max', 'temp', 'tempR', 'tempB', 'power1', 'power2', 'jump1', 'jump2', 'board1', 'board2', 'dc1m', 'dc1p', 'dc2m', 'dc2p'], still: ['live', 'neutral', 'valveP', 'valveM', 'cutA', 'cutB', 'hose1', 'hose2'],
    views: { open: { at: [-138, 205, 10], yaw: -45, pitch: 30, w: 560, h: 470 }, done: { at: [-138, 212, 14], yaw: -54, pitch: 34, w: 540, h: 440 } }, labels: { board1: '1', board2: '2' }, notNamed: ['Pump dimmer', 'Touchscreen', 'Scale', '3-way valve', 'Relay'],
  },
};
export function poseAt({ way, rides }, T) {
  if (rides && T >= rides.from) return riding(poseAt(PLUGS[rides.on], T), typeof rides.at === 'function' ? rides.at(T) : rides.at); const turned = (q, n) => (n ? q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, n * Math.PI * 2)) : q);
  if (T <= way[0][0]) return way[0][1]; for (let i = 1; i < way.length; i++) if (T < way[i][0]) { const [a, A, , m = 0] = way[i - 1], [b, B, by, n = 0] = way[i], x = smooth((T - a) / (b - a)), at = V(0, 0, 0); if (by) { const c = by.clone().multiplyScalar(2).addScaledVector(A.at, -0.5).addScaledVector(B.at, -0.5), y = 1 - x; at.addScaledVector(A.at, y * y).addScaledVector(c, 2 * x * y).addScaledVector(B.at, x * x); } else at.lerpVectors(A.at, B.at, x); return { at, q: turned(A.q.clone().slerp(B.q, x), m + (n - m) * x) }; } const [, e, , n] = way.at(-1); return { at: e.at, q: turned(e.q, n) };
}

// ---------------------------------------------------------------- the wires: from, to, and what they run past before and after their moment ----
const from = (part, end, d) => ({ at: part.at.clone().add(part.ends[end]), to: d }), fixed = (x, y, z, d) => ({ at: V(x, y, z), to: d }), W = (...l) => l.map((p) => V(...p));
export const CABLES = {
  heat1: { set: 'heat', color: '#e9e9e4', r: 1.35, a: fixed(-79, LOOM.y - 2, 40, dir(0.2, -0.5, 1)), b: 'heat1', when: [HEATER + 0.1, HEATER + 0.55], before: W([-80, 300, 48], [-80, 254, 52]), after: W([-82, 296, 40], [-77, 264, 44]) },
  heat2: { set: 'heat', color: '#33363b', r: 1.35, a: fixed(-75, LOOM.y - 2, 54, dir(0.2, -0.5, 1)), b: 'heat2', when: [HEATER + 0.15, HEATER + 0.6], before: W([-76, 300, 63], [-77, 254, 67]), after: W([-74, 298, 73], [-73, 266, 76]) },
  ssr1: { set: 'heat', color: ORANGE, a: from(SSR, 'ac1', X), b: 'ssr1', when: [HEATER + 0.12, HEATER + 0.62], before: W([-147, TOP + 9, 28], [-146, TOP + 4, 24]), after: W([-138, 268, 36], [-114, 334, 42]), top: V(-90, 357, 45) },
  ssr2: { set: 'heat', color: ORANGE, a: from(SSR, 'ac2', X), b: 'ssr2', when: [HEATER + 0.18, HEATER + 0.7], before: W([-147, TOP + 9, 64], [-146, TOP + 4, 69]), after: W([-138, 268, 62], [-112, 334, 68]), top: V(-88, 357, 72) },
  temp: { set: 'temp', color: '#8d8474', r: 1.5, braid: 0.3, a: 'split', b: 'sensor', when: [SENSOR + 0.52, SENSOR + 0.81], before: W([-332, TOP + 1.7, -14], [-304, TOP + 1.7, 20], [-334, TOP + 1.7, 56], [-306, TOP + 1.7, 90]), after: W([-196, TOP + 2, 11], [-168, TOP + 2.4, 14], [-141, 262, 14], [-114, 334, 14]), top: V(-90, 357, 15), tail: W([-82, 322, 18], [-79, 280, 32], [-68, 250, 53]), reachB: 17 },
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
  hose1: { set: 'hose', color: RED_HOSE.color, r: RED_HOSE.r, a: RED_HOSE.pump, b: 'cutA', when: [CUT + 0.17, CUT + 0.27], before: W([30, 304, -4], [43.6, 277, 4]), after: W([29, 308, -7], [45, 300, -1]), reach: 6 },
  hose2: { set: 'hose', color: RED_HOSE.color, r: RED_HOSE.r, a: RED_HOSE.boiler, b: 'cutB', when: [CUT + 0.17, CUT + 0.27], before: W([24, 211, 17], [36.6, 237, 12]), after: W([26, 210, 16], [37, 217, 12]), reach: 6 },
  hose3: { set: 'tee', color: CLEAR, r: 5.3, braid: 0.16, a: 'hoseA', b: 'hoseB', when: [GAUGE, GAUGE + 0.42], before: W([-306, TOP + 5.5, 157], [-326, TOP + 5.5, 159]), after: W([46, 251, -44], [48, 257, -69]), reach: 9 },
  gaugeW: { set: 'gauge', color: '#23262a', r: 2.1, a: 'gaugeS', b: 'gauge', when: [GAUGE + 0.4, GAUGE + 0.8], before: W([-278, TOP + 2.4, 60], [-344, TOP + 5.6, 72], [-362, TOP + 2.4, 100]), after: W([-268, TOP + 2.4, 48], [-296, TOP + 2.4, 34], [-298, TOP + 2.4, -50], [-290, TOP + 2.4, -112], [-250, TOP + 2.4, -119], [-168, TOP + 3, -119], [-140, 252, -112], [-115, 332, -99]), top: V(-91, 358, -97), tail: W([-58, 346, -97], [-10, 343, -94], [30, 342, -86]), reachB: 10 },
  g1: { set: 'gauge', color: INK, r: 0.8, reach: 3.5, a: { plug: 'gaugeS', at: V(-1.1, 7.4, 0), to: Y }, b: 'gaugeP', pin: 0, when: [GAUGE, PLUGS_IN], before: [], after: [] },
  g2: { set: 'gauge', color: RED, r: 0.8, reach: 3.5, a: { plug: 'gaugeS', at: V(0, 7.4, 0.6), to: Y }, b: 'gaugeP', pin: 1, when: [GAUGE, PLUGS_IN], before: [], after: [] },
  g3: { set: 'gauge', color: '#2f9a5a', r: 0.8, reach: 3.5, a: { plug: 'gaugeS', at: V(1.1, 7.4, 0), to: Y }, b: 'gaugeP', pin: 2, when: [GAUGE, PLUGS_IN], before: [], after: [] },
  ...Object.fromEntries([['gnd', INK, 0], ['vcc', RED, 1], ['sig', YELLOW, 2]].map(([n, color, pin]) => { const o = (pin - 1) * 2.2; return ['relay_' + n, { set: 'relay', color, r: 0.9, reach: 6, a: { at: RELAY.at.clone().add(RELAY.ends[n]), to: neg(X) }, b: 'relayP', pin, when: [PLUGS_IN + 0.26, PLUGS_IN + 0.46], before: W([-262, TOP + 1.6, -137 - o], [-305 + o, TOP + 1.6, -118], [-306 + o, TOP + 1.6, 26], [-274, TOP + 1.6, 45 - o], [-247 + o, TOP + 2, 34]), after: W([-262, TOP + 1.6, -137 - o], [-305 + o, TOP + 1.6, -118], [-306 + o, TOP + 1.6, 18], [-272, TOP + 2.4, 32 - o], [-245 + o, TOP + 6, 6]) }]; })),
  valveM: { set: 'valve', color: '#c9762f', r: 1.35, a: fixed(LOOM.x, 296, -18, dir(0.1, -1, 0.2)), b: 'valveP', when: [VALVE + 0.02, VALVE + 0.46], before: W([-85, 268, -12], [-76, 234, 4]), after: W([-82, 262, -19], [-66, 258, -28]) },
  com: { set: 'valve', color: PURPLE, a: { at: RELAY.at.clone().add(RELAY.ends.com), to: X }, b: 'comP', when: [VALVE + 0.1, VALVE + 0.56], before: W([-170, MAT + 1, -142]), after: W([-138, 246, -124], [-124, 250, -76], [-118, 282, -26]), top: V(-91, 357, -6), tail: W([-72, 346, -20]) },
  nc: { set: 'valve', color: PURPLE, a: { at: RELAY.at.clone().add(RELAY.ends.nc), to: X }, b: 'ncP', when: [VALVE + 0.3, VALVE + 0.8], before: W([-172, MAT + 1, -129]), after: W([-140, 245, -118], [-122, 248, -70], [-115, 286, -18]), top: V(-90, 357, 5), tail: W([-81, 326, 2], [-80, 268, -6], [-74, 233, 6]) },
  dc1m: { set: 'signal', color: INK, r: 1.0, a: from(SSR, 'minus', neg(X)), b: 'board1', pin: 0, when: [PLUGS_IN + 0.48, PLUGS_IN + 0.7], before: W([-247, TOP + 9, 29], [-240, TOP + 5, 20]), after: W([-248, TOP + 12, 26], [-240, TOP + 9, 4]) },
  dc1p: { set: 'signal', color: RED, r: 1.0, a: from(SSR, 'plus', neg(X)), b: 'board1', pin: 1, when: [PLUGS_IN + 0.48, PLUGS_IN + 0.7], before: W([-252, TOP + 9, 54], [-244, TOP + 5, 26]), after: W([-252, TOP + 12, 50], [-240, TOP + 9, 10]) },
  dc2m: { set: 'supply', color: INK, r: 1.0, a: from(DRIVER, 'minus', neg(X)), b: 'board2', pin: 0, when: [PLUGS_IN + 0.72, PLUGS_IN + 0.95], before: W([-262, TOP + 5, 104], [-274, TOP + 4, 66], [-250, TOP + 4, 38], [-222, TOP + 3, 24]), after: W([-262, TOP + 5, 104], [-272, TOP + 4, 62], [-246, TOP + 5, 28], [-224, TOP + 7, 2]) },
  dc2p: { set: 'supply', color: RED, r: 1.0, a: from(DRIVER, 'plus', neg(X)), b: 'board2', pin: 1, when: [PLUGS_IN + 0.72, PLUGS_IN + 0.95], before: W([-264, TOP + 5, 112], [-278, TOP + 4, 64], [-252, TOP + 4, 42], [-218, TOP + 3, 28]), after: W([-264, TOP + 5, 112], [-276, TOP + 4, 60], [-248, TOP + 5, 32], [-220, TOP + 7, 6]) },
  ...Object.fromEntries([INK, WHITE, '#7a5138', RED].map((color, i) => { const o = (i - 1.5) * 1.9; return ['cell' + i, { set: 'cell', color, r: 0.8, reach: 4, a: { at: HX.at.clone().add(HX.ends[i]), to: X }, b: 'cellP', pin: i, when: [CELL + 0.3, CELL + 0.8], before: W([-306, TOP + 7, -124 + o], [-290 + o, TOP + 7, -104], [-289 + o, TOP + 1.6, -20], [-283 + o, TOP + 1.6, 22]), after: W([-306, TOP + 7, -124 + o], [-290 + o, TOP + 7, -104], [-287 + o, TOP + 2, -34], [-270 + o, TOP + 7, -10]) }]; })),
  // the touchscreen's lead: red and black, side by side. last: where it runs once the screen lies on its back again
  ...Object.fromEntries([['minus', INK, 0], ['plus', RED, 1]].map(([n, color, pin]) => { const o = pin ? 1.1 : -1.1; return ['lcd_' + n, { set: 'screen', color, r: 0.95, reach: 4.5, a: { plug: 'whiteP', at: WHITE_WIRES[n], to: neg(Y) }, b: 'lcdP', pin, when: [LCD + 0.2, LCD + 0.5], before: W([-326, TOP + 1.4, 26 + o], [-318, TOP + 1.4, 44 + o], [-303 + o, TOP + 1.4, 36]), after: W([-388, TOP + 39, 30 + o], [-362, TOP + 24, 32 + o], [-326, TOP + 3, 30 + o]), later: [DONE + 0.04, DONE + 0.42], last: W([-394, TOP + 2.2, 110 + o], [-354, TOP + 1.8, 84 + o], [-300, TOP + 1.8, 42 + o]) }]; })),
};
/** the points a wire runs through at a moment. plugs: where they are then */
export function cableAt(c, T, plugs) {
  const end = (e, pin) => { if (e.plug) { const p = plugs[e.plug]; return { at: e.at.clone().applyQuaternion(p.q).add(p.at), to: e.to.clone().applyQuaternion(p.q) }; } if (typeof e !== 'string') return e; const p = plugs[e], back = V(0, -1, 0).applyQuaternion(p.q), o = pin === undefined ? V(0, -PLUGS[e].tail, 0) : greenWire(PLUGS[e].n ?? 2, pin); return { at: o.applyQuaternion(p.q).add(p.at), to: back }; }, a = end(c.a), b = end(c.b, c.pin), x = smooth((T - c.when[0]) / (c.when[1] - c.when[0])), before = c.before, after = [...c.after, ...(c.top ? [c.top] : []), ...(c.tail ?? [])], n = after.length;
  // before its moment it has fewer places to run past: the missing ones are put along its way, and spread out as it goes
  const early = Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) * (before.length - 1) : 0, j = Math.min(before.length - 1, Math.floor(t)), k = Math.min(before.length - 1, j + 1); return before[j].clone().lerp(before[k], t - j); }), outside = c.after.length, mid = early.map((p, i) => { const q = p.clone().lerp(after[i], x); if (c.top) q.y += Math.sin(Math.PI * x) * (i > outside ? 128 : i === outside ? 34 : 10); else if (c.b === 'link') q.y += Math.sin(Math.PI * x) * 120; if (c.last) { const y = smooth((T - c.later[0]) / (c.later[1] - c.later[0])); q.lerp(c.last[i], y).y += Math.sin(Math.PI * y) * 60; } return q; }), reach = c.reach ?? 9 * (c.r ? 0.9 : 1);
  return [a.at, a.at.clone().addScaledVector(a.to, reach), ...mid, b.at.clone().addScaledVector(b.to, c.reachB ?? reach), b.at];
}
