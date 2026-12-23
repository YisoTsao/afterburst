/* Procedural audio: a 126 BPM layered score plus effects. Lit panes play notes, so a window is also a tune. */
(function () {
  'use strict';
  const AB = globalThis.AB, SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
  let AC = null, music, sfx, master, vac, vacG, vacF, noiseBuf, next = 0, stepN = 0;
  const last = {};
  const gate = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };

  const A = AB.audio = {
    muted: false, root: 87.31, intensity: 0.2, boss: false, duck: 1,
    start() {
      if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
      try {
        AC = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        master = AC.createGain(); const comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
        music = AC.createGain(); sfx = AC.createGain(); music.connect(master); sfx.connect(master);
        noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        vac = AC.createOscillator(); vac.type = 'sawtooth'; vac.frequency.value = 52;
        vacF = AC.createBiquadFilter(); vacF.type = 'lowpass'; vacF.frequency.value = 300; vacF.Q.value = 6;
        vacG = AC.createGain(); vacG.gain.value = 0; vac.connect(vacF); vacF.connect(vacG); vacG.connect(sfx); vac.start();
        this.apply();
      } catch (e) { AC = null; }
    },
    apply() {
      if (!AC) return;
      const s = AB.save.data.settings;
      master.gain.value = this.muted ? 0 : 0.6; music.gain.value = s.music; sfx.gain.value = s.sfx;
    },
    suspend(on) { if (AC) on ? AC.suspend() : AC.resume(); },
    tone(f, dur, type, vol, to, at, out) {
      if (!AC) return;
      const t = at || AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out || sfx); o.start(t); o.stop(t + dur + 0.03);
    },
    noise(dur, vol, f, to, type, at, out) {
      if (!AC) return;
      const t = at || AC.currentTime, s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain();
      s.buffer = noiseBuf; q.type = type || 'bandpass'; q.Q.value = 0.9; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(q); q.connect(g); g.connect(out || sfx); s.start(t, Math.random() * 0.5, dur + 0.05);
    },
    note(i, oct) { return this.root * (oct || 4) * Math.pow(2, SCALE[i % SCALE.length] / 12); },
    seq(list, gap, type, vol) { if (AC) list.forEach((f, i) => this.tone(f, 0.45, type, vol, 0, AC.currentTime + i * gap)); },
    ui(up) { this.tone(up ? 660 : 440, 0.12, 'triangle', 0.14, up ? 880 : 330); },
    hold(on, held) {
      if (!AC) return;
      vacG.gain.setTargetAtTime(on ? 0.05 : 0, AC.currentTime, 0.05);
      if (on) { vac.frequency.setTargetAtTime(52 + held * 1.2, AC.currentTime, 0.06); vacF.frequency.setTargetAtTime(300 + held * 7, AC.currentTime, 0.06); }
    },
    handle(e, S) {
      if (!AC) return;
      switch (e.t) {
        case 'kill': if (!e.silent && gate('kill', 32)) this.noise(0.1, 0.09, 3800, 1200, 'highpass'); break;
        // A reaction climbs the scale, one note per link, so a long one plays a run
        case 'blast': {
          const n = Math.min(24, e.link - 1), f = this.root * 4 * Math.pow(2, Math.floor(n / 5) * 12 / 12) * Math.pow(2, [0, 3, 5, 7, 10][n % 5] / 12);
          if (gate('note', 40)) { this.tone(Math.min(f, 4200), 0.4, 'triangle', e.echo ? 0.07 : 0.17); if (n > 9) this.tone(Math.min(f * 1.5, 5200), 0.3, 'sine', 0.05); }
          if (gate('thud', 70)) { this.tone(e.core ? 165 : 130 + n * 2, e.core ? 0.42 : 0.24, 'sine', e.core ? 0.6 : 0.34, 36); this.noise(e.core ? 0.35 : 0.2, e.core ? 0.34 : 0.17, e.color === 2 ? 2600 : 1100, 160); }
          break;
        }
        case 'milestone': this.seq([0, 3, 5].map((i) => this.note(i + e.tier, 4)), 0.05, 'triangle', 0.13 + e.tier * 0.03); break;
        case 'settle': if (e.n >= 6) this.seq([this.note(0, 4), this.note(3, 4), this.note(5, 4), this.note(5 + Math.min(4, e.n / 6 | 0), 4)], 0.055, 'triangle', 0.15); break;
        case 'dawn': this.tone(98, 1.6, 'sine', 0.7, 28); this.noise(1.3, 0.45, 300, 6000); this.seq([0, 2, 3, 5, 7, 9].map((i) => this.note(i, 8)), 0.05, 'sine', 0.16); this.seq([0, 3, 5].map((i) => this.note(i, 2)), 0, 'sawtooth', 0.06); break;
        case 'fling': this.noise(0.28, Math.min(0.46, 0.12 + e.n / 380 + (e.boost || 0) * 0.12), e.weapon === 'blue' ? 2600 : 1500, 380); this.tone(640 + (e.boost || 0) * 420, 0.3, 'sawtooth', 0.07, 90);
          break;
        case 'pane': if (gate('pane', 45)) { const n = e.pane.ring * 2 + e.pane.idx % 4; this.tone(this.note(n, 4), 0.9, 'sine', 0.13); if (e.locked) this.tone(this.note(n, 8), 1.2, 'sine', 0.08); } break;
        case 'eaten': this.noise(0.25, 0.2, 5000, 1400, 'highpass'); this.tone(300, 0.3, 'triangle', 0.14, 150); break;
        case 'break': this.noise(0.3, 0.3, 2600, 500); this.tone(230, 0.3, 'square', 0.1, 90); break;
        case 'hurt': this.tone(110, 0.6, 'square', 0.28, 40); this.noise(0.5, 0.36, 600, 100); break;
        case 'bounce': if (gate('bounce', 60)) this.tone(2637, 0.12, 'sine', 0.09); break;
        case 'warn': if (gate('warn', 300)) this.tone(196, 0.35, 'triangle', 0.13, 262); break;
        case 'boss': case 'night': case 'surge': this.tone(98, 1.1, 'sawtooth', 0.14, 65); this.noise(0.9, 0.16, 300, 90); break;
        case 'claspdown': case 'bossdown': this.tone(130, 0.7, 'sine', 0.6, 30); this.noise(0.7, 0.4, 1600, 120); break;
        case 'event': this.seq([this.note(3, 4), this.note(5, 4)], 0.12, 'triangle', 0.15); break;
        case 'floor': case 'won': this.seq([0, 2, 3, 5, 7, 8].map((i) => this.note(i, 4)), 0.1, 'triangle', 0.22); this.seq([0, 3, 5].map((i) => this.note(i, 2)), 0, 'sine', 0.2); break;
        case 'lost': this.tone(196, 1.4, 'triangle', 0.25, 49); break;
      }
    },
    tick() {
      if (!AC || AC.state !== 'running') return;
      const now = AC.currentTime, d = 60 / 126 / 4;
      if (next < now) next = now + 0.03;
      const bass = [0, -1, 0, -1, 3, -1, 0, -1, 5, -1, 3, -1, 7, -1, 10, 7], bells = [7, -1, 10, 12, -1, 10, 7, 5, 7, -1, 10, 12, 15, 12, 10, 7];
      while (next < now + 0.16) {
        const s = stepN % 16, bar = Math.floor(stepN / 16) % 4, I = this.intensity, lift = [1, 1, 0.8909, 1.1892][bar], f = (n) => this.root * lift * Math.pow(2, n / 12);
        if (s === 0) for (const n of [0, 7, 12]) this.tone(f(n) * 2, 1.9, 'sine', 0.035 + 0.02 * I, 0, next, music);        // organ pad
        if (I > 0.35 && s % 4 === 0) this.tone(125, 0.17, 'sine', 0.5 * I, 40, next, music);
        if (I > 0.5 && s % 4 === 2) this.noise(0.05, 0.09 * I, 7000, 0, 'highpass', next, music);
        if (I > 0.7 && s % 8 === 4) this.noise(0.14, 0.14 * I, 1900, 900, 'bandpass', next, music);
        if (I > 0.3 && bass[s] >= 0) this.tone(f(bass[s]), 0.2, 'triangle', 0.24 * I, 0, next, music);
        if (bells[s] >= 0 && (I < 0.3 ? s % 2 === 0 : I > 0.55)) this.tone(f(bells[s]) * 4, 0.35, 'sine', 0.035 + 0.03 * I, 0, next, music);
        if (this.boss && (s === 0 || s === 6 || s === 10)) this.tone(f(1), 0.32, 'sawtooth', 0.07, 0, next, music);
        stepN++; next += d;
      }
    }
  };
})();
