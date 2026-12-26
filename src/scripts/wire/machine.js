// Skorch's machine with its top off, drawn: millimetres, x to the right, y up, z towards you, the table is y = 0.
// The outside was measured from his photos for the release film. Where things are inside comes from Gaggia's service manual for the 2019 machine and from his own words
// (26 December 2026). It is a drawing to understand the wires by, not to measure from. Some parts are left out, or you couldn't see the ones that matter.
import { THREE, Kit, print, sheet, outline } from '../board/shapes.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const FRONT = 118, BEND = 3, BACK = -115, SIDE = 97, HALF = 66, TOP = 349, UNDER = 190;
const BLACK = '#23272c', DARK = '#191c20', STEEL = '#c3c7ca', ALU = '#bcc0c3', NYLON = '#efebdf', CLEAR = '#d3dde6', BRASS = '#b8924a', CREAM = '#e6e2d4';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** corners rounded off: a list of points, one radius or one for each */
export const rounded = (pts, r, n = 6) => pts.flatMap((p, i) => { const q = Array.isArray(r) ? r[i] : r, a = pts.at(i - 1), b = pts[(i + 1) % pts.length]; if (!q) return [p]; const to = (o) => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]), k = Math.min(q, d / 2) / d; return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k]; }, A = to(a), B = to(b); return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, s = 1 - t; return [0, 1].map((c) => s * s * A[c] + 2 * s * t * p[c] + t * t * B[c]); }); });
export const soft = (g, a = 0.6) => toCreasedNormals(g.index ? g.toNonIndexed() : g, a);
const box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** a wall round a hole, both seen from above */
const wall = (k, out, inn, y0, y1, color, skin) => { const s = new THREE.Shape(out.map(([x, z]) => new THREE.Vector2(x, -z))); s.holes.push(new THREE.Path(inn.map(([x, z]) => new THREE.Vector2(x, -z)))); k.add(soft(new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0)), color, skin); };
const slab = (k, pts, y0, y1, color, skin) => k.add(soft(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0)), color, skin);
/** turned on a lathe round an axis: points [radius, along], from `at` in direction `dir` */
export const turned = (k, pts, at, dir, color, skin = 'satin', n = 40) => { const up = pts[0][1] <= pts.at(-1)[1] ? pts : [...pts].reverse(), g = new THREE.LatheGeometry(up.map((p) => new THREE.Vector2(...p)), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())).translate(at.x, at.y, at.z); return k.add(g, color, skin); };
export const rod = (k, a, b, r, color, skin, n = 24, r2 = r) => turned(k, [[0, 0], [r, 0], [r2, a.distanceTo(b)], [0, a.distanceTo(b)]], a, b.clone().sub(a), color, skin, n);
export const hose = (k, pts, r, color, skin = 'satin', n = 48) => k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), n, r, 12), color, skin);
const paper = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };

// ---------------------------------------------------------------- what can be faded: to the colour of the page (a part that isn't in question now), or see-through (the housing)
const PAGE = new THREE.Color('#eceff3');
/** how much of a material you can see. It has to be told when it changes from solid to see-through, or it stays solid */
export function seeThrough(m, x, always = false, deep = true) { const clear = always || x < 0.995; if (m.transparent !== clear) { m.transparent = clear; m.needsUpdate = true; } m.opacity = x; m.depthWrite = deep && x > 0.6; }
export function fadeable(group) {
  const ghost = { value: 0 }, own = new Map(); group.traverse((m) => { if (!m.isMesh) return; let c = own.get(m.material); if (!c) { c = m.material.clone(); c.map = m.material.map; c.onBeforeCompile = (s) => { s.uniforms.ghost = ghost; s.uniforms.page = { value: PAGE }; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float ghost; uniform vec3 page; void main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, page, ghost);'); }; c.customProgramCacheKey = () => 'ghost'; c.userData = { clear: c.transparent, deep: c.depthWrite }; own.set(m.material, c); } m.material = c; });
  let was = 1; return { group, get ghost() { return ghost.value; }, set ghost(x) { ghost.value = x; }, /** 1: solid, 0: gone */ see(x) { if (x === was) return; was = x; group.visible = x > 0.004; for (const c of own.values()) seeThrough(c, x, c.userData.clear, c.userData.deep); group.traverse((m) => { if (m.isMesh) { m.castShadow = x > 0.5; m.renderOrder = x < 0.995 ? 5 : 0; } }); } };
}

// ---------------------------------------------------------------- the outside ----
const OUT = [[-SIDE, BACK], [-SIDE, BEND], [-HALF, FRONT], [HALF, FRONT], [SIDE, BEND], [SIDE, BACK]], R = [2, 14, 9, 9, 14, 2], rim = rounded(OUT, R);
const INN = rounded([[-SIDE + 1.8, BACK + 1.8], [-SIDE + 1.8, BEND + 0.3], [-HALF + 1.6, FRONT - 1.8], [HALF - 1.6, FRONT - 1.8], [SIDE - 1.8, BEND + 0.3], [SIDE - 1.8, BACK + 1.8]], [2, 13, 8, 8, 13, 2]);
const ICON = [(g) => { g.arc(64, 68, 27, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6); g.moveTo(64, 28); g.lineTo(64, 62); }, (g) => { g.moveTo(32, 48); g.lineTo(84, 48); g.lineTo(80, 74); g.quadraticCurveTo(78, 86, 66, 86); g.lineTo(50, 86); g.quadraticCurveTo(38, 86, 36, 74); g.closePath(); g.moveTo(84, 53); g.quadraticCurveTo(102, 52, 98, 64); g.quadraticCurveTo(94, 74, 81, 73); g.moveTo(28, 98); g.lineTo(90, 98); }, (g) => { g.moveTo(42, 92); g.quadraticCurveTo(24, 90, 28, 74); g.quadraticCurveTo(32, 62, 44, 66); g.quadraticCurveTo(50, 52, 64, 55); g.quadraticCurveTo(78, 52, 84, 66); g.quadraticCurveTo(98, 62, 101, 75); g.quadraticCurveTo(102, 90, 86, 92); g.quadraticCurveTo(64, 102, 42, 92); for (const x of [52, 66, 80]) { g.moveTo(x, 44); g.quadraticCurveTo(x - 6, 36, x + 1, 26); } }];

function housing() {                                                         // the part that goes see-through
  const g = new THREE.Group(), k = new Kit(); wall(k, rim, INN, UNDER, TOP, BLACK, 'satin');
  for (const x of [-29, 0, 29]) { k.along(rounded(box(x - 12.4, x + 12.4, 287, 319), 1.6), FRONT - 1, FRONT + 2.2, DARK, 'satin'); k.across([[FRONT + 1, 315.5], [FRONT + 2.8, 315.5], [FRONT + 4.6, 303], [FRONT + 9, 295], [FRONT + 7.4, 290.6], [FRONT + 1, 290.6]], x - 9.4, x + 9.4, '#2b3036', 'satin'); k.along(rounded(box(x - 5.4, x + 5.4, 272, 279), 1.2), FRONT - 1, FRONT + 1.6, x === -29 ? '#7c1d17' : '#5a1512', 'satin'); }
  k.done(g); [-29, 0, 29].forEach((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paper(128, 128, (p) => { p.strokeStyle = '#e6ecf2'; p.lineWidth = 7; p.lineCap = p.lineJoin = 'round'; p.beginPath(); ICON[i](p); p.stroke(); }) })); m.position.set(x, 301.5, FRONT + 7); m.rotation.x = -0.36; g.add(m); });
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(52, 24), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paper(650, 300, (p) => { p.fillStyle = '#e3e9ef'; p.textAlign = 'center'; p.font = '400 186px "Gill Sans MT Condensed", "Gill Sans", "Arial Narrow", sans-serif'; if ('letterSpacing' in p) p.letterSpacing = '12px'; p.fillText('GAGGIA', 331, 176, 610); p.fillRect(20, 188, 610, 13); p.fillStyle = '#c3ccd5'; p.font = '600 59px "Segoe UI", sans-serif'; if ('letterSpacing' in p) p.letterSpacing = '22px'; p.fillText('CLASSIC', 336, 256, 600); }) })); badge.position.set(-1, 219, FRONT + 0.8); g.add(badge); return g;
}
function edges() {                                                           // its edges, which stay when it is see-through
  const g = new THREE.Group(), k = new Kit(), C = '#59636e', path = (pts, y) => { const p = [...pts, pts[0]]; for (let i = 0; i + 1 < p.length; i++) if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) > 0.05) rod(k, V(p[i][0], y, p[i][1]), V(p[i + 1][0], y, p[i + 1][1]), 0.62, C, 'matt', 6); };
  path(rim, TOP); path(rim, UNDER); for (const [x, z] of [[-SIDE, BACK], [SIDE, BACK], [-HALF - 1, FRONT - 1.5], [HALF + 1, FRONT - 1.5], [-SIDE, BEND], [SIDE, BEND]]) rod(k, V(x, UNDER, z), V(x, TOP, z), 0.5, C, 'matt', 6);
  for (const x of [-29, 0, 29]) { const q = [...rounded(box(x - 12.4, x + 12.4, 287, 319), 1.6, 2)]; q.push(q[0]); for (let i = 0; i + 1 < q.length; i++) rod(k, V(q[i][0], q[i][1], FRONT + 1), V(q[i + 1][0], q[i + 1][1], FRONT + 1), 0.45, C, 'matt', 6); }
  return k.done(g);
}
function lid() {                                                             // the cup tray and the lid of the tank, in one
  const g = new THREE.Group(), k = new Kit(); slab(k, rounded([[-SIDE + 2, -19], [-SIDE + 2, BEND], [-HALF + 2, FRONT - 2], [HALF - 2, FRONT - 2], [SIDE - 2, BEND], [SIDE - 2, -19]], [0, 12, 8, 8, 12, 0]), TOP - 9, TOP - 6, '#2c3036', 'satin'); slab(k, rounded([[-SIDE + 2.2, BACK + 2], [-SIDE + 2.2, -20], [SIDE - 2.2, -20], [SIDE - 2.2, BACK + 2]], [3, 12, 12, 3]), TOP - 10, TOP + 3, '#262a30', 'satin');
  const spots = []; for (let r = 0; r < 19; r++) for (let c = -20; c <= 20; c++) { const z = FRONT - 10 - r * 6.6, x = c * 4.9 + (r % 2) * 2.45, e = z > BEND ? HALF + (FRONT - z) * (SIDE - HALF) / (FRONT - BEND) : SIDE; if (Math.abs(x) < e - 7 && z > -14) spots.push([x, z]); } const dot = new THREE.SphereGeometry(1, 8, 6).scale(1.6, 0.9, 2.7); for (const [x, z] of spots) k.add(dot.clone().translate(x, TOP - 5.8, z), '#6a6d72', 'satin'); return k.done(g);
}
function below() {                                                           // everything under the housing: it stays as it is
  const g = new THREE.Group(), k = new Kit(), z0 = 62; const side = rounded([[BACK, 6], [115, 6], [115, 53], [-29, 50], [-29, 142], [-13, 148], [-13, UNDER], [BACK, UNDER]], [2, 2, 6, 5, 5, 5, 0, 0]); for (const q of [-1, 1]) k.across(side, q < 0 ? -SIDE : SIDE - 2.2, q < 0 ? -SIDE + 2.2 : SIDE, BLACK, 'satin'); k.box(-SIDE + 2, SIDE - 2, 6, UNDER, BACK, BACK + 2, BLACK, 'satin');
  k.box(-93, 93, 31, UNDER - 3, -110, -7, '#30363d', 'shiny').box(-17, 30, 34, 39, -7, 0, '#5a6470', 'satin'); k.across(rounded([[-6, 7], [115, 7], [115, 30], [-6, 30]], [0, 1.5, 3, 0]), -SIDE + 2.6, SIDE - 2.6, '#1f2328', 'satin'); k.cyl(0, 52, 50, 29.6, 30.6, '#31363c', 'satin', 50, 64); for (const x of [-80, 80]) for (const z of [-96, 96]) k.cyl(x, z, 8.5, 0, 8, '#16191d', 'matt', 9.5);
  // the floor of the housing, the group and the filter holder
  slab(k, rounded(OUT.map(([x, z]) => [x * 0.985, z > 0 ? z - 1.6 : z + 1.6]), R), UNDER - 2, UNDER, '#9da3a8', 'metal'); const at = V(0, 0, z0), Y = V(0, 1, 0), CH = '#d3d7da'; turned(k, [[0, 168], [35, 168], [35, 172], [40.4, 173], [42.4, 176], [42.4, 188], [40, 191]], at, Y, CH, 'shiny', 64); turned(k, [[0, 147], [27.4, 147], [30.8, 147.6], [32.2, 150], [32.6, 165.6], [34.2, 169.4], [33.4, 172]], at, Y, CH, 'shiny', 64);
  const h = V(0.05, -0.08, 1).normalize(), a = V(0, 159, z0); turned(k, [[8.4, 28], [8.4, 39], [6.8, 41], [6.8, 48], [9.8, 49], [9.8, 54]], a, h, CH, 'shiny'); turned(k, [[9.6, 53.5], [12.2, 56], [12.8, 62], [11.5, 75], [11.1, 88], [12.2, 103], [14.7, 118], [16.4, 131], [16.2, 141.6], [13.6, 149], [7.9, 153.2], [0, 154.4]], a, h, '#4a2a20', 'shiny');
  // the pipe that lets the pressure out, on the left; the steam wand and its knob, on the right
  hose(k, [[-70, 191, 42], [-70, 128, 41], [-74, 102, 40], [-87, 78, 39], [-100, 60, 40], [-107, 42, 42], [-109, 12, 45]], 3.6, STEEL, 'metal'); hose(k, [[72, 191, 62], [84, 183, 60], [103, 177, 54.6], [113, 159, 48], [116, 148, 46.4], [126, 114, 43.6], [133, 90, 42]], 4, CH, 'shiny'); return k.done(g);
}

// ---------------------------------------------------------------- the inside ----
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), neg = (v) => v.clone().negate();
/** the prongs that matter: where each starts, which way it points, and which way its flat side faces */
export const PRONG = {
  brew1: { at: V(-48, 243, 54.6), out: neg(X), flat: Y }, brew2: { at: V(-48, 243, 67.4), out: neg(X), flat: Y },                    // the brew thermostat, on the left of the boiler
  live: { at: V(-20, 255, -50), out: neg(Y), flat: neg(Z) }, neutral: { at: V(-5, 255, -50), out: neg(Y), flat: neg(Z) },              // the pump, on its back
  valve: { at: V(-41, 226, 16), out: neg(X), flat: Y },                                                                                // the 3-way valve, behind the boiler
  power1: { at: V(-33.85, 309.5, 96), out: neg(Z), flat: Y }, power2: { at: V(-24.15, 309.5, 96), out: neg(Z), flat: Y },            // the top two of the on/off switch
};
export const BLADE = 9.5;                                                    // how long a prong is
export function prong(k, { at, out, flat }) { const s = new THREE.Shape([[-3.15, 0], [3.15, 0], [3.15, BLADE - 1.6], [1.9, BLADE], [-1.9, BLADE], [-3.15, BLADE - 1.6]].map((p) => new THREE.Vector2(...p))); s.holes.push(new THREE.Path().absarc(0, BLADE - 3.6, 0.9, 0, Math.PI * 2)); const m = new THREE.Matrix4().makeBasis(out.clone().cross(flat), out, flat).setPosition(at); return k.add(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }).translate(0, 0, -0.4).applyMatrix4(m), '#d2d4d2', 'metal'); }
/** the machine's own white plug, on something that isn't touched; and its wire */
function cap(k, at, out, flat) { return k.add(new THREE.BoxGeometry(8, 19, 5.6).translate(0, 10.5, 0).applyMatrix4(new THREE.Matrix4().makeBasis(out.clone().cross(flat), out, flat).setPosition(at)), NYLON, 'satin'); }
function stays(k, at, out, flat, color, way, bare = false) { if (!bare) cap(k, at, out, flat); const from = at.clone().addScaledVector(out, 20); hose(k, [[...from], ...way.map((p) => [...p])], 1.35, color, 'satin', 40); }

function boiler() {
  const g = new THREE.Group(), k = new Kit(), c = V(0, 0, 60); k.cyl(0, 60, 44, 190, 197, ALU, 'metal', 43, 64); for (const [x, z] of [[-32, 28], [32, 28], [-32, 92], [32, 92]]) k.cyl(x, z, 6, 190, 197, ALU, 'metal').cyl(x, z, 3.6, 197, 201, '#8f949a', 'metal');
  k.cyl(0, 57, 27.5, 197, 276, '#c6cacd', 'metal', 27, 64).box(-27, 27, 197, 279, 44, 84, ALU, 'metal'); for (const s of [-1, 1]) for (const z of [51, 71]) { k.block(s * 23, z, 11, 13, 197, 281, '#c1c5c8', 'metal').cyl(s * 21, z, 4.6, 281, 286, STEEL, 'metal').cyl(s * 21, z, 3.3, 286, 291, '#f4f3ee', 'satin').cyl(s * 21, z, 1.1, 291, 297, STEEL, 'metal'); }
  for (const z of [46, 61, 76]) k.box(-15, 15, 279, 280.4, z - 1.1, z + 1.1, '#cdd1d3', 'metal');
  // the steam valve on top, out to the knob on the right
  slab(k, rounded([[-11, 60], [-5, 41], [5, 41], [11, 60], [5, 79], [-5, 79]], 4), 279, 287, '#9b958b', 'metal'); for (const z of [45, 75]) k.cyl(0, z, 4.3, 287, 291.5, STEEL, 'metal').cyl(0, z, 2.1, 291.5, 291.7, '#5d6165', 'matt'); rod(k, V(0, 294, 60), V(64, 294, 57), 6.4, '#96907f', 'metal', 32); k.add(new THREE.SphereGeometry(6.4, 20, 14).translate(0, 294, 60), '#96907f', 'metal'); rod(k, V(40, 296, 58), V(40, 308, 55), 7.4, '#aeb2b5', 'metal', 6); hose(k, [[40, 306, 55], [40, 318, 49], [48, 318, 41], [56, 290, 40], [62, 240, 46], [70, 196, 60]], 2.7, STEEL, 'metal'); rod(k, V(62, 294, 57), V(80, 294, 55), 8.6, DARK, 'satin'); rod(k, V(74, 294, 55.6), V(77, 294, 55.4), 20, DARK, 'satin', 40);
  // the steam thermostat, and the thermal fuse in its sleeve: both stay connected
  turned(k, [[0, 276], [8.6, 276], [8.6, 283], [0, 283]], V(0, 0, 38), Y, BRASS, 'metal', 6); turned(k, [[0, 283], [7.3, 283], [7.3, 295], [6.6, 296], [0, 296]], V(0, 0, 38), Y, DARK, 'satin'); rod(k, V(-14, 285.5, 45), V(-14, 285.5, 77), 2.3, CREAM, 'satin'); k.block(-14, 61, 9, 5, 279, 282.6, STEEL, 'metal');
  // the hole that the brew thermostat is in, and later the sensor
  turned(k, [[0, 0], [5.4, 0], [5.4, 0.35], [0, 0.35]], HOLE.at, HOLE.out, '#d3d6d8', 'metal'); turned(k, [[0, 0.3], [2.1, 0.3], [2.1, 0.45], [0, 0.45]], HOLE.at, HOLE.out, '#1b1d20', 'matt', 20); k.done(g); return g;
}
/** where the brew thermostat screws in, on the left of the boiler; `out` points away from it */
export const HOLE = { at: V(-27, 243, 61), out: neg(X), flat: Y };
/** a thread along y, from 0 on: ridges on a rod */
export const thread = (k, r, long, color) => { rod(k, V(0, 0, 0), V(0, long, 0), r * 0.74, color, 'metal', 20); for (let y = 0.9; y < long - 0.4; y += 1.05) turned(k, [[r * 0.7, y - 0.42], [r, y - 0.08], [r, y + 0.08], [r * 0.7, y + 0.42]], V(0, 0, 0), Y, color, 'metal', 20); return k; };
/** the brew thermostat, whose place the SSR takes. Its foot is at 0 and its thread points along y; its two prongs are at its back */
export function brewThermostat() {
  const g = new THREE.Group(), k = new Kit(), at = V(0, 0, 0), out = neg(Y); turned(k, [[0, 0], [8.4, 0], [8.4, 5], [0, 5]], at, out, STEEL, 'metal'); turned(k, [[0, 5], [9.2, 5], [9.2, 9.6], [0, 9.6]], at, out, BRASS, 'metal', 6); turned(k, [[0, 9.6], [7.8, 9.6], [7.8, 20.4], [7.2, 21], [0, 21]], at, out, DARK, 'satin'); thread(k, 2, 7.5, BRASS); for (const s of [-1, 1]) prong(k, { at: V(s * 6.4, -21, 0), out, flat: Z }); return k.done(g);
}
function pump() {
  const g = new THREE.Group(), k = new Kit(), x = -12, z = -22, W = '#ece9dd'; k.block(x, z, 38, 44, 208, 260, '#1d2024', 'satin'); for (const y of [206, 260.4]) k.block(x, z, 44, 46, y, y + 1.8, STEEL, 'metal'); for (const s of [-1, 1]) k.box(x + s * 21.1 - 0.9, x + s * 21.1 + 0.9, 206, 262, z - 23, z + 23, STEEL, 'metal');
  k.box(x - 19, x + 19, 214, 255, z - 25.5, z - 21, '#1d2024', 'satin').box(x - 21, x + 21, 254.5, 260, z - 31, z - 21, '#23262b', 'satin'); prong(k, PRONG.live); prong(k, PRONG.neutral);
  k.block(x, z, 40, 17, 262, 268, W, 'satin').cyl(x, z, 12, 268, 280, W, 'satin', 10.5).cyl(x, z, 7.4, 280, 303, W, 'satin'); for (const s of [-1, 1]) k.cyl(x + s * 16, z, 3.2, 268, 271, STEEL, 'metal'); k.block(x, z, 34, 30, 272, 279, '#2a2d32', 'matt').block(x, z, 32, 28, 200, 205.6, '#2a2d32', 'matt');
  k.cyl(x, z, 8.6, 300, 316, DARK, 'satin'); rod(k, V(x - 6, 318, z), V(x + 24, 318, z + 3), 9.2, DARK, 'satin', 32); rod(k, V(x + 24, 318, z + 3), V(x + 33, 318, z + 4), 4.6, BRASS, 'metal'); rod(k, V(x + 6, 306, z), V(x + 17, 306, z + 5), 4.4, BRASS, 'metal');
  return k.done(g);
}
/** the hose from the pump to the boiler, which gets cut (story.js): where it starts and ends, and which way it leaves there */
export const RED_HOSE = { color: '#e58d78', r: 4.7, pump: { at: V(4, 306, -17), to: V(0.91, 0, 0.41) }, boiler: { at: V(14, 200, 20), to: V(0.62, 0.78, -0.1).normalize() } };
/** the 3-way valve behind the boiler, with its two prongs */
function valve() { const g = new THREE.Group(), k = new Kit(); k.box(-42, 22, 191, 202, 11, 24, '#a9a392', 'metal').box(-41, -10, 204, 236, 1, 32, '#202327', 'satin').cyl(-25, 17, 5.4, 236, 243, STEEL, 'metal', 5.4, 6).cyl(-25, 17, 3.4, 243, 252, STEEL, 'metal').cyl(14, 20, 5.6, 199, 204, STEEL, 'metal', 5.6, 6); prong(k, PRONG.valve); return k.done(g); }
function pipes() {                                                           // the hose from the tank to the pump, and the one that lets the pressure out
  const g = new THREE.Group(), k = new Kit(); hose(k, [[20, 318, -18], [48, 314, -22], [66, 282, -40], [68, 230, -58], [66, 192, -66]], 4.6, CLEAR, 'shiny'); hose(k, [[-25, 248, 17], [-27, 272, 12], [-44, 286, 8], [-64, 268, 12], [-71, 232, 24], [-71, 206, 36], [-70, 190, 42]], 4.4, CLEAR, 'shiny'); return k.done(g);
}
function switches() {
  const g = new THREE.Group(), k = new Kit(); [-29, 0, 29].forEach((x, i) => { k.box(x - 10.6, x + 10.6, 289, 317, 96, FRONT - 1, '#1c1f23', 'satin').box(x - 0.6, x + 0.6, 292, 316, 94.6, 96, '#2b2f34', 'satin'); for (const s of [-1, 1]) for (const y of [309.5, 299]) if (i || y < 305) prong(k, { at: V(x + s * 4.85, y, 96), out: neg(Z), flat: Y }); }); prong(k, PRONG.power1); prong(k, PRONG.power2); for (const [x, y] of [[-33.85, 299], [-24.15, 299], [-4.85, 309.5], [4.85, 309.5], [24.15, 309.5], [33.85, 309.5]]) cap(k, V(x, y, 96), neg(Z), Y); return k.done(g);
}
const LOOM = { x: -86, y: 335 };
function loom() {                                                            // the machine's own bundle of wires, and the plugs nobody touches
  const g = new THREE.Group(), k = new Kit(), C = ['#e9e9e4', '#8f949b', '#2a2c30', '#7a5138', '#e9e9e4', '#8f949b', '#c9762f'], ring = (i, r) => [r * Math.cos(i * 1.05), r * Math.sin(i * 1.05)];
  C.forEach((c, i) => { const [a, b] = i ? ring(i, 2.5) : [0, 0]; hose(k, [[-56 + a, 330 + b, 98], [-67 + a, 334 + b, 78], [-76 + a, LOOM.y + b, 50], [LOOM.x + a, LOOM.y + b, 12], [LOOM.x - 1 + a, LOOM.y - 7 + b, -10], [LOOM.x - 2 + a, LOOM.y - 34, -22 + b], [LOOM.x - 2 + a, 258, -25 + b], [LOOM.x - 2 + a, 194, -25 + b]], 1.35, c, 'satin', 56); }); for (const [p, d] of [[[-80.2, LOOM.y, 36], V(-0.26, 0, -1)], [[LOOM.x - 0.4, LOOM.y - 2, 0], V(0, 0.18, 1)], [[LOOM.x - 2, 276, -24.6], Y], [[-67, 334, 78], V(-0.36, 0, -1)]]) turned(k, [[4.0, -1.5], [4.7, -1.5], [4.7, 1.5], [4.0, 1.5]], V(...p), d, '#1b1d20', 'matt', 20);
  const L = (z, y = LOOM.y) => V(z > 14 ? LOOM.x + (z - 14) * 0.27 : LOOM.x, y, z); stays(k, V(-6.5, 296, 38), Y, X, '#2a2c30', [V(-10, 330, 36), V(-44, 335, 34), L(26)]); stays(k, V(6.5, 296, 38), Y, X, '#8f949b', [V(2, 334, 34), V(-40, 336, 28), L(18)]);
  stays(k, V(-21, 294, 51), V(-1, 0.25, -0.15).normalize(), V(0.25, 1, 0).normalize(), '#8f949b', [V(-54, 306, 42), V(-74, 326, 38), L(32)]); stays(k, V(-21, 294, 71), V(-1, 0.25, 0.1).normalize(), V(0.25, 1, 0).normalize(), '#7a5138', [V(-52, 308, 74), V(-70, 328, 68), L(54)]); stays(k, V(-41, 214, 16), neg(X), Y, '#8f949b', [V(-78, 222, 0), V(LOOM.x - 1, 254, -16), V(LOOM.x - 1, 284, -22)]);
  // the wires of the switches, whose plugs are drawn with the switches: they stay when the loom fades
  for (const [x, y, c, way] of [[-4.85, 309.5, '#7a5138', [V(-14, 318, 66), V(-52, 334, 68), L(58)]], [4.85, 309.5, '#8f949b', [V(-4, 323, 64), V(-50, 334, 60), L(48)]], [24.15, 309.5, '#c9762f', [V(14, 325, 64), V(-44, 335, 56), L(44)]], [33.85, 309.5, '#2a2c30', [V(26, 328, 62), V(-38, 336, 50), L(38)]], [-33.85, 299, '#e9e9e4', [V(-44, 296, 68), V(-68, 300, 66), V(-74, 322, 62)]], [-24.15, 299, '#2a2c30', [V(-34, 291, 68), V(-66, 288, 60), V(-76, 320, 56)]]]) stays(k, V(x, y, 96), neg(Z), Y, c, way, true); return k.done(g);
}

/** the whole machine: { root, parts: { housing, edges, lid, below, boiler, pump, valve, pipes, switches, loom } }, each of them fadeable. The brew thermostat comes out, so it is one of the plugs in story.js */
export function coffeeMachine() { const root = new THREE.Group(), parts = {}; for (const [n, f] of Object.entries({ below, boiler, pump, valve, pipes, switches, loom, edges, housing, lid })) { parts[n] = fadeable(f()); root.add(parts[n].group); } return { root, parts }; }
export { THREE, Kit, print, sheet, outline, LOOM, X, Y, Z, neg };
