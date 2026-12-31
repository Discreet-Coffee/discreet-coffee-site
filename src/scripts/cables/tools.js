// The tools for the page about making the cables, and the few parts wire/parts.js doesn't have. Millimetres.
// A tool points along its own y: what it does happens at 0. Jaws open along x, and are as wide as z.
import { THREE, Kit, V, rounded, soft, turned, print, sheet, outline, Y, neg } from '../wire/machine.js';
const STEEL = '#8f969c';
const O = V(0, 0, 0), back = neg(Y);
/** crimping pliers like the ones in Skorch's photo (31 December 2026): they cut, strip and crimp. y = 0 is the pivot, the nose is +y, x = 0 is where the jaws meet.
 *  SLOT: where a wire goes. bare: a connector without a sleeve, in the nose. red and blue: a sleeve of that colour, behind the pivot. strip: the stripper's hole for 18 AWG */
export const SLOT = { bare: 17, red: -47, blue: -39.5, strip: -78.5 };
const NOSE = [[17, 1.7], [24, 2.2], [31.5, 2.8]], ROUND = [[-31, 3.1], [-39.5, 2.6], [-47, 2.2]], HOLES = [[-59, 1.7], [-64, 1.5], [-69, 1.25], [-74, 1.05], [-78.5, 0.85], [-83, 0.75]];
const bites = (list, sharp) => list.flatMap(([y, r]) => (sharp ? [[0, y - r], [r * 1.3, y - r * 0.55], [r * 0.7, y], [r * 1.3, y + r * 0.55], [0, y + r]] : Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i / 10 * Math.PI; return [r * Math.cos(a), y + r * Math.sin(a)]; })));
export function crimper() {
  const g = new THREE.Group(), DARK = '#202327', halves = [-1, 1].map((s) => {      // s: the side its jaw is on. Its handle is on the other
    const h = new THREE.Group(), k = new Kit(), on = (pts, q) => { const p = pts.map(([x, y]) => [x * q, y]); return THREE.ShapeUtils.area(p.map((c) => new THREE.Vector2(...c))) > 0 ? p : p.reverse(); }, up = (list) => [...list].sort((p, q) => p[0] - q[0]);
    const slab = (pts, z0, z1, color, skin, bevel = 0) => k.add(soft(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth: z1 - z0 - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5 }).translate(0, 0, z0 + bevel)), color, skin);
    slab(on([[2, 5], [0, 12], ...bites(up(NOSE), true), [0, 37], [1.4, 38], [0.5, 51], ...rounded([[8, 52], [16, 40], [19, 24], [19, 5]], [4, 9, 9, 0])], s), -1.6, 1.6, DARK, 'metal'); slab(on([[0.5, 38.4], [0.2, 50.4], [4, 50], [4.4, 38.4]], s), -1.75, 1.75, STEEL, 'metal');
    slab(on([[1, -96], ...bites(up([...ROUND, ...HOLES])), [0, -25], [4, -20], [5, -8], [18, -8], [20, -24], [18.5, -96]], -s), -1.6, 1.6, DARK, 'metal'); slab(on([[0, -86], ...bites(up(HOLES)), [0, -56], [4.6, -56], [4.6, -86]], -s), -1.8, 1.8, STEEL, 'metal');
    slab(on(rounded([[3, -92], [16.5, -90], [20, -118], [28, -166], [24, -176], [16, -173], [10, -136]], [3, 3, 30, 8, 5, 6, 30]), -s), -6, 6, '#e5432b', 'satin', 2.6);
    const lid = rounded([[-21, 11], [6, 11.5], [20, 8], [22.5, -20], [18, -24], [-12, -22], [-20, -8]], [2, 6, 9, 5, 4, 9, 9]); slab(s < 0 ? lid : on(lid, -1), s < 0 ? 1.6 : -4.4, s < 0 ? 4.4 : -1.6, '#26292e', 'metal'); k.done(h);
    const words = (z, draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(48, 152).translate(0, -22, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: print(48, 152, 9, draw) })); m.position.z = z; h.add(m); }, X = (x) => x + 24, Y0 = (y) => 54 - y, C = { color: '#dfe3e6', weight: 600 };
    if (s < 0) { words(1.72, (p) => p.text('WIRE', X(-11.6), Y0(37), 3.3, { ...C, turn: -62 }).text('CUTTER', X(-10.4), Y0(27), 3.3, { ...C, turn: -62 }).text('WIRE STRIPPER', X(11.6), Y0(-68), 3.5, { ...C, turn: 90 }).line([[X(14), Y0(-89)], [X(6.4), Y0(-89)], [X(8.4), Y0(-87.4)]], C.color, 0.4).line([[X(6.4), Y0(-89)], [X(8.4), Y0(-90.6)]], C.color, 0.4)); words(4.46, (p) => { for (const [x, y, r, t, dx, dy] of [[-14, -3, 1.7, 'M3.5', 0, -4], [-8, -13, 1.9, 'M4', 0, -4.4], [3.5, -15, 2.5, 'M5', 5.6, -2.6], [12.5, -7, 1.4, 'M3', 2.4, -4], [13.4, 4, 1.2, 'M2.6', 1.6, -3.6]]) p.disc(X(x), Y0(y), r + 0.25, '#6d747a').disc(X(x), Y0(y), r, '#0c0d0f').text(t, X(x + dx), Y0(y + dy), 2.7, C); p.text('ISO', X(-14.6), Y0(2.4), 2.7, C); }); }
    else words(1.72, (p) => { [[31.5, '6.0'], [24, '2.5'], [17, '1.5']].forEach(([y, t]) => p.text(t, X(10), Y0(y), 3.4, C)); ROUND.forEach(([y], i) => p.text(['6.0', '2.5', '1.5'][i], X(-9), Y0(y), 3.4, C)); HOLES.forEach(([y], i) => p.text(['6.0', '4.0', '2.5', '1.5', '1.0', '0.75'][i], X(-9.6), Y0(y), 2.9, C)); });
    g.add(h); return h;
  });
  const pin = new Kit(); pin.add(new THREE.CylinderGeometry(5.2, 5.6, 11, 32).rotateX(Math.PI / 2), '#9aa0a5', 'metal'); pin.add(new THREE.CylinderGeometry(3.9, 3.9, 11.3, 32).rotateX(Math.PI / 2), '#1b1d20', 'metal'); pin.done(g);
  g.userData.bite = (x) => halves.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * 0.17 * (1 - x); }); g.userData.bite(0); return g;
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
