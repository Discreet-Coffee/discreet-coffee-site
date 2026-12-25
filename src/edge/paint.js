// Draws a picture without a browser: shapes, lines and letters with soft edges, saved as a PNG. It runs on Cloudflare's servers when a chat app asks for the picture
// of a shared link (share.js). The free servers give it 10 ms of processor time, so every dot is one byte (a number in a list of up to 256 colours), flat areas are
// filled in one go, and only the dots a shape really covers are worked out.
import { BOLD, REGULAR } from './letters.js';
const LEVELS = 15, AREA = 400 * 800;                                       // how many steps a soft edge has; the biggest shape
const cover = new Float32Array(AREA), from = new Int16Array(1000), to = new Int16Array(1000);          // the sheet every shape is worked out on, and which part of each row it covers

export class Paper {
  constructor(w, h, colour) { this.w = w; this.h = h; this.colours = []; this.known = new Map(); this.mixes = new Map(); this.d = new Uint8Array(w * h).fill(this.#colour(rgb(colour))); }
  #colour(c) { const key = c[0] << 16 | c[1] << 8 | c[2]; let i = this.known.get(key); if (i !== undefined) return i; if (this.colours.length === 256) { let best = 1e9; this.colours.forEach((q, k) => { const e = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (e < best) { best = e; i = k; } }); } else { i = this.colours.length; this.colours.push(c); } this.known.set(key, i); return i; }
  /** what a colour gives over every other one, at each step of a soft edge: a table that fills itself */
  #mix(colour) { let t = this.mixes.get(colour); if (!t) this.mixes.set(colour, t = { c: rgb(colour), t: new Int16Array(256 * (LEVELS + 1)).fill(-1) }); return t; }
  #blend(m, under, level) { const u = this.colours[under], a = level / LEVELS; return (m.t[level << 8 | under] = this.#colour([0, 1, 2].map((i) => Math.round(u[i] + (m.c[i] - u[i]) * a)))); }

  /** closed outlines, each [x, y, x, y, …], filled. An outline that runs the other way cuts a hole */
  fill(outlines, colour) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const o of outlines) for (let i = 0; i < o.length; i += 2) { const x = o[i], y = o[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.w, Math.ceil(x1) + 1); y1 = Math.min(this.h, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0, row = w + 2; if (w <= 0 || h <= 0 || row * h > AREA) return;
    // how much of every dot is inside: each edge adds what lies to its right, and a sum along the row gives the answer
    const a = cover; for (let y = 0; y < h; y++) { from[y] = w; to[y] = 0; }
    for (const o of outlines) for (let n = o.length, e = 0; e < n; e += 2) {
      let ax = o[e] - x0, ay = o[e + 1] - y0, bx = o[(e + 2) % n] - x0, by = o[(e + 3) % n] - y0, way = 1; if (ay === by) continue; if (ay > by) { way = -1; let z = ax; ax = bx; bx = z; z = ay; ay = by; by = z; } const slope = (bx - ax) / (by - ay); let x = ax; if (ay < 0) { x -= ay * slope; ay = 0; }
      for (let y = Math.floor(ay), last = Math.min(h, Math.ceil(by)); y < last; y++) {
        const part = Math.min(y + 1, by) - Math.max(y, ay), next = x + slope * part, d = part * way, l = Math.min(Math.max(x < next ? x : next, 0), w), r = Math.min(Math.max(x < next ? next : x, 0), w), i = Math.floor(l), j = Math.ceil(r), at = y * row; x = next; if (i < from[y]) from[y] = i; if (j >= to[y]) to[y] = j + 1;
        if (j <= i + 1) { const m = (l + r) / 2 - i; a[at + i] += d * (1 - m); a[at + i + 1] += d * m; continue; }
        const s = 1 / (r - l), f = l - i, first = 0.5 * s * (1 - f) * (1 - f), g = r - j + 1, end = 0.5 * s * g * g; a[at + i] += d * first;
        if (j === i + 2) a[at + i + 1] += d * (1 - first - end); else { const two = s * (1.5 - f); a[at + i + 1] += d * (two - first); for (let k = i + 2; k < j - 1; k++) a[at + k] += d * s; a[at + j - 1] += d * (1 - two - (j - i - 3) * s - end); }
        a[at + j] += d * end;
      }
    }
    const m = this.#mix(colour), t = m.t, D = this.d, full = this.#colour(m.c); for (let y = 0; y < h; y++) { let sum = 0; const at = y * row, i = (y + y0) * this.w + x0; for (let x = from[y], end = to[y]; x <= end; x++) { sum += a[at + x]; a[at + x] = 0; if (x >= w) continue; const c = ((sum < 0 ? -sum : sum) * LEVELS + 0.5) | 0; if (!c) continue; if (c >= LEVELS) { D[i + x] = full; continue; } const u = D[i + x], v = t[c << 8 | u]; D[i + x] = v < 0 ? this.#blend(m, u, c) : v; } }
  }
  /** a line through points [[x, y], …], with round ends and corners */
  line(points, width, colour) {
    const r = width / 2; for (let i = 0; i < points.length; i++) { const [c, d] = points[i]; if (width > 1.6 && (i === 0 || i === points.length - 1 || width > 4)) this.dot(c, d, r, colour); if (!i) continue; const [a, b] = points[i - 1], l = Math.hypot(c - a, d - b); if (l < 0.01) continue; const x = -(d - b) / l * r, y = (c - a) / l * r; this.fill([[a + x, b + y, a - x, b - y, c - x, d - y, c + x, d + y]], colour); }
  }
  dashes(x0, y0, x1, y1, width, colour, on = 5, off = 7) { const l = Math.hypot(x1 - x0, y1 - y0), x = (x1 - x0) / l, y = (y1 - y0) / l; for (let t = 0; t < l; t += on + off) this.line([[x0 + x * t, y0 + y * t], [x0 + x * Math.min(l, t + on), y0 + y * Math.min(l, t + on)]], width, colour); }
  /** whole dots, no soft edges */
  flat(x, y, w, h, colour) { const c = this.#colour(rgb(colour)); x = Math.round(x); w = Math.round(w); for (let i = Math.round(y), e = Math.round(y + h); i < e; i++) this.d.fill(c, i * this.w + x, i * this.w + x + w); }
  /** a card with round corners */
  card(x, y, w, h, r, colour) { this.flat(x, y + r, w, h - 2 * r, colour); this.flat(x + r, y, w - 2 * r, r, colour); this.flat(x + r, y + h - r, w - 2 * r, r, colour); for (const [cx, cy, a] of [[x + r, y + r, 2], [x + w - r, y + r, 3], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1]]) { const o = [cx, cy]; for (let i = 0; i <= 8; i++) o.push(cx + Math.cos((a + i / 8) * Math.PI / 2) * r, cy + Math.sin((a + i / 8) * Math.PI / 2) * r); this.fill([o], colour); } }
  dot(x, y, r, colour) { const n = Math.max(8, Math.min(36, Math.ceil(r * 2.2))), o = []; for (let i = 0; i < n; i++) o.push(x + Math.cos(i / n * 2 * Math.PI) * r, y + Math.sin(i / n * 2 * Math.PI) * r); this.fill([o], colour); }

  /** letters, with their feet on y. to: 'left', 'middle' or 'right' of x. Letters it hasn't got are left out */
  say(x, y, text, size, colour, { bold = false, to = 'left' } = {}) {
    const f = bold ? BOLD : REGULAR, k = size / f.em, n = size > 30 ? 4 : 2; if (to !== 'left') x -= wide(text, size, bold) * (to === 'middle' ? 0.5 : 1);
    for (const ch of text) { const g = f.letters[ch]; if (!g) continue; if (g[1].length) this.fill(g[1].map((o) => curve(o, x, y, k, n)), colour); x += g[0] * k; } return x;
  }
  /** the finished picture */
  async png() {
    const { w, h, d } = this, raw = new Uint8Array((w + 1) * h); for (let y = 0; y < h; y++) raw.set(d.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
    const packed = new Uint8Array(await new Response(new Response(raw).body.pipeThrough(new CompressionStream('deflate'))).arrayBuffer()), head = new Uint8Array(13), v = new DataView(head.buffer); v.setUint32(0, w); v.setUint32(4, h); head[8] = 8; head[9] = 3;
    const chunk = (name, body) => { const c = new Uint8Array(12 + body.length), z = new DataView(c.buffer); z.setUint32(0, body.length); for (let i = 0; i < 4; i++) c[4 + i] = name.charCodeAt(i); c.set(body, 8); z.setUint32(8 + body.length, crc(c.subarray(4, 8 + body.length))); return c; };
    const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', new Uint8Array(this.colours.flat())), chunk('IDAT', packed), chunk('IEND', new Uint8Array(0))], out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
  }
}
/** how wide some letters are */
export function wide(text, size, bold = false) { const f = bold ? BOLD : REGULAR; let n = 0; for (const ch of text) n += f.letters[ch]?.[0] ?? 0; return n * size / f.em; }
/** the text cut to fit, with two full stops to show it */
export function fit(text, size, bold, room) { if (wide(text, size, bold) <= room) return text; while (text && wide(text + '..', size, bold) > room) text = text.slice(0, -1); return text.trimEnd() + '..'; }

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// a letter's outline (x, y, 1 for a corner or 0 for the point that bends the line between two corners), as straight pieces, n to a bend
function curve(o, x, y, k, n) { const all = []; for (let i = 0, e = o.length; i < e; i += 3) { const a = x + o[i] * k, b = y - o[i + 1] * k; if (o[i + 2]) { all.push(a, b); continue; } const c = x + o[i - 3] * k, d = y - o[i - 2] * k, f = (i + 3) % e, p = x + o[f] * k, q = y - o[f + 1] * k; for (let j = 1; j < n; j++) { const t = j / n, u = 1 - t; all.push(u * u * c + 2 * u * t * a + t * t * p, u * u * d + 2 * u * t * b + t * t * q); } } return all; }
const TABLE = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
