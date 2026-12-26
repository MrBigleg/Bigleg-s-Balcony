// All sound is WebAudio and only exists after "Enable sound".
export const A = {
  ctx: null, on: false, master: null, nbuf: null,
  enable() {
    if (this.ctx) { this.on = true; this.master.gain.value = 0.5; this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    this.ctx = new C();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    const n = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.nbuf = b; this.on = true;
  },
  disable() { this.on = false; if (this.master) this.master.gain.value = 0; },
  now() { return this.ctx ? this.ctx.currentTime : 0; },
  tone(f, t0, dur, type = 'square', vol = 0.1, f2 = null, dest = null) {
    if (!this.on) return null;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    t0 = Math.max(t0 || c.currentTime, c.currentTime);
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.004);
    g.gain.setValueAtTime(vol, t0 + Math.max(0.005, dur - 0.012)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    o.connect(g); g.connect(dest || this.master); o.start(t0); o.stop(t0 + dur + 0.02);
    return o;
  },
  noise(t0, dur, vol = 0.1, freq = 2000, q = 1, type = 'bandpass') {
    if (!this.on) return null;
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    t0 = Math.max(t0 || c.currentTime, c.currentTime);
    s.buffer = this.nbuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.003);
    g.gain.setValueAtTime(vol, t0 + Math.max(0.004, dur - 0.01)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0, Math.random()); s.stop(t0 + dur + 0.02);
    return f;
  },
  click(t0, vol = 0.2) { this.noise(t0, 0.012, vol, 900, 0.7, 'lowpass'); },
  // long-running hum for the monitor; returns a stop function
  hum() {
    if (!this.on || this._hum) return;
    const c = this.ctx, g = c.createGain(); g.gain.value = 0; g.connect(this.master);
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 50;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 15625;
    const g2 = c.createGain(); g2.gain.value = 0.012;
    o1.connect(lp); lp.connect(g); o2.connect(g2); g2.connect(g);
    o1.start(); o2.start();
    g.gain.linearRampToValueAtTime(0.05, c.currentTime + 1.2);
    this._hum = g;
  },
  crtOn() {
    if (!this.on) return;
    const t = this.now();
    this.click(t, 0.5); this.tone(60, t, 0.5, 'sine', 0.25, 30);
    this.noise(t + 0.02, 0.5, 0.05, 6000, 0.5, 'highpass');
    this.hum();
  },
};
