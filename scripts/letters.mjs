// Takes the outlines of the letters out of a font and writes them to src/edge/letters.js, for the pictures that are drawn when somebody shares a link
// (src/edge/paint.js). Only needed again for other letters: node scripts/letters.mjs OpenSans-Bold.ttf OpenSans-Regular.ttf OFL.txt
// Open Sans, from https://github.com/googlefonts/opensans, SIL Open Font License 1.1.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [bold, regular, licence] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)), WANT = [...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), '°', '·', '’', '–'];
function font(file) {
  const b = fs.readFileSync(file), tables = {}; for (let i = 0; i < b.readUInt16BE(4); i++) { const o = 12 + i * 16; tables[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8); }
  const em = b.readUInt16BE(tables.head + 18), long = b.readInt16BE(tables.head + 50), wide = b.readUInt16BE(tables.hhea + 34); const at = (g) => (long ? b.readUInt32BE(tables.loca + g * 4) : b.readUInt16BE(tables.loca + g * 2) * 2), width = (g) => b.readUInt16BE(tables.hmtx + Math.min(g, wide - 1) * 4);
  // which outline belongs to a letter: the table for Windows, format 4
  let map = 0; for (let i = 0; i < b.readUInt16BE(tables.cmap + 2); i++) { const o = tables.cmap + 4 + i * 8, s = tables.cmap + b.readUInt32BE(o + 4); if (b.readUInt16BE(o) === 3 && b.readUInt16BE(s) === 4) map = s; } const n = b.readUInt16BE(map + 6) / 2;
  const glyph = (c) => { for (let i = 0; i < n; i++) { const end = b.readUInt16BE(map + 14 + i * 2), start = b.readUInt16BE(map + 16 + n * 2 + i * 2); if (c > end) continue; if (c < start) return 0; const delta = b.readUInt16BE(map + 16 + n * 4 + i * 2), ro = map + 16 + n * 6 + i * 2, r = b.readUInt16BE(ro); if (!r) return (c + delta) & 0xffff; const g = b.readUInt16BE(ro + r + (c - start) * 2); return g ? (g + delta) & 0xffff : 0; } return 0; };
  function outline(g) {
    const from = at(g), to = at(g + 1); if (from === to) return []; let o = tables.glyf + from; const parts = b.readInt16BE(o); o += 10;
    if (parts < 0) { const all = []; for (;;) { const f = b.readUInt16BE(o), child = b.readUInt16BE(o + 2); o += 4; let dx, dy; if (f & 1) { dx = b.readInt16BE(o); dy = b.readInt16BE(o + 2); o += 4; } else { dx = b.readInt8(o); dy = b.readInt8(o + 1); o += 2; } if (f & 0xc8) throw new Error('a stretched part, in letter ' + g); for (const c of outline(child)) all.push(c.map(([x, y, on]) => [x + dx, y + dy, on])); if (!(f & 32)) return all; } }
    const ends = Array.from({ length: parts }, (_, i) => b.readUInt16BE(o + i * 2)); o += parts * 2; o += 2 + b.readUInt16BE(o); const count = ends.at(-1) + 1, flags = []; while (flags.length < count) { const f = b[o++]; flags.push(f); if (f & 8) for (let k = b[o++]; k; k--) flags.push(f); }
    const read = (short, same) => { let v = 0; return flags.map((f) => { if (f & short) { const d = b[o++]; v += f & same ? d : -d; } else if (!(f & same)) { v += b.readInt16BE(o); o += 2; } return v; }); }, X = read(2, 16), Y = read(4, 32); let k = 0; return ends.map((e) => { const c = []; for (; k <= e; k++) c.push([X[k], Y[k], flags[k] & 1]); return c; });
  }
  // every outline as x, y, corner (1) or bend (0), x, y, …; it starts at a corner, and two bends in a row have a corner half way
  const out = {}; for (const ch of WANT) { const g = glyph(ch.codePointAt(0)); if (!g) throw new Error('no letter ' + ch); out[ch] = [width(g), outline(g).map((c) => { const s = c.findIndex((p) => p[2]), l = [...c.slice(s), ...c.slice(0, s)], all = []; l.forEach((p, i) => { all.push(p); const q = l[(i + 1) % l.length]; if (!p[2] && !q[2]) all.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 1]); }); return all.flatMap(([x, y, on]) => [Math.round(x), Math.round(y), on ? 1 : 0]); })]; }
  return { em, letters: out };
}
const text = `// Made by scripts/letters.mjs: the outlines of some letters of Open Sans (Bold and Regular).\n/*\n${fs.readFileSync(licence, 'utf8').replace(/\r/g, '').trim()}\n*/\nexport const BOLD = ${JSON.stringify(font(bold))};\nexport const REGULAR = ${JSON.stringify(font(regular))};\n`; fs.writeFileSync(path.join(here, '../src/edge/letters.js'), text); console.log('src/edge/letters.js', text.length, 'letters');
