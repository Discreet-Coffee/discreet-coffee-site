// What Discreet adds, and what is on the ends of its wires: drawn from Skorch's photos of 26 December 2026. Millimetres, as in machine.js.
// A connector points along its own y: its mouth or the foot of its prong is at 0, its wire comes out at the other end. Its flat side faces z.
import { THREE, Kit, V, rounded, soft, turned, prong, thread, print, sheet, outline, seeThrough, X, Y, Z, neg } from './machine.js';
import { mainBoard, build, BH } from '../board/parts.js';


export const TOP = 232;                                                      // the top of the mat
export const RED = '#d22f2a', BLUE = '#2456a8', YELLOW = '#edb02a', ORANGE = '#e2502c', WHITE = '#f2f2ee', INK = '#26292d', GREEN = '#57b56b';
const METAL = '#d2d4d2';
const block = (w, d, y0, y1) => new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0);
/** a flat sleeve, a bit rounder than a box */
const sleeve = (w, d, y0, y1, w2 = w, d2 = d) => { const p = (a, b) => rounded([[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]], Math.min(a, b) * 0.42, 5), A = p(w, d), B = p(w2, d2), pos = [], n = A.length, at = (l, y, i) => [l[i % n][0], y, l[i % n][1]]; for (let i = 0; i < n; i++) { const a = at(A, y0, i), b = at(A, y0, i + 1), c = at(B, y1, i + 1), d3 = at(B, y1, i); pos.push(...a, ...d3, ...c, ...a, ...c, ...b); for (const [l, y, up] of [[A, y0, 0], [B, y1, 1]]) { const q = [[0, y, 0], at(l, y, i), at(l, y, i + 1)]; pos.push(...(up ? [q[0], q[2], q[1]] : q).flat()); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return soft(g, 0.9); };

// ---------------------------------------------------------------- connectors ----
/** the machine's own plug: white plastic */
export function machinePlug() { const g = new THREE.Group(), k = new Kit(); k.add(sleeve(8.4, 5.8, -19.5, 0, 8.4, 5.8), '#efebdf', 'satin').add(block(6.6, 1.3, -0.4, 0.06), '#5b5a55', 'matt').add(sleeve(5.4, 4.2, -21.5, -19.4, 6.6, 5), '#e4dfd1', 'satin'); return k.done(g); }
/** a spade connector you push on: a coloured sleeve */
export function female(color) { const g = new THREE.Group(), k = new Kit(); k.add(sleeve(8.8, 5.2, -11, 0, 9, 5.4), color, 'satin').add(block(6.6, 1.3, -0.4, 0.06), '#3a1513', 'matt').add(sleeve(6.2, 5.6, -13, -11, 8.8, 5.2), color, 'satin'); turned(k, [[3.1, 0], [3.1, 8], [2.7, 9.6], [0, 9.6]], V(0, -12.6, 0), neg(Y), color, 'satin', 24); return k.done(g); }
/** the other half: a prong with a coloured sleeve behind it */
export function male(color) { const g = new THREE.Group(), k = new Kit(); prong(k, { at: V(0, 0, 0), out: Y, flat: Z }); k.add(block(5.4, 1.6, -2.4, 0.2), METAL, 'metal'); turned(k, [[0, 0], [3.0, 0], [3.0, 10.4], [2.5, 12.4], [0, 12.4]], V(0, -2, 0), neg(Y), color, 'satin', 24); return k.done(g); }
/** the jumper: it slides on like any other, and has a prong of its own on its back for the plug that was there */
export const BACK_PRONG = { at: V(0, -5, 2.2), out: V(0, -0.42, 0.9075), flat: V(0, 0.9075, 0.42) };
export function piggyback(color) { const g = new THREE.Group(), k = new Kit(); k.add(block(7.6, 0.8, -8.4, 0).translate(0, 0, -1.5), METAL, 'metal'); for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(1.45, 1.45, 8.4, 14).translate(s * 2.9, -4.2, 0.2), METAL, 'metal'); k.add(block(3.2, 0.8, -8.4, 0).translate(0, 0, 1.3), METAL, 'metal'); prong(k, BACK_PRONG); k.add(block(5.2, 2.4, -10.6, -8.2), METAL, 'metal'); turned(k, [[0, 0], [2.9, 0], [2.9, 10], [2.4, 12.2], [0, 12.2]], V(0, -10, 0), neg(Y), color, 'satin', 24); return k.done(g); }
const P = 2.54;
/** the green plug for the board, with n wires: black is −, red is + */
export function greenPlug(n = 2) { const g = new THREE.Group(), k = new Kit(), w = n * P + 1.35; k.add(block(w - 1.9, 4.0, -0.2, 5.6), GREEN, 'satin').add(sleeve(w, 7.4, -9.5, 0, w, 7.4), GREEN, 'satin'); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * P; turned(k, [[0, 0], [1.02, 0], [1.02, 0.12], [0, 0.12]], V(x, -4.6, 3.66), Z, METAL, 'metal', 16); k.add(new THREE.BoxGeometry(1.6, 0.36, 0.05).translate(x, -4.6, 3.8), '#54585b', 'matt'); if (i) k.add(new THREE.BoxGeometry(0.22, 9, 0.06).translate(x - P / 2, -4.7, 3.7), '#3f9a55', 'matt'); } return k.done(g); }
/** where its wire number i comes out */
export const greenWire = (n, i) => V((i - (n - 1) / 2) * P, -9.4, 0);
/** the K-type sensor: a small hollow bolt with the wire coming out of its back. Its thread points along y */
export function sensor() { const g = new THREE.Group(), k = new Kit(), at = V(0, 0, 0), back = neg(Y), C = '#c9b98f'; thread(k, 2, 8, C); turned(k, [[0, 0], [4.05, 0], [4.05, 3.6], [0, 3.6]], at, back, C, 'metal', 6); turned(k, [[0, 3.6], [2.7, 3.6], [2.7, 8.6], [2.2, 9.4], [0, 9.4]], at, back, C, 'metal', 24); return k.done(g); }
/** a fork that goes under a screw: the middle of its slot is at 0, and it slides in along y. Its flat side faces z */
export function fork(color) { const g = new THREE.Group(), k = new Kit(), s = new THREE.Shape(rounded([[-1.4, -7], [1.4, -7], [1.4, -4.6], [3.1, -2.6], [3.1, 2.6], [1.65, 2.6], [1.65, -1.5], [-1.65, -1.5], [-1.65, 2.6], [-3.1, 2.6], [-3.1, -2.6], [-1.4, -4.6]], [0, 0, 0.6, 0.8, 0.5, 0.5, 1.5, 1.5, 0.5, 0.5, 0.8, 0.6], 4).map((p) => new THREE.Vector2(...p))); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }).translate(0, 0, -0.35), METAL, 'metal'); turned(k, [[0, 0], [2.2, 0], [2.2, 6.4], [1.7, 8], [0, 8]], V(0, -6, 0), neg(Y), color, 'satin', 20); return k.done(g); }
/** the black sleeve where the sensor's braided wire becomes two */
export const SPLIT = { red: V(1, 7.4, 0), blue: V(-1, 7.4, 0) };
export function split() { const g = new THREE.Group(), k = new Kit(); turned(k, [[0, -8], [2.1, -8], [2.35, -7], [2.35, 6.4], [1.9, 7.6], [0, 7.6]], V(0, 0, 0), Y, '#1d1f22', 'satin', 20); return k.done(g); }

const BRASS = '#c9a75e', CHROME = '#cfd2d4';
/** a barb for a hose: ridges that get wider towards its foot, from `at` along `d` */
const barb = (k, at, d, long = 16) => { const p = [[2.3, 0]]; for (let y = 0; y < long - 3; y += 3.6) p.push([3.45, y + 0.1], [2.75, y + 3.5]); p.push([2.5, long], [1.7, long], [1.7, long - 0.6], [0, long - 0.6]); return turned(k, p, at, d, BRASS, 'metal', 24); };
/** the end of a hose that has been cut: it looks along y */
export function hoseEnd(color, r) { const g = new THREE.Group(), k = new Kit(); k.lathe(0, 0, [[r + 0.03, -1], [r + 0.03, 0.32], [2.9, 0.32], [2.9, -5]], color, 'matt', 32).cyl(0, 0, 2.95, -4.6, -4.4, '#2a2020', 'matt'); return k.done(g); }
/** the knife that cuts the hose: its blade points along y */
export function knife() { const g = new THREE.Group(), k = new Kit(); k.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-8, -4], [8, -4], [8, 24], [-8, 36]].map((p) => new THREE.Vector2(...p))), { depth: 0.6, bevelEnabled: false }).translate(0, 0, -0.3), '#dfe2e4', 'metal'); k.add(sleeve(21, 8, -96, -3, 18, 7), '#e8b32b', 'satin').add(sleeve(21.6, 8.6, -84, -34, 21.6, 8.6), '#2a2c30', 'satin'); return k.done(g); }
/** the tee: its straight part is along y, its third end points along z */
export const TEE = { half: 8.4, leg: 11.6 };
export function tee() { const g = new THREE.Group(), k = new Kit(), o = V(0, 0, 0); turned(k, [[0, -TEE.half], [4.6, -TEE.half], [5.4, -TEE.half + 0.8], [5.4, TEE.half - 0.8], [4.6, TEE.half], [0, TEE.half]], o, Y, BRASS, 'metal', 28); turned(k, [[5.4, 0], [5.4, TEE.leg - 0.8], [4.6, TEE.leg], [0, TEE.leg]], o, Z, BRASS, 'metal', 28); barb(k, V(0, TEE.half, 0), Y); barb(k, V(0, -TEE.half, 0), neg(Y)); barb(k, V(0, 0, TEE.leg), Z); return k.done(g); }
/** a clamp with one ear, round a hose that runs along y */
export function clamp(r) { const g = new THREE.Group(), k = new Kit(); turned(k, [[r + 0.1, -3.2], [r + 0.75, -3.2], [r + 0.75, 3.2], [r + 0.1, 3.2], [r + 0.1, -3.2]], V(0, 0, 0), Y, CHROME, 'metal', 32); k.add(new THREE.BoxGeometry(3.4, 6.4, 2.6).translate(0, 0, r + 1.7), CHROME, 'metal'); return k.done(g); }
/** the pressure sensor with its hose barb. The barb points along y; the hose ends at 0, and the wire comes out at the back */
export function gauge() { const g = new THREE.Group(), k = new Kit(), at = V(0, 0, 0), b = neg(Y); barb(k, at, Y, 15); turned(k, [[0, 0], [7.6, 0], [7.6, 11], [0, 11]], at, b, BRASS, 'metal', 6); turned(k, [[0, 11], [5, 11], [5, 13], [11.4, 13], [11.4, 19], [0, 19]], at, b, '#c5c9cc', 'metal', 6); turned(k, [[0, 19], [11.8, 19], [12.2, 19.6], [12.2, 39.4], [11.6, 40], [0, 40]], at, b, '#d5d8da', 'metal', 40); turned(k, [[0, 40], [4.6, 40], [4.6, 45], [3.4, 49], [0, 49]], at, b, '#1d1f22', 'satin', 24); return k.done(g); }

// ---------------------------------------------------------------- the parts themselves ----
const label = (g, w, d, y, k, draw, at = V(0, 0, 0)) => { const m = sheet(outline({ w, d, r: 0.8 }), w, d, print(w, d, k, draw), 0, null, '#3a3a3a'); m.position.set(at.x, y, at.z); g.add(m); };
export const SSR = { at: V(-192, TOP, 46), ends: { ac1: V(40, 15.4, -14.4), ac2: V(40, 15.4, 14.4), minus: V(-42, 15.4, -14.4), plus: V(-42, 15.4, 14.4) } };
export function ssr() {                                                      // mains side to the machine, low voltage side away from it
  const g = new THREE.Group(), k = new Kit(), C = '#e8e2cf', D = '#dcd5c0'; k.box(-30, 30, 0, 3.4, -22.3, 22.3, '#b9bdc0', 'metal'); const s = new THREE.Shape([[-30, -22.3], [30, -22.3], [30, -7], [24, -7], [24, 7], [30, 7], [30, 22.3], [-30, 22.3], [-30, 7], [-24, 7], [-24, -7], [-30, -7]].map((p) => new THREE.Vector2(p[0], -p[1]))); k.add(new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 3.4, 0), C, 'satin').box(-17.5, 17.5, 13, 22, -22.3, 22.3, C, 'satin');
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const cx = x * 23.6, cz = z * 14.4; k.box(cx - 5.6, cx + 5.6, 13.2, 14.2, cz - 6, cz + 6, METAL, 'metal').cyl(cx, cz, 4.1, 14.2, 17, '#d8dad8', 'metal').block(cx, cz, 5.4, 1, 17, 17.06, '#54585b', 'matt').block(cx, cz, 1, 5.4, 17, 17.06, '#54585b', 'matt').box(cx - 6.4, cx + 6.4, 13.2, 17.6, cz + z * 6.4 - 0.7, cz + z * 6.4 + 0.7, D, 'satin'); }
  for (const [x, z, c] of [[1, -1, RED], [1, 1, RED], [-1, -1, INK], [-1, 1, RED]]) { const a = V(x * 23.6, 14.9, z * 14.4), l = x > 0 ? 40 : 42; k.add(new THREE.CylinderGeometry(4.6, 4.6, 0.9, 24).translate(a.x, 14.7, a.z), METAL, 'metal').block(x * 28, a.z, 5, 3.6, 14.4, 15.2, METAL, 'metal'); turned(k, [[0, 0], [2.7, 0], [2.7, l - 32], [2.1, l - 29.4], [0, l - 29.4]], V(x * 29.6, 15.2, a.z), V(x, 0, 0), c, 'satin', 20); }
  k.done(g); label(g, 33, 42, 22.03, 22, (p) => { const T = { turn: 90, color: '#33373b' }; p.fill('#f3f2ec').frame(1, 1, 32, 41, '#7f868c', 0.25).text('SSR-40 DA', 25.5, 12.6, 4.3, { ...T, color: '#c3332c', weight: 800 }).text('Solid State Relay', 20.4, 14.4, 2.5, { ...T, weight: 500 }).text('1 ~', 28.8, 6, 3, T).text('~ 2', 28.8, 36, 3, T).text('4 −', 4, 6, 3, T).text('+ 3', 4, 36, 3, T).text('Input', 9.8, 21, 2.7, { ...T, weight: 500 }).line([[5, 9.5], [9.8, 9.5], [9.8, 16]], '#7f868c', 0.3).line([[5, 32.5], [9.8, 32.5], [9.8, 26]], '#7f868c', 0.3).disc(14.6, 33, 2.3, '#2b2f34', 1.55, '#5a1512'); }); return g;
}
export const LAMP = V(-1.9, 22.3, 12);                                       // the SSR's own little light
export const DRIVER = { at: V(-202, TOP, 112), ends: { a: V(31, 9, -4.5), b: V(31, 9, 4.5), minus: V(-31, 9, -2), plus: V(-31, 9, 2) } };
export function ledDriver() {
  const g = new THREE.Group(), k = new Kit(), C = '#f4f4f1', bar = (x0, x1, h, d) => k.add(new THREE.ExtrudeGeometry(new THREE.Shape(rounded([[-d / 2, 0], [d / 2, 0], [d / 2, h], [-d / 2, h]], [1, 1, 3, 3]).map((p) => new THREE.Vector2(...p))), { depth: x1 - x0, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, 0, 0), C, 'satin'); bar(-22, 22, 20, 31); bar(-29.5, -22, 17.4, 27); bar(22, 29.5, 17.4, 27); for (const x of [-1, 1]) { k.box(x * 31.6 - 3, x * 31.6 + 3, 0, 2.6, -9, 9, C, 'satin'); for (let i = -2; i <= 2; i++) k.box(x * 25.8 + i * 1.3 - 0.3, x * 25.8 + i * 1.3 + 0.3, 17.2, 17.75, -10, 10, '#dcdcd8', 'satin'); }
  k.done(g); label(g, 42, 25, 20.03, 20, (p) => { p.fill('#f4f4f1').text('LED DRIVER', 21, 7.4, 4.6, { color: '#83888c', weight: 600, gap: 0.3 }).text('Output: 12 V DC 1 A', 21, 14.2, 3, { color: '#83888c', weight: 500 }).text('IN', 38.6, 21, 2.3, { color: '#83888c' }).text('OUT', 4.2, 21, 2.3, { color: '#83888c' }); }); return g;
}
/** the relay that lets the pressure go. Its mains side looks at the machine */
export const RELAY = { at: V(-212, TOP, -137), ends: { no: V(25.5, 8.6, -5.08), com: V(25.5, 8.6, 0), nc: V(25.5, 8.6, 5.08), vcc: V(-24.5, 6.4, -2.54), sig: V(-24.5, 6.4, 0), gnd: V(-24.5, 6.4, 2.54) } };
export function relay() {
  const g = new THREE.Group(), k = new Kit(), B = '#2f66c9'; k.box(-26, 26, 2.4, 4, -13.5, 13.5, '#1c1d20', 'satin'); for (const x of [-22.5, 22.5]) for (const z of [-10.6, 10.6]) k.cyl(x, z, 2.6, 0, 2.4, '#e8e8e4', 'satin'); k.box(14.6, 23.6, 4, 13.4, -7.8, 7.8, B, 'satin'); for (const z of [-5.08, 0, 5.08]) { k.cyl(19, z, 1.95, 13.38, 13.5, '#1d3f86').cyl(19, z, 1.65, 13.4, 13.62, '#c6c8c6', 'metal').block(19, z, 2.9, 0.5, 13.5, 13.66, '#55585a').box(23.5, 23.7, 5.4, 10.6, z - 1.9, z + 1.9, '#15233f'); }
  k.box(-7, 12.4, 4, 19.4, -7.9, 7.9, B, 'satin').block(-24, 0, 2.5, 3 * P, 4, 6.6, '#28272a'); for (const i of [-1, 0, 1]) k.block(-24, i * P, 0.64, 0.64, 6.6, 12.4, '#cdb87e', 'metal'); k.dome(-16.4, -6, 1.5, 4, 3.4, '#4fbf62', 'shiny').dome(-16.4, 6, 1.5, 4, 3.4, '#d5402f', 'shiny').block(-13, 0, 2.6, 5.2, 4, 9.2, '#e3c33a', 'satin').smd(-10.6, -4.2, 1.2, 2.2, 4, 0.6, '#232326', 'z').smd(-10.6, 4.2, 1.2, 2.2, 4, 0.6, '#232326', 'z').done(g);
  label(g, 19, 15.4, 19.43, 26, (p) => p.fill(B).text('5 V RELAY', 9.5, 5, 2.7, { color: '#dbe7fb', weight: 700 }).text('05VDC', 9.5, 10.2, 2.5, { color: '#dbe7fb', weight: 600 }), V(2.7, 0, 0)); label(g, 52, 27, 4.03, 20, (p) => { p.fill('#1c1d20'); for (const [s, z] of [['NO', -5.08], ['COM', 0], ['NC', 5.08]]) p.text(s, 38.6, 13.5 + z, 2.1, { color: '#e8eae8', weight: 700 }); p.text('1 Relay Module', 26, 25, 2.5, { color: '#e8eae8', weight: 600 }).text('VCC', 5.4, 13.5 - P, 1.3, { color: '#e8eae8' }).text('IN', 5.4, 13.5, 1.3, { color: '#e8eae8' }).text('GND', 5.4, 13.5 + P, 1.3, { color: '#e8eae8' }); }); return g;
}
/** the scale: a load cell between two plates, a cup on it, and its HX711 board next to it. HX: where the four wires to the board start */
export const SCALE = { at: V(-424, TOP, -112) }, HX = { at: V(-338, TOP, -126), ends: [0, 1, 2, 3].map((i) => V(17.5, 5.2, (1.5 - i) * -P)) };
export function scale() {
  const g = new THREE.Group(), k = new Kit(), plate = (w, y0, y1, color, skin) => k.add(new THREE.ExtrudeGeometry(outline({ w, d: w, r: 9 }), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), color, skin); plate(98, 0, 4, '#2a2e34', 'satin'); const A = '#cdd1d4';
  k.box(-6.4, 6.4, 7, 19.7, -40, 40, A, 'metal').box(-6.4, 6.4, 4, 7, 20, 40, '#2a2e34', 'satin').box(-6.4, 6.4, 19.7, 22.7, -40, -20, '#2a2e34', 'satin').box(-6.5, 6.5, 8, 18.7, -11, 11, '#f0f0ec', 'satin'); for (const z of [-35, -20, 20, 35]) k.cyl(0, z, 2.2, 19.7, 19.76, '#3a3e42', 'matt');
  // its own four wires, to the HX711 board
  const hx = HX.at.clone().sub(SCALE.at); [['#d22f2a', -1.5], ['#26292d', -0.5], ['#f2f2ee', 0.5], ['#3a9a55', 1.5]].forEach(([c, i]) => k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(6, 12, 22 + i * 1.6), V(20, 8, 26 + i * 1.8), V(44, 5, 14 + i * 2.2), V(60, 2.2, -8 + i * 2.6), V(hx.x - 17.5, 5.2, hx.z + i * P)], false, 'centripetal'), 40, 0.75, 8), c, 'satin'));
  k.box(hx.x - 17, hx.x + 17, 1.6, 3.2, hx.z - 10.5, hx.z + 10.5, '#2f7d4c', 'satin').block(hx.x, hx.z, 4.2, 10, 3.2, 4.8, '#232325', 'satin').block(hx.x - 15.2, hx.z, 2.5, 6 * P, 3.2, 5.7, '#28272a').block(hx.x + 15.2, hx.z, 2.5, 4 * P, 3.2, 5.7, '#28272a').smd(hx.x + 8, hx.z - 6, 1.2, 2.2, 3.2, 0.7, '#8b6a4c', 'z').smd(hx.x + 8, hx.z + 6, 1.2, 2.2, 3.2, 0.7, '#8b6a4c', 'z').smd(hx.x - 8, hx.z - 7, 1.2, 2.2, 3.2, 0.7, '#232326', 'z');
  k.done(g); const top = new THREE.Mesh(new THREE.ExtrudeGeometry(outline({ w: 98, d: 98, r: 9 }), { depth: 3.4, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 22.7, 0), new THREE.MeshPhongMaterial({ color: '#dfeaf2', transparent: true, opacity: 0.42, specular: '#8fa0ad', shininess: 80, depthWrite: false })); top.renderOrder = 2; g.add(top); return g;
}
export const CUP = V(-424, TOP + 26.1, -112);
export function cup() { const g = new THREE.Group(), k = new Kit(), W = '#f6f5f1'; k.lathe(0, 0, [[0, 0], [15, 0], [17, 1], [24, 12], [29, 28], [31, 46], [30.4, 47], [29.6, 46], [27.6, 28], [22.6, 13], [0, 9]], W, 'shiny'); k.add(new THREE.CylinderGeometry(28.4, 28.4, 0.3, 40).translate(0, 32, 0), '#6b3f22', 'shiny'); k.add(new THREE.TorusGeometry(11, 2.7, 12, 28, Math.PI * 1.15).rotateZ(-Math.PI * 0.57).translate(30.5, 27, 0), W, 'shiny'); return k.done(g); }
/** the touchscreen, on a low stand, so that you read it from the left. page: a picture of what is on it; lit: how bright (0 is off) */
export const SCREEN = { at: V(-424, TOP, 74), tip: 0.13, up: 16.5, usb: V(-98.5, -3.4, -6) };
export function touchscreen(page) {
  const g = new THREE.Group(), tip = new THREE.Group(), k = new Kit(), w = 193, d = 111; k.add(new THREE.ExtrudeGeometry(outline({ w, d, r: 6 }), { depth: 2.4, bevelEnabled: false }).rotateX(-Math.PI / 2), '#0d0f12', 'shiny').add(new THREE.ExtrudeGeometry(outline({ w: 166, d: 98, r: 3 }), { depth: 8.6, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -8.6, 0), '#d9dcdf', 'satin').box(-96.5, -83, -7, 0, -26, 14, '#d9dcdf', 'satin'); for (const z of [-6]) k.box(-96.9, -96.4, -5.2, -1.6, z - 4.6, z + 4.6, '#2a2c30', 'matt'); k.done(tip);
  const picture = new THREE.Mesh(new THREE.PlaneGeometry(154, 90.2).rotateX(-Math.PI / 2).translate(0, 2.45, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', map: page ?? null, transparent: true, opacity: 0, depthWrite: false })); picture.renderOrder = 2; tip.add(picture); tip.rotation.set(0, -Math.PI / 2, 0); const lean = new THREE.Group(); lean.add(tip); lean.rotation.z = SCREEN.tip; lean.position.y = SCREEN.up; g.add(lean);
  const q = new Kit(); for (const z of [-62, 62]) q.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-50, 0], [50, 0], [50, 14.2], [42, 13.2], [-50, 1.4]].map((p) => new THREE.Vector2(...p))), { depth: 5, bevelEnabled: false }).translate(0, 0, z - 2.5), '#2a2e34', 'satin'); q.done(g); g.userData.picture = picture; return g;
}
/** where the touchscreen's USB socket is, and which way it looks */
export const USB = (() => { const q = new THREE.Quaternion().setFromAxisAngle(Z, SCREEN.tip).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -Math.PI / 2)); return { at: SCREEN.usb.clone().applyQuaternion(q).add(V(0, SCREEN.up, 0)).add(SCREEN.at), out: neg(X).applyQuaternion(q), flat: Y.clone().applyQuaternion(q) }; })();
/** a USB-C plug: it goes in along y */
export function usbPlug() { const g = new THREE.Group(), k = new Kit(); k.add(sleeve(8.2, 2.6, -0.5, 6, 8.2, 2.6), METAL, 'metal').add(sleeve(11.6, 6.4, -17, -0.4, 11.6, 6.4), '#1f2125', 'satin').add(sleeve(6, 5, -23, -17, 10, 6), '#1f2125', 'satin'); return k.done(g); }
/** the green cutting mat of his videos, a big one, on a white block as high as the inside of the machine */
export const MAT = { w: 354, d: 356, x: -308, z: 10 };
export function mat() {
  const g = new THREE.Group(), { w, d, x, z: mid } = MAT; const b = new THREE.BoxGeometry(w + 14, TOP - 2.6, d + 14, 1, 8, 1).translate(x, (TOP - 2.6) / 2, mid), p = b.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / TOP; c.set([0.93 + 0.04 * y, 0.945 + 0.03 * y, 0.965 + 0.02 * y, Math.min(1, y / 0.55)], i * 4); } b.setAttribute('color', new THREE.BufferAttribute(c, 4)); const base = new THREE.Mesh(b, new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, specular: '#000', emissive: '#3c4046' })); base.receiveShadow = true; base.renderOrder = -1; g.add(base); /* a block that fades out towards the table */ const m = new THREE.Group(), q = new Kit(); q.add(new THREE.ExtrudeGeometry(outline({ w, d, r: 5 }), { depth: 2.4, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -2.5, 0), '#245548', 'matt').done(m);
  m.add(sheet(outline({ w, d, r: 5 }), w, d, print(w, d, 9, (p) => { p.fill('#2d6a5a'); const L = (a, b, c, e, t, o) => p.line([[a, b], [c, e]], `rgba(233, 242, 238, ${o})`, t); for (let x = w - 11; x > 6; x -= 10) L(x, 5, x, d - 5, Math.round((w - 11 - x) / 10) % 5 ? 0.28 : 0.55, Math.round((w - 11 - x) / 10) % 5 ? 0.34 : 0.62); for (let i = 1; i * 10 < d - 5; i++) L(5, i * 10, w - 5, i * 10, i % 5 ? 0.28 : 0.55, i % 5 ? 0.34 : 0.62); L(13, d - 16, w - 11, 60, 0.4, 0.4); L(13, d - 16, 213, 10, 0.4, 0.4); p.frame(5, 5, w - 5, d - 5, 'rgba(233, 242, 238, 0.75)', 0.7); }), 0, null, '#141414')); m.position.set(x, TOP, mid); g.add(m); return g;
}

// The whole board with everything plugged in, turned so that its connectors look to the front and the dimmer is next to the machine
export const BOARD = { at: V(-226, TOP + 5, -72), turn: Math.PI / 2 };
const spot = (x, y, z) => V(x, y, z).applyAxisAngle(Y, BOARD.turn).add(BOARD.at), deep = (y) => y - BH / 2;
/** where the board's plugs go in, and where the dimmer's three wires start (its mains side is under it, at its end) */
export const SOCKET = Object.fromEntries(Object.entries({ cell: 6.84, gauge: 17.5, relay: 26.94, ssr: 35.07, out5: 41.94, in12: 48.87 }).map(([k, y]) => [k, spot(-39.5, 3.3, deep(y))]));
export const DIMMER = { n: spot(-31.6, 7.9, deep(78.31) - 5), l: spot(-31.6, 7.9, deep(78.31)), out: spot(-31.6, 7.9, deep(78.31) + 5) };
/** the thermocouple board, plugged in: face down, so its two screws are under it. FORK: where the forks go, and which way they slide in, on the board itself (lying face up) */
export const MAX = { at: spot(-2.85, 11.8, deep(59.33)), q: new THREE.Quaternion().setFromAxisAngle(Y, BOARD.turn).multiply(new THREE.Quaternion().setFromAxisAngle(X, -Math.PI)) };
export const FORK = { red: { at: V(-9.6, 7.05, 3.5), to: X, flat: Y }, blue: { at: V(-9.6, 7.05, -3.5), to: X, flat: Y } };
/** { board, max }: everything that stays, and the thermocouple board, which comes out for its two wires */
export async function wholeBoard(picture, breathe) {
  const g = new THREE.Group(), feet = new Kit(); g.add(mainBoard(picture)); let card, sd, max; for (const p of await build(breathe)) { if (p.name === 'card') { card = p; continue; } if (p.name === 'max') { max = p.g; continue; } if (p.turn) p.g.setRotationFromAxisAngle(p.turn === 'x' ? X : Z, -Math.PI); p.g.position.copy(p.at); if (p.name === 'sd') sd = p; g.add(p.g); } card.g.position.set(0, 1.7, -15.4); sd.g.add(card.g); for (const x of [-36, 36]) for (const z of [-39, 39]) feet.cyl(x, z, 3, -5, -1.6, '#e8e8e4', 'satin'); feet.done(g); g.position.copy(BOARD.at); g.rotation.y = BOARD.turn; return { board: g, max };
}

// ---------------------------------------------------------------- a wire that can move ----
const N = 52, up = V(0, 1, 0);
const flowing = (m, braid) => { const u = { flow: { value: 0 }, time: { value: 0 }, ghost: { value: 0 }, braid: { value: braid }, page: { value: new THREE.Color('#eceff3') } }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float along; attribute vec2 round; varying float vAlong; varying vec2 vRound; void main() { vAlong = along; vRound = round;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float flow, time, ghost, braid; uniform vec3 page; varying float vAlong; varying vec2 vRound; void main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (braid > 0.) { float a = atan(vRound.y, vRound.x) * 3.; float w = sin(vAlong * 2.6 + a) * sin(vAlong * 2.6 - a); gl_FragColor.rgb *= 1. + braid * w; }\n float s = fract(vAlong / 17. - time); float d = smoothstep(.0, .16, s) * (1. - smoothstep(.34, .5, s)); gl_FragColor.rgb = mix(gl_FragColor.rgb, page, ghost); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .97, .72), d * abs(flow));'); }; m.customProgramCacheKey = () => 'flowing'; return u; };
export class Cable {
  constructor(color, r = 1.5, braid = 0) {
    const S = (this.sides = r > 3 ? 16 : r < 1.2 ? 6 : 8); this.r = r; const g = this.geometry = new THREE.BufferGeometry(), n = (N + 1) * S, idx = []; for (const [k, s] of [['position', 3], ['normal', 3], ['along', 1], ['round', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); } g.setIndex(idx); const o = g.attributes.round.array; for (let i = 0; i < n; i++) { const a = (i % S) / S * Math.PI * 2; o[i * 2] = Math.cos(a); o[i * 2 + 1] = Math.sin(a); }
    const m = new THREE.MeshPhongMaterial({ color, specular: '#3c3c3c', shininess: 40 }); this.u = flowing(m, braid); this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  get ghost() { return this.u.ghost.value; } set ghost(x) { this.u.ghost.value = x; }
  see(x) { if (x === this.seen) return; this.seen = x; this.mesh.visible = x > 0.004; seeThrough(this.mesh.material, x); this.mesh.castShadow = x > 0.5; this.mesh.renderOrder = x < 0.995 ? 4 : 0; }
  /** points it runs through, from one end to the other */
  run(pts) {
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = this.geometry.attributes.position.array, Q = this.geometry.attributes.normal.array, A = this.geometry.attributes.along.array, p = V(), q = V(), t = V(), n = V(), b = V(), S = this.sides; c.arcLengthDivisions = 60; const long = c.getLength(); c.updateArcLengths(); let first = true;
    for (let i = 0; i <= N; i++) { c.getPointAt(i / N, p); if (i < N) c.getPointAt(Math.min(1, (i + 0.5) / N), q); else c.getPointAt((i - 0.5) / N, q); t.copy(q).sub(p); if (i === N) t.negate(); t.normalize(); if (first) { n.copy(Math.abs(t.y) > 0.9 ? X : up); first = false; } n.addScaledVector(t, -n.dot(t)).normalize(); b.copy(t).cross(n); for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, k = (i * S + j) * 3, x = Math.cos(a), y = Math.sin(a); for (const [e, d] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const v = n[d] * x + b[d] * y; Q[k + e] = v; P[k + e] = p[d] + v * this.r; } A[i * S + j] = long * i / N; } }
    for (const k of ['position', 'normal', 'along']) this.geometry.attributes[k].needsUpdate = true; return this;
  }
}
