// The touchscreen: its real program (public/sim), drawn on a canvas of 1024 x 600 and touched like the real one.
import sim from '../../data/sim.json';
let program = null; export const fetchScreen = () => (program ??= import(/* @vite-ignore */ sim.screen));

export class Screen {
  /** ask(method, path, body) reaches the machine, or answers { code: 0 } while it is off */
  static async on(canvas, ask, { ownWifi = () => 0, memory = {} } = {}) { const s = new Screen(); Object.assign(s, { canvas, ask, ownWifi, memory: { wifiSsid: 'Home', wifiPass: 'homepass1', ...memory }, pen: canvas.getContext('2d', { alpha: false }) }); await s.#start(); return s; }
  async #start() {
    const { default: make } = await fetchScreen(), dir = sim.screen.slice(0, sim.screen.lastIndexOf('/') + 1); this.off = false;
    const m = await make({ locateFile: (f) => dir + f, print: () => {}, ask: (...a) => this.ask(...a), ownWifi: () => this.ownWifi(), keep: (k, v) => { this.memory[k] = v; }, restart: () => { this.off = true; } });
    for (const [k, v] of Object.entries(this.memory)) m.ccall('scr_preference', null, ['string', 'string'], [k, String(v)]); m._scr_boot(); this.m = m; this.picture = null;
  }
  /** Lets time pass and draws what changed. True if it did */
  run(ms) {
    if (!this.m) return false; if (this.off) { this.m = null; this.pen.fillStyle = '#000'; this.pen.fillRect(0, 0, 1024, 600); setTimeout(() => this.#start(), 900); return true; }      // dark mode restarts it, as on the real one
    this.m._scr_run(Math.max(5, Math.round(ms))); if (!this.m._scr_changed()) return false; const mem = this.m.HEAPU8.buffer; if (!this.picture || this.picture.data.buffer !== mem) this.picture = new ImageData(new Uint8ClampedArray(mem, this.m._scr_picture(), 1024 * 600 * 4), 1024, 600);
    this.pen.putImageData(this.picture, 0, 0); return true;
  }
  touch(x, y, down) { this.m?._scr_touch(Math.round(x), Math.round(y), down ? 1 : 0); }
  /** Mouse, finger or pen on the canvas, wherever and however big it is */
  listen() {
    const c = this.canvas, at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, (e.clientY - r.top) / r.height * 600]; }; let down = false;
    c.addEventListener('pointerdown', (e) => { down = true; c.setPointerCapture(e.pointerId); this.touch(...at(e), true); }); c.addEventListener('pointermove', (e) => { if (down) this.touch(...at(e), true); });
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, (e) => { if (down) this.touch(...at(e), false); down = false; });
  }
}
