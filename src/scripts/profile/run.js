// Pulls a shot with a profile on the pretend machine, as fast as the computer can: the real firmware checks the profile, runs the pump and stops the shot.
// A 60 second shot takes about 10 thousandths of a second, so it can run again with every little move of the drawing.
import { Machine, grindOf } from '../sim/machine.js';
import { worldOf, easeOf } from '../shot/coffee.js';
// The firmware remembers a little from shot to shot, as a real one does. Here the same profile has to give the same shot for everybody, so every shot starts from the same
// machine: its memory, just after it was switched on, is kept and put back.
let on = null;
const machine = () => { if (!on) { on = Machine.on({ settings: { profile: 'Classic', tankLitres: 0 }, boiler: 90, tank: 2100 }).then((m) => { m.m._vm_run(1200); m.fresh = m.m.HEAPU8.slice(); return m; }); on.catch(() => { on = null; }); } return on; };        // (no tank to watch: it is always full)
export const limits = async () => (await machine()).get('/api/limits').profile;
/** { refused } if the machine won't take the profile, else { points: [[s, bar, grams]], early: [[step, seconds it took]], seconds, first, grams, end: weight | limit | error, code, title, advice } */
/** coffee: one read off a logged shot (../shot/coffee.js), else the usual one */
export async function pull(profile, notch = 14, coffee = null) {
  const m = await machine(), run = (ms) => m.m._vm_run(ms); m.m.HEAPU8.set(m.fresh); const saved = m.post('/api/profile', profile); if (saved.code !== 200) { let why = saved.text; try { why = JSON.parse(why).error; } catch { /* plain text */ } return { refused: why }; } m.post('/api/profiles/select', { name: profile.name });
  m.set(`switch=0&basket=coffee&cup=0&thermo=1&${coffee ? worldOf(coffee) : 'soak=27&erode=0&wet=0'}&grind=${(grindOf(notch) * (coffee ? easeOf(coffee) : 1)).toFixed(4)}&boiler=${profile.temperatureC}&tank=2100`); run(900); m.set('switch=1'); const points = []; let from = 0, was = 0, first = 0, end = '', seconds = 0, tail = 0, code = '', title = '', advice = '', at = 1, since = 0; const early = [];
  for (let i = 0; i < 1100; i++) {
    run(100); const p = m.power, t = m.time; if (!from) { if (!p) continue; from = t - 100; points.push([0, 0, 0]); } const s = (t - from) / 1000, g = Math.max(0, m.grams); points.push([s, m.bar, g]); if (!first && g > 0.4) first = s;
    if (!end && ((!p && was) || i % 5 === 0)) { const all = m.status(), st = all.shotState, now = all.profile.step; if (now > at) { if (now === at + 1 && s - since < profile.steps[at - 1].seconds - 0.8) early.push([at, s - since]); at = now; since = s; } if (st === 'weightReached' || st === 'aborted') { end = st === 'aborted' ? 'error' : 'weight'; seconds = s; if (end === 'error') { const a = m.get('/api/alerts').active.at(-1); code = a?.code || ''; title = a?.title || ''; advice = a?.advice || ''; if (code === 'E8') end = 'limit'; } } } was = p; if (end && ++tail > 60) break;
  }
  m.set('switch=0'); run(500); m.post('/api/profiles/select', { name: '' }); m.ask('DELETE', '/api/profile?name=' + encodeURIComponent(profile.name)); return { points, early, seconds: seconds || points.at(-1)?.[0] || 0, first, grams: points.at(-1)?.[2] || 0, end: end || 'limit', code, title, advice };
}
