// What the machine sounds like, made here from nothing: the pump, the buzzer, the valve letting the pressure go, a click for the switch.
export class Sound {
  constructor() { this.on = false; }
  /** Browsers only allow sound after a tap, so this is called from one */
  start() {
    if (this.a) { this.a.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = this.a = new A(), all = this.all = a.createGain(); all.gain.value = this.on ? 1 : 0; const lid = a.createDynamicsCompressor(); all.connect(lid).connect(a.destination);
    const n = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * 0.6 + w * 0.4; d[i] = b; } this.noise = n;
    // the pump: a buzz with a rattle in it, through the case it sits in
    const buzz = a.createOscillator(), low = a.createOscillator(), shape = a.createWaveShaper(), box = a.createBiquadFilter(), top = a.createBiquadFilter(), hiss = a.createBufferSource(), hissTo = a.createGain(), beat = a.createGain(), pump = this.pump = a.createGain();
    buzz.type = 'sawtooth'; buzz.frequency.value = 100; low.type = 'square'; low.frequency.value = 50; const c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.2); shape.curve = c; box.type = 'bandpass'; box.frequency.value = 330; box.Q.value = 0.7; top.type = 'lowpass'; top.frequency.value = 1500; hiss.buffer = n; hiss.loop = true; hissTo.gain.value = 0.16; pump.gain.value = 0; this.box = box;
    const lg = a.createGain(); lg.gain.value = 0.5; buzz.connect(shape); low.connect(lg).connect(shape); shape.connect(box).connect(top).connect(beat); hiss.connect(hissTo).connect(beat); low.connect(beat.gain); beat.gain.value = 0.7; beat.connect(pump).connect(all); buzz.start(); low.start(); hiss.start();
    // the buzzer
    const beep = a.createOscillator(), soft = a.createBiquadFilter(), buzzer = this.buzzer = a.createGain(); beep.type = 'square'; beep.frequency.value = 2350; soft.type = 'lowpass'; soft.frequency.value = 5200; buzzer.gain.value = 0; beep.connect(soft).connect(buzzer).connect(all); beep.start();
  }
  set(on) { this.on = on; if (this.a) { this.a.resume(); this.all.gain.setTargetAtTime(on ? 1 : 0, this.a.currentTime, 0.03); } }
  run(power, bar) { if (!this.a) return; const t = this.a.currentTime, p = Math.max(0, (power - 70) / 185); this.pump.gain.setTargetAtTime(p > 0 ? 0.03 + 0.10 * p : 0, t, 0.04); this.box.frequency.setTargetAtTime(300 + 26 * bar, t, 0.2); }      // it sounds harder the harder it pushes
  beep(on) { if (this.a) this.buzzer.gain.setTargetAtTime(on ? 0.05 : 0, this.a.currentTime, 0.004); }
  #burst(seconds, from, to, loud, type = 'bandpass') { if (!this.a) return; const a = this.a, t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; f.type = type; f.Q.value = 0.8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + seconds); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0008, t + seconds); s.connect(f).connect(g).connect(this.all); s.start(t, Math.random(), seconds + 0.05); }
  valve() { this.#burst(0.05, 1400, 500, 0.5); this.#burst(1.1, 5200, 1300, 0.22); }
  click() { this.#burst(0.035, 2600, 900, 0.55); }
  quiet() { if (!this.a) return; this.pump.gain.setTargetAtTime(0, this.a.currentTime, 0.03); this.buzzer.gain.setTargetAtTime(0, this.a.currentTime, 0.005); }
}
