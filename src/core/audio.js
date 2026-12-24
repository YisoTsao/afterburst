/* Procedural sound: a gong-and-drum band, firecrackers, and a pentatonic run that climbs with every monster caught */
(function () {
  'use strict';
  const PN = globalThis.PN, PENTA = [0, 2, 4, 7, 9];
  let AC = null, master, music, sfx, buf, next = 0, n16 = 0; const last = {};
  const gate = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };
  const f = (i, oct) => 146.83 * (oct || 1) * Math.pow(2, (Math.floor(i / 5) * 12 + PENTA[((i % 5) + 5) % 5]) / 12);
  const A = PN.audio = {
    muted: false, heat: 0, boss: false, calm: true,
    start() {
      if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
      try {
        AC = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        master = AC.createGain(); const c = AC.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 6; master.connect(c); c.connect(AC.destination);
        music = AC.createGain(); sfx = AC.createGain(); music.connect(master); sfx.connect(master);
        buf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this.apply();
      } catch (e) { AC = null; }
    },
    apply() { if (!AC) return; const s = PN.save.data.settings; master.gain.value = this.muted ? 0 : 0.7; music.gain.value = s.music * 0.8; sfx.gain.value = s.sfx; },
    suspend(on) { if (AC) on ? AC.suspend() : AC.resume(); },
    tone(fr, dur, type, vol, to, at, out) {
      if (!AC) return; const t = at || AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out || sfx); o.start(t); o.stop(t + dur + 0.03);
    },
    noise(dur, vol, fr, to, type, at, out, q) {
      if (!AC) return; const t = at || AC.currentTime, s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain();
      s.buffer = buf; b.type = type || 'bandpass'; b.Q.value = q || 0.8; b.frequency.setValueAtTime(fr, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(out || sfx); s.start(t, Math.random() * 0.6, dur + 0.05);
    },
    gong(vol, base, at, out) { for (const [m, v, d] of [[1, 1, 1.7], [1.48, 0.6, 1.2], [2.09, 0.5, 0.9], [2.93, 0.3, 0.6], [4.2, 0.16, 0.35]]) this.tone(base * m * 1.03, d, 'sine', vol * v, base * m, at, out); this.noise(0.25, vol * 0.5, 3200, 900, 'bandpass', at, out); },
    drum(vol, fr, at, out) { this.tone(fr, 0.26, 'sine', vol, fr * 0.42, at, out); this.noise(0.05, vol * 0.4, 900, 300, 'bandpass', at, out); },
    clash(vol, at, out) { this.noise(0.13, vol, 6200, 4200, 'bandpass', at, out, 1.6); this.tone(1240, 0.12, 'square', vol * 0.1, 1180, at, out); },
    pluck(i, oct, vol, at, out) { this.tone(f(i, oct), 0.34, 'triangle', vol, 0, at, out); this.tone(f(i, oct) * 2.01, 0.12, 'square', vol * 0.16, 0, at, out); },
    run(list, gap, oct, vol) { if (AC) list.forEach((i, k) => this.pluck(i, oct, vol, AC.currentTime + k * gap)); },
    ui(big) { if (big) { this.start(); if (AC) { this.gong(0.2, 190); this.run([0, 2, 4, 5], 0.06, 4, 0.12); } } else this.tone(620, 0.08, 'triangle', 0.13, 820); },
    handle(e, S) {
      if (!AC) return;
      switch (e.t) {
        case 'crack': if (gate('crack', 17)) { const v = 0.24 + Math.min(0.22, e.k * 0.004); this.noise(0.045, v, 2600 + Math.random() * 2600, 700, 'bandpass', 0, 0, 0.6); if (e.k % 3 === 0) this.tone(210 + Math.random() * 90, 0.07, 'square', v * 0.32, 60); } break;
        case 'kill': if (gate('kill', 26)) this.pluck(Math.min(24, e.n - 1), 2, 0.2); break;
        case 'boom': if (gate('boom', 40)) { const b = Math.min(1, e.r / 150); if (e.kind === 'drum') { this.drum(0.9, 150); this.gong(0.24, 130); } else { this.tone(150, 0.3 + b * 0.5, 'sine', 0.24 + b * 0.55, 32); this.noise(0.16 + b * 0.5, 0.16 + b * 0.38, 1500, 90, 'lowpass'); } } break;
        case 'hearth': this.gong(0.3, 165); this.tone(110, 0.8, 'sine', 0.75, 28); this.noise(0.7, 0.42, 2200, 90, 'lowpass'); this.run([0, 2, 4, 5, 7], 0.045, 4, 0.13); break;
        case 'loop': this.run([4, 7], 0.05, 4, 0.13); break;
        case 'ignite': this.noise(0.24, 0.2, 1800, 7000, 'highpass'); break;
        case 'fizzle': this.noise(0.5, 0.24, 5000, 600, 'bandpass'); break;
        case 'rocket': if (gate('rocket', 60)) { this.tone(500, 0.36, 'sawtooth', 0.045, 1900); this.noise(0.3, 0.07, 2500, 6000); } break;
        case 'coin': if (gate('coin', 45)) this.tone(1568, 0.09, 'triangle', 0.055, 2093); break;
        case 'nibble': if (gate('nib', 70)) this.noise(0.04, 0.17, 1500, 600); break;
        case 'aim': this.tone(330, 0.12, 'square', 0.08); this.tone(330, 0.12, 'square', 0.08, 0, AC.currentTime + 0.18); break;
        case 'roar': case 'boss': this.tone(105, 1, 'sawtooth', 0.26, 55); this.noise(0.9, 0.24, 500, 160); if (e.t === 'boss') { this.boss = true; this.gong(0.4, 98); } break;
        case 'wall': case 'land': this.tone(95, 0.55, 'sine', 0.85, 28); this.noise(0.4, 0.4, 700, 80, 'lowpass'); break;
        case 'bosshit': if (gate('bh', 70)) this.tone(260, 0.08, 'square', 0.07, 160); break;
        case 'hurt': this.tone(240, 0.45, 'sawtooth', 0.24, 60); this.noise(0.3, 0.3, 900, 200); break;
        case 'heal': this.run([0, 4, 7, 9], 0.08, 4, 0.18); break;
        case 'bump': this.tone(240, 0.2, 'triangle', 0.2, 120); break;
        case 'splash': this.noise(0.3, 0.2, 2400, 500); break;
        case 'settle': if (e.tier >= 1) { this.gong(0.09 + e.tier * 0.03, 200 + e.tier * 14); this.run([0, 2, 4, 5, 7, 9].slice(0, 2 + e.tier), 0.06, 4, 0.15); } break;
        case 'formation': this.clash(0.14); this.clash(0.14, AC.currentTime + 0.14); this.drum(0.4, 120, AC.currentTime + 0.28); break;
        case 'bossdown': this.boss = false; this.gong(0.5, 110); this.tone(90, 1.3, 'sine', 0.9, 24); this.noise(1.2, 0.5, 2600, 80, 'lowpass'); break;
        case 'won': this.run([0, 2, 4, 5, 4, 5, 7, 9, 10, 12], 0.12, 4, 0.2); break;
        case 'lost': this.boss = false; this.run([7, 5, 4, 2, 0], 0.17, 2, 0.2); break;
      }
    },
    shell() { if (AC && gate('shell', 90)) { this.tone(130, 0.5, 'sine', 0.2, 38); this.noise(0.8, 0.09, 5200, 1500, 'bandpass'); } },
    tick() {
      if (!AC || AC.state !== 'running') return;
      const d = 60 / (this.calm ? 104 : this.boss ? 148 : 134) / 4, now = AC.currentTime; if (next < now) next = now + 0.04;
      const tune = [[4, , , 5, 7, , 5, 4, 2, , 4, , 0, , , ,], [2, , 4, 5, 4, , 2, 0, 2, , , , -1, , , ,], [4, , , 5, 7, , 9, 10, 9, , 7, , 5, , 7, ,], [9, , 7, 5, 4, , 5, 2, 0, , , , 0, , , ,]];
      while (next < now + 0.18) {
        const s = n16 % 16, bar = (n16 >> 4) % 4, h = this.heat, m = tune[bar][s];
        if (m !== undefined && ((n16 >> 6) % 2 === 0 || this.calm || h > 0.6)) { this.pluck(m, this.calm ? 2 : 4, this.calm ? 0.085 : 0.07, next, music); if (h > 0.5) this.tone(f(m, 2), 0.2, 'sawtooth', 0.022, 0, next, music); }
        if (s % 8 === 0) this.tone(f([0, 3, 1, 0][bar], 0.5), 0.4, 'triangle', 0.17, 0, next, music);
        if (!this.calm) {
          if ([0, 3, 6, 8, 11, 14].includes(s)) this.drum((s % 8 ? 0.2 : 0.36) * (0.6 + h * 0.5), s % 8 ? 150 : 105, next, music);
          if (s === 4 || s === 12) this.clash(0.07 + h * 0.09, next, music);
          if (h > 0.45 && (s === 10 || s === 15)) this.clash(0.06, next, music);
          if (s === 0 && bar === 0) this.gong(0.07 + h * 0.05, 175, next, music);
          if (this.boss && s % 2 === 0) this.drum(0.22, 78, next, music);
        }
        n16++; next += d;
      }
    }
  };
})();
