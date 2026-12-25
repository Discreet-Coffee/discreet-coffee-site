// "Today's bag": a pretend bag of coffee for every day, the same for everybody. Its number is how many days after Christmas Eve 2026 it is; everything else
// about it (its name, its picture, how it pours, how finely it wants grinding) follows from that number.
export const FIRST = Date.UTC(2026, 11, 25), GOAL = 30, NEAR = 2, SPOT = 0.5, SHOTS = 5, GRAMS = 36;
export const dayOf = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - FIRST) / 864e5) + 1;        // by the clock of whoever is playing
export const dateOf = (n) => new Date(FIRST + (n - 1) * 864e5);
const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const A = 'Quiet Early Patient Crooked Second Rainy Borrowed Long Lucky Sunday Paper Wandering Small Golden Sleepy Honest Northern Velvet Stray Slow Bright Old Restless Winter Copper Gentle Blue Odd Midnight Plain'.split(' '), B = 'Harbour Kettle Fox Spoon Umbrella Staircase Bicycle Lighthouse Garden Radio Window Postman Bridge Engine Orchard Jumper Tram Pocket Chimney Compass Parade Heron Ladder Matchbox Meadow Piano Ferry Button Lantern Bakery'.split(' ');
// how it pours: the model's own numbers (simulator/machine/machine_web.cpp: soak, erode), and the grinder setting that gives 30 seconds with a coffee as open as Skorch's
const KINDS = [['soak=27&erode=0', 12.3, 'It pours steadily, all the way.'], ['soak=36&erode=0', 12.75, 'It drinks a lot before the first drop.'], ['soak=18&erode=0', 12.15, 'It drips early.'], ['soak=27&erode=0.12', 10.4, 'It gives way as the shot goes on, and speeds up.'], ['soak=27&erode=-0.06', 13.8, 'It tightens up as the shot goes on, and slows down.']];
const PAINT = [['#1f4e79', '#f2c14e', '#f7f3e8'], ['#8c2f39', '#f6bd60', '#fdf0d5'], ['#2a6f4e', '#f4e285', '#f7f9f4'], ['#3d405b', '#e07a5f', '#f4f1de'], ['#5f0f40', '#fb8b24', '#fff1e0'], ['#0f4c5c', '#e36414', '#fdf3e7'], ['#5d6b4f', '#e0a96d', '#fbeedd'], ['#264653', '#e9c46a', '#fefae0'], ['#7f5539', '#ddb892', '#f6ede2'], ['#335c67', '#e09f3e', '#fff6d6'], ['#47375a', '#f2a2a2', '#fbeaeb'], ['#1d3557', '#e63946', '#f1faee']];
export function bagOf(day) {
  const r = dice(day * 7919 + 17), kind = KINDS[Math.floor(r() * KINDS.length)], wants = 5 + r() * 20, i = (day * 577) % 900, paint = PAINT[Math.floor(r() * PAINT.length)];
  return { day, name: `${A[i % 30]} ${B[Math.floor(i / 30)]}`, world: kind[0], says: kind[2], ease: 1.085 ** (kind[1] - wants), wants, paint, pattern: Math.floor(r() * 6), seed: Math.floor(r() * 1e9) };
}
/** the bag itself, drawn */
export function drawBag(b) {
  const [deep, warm, pale] = b.paint, r = dice(b.seed), x0 = 24, x1 = 216, y0 = 62, y1 = 330; let art = ''; const R = (a, z) => a + r() * (z - a);
  if (b.pattern === 0) { const sx = R(80, 160); art = `<circle cx="${sx}" cy="150" r="${R(26, 40)}" fill="${warm}"/>`; for (let i = 0; i < 4; i++) { const y = 176 + i * 30, a = R(-14, 14), c = R(-14, 14); art += `<path d="M${x0} ${y + a}C${x0 + 60} ${y - 22 - a} ${x1 - 70} ${y + 22 + c} ${x1} ${y + c}V${y1}H${x0}Z" fill="${i % 2 ? deep : pale}" opacity="${0.25 + i * 0.2}"/>`; } }
  if (b.pattern === 1) { const w = R(9, 16), t = R(-28, 28); for (let x = -80; x < 330; x += w * 2) art += `<path d="M${x} 40L${x + t * 3} 350" stroke="${warm}" stroke-width="${w}"/>`; }
  if (b.pattern === 2) { const s = R(24, 34); for (let y = 84, j = 0; y < 340; y += s, j++) for (let x = 24 + (j % 2) * s / 2; x < 230; x += s) art += `<circle cx="${x}" cy="${y}" r="${(s * R(0.16, 0.4)).toFixed(1)}" fill="${r() > 0.75 ? pale : warm}"/>`; }
  if (b.pattern === 3) { const h = R(9, 15), k = R(15, 26); for (let y = 74, j = 0; y < 350; y += k, j++) { let d = `M${x0 - 10} ${y}`; for (let x = x0 - 10; x < x1 + 20; x += 32) d += `q8 ${-h} 16 0t16 0`; art += `<path d="${d}" fill="none" stroke="${j % 3 ? warm : pale}" stroke-width="5"/>`; } }
  if (b.pattern === 4) { const s = R(32, 46); for (let y = 62; y < 340; y += s) for (let x = 24; x < 220; x += s) { const f = r() > 0.5; art += `<path d="M${x} ${y}${f ? `h${s}v${s}` : `v${s}h${s}`}z" fill="${r() > 0.7 ? pale : warm}" opacity="${R(0.55, 1).toFixed(2)}"/>`; } }
  if (b.pattern === 5) { for (let i = 0; i < 17; i++) { const x = R(30, 210), y = R(76, 324), l = R(20, 38), a = R(0, 360); art += `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 ${-l / 2}C${l * 0.42} ${-l / 4} ${l * 0.42} ${l / 4} 0 ${l / 2}C${-l * 0.42} ${l / 4} ${-l * 0.42} ${-l / 4} 0 ${-l / 2}Z" fill="${r() > 0.75 ? pale : warm}"/>`; } }
  const [one, two] = b.name.split(' '), size = Math.min(27, 210 / Math.max(one.length, two.length) + 1), clip = 'bag' + b.day;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 352" role="img" aria-label="A coffee bag called ${b.name}" font-family="'Segoe UI', system-ui, sans-serif"><defs><clipPath id="${clip}"><path d="M24 62H216L222 316Q222 334 204 334H36Q18 334 18 316Z"/></clipPath></defs><ellipse cx="120" cy="338" rx="100" ry="9" fill="#14202c" opacity=".16"/>
<g clip-path="url(#${clip})"><rect width="240" height="352" fill="${deep}"/>${art}<path d="M18 40H52L40 340H10Z" fill="#fff" opacity=".1"/><path d="M196 40H230V340H206Z" fill="#000" opacity=".12"/></g><path d="M28 20H212L217 64H23Z" fill="${deep}"/><path d="M28 20H212L217 64H23Z" fill="#000" opacity=".16"/><rect x="16" y="34" width="208" height="9" rx="4.5" fill="${pale}"/>
<rect x="48" y="146" width="144" height="112" rx="5" fill="${pale}"/><text x="120" y="172" text-anchor="middle" font-size="12.5" font-weight="600" fill="${deep}">No. ${b.day}</text><text x="120" y="203" text-anchor="middle" font-size="${size.toFixed(1)}" font-weight="800" fill="${deep}">${one}</text><text x="120" y="${(203 + size * 1.06).toFixed(1)}" text-anchor="middle" font-size="${size.toFixed(1)}" font-weight="800" fill="${deep}">${two}</text></svg>`;
}
/** what a shot was: spot on, in time, close, fast or slow */
export const mark = (s) => { const off = Math.abs(s - GOAL); return off <= SPOT ? 'spot' : off <= NEAR ? 'hit' : off <= 5 ? 'near' : s < GOAL ? 'fast' : 'slow'; };
export const SQUARE = { spot: '🎯', hit: '🟩', near: '🟨', fast: '🟧', slow: '🟦' };
export const won = (shots) => shots.some((x) => ['spot', 'hit'].includes(mark(x.s)));
