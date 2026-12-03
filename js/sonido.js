const Son = {
  ctx: null,
  maestro: null,
  activo() {
    const st = window.App && App.st;
    return !st || st.ajustes.sonido !== false;
  },
  volumen() {
    const st = window.App && App.st;
    return st && typeof st.ajustes.volumen === 'number' ? st.ajustes.volumen : 0.7;
  },
  ac() {
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      this.ctx = new A();
      this.maestro = this.ctx.createGain();
      this.maestro.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.maestro.gain.value = this.volumen();
    return this.ctx;
  },
  t(f, ini, dur, tipo, vol, f2) {
    const c = this.ac();
    if (!c) return;
    const t0 = c.currentTime + ini;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.15), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(this.maestro);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  },
  ruido(ini, dur, vol, frec) {
    const c = this.ac();
    if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const b = c.createBuffer(1, n, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource();
    s.buffer = b;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = frec || 1600;
    const g = c.createGain();
    g.gain.value = vol || 0.06;
    s.connect(f);
    f.connect(g);
    g.connect(this.maestro);
    s.start(c.currentTime + ini);
  },
  play(nombre, x) {
    if (!this.activo()) return;
    const f = this.sonidos[nombre];
    if (!f) return;
    try { f.call(this, x); } catch (e) {}
  },
  sonidos: {
    tap() { this.t(760, 0, 0.05, 'triangle', 0.06); },
    abrir() { this.t(520, 0, 0.09, 'sine', 0.07, 820); },
    ok() {
      this.t(784, 0, 0.14, 'sine', 0.2);
      this.t(1175, 0.09, 0.28, 'sine', 0.2);
      this.t(1568, 0.09, 0.28, 'triangle', 0.04);
    },
    mal() {
      this.t(233, 0, 0.2, 'square', 0.05, 196);
      this.t(175, 0.13, 0.32, 'square', 0.05, 147);
    },
    error() { this.t(180, 0, 0.18, 'triangle', 0.12, 120); },
    combo(n) {
      const base = 620 * Math.pow(2, Math.min(n || 1, 14) / 12);
      this.t(base, 0, 0.09, 'triangle', 0.1);
      this.t(base * 1.5, 0.07, 0.18, 'sine', 0.1);
    },
    fin() {
      [523, 659, 784, 1047].forEach((f, i) => this.t(f, i * 0.11, 0.26, 'triangle', 0.14));
      [523, 659, 784].forEach(f => this.t(f, 0.5, 0.8, 'sine', 0.07));
      this.t(1568, 0.5, 0.8, 'sine', 0.05);
    },
    gema() {
      this.t(1319, 0, 0.08, 'square', 0.04);
      this.t(1976, 0.07, 0.2, 'square', 0.04);
    },
    corazon() {
      this.t(523, 0, 0.12, 'sine', 0.13, 392);
      this.t(330, 0.1, 0.32, 'sine', 0.11, 220);
    },
    logro() {
      [392, 523, 659, 784, 1047].forEach((f, i) => this.t(f, i * 0.08, 0.32, 'triangle', 0.12));
      this.t(1568, 0.42, 0.6, 'sine', 0.06);
    },
    racha() {
      this.ruido(0, 0.5, 0.05, 900);
      this.t(220, 0, 0.5, 'sawtooth', 0.03, 880);
      this.t(1047, 0.42, 0.4, 'sine', 0.14);
      this.t(1319, 0.54, 0.6, 'sine', 0.12);
    },
    cofre() {
      this.ruido(0, 0.28, 0.08, 2200);
      [784, 988, 1175, 1568, 1976].forEach((f, i) => this.t(f, 0.22 + i * 0.07, 0.22, 'sine', 0.1));
    },
    run() { this.t(440, 0, 0.08, 'triangle', 0.07, 660); },
    tecla() { this.t(1400, 0, 0.02, 'square', 0.012); }
  }
};
