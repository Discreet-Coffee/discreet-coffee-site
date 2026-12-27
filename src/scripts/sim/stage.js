// "Pull a shot": joins the pretend machine, its touchscreen, its phone page, the drawing, the sounds and the hands of the person in front of it.
import { Machine, grindOf, fetchMachine } from './machine.js';
import { Screen, fetchScreen } from './screen.js';
import { Sound } from './sound.js';
import { verdict } from './verdict.js';
import { Picture } from './picture.js';

const $ = (s, p = document) => p.querySelector(s), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 759px)');

export class Stage {
  constructor(root) {
    this.root = root; const e = this.e = { big: $('.sim-screen canvas', root), says: $('.sim-says', root), start: $('.sim-start', root), brews: [...root.querySelectorAll('[data-brew]')], grind: $('[data-grind]', root), grindSays: $('[data-grind-says]', root), basket: $('[data-basket]', root), sound: [...root.querySelectorAll('[data-sound]')], phone: $('.sim-phone iframe', root), views: [...root.querySelectorAll('[data-view]')], again: $('[data-again]', root), close: $('.sim-close', root), hurry: $('.sim-hurry', root) };
    this.sound = new Sound(); this.picture = new Picture(root); this.speed = 1; this.view = small.matches ? 'phone' : 'screen'; this.said = ''; this.hooks = []; this.setup = null; this.ease = 1; this.pulled = [];       // ease: how much more easily somebody's own coffee lets water through (../shot/coffee.js); setup: the pieces this machine has, if not all of them (../build.ts)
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
  grind(n) { this.notch = n; this.e.grind.value = n; this.e.grindSays.textContent = n; this.e.grind.setAttribute('aria-valuetext', `${n}, ${n < 9 ? 'fine' : n > 19 ? 'coarse' : 'medium'}`); this.machine?.set('grind=' + (grindOf(n) * this.ease).toFixed(4)); }
  loud(on) { this.sound.start(); this.sound.set(on); this.e.sound.forEach((b) => { b.setAttribute('aria-pressed', on); }); try { localStorage.setItem('discreetSound', on ? '1' : '0'); } catch { /* not kept */ } }
  brew(on) {
    const m = this.machine; if (!m) { this.on().then(() => setTimeout(() => this.brew(true), 1600)); return; } if (on === m.brewing) return;
    this.holding = false; if (on && m.grams > 1) m.set('cup=0'); m.set('switch=' + (on ? 1 : 0)); this.sound.start(); this.sound.click(); this.pressed(on); this.root.dispatchEvent(new CustomEvent('brew', { detail: on }));
  }
  pressed(on) { this.e.brews.forEach((b) => { b.setAttribute('aria-pressed', on); const s = $('b', b); if (s) s.textContent = on ? 'ON' : 'OFF'; }); this.picture.lamp(on); }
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
    const m = await Machine.on({ boiler: 88.5, ...o, settings: { ...this.setup?.settings, ...o.settings }, profiles: { ...this.setup?.profiles, ...o.profiles }, world: [`grind=${(grindOf(this.notch) * this.ease).toFixed(4)}&basket=${this.e.basket.value}`, this.setup?.world, o.world].filter(Boolean).join('&') }); m.hear = (on) => this.sound.beep(on); m.onShot = (s) => { s.notch = this.notch; s.profile = this.profileName; this.pulled.push(s); }; this.machine = m; window.discreet = { machine: m, stage: this }; this.pressed(m.brewing); this.state = null; this.first = 0; this.vented = false; this.valve = false;
  }
  async #screenOn() { if (this.screen) return; this.screen = await Screen.on(this.e.big, (method, path, body) => this.machine ? this.machine.ask(method, path, body) : { code: 0, text: '' }, { ownWifi: () => this.machine?.ownWifi ?? 0 }); this.screen.listen(); }
  /** An empty glass, coffee in the basket, everything back as it was: a new machine, unless this one is only between shots */
  async fresh(o) { this.speed = 1; this.sound.quiet(); this.e.basket.value = 'coffee'; if (!this.machine) return this.on(o); await this.#machineOn(o ?? {}); if (this.e.phone.src) this.e.phone.src = '/sim/phone/'; this.say('A clean glass and fresh coffee. Turn the brew switch on.'); }
  /** The plug out and straight back in, whatever the brew switch says */
  async powerCut() { const m = this.machine, on = m.brewing; this.sound.quiet(); this.machine = null; this.pressed(on); await new Promise((r) => setTimeout(r, 900)); this.machine = await m.again({ world: [`switch=${on ? 1 : 0}&grind=${(grindOf(this.notch) * this.ease).toFixed(4)}&cup=${m.grams.toFixed(1)}`, this.setup?.world].filter(Boolean).join('&') }); this.machine.hear = (x) => this.sound.beep(x); window.discreet.machine = this.machine; this.state = null; }
  // on a phone the machine fills the screen, with its own web page under it, as it would be in your hand
  enter() { this.root.classList.add('full'); document.documentElement.style.overflow = 'hidden'; this.back = document.activeElement; history.pushState({ sim: 1 }, ''); this.leaving = () => this.leave(true); addEventListener('popstate', this.leaving); this.e.close.focus({ preventScroll: true }); }
  leave(popped) { if (!this.root.classList.contains('full')) return; this.root.classList.remove('full'); document.documentElement.style.overflow = ''; removeEventListener('popstate', this.leaving); if (!popped && history.state?.sim) history.back(); this.sound.quiet(); this.paused = true; const s = this.e.start; s.disabled = false; s.classList.remove('busy'); this.root.classList.add('left'); s.textContent = 'Carry on'; s.onclick = () => { this.paused = false; this.last = 0; this.root.classList.remove('left'); this.enter(); }; }

  #tick(now) {
    requestAnimationFrame((t) => this.#tick(t)); const dt = this.last ? Math.min(100, now - this.last) : 16; this.last = now; if (this.paused || document.hidden) return; const m = this.machine;
    if (m) { m.run(dt * this.speed); this.sound.run(m.power, m.bar); if (now - (this.looked || 0) > 90) { this.looked = now; this.#look(m); } this.#draw(m, dt); }
    if (this.screen && this.view === 'screen' && this.screen.run(dt * Math.min(this.speed, 2))) this.picture.pen.drawImage(this.e.big, 0, 0, 512, 300); else if (this.view === 'phone' && m && !small.matches) this.picture.readings([[m.bar.toFixed(1), 'bar'], [Math.max(0, m.grams).toFixed(1), 'g'], [m.boiler.toFixed(0), '°C']]);        // with the phone page open, the little screen shows the three readings
  }
  #draw(m, dt) {
    this.picture.pour(m.grams, dt * this.speed, m.time);
    if (m.venting && !this.vented) this.sound.valve(); this.vented = m.venting;
  }
  // The steam valve is the visitor's: nothing in the machine can turn it. The firmware finds out by itself, from the pressure in the boiler
  #steam(m, s) {
    const turn = (on) => () => { this.valve = on; m.set('steam=' + (on ? 1 : 0)); }, x = s.steam.state; if (s.steam.pumpHeld) return this.say('The pump stays off while steam is on: that water is far too hot for coffee. Turn the brew switch off.');
    if (x === 'heating') this.say(`Heating for steam: ${s.temperatureC.toFixed(0)} °C of ${s.targetTempC}. It beeps when it’s ready.`); else if (x === 'ready') this.say('Ready for steam. Open the steam valve.', 'Open it', turn(true));
    else if (x === 'steaming') { if (this.valve) this.say('Steaming: the pressure in the boiler has dropped. Shut the valve when the milk is hot.', 'Shut it', turn(false)); else this.say('Shut. The machine waits for the pressure to come back.'); }
    else this.say(x === 'finished' ? 'Steaming finished, and it went back to brew by itself. Tap FLUSH on the screen: the boiler is far too hot for coffee.' : 'Nobody steamed for 10 minutes, so it went back to brew.');
  }
  // what is going on, in a sentence
  #look(m) {
    const s = m.status(); if (!s) return; this.profileName = s.profile.name || 'Classic';
    if (s.shotState === 'idle' || m.brewing) for (const x of this.pulled.splice(0)) this.root.dispatchEvent(new CustomEvent('shot', { detail: x }));       // only once the firmware itself says it's over: before that, the next sentence would push the offer to see the shot away. (With the switch already on again, the last shot goes on the list at once.)
    if (this.holding && s.shotState === 'idle') return; const was = this.state; this.state = s.shotState; this.now = s; if (this.valve && !s.steaming) { this.valve = false; m.set('steam=0'); } for (const f of this.hooks) f(s, was); if (this.telling) return; const a = m.error || s.shotState === 'aborted' ? m.get('/api/alerts') : null, bad = a?.active.at(-1); if (bad) { this.say(`${bad.code}. ${bad.title}: ${lower(bad.advice)}`); return; }
    const shot = m.shot, g = s.weightG, t = shot ? shot.seconds : 0, aim = s.profile.name ? s.profile.targetBar : s.live.extractionPressureBar; if (shot && !shot.done && !shot.first && m.grams - shot.cup > 0.4) shot.first = t; const [q] = [t - (this.main ?? 0)]; if (was !== 'extraction' && this.state === 'extraction') this.main = t;
    const cup = m.grams; if (m.brewing && !m.power && this.state === 'idle' && !s.brewSwitchOn) this.say('The brew switch was already on as the machine started, so it waits. Turn it off, then on.');
    else if (s.flushMode) this.say('FLUSH MODE is on: the brew switch simply runs the pump. Tap STOP FLUSH MODE when you’re done.');
    else if (m.other === 'test') this.say('The machine is testing itself. Follow it on the screen.');
    else if (s.settings.pidOnly && m.brewing) this.say(cup < 1 ? 'The pump runs flat out, as it does on a standard machine.' : cup < 32 ? `${cup.toFixed(0)} grams in the glass. This build leaves the pump alone, so it won’t stop by itself.` : `${cup.toFixed(0)} grams. Turn the brew switch off.`);
    else if (s.scaleSource === 'none' && this.state === 'extraction' && cup > 30) this.say(`About ${cup.toFixed(0)} grams in the glass. This build has no scale, so turn the brew switch off yourself.`);
    else if (s.maintenanceAsk || (s.tank.ask && m.brewing)) this.say('The pump is waiting. The machine has a question for you: answer it on the screen.');
    else if (s.tank.ask) this.say('The question about the tank stays on the screen until you answer it.');
    else if (s.steam.state !== 'off') this.#steam(m, s);
    else switch (this.state) {
      case 'idle': this.say(shot?.done ? 'The last drips are falling.' : s.temperatureC < s.targetTempC - 1.6 && s.temperatureC < 88 ? `Heating: ${s.temperatureC.toFixed(0)} °C of ${s.targetTempC}.` : `It’s at ${s.temperatureC.toFixed(0)} °C and ready. Turn the brew switch on.`); break;
      case 'hold': this.say('The pump waits a second or two while the scale zeroes itself.'); break;
      case 'preinfusion': this.say(shot?.first ? `First drops, after ${shot.first.toFixed(0)} seconds.` : `The soak: ${s.live.preinfusionPressureBar} bar, so the water spreads through the dry coffee.`); break;
      case 'bloom': this.say('Bloom: the pump is off, and the water soaks in.'); break;
      case 'extraction': this.say(aim > 0 && q > 4 && s.pumpPower > 245 && s.pressureBar < aim - 1 ? `The pump is flat out and can’t reach ${aim} bar. The water runs through too easily: grind finer.` : q < 2.5 ? `Now the pump goes for ${aim.toFixed(0)} bar.` : t > 24 && g < 12 ? 'Hardly anything is coming out. The grind is very fine.' : `${s.pressureBar.toFixed(0)} bar, and pouring ${clamp(this.picture.flow ?? 0, 0, 9).toFixed(1)} grams a second.`); break;
      case 'weightReached': this.say(`${Math.max(g, 0).toFixed(0)} grams. ${s.settings.valveRelay ? 'The machine stopped the shot by itself and let the pressure go. Turn the brew switch off.' : 'The machine stopped the pump by itself. Nothing lets the pressure go in this build, so it drips on for a bit. Turn the brew switch off.'}`); break;
    }
  }
}
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);
export { verdict };
