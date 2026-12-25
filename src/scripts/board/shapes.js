// Shapes and drawing for the circuit board and its parts. All sizes are millimetres: x to the right, y up out of the board, z towards you.
// (Made for the release film, and copied from there: tools/promo_video/board in Skorch's workspace. board.js is what is new for the site.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
THREE.ColorManagement.enabled = false;                 // the board design program does its light without colour correction, and this is to look like its pictures

const phong = (spec, shine, more = {}) => new THREE.MeshPhongMaterial({ specular: spec, shininess: shine, ...more });
export const SKIN = { matt: phong('#0c0c0c', 14, { vertexColors: true }), satin: phong('#333333', 38, { vertexColors: true }), shiny: phong('#5c5c5c', 90, { vertexColors: true }), metal: phong('#34342f', 36, { vertexColors: true }) };

// The shapes of one part, gathered by how shiny they are, their colour in their corners: a part is then two or three things to draw
export class Kit {
  constructor() { this.by = {}; }
  add(g, color, skin = 'matt') {
    if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); (this.by[skin] ??= []).push(g); return this;
  }
  box(x0, x1, y0, y1, z0, z1, color, skin) { return this.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), color, skin); }
  block(cx, cz, w, d, y0, y1, color, skin) { return this.box(cx - w / 2, cx + w / 2, y0, y1, cz - d / 2, cz + d / 2, color, skin); }
  cyl(cx, cz, r, y0, y1, color, skin, top = r, seg = 40) { return this.add(new THREE.CylinderGeometry(top, r, y1 - y0, seg).translate(cx, (y0 + y1) / 2, cz), color, skin); }
  dome(cx, cz, r, y, h, color, skin, dz = r) { return this.add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, h < 0 ? Math.PI / 2 : 0, Math.PI / 2).scale(r, Math.abs(h), dz).translate(cx, y, cz), color, skin); }
  lathe(cx, cz, pts, color, skin, seg = 64) { return this.add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg).translate(cx, 0, cz), color, skin); }        // [r, y], from the bottom up
  up(pts, y0, y1, color, skin, holes = []) { return this.add(new THREE.ExtrudeGeometry(outline(pts, holes), { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, y0, 0), color, skin); }   // [x, z] outline
  along(pts, z0, z1, color, skin) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); return this.add(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0), color, skin); }                 // [x, y] profile
  across(pts, x0, x1, color, skin) { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))); return this.add(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, 0, 0), color, skin); }   // [z, y] profile
  wire(pts, r, color, skin = 'metal') { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 40, r, 12), color, skin); }
  // things there are many of
  pins(list, y0, y1, { color = '#c9b27a', r = 0.32 } = {}) { for (const [x, z] of list) this.block(x, z, r * 2, r * 2, y0, y1, color, 'metal'); return this; }
  solder(list, y, h, r = 0.85, color = '#c3c5c4') { for (const [x, z] of list) this.dome(x, z, r, y, h, color, 'metal'); return this; }
  smd(cx, cz, w, d, y, h, color, along = 'x', ends = '#c8c9c6') { const e = 0.22; if (along === 'x') { this.block(cx, cz, w * (1 - 2 * e), d, y, y + h, color, 'satin').block(cx - w * (0.5 - e / 2), cz, w * e, d * 1.02, y, y + h * 1.03, ends, 'metal').block(cx + w * (0.5 - e / 2), cz, w * e, d * 1.02, y, y + h * 1.03, ends, 'metal'); } else { this.block(cx, cz, w, d * (1 - 2 * e), y, y + h, color, 'satin').block(cx, cz - d * (0.5 - e / 2), w * 1.02, d * e, y, y + h * 1.03, ends, 'metal').block(cx, cz + d * (0.5 - e / 2), w * 1.02, d * e, y, y + h * 1.03, ends, 'metal'); } return this; }
  chip(cx, cz, w, d, y, h, legs, n, pitch, { color = '#242426', leg = 0.42, out = 0.95 } = {}) {        // legs: on which sides, 'x' or 'z'
    this.block(cx, cz, w, d, y + 0.12, y + h, color, 'satin'); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * pitch; for (const s of [-1, 1]) { if (legs === 'x') this.block(cx + s * (w / 2 + out / 2), cz + o, out, leg, y, y + 0.35, '#c4c6c5', 'metal').block(cx + s * (w / 2 + 0.1), cz + o, 0.22, leg, y, y + h * 0.55, '#c4c6c5', 'metal'); else this.block(cx + o, cz + s * (d / 2 + out / 2), leg, out, y, y + 0.35, '#c4c6c5', 'metal').block(cx + o, cz + s * (d / 2 + 0.1), leg, 0.22, y, y + h * 0.55, '#c4c6c5', 'metal'); } } return this;
  }
  done(to) { for (const [k, list] of Object.entries(this.by)) { const m = new THREE.Mesh(mergeGeometries(list), SKIN[k]); m.castShadow = m.receiveShadow = true; to.add(m); } return to; }
}

export function outline(pts, holes = []) {             // [x, z] corners; or { w, d, r } for a rounded board, `cut` for one with its corners cut off
  let s; if (Array.isArray(pts)) s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  else { const { w, d, r = 0, cut = 0 } = pts, a = w / 2, b = d / 2; s = new THREE.Shape(); if (cut) s.setFromPoints([[-a + cut, -b], [a - cut, -b], [a, -b + cut], [a, b - cut], [a - cut, b], [-a + cut, b], [-a, b - cut], [-a, -b + cut]].map((p) => new THREE.Vector2(...p))); else if (r) { s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); } else s.setFromPoints([[-a, -b], [a, -b], [a, b], [-a, b]].map((p) => new THREE.Vector2(...p))); }
  for (const h of holes) { const p = new THREE.Path(); if (h.length === 3) p.absarc(h[0], -h[1], h[2], 0, Math.PI * 2); else { const [x0, z0, x1, z1] = h; p.moveTo(x0, -z0); p.lineTo(x1, -z0); p.lineTo(x1, -z1); p.lineTo(x0, -z1); p.closePath(); } s.holes.push(p); }        // [x, z, r] a round hole, [x0, z0, x1, z1] a slot
  return s;
}

// ---------------------------------------------------------------- what is printed on a board ----
export const fine = { k: 1 };                         // how fine the print is: 1 for a film, less for a page, less again on a phone
export function print(w, d, k, draw) {                 // a sheet of w x d mm at k pixels a millimetre; draw(pen) works in millimetres from its top left corner
  k *= fine.k; const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(d * k); draw(new Pen(c.getContext('2d'), k, w, d)); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
export class Pen {
  constructor(g, k, w, d) { this.g = g; this.k = k; this.w = w; this.d = d; g.lineCap = g.lineJoin = 'round'; }
  fill(color) { return this.rect(0, 0, this.w, this.d, color); }
  rect(x0, y0, x1, y1, color) { const { g, k } = this; g.fillStyle = color; g.fillRect(x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k); return this; }
  frame(x0, y0, x1, y1, color = '#eef0ee', t = 0.16) { return this.line([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], color, t); }
  disc(x, y, r, color, inner = 0, back = '#141414') { const { g, k } = this; g.fillStyle = color; g.beginPath(); g.arc(x * k, y * k, r * k, 0, 7); g.fill(); if (inner) { g.fillStyle = back; g.beginPath(); g.arc(x * k, y * k, inner * k, 0, 7); g.fill(); } return this; }
  poly(pts, color) { const { g, k } = this; g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * k, y * k)); g.fill(); return this; }
  line(pts, color, t) { const { g, k } = this; g.strokeStyle = color; g.lineWidth = t * k; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * k, y * k)); g.stroke(); return this; }
  text(s, x, y, size, { color = '#f1f3f1', font = '"Segoe UI", sans-serif', weight = 600, turn = 0, align = 'center', gap = 0 } = {}) { const { g, k } = this; g.save(); g.translate(x * k, y * k); g.rotate(turn * Math.PI / 180); g.font = `${weight} ${size * k}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.letterSpacing = gap * k + 'px'; g.fillStyle = color; g.fillText(s, 0, 0); g.restore(); return this; }
  // the board design program's own lettering: single strokes with round ends
  strokes(s, x, y, h, { turn = 0, color = '#f6f6f6', t = 0.15 } = {}) { const { g, k } = this, wide = (q) => Math.max(...q.flat().map((p) => p[0])), run = [...s].map((c) => LETTERS[c]), long = run.reduce((a, q) => a + wide(q) + 0.27, -0.27); g.save(); g.translate(x * k, y * k); g.rotate(turn * Math.PI / 180); g.scale(h * k, h * k); g.translate(-long / 2, 0.5); g.strokeStyle = color; g.lineWidth = t / h; for (const q of run) { for (const l of q) { g.beginPath(); l.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, -b)); g.stroke(); } g.translate(wide(q) + 0.27, 0); } g.restore(); return this; }
}
const LETTERS = { E: [[[.55, 1], [0, 1], [0, 0], [.55, 0]], [[0, .53], [.4, .53]]], S: [[[.57, .9], [.42, 1], [.16, 1], [.02, .88], [.02, .68], [.14, .57], [.44, .46], [.57, .34], [.57, .12], [.43, 0], [.15, 0], [0, .1]]], P: [[[0, 0], [0, 1], [.4, 1], [.57, .88], [.57, .6], [.4, .48], [0, .48]]], _: [[[0, -.12], [.75, -.12]]], V: [[[0, 1], [.32, 0], [.64, 1]]], I: [[[0, 0], [0, 1]]], N: [[[0, 0], [0, 1], [.57, 0], [.57, 1]]], T: [[[0, 1], [.6, 1]], [[.3, 1], [.3, 0]]],
  e: [[[0, .36], [.5, .36], [.5, .5], [.38, .66], [.14, .66], [0, .5], [0, .16], [.14, 0], [.4, 0], [.5, .06]]], m: [[[0, 0], [0, .66]], [[0, .54], [.12, .66], [.3, .66], [.4, .54], [.4, 0]], [[.4, .54], [.54, .66], [.7, .66], [.8, .54], [.8, 0]]], p: [[[0, -.32], [0, .66]], [[0, .54], [.14, .66], [.36, .66], [.5, .5], [.5, .16], [.36, 0], [.14, 0], [0, .1]]], 1: [[[.05, .82], [.3, 1], [.3, 0]], [[.05, 0], [.55, 0]]], 2: [[[0, .88], [.14, 1], [.42, 1], [.56, .87], [.56, .66], [0, 0], [.58, 0]]], v: [[[0, .66], [.24, 0], [.48, .66]]], n: [[[0, 0], [0, .66]], [[0, .54], [.14, .66], [.34, .66], [.46, .54], [.46, 0]]],
  J: [[[.45, 1], [.45, .2], [.32, 0], [.14, 0], [0, .12]]], 5: [[[.52, 1], [.06, 1], [.02, .55], [.16, .63], [.4, .63], [.56, .48], [.56, .15], [.4, 0], [.14, 0], [0, .1]]], O: [[[.18, 1], [.42, 1], [.6, .8], [.6, .2], [.42, 0], [.18, 0], [0, .2], [0, .8], [.18, 1]]], u: [[[0, .66], [0, .12], [.12, 0], [.32, 0], [.46, .12]], [[.46, .66], [.46, 0]]], t: [[[.16, .95], [.16, .14], [.28, 0], [.4, 0]], [[0, .66], [.38, .66]]], r: [[[0, 0], [0, .66]], [[0, .46], [.16, .64], [.34, .66]]], a: [[[.04, .6], [.16, .66], [.36, .66], [.48, .54], [.48, 0]], [[.48, .38], [.14, .38], [0, .26], [0, .1], [.12, 0], [.34, 0], [.48, .1]]],
  i: [[[0, 0], [0, .66]], [[0, .92], [0, .93]]], c: [[[.46, .58], [.34, .66], [.14, .66], [0, .5], [0, .16], [.14, 0], [.34, 0], [.46, .08]]], B: [[[0, 0], [0, 1], [.38, 1], [.54, .88], [.54, .66], [.38, .54], [0, .54]], [[.38, .54], [.57, .42], [.57, .12], [.4, 0], [0, 0]]], z: [[[0, .66], [.46, .66], [0, 0], [.46, 0]]], k: [[[0, 0], [0, 1]], [[.42, .66], [0, .24]], [[.16, .38], [.44, 0]]] };

// ---------------------------------------------------------------- a little circuit board, printed on both sides ----
// `turn` says how it is turned over to plug in ('x' or 'z'): what is on its back is then drawn as you see it once it is in
export const over = { x: new THREE.Matrix4().makeRotationX(Math.PI), z: new THREE.Matrix4().makeRotationZ(Math.PI) };
export function sheet(shape, w, d, map, y, turned = null, spec = '#2a2a2a') {
  const g = new THREE.ShapeGeometry(shape, 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + d / 2) / d);
  g.rotateX(-Math.PI / 2).translate(0, y, 0); if (turned) g.applyMatrix4(turned); const m = new THREE.Mesh(g, phong(spec, 30, { map })); m.receiveShadow = true; return m;
}
export function board(to, { shape, w, d, holes = [], edge, top, back, turn = 'x', k = 36, half = 0.8 }) {
  const s = outline(shape, holes); new Kit().add(new THREE.ExtrudeGeometry(s, { depth: half * 2, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, -half, 0), edge).done(to);
  if (top) to.add(sheet(s, w, d, print(w, d, k, top), half + 0.012));
  if (back) { const flip = turn === 'x' ? holes.map((h) => h.length === 3 ? [h[0], -h[1], h[2]] : [h[0], -h[3], h[2], -h[1]]) : holes.map((h) => h.length === 3 ? [-h[0], h[1], h[2]] : [-h[2], h[1], -h[0], h[3]]); to.add(sheet(outline(shape, flip), w, d, print(w, d, k, back), half + 0.012, over[turn])); }
}
export { THREE };
