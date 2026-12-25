// "Pull a shot": joins the pretend machine, its touchscreen, its phone page, the drawing, the sounds and the hands of the person in front of it.
import { Machine, grindOf, fetchMachine } from './machine.js';
import { Screen, fetchScreen } from './screen.js';
import { Sound } from './sound.js';
import { verdict } from './verdict.js';
import art from '../../data/sim-art.json';

const $ = (s, p = document) => p.querySelector(s), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 759px)');

/** The transform that lays a flat w x h picture on four corners [[x, y] x 4: top left, top right, bottom right, bottom left] */
function layOn(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => v.toFixed(9)).join()})`;
}

export class Stage {
  constructor(root) {
    this.root = root; const e = this.e = { big: $('.sim-screen canvas', root), mini: $('.sim-mini', root), cups: [...root.querySelectorAll('.sim-cup i')], stream: $('.sim-stream', root), lamp: $('.sim-lamp', root), says: $('.sim-says', root), start: $('.sim-start', root), brews: [...root.querySelectorAll('[data-brew]')], grind: $('[data-grind]', root), grindSays: $('[data-grind-says]', root), basket: $('[data-basket]', root), sound: [...root.querySelectorAll('[data-sound]')], phone: $('.sim-phone iframe', root), views: [...root.querySelectorAll('[data-view]')], again: $('[data-again]', root), close: $('.sim-close', root), hurry: $('.sim-hurry', root) };
    this.sound = new Sound(); this.speed = 1; this.pens = e.mini.getContext('2d'); this.view = small.matches ? 'phone' : 'screen'; this.said = ''; this.hooks = []; this.setup = null;       // setup: the pieces this machine has, if not all of them (../build.ts)
    const wide = () => { e.mini.style.transform = layOn(512, 300, art.screen.map(([x, y]) => [x * this.scale, y * this.scale])); }; new ResizeObserver(([r]) => { this.scale = r.contentRect.width / art.w; wide(); }).observe($('.sim-machine', root)); this.scale = $('.sim-machine', root).clientWidth / art.w; wide();
    e.start.addEventListener('click', () => this.on()); e.brews.forEach((b) => b.addEventListener('click', () => this.brew(!this.machine?.brewing)));
    e.grind.addEventListener('input', () => { this.grind(+e.grind.value); }); e.basket.addEventListener('change', () => this.machine?.set('basket=' + e.basket.value)); e.sound.forEach((b) => b.addEventListener('click', () => this.loud(!this.sound.on)));
    e.views.forEach((b) => b.addEventListener('click', () => this.show(b.dataset.view))); e.again.addEventListener('click', () => this.fresh()); e.close.addEventListener('click', () => this.leave()); this.show(this.view); this.grind(+e.grind.value);
    // its programs are fetched as it comes into sight, so that the button answers at once (not for anyone saving data)
    if (!navigator.connection?.saveData) new IntersectionObserver(([x], o) => { if (!x.isIntersecting) return; o.disconnect(); fetchMachine().catch(() => {}); if (!small.matches) fetchScreen().catch(() => {}); }, { rootMargin: '300px' }).observe(e.start);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.sound.quiet(); this.last = 0; });
  }
  /** The whole of it on the screen, if it fits */
  see() { const r = this.root.getBoundingClientRect(), top = 76; if (r.top >= top - 4 && r.bottom <= innerHeight) return; scrollTo({ top: scrollY + r.top - top, behavior: calm.matches ? 'auto' : 'smooth' }); }
  say(text, button, then) { if (text === this.said) return; this.said = text; const e = this.e.says; e.textContent = ''; const s = document.createElement('span'); s.textContent = text; e.append(s); if (button) { const b = document.createElement('button'); b.type = 'button'; b.textContent = button; b.onclick = then; e.append(b); } }
  /** Hands on the machine */
  grind(n) { this.notch = n; this.e.grind.value = n; this.e.grindSays.textContent = n; this.e.grind.setAttribute('aria-valuetext', `${n}, ${n < 9 ? 'fine' : n > 19 ? 'coarse' : 'medium'}`); this.machine?.set('grind=' + grindOf(n).toFixed(4)); }
  loud(on) { this.sound.start(); this.sound.set(on); this.e.sound.forEach((b) => { b.setAttribute('aria-pressed', on); }); try { localStorage.setItem('discreetSound', on ? '1' : '0'); } catch { /* not kept */ } }
  brew(on) {
    const m = this.machine; if (!m) { this.on().then(() => setTimeout(() => this.brew(true), 1600)); return; } if (on === m.brewing) return;
    this.holding = false; if (on && m.grams > 1) m.set('cup=0'); m.set('switch=' + (on ? 1 : 0)); this.sound.start(); this.sound.click(); this.pressed(on); this.root.dispatchEvent(new CustomEvent('brew', { detail: on }));
  }
  pressed(on) { this.e.brews.forEach((b) => { b.setAttribute('aria-pressed', on); const s = $('b', b); if (s) s.textContent = on ? 'ON' : 'OFF'; }); this.e.lamp.style.opacity = on ? 1 : 0; }
  show(view) {
    this.view = view; this.root.dataset.view = view; this.e.views.forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view)); if (!this.machine) return;
    if (view === 'phone') { if (!this.e.phone.src) this.e.phone.src = '/sim/phone/'; } else if (!this.screen) this.#screenOn();
  }
  /** Switches it on: o as for Machine.on */
  async on(o = {}) {
    if (this.starting) return this.starting; const e = this.e; this.sound.start(); e.start.disabled = true; e.start.classList.add('busy'); this.root.classList.add('on'); if (small.matches) this.enter(); else this.see(); this.say('Switching on…');
    return (this.starting = (async () => {
      try { await this.#machineOn(o); if (this.view === 'phone') this.show('phone'); else await this.#screenOn(); } catch (err) { console.error(err); this.say('It didn’t start. Your browser may be too old for this, or the connection dropped. Reload the page to try again.'); this.root.classList.remove('on'); e.start.disabled = false; e.start.classList.remove('busy'); this.starting = null; return; }
      try { if (localStorage.getItem('discreetSound') === '1') this.loud(true); } catch { /* not kept */ }
      this.last = 0; if (!this.ticking) { this.ticking = true; requestAnimationFrame((t) => this.#tick(t)); }
    })());
  }
  async #machineOn(o) {
    const m = await Machine.on({ boiler: 88.5, ...o, settings: { ...this.setup?.settings, ...o.settings }, profiles: { ...this.setup?.profiles, ...o.profiles }, world: [`grind=${grindOf(this.notch).toFixed(4)}&basket=${this.e.basket.value}`, this.setup?.world, o.world].filter(Boolean).join('&') }); m.hear = (on) => this.sound.beep(on); m.onShot = (s) => { s.notch = this.notch; s.profile = this.profileName; this.root.dispatchEvent(new CustomEvent('shot', { detail: s })); }; this.machine = m; window.discreet = { machine: m, stage: this }; this.pressed(m.brewing); this.state = null; this.first = 0; this.vented = false;
  }
  async #screenOn() { if (this.screen) return; this.screen = await Screen.on(this.e.big, (method, path, body) => this.machine ? this.machine.ask(method, path, body) : { code: 0, text: '' }, { ownWifi: () => this.machine?.ownWifi ?? 0 }); this.screen.listen(); }
  /** An empty glass, coffee in the basket, everything back as it was: a new machine, unless this one is only between shots */
  async fresh(o) { this.speed = 1; this.sound.quiet(); this.e.basket.value = 'coffee'; if (!this.machine) return this.on(o); await this.#machineOn(o ?? {}); if (this.e.phone.src) this.e.phone.src = '/sim/phone/'; this.say('A clean glass and fresh coffee. Turn the brew switch on.'); }
  /** The plug out and straight back in, whatever the brew switch says */
  async powerCut() { const m = this.machine, on = m.brewing; this.sound.quiet(); this.machine = null; this.pressed(on); await new Promise((r) => setTimeout(r, 900)); this.machine = await m.again({ world: [`switch=${on ? 1 : 0}&grind=${grindOf(this.notch).toFixed(4)}&cup=${m.grams.toFixed(1)}`, this.setup?.world].filter(Boolean).join('&') }); this.machine.hear = (x) => this.sound.beep(x); window.discreet.machine = this.machine; this.state = null; }
  // on a phone the machine fills the screen, with its own web page under it, as it would be in your hand
  enter() { this.root.classList.add('full'); document.documentElement.style.overflow = 'hidden'; this.back = document.activeElement; history.pushState({ sim: 1 }, ''); this.leaving = () => this.leave(true); addEventListener('popstate', this.leaving); this.e.close.focus({ preventScroll: true }); }
  leave(popped) { if (!this.root.classList.contains('full')) return; this.root.classList.remove('full'); document.documentElement.style.overflow = ''; removeEventListener('popstate', this.leaving); if (!popped && history.state?.sim) history.back(); this.sound.quiet(); this.paused = true; const s = this.e.start; s.disabled = false; s.classList.remove('busy'); this.root.classList.add('left'); s.textContent = 'Carry on'; s.onclick = () => { this.paused = false; this.last = 0; this.root.classList.remove('left'); this.enter(); }; }

  #tick(now) {
    requestAnimationFrame((t) => this.#tick(t)); const dt = this.last ? Math.min(100, now - this.last) : 16; this.last = now; if (this.paused || document.hidden) return; const m = this.machine;
    if (m) { m.run(dt * this.speed); this.sound.run(m.power, m.bar); if (now - (this.looked || 0) > 90) { this.looked = now; this.#look(m); } this.#draw(m, dt); }
    if (this.screen && this.view === 'screen' && this.screen.run(dt * Math.min(this.speed, 2))) this.pens.drawImage(this.e.big, 0, 0, 512, 300); else if (this.view === 'phone' && m && !small.matches) this.#lcd(m);
  }
  // with the phone page open, the little screen on the machine shows the three readings
  #lcd(m) { const p = this.pens; if (now10() === this.lcdAt) return; this.lcdAt = now10(); p.fillStyle = '#eef0f6'; p.fillRect(0, 0, 512, 300); [[`${m.bar.toFixed(1)}`, 'bar'], [`${Math.max(0, m.grams).toFixed(1)}`, 'g'], [`${m.boiler.toFixed(0)}`, '°C']].forEach(([v, u], i) => { const x = 90 + i * 166; p.fillStyle = '#fff'; p.beginPath(); p.roundRect(x - 76, 70, 152, 160, 18); p.fill(); p.fillStyle = '#1d2329'; p.textAlign = 'center'; p.font = '700 54px "Segoe UI", system-ui, sans-serif'; p.fillText(v, x, 158); p.fillStyle = '#5d6670'; p.font = '600 28px "Segoe UI", system-ui, sans-serif'; p.fillText(u, x, 200); }); }
  #draw(m, dt) {
    const g = Math.max(0, m.grams), L = art.levels; let i = 0; while (i < L.length - 2 && g >= L[i + 1]) i++; const x = clamp((g - L[i]) / (L[i + 1] - L[i])), at = (n) => `${(n % 6) * 20}% ${Math.floor(n / 6) * 25}%`; const [a, b] = this.e.cups; if (this.cupAt !== i) { this.cupAt = i; a.style.backgroundPosition = at(i); b.style.backgroundPosition = at(i + 1); } b.style.opacity = x.toFixed(2);
    const flow = (g - (this.was ?? g)) / Math.max(0.001, dt * this.speed / 1000); this.was = g; this.flow = (this.flow ?? 0) + (clamp(flow, 0, 9) - (this.flow ?? 0)) * clamp(dt / 160); const s = this.e.stream, on = this.flow > 0.06; s.style.opacity = on ? 1 : 0; if (on) { const top = art.spout[0][1], end = 1303 - 85 * (1 - Math.exp(-g / 28)), cx = art.spout[0][0], w = 3 + 3.4 * Math.sqrt(this.flow), c = 13 + 5 * Math.sqrt(this.flow), wob = calm.matches ? 0 : Math.sin(m.time / 90) * 1.1, waist = top + 52; s.innerHTML = `<path d="M${cx - c} ${top - 6}C${cx - c * 0.7} ${top + 22} ${cx - w / 2} ${waist - 14} ${cx - w / 2 + wob * 0.4} ${waist}L${cx - w / 2 + wob} ${end}L${cx + w / 2 + wob} ${end}L${cx + w / 2 + wob * 0.4} ${waist}C${cx + w / 2} ${waist - 14} ${cx + c * 0.7} ${top + 22} ${cx + c} ${top - 6}Z" fill="url(#pour)"/><ellipse cx="${cx + wob}" cy="${end}" rx="${w * 1.7}" ry="${w * 0.5}" fill="#d9a45a" opacity=".8"/>`; const old = clamp(g / 40); this.pour ??= [...document.querySelectorAll('#pour stop')]; this.pour[0].style.stopColor = `rgb(${62 + 90 * old},${28 + 66 * old},${10 + 24 * old})`; this.pour[1].style.stopColor = `rgb(${104 + 96 * old},${54 + 90 * old},${20 + 52 * old})`; }
    if (m.venting && !this.vented) this.sound.valve(); this.vented = m.venting;
  }
  // what is going on, in a sentence
  #look(m) {
    const s = m.status(); if (!s) return; this.profileName = s.profile.name || 'Classic'; if (this.holding && s.shotState === 'idle') return; const was = this.state; this.state = s.shotState; this.now = s; for (const f of this.hooks) f(s, was); if (this.telling) return; const a = m.error || s.shotState === 'aborted' ? m.get('/api/alerts') : null, bad = a?.active.at(-1); if (bad) { this.say(`${bad.code}. ${bad.title}: ${lower(bad.advice)}`); return; }
    const shot = m.shot, g = s.weightG, t = shot ? shot.seconds : 0, aim = s.profile.name ? s.profile.targetBar : s.live.extractionPressureBar; if (shot && !shot.done && !shot.first && m.grams - shot.cup > 0.4) shot.first = t; const [q] = [t - (this.main ?? 0)]; if (was !== 'extraction' && this.state === 'extraction') this.main = t;
    const cup = m.grams; if (m.brewing && !m.power && this.state === 'idle' && !s.brewSwitchOn) this.say('The brew switch was already on as the machine started, so it waits. Turn it off, then on.');
    else if (s.settings.pidOnly && m.brewing) this.say(cup < 1 ? 'The pump runs flat out, as it does on a standard machine.' : cup < 32 ? `${cup.toFixed(0)} grams in the glass. This build leaves the pump alone, so it won’t stop by itself.` : `${cup.toFixed(0)} grams. Turn the brew switch off.`);
    else if (s.scaleSource === 'none' && this.state === 'extraction' && cup > 30) this.say(`About ${cup.toFixed(0)} grams in the glass. This build has no scale, so turn the brew switch off yourself.`);
    else if (s.maintenanceAsk || s.tank.ask) this.say('The pump is waiting. The machine has a question for you: answer it on the screen.');
    else switch (this.state) {
      case 'idle': this.say(s.temperatureC < s.targetTempC - 1.6 && s.temperatureC < 88 ? `Heating: ${s.temperatureC.toFixed(0)} °C of ${s.targetTempC}. A real one takes a few minutes from cold.` : `It’s at ${s.temperatureC.toFixed(0)} °C and ready. Turn the brew switch on.`); break;
      case 'hold': this.say('The pump waits a second or two while the scale zeroes itself.'); break;
      case 'preinfusion': this.say(shot?.first ? `First drops, after ${shot.first.toFixed(0)} seconds.` : `The soak: ${s.live.preinfusionPressureBar} bar, so the water spreads through the dry coffee.`); break;
      case 'bloom': this.say('Bloom: the pump is off, and the water soaks in.'); break;
      case 'extraction': this.say(aim > 0 && q > 4 && s.pumpPower > 245 && s.pressureBar < aim - 1 ? `The pump is flat out and can’t reach ${aim} bar. The water runs through too easily: grind finer.` : q < 2.5 ? `Now the pump goes for ${aim.toFixed(0)} bar.` : t > 24 && g < 12 ? 'Hardly anything is coming out. The grind is very fine.' : `${s.pressureBar.toFixed(0)} bar, and pouring ${clamp(this.flow ?? 0, 0, 9).toFixed(1)} grams a second.`); break;
      case 'weightReached': this.say(`${Math.max(g, 0).toFixed(0)} grams. ${s.settings.valveRelay ? 'The machine stopped the shot by itself and let the pressure go. Turn the brew switch off.' : 'The machine stopped the pump by itself. Nothing lets the pressure go in this build, so it drips on for a bit. Turn the brew switch off.'}`); break;
    }
  }
}
const now10 = () => Math.floor(performance.now() / 160), lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);
export { verdict };
