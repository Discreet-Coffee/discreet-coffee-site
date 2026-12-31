// The tools for the page about making the cables, and the few parts wire/parts.js doesn't have. Millimetres.
// A tool points along its own y: what it does happens at 0. Jaws open along x, and are as wide as z.
import { THREE, Kit, V, rounded, soft, turned, print, sheet, outline, Y, neg } from '../wire/machine.js';
const STEEL = '#8f969c', plate = (k, pts, r, d, color, skin) => k.add(soft(new THREE.ExtrudeGeometry(new THREE.Shape(rounded(pts, r).map((p) => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2)), color, skin);
const O = V(0, 0, 0), back = neg(Y);
/** pliers: two halves on a pin. bite(x): 0 is open, 1 is shut */
export function pliers(color) {
  const g = new THREE.Group(), halves = [1, -1].map((s) => {
    const h = new THREE.Group(), k = new Kit(), m = (pts) => pts.map(([x, y]) => [x * s, y + 30]), way = (pts) => (s > 0 ? pts : [...pts].reverse());
    plate(k, way(m([[0.5, 3], [6.5, 3], [10, -14], [9, -30], [-4, -40], [-9, -38], [-6, -24], [0.5, -16]])), 1.6, 7, STEEL, 'metal');
    plate(k, way(m([[-3, -37], [-10, -36], [-15, -60], [-20, -128], [-11, -130], [-6, -64]])), 3.4, 10, color, 'satin'); k.done(h); h.position.y = -30; g.add(h); return h;
  });
  const pin = new Kit(); pin.add(new THREE.CylinderGeometry(4, 4, 9.4, 24).rotateX(Math.PI / 2).translate(0, -30, 0), '#6d747a', 'metal'); pin.done(g);
  g.userData.bite = (x) => halves.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * (0.2 * (1 - x) - 0.065 * x); }); g.userData.bite(0); return g;
}
export function iron() { const g = new THREE.Group(), k = new Kit(); turned(k, [[0, 0], [0.5, 0.2], [2.1, 9], [2.3, 14], [2.3, 34], [0, 34]], O, back, '#b9bec2', 'metal', 24); turned(k, [[0, 34], [5.4, 34], [6.4, 38], [5.6, 44], [6.6, 60], [6, 118], [3, 126], [0, 126]], O, back, '#2f86c9', 'satin', 28); turned(k, [[5.75, 44], [6.2, 50], [6.7, 60], [6.7, 66]], O, back, '#23272c', 'satin', 28); return k.done(g); }
export function driver() { const g = new THREE.Group(), k = new Kit(); turned(k, [[0, 0], [1.3, 0], [2.3, 5], [2.3, 58], [0, 58]], O, back, '#c4c8cb', 'metal', 20); turned(k, [[0, 58], [4, 58], [7.4, 66], [6, 74], [8, 84], [8, 128], [5, 136], [0, 136]], O, back, '#e8b32b', 'satin', 28); return k.done(g); }
/** the end of a hot air gun */
export function heater() { const g = new THREE.Group(), k = new Kit(); turned(k, [[7, 0], [8.4, 0], [8.4, 26], [13, 34], [13, 36], [0, 36]], O, back, '#b9bec2', 'metal', 32); turned(k, [[0, 36], [16, 36], [18, 42], [18, 92], [0, 92]], O, back, '#2a2c30', 'satin', 32); turned(k, [[0, 1.2], [7, 1.2]], O, back, '#ff7a2a', 'matt', 24); return k.done(g); }
/** heat-shrink: open at both ends, along y from 0 */
export function tube(color, r, long) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, long, 28, 1, true).translate(0, long / 2, 0), new THREE.MeshPhongMaterial({ color, side: THREE.DoubleSide, specular: '#444', shininess: 50 })), g = new THREE.Group(); m.castShadow = m.receiveShadow = true; g.add(m); return g; }
/** a coil of wire, lying down */
export function coil(color, R = 24) { const g = new THREE.Group(), k = new Kit(), pts = []; for (let i = 0; i <= 150; i++) { const a = i / 150 * Math.PI * 2 * 5; pts.push(V((R - (i % 60) * 0.045) * Math.cos(a), 1.6 + i / 150 * 9, (R - (i % 60) * 0.045) * Math.sin(a))); } pts.push(V(R + 2, 10, 14), V(R + 3, 6, 30)); k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 1.5, 8), color, 'satin'); return k.done(g); }
/** the pump dimmer on its face, as in Skorch's photo: the three mains pads at its +x end */
export const PADS = { n: V(19.5, 5.6, -5.4), l: V(19.5, 5.6, 0), out: V(19.5, 5.6, 5.4) };
export function dimmer() {
  const g = new THREE.Group(), k = new Kit(), w = 48, d = 19; k.box(-w / 2, w / 2, 4, 5.6, -d / 2, d / 2, '#1d4a86', 'satin'); k.box(-20, 12, 0, 4, -7, 7, '#26292d', 'satin'); k.done(g);
  const m = sheet(outline({ w, d, r: 0.8 }), w, d, print(w, d, 24, (p) => { const c = { color: '#e8edf3', weight: 700 }; p.fill('#1f5296').text('PUMP DIMMER', 19, 4, 2.4, c).text('N', 38, 4.1, 2.5, c).text('L', 38, 9.5, 2.5, c).text('OUT', 36.6, 14.9, 2.5, c).line([[34, 1.5], [34, 17.5]], '#e8edf3', 0.2); }), 0, null, '#3a3a3a'); m.position.y = 5.63; g.add(m);
  const q = new Kit(); for (const p of Object.values(PADS)) q.cyl(p.x, p.z, 2, 5.66, 5.72, '#c9ccca', 'metal'); for (const z of [-3.8, -1.3, 1.3, 3.8]) q.cyl(-21.4, z, 0.9, 5.66, 6.3, '#c9ccca', 'metal'); q.done(g); return g;
}
export function solder() { const g = new THREE.Group(), k = new Kit(); turned(k, [[2, 0], [1.8, 0.7], [1.2, 1.7], [0.7, 2.6], [0, 2.8]], O, Y, '#d9dcde', 'metal', 20); return k.done(g); }
/** the green cutting mat of his videos */
export const MAT = { w: 420, d: 290, x: 0, z: 14 };
export function bench() {
  const g = new THREE.Group(), { w, d } = MAT, m = sheet(outline({ w, d, r: 6 }), w, d, print(w, d, 7, (p) => { p.fill('#2d6a5a'); for (let x = 10; x < w - 5; x += 10) p.line([[x, 5], [x, d - 5]], `rgba(233,242,238,${x % 50 ? 0.26 : 0.5})`, 0.32); for (let z = 10; z < d - 5; z += 10) p.line([[5, z], [w - 5, z]], `rgba(233,242,238,${z % 50 ? 0.26 : 0.5})`, 0.32); }), 0, null, '#24564a');
  m.position.set(MAT.x, 0, MAT.z); m.receiveShadow = true; m.traverse?.((o) => { o.receiveShadow = true; }); g.add(m); return g;
}
