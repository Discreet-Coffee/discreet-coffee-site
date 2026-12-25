// The pretend machine: Discreet's real firmware (public/sim, built by simulator/build.sh), its SD card, the time that passes, and a record of
// every shot. It knows nothing about the page. What the firmware is asked goes through ask(), as over Wi-Fi.
import sim from '../../data/sim.json';

export const FIRMWARE = sim.firmware, TOUCHSCREEN = sim.touchscreen;
// a machine that is set up: the relay and a load cell fitted, on the home Wi-Fi, on Classic. Everything else is what a new one starts with
const SETTINGS = { wifiSsid: 'Home', wifiPassword: 'homepass1', pidKp: 75, pidKi: 3, pidKd: 40, brewTempC: 90, tempOffsetC: 8, steamTempC: 135, targetWeightG: 36, weightOffsetG: 2, pidOnly: false, loadCellFactor: -642.9802, valveRelay: true, profile: 'Classic' };
const [TIME, SWITCH, POWER, BAR, GRAMS, BOILER, HEATER, RELAY, TANK, BUZZER, ERROR, OWN_WIFI] = Array.from({ length: 12 }, (_, i) => i);
const text = new TextEncoder(); let program = null;
export const fetchMachine = () => (program ??= import(/* @vite-ignore */ sim.machine));        // (the file itself, before it is needed)

export class Machine {
  /** Switches one on. card: the files on its SD card, by name (else a machine that is set up and ready); boiler in °C; tank in grams; world: what the person did, "grind=0.19&basket=coffee" */
  static async on({ settings = {}, card = null, profiles = {}, boiler = 86, tank = 2100, world = '', settle = 0 } = {}) {
    const { default: make } = await fetchMachine(), self = new Machine(); const dir = sim.machine.slice(0, sim.machine.lastIndexOf('/') + 1);
    self.m = await make({ locateFile: (f) => dir + f, print: () => {}, printErr: () => {} });
    const fs = self.m.FS; fs.mkdir('/card'); fs.mkdir('/card/profiles');
    const files = card ?? { 'config.json': JSON.stringify({ ...SETTINGS, ...settings }), ...Object.fromEntries(Object.entries({ ...sim.profiles, ...profiles }).map(([f, p]) => ['profiles/' + f, JSON.stringify(p)])) };
    for (const [f, t] of Object.entries(files)) fs.writeFile('/card/' + f, t);
    if (world) self.set(world); self.m._vm_boot(boiler, tank, 1000); self.shot = null; self.shots = []; self.hear = () => {}; self.wasSounding = 0; if (settle) self.run(settle); return self;
  }
  ask(method, path, body = '') { const b = typeof body === 'string' ? body : JSON.stringify(body), code = this.m.ccall('vm_request', 'number', ['string', 'string', 'string', 'number'], [method, path, b, text.encode(b).length]); return { code, text: this.m.UTF8ToString(this.m._vm_reply(), this.m._vm_reply_size()), type: this.m.ccall('vm_reply_type', 'string', [], []) }; }
  get(path) { const a = this.ask('GET', path); return a.code === 200 ? JSON.parse(a.text) : null; }
  post(path, body) { return this.ask('POST', path, JSON.stringify(body)); }
  status() { return this.get('/api/status'); }
  /** The person in front of it: switch, basket, grind, cup, tank, thermo, sensor, knock, scale... */
  set(what) { this.m.ccall('vm_set', null, ['string'], [what]); }
  get time() { return this.m._vm_get(TIME); } get brewing() { return !!this.m._vm_get(SWITCH); } get power() { return this.m._vm_get(POWER); } get bar() { return this.m._vm_get(BAR); } get grams() { return this.m._vm_get(GRAMS); }
  get boiler() { return this.m._vm_get(BOILER); } get heating() { return !!this.m._vm_get(HEATER); } get venting() { return !!this.m._vm_get(RELAY); } get tank() { return this.m._vm_get(TANK); } get error() { return this.m._vm_get(ERROR); } get ownWifi() { return this.m._vm_get(OWN_WIFI); }
  beeps(since) { return this.m.ccall('vm_beeps', 'string', ['number'], [since]); }
  /** Lets time pass, a fiftieth of a second at a time, listening to the buzzer and writing the shot down */
  run(ms) {
    for (let left = Math.round(ms); left > 0; left -= 20) { this.m._vm_run(Math.min(20, left)); const on = this.m._vm_get(BUZZER); if (on !== this.wasSounding) { this.wasSounding = on; this.hear(!!on); } this.#note(); }
  }
  // a shot: from the pump's first push to the moment it stops for good; its points ten times a second, [seconds, bar, grams in the cup, °C, pump power]
  #note() {
    const on = this.brewing, power = this.power, t = this.time;
    if (on && !this.shot && power > 0) this.shot = { from: t, cup: this.grams, points: [], done: false, seconds: 0, next: t };
    const s = this.shot; if (!s) return;
    if (!s.done) { s.seconds = (t - s.from) / 1000; if (!on || this.venting || (!power && s.was && this.#over())) { s.done = true; s.end = t; s.stopped = on ? 'machine' : 'person'; } s.was = power; }
    if (t >= s.next && !(s.done && t > s.end + 3000)) { s.next += 100; s.points.push([(t - s.from) / 1000, this.bar, this.grams - s.cup, this.boiler, power]); }
    if (s.done && t > s.end + 2500 && !s.kept) { s.kept = true; s.grams = this.grams - s.cup; s.top = Math.max(0, ...s.points.map((p) => p[1])); const hard = s.points.filter((p) => p[0] < s.seconds && p[1] > 6); s.bar = hard.length ? hard.reduce((a, p) => a + p[1], 0) / hard.length : s.top; this.shots.push(s); this.onShot?.(s); }
    if (!on && s.kept) this.shot = null;
  }
  #over() { return ['weightReached', 'aborted'].includes(this.status()?.shotState); }        // the pump has stopped: for good, or for a bloom? (with the relay fitted, it lets the pressure go at once)
  /** The plug out and in again: the card, the water and the heat stay */
  async again(more = {}) { const next = await Machine.on({ card: this.card(), boiler: this.boiler, tank: this.tank, ...more }); next.shots = this.shots; next.onShot = this.onShot; next.hear = this.hear; return next; }
  card() { const fs = this.m.FS, files = {}, read = (dir) => { for (const n of fs.readdir('/card' + dir)) { if (n[0] === '.') continue; const p = dir + '/' + n; if (fs.isDir(fs.stat('/card' + p).mode)) read(p); else files[p.slice(1)] = fs.readFile('/card' + p, { encoding: 'utf8' }); } }; read(''); return files; }
}
/** The grinder's 1 (finest) to 30 (coarsest), as how easily the coffee lets water through: grams a second for each bar. 14 is about Skorch's logged shots. */
export const grindOf = (n) => 0.19 * Math.pow(1.085, n - 14);
