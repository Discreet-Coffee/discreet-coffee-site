// Making the cables, as something to watch, turn round and take back: a bench with a wire, its connectors and the tools. The words are src/data/cables.ts: keep the two in the same order.
// Time T: 0 is the tools on the bench; from n - 1 to n is step n. Every thing has its moments (`K`), and what is between two of them is worked out.
import { THREE, V, Y } from '../wire/machine.js';
import { ssr, ledDriver, relay, female, male, piggyback, greenPlug, fork, Cable, RED, BLUE, YELLOW, ORANGE, WHITE, INK } from '../wire/parts.js';
import { fine } from '../board/shapes.js';
import { crimper, SLOT, iron, driver, heater, tube, coil, dimmer, solder, PADS, bench, MAT } from './tools.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, D = Math.PI / 180;
export const ORDER = ['tools', 'strip', 'fork', 'prong', 'ssr', 'signal', 'solder', 'dimmer', 'neutral', 'driver', 'relay', 'done'], LAST = ORDER.length - 1;
/** a smaller build: which steps, what isn't there, and where the last one is seen from */
const BUILDS = { pid: { steps: ['tools', 'strip', 'fork', 'prong', 'ssr', 'signal', 'driver', 'done'], parts: ['dimmer', 'relay'], wires: ['n', 'l', 'out', 'link', 'com', 'nc'], notNamed: ['Dimmer', 'Relay', 'Push-on spade'], done: { at: [-92, 2, 14], yaw: 0, pitch: 56, w: 300, h: 244 } } };
const [, STRIP, FORK, PRONG, FIT, SIGNAL, SOLDER, DIM, NEUTRAL, DRIVE, RELAY, DONE] = ORDER.map((_, i) => i);
const VIEW = {
  tools: { at: [-6, 4, 18], yaw: 0, pitch: 58, w: 400, h: 262 }, strip: { at: [-84, 50, -70], yaw: -42, pitch: 26, w: 104, h: 80 }, fork: { at: [-84, 50, -70], yaw: -42, pitch: 28, w: 96, h: 74 }, prong: { at: [0, 50, -70], yaw: 40, pitch: 28, w: 100, h: 76 },
  ssr: { at: [-48, 8, -66], yaw: -6, pitch: 50, w: 226, h: 134 }, solder: { at: [-136, 6, 20], yaw: 6, pitch: 52, w: 96, h: 68 }, dimmer: { at: [-22, 14, 22], yaw: 8, pitch: 38, w: 122, h: 86 }, neutral: { at: [-20, 14, 6], yaw: 8, pitch: 44, w: 104, h: 76 },
  driver: { at: [-96, 12, 98], yaw: 4, pitch: 42, w: 168, h: 104 }, relay: { at: [134, 10, -66], yaw: 0, pitch: 44, w: 152, h: 104 }, signal: { at: [-80, 8, -66], yaw: -6, pitch: 50, w: 284, h: 150 }, done: { at: [-14, 2, 16], yaw: 0, pitch: 58, w: 430, h: 270 },
};
// ---------------------------------------------------------------- moments
const flat = (v) => (Array.isArray(v) ? v : [v]);
/** list: [time, value or [values]]; before the first and after the last it stands still */
const K = (list) => (T) => { if (T <= list[0][0]) return flat(list[0][1]); for (let i = 1; i < list.length; i++) if (T <= list[i][0]) { const [a, p] = list[i - 1], [b, q] = list[i], x = smooth((T - a) / (b - a)), P = flat(p), Q = flat(q); return P.map((v, j) => mix(v, Q[j], x)); } return flat(list.at(-1)[1]); };
const turnTo = (dir, up) => { const y = dir.clone().normalize(), z = up.clone().addScaledVector(y, -up.dot(y)).normalize(), x = y.clone().cross(z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const RIGHT = [1, 0, 0], LEFT = [-1, 0, 0], BARE = 7;
/** an end of a wire: where its insulation stops, and which way it looks. [time, x, y, z, dx, dy, dz] */
const end = (...list) => K(list.map(([t, x, y, z, d = RIGHT]) => [t, [x, y, z, ...d]]));

// ---------------------------------------------------------------- the wires: both ends, when they are there, when the insulation comes off
const H = 46, Z1 = -84.4, Z2 = -55.6, up1 = Z1 + 14.4, SX = -98, FX = SX + 23.6 + 9, DX = SX - 23.6 - 9, GX = -192;      // H: how high something is held while it is worked on. FX: where the insulation of a lead under the SSR's screw starts, DX: the same on its low voltage side. SX: the SSR. GX: its green plug
const WIRES = {
  ssr1: { color: ORANGE, from: 0.5, a: end([PRONG, -88, H, up1, LEFT], [FIT - 0.62, FX + 26, 14.9, Z1, LEFT], [FIT - 0.42, FX, 14.9, Z1, LEFT]), b: end([PRONG, 0, H, up1], [FIT - 0.5, 16, 4, Z1 + 4]), strip: [1.0, 1.0] },
  ssr2: { color: ORANGE, from: FIT - 0.96, a: end([FIT - 0.96, -74, 34, 0, LEFT], [FIT - 0.62, FX + 26, 14.9, Z2, LEFT], [FIT - 0.42, FX, 14.9, Z2, LEFT]), b: end([FIT - 0.96, 8, 34, 0], [FIT - 0.5, 22, 4, Z2 + 6]), strip: [0, 0] },
  n: { color: BLUE, r: 0.95, folds: true, from: SOLDER - 0.9, a: end([SOLDER - 0.88, -100, 24, 0, [-1, -0.7, 0]], [SOLDER - 0.62, -136.8, 9.6, 14.6, [-0.5, -1, 0]]), b: end([SOLDER - 0.88, -40, 24, -2], [SOLDER, -44, 4, 4], [NEUTRAL - 0.94, -44, 4, 4], [NEUTRAL - 0.86, -36, H, 9], [NEUTRAL - 0.12, -36, H, 9], [NEUTRAL, -36, 4, 5.6]), strip: [0, 0] },
  l: { color: YELLOW, r: 0.95, from: SOLDER - 0.9, a: end([SOLDER - 0.88, -100, 24, 20, [-1, -0.7, 0]], [SOLDER - 0.62, -136.8, 9.6, 20, [-0.5, -1, 0]]), b: end([SOLDER - 0.88, -40, 24, 20], [SOLDER, -44, 4, 20], [DIM - 0.94, -44, 4, 20], [DIM - 0.8, -30, H, 20], [DIM - 0.5, -30, H, 20], [DIM - 0.4, -34, 4, 22]), strip: [0, 0] },
  out: { color: WHITE, r: 0.95, from: SOLDER - 0.9, a: end([SOLDER - 0.88, -100, 24, 40, [-1, -0.7, 0]], [SOLDER - 0.62, -136.8, 9.6, 25.4, [-0.5, -1, 0]]), b: end([SOLDER - 0.88, -40, 24, 42], [SOLDER, -44, 4, 38], [DIM - 0.5, -44, 4, 38], [DIM - 0.38, -28, H, 36], [DIM - 0.06, -28, H, 36], [DIM, -30, 4, 40]), strip: [0, 0] },
  link: { color: BLUE, r: 0.95, folds: true, from: NEUTRAL - 0.94, a: end([NEUTRAL - 0.94, -20, 34, -30], [NEUTRAL - 0.84, -36, H, 7], [NEUTRAL - 0.12, -36, H, 7], [NEUTRAL, -36, 4, 3.6]), b: end([NEUTRAL - 0.94, 30, 34, -34], [NEUTRAL - 0.76, -4, 8, -20], [NEUTRAL - 0.12, -4, 8, -20], [NEUTRAL, -4, 4, -18]), strip: [0, 0], reach: 13 },
  d1: { color: WHITE, from: 0, only: DRIVE - 0.9, a: end([0, -129, 9, 95.5, LEFT]), b: end([DRIVE - 0.94, -84, 5, 92], [DRIVE - 0.8, -84, H, 90], [DRIVE - 0.1, -84, H, 90], [DRIVE, -84, 5, 88]), strip: [0, DRIVE - 0.7] },
  d2: { color: WHITE, from: 0, only: DRIVE - 0.9, a: end([0, -129, 9, 104.5, LEFT]), b: end([DRIVE - 0.94, -84, 5, 108], [DRIVE - 0.8, -84, 16, 112], [DRIVE - 0.38, -84, 16, 112], [DRIVE - 0.28, -84, H, 108], [DRIVE - 0.1, -84, H, 108], [DRIVE, -84, 5, 112]), strip: [0, DRIVE - 0.7] },
  com: { color: '#7a4fa3', r: 0.95, from: RELAY - 0.94, a: end([RELAY - 0.94, 142, 26, -92, LEFT], [RELAY - 0.7, 112, 8.6, -70, LEFT]), b: end([RELAY - 0.94, 196, 26, -96], [RELAY - 0.7, 172, H, -84], [RELAY - 0.36, 172, H, -84], [RELAY - 0.28, 172, 5, -84]), strip: [0, 0] },
  nc: { color: '#7a4fa3', r: 0.95, from: RELAY - 0.94, a: end([RELAY - 0.94, 142, 26, -40, LEFT], [RELAY - 0.7, 112, 8.6, -64.92, LEFT]), b: end([RELAY - 0.94, 196, 26, -40], [RELAY - 0.7, 172, 5, -50], [RELAY - 0.36, 172, 5, -50], [RELAY - 0.28, 172, H, -50], [RELAY - 0.08, 172, H, -50], [RELAY, 172, 5, -50]), strip: [0, 0] },
  minus: { color: INK, r: 0.95, from: SIGNAL - 0.94, a: end([SIGNAL - 0.94, DX - 26, 34, Z1], [SIGNAL - 0.8, DX - 26, 14.9, Z1], [SIGNAL - 0.66, DX, 14.9, Z1]), b: end([SIGNAL - 0.8, GX + 24, 18, -78, LEFT], [SIGNAL - 0.46, GX + 24, 12, -71.3, LEFT], [SIGNAL - 0.36, GX + 9.4, 12, -71.3, LEFT], [SIGNAL - 0.12, GX + 9.4, 12, -71.3, LEFT], [SIGNAL - 0.02, GX + 9.4, 4.2, -71.3, LEFT]), strip: [0, 0] },
  plus: { color: RED, r: 0.95, from: SIGNAL - 0.94, a: end([SIGNAL - 0.94, DX - 26, 34, Z2], [SIGNAL - 0.8, DX - 26, 14.9, Z2], [SIGNAL - 0.66, DX, 14.9, Z2]), b: end([SIGNAL - 0.8, GX + 24, 18, -62, LEFT], [SIGNAL - 0.46, GX + 24, 12, -68.7, LEFT], [SIGNAL - 0.36, GX + 9.4, 12, -68.7, LEFT], [SIGNAL - 0.12, GX + 9.4, 12, -68.7, LEFT], [SIGNAL - 0.02, GX + 9.4, 4.2, -68.7, LEFT]), strip: [0, 0] },
};
// ---------------------------------------------------------------- what goes on the ends. back: how far behind its 0 the wire comes out. on: when it slides on, and when it is squeezed
const sz = { fork: 9, male: 9.4, female: 17, jumper: 17 };
const ENDS = {
  f1: { kind: 'fork', color: RED, wire: 'ssr1', side: 'a', on: FORK - 0.72 }, p1: { kind: 'male', color: RED, wire: 'ssr1', side: 'b', on: PRONG - 0.74 }, f2: { kind: 'fork', color: RED, wire: 'ssr2', side: 'a', on: FIT - 1 }, p2: { kind: 'male', color: RED, wire: 'ssr2', side: 'b', on: FIT - 1 },
  pl: { kind: 'male', color: YELLOW, wire: 'l', side: 'b', on: DIM - 0.76 }, po: { kind: 'female', color: RED, wire: 'out', side: 'b', on: DIM - 0.34 }, pn: { kind: 'male', color: '#3f8fd6', wire: 'n', side: 'b', on: NEUTRAL - 0.44, dz: -1 }, fn: { kind: 'female', color: BLUE, wire: 'link', side: 'b', on: NEUTRAL - 1 },
  j1: { kind: 'jumper', color: RED, wire: 'd1', side: 'b', on: DRIVE - 0.56 }, j2: { kind: 'jumper', color: RED, wire: 'd2', side: 'b', on: DRIVE - 0.56 }, pc: { kind: 'male', color: RED, wire: 'com', side: 'b', on: RELAY - 0.6 }, fc: { kind: 'female', color: RED, wire: 'nc', side: 'b', on: RELAY - 0.5 },
  sm: { kind: 'fork', color: INK, wire: 'minus', side: 'a', on: SIGNAL - 1 }, sp: { kind: 'fork', color: RED, wire: 'plus', side: 'a', on: SIGNAL - 1 },
};
/** the crimper: at the end of which wire, and when it squeezes. off: from the end of the insulation to the middle of the sleeve */
const SQUEEZE = [[FORK - 0.36, 'f1'], [PRONG - 0.46, 'p1'], [DIM - 0.62, 'pl'], [DIM - 0.2, 'po'], [NEUTRAL - 0.3, 'pn'], [DRIVE - 0.46, 'j1'], [RELAY - 0.46, 'pc'], [RELAY - 0.18, 'fc']], OFF = { fork: 1.5, male: 2.6, female: 2.6, jumper: 2.6 };
const LABELS = [
  { t: 'Wire, 18 AWG', at: [-138, 14, -62], on: [0] }, { t: 'Wire, 22 AWG', at: [-138, 14, 20], on: [0] }, { t: 'Crimping pliers', at: [-62, 6, 44], on: [0] }, { t: 'Soldering iron', at: [62, 6, 116], on: [0] }, { t: 'Screwdriver', at: [112, 6, 116], on: [0] }, { t: 'Heat-shrink', at: [150, 6, 26], on: [0] }, { t: 'Fork', at: [-68, 4, -84], up: true, on: [0] }, { t: 'Prong', at: [-22, 4, -84], up: true, on: [0] }, { t: 'Push-on spade', at: [32, 4, -84], up: true, on: [0] }, { t: 'Jumper plug', at: [88, 4, -84], up: true, on: [0] }, { t: 'Green plug', at: [142, 4, -84], up: true, on: [0] },
  { t: '7 mm of bare wire', wire: 'ssr1', side: 'a', on: [STRIP] }, { t: 'fork, for the SSR', end: 'f1', on: [FORK] }, { t: 'prong, for the thermostat’s plug', end: 'p1', on: [PRONG] }, { t: 'under the screw', at: [SX + 24, 20, -88], on: [FIT] }, { t: 'prongs', end: 'p1', on: [FIT] },
  { t: 'L: prong', end: 'pl', on: [DIM, NEUTRAL] }, { t: 'OUT: push-on spade', end: 'po', on: [DIM, NEUTRAL] }, { t: 'N: both blue wires, one prong', end: 'pn', on: [NEUTRAL] }, { t: 'to the pump', end: 'fn', on: [NEUTRAL] },
  { t: 'jumper plug', end: 'j1', on: [DRIVE] }, { t: 'heat-shrink', at: [-84, 0, 126], on: [DRIVE] }, { t: 'COM: prong', end: 'pc', on: [RELAY] }, { t: 'NC: push-on spade', end: 'fc', on: [RELAY] }, { t: 'black under −', at: [SX - 36, 16, -90], on: [SIGNAL] }, { t: 'red under +', at: [SX - 42, 4, -34], on: [SIGNAL] }, { t: 'green plug, for the board', at: [GX + 6, 8, -78], on: [SIGNAL] }, { t: 'to the thermostat’s plugs', at: [30, 8, -84], on: [SIGNAL] },
  { t: 'SSR', at: [SX, 24, -98], on: [DONE] }, { t: 'Dimmer', at: [-165, 8, 6], on: [DONE] }, { t: 'LED driver', at: [-160, 22, 84], on: [DONE] }, { t: 'Relay', at: [85, 22, -88], on: [DONE] },
];

export class Bench {
  static async on(box, { onTime, time = 0, build }) { fine.k = matchMedia('(max-width: 759px)').matches ? 0.6 : 1; await new Promise((r) => setTimeout(r)); const b = new Bench(box, { onTime, time, build: BUILDS[build] }); await b.gl.compileAsync?.(b.scene, b.camera); const first = new Promise((r) => { b.drew = r; }); b.seen = b.fresh = true; b.wake(); /* it may have drawn already, while the shaders were made: once more, or this waits for ever */ await first; return b; }
  constructor(box, { onTime, time, build }) {
    this.at2 = (build?.steps ?? ORDER).map((n) => ORDER.indexOf(n)); this.steps = this.at2.length - 1; this.views = (build?.steps ?? ORDER).map((n) => build?.[n] ?? VIEW[n]);
    this.box = box; this.canvas = box.querySelector('canvas'); this.onTime = onTime; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.small = matchMedia('(max-width: 759px)').matches; this.T = this.to = time; this.round = this.tip = this.toRound = this.toTip = 0;
    const gl = this.gl = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.setClearColor(0, 0);
    const s = this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(26, 1, 20, 3000); s.add(new THREE.AmbientLight('#fff', 0.6 * Math.PI)); const lamp = this.lamp = new THREE.DirectionalLight('#fff', 0.5 * Math.PI); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0008; lamp.shadow.normalBias = 0.25; lamp.shadow.radius = 5; s.add(lamp, lamp.target); const side = new THREE.DirectionalLight('#fff', 0.16 * Math.PI); side.position.set(0.6, 0.5, 1); s.add(side);
    const add = (g, x = 0, y = 0, z = 0) => { g.position.set(x, y, z); s.add(g); return g; }; add(bench());
    // what the cables belong to
    this.parts = { ssr: [add(ssr(true), SX, 0, -70), FIT - 0.7], dimmer: [add(dimmer(), -158, 0, 20), SOLDER - 0.8], driver: [add(ledDriver(), -160, 0, 100), DRIVE - 0.8], relay: [add(relay(), 85, 0, -70), RELAY - 0.8] };
    this.blobs = ['n', 'l', 'out'].map((k) => add(solder(), -158 + PADS[k].x, 5.7, 20 + PADS[k].z));
    // the wires, their bare ends and the bits that come off
    const stick = (r, l, color, shine) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14).translate(0, l / 2, 0), new THREE.MeshPhongMaterial({ color, specular: shine, shininess: 40 })); m.castShadow = true; s.add(m); return m; };
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([n, w]) => { const r = w.r ?? (w.only ? 1.0 : 1.35), c = new Cable(w.color, r); c.geometry.boundingSphere = new THREE.Sphere(V(0, 0, 0), 600); s.add(c.mesh); return [n, { ...w, cable: c, tips: ['a', 'b'].map((k, i) => ({ k, bare: stick(r * 0.62, BARE, '#c98a54', '#6a5a48'), slug: stick(r, BARE, w.color, '#3c3c3c'), when: w.strip[i] })), fold: w.folds && stick(r * 0.62, BARE, '#c98a54', '#6a5a48') }]; }));
    const make = { fork, male, female, jumper: piggyback }; this.ends = Object.fromEntries(Object.entries(ENDS).map(([n, e]) => [n, { ...e, g: add(make[e.kind](e.color)) }]));
    this.green = add(greenPlug(2), GX, 12, -70); this.green.quaternion.copy(turnTo(V(-1, 0, 0), Y)); this.shrink = [['d1', RED], ['d2', BLUE]].map(([w, c]) => ({ w, g: add(tube(c, 1, 15)) }));
    // what a smaller build doesn't have
    if (build) { for (const n of build.parts) this.parts[n][0].removeFromParent(); for (const b of this.blobs) b.removeFromParent(); for (const n of build.wires) { const w = this.wires[n]; w.cable.mesh.removeFromParent(); for (const t of w.tips) { t.bare.removeFromParent(); t.slug.removeFromParent(); } if (w.fold) w.fold.removeFromParent(); } for (const e of Object.values(this.ends)) if (build.wires.includes(e.wire)) e.g.removeFromParent(); }
    // the tools, and the bench as it is at the start
    this.tool = { crimp: add(crimper()), iron: add(iron()), screw: add(driver()), heat: add(heater()) };
    const lie = (g, x, z, a, y = 4) => { g.position.set(x, y, z); g.quaternion.copy(turnTo(V(Math.sin(a), 0, -Math.cos(a)), Y)); this.start.add(g); }; this.start = new THREE.Group(); s.add(this.start); const cr = crimper(); cr.userData.bite(0.75); lie(cr, -87, -12, -0.47, 6.2); lie(iron(), 56, -14, 0.05, 7); lie(driver(), 104, -14, 0.04, 8);
    this.start.add(Object.assign(coil(ORANGE), {})).children.at(-1).position.set(-150, 0, -34); const c2 = coil(build ? RED : BLUE, 20); c2.position.set(-150, 0, 40); const c3 = coil(build ? INK : YELLOW, 20); c3.position.set(-150, 0, 100); this.start.add(c2, c3); for (const [c, z] of [[RED, 8], [BLUE, 18], ['#26292d', 28]]) { const t = tube(c, 2.6, 26); t.position.set(138, 3, z); t.rotation.z = -Math.PI / 2; this.start.add(t); }
    [[() => fork(RED), -76], [() => male(RED), -30], [() => female(RED), 24], [() => piggyback(RED), 80]].forEach(([f, x]) => { if (build && x === 24) return; /* a push-on spade: nothing in the small build needs one */ for (const o of [0, 16]) lie(f(), x + o, -58 + o * 0.12, 0, 4); }); lie(greenPlug(2), 142, -58, 0, 4.2);
    this.labels = LABELS.filter((l) => !build?.notNamed.includes(l.t)).map((l) => { const b = document.createElement('span'); b.className = 'wi-label'; b.textContent = l.t; b.setAttribute('aria-hidden', 'true'); box.append(b); return { ...l, b }; });
    this.#hands(); new ResizeObserver(() => this.#size()).observe(box); new IntersectionObserver(([x]) => { this.seen = x.isIntersecting; if (this.seen) this.wake(); }).observe(box); this.#size();
  }
  // ---- what the page can ask of it
  go(n, jump = false) { this.to = clamp(n, 0, this.steps); this.toRound = this.toTip = 0; if (jump || this.calm) this.T = this.to; this.wake(); }
  scrub(T) { this.to = this.T = clamp(T, 0, this.steps); this.wake(); }
  turn(a, b) { this.toRound = clamp(a, -200, 200); if (b !== undefined) this.toTip = clamp(b, -36, 40); this.wake(); }
  wake() { if (!this.going && this.seen) { this.going = true; this.last = 0; requestAnimationFrame((t) => this.#tick(t)); } }

  /** the moment in the whole story (its steps are numbers in ORDER) */
  #story(T) { const k = clamp(Math.ceil(T - 1e-6), 0, this.steps); return this.at2[k] - (k - T); }
  // ---- where everything is at this moment
  #pose() {
    const T = this.#story(this.T), bump = (at, wide) => clamp(1 - Math.abs(T - at) / wide), at = {}; this.start.visible = T < 0.42; this.start.position.y = 90 * smooth(T / 0.42) ** 2;
    for (const [g, from] of Object.values(this.parts)) { const x = smooth((T - from + 0.12) / 0.2); g.visible = T > 0.42 && x > 0; g.position.y = 70 * (1 - x); }
    // wires. While it is pulled to see if it holds, the wire gives a little
    const tug = Math.sin(clamp((T - (PRONG - 0.24)) / 0.2) * Math.PI * 4) * (T < PRONG ? 1 : 0);
    for (const [n, w] of Object.entries(this.wires)) {
      const here = T > w.from && (!w.only || T > w.only + 0.1), e = {}; w.cable.see(here ? 1 : 0); for (const k of ['a', 'b']) { const q = w[k](T); e[k] = { p: V(q[0], q[1], q[2]), d: V(q[3], q[4], q[5]).normalize() }; } if (n === 'ssr1') { e.b.p.x -= tug * 1.1; const rise = 60 * (1 - smooth((T - 0.5) / 0.2)); e.a.p.y += rise; e.b.p.y += rise; } if (n[0] === 'd' && w.only) { const rise = this.parts.driver[0].position.y; e.a.p.y += rise; e.b.p.y += rise; } at[n] = e;
      if (here) { const gap = e.a.p.distanceTo(e.b.p), r = w.reach ?? Math.min(26, gap * 0.28), a2 = e.a.p.clone().addScaledVector(e.a.d, -r), b2 = e.b.p.clone().addScaledVector(e.b.d, -r); w.cable.run(w.reach ? [e.a.p, a2, a2.clone().add(b2).multiplyScalar(0.5).add(V(-r * 0.9, 0, 0)), b2, e.b.p] : [e.a.p, a2, b2, e.b.p]); }
      for (const t of w.tips) { const { p, d } = e[t.k], q = new THREE.Quaternion().setFromUnitVectors(Y, d), off = (T - t.when + 0.36) / 0.2; t.bare.visible = here; t.bare.position.copy(p); t.bare.quaternion.copy(q); t.slug.visible = here && t.when > 0 && off < 2.1; t.slug.position.copy(p).addScaledVector(d, smooth(off) * 13).add(V(0, -40 * Math.max(0, off - 1.1) ** 2, 0)); t.slug.quaternion.copy(q); }
    }
    // the two neutrals: stripped twice as far, and the outer half folds back over the inner one
    for (const w of [this.wires.n, this.wires.link]) { const { p, d } = w === this.wires.n ? at.n.b : at.link.a, x = smooth((T - NEUTRAL + 0.82) / 0.18), a = x * Math.PI, g = w.fold; g.visible = w.cable.mesh.visible && T > w.from && T < NEUTRAL - 0.4; g.position.copy(p).addScaledVector(d, BARE).add(V(0, 1.15 * x, 0)); g.quaternion.setFromUnitVectors(Y, d.clone().multiplyScalar(Math.cos(a)).add(V(0, Math.sin(a), 0)).normalize()); }
    for (const e of Object.values(this.ends)) { const w = this.wires[e.wire], { p, d } = at[e.wire][e.side], x = smooth((T - e.on + 0.2) / 0.24); e.g.visible = T > w.from && x > 0.001 && w.cable.mesh.visible; e.g.position.copy(p).addScaledVector(d, sz[e.kind] + 34 * (1 - x)); if (e.dz) e.g.position.z += e.dz; e.g.quaternion.copy(turnTo(d, Y)); e.g.scale.setScalar(mix(0.6, 1, smooth(x * 3))); }
    // the crimping pliers go from one to the next, and are only there when there is something to do. The slots are behind the pivot, so they come from the side, over the end of the wire
    const crimp = this.tool.crimp, NOSE = V(0, -0.2, -1).normalize(); let look = null; crimp.visible = false; const hold = (when, near, p, d, slot, pull = 0) => { const x = smooth(near * 2.1), after = T > when ? smooth((0.17 - (T - when)) / 0.12) : smooth((0.3 - (when - T)) / 0.14); if (after > 0 && (!look || after > look.x)) look = { x: after, p, side: Math.sign(d.x) }; if (near <= 0) return; crimp.visible = true; crimp.position.copy(p).addScaledVector(d, pull + 62 * (1 - x)).addScaledVector(NOSE, -SLOT[slot]).add(V(0, 60 * (1 - smooth(near * 4)), 0)); crimp.quaternion.copy(turnTo(NOSE, d)); crimp.userData.bite(smooth((near - 0.5) / 0.3)); };
    for (const [when, name] of SQUEEZE) { const e = this.ends[name], { p, d } = at[e.wire][e.side]; hold(when, bump(when, 0.17), p.clone().addScaledVector(d, OFF[e.kind]).add(V(0, 0, e.dz ?? 0)), d, e.kind === 'jumper' ? 'bare' : name === 'pn' ? 'blue' : 'red'); }
    { const S = STRIP - 0.36, { p, d } = at.ssr1.a; if (T < STRIP) hold(S + 0.06, bump(S + 0.06, 0.3), p, d, 'strip', smooth((T - S) / 0.2) * 13); }
    for (const [i, w] of ['d1', 'd2'].entries()) { const { p, d } = at[w].b, x = smooth((T - DRIVE + 0.34) / 0.12), shut = smooth((T - DRIVE + 0.24 - i * 0.05) / 0.12), g = this.shrink[i].g; g.visible = T > DRIVE - 0.86; g.position.copy(p).addScaledVector(d, mix(-30, -6.5, x) + 45 * 0); g.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(Y, d)); const r = mix(4.3, 3.15, shut); g.scale.set(r, 1, r); }
    const spot = (g, on, p, to, far = 60) => { g.visible = on > 0.001; g.position.copy(p).addScaledVector(to, -far * (1 - smooth(on))); g.quaternion.copy(turnTo(to, V(0, 0, 1))); };
    // the iron, pad by pad
    { const t0 = SOLDER - 0.56, i = clamp(Math.floor((T - t0) / 0.16), 0, 2), u = (T - t0) / 0.16 - i, k = ['n', 'l', 'out'][i], on = T < t0 - 0.1 || T > t0 + 0.6 ? 0 : i === 0 && u < 0.3 ? clamp((T - t0 + 0.1) / 0.14) : i === 2 && u > 0.7 ? clamp(1 - (u - 0.7) / 0.5) : 1, lift = i > 0 && u < 0.3 ? 1 - u / 0.3 : 0, prev = ['n', 'l', 'out'][Math.max(0, i - 1)]; spot(this.tool.iron, on, V(-158 + PADS[k].x - 0.4, 7.2 + 7 * Math.sin(lift * Math.PI), 20 + mix(PADS[k].z, PADS[prev].z, smooth(lift))), V(0.5, -0.75, 0.55).normalize()); this.blobs.forEach((b, j) => { const x = smooth((T - t0 - j * 0.16 - 0.05) / 0.07); b.visible = this.parts.dimmer[0].visible && x > 0.01; b.scale.setScalar(Math.max(0.01, x)); b.position.y = 5.7 + this.parts.dimmer[0].position.y; }); }
    // the screwdriver: the SSR's two screws, and the green plug's
    { const jobs = [[FIT - 0.3, V(SX + 23.6, 17, Z1)], [FIT - 0.12, V(SX + 23.6, 17, Z2)], [SIGNAL - 0.57, V(SX - 23.6, 17, Z1)], [SIGNAL - 0.45, V(SX - 23.6, 17, Z2)], [SIGNAL - 0.28, V(GX + 4.6, 15.8, -71.27)], [SIGNAL - 0.19, V(GX + 4.6, 15.8, -68.73)]]; this.tool.screw.visible = false; for (const [w, p] of jobs) { const n = bump(w, 0.07); if (n > 0) { spot(this.tool.screw, clamp(n * 2.4), p, V(0.12, -1, 0.14).normalize(), 40); this.tool.screw.rotateY((T - w) * 60); } } }
    { const n = bump(DRIVE - 0.16, 0.13); spot(this.tool.heat, clamp(n * 2), V(-84, H + 6, 74 + 26 * smooth((T - DRIVE + 0.28) / 0.2)), V(0.1, -0.5, 1).normalize(), 60); if (n > 0) this.tool.heat.position.addScaledVector(V(0.1, -0.5, 1).normalize(), -16); }
    this.green.visible = T > SIGNAL - 0.8; this.green.position.y = at.minus.b.p.y; this.at = at;
    const t = this.T, k = clamp(Math.ceil(t - 1e-6), 0, this.steps), a = this.views[Math.max(0, k - 1)], b = this.views[k], x = k === 0 ? 1 : smooth((t - (k - 1)) / (k === 1 ? 0.55 : 0.24)), q = (p) => mix(a[p], b[p], x); this.view = { at: V(...[0, 1, 2].map((i) => mix(a.at[i], b.at[i], x))), yaw: q('yaw'), pitch: q('pitch'), w: q('w'), h: q('h') }; { const x = smooth((T - SIGNAL + 0.86) / 0.2) * smooth((SIGNAL - T) / 0.12), v = this.view; if (x > 0) { v.at.lerp(V(-152, 12, -70), x); v.w = mix(v.w, 124, x); v.h = mix(v.h, 88, x); } /* close to the little screws */ } { const x = smooth((T - NEUTRAL + 0.94) / 0.1) * smooth((NEUTRAL - 0.3 - T) / 0.16), v = this.view; if (x > 0) { v.at.lerp(V(-30, H, 8), x); v.pitch = mix(v.pitch, 24, x); v.w = mix(v.w, 62, x); v.h = mix(v.h, 46, x); } /* and to the fold */ } if (look) { const v = this.view, m = (a, b) => mix(a, b, look.x); v.at.lerp(look.p.clone().add(V(0, 4, 14)), look.x); v.yaw = m(v.yaw, look.side * 56); v.pitch = m(v.pitch, 22); v.w = m(v.w, 190); v.h = m(v.h, 134); }
    // the lamp lights what you look at, so that its shadow stays sharp enough
    const R = Math.max(this.view.w, this.view.h) * 0.85, c = this.lamp.shadow.camera; Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 50, far: 900 }); c.updateProjectionMatrix(); this.lamp.target.position.copy(this.view.at); this.lamp.position.copy(this.view.at).add(V(-150, 330, 60));
  }
  #size() { const w = this.box.clientWidth, h = this.box.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.gl.setPixelRatio(this.slow ? 1 : Math.min(devicePixelRatio || 1, 2)); this.gl.setSize(w, h, false); this.fresh = true; this.wake(); }
  #hands() {
    const c = this.canvas; let from = null; c.style.touchAction = 'pan-y'; c.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, r: this.toRound, t: this.toTip, id: e.pointerId, touch: e.pointerType === 'touch' }; try { c.setPointerCapture(e.pointerId); } catch { /* gone already */ } c.style.cursor = 'grabbing'; }); c.addEventListener('pointermove', (e) => { if (from && e.pointerId === from.id) this.turn(from.r - (e.clientX - from.x) * 0.34, from.touch ? undefined : from.t + (e.clientY - from.y) * 0.24); });
    const up = () => { from = null; c.style.cursor = 'grab'; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('keydown', (e) => { const by = { ArrowLeft: [14, 0], ArrowRight: [-14, 0], ArrowUp: [0, 7], ArrowDown: [0, -7] }[e.key]; if (by) { e.preventDefault(); this.turn(this.toRound + by[0], this.toTip + by[1]); } });
  }
  #tick(t) {
    if (!this.seen) { this.going = false; return; } const dt = this.last ? Math.min(60, t - this.last) : 16; if (this.last && !this.slow) { this.late = Math.max(0, (this.late || 0) + (t - this.last > 60 ? 1 : -0.5)); if (this.late > 12) { this.slow = true; this.#size(); } } this.last = t; let busy = this.fresh || this.T !== this.posed; this.fresh = false;
    if (this.T !== this.to) { const way = this.to - this.T, one = way > 0 && way <= 1.001, speed = one ? 1 / (this.to <= 1 ? 5200 : 6800) : Math.max(Math.abs(way), 0.8) / 800; this.T = Math.abs(way) <= speed * dt ? this.to : this.T + Math.sign(way) * speed * dt; busy = true; }
    for (const [k, to] of [['round', this.toRound], ['tip', this.toTip]]) { const was = this[k]; this[k] = this.calm || Math.abs(to - was) < 0.02 ? to : was + (to - was) * (1 - Math.exp(-dt / 90)); if (this[k] !== was) busy = true; }
    if (!busy) { this.going = false; this.box.dataset.still = '1'; return; } this.box.dataset.still = ''; if (this.T !== this.posed) { this.#pose(); this.posed = this.T; this.onTime?.(this.T); } this.#draw(); requestAnimationFrame((n) => this.#tick(n));
  }
  #draw() {
    const c = this.camera, v = this.view, wide = this.w / this.h, tan = Math.tan(c.fov * D / 2), far = Math.max(v.h / 2 / tan, v.w / 2 / (tan * wide)) + 20, a = (v.yaw + this.round) * D, p = clamp(v.pitch + this.tip, 5, 86) * D; c.aspect = wide; c.position.set(v.at.x + far * Math.sin(a) * Math.cos(p), v.at.y + far * Math.sin(p), v.at.z + far * Math.cos(a) * Math.cos(p)); c.lookAt(v.at); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.gl.render(this.scene, c); this.#words(); const d = this.drew; this.drew = null; d?.();
  }
  #words() {
    const T = this.T, here = Math.round(T), near = 1 - clamp((Math.abs(T - here) - 0.02) / 0.06), taken = []; for (const l of this.labels) {
      const on = l.on.includes(this.at2[here]) ? near : 0; if (on < 0.01) { l.b.style.opacity = 0; continue; } let p; if (l.at) p = V(...l.at); else if (l.end) p = this.ends[l.end].g.position.clone(); else { const e = this.at[l.wire][l.side]; p = e.p.clone().addScaledVector(e.d, 4); } p.y += l.at ? 0 : 6; p.project(this.camera);
      const w = l.b.offsetWidth, h = l.b.offsetHeight, x = clamp((p.x + 1) * this.w / 2 - w / 2, 4, Math.max(4, this.w - w - 4)); let y = clamp((1 - p.y) * this.h / 2 - h - 6, 4, this.h - h - 4); for (const [a, b, e, f] of taken) if (x < e && x + w > a && y < f && y + h > b) y = l.up ? b - h - 3 : f + 3; taken.push([x, y, x + w, y + h]); l.b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; l.b.style.opacity = on;
    }
  }
}
