// A shot as a picture: pressure above, the weight in the glass below, on the same seconds. chart(shot) is the drawing; card(shot, verdict) a picture to share.
const BLUE = '#1a78c2', GREEN = '#34853a', DIM = '#5d6670', INK = '#1d2329', RULE = '#dde1e6';
export function chart(s, { w = 640, aim = 36 } = {}) {
  const pts = s.points, last = pts.at(-1)?.[0] ?? 1, T = Math.max(36, Math.ceil((last + 1) / 10) * 10), L = 46, R = w - 62, X = (t) => L + t / T * (R - L), top = [30, 168], low = [214, 352], grams = Math.max(40, Math.ceil((s.grams + 3) / 10) * 10), P = (b) => top[1] - b / 12 * (top[1] - top[0]), G = (g) => low[1] - Math.max(0, g) / grams * (low[1] - low[0]);
  const path = (f, i) => pts.map((p, k) => `${k ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${f(p[i]).toFixed(1)}`).join(''), say = (x, y, t, o = '') => `<text x="${x}" y="${y}" ${o}>${t}</text>`, step = T > 60 ? 20 : 10, times = Array.from({ length: Math.floor(T / step) + 1 }, (_, i) => i * step);
  const grid = (f, list) => list.map((v) => `<path d="M${L} ${f(v)}H${R}" stroke="${RULE}"/>${say(L - 8, f(v) + 5, v, `text-anchor="end" fill="${DIM}"`)}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 384" role="img" aria-label="The shot: ${Math.round(s.seconds)} seconds, about ${s.bar.toFixed(0)} bar, ${s.grams.toFixed(1)} grams in the glass." font-family="'Segoe UI', system-ui, sans-serif" font-size="14">
<rect x="${X(25)}" y="${top[0]}" width="${X(35) - X(25)}" height="${low[1] - top[0]}" fill="#e9f4ea"/>${say(X(30), top[0] - 8, 'the usual 25 to 35', `text-anchor="middle" fill="#2c7a31" font-size="13"`)}
${say(L, top[0] - 8, 'Pressure, bar', `fill="${BLUE}" font-weight="700"`)}${grid(P, [0, 3, 6, 9, 12])}${say(L, low[0] - 8, 'In the glass, grams', `fill="${GREEN}" font-weight="700"`)}${grid(G, [0, 10, 20, 30, 40].filter((v) => v <= grams))}
<path d="M${L} ${G(aim)}H${R}" stroke="${GREEN}" stroke-dasharray="5 5" opacity=".7"/>${times.map((t) => say(X(t), 374, t + (t ? '' : ' s'), `text-anchor="middle" fill="${DIM}"`)).join('')}
<path d="${path(P, 1)}" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linejoin="round"/><path d="${path(G, 2)}" fill="none" stroke="${GREEN}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M${X(s.seconds)} ${top[0]}V${low[1]}" stroke="${INK}" stroke-dasharray="2 4"/>${say(Math.min(X(s.seconds) + 7, R - 4), low[1] - 8, `${Math.round(s.seconds)} s`, `fill="${INK}" font-weight="700"`)}${say(R + 6, G(s.grams) + 5, `${s.grams.toFixed(1)} g`, `fill="${GREEN}" font-weight="700"`)}</svg>`;
}
/** 1200 x 1200, for sending to somebody */
export async function card(s, v) {
  const c = document.createElement('canvas'); c.width = c.height = 1200; const g = c.getContext('2d'), F = '"Segoe UI", system-ui, sans-serif'; g.fillStyle = '#eef0f3'; g.fillRect(0, 0, 1200, 1200); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(60, 330, 1080, 690, 36); g.fill();
  const i = new Image(); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(chart(s).replace('<svg ', '<svg width="1000" height="600" ')); await i.decode(); g.drawImage(i, 100, 372, 1000, 600);
  g.fillStyle = INK; let size = 74; g.font = `700 ${size}px ${F}`; while (g.measureText(v.title).width > 1080 && size > 40) g.font = `700 ${--size}px ${F}`; g.fillText(v.title, 60, 168); g.fillStyle = DIM; g.font = `500 40px ${F}`; g.fillText(`${s.grams.toFixed(1)} g in the glass · ${s.profile} · grinder at ${s.notch}`, 60, 246);
  g.fillStyle = INK; g.font = `700 40px ${F}`; g.fillText('Pull one yourself: discreetcoffee.co.uk/pull-a-shot', 60, 1098); g.fillStyle = DIM; g.font = `500 30px ${F}`; g.fillText('A real espresso controller, running in your browser. The coffee is pretend.', 60, 1146); return new Promise((r) => c.toBlob(r, 'image/png'));
}
