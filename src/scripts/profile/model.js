// A pressure profile, as the machine keeps it (docs: /pressure-profiles, "The file format"): its templates, its short form for a link, and what it does in words.
import sim from '../../data/sim.json';
const step = (pressureBar, seconds, more = {}) => ({ pressureBar, transition: 'jump', seconds, ...more }), off = (seconds, more = {}) => ({ pump: 'off', seconds, ...more });
// the four templates of the machine's own editor (sdcard/app.js, template()), and the three profiles that come on its SD card
export const STARTS = [
  { name: 'Simple', temperatureC: 90, stopAtWeightG: 36, atWeight: 'dump', steps: [step(3, 8, { name: 'Pre-infusion' }), step(9, 30)] },
  { name: 'Lever', temperatureC: 90, stopAtWeightG: 36, atWeight: 'dump', steps: [step(3, 8, { name: 'Pre-infusion', untilPressureBar: 3 }), step(9, 6, { name: 'Peak', transition: 'ramp' }), step(6, 25, { name: 'Decline', transition: 'ramp' })] },
  { name: 'Blooming', temperatureC: 90, stopAtWeightG: 36, atWeight: 'rampDown', steps: [step(3, 8, { name: 'Pre-infusion', untilPressureBar: 3 }), off(5, { name: 'Bloom' }), step(10, 5, { transition: 'ramp' }), step(7, 5, { transition: 'ramp' })] },
  { name: 'Turbo', temperatureC: 90, stopAtWeightG: 45, atWeight: 'dump', steps: [step(6, 30)] }, ...Object.values(sim.profiles),
];
// used until the firmware has said what its own are (/api/limits)
export const LIMITS = { maxSteps: 20, minBar: 1, maxBar: 12, maxStepS: 90, minUntilBar: 0.5, maxWeightG: 100, nameMaxLength: 40 };
export const copy = (p) => JSON.parse(JSON.stringify(p)), isOff = (s) => s.pump === 'off', long = (p) => p.steps.reduce((a, s) => a + s.seconds, 0);
export const cleanName = (t, max = LIMITS.nameMaxLength) => t.replace(/[^A-Za-z0-9 ._-]/g, '').slice(0, max);
/** tidy(p): only what the machine knows, in its order */
export const tidy = (p) => ({ name: p.name, temperatureC: p.temperatureC, stopAtWeightG: p.stopAtWeightG || 0, atWeight: p.atWeight === 'rampDown' ? 'rampDown' : 'dump', steps: p.steps.map((s) => ({ ...(s.name ? { name: s.name } : {}), ...(isOff(s) ? { pump: 'off' } : { pressureBar: s.pressureBar, transition: s.transition === 'ramp' ? 'ramp' : 'jump' }), seconds: s.seconds, ...(s.untilPressureBar ? { untilPressureBar: s.untilPressureBar } : {}), ...(s.untilWeightG ? { untilWeightG: s.untilWeightG } : {}) })) });

// "Blooming_Espresso;90;45;fall;3.5j8,x30,9r4,6r25": name; °C; stop at grams; dump or fall; steps: bar, j(ump) or r(amp), seconds, or x and seconds with the pump off;
// b and g after a step: end it early at so many bar, or grams
export const toCode = (p) => [encodeURIComponent(p.name.replace(/ /g, '_')), +p.temperatureC, +(p.stopAtWeightG || 0), p.atWeight === 'rampDown' ? 'fall' : 'dump', p.steps.map((s) => (isOff(s) ? 'x' : `${+s.pressureBar}${s.transition === 'ramp' ? 'r' : 'j'}`) + s.seconds + (s.untilPressureBar ? 'b' + +s.untilPressureBar : '') + (s.untilWeightG ? 'g' + +s.untilWeightG : '')).join(',')].join(';');
export function fromCode(code) {
  try { const [name, t, g, how, list] = String(code || '').replace(/%3B/gi, ';').replace(/%2C/gi, ',').split(';'); if (!list) return null; const between = (v, a, b) => { if (!(v >= a && v <= b)) throw 0; return v; }; const L = LIMITS;
    const steps = list.split(',').map((x) => { const m = x.match(/^(?:x|([\d.]+)([jr]))(\d+)(?:b([\d.]+))?(?:g([\d.]+))?$/); if (!m) throw 0; const o = m[1] ? step(between(+m[1], L.minBar, L.maxBar), between(+m[3], 1, L.maxStepS), { transition: m[2] === 'r' ? 'ramp' : 'jump' }) : off(between(+m[3], 1, L.maxStepS)); if (m[4]) o.untilPressureBar = between(+m[4], L.minUntilBar, L.maxBar); if (m[5]) o.untilWeightG = between(+m[5], 1, L.maxWeightG); return o; }); between(steps.length, 1, L.maxSteps);
    return { name: cleanName(decodeURIComponent(name).replace(/_/g, ' ')) || 'Shared profile', temperatureC: between(+t, 0, 100), stopAtWeightG: between(+g, 0, L.maxWeightG), atWeight: how === 'fall' ? 'rampDown' : 'dump', steps }; } catch { return null; }
}
const n = (x) => String(Math.round(x * 10) / 10), secs = (s) => `${s} second${s === 1 ? '' : 's'}`;
/** what it does, in a few short sentences */
export function inWords(p) {
  let at = 0; const say = p.steps.map((s, i) => { const early = s.untilPressureBar ? `, or until it reaches ${n(s.untilPressureBar)} bar` : s.untilWeightG ? `, or until there are ${n(s.untilWeightG)} grams` : ''; let t;
    if (isOff(s)) { t = `The pump rests for ${secs(s.seconds)}${early}.`; at = 0; return t; } const b = s.pressureBar; if (s.transition === 'ramp') t = `${b > at ? 'Up' : b < at ? 'Down' : 'Steady'} to ${n(b)} bar over ${secs(s.seconds)}${early}.`; else t = i === 0 && b <= 4 ? `A soak at ${n(b)} bar for ${secs(s.seconds)}${early}.` : `${i ? 'Straight to' : 'Starts at'} ${n(b)} bar for ${secs(s.seconds)}${early}.`; at = b; return t; });
  say.push(p.stopAtWeightG ? `It stops at ${n(p.stopAtWeightG)} grams${p.atWeight === 'rampDown' ? ' and lets the pressure fall by itself' : ' and lets the pressure go'}.` : 'It has no weight to stop at.'); return say.join(' ');
}
