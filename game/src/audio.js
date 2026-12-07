// audio.js — every sound in Mothlight Harbor is synthesized with WebAudio:
// a slow music-box waltz over rain and harbour water, plus one-shot effects
// for footsteps, pickups, locks, splashes and the great lantern catching.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.step = 0;
  }

  ensureStarted() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.startRainAndWaves();
    this.scheduleMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  }

  noiseBuffer(seconds) {
    const rate = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, rate * seconds, rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  startRainAndWaves() {
    const ctx = this.ctx;
    const rain = ctx.createBufferSource();
    rain.buffer = this.noiseBuffer(2); rain.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass'; rainFilter.frequency.value = 2600; rainFilter.Q.value = 0.4;
    const rainGain = ctx.createGain(); rainGain.gain.value = 0.016;
    rain.connect(rainFilter).connect(rainGain).connect(this.master);
    rain.start();
    const waves = ctx.createBufferSource();
    waves.buffer = this.noiseBuffer(3); waves.loop = true;
    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass'; waveFilter.frequency.value = 420;
    const waveGain = ctx.createGain(); waveGain.gain.value = 0.05;
    const swell = ctx.createOscillator(); swell.frequency.value = 0.09;
    const swellDepth = ctx.createGain(); swellDepth.gain.value = 0.028;
    swell.connect(swellDepth).connect(waveGain.gain);
    waves.connect(waveFilter).connect(waveGain).connect(this.master);
    waves.start(); swell.start();
  }

  pluck(freq, when, gain = 0.07, decay = 1.6) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.value = freq;
    const overtone = ctx.createOscillator(); overtone.type = 'sine'; overtone.frequency.value = freq * 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gain, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    const og = ctx.createGain(); og.gain.value = 0.25;
    osc.connect(g); overtone.connect(og).connect(g); g.connect(this.master);
    osc.start(when); overtone.start(when);
    osc.stop(when + decay + 0.1); overtone.stop(when + decay + 0.1);
  }

  scheduleMusic() {
    // A wistful music-box waltz in D: melody notes over a soft bass pulse.
    const melody = [587.33, 0, 739.99, 880, 0, 739.99, 659.25, 0, 587.33, 493.88, 0, 587.33,
      440, 0, 493.88, 587.33, 0, 0, 739.99, 0, 659.25, 587.33, 0, 0];
    const bass = [146.83, 220, 196, 220];
    const tick = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + 0.05;
      const note = melody[this.step % melody.length];
      if (note) this.pluck(note, now, 0.055, 1.9);
      if (this.step % 6 === 0) this.pluck(bass[(this.step / 6 | 0) % bass.length], now, 0.06, 2.6);
      this.step++;
      this.musicTimer = setTimeout(tick, 460);
    };
    tick();
  }

  tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
    if (!this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(this.master);
    osc.start(now); osc.stop(now + dur + 0.05);
  }

  burst(dur, filterFreq, gain = 0.1, type = 'lowpass') {
    if (!this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuffer(dur + 0.1);
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(now); src.stop(now + dur + 0.1);
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    switch (name) {
      case 'click': this.tone(840, 0.06, 'sine', 0.04); break;
      case 'step': this.burst(0.07, 700, 0.025); break;
      case 'pickup': this.pluck(880, now, 0.07, 0.7); this.pluck(1318.5, now + 0.09, 0.06, 0.9); break;
      case 'unlock': this.burst(0.08, 2400, 0.09, 'highpass'); setTimeout(() => this.tone(196, 0.18, 'square', 0.035), 90); break;
      case 'door': this.tone(110, 0.5, 'sawtooth', 0.025, 82); this.burst(0.3, 500, 0.04); break;
      case 'splash': this.burst(0.55, 1100, 0.12); this.tone(320, 0.3, 'sine', 0.03, 140); break;
      case 'clink': this.tone(2093, 0.25, 'sine', 0.05); this.tone(2637, 0.2, 'sine', 0.035); break;
      case 'pour': this.burst(0.9, 900, 0.07, 'bandpass'); break;
      case 'strike': this.burst(0.12, 4200, 0.12, 'highpass'); break;
      case 'flame': this.burst(1.2, 600, 0.09); this.pluck(587.33, now + 0.15, 0.08, 2.4); break;
      case 'crank': for (let i = 0; i < 5; i++) setTimeout(() => this.burst(0.06, 1800, 0.07, 'bandpass'), i * 170); break;
      case 'gull': this.tone(1560, 0.22, 'sine', 0.025, 1180); setTimeout(() => this.tone(1490, 0.2, 'sine', 0.02, 1100), 260); break;
      case 'horn': this.tone(174.61, 1.6, 'sawtooth', 0.05); this.tone(261.63, 1.6, 'sine', 0.045); break;
      case 'win': [587.33, 739.99, 880, 1174.66].forEach((f, i) => this.pluck(f, now + i * 0.22, 0.09, 2.6)); break;
      case 'no': this.tone(233, 0.16, 'triangle', 0.05, 196); break;
    }
  }
}
