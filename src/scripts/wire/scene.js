// Wiring Discreet into the machine, as something to watch, turn round and take back. story.js says what goes where; this draws it.
// While it moves it is drawn once a frame. As soon as it is still, many pictures with the light from everywhere are added up (as on the 3D board, ../board/board.js).
import { coffeeMachine, brewThermostat, fadeable, V, THREE, Kit } from './machine.js';
import { mat, ssr, ledDriver, wholeBoard, machinePlug, female, male, piggyback, greenPlug, sensor, fork, split, hoseEnd, knife, tee, clamp as hoseClamp, gauge, relay, scale, cup, touchscreen, stand, whitePlug, syringe, plunger, blob, Cable, SSR, DRIVER, RELAY, SCALE, CUP, SCREEN, BOARD, LAMP as LIGHT, TOP } from './parts.js';
import { ORDER, LAST, PLUGS, CABLES, poseAt, cableAt, smooth } from './story.js';
import { fine, SKIN } from '../board/shapes.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), D = Math.PI / 180, mix = (a, b, x) => a + (b - a) * x;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const LAMP = 0.36, SKY = 0.36, AMBIENT = 0.37, FROM = V(-0.62, 1, 0.12).normalize(), STILL = 36, MIDDLE = V(-176, 170, 10), GHOST = 0.7;

// ---------------------------------------------------------------- for each step: what it is seen from, and what is in question (`show`: 0 is in full colour, the rest fades). `thin`: what would be in the way.
// `at`, w, h: what has to be in the picture, millimetres
const FROM_STEP = {
  open: { at: [-178, 197, -10], yaw: -45, pitch: 30, w: 706, h: 496 },
  heater: { at: [-112, 276, 60], yaw: -76, pitch: 35, w: 236, h: 222, show: { thermostat: 0, ssr: 0, heat: 0, boiler: 0.35 } },
  sensor: { at: [-70, 262, 56], yaw: -68, pitch: 30, w: 118, h: 112, fill: 0.2, show: { thermostat: 0, temp: 0, paste: 0, boiler: 0.25 }, thin: { heat: 0.22, loom: 0.5 } },
  forks: { at: [-204, 257, -34], yaw: -28, pitch: 44, w: 112, h: 92, show: { temp: 0, max: 0, board: 0.12 } },
  live: { at: [-86, 276, -46], yaw: -130, pitch: 29, w: 250, h: 214, show: { pump: 0, board: 0, max: 0, live: 0 } },
  out: { at: [-86, 276, -46], yaw: -130, pitch: 29, w: 250, h: 214, show: { pump: 0, board: 0, max: 0, out: 0, live: 0.35 } },
  neutral: { at: [-86, 276, -46], yaw: -128, pitch: 29, w: 250, h: 214, show: { pump: 0, board: 0, max: 0, neutral: 0, live: 0.45, out: 0.35 } },
  tee: { at: [44, 258, -14], yaw: 104, pitch: 24, w: 132, h: 118, fill: 0.34, show: { hose: 0, tee: 0, pump: 0.4, boiler: 0.5 }, thin: { pipes: 0.12, edges: 0.5, power: 0.3 } },
  gauge: { at: [44, 280, -40], yaw: 104, pitch: 22, w: 158, h: 138, fill: 0.34, show: { hose: 0.15, tee: 0, gauge: 0, pump: 0.45, boiler: 0.55 }, thin: { pipes: 0.12, edges: 0.5, power: 0.3 } },
  valve: { at: [-104, 264, -48], yaw: -84, pitch: 33, w: 246, h: 196, fill: 0.16, show: { valve: 0, relay: 0 }, thin: { pipes: 0.14, live: 0.16, out: 0.16, neutral: 0.16, loom: 0.45, temp: 0.12, heat: 0.12, gauge: 0.3 } },
  power: { at: [-42, 318, 84], yaw: -160, pitch: 40, w: 116, h: 94, show: { switches: 0, driver: 0, power: 0 }, thin: { heat: 0.07, temp: 0.07, valve: 0.07, gauge: 0.07, loom: 0.07, live: 0, out: 0, neutral: 0, pipes: 0.3, edges: 0.22 } },
  plugs: { at: [-246, 244, 2], yaw: -26, pitch: 50, w: 176, h: 150, show: { board: 0.1, max: 0.1, ssr: 0, driver: 0, relay: 0, gauge: 0, signal: 0, supply: 0 } },
  scale: { at: [-346, 256, -84], yaw: -26, pitch: 40, w: 262, h: 200, show: { board: 0.1, max: 0.1, cell: 0 } },
  screen: { at: [-338, 248, 8], yaw: -42, pitch: 45, w: 206, h: 158, show: { board: 0.1, max: 0.1, screen: 0 } },
  done: { at: [-184, 210, 4], yaw: -54, pitch: 34, w: 690, h: 474 },
};
export const VIEWS = ORDER.map((n) => FROM_STEP[n]);
/** how much of a step goes by before anything moves in it: the camera has to be there first */
const WAIT = VIEWS.map((v, i) => i && v.at.every((x, j) => x === VIEWS[i - 1].at[j]) ? 0.05 : 0.27), waitAt = (T) => (T < 1 ? 0 : WAIT[clamp(Math.floor(T), 0, LAST - 1)]);
/** a step where more happens takes longer */
const LONG = { sensor: 1.9, forks: 1.4, tee: 1.9, gauge: 1.45, valve: 1.4, plugs: 1.8, screen: 1.7, done: 1.5 };
const KEYS = ['below', 'boiler', 'thermostat', 'pump', 'pipes', 'hose', 'valve', 'switches', 'loom', 'board', 'max', 'temp', 'paste', 'ssr', 'driver', 'heat', 'live', 'out', 'neutral', 'tee', 'gauge', 'relay', 'power', 'signal', 'supply', 'cell', 'screen'];
/** the names in the picture: at which steps, and on what: a place, or a plug (`from`: where on it). under: below it. over: right on it. left: to the left of it. late, until: only when that much of the step has gone by, and until then. beside: the other one of a pair, so that each name is on its own side */
export const LABELS = [
  { text: 'Boiler', at: [0, 262, 86], on: ['open'], small: false }, { text: 'Pump', at: [-14, 300, -46], on: ['open', 'live', 'out', 'neutral'] }, { text: 'Brew thermostat', at: [-46, 243, 61], on: ['open'], small: false }, { text: 'Brew thermostat', at: [-44, 238, 61], on: ['heater'], under: true }, { text: 'Brew thermostat', plug: 'thermostat', on: ['sensor'] }, { text: 'Thermal paste', plug: 'syringe', from: [0, -30, 0], on: ['sensor'], late: 0.3, until: 0.62, left: true }, { text: 'K-type sensor', plug: 'sensor', on: ['sensor'], late: 0.56 },
  { text: 'Thermocouple board', plug: 'max', from: [15, 2, 0], on: ['forks'] }, { text: 'red: +', plug: 'forkR', beside: 'forkB', on: ['forks'] }, { text: 'blue: −', plug: 'forkB', beside: 'forkR', on: ['forks'] }, { text: 'from the pump', plug: 'cutA', from: [0, -16, 0], on: ['tee'] }, { text: 'to the boiler', plug: 'cutB', from: [0, -14, 0], on: ['tee'] }, { text: 'Tee', plug: 'tee', from: [0, 0, 0], on: ['tee', 'gauge'], late: 0.42 }, { text: 'Pressure sensor', plug: 'gauge', from: [0, -30, 0], on: ['gauge'], late: 0.6 },
  { text: '3-way valve', at: [-24, 204, 16], on: ['valve'], under: true }, { text: 'Relay', at: [-212, 236, -124], on: ['valve'], under: true }, { text: 'COM', plug: 'comP', on: ['valve'] }, { text: 'NC', plug: 'ncP', on: ['valve'] }, { text: 'On/off switch', at: [-29, 316, 108], on: ['open'], small: false }, { text: 'On/off switch: the left one, from the front', at: [-29, 340, 117], on: ['power'] }, { text: 'jumper plug', plug: 'jump1', on: ['power'] },
  { text: 'SSR', at: [-192, 256, 62], on: ['open', 'heater'] }, { text: 'Pump dimmer', at: [-191, 256, -68], on: ['open', 'live', 'out', 'neutral'] }, { text: 'LED driver', at: [-212, 234, 128], on: ['open'], under: true, small: false }, { text: 'ESP32 board', at: [-248, 260, -80], on: ['open'], small: false }, { text: 'Touchscreen', at: [-440, 254, 74], on: ['open'], under: true }, { text: 'Scale', at: [-424, 308, -112], on: ['open', 'scale'] }, { text: 'HX711', at: [-338, 240, -126], on: ['scale'] }, { text: '5 V out', plug: 'lcdP', on: ['screen'], late: 0.6 }, { text: 'POWER', plug: 'whiteP', from: [0, -5, 0], on: ['screen'], late: 0.42, left: true },
  ...['gaugeP', 'relayP', 'board1', 'board2'].map((plug, i) => ({ text: String(i + 1), plug, from: [0, -8, 0], on: ['plugs'], over: true })), { text: 'load cell', plug: 'cellP', from: [0, -7, 0], on: ['scale'] },
  { text: 'live', plug: 'live', on: ['live', 'out'] }, { text: 'L', plug: 'inL', on: ['live'] }, { text: 'OUT', plug: 'out', on: ['out', 'neutral'] }, { text: 'neutral', plug: 'neutral', on: ['neutral'] }, { text: 'N', plug: 'inN', on: ['neutral'] },
].map((l) => ({ ...l, on: l.on.map((n) => ORDER.indexOf(n)) }));

/** everything that stands still in a group, in as few pieces as it goes: a phone draws it three times a frame */
function melt(g) { g.updateMatrixWorld(true); const back = g.matrixWorld.clone().invert(), by = new Map(), skins = new Set(Object.values(SKIN)), old = []; g.traverse((m) => { if (m.isMesh && skins.has(m.material) && m.geometry.attributes.color) { const c = m.geometry.clone().applyMatrix4(back.clone().multiply(m.matrixWorld)); if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(c); old.push(m); } }); for (const m of old) m.removeFromParent(); for (const [s, l] of by) { const m = new THREE.Mesh(mergeGeometries(l), s); m.castShadow = m.receiveShadow = true; g.add(m); } return g; }

export class Wiring {
  /** box: the element it fills, with a canvas in it. art: what is printed on the board. page: what is on the touchscreen. onPick(key): somebody tapped something. onTime(T, step): it moved */
  static async on(box, { art, page, onPick, onTime, time = 0 }) {
    const picture = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }, i = await picture(art), shown = page ? new THREE.Texture(await picture(page)) : null; if (shown) { shown.needsUpdate = true; shown.anisotropy = 8; } const breathe = () => new Promise((r) => setTimeout(r)); fine.k = matchMedia('(max-width: 759px)').matches ? 0.36 : 0.52;
    const machine = coffeeMachine(); await breathe(); const all = await wholeBoard(i, breathe), board = { board: melt(all.board), max: melt(all.max) }, w = new Wiring(box, machine, { ...board, page: shown }, { onPick, onTime, time }); await breathe(); w.#pose(); w.#shine(-1, 1); w.#look(0, 0); await w.gl.compileAsync?.(w.scene, w.camera); const first = new Promise((r) => { w.drew = r; }); w.count = 0; w.seen = true; w.wake(); await first; return w;
  }
  constructor(box, machine, { board, max, page }, { onPick, onTime, time }) {
    this.box = box; this.canvas = box.querySelector('canvas'); this.small = matchMedia('(max-width: 759px)').matches; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.onPick = onPick; this.onTime = onTime;
    const gl = this.gl = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.setClearColor(0, 0);
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(26, 1, 60, 5200); this.T = this.to = time; this.round = this.tip = this.toRound = this.toTip = 0; this.flow = { on: 0, heat: 0, brew: 0 }; this.want = { on: false, heat: false, brew: false }; this.clock = 0; this.picked = null;
    // the machine, the mat, the parts on it, and every plug and wire
    this.machine = machine.parts; this.scene.add(machine.root, mat()); this.fades = {}; for (const k of ['below', 'boiler', 'pump', 'valve', 'pipes', 'switches', 'loom']) this.#own(k, [this.machine[k]]); const put = (k, g, at) => { if (at) g.position.copy(at); this.scene.add(g); this.#own(k, [fadeable(g)]); return g; }; this.board = put('board', board); this.ssr = put('ssr', ssr(), SSR.at); put('driver', ledDriver(), DRIVER.at); put('relay', relay(), RELAY.at); put('cell', scale(), SCALE.at); put('cell', cup(), CUP); put('screen', stand(), V(SCREEN.at.x, TOP, SCREEN.at.z));
    const make = { machine: () => machinePlug(), male: (p) => male(p.color), female: (p) => female(p.color), jumper: (p) => piggyback(p.color), green: (p) => greenPlug(p.n), end: (p) => hoseEnd(p.color, p.r), knife: () => knife(), tee: () => tee(), clamp: (p) => hoseClamp(p.r), gauge: () => gauge(), lcd: () => (this.screen = touchscreen(page)), white: () => whitePlug(), syringe: () => syringe(), plunger: () => plunger(), blob: () => blob(), thermostat: () => brewThermostat(), sensor: () => sensor(), split: () => split(), fork: (p) => fork(p.color), max: () => { const g = new THREE.Group(); max.position.set(0, 0, 0); max.rotation.set(0, 0, 0); return g.add(max); } }, set = Object.fromEntries(Object.values(CABLES).filter((c) => typeof c.b === 'string').map((c) => [c.b, c.set])); this.plugs = {}; this.cables = {};
    for (const [n, p] of Object.entries(PLUGS)) { const g = (this.plugs[n] = make[p.kind](p)); this.scene.add(g); this.#own(p.set ?? set[n], [fadeable(g)]); } for (const [n, c] of Object.entries(CABLES)) { const w = (this.cables[n] = new Cable(c.color, c.r, c.braid)); w.geometry.boundingSphere = new THREE.Sphere(MIDDLE.clone(), 900); w.set = c.set; this.scene.add(w.mesh); this.#own(c.set, [w]); }
    // lights that come on at the end: the SSR's lamp, the ESP32, and the boiler as it warms up
    const glow = (r, color, at, to) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.copy(at); m.renderOrder = 6; to.add(m); return m; }; this.lamps = [glow(1.7, '#ff4433', LIGHT, this.ssr), glow(5, '#7a1210', LIGHT, this.ssr)]; this.led = [glow(1.0, '#ff5544', V(22.5 - 3, 15, -6), board), glow(3.4, '#6a1410', V(22.5 - 3, 15, -6), board)]; this.warm = new THREE.Mesh(new THREE.CylinderGeometry(33, 38, 92, 40, 1, true).translate(0, 240, 60), new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending })); this.warm.renderOrder = 6; this.scene.add(this.warm);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#2a3644', opacity: 0.34, transparent: true, depthWrite: false })); floor.receiveShadow = true; floor.renderOrder = -1; this.scene.add(floor);
    floor.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 onTable; void main() { onTable = (modelMatrix * vec4(position, 1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec2 onTable; void main() {').replace(/\}\s*$/, ' gl_FragColor.a *= 1. - smoothstep(130., 330., length(onTable - vec2(30., 40.))); }'); };        // the shadow fades out, so that it has no edge
    this.labels = LABELS.map((l) => { const b = document.createElement('span'); b.className = 'wi-label'; b.textContent = l.text; b.setAttribute('aria-hidden', 'true'); box.append(b); return { ...l, b, v: V(0, 0, 0) }; });
    this.#light(); this.#film(); this.#hands(); new ResizeObserver(() => this.#size()).observe(box); new IntersectionObserver(([x]) => { this.seen = x.isIntersecting; if (this.seen) this.wake(); }).observe(box); this.#size();
  }
  #own(k, list) { (this.fades[k] ??= []).push(...list); for (const x of list) { const o = x.group ?? x.mesh; o.userData.key = k; } }

  // ---- what the page can ask of it
  /** to a step (0 is the open machine); jump: without playing it */
  go(step, jump = false) { this.to = clamp(step + 1, 0, LAST); this.toRound = this.toTip = 0; if (jump || this.calm) this.T = this.to; this.played = this.T; this.wake(); }
  /** to a moment: 1.5 is halfway through the first step */
  scrub(T) { this.to = this.T = clamp(T, 0, LAST); this.wake(); }
  turn(round, tip) { this.toRound = clamp(round, -200, 200); if (tip !== undefined) this.toTip = clamp(tip, -40, 50); this.wake(); }
  /** the switches at the end: { on, heat, brew } */
  power(want) { this.want = { ...want }; this.wake(); }
  pick(key) { this.picked = key; this.wake(); }
  get step() { return clamp(Math.round(this.T) - 1, 0, LAST - 1); }
  /** the steps by name, in their order */
  get order() { return ORDER; }
  wake() { this.moved = performance.now(); if (!this.going && this.seen) { this.going = true; this.last = 0; requestAnimationFrame((t) => this.#tick(t)); } }

  // ---- where everything is at this moment
  #pose() {
    const T = this.T, k = clamp(Math.floor(T), 0, LAST - 1), u = T - k, now = {}, open = smooth(T), h = this.machine, wait = waitAt(T), A = (this.act = k + (wait ? clamp((u - wait) / (1 - wait)) : u)); h.housing.see(mix(1, 0.1, open)); h.lid.see(1 - smooth((T - 0.45) / 0.5)); h.lid.group.position.y = 95 * smooth(T / 0.95);
    for (const [n, p] of Object.entries(PLUGS)) { now[n] = poseAt(p, A); this.plugs[n].visible = A >= (p.shows ?? 0); if (p.scale) this.plugs[n].scale.set(...p.scale(A)); this.plugs[n].position.copy(now[n].at); this.plugs[n].quaternion.copy(now[n].q); } for (const [n, c] of Object.entries(CABLES)) { const way = cableAt(c, A, now), w = this.cables[n], last = w.way; if (last && way.every((p, i) => p.distanceToSquared(last[i]) < 1e-8)) continue; /* most of them lie still */ w.way = way; w.run(way); } this.now = now;
    const a = VIEWS[clamp(k - 1, 0, LAST - 1)], b = VIEWS[k], x = k === 0 ? 1 : smooth(u / 0.3), ghost = (v, q) => (v.show ? v.show[q] ?? GHOST : 0), thin = (q) => mix(a.thin?.[q] ?? 1, b.thin?.[q] ?? 1, x); h.edges.see(smooth(open * 2) * thin('edges')); for (const q of KEYS) { const g = this.picked ? (q === this.picked ? 0 : GHOST) : mix(ghost(a, q), ghost(b, q), x); const o = thin(q); for (const f of this.fades[q]) { f.ghost = g; f.see(o); } }
    const turn = (p, q) => mix(p, q, x); this.view = { at: V(...[0, 1, 2].map((i) => turn(a.at[i], b.at[i]))), yaw: turn(a.yaw, b.yaw), pitch: turn(a.pitch, b.pitch), w: turn(a.w, b.w), h: turn(a.h, b.h) }; this.torch.intensity = Math.PI * turn(a.fill ?? 0, b.fill ?? 0);        /* for the side of the machine that is in the shade: a light from where you stand */
  }

  // ---- light: one lamp and a whole sky
  #light() { const s = this.scene, size = this.small ? 1024 : 2048; this.lamp = new THREE.DirectionalLight('#fff', 1); this.sky = new THREE.DirectionalLight('#fff', 1); s.add(new THREE.AmbientLight('#fff', AMBIENT * Math.PI), this.torch = new THREE.DirectionalLight('#fff', 0), this.torch.target); for (const l of [this.lamp, this.sky]) { l.castShadow = true; l.shadow.mapSize.set(size, size); Object.assign(l.shadow.camera, { left: -352, right: 352, top: 352, bottom: -352, near: 100, far: 1700 }); l.shadow.bias = -0.0012; l.shadow.normalBias = 0.35; l.target.position.copy(MIDDLE); s.add(l, l.target); } }
  #shine(i, n) {
    const a = halton(i + 1, 5) * Math.PI * 2, r = i < 0 ? 0 : Math.sqrt(halton(i + 1, 7)) * 0.13, u = V(0, 1, 0).cross(FROM).normalize(), v = FROM.clone().cross(u), d = FROM.clone().addScaledVector(u, r * Math.cos(a)).addScaledVector(v, r * Math.sin(a)).normalize(); this.lamp.position.copy(d).multiplyScalar(900).add(MIDDLE); this.lamp.intensity = Math.PI * LAMP / FROM.y;
    const s2 = i < 0 ? 0.05 : Math.min(0.955, halton(i + 1, 3)), s = Math.sqrt(s2), c = Math.sqrt(1 - s2), b = i < 0 ? 2.4 : ((i + 0.5) / n + halton(i + 1, 2) * 0.03) * Math.PI * 14; this.sky.position.set(s * Math.cos(b), c, s * Math.sin(b)).multiplyScalar(900).add(MIDDLE); this.sky.intensity = Math.PI * SKY / Math.max(c, 0.25) * (i < 0 ? 0.8 : 1); this.gl.shadowMap.needsUpdate = true;
  }
  // ---- pictures added up
  #film() {
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.live = new THREE.WebGLRenderTarget(4, 4, { ...o, samples: 4 }); this.one = new THREE.WebGLRenderTarget(4, 4, o); this.sum = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false });
    const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', flat = { depthTest: false, depthWrite: false, vertexShader };
    this.adder = new THREE.ShaderMaterial({ ...flat, uniforms: { a: { value: this.one.texture } }, fragmentShader: 'uniform sampler2D a; varying vec2 v; void main() { gl_FragColor = clamp(texture2D(a, v), 0., 1.); }', transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusConstantAlphaFactor });
    this.shown = new THREE.ShaderMaterial({ ...flat, uniforms: { a: { value: this.live.texture }, b: { value: this.sum.texture }, x: { value: 0 } }, fragmentShader: 'uniform sampler2D a, b; uniform float x; varying vec2 v; void main() { gl_FragColor = clamp(mix(texture2D(a, v), texture2D(b, v), x), 0., 1.); }', blending: THREE.NoBlending }); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.shown); this.quad.frustumCulled = false; this.flat = new THREE.Scene().add(this.quad); this.eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.count = 0;
  }
  #size() { const w = this.box.clientWidth, h = this.box.clientHeight; if (!w || !h) return; const r = this.slow ? 0.8 : Math.min(devicePixelRatio || 1, this.small ? 2 : 1.75); this.w = w; this.h = h; this.gl.setPixelRatio(1); this.W = Math.round(w * r); this.H = Math.round(h * r); this.gl.setSize(this.W, this.H, false); for (const t of [this.live, this.one, this.sum]) t.setSize(this.W, this.H); this.count = 0; this.wake(); }

  // ---- hands on it
  #hands() {
    const c = this.canvas; let from = null; c.style.touchAction = 'pan-y'; c.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, round: this.toRound, tip: this.toTip, moved: false, id: e.pointerId, touch: e.pointerType === 'touch' }; });
    addEventListener('pointermove', (e) => { if (!from || e.pointerId !== from.id) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; if (!from.moved && Math.hypot(dx, dy) < 6) return; if (!from.moved) { from.moved = true; try { c.setPointerCapture(e.pointerId); } catch { /* gone already */ } c.style.cursor = 'grabbing'; } this.turn(from.round - dx * 0.34, from.touch ? undefined : from.tip + dy * 0.24); });
    const up = (e) => { if (!from || e.pointerId !== from.id) return; const tap = !from.moved && e.type === 'pointerup'; from = null; c.style.cursor = 'grab'; if (tap) this.onPick?.(this.#hit(e)); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    c.addEventListener('keydown', (e) => { const by = { ArrowLeft: [14, 0], ArrowRight: [-14, 0], ArrowUp: [0, 7], ArrowDown: [0, -7] }[e.key]; if (by) { e.preventDefault(); this.turn(this.toRound + by[0], this.toTip + by[1]); } });
  }
  /** what is under a finger: a wire counts from a few pixels away */
  #hit(e) {
    const r = this.canvas.getBoundingClientRect(), ray = (this.ray ??= new THREE.Raycaster()), list = Object.values(this.fades).flat().map((f) => f.group ?? f.mesh), wires = Object.values(this.cables).map((c) => c.mesh); this.#look(0, 0); const key = (o) => { while (o && !o.userData.key) o = o.parent; return o?.userData.key ?? null; }, cast = (dx, dy, what) => { ray.setFromCamera(new THREE.Vector2((e.clientX + dx - r.left) / r.width * 2 - 1, 1 - (e.clientY + dy - r.top) / r.height * 2), this.camera); return ray.intersectObjects(what, true)[0]; };
    const at = cast(0, 0, list), near = at?.distance ?? 1e9; if (at && this.fades[key(at.object)]?.some((f) => f.mesh === at.object)) return key(at.object); for (const d of [5, 9]) for (let i = 0; i < 8; i++) { const w = cast(d * Math.cos(i * Math.PI / 4), d * Math.sin(i * Math.PI / 4), wires); if (w && w.distance < near + 6) return key(w.object); } return at ? key(at.object) : null;
  }

  // ---- time
  #tick(t) {
    if (!this.seen) { this.going = false; return; } const dt = this.last ? Math.min(60, t - this.last) : 16; if (this.last && !this.slow) { this.late = Math.max(0, (this.late || 0) + (t - this.last > 70 ? 1 : -0.5)); if (this.late > 9) { this.slow = true; this.#size(); } } this.last = t; let busy = false, shapes = false;
    if (this.T !== this.to) { const far = Math.abs(this.to - this.T), way = this.to - (this.played ?? this.T), one = way > 0 && way <= 1.001, speed = one ? (this.to <= 1 ? 1 / 2300 : (1 - waitAt(this.T)) / 4900 / (LONG[ORDER[clamp(Math.floor(this.T), 0, LAST - 1)]] ?? 1)) : Math.max(far, 0.7) / 700; this.T = far <= speed * dt ? this.to : this.T + Math.sign(this.to - this.T) * speed * dt; busy = shapes = true; }
    if (this.T !== this.posed || this.picked !== this.pickedThen) { this.#pose(); this.posed = this.T; this.pickedThen = this.picked; busy = shapes = true; this.onTime?.(this.T, this.step); }
    for (const [k, to] of [['round', this.toRound], ['tip', this.toTip]]) { const was = this[k]; this[k] = this.calm || Math.abs(to - was) < 0.02 ? to : was + (to - was) * (1 - Math.exp(-dt / 90)); if (this[k] !== was) busy = true; } let flows = false; for (const k of ['on', 'heat', 'brew']) { const to = this.want[k] ? 1 : 0, was = this.flow[k]; this.flow[k] = this.calm ? to : clamp(was + (to - was > 0 ? 1 : -1) * dt / 350, Math.min(was, to), Math.max(was, to)); if (this.flow[k] !== was) busy = true; if (this.flow[k] > 0 && !this.calm) flows = true; } if (flows || busy) this.#power(dt);
    if (busy || flows) { this.count = 0; this.moved = t; this.#frame(shapes); } else if (this.count < (this.slow ? 12 : STILL)) { if (!this.count) { this.#cast(true); this.#frame(true); } for (let k = 0; k < (this.slow ? 1 : this.small ? 2 : 3) && this.count < STILL; k++) this.#add(); this.#show(smooth(clamp(this.count / 14))); } else { this.going = false; this.box.dataset.still = '1'; return; } this.box.dataset.still = ''; requestAnimationFrame((n) => this.#tick(n));
  }
  /** where the power goes: light running along the wires it is in */
  #power(dt) {
    const f = this.flow, C = this.cables, run = (n, x, speed) => { const u = C[n].u; u.flow.value = x; u.time.value = (u.time.value + dt / 1000 * speed) % 1000; }; this.clock += dt; const pulse = 0.62 + 0.38 * Math.sin(this.clock / 90); run('jump1', f.on, 1.5); run('jump2', f.on, -1.5); run('power1', f.on, 1.5); run('power2', f.on, -1.5); run('dc2p', f.on, 1); run('dc2m', f.on, -1);
    const h = f.heat * f.on, b = f.brew * f.on; run('dc1p', h, 1); run('dc1m', h, -1); run('ssr1', h, 1.8); run('heat1', h, -1.8); run('ssr2', h, -1.8); run('heat2', h, 1.8); run('temp', h * 0.8, -0.7); run('valveM', b, -1.8); run('com', b, -1.8); run('nc', b, 1.8); run('gaugeW', f.on * 0.5, -0.5); run('lcd_plus', f.on, -1); run('lcd_minus', f.on, 1); run('live', b, 1.8); run('inL', b, -1.8); run('out', b * pulse, 1.8); run('link', b, -1.8); run('inN', b * 0.6, 1.8); run('neutral', b, -1.8);
    this.screen.userData.picture.material.opacity = smooth((f.on - 0.35) / 0.65); this.led[0].material.opacity = f.on; this.led[1].material.opacity = f.on * 0.55; this.lamps[0].material.opacity = h; this.lamps[1].material.opacity = h * 0.6; this.warm.material.opacity = h * (0.2 + 0.05 * Math.sin(this.clock / 420)); const s = b * 0.35; this.machine.pump.group.position.set(s * Math.sin(this.clock / 9), s * Math.sin(this.clock / 7), 0);
  }
  /** on a phone the board only throws its own shadows once everything is still */
  #cast(on) { if (!this.small || this.casts === on) return; this.casts = on; this.board.traverse((m) => { if (m.isMesh) m.castShadow = on; }); }
  #look(jx, jy) {
    const c = this.camera, v = this.view, wide = this.w / this.h, tan = Math.tan(c.fov * D / 2), far = Math.max(v.h / 2 / tan, v.w / 2 / (tan * wide)) + 40, a = (v.yaw + this.round) * D, p = clamp(v.pitch + this.tip, 4, 84) * D; c.aspect = wide; c.position.set(v.at.x + far * Math.sin(a) * Math.cos(p), v.at.y + far * Math.sin(p), v.at.z + far * Math.cos(a) * Math.cos(p)); c.lookAt(v.at); this.torch.position.copy(c.position); this.torch.target.position.copy(v.at); this.torch.target.updateMatrixWorld(); c.setViewOffset(this.W, this.H, jx, jy, this.W, this.H); c.updateMatrixWorld();
  }
  #frame(shadows) { if (shadows && this.count === 0 && this.T !== this.to) this.#cast(false); this.#look(0, 0); this.#shine(-1, 1); this.gl.shadowMap.needsUpdate = shadows || !this.lit; this.lit = true; this.gl.setRenderTarget(this.live); this.gl.clear(); this.gl.render(this.scene, this.camera); this.#show(0); this.#words(); const d = this.drew; this.drew = null; d?.(); }
  #add() { const i = this.count, g = this.gl; this.lit = false; this.#look(halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5); this.#shine((i * 25) % STILL, STILL); g.setRenderTarget(this.one); g.clear(); g.render(this.scene, this.camera); this.quad.material = this.adder; this.adder.blendAlpha = 1 / (i + 1); g.autoClear = false; g.setRenderTarget(this.sum); if (!i) g.clear(); g.render(this.flat, this.eye); g.autoClear = true; this.count++; }
  #show(x) { this.quad.material = this.shown; this.shown.uniforms.x.value = x; this.gl.setRenderTarget(null); this.gl.render(this.flat, this.eye); }
  /** a name fades in when its step has come to rest, a plug's as soon as the plug moves. One that is in both steps stays, as long as the camera does. */
  #words() {
    const T = this.T, k = clamp(Math.floor(T), 0, LAST - 1), going = T !== k, here = Math.round(T) - 1, near = 1 - clamp((Math.abs(T - Math.round(T)) - 0.02) / 0.12), still = waitAt(T) < 0.1, taken = []; for (const l of this.labels) {
      const was = l.on.includes(k - 1), will = l.on.includes(k); let on = T < 0.9 || (this.small && l.small === false) || (l.until && this.act - k > l.until) ? 0 : going && was && will && still ? 1 : going && l.plug && will ? clamp((this.act - k - (was ? 0 : l.late ?? 0)) / 0.06) : l.on.includes(here) ? near : 0; if (on < 0.01) { l.b.style.opacity = 0; continue; } const spot = (n, from = [0, -8, 0]) => l.v.set(...from).applyQuaternion(this.now[n].q).add(this.now[n].at).project(this.camera), other = l.beside ? spot(l.beside).x : -9; if (l.plug) spot(l.plug, l.from); else l.v.set(...l.at).project(this.camera); on *= clamp((1.1 - Math.max(Math.abs(l.v.x), Math.abs(l.v.y))) / 0.1); if (on < 0.01) { l.b.style.opacity = 0; continue; }        // what isn't in the picture has no name in it
      const w = l.b.offsetWidth, h = l.b.offsetHeight, x = clamp((l.v.x + 1) * this.w / 2 + (l.over ? -w / 2 : l.plug ? (l.left || l.v.x < other ? -w - 12 : 12) : -w / 2), 4, Math.max(4, this.w - w - 4)); let y = clamp((1 - l.v.y) * this.h / 2 - (l.plug ? h / 2 : l.under ? -10 : h + 6), 4, this.h - h - 4); for (const [a, b, c, d] of taken) if (x < c && x + w > a && y < d && y + h > b) y = b - h - 3 > 4 ? b - h - 3 : d + 3; taken.push([x, y, x + w, y + h]); l.b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; l.b.style.opacity = on; }
  }
}
export { THREE };
