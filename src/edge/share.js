// A link that shows what it is. A profile, a shot or a plan is written in the address itself, so nothing is kept anywhere. When the link is pasted in a chat, the chat
// app asks this for the page: it gets the name, what it does in words, and a picture of it, drawn there and then (paint.js). Somebody who opens the link goes straight on
// to the real page. Cloudflare runs it (functions/p, s, x and b), and keeps what was made, so a link that goes round is only drawn once.
import { Paper, fit } from './paint.js';
import { fromPath, toCode, toPath, inWords, isOff, long } from '../scripts/profile/model.js';
import { read as readShot, unpack } from '../scripts/shot/log.js';
import { read as readBuild, write as writeBuild, say } from '../scripts/build.ts';
export const SITE = 'https://discreetcoffee.co.uk';
const BLUE = '#1a78c2', GREEN = '#34853a', DIM = '#5d6670', INK = '#1d2329', RULE = '#dde1e6', W = 800, H = 420, upper = (t) => t.charAt(0).toUpperCase() + t.slice(1), round = (x, n = 1) => String(+x.toFixed(n));

/** what is behind each kind of link: from the address to the page to open, the words and the picture. null: that isn't one */
const KINDS = {
  p: (path) => { const p = fromPath(path); return p && { to: '/draw-a-profile#' + toCode(p), path: toPath(p), title: `${p.name}: a pressure profile`, text: `${round(p.temperatureC)} °C. ${inWords(p)} Open it to see the shot it makes, change it, or put it on your own machine.`, alt: `The pressure of ${p.name}, second by second.`, draw: () => drawProfile(p) }; },
  s: (path) => { const s = /^[\w-]{40,1200}$/.test(path) && unpack(path); if (!s) return null; const r = readShot(s), title = `A shot of ${Math.round(r.seconds)} seconds, ${r.grams.toFixed(1)} grams`; return { to: '/read-your-shot#shot=' + path, path, title, text: r.see.map((x) => x.title + '.').slice(0, 4).join(' ') + ' Open it to see the graph and what it shows.', alt: 'The pressure and the weight of the shot, second by second.', draw: () => drawShot(r) }; },
  // a shot pulled on the pretend machine: the grinder's setting, the shot, and the profile if it was a drawn one
  x: (path) => { const [notch, code, ...rest] = path.split('/'), g = Number(notch), s = /^\d{1,2}$/.test(notch) && g >= 1 && g <= 30 && /^[\w-]{40,1200}$/.test(code) && unpack(code), p = rest.length ? fromPath(rest.join('/')) : null; if (!s || (rest.length && !p)) return null; const r = readShot(s), t = Math.round(r.seconds), how = `${p ? p.name + ', the' : 'The'} grinder at ${g}`; return { to: `/pull-a-shot?grind=${g}${p ? '&profile=' + toCode(p) : ''}#theirs=${code}`, path: [g, code, ...(p ? [toPath(p)] : [])].join('/'), title: `${t} seconds, ${r.grams.toFixed(1)} grams, on the pretend machine`, text: `${how}. Pulled by Discreet’s real firmware, running in a web browser. The coffee is pretend. Open it and pull your own.`, alt: 'The pressure and the weight of the shot, second by second.', draw: () => drawShot(r, `Pulled on the pretend machine. ${how}.`) }; },
  b: (path) => { const b = readBuild(path); return b && { to: '/plan#' + writeBuild(b), path: writeBuild(b).replace(/,/g, '+'), title: 'A plan for a Discreet build', text: `${upper(say(b))}. Open it for the parts, the price, the wiring and the steps, or change it into your own.`, alt: 'What this build has.', draw: () => drawBuild(b) }; },
};
const HOME = { p: '/draw-a-profile', s: '/read-your-shot', x: '/pull-a-shot', b: '/plan' };
export const linkTo = (kind, path) => `${SITE}/${kind}/${path}`;

function sheet(title, below, { room = 712 } = {}) { const c = new Paper(W, H, '#eef0f3'); c.card(12, 12, W - 24, H - 24, 20, '#ffffff'); c.say(44, 72, fit(title, 40, true, room), 40, INK, { bold: true }); c.say(44, 106, fit(below, 21, false, 712), 21, DIM); return c; }
const every = (T) => [10, 20, 60, 120, 300].find((n) => T / n <= 9) || 600;
function drawProfile(p) {
  const c = sheet(p.name, `${round(p.temperatureC)} °C${p.stopAtWeightG ? `, stops at ${round(p.stopAtWeightG)} grams` : ''}${p.atWeight === 'rampDown' ? ' and lets the pressure fall by itself' : ''}`), x0 = 104, x1 = 752, top = 144, low = 344, T = Math.max(30, Math.ceil((long(p) + 1) / 10) * 10), X = (t) => x0 + t / T * (x1 - x0), Y = (b) => low - b / 12 * (low - top);
  // the line: a jump is upright, a ramp is a slope
  let t = 0, b = 0; const line = [], rests = []; p.steps.forEach((s, i) => { const to = isOff(s) ? 0 : s.pressureBar, slope = !isOff(s) && s.transition === 'ramp'; line.push([X(t), Y(i || slope ? b : to)]); if (!slope) line.push([X(t), Y(to)]); if (isOff(s)) rests.push([t, t + s.seconds]); t += s.seconds; line.push([X(t), Y(to)]); b = to; });
  c.fill([[...line.flat(), X(t), Y(0), x0, Y(0)]], '#e6f1fa'); for (const v of [0, 3, 6, 9, 12]) { c.flat(x0, Y(v), x1 - x0, 1, RULE); c.say(x0 - 12, Y(v) + 6, v + (v === 12 ? ' bar' : ''), 18, DIM, { to: 'right' }); } for (let v = 0; v <= T; v += every(T)) c.say(X(v), low + 32, v + (v ? '' : ' s'), 18, DIM, { to: 'middle' });
  for (const [a, z] of rests) if (X(z) - X(a) > 74) c.say((X(a) + X(z)) / 2, Y(0) - 12, 'pump off', 17, DIM, { to: 'middle' }); c.line(line, 5, BLUE); return c.png();
}
function drawShot(s, below) {
  const c = sheet(`${Math.round(s.seconds)} seconds, ${s.grams.toFixed(1)} grams`, below || `About ${s.bar.toFixed(0)} bar. ${s.first ? `First drops after ${Math.round(s.first)} seconds` : 'No drops'}${s.pour ? `, then up to ${s.pour.toFixed(1)} grams a second` : ''}.`), x0 = 104, x1 = 690, A = [142, 232], B = [262, 352], T = Math.max(36, Math.ceil((s.points.at(-1)[0] + 1) / 10) * 10), G = Math.max(40, Math.ceil((s.grams + 3) / 10) * 10), X = (t) => x0 + t / T * (x1 - x0), P = (b) => A[1] - Math.min(12.4, b) / 12 * (A[1] - A[0]), Q = (g) => B[1] - Math.max(0, g) / G * (B[1] - B[0]);
  c.flat(X(25), A[0], X(35) - X(25), B[1] - A[0], '#e9f4ea'); for (const v of [0, 6, 12]) { c.flat(x0, P(v), x1 - x0, 1, RULE); c.say(x0 - 12, P(v) + 6, v + (v === 12 ? ' bar' : ''), 17, DIM, { to: 'right' }); } for (const v of [0, G / 2, G]) { c.flat(x0, Q(v), x1 - x0, 1, RULE); c.say(x0 - 12, Q(v) + 6, v + (v === G ? ' g' : ''), 17, DIM, { to: 'right' }); } for (let v = 0; v <= T; v += every(T)) c.say(X(v), 386, v + (v ? '' : ' s'), 17, DIM, { to: 'middle' });
  c.line(s.points.map((p) => [X(p[0]), P(p[1])]), 3.5, BLUE); c.line(s.points.map((p) => [X(p[0]), Q(p[2])]), 3.5, GREEN); c.dashes(X(s.seconds), A[0], X(s.seconds), B[1], 1.6, INK, 3, 6); c.say(x1 + 10, Q(s.grams) + 7, `${s.grams.toFixed(1)} g`, 19, GREEN, { bold: true }); return c.png();
}
function drawBuild(b) {
  const c = sheet('A plan for a Discreet build', 'The parts, the price and the wiring for just these pieces'), rows = [['Steady temperature', true], ['Pressure control and profiles', b.pump], [b.weight ? { cell: 'Stops at your weight, with a scale built in', ble: 'Stops at your weight, with a Bluetooth scale', predict: 'Stops at your weight, worked out from the pump' }[b.how] : 'Stops at your weight', b.weight], ['Lets the pressure go when the shot is done', b.relay], ['The touchscreen', b.screen]];
  rows.forEach(([text, has], i) => { const y = 168 + i * 48; if (has) { c.dot(60, y - 8, 15, GREEN); c.line([[53, y - 8], [58.5, y - 2.5], [68, y - 13.5]], 3.4, '#ffffff'); } else { c.dot(60, y - 8, 15, '#d5dae0'); c.line([[54, y - 8], [66, y - 8]], 3.4, '#ffffff'); } c.say(92, y, text, 25, has ? INK : '#8a949e', { bold: has }); }); return c.png();
}

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), SAFE = { 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Strict-Transport-Security': 'max-age=31536000', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
/** what Cloudflare calls: kind is p, s, x or b */
export async function share(kind, { request, waitUntil }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const url = new URL(request.url), wantsPicture = url.pathname.endsWith('.png'); let thing = null; try { thing = KINDS[kind](decodeURIComponent(url.pathname.slice(3, wantsPicture ? -4 : undefined)).replace(/\/$/, '')); } catch { /* a broken address */ }
  if (!thing) return new Response(null, { status: 302, headers: { Location: HOME[kind], ...SAFE } });
  const cache = globalThis.caches?.default, key = new Request(url.origin + url.pathname), kept = request.method === 'GET' && await cache?.match(key); if (kept) return kept; let made;
  if (wantsPicture) made = new Response(await thing.draw(), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=2592000', ...SAFE } });
  else {
    const at = encodeURI(linkTo(kind, thing.path)), meta = [['og:type', 'website'], ['og:site_name', 'Discreet Coffee'], ['og:title', thing.title], ['og:description', thing.text], ['og:url', at], ['og:image', at + '.png'], ['og:image:type', 'image/png'], ['og:image:width', W], ['og:image:height', H], ['og:image:alt', thing.alt]].map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('\n');
    made = new Response(`<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><title>${esc(thing.title)}</title>
<meta name="description" content="${esc(thing.text)}"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="${kind === 'b' ? GREEN : BLUE}">
${meta}
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=${esc(encodeURI(thing.to))}">
<style>body{font:18px/1.5 "Segoe UI",system-ui,sans-serif;background:#eef0f3;color:#1d2329;max-width:36em;margin:3em auto;padding:0 1.2em}a{color:#14609c}</style></head>
<body><h1>${esc(thing.title)}</h1><p>${esc(thing.text)}</p><p><a href="${esc(encodeURI(thing.to))}">Open it</a></p></body></html>
`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=86400', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", ...SAFE } });
  }
  if (cache && request.method === 'GET') { const put = cache.put(key, made.clone()); if (waitUntil) waitUntil(put); } return made;
}
