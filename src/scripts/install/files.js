// The published firmware files (public/firmware, brought there by scripts/get-firmware.mjs): fetched, and compared with their fingerprints before anything is written.
import list from '../../data/firmware.json';
export const firmware = list;
export class Stopped extends Error { constructor(why, more = {}) { super(why); this.why = why; this.more = more; } }        // something a person can put right: `why` picks the words
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export async function fetchFile({ file, size, sha256 }, progress = () => {}) {
  let r; try { r = await fetch(file); } catch { throw new Stopped('offline'); } if (!r.ok) throw new Stopped('offline'); const out = new Uint8Array(size), from = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await from.read().catch(() => { throw new Stopped('offline'); }); if (done) break; if (n + value.length > size) throw new Stopped('damaged'); out.set(value, n); n += value.length; progress(n / size); }
  if (n !== size || hex(await crypto.subtle.digest('SHA-256', out)) !== sha256) throw new Stopped('damaged'); return out;
}
/** MD5, which is what the ESP32 itself can work out about its own memory */
const K = Uint32Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32)), TURN = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
export function md5(bytes) {
  const n = bytes.length, size = (((n + 8) >> 6) + 1) * 64, all = new Uint8Array(size); all.set(bytes); all[n] = 0x80; const v = new DataView(all.buffer); v.setUint32(size - 8, (n * 8) >>> 0, true); v.setUint32(size - 4, Math.floor(n / 2 ** 29), true); let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476; const w = new Uint32Array(16);
  for (let p = 0; p < size; p += 64) { for (let i = 0; i < 16; i++) w[i] = v.getUint32(p + i * 4, true); let a = a0, b = b0, c = c0, d = d0; for (let i = 0; i < 64; i++) { const k = i >> 4, f = k === 0 ? (b & c) | (~b & d) : k === 1 ? (d & b) | (~d & c) : k === 2 ? b ^ c ^ d : c ^ (b | ~d), g = k === 0 ? i : k === 1 ? (5 * i + 1) & 15 : k === 2 ? (3 * i + 5) & 15 : (7 * i) & 15, x = (a + f + K[i] + w[g]) >>> 0, s = TURN[k * 4 + (i & 3)]; a = d; d = c; c = b; b = (b + ((x << s) | (x >>> (32 - s)))) >>> 0; } a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0; }
  const o = new DataView(new ArrayBuffer(16)); [a0, b0, c0, d0].forEach((x, i) => o.setUint32(i * 4, x, true)); return hex(o.buffer);
}
/** The files in a zip: [{ name, data }] */
export async function unzip(zip) {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.length), out = []; let e = zip.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Stopped('damaged'); let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) { const how = v.getUint16(p + 10, true), packed = v.getUint32(p + 20, true), size = v.getUint32(p + 24, true), long = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = new TextDecoder().decode(zip.subarray(p + 46, p + 46 + long)), from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = zip.slice(from, from + packed); p += 46 + long + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); if (name.endsWith('/')) continue; const data = how === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); if (data.length !== size) throw new Stopped('damaged'); out.push({ name, data }); } return out;
}
