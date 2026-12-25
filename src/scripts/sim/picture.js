// The drawing of the machine (MachinePicture.astro) with what happens in it: the glass filling, the coffee pouring, the brew light, and its little screen.
import art from '../../data/sim-art.json';
const $ = (s, p) => p.querySelector(s), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion: reduce)');
/** The transform that lays a flat w x h picture on four corners [[x, y] x 4: top left, top right, bottom right, bottom left] */
function layOn(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => v.toFixed(9)).join()})`;
}
export class Picture {
  constructor(root) { this.box = $('.sim-machine', root); this.mini = $('.sim-mini', root); this.pen = this.mini?.getContext('2d'); this.cups = [...root.querySelectorAll('.sim-cup i')]; this.stream = $('.sim-stream', root); this.lampOn = $('.sim-lamp', root); const lay = () => { const k = this.box.clientWidth / art.w; if (this.mini && k) this.mini.style.transform = layOn(512, 300, art.screen.map(([x, y]) => [x * k, y * k])); }; new ResizeObserver(lay).observe(this.box); lay(); }
  lamp(on) { this.lampOn.style.opacity = on ? 1 : 0; }
  /** grams in the glass; ms gone by for it since the last time; time: any clock, for the wobble of the stream */
  pour(grams, ms, time) {
    const g = Math.max(0, grams), L = art.levels; let i = 0; while (i < L.length - 2 && g >= L[i + 1]) i++; const x = clamp((g - L[i]) / (L[i + 1] - L[i])), at = (n) => `${(n % 6) * 20}% ${Math.floor(n / 6) * 25}%`; const [a, b] = this.cups; if (this.cupAt !== i) { this.cupAt = i; a.style.backgroundPosition = at(i); b.style.backgroundPosition = at(i + 1); } b.style.opacity = x.toFixed(2);
    const flow = (g - (this.was ?? g)) / Math.max(0.001, ms / 1000); this.was = g; this.flow = (this.flow ?? 0) + (clamp(flow, 0, 9) - (this.flow ?? 0)) * clamp(ms / 160); const s = this.stream, on = this.flow > 0.06; s.style.opacity = on ? 1 : 0; if (!on) return;
    const top = art.spout[0][1], end = 1303 - 85 * (1 - Math.exp(-g / 28)), cx = art.spout[0][0], w = 3 + 3.4 * Math.sqrt(this.flow), c = 13 + 5 * Math.sqrt(this.flow), wob = calm.matches ? 0 : Math.sin(time / 90) * 1.1, waist = top + 52;
    s.innerHTML = `<path d="M${cx - c} ${top - 6}C${cx - c * 0.7} ${top + 22} ${cx - w / 2} ${waist - 14} ${cx - w / 2 + wob * 0.4} ${waist}L${cx - w / 2 + wob} ${end}L${cx + w / 2 + wob} ${end}L${cx + w / 2 + wob * 0.4} ${waist}C${cx + w / 2} ${waist - 14} ${cx + c * 0.7} ${top + 22} ${cx + c} ${top - 6}Z" fill="url(#pour)"/><ellipse cx="${cx + wob}" cy="${end}" rx="${w * 1.7}" ry="${w * 0.5}" fill="#d9a45a" opacity=".8"/>`; const old = clamp(g / 40); this.tint ??= [...document.querySelectorAll('#pour stop')]; this.tint[0].style.stopColor = `rgb(${62 + 90 * old},${28 + 66 * old},${10 + 24 * old})`; this.tint[1].style.stopColor = `rgb(${104 + 96 * old},${54 + 90 * old},${20 + 52 * old})`;
  }
  /** three readings on the little screen: [[value, unit], ...] */
  readings(list) { const p = this.pen, now = Math.floor(performance.now() / 160); if (!p || now === this.readAt) return; this.readAt = now; p.fillStyle = '#eef0f6'; p.fillRect(0, 0, 512, 300); list.forEach(([v, u], i) => { const x = 90 + i * 166; p.fillStyle = '#fff'; p.beginPath(); p.roundRect(x - 76, 70, 152, 160, 18); p.fill(); p.fillStyle = '#1d2329'; p.textAlign = 'center'; p.font = '700 54px "Segoe UI", system-ui, sans-serif'; p.fillText(v, x, 158); p.fillStyle = '#5d6670'; p.font = '600 28px "Segoe UI", system-ui, sans-serif'; p.fillText(u, x, 200); }); }
}
