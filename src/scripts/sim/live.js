// The pictures of the touchscreen that come alive when they're tapped (src/components/LivePicture.astro, and the tour on /touchscreen): the machine's firmware and the
// touchscreen's own program, taken to what the picture shows (scenes.js). In the page on a computer; across the whole screen, on its side, on a phone. One at a time.
import { Machine, fetchMachine } from './machine.js';
import { Screen, fetchScreen } from './screen.js';
import { SCENES, SETTLE } from './scenes.js';
const SMALL = matchMedia('(max-width: 759px), (max-height: 500px)'), TRY = 'It’s the real program, with a pretend machine behind it. Try anything.';
export const fetchBoth = () => Promise.all([fetchMachine(), fetchScreen()]).catch(() => {});

/** The two programs at one scene */
class Play {
  static async of(name) {
    const { o = {}, world = '', memory = {}, go, say } = SCENES[name], p = new Play(); Object.assign(p, { name, say: say || TRY, soon: [], lost: false }); p.m = await Machine.on({ boiler: 90, ...o, world });
    p.canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 600 }); p.s = await Screen.on(p.canvas, (...a) => (p.lost ? { code: 0, text: '' } : p.m.ask(...a)), { ownWifi: () => p.m.ownWifi, memory }); p.run(SETTLE); go(p); p.s.draw(); p.s.listen(); return p;
  }
  // somebody at the machine
  run(ms) { for (let t = 0; t < ms; t += 20) { this.m.run(20); this.s.skip(20); } }
  tap(text, n) { const at = this.s.find(text, n); if (!at) return; this.s.touch(...at, true); this.run(80); this.s.touch(...at, false); this.run(320); }
  brew(on) { if (on && this.m.grams > 1) this.m.set('cup=0'); this.m.set('switch=' + (on ? 1 : 0)); }
  set(what) { this.m.set(what); } cut(x) { this.lost = x; } later(ms, f) { this.soon.push([this.m.time + ms, f]); } phase() { return this.m.get('/api/installtest').phase; } steam() { return this.m.get('/api/status').steam.state; }
  tick(ms) { this.m.run(ms); this.s.run(ms); this.soon = this.soon.filter(([at, f]) => this.m.time < at || (f(), false)); }
}

const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text ?? '' }), brewButton = () => { const b = make('button', 'live-brew'); b.type = 'button'; b.innerHTML = 'Brew switch <b>OFF</b>'; b.onclick = () => { now.play.brew(!now.play.m.brewing); pressed(); }; return b; };
let now = null, turn = 0, last = 0, bar, dialog, box, seen = true;             // now: { figure, play, full: on its side over everything, stay: the tour keeps it in the page }
const pressed = () => { const on = now.play.m.brewing; for (const b of document.querySelectorAll('.live-brew')) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.querySelector('b').textContent = on ? 'ON' : 'OFF'; } };
const watch = new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; });
function frame(t) { if (!now) return; requestAnimationFrame(frame); const ms = last ? Math.min(100, t - last) : 16; last = t; if (document.hidden || (!seen && !now.full)) return; now.play.tick(ms); if (now.on !== now.play.m.brewing) { now.on = now.play.m.brewing; pressed(); } }

/** Brings a picture to life, at a scene. stay: it goes on in the page after it was full screen, and other scenes follow (the tour) */
export async function wake(figure, name = figure.dataset.scene, { stay = false, open = SMALL.matches || figure.offsetWidth < 560 } = {}) {       // (a small picture is too small to touch: it opens over the page)
  if (now?.figure === figure && now.play.name === name && open && !now.full) return full();
  if (now && now.figure !== figure) sleep(); const mine = ++turn; for (const f of document.querySelectorAll('figure.live.busy')) f.classList.remove('busy'); figure.classList.add('busy'); let play; try { play = await Play.of(name); } catch (e) { console.error(e); } if (mine !== turn) return; figure.classList.remove('busy');
  if (!play) { figure.querySelector('.live-go span').textContent = 'It didn’t start here'; return; }
  const first = !now; now = { figure, play, stay, full: now?.full || false }; window.discreetLive = now; if (now.full || (open && !stay)) full(); else sit(); if (first) { last = 0; requestAnimationFrame(frame); }
}
function sit() {
  const { figure, play, stay } = now; now.full = false; play.s.turned = false; play.canvas.style.cssText = ''; const glass = figure.querySelector('.live-glass'); for (const c of glass.querySelectorAll('canvas')) if (c !== play.canvas) c.remove(); if (play.canvas.parentNode !== glass) glass.append(play.canvas);
  if (!bar) { bar = make('div', 'live-bar'); const close = make('button', 'live-close', 'Put the picture back'); close.type = 'button'; close.onclick = () => sleep(true); bar.append(brewButton(), make('p', ''), close); } bar.querySelector('p').textContent = play.say; bar.querySelector('.live-close').hidden = stay; if (bar.parentNode !== figure) figure.append(bar);
  const had = document.activeElement === figure.querySelector('.live-go'); figure.classList.add('on'); watch.disconnect(); seen = true; watch.observe(figure); pressed(); if (had && !SMALL.matches) bar.querySelector('button').focus({ preventScroll: true });
}
function full() {
  if (!dialog) {
    dialog = make('dialog', 'live-full'); dialog.setAttribute('aria-label', 'The touchscreen'); box = make('div', 'live-turn'); const side = make('div', 'live-side'), close = make('button', 'live-close', 'Close'); close.type = 'button'; close.onclick = () => dialog.close(); side.append(close, make('p', ''), brewButton()); box.append(side); dialog.append(box); document.body.append(dialog);
    dialog.addEventListener('close', () => { removeEventListener('popstate', gone); if (history.state?.live) history.back(); document.documentElement.style.overflow = ''; if (!now) return; now.full = false; if (now.stay) sit(); else sleep(true); }); addEventListener('resize', fit);
  }
  now.full = true; box.querySelectorAll('canvas').forEach((c) => c.remove()); box.prepend(now.play.canvas); box.querySelector('p').textContent = now.play.say; now.figure.classList.add('on'); if (!dialog.open) { history.pushState({ ...history.state, live: 1 }, ''); addEventListener('popstate', gone); document.documentElement.style.overflow = 'hidden'; dialog.showModal(); } fit(); pressed();
}
const gone = () => { if (dialog.open) dialog.close(); };                        // the phone's own way back
// the long side of the phone is the long side of the screen, whichever way it's held
function fit() { if (!now?.full) return; const W = innerWidth, H = innerHeight, up = SMALL.matches && H > W, w = up ? H : W, h = up ? W : H, wide = Math.min(w - 132, (h - 16) * 1024 / 600, 1100); box.style.cssText = `width:${w}px;height:${h}px;transform:${up ? `translateX(${W}px) rotate(90deg)` : 'none'}`; now.play.canvas.style.cssText = `width:${wide}px;height:${wide * 600 / 1024}px`; now.play.s.turned = up; }
/** Back to being a picture */
export function sleep(focus = false) { if (!now) return; const { figure, play } = now; now = null; turn++; play.canvas.remove(); figure.classList.remove('on', 'busy'); bar?.remove(); watch.disconnect(); if (focus) figure.querySelector('.live-go')?.focus({ preventScroll: true }); }
