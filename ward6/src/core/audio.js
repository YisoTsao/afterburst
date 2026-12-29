/* Procedural sound: a gong-and-drum band, firecrackers, spells, and a pentatonic pluck for the falling crowd */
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
        if(PN.ward && globalThis.templeTrack) {
          const raw=Uint8Array.from(atob(globalThis.templeTrack), c=>c.charCodeAt(0))
          AC.decodeAudioData(raw.buffer,b=>{this.temple=b},()=>{})
        }
      } catch (e) { AC = null; }
    },
    levels: null,   // V3 brings its own volumes
    apply() { if (!AC) return; const s = this.levels || PN.save.data.settings; master.gain.value = this.muted ? 0 : 0.7; music.gain.value = s.music * 0.8; sfx.gain.value = s.sfx; },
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
        case 'kill': if (gate('kill', 48)) this.pluck((e.n >> 2) % 20, 2, 0.12); if (e.type === 'giant') { this.gong(0.4, 120); this.noise(1, 0.5, 2000, 80, 'lowpass'); } break;
        case 'boom':
          if (e.kind === 'rocket') { if (gate('boom', 65)) { this.tone(170, 0.2, 'sine', 0.24, 45); this.noise(0.17, 0.17, 1700, 160, 'lowpass'); } break; }
          if (e.kind === 'bang') { if (gate('bang', 45)) { this.tone(190 + Math.min(12, e.n) * 22, 0.24, 'square', 0.12, 50); this.tone(130, 0.35, 'sine', 0.4, 34); this.noise(0.24, 0.26, 2600, 140, 'lowpass'); } break; }
          if (e.kind === 'ult') { if (gate('ultb', 55)) { this.tone(120 + Math.random() * 50, 0.45, 'sine', 0.42, 30); this.noise(0.4, 0.3, 2400, 90, 'lowpass'); this.noise(0.6, 0.05, 6500, 2500); } break; }
          if (gate('boomb', 60)) { const b = e.kind === 'tail' ? 1 : 0.45; this.tone(150, 0.3 + b * 0.5, 'sine', 0.3 + b * 0.5, 30); this.noise(0.2 + b * 0.5, 0.2 + b * 0.35, 1500, 90, 'lowpass'); } break;
        case 'bolt': if (gate('bolt', 90)) { this.noise(0.09, 0.32, 5200, 1400, 'highpass'); this.noise(0.45, 0.2, 900, 90, 'lowpass', AC.currentTime + 0.03); } break;
        case 'bee': if (gate('bee', 200)) for (let i = 0; i < 6; i++) this.noise(0.09, 0.07, 2600 + i * 320, 5200, 'bandpass', AC.currentTime + i * 0.022, 0, 3); break;
        case 'fountain': if (gate('fount', 400)) this.noise(1.6, 0.09, 3600, 6400, 'highpass'); break;
        case 'dragon': if (gate('dragon', 300)) { this.tone(190, 1.1, 'sawtooth', 0.09, 420); this.noise(2, 0.17, 500, 1500, 'bandpass'); } break;
        case 'gong': if (gate('gong', 200)) this.gong(0.13 + e.k * 0.02, 210 - e.k * 8); break;
        case 'ult': this.gong(0.55, 98); this.tone(70, 1.4, 'sawtooth', 0.2, 140); this.noise(1.2, 0.4, 400, 7000, 'bandpass'); this.run([0, 2, 4, 5, 7, 9, 10, 12], 0.045, 4, 0.17); break;
        case 'ultend': this.gong(0.6, 88); this.tone(100, 1.6, 'sine', 0.95, 22); this.noise(1.5, 0.55, 2600, 70, 'lowpass'); this.run([12, 10, 9, 7, 9, 12, 14], 0.06, 4, 0.16); break;
        case 'dash': this.noise(0.42, 0.42, 700, 5200, 'bandpass', 0, 0, 1.4); this.tone(180, 0.35, 'sawtooth', 0.13, 760); break;
        case 'dashend': this.tone(130, 0.5, 'sine', 0.6, 32); this.noise(0.35, 0.34, 2200, 110, 'lowpass'); break;
        case 'vortex': this.tone(60, 2.4, 'sawtooth', 0.16, 190); this.tone(91, 2.4, 'triangle', 0.24, 280); this.noise(2.3, 0.26, 260, 2600, 'bandpass', 0, 0, 2.2); break;
        case 'collapse': this.gong(0.45, 74); this.tone(95, 1.5, 'sine', 1, 20); this.noise(1.3, 0.55, 3200, 60, 'lowpass'); this.run([12, 9, 7, 4], 0.05, 4, 0.15); break;
        case 'pounce': this.drum(0.34, 120); this.noise(0.18, 0.16, 1500, 160, 'lowpass'); break;
        case 'feather': if (gate('feather', 260)) this.noise(0.4, 0.14, 900, 3200, 'bandpass'); break;
        case 'quake': this.tone(82, 0.6, 'sine', 0.42, 30); this.noise(0.3, 0.18, 500, 80, 'lowpass'); break;
        case 'horn': if (gate('horn', 400)) this.tone(1320, 0.3, 'triangle', 0.05, 1760); break;
        case 'block': this.gong(0.3, 240); this.noise(0.25, 0.2, 3000, 900, 'bandpass'); break;
        case 'beat': this.drum(0.95, 84 - e.i * 8); this.tone(70, 0.9, 'sine', 0.8, 26); this.noise(0.4, 0.3, 900, 70, 'lowpass'); break;
        case 'relic': this.run([0, 4, 7, 12, 14], 0.06, 4, 0.2); if (e.kind === 'bowl') this.gong(0.35, 196); break;
        case 'mastery': this.run([4, 7, 9, 12], 0.07, 4, 0.2); break;
        case 'giantwarn': case 'bosswarn': for (let i = 0; i < 3; i++) this.drum(0.6, e.t === 'giantwarn' ? 96 : 76, AC.currentTime + i * 0.26); this.tone(e.t === 'giantwarn' ? 110 : 82, 0.9, 'sawtooth', 0.14, 60); break;
        case 'landmark': this.run(e.kind === 'squad' ? [7, 4, 7, 4] : [0, 4, 7, 9, 12], 0.07, 4, 0.2); if (e.kind === 'relics') this.gong(0.3, 196); break;
        case 'bell': if (gate('bell', 900)) this.gong(0.07, 392); break;
        case 'grace': case 'node': this.run([0, 4, 7, 9].map((v) => v + (e.i || e.n || 0)), 0.05, 4, 0.18); this.gong(0.16, 262); break;
        case 'lamplit': this.noise(0.5, 0.26, 500, 2600, 'bandpass'); this.run([2, 5, 9], 0.06, 2, 0.16); break;
        case 'lampout': this.tone(420, 0.5, 'triangle', 0.14, 110); this.noise(0.5, 0.12, 2600, 500, 'bandpass'); break;
        case 'pickup': this.run([5 + e.n, 7 + e.n], 0.05, 4, 0.16); break;
        case 'offering': this.gong(0.2 + e.n * 0.06, 220 - e.n * 14); this.run([0, 2, 4, 5, 7, 9].slice(0, e.n + 1), 0.05, 4, 0.18); this.tone(110, 0.7, 'sine', 0.25 + e.n * 0.1, 28); break;
        case 'fumble': case 'chairdown': this.tone(300, 0.4, 'sawtooth', 0.12, 70); this.drum(0.5, 80); break;
        case 'figure': this.gong(0.45, 130); this.run([0, 4, 7, 9, 12, 14], 0.05, 4, 0.2); this.tone(100, 1.1, 'sine', 0.8, 24); this.noise(0.9, 0.4, 2600, 80, 'lowpass'); break;
        case 'goaldone': this.gong(0.5, 98); this.gong(0.3, 196, AC.currentTime + 0.2); this.run([0, 2, 4, 5, 7, 9, 10, 12, 14], 0.07, 4, 0.22); break;
        case 'surprise': for (let i = 0; i < 4; i++) this.drum(0.5, i % 2 ? 130 : 96, AC.currentTime + i * 0.14); this.run(e.kind === 'fever' ? [0, 4, 7, 12, 14, 16] : [7, 5, 7], 0.08, 4, 0.18); break;
        case 'caught': this.run([7, 9, 12, 14, 16], 0.05, 4, 0.2); this.gong(0.25, 262); break;
        case 'drumbeat': if (gate('dbeat', 240)) this.drum(0.22, 140); break;
        case 'pair': this.gong(0.5, 131); this.run([0, 4, 7, 9, 12, 16], 0.08, 4, 0.24); this.clash(0.2); break;
        case 'rage': this.tone(120, 1.2, 'sawtooth', 0.3, 48); this.gong(0.4, 82); break;
        case 'shellhit': this.gong(0.35, 330); this.clash(0.25); break;
        case 'shellbreak': this.gong(0.5, 175); this.noise(0.6, 0.4, 6000, 900, 'bandpass'); break;
        case 'spray': this.noise(0.4, 0.2, 2800, 600); break;
        case 'surrounded': if (e.on) { this.tone(200, 0.35, 'square', 0.09, 120); this.drum(0.4, 90); } break;
        case 'fall': if (gate('fall', 130)) this.tone(1500, 0.24, 'sine', 0.035, 500); break;
        case 'levelup': this.run([0, 2, 4, 7], 0.055, 4, 0.18); break;
        case 'awaken': this.gong(0.4, 150); this.run([0, 4, 7, 9, 12, 14], 0.07, 4, 0.22); break;
        case 'foelevel': if (e.n > 1) { this.drum(0.5, 110); this.drum(0.5, 90, AC.currentTime + 0.16); } break;
        case 'hearth': this.gong(0.3, 165); this.tone(110, 0.8, 'sine', 0.75, 28); this.noise(0.7, 0.42, 2200, 90, 'lowpass'); this.run([0, 2, 4, 5, 7], 0.045, 4, 0.13); break;
        case 'loop': this.run([4, 7], 0.05, 4, 0.13); break;
        case 'ignite': this.noise(0.24, 0.2, 1800, 7000, 'highpass'); break;
        case 'coin': if (gate('coin', 145)) this.tone(1568, 0.09, 'triangle', 0.055, 2093); break;
        case 'aim': this.tone(330, 0.12, 'square', 0.08); this.tone(330, 0.12, 'square', 0.08, 0, AC.currentTime + 0.18); break;
        case 'roar': case 'boss': this.tone(105, 1, 'sawtooth', 0.26, 55); this.noise(0.9, 0.24, 500, 160); if (e.t === 'boss') { this.boss = true; this.gong(0.4, 98); } break;
        case 'strike': if (gate('strike', 90)) { this.tone(120, 0.4, 'sine', 0.5, 34); this.noise(0.3, 0.26, 1400, 110, 'lowpass'); } break;
        case 'split': if (gate('split', 90)) { this.tone(80, 0.6, 'sine', 0.75, 26); this.noise(0.5, 0.42, 1100, 80, 'lowpass'); } break;
        case 'crackle': this.noise(0.9, 0.18, 200, 1800, 'bandpass'); this.drum(0.5, 70); break;
        case 'breath': this.noise(2.5, 0.34, 500, 1500, 'bandpass', 0, 0, 1.2); this.tone(90, 2.5, 'sawtooth', 0.14, 70); break;
        case 'sweep': case 'pull': this.tone(e.t === 'pull' ? 70 : 180, e.t === 'pull' ? 2.2 : 0.9, 'sawtooth', 0.18, e.t === 'pull' ? 230 : 420); this.noise(e.t === 'pull' ? 2.2 : 0.9, 0.2, 300, 2400, 'bandpass'); break;
        case 'rain': case 'cross': this.tone(330, 0.12, 'square', 0.08); this.tone(247, 0.2, 'square', 0.08, 0, AC.currentTime + 0.16); break;
        case 'shock': this.noise(0.8, 0.22, 900, 200, 'bandpass'); break;
        case 'wall': case 'land': this.tone(95, 0.55, 'sine', 0.85, 28); this.noise(0.4, 0.4, 700, 80, 'lowpass'); break;
        case 'hurt': if (gate('hurt', 220)) { this.tone(240, 0.3, 'sawtooth', 0.17, 70); this.noise(0.2, 0.2, 900, 200); } break;
        case 'heal': this.run([0, 4, 7, 9], 0.08, 4, 0.18); break;
        case 'spit': if (gate('spit', 200)) this.noise(0.2, 0.1, 2400, 700); break;
        case 'giant': this.tone(80, 0.9, 'sawtooth', 0.24, 45); this.gong(0.3, 110); break;
        case 'bossdown': this.boss = false; this.gong(0.5, 110); this.tone(90, 1.3, 'sine', 0.9, 24); this.noise(1.2, 0.5, 2600, 80, 'lowpass'); break;
        case 'won': this.run([0, 2, 4, 5, 4, 5, 7, 9, 10, 12], 0.12, 4, 0.2); break;
        case 'lost': this.boss = false; this.run([7, 5, 4, 2, 0], 0.17, 2, 0.2); break;
      }
    },
    shell() { if (AC && gate('shell', 90)) { this.tone(130, 0.5, 'sine', 0.2, 38); this.noise(0.8, 0.09, 5200, 1500, 'bandpass'); } },
    tick() {
      if (!AC || AC.state !== 'running') return;
      const z=PN.live===3 ? this.zone??0 : 0, temple=PN.live===3&&this.zone===0&&PN.music.scene==='temple'&&!this.calm&&!this.boss&&this.temple
      if(temple&&!this.loop){
        const v=this.loop=AC.createBufferSource(),g=this.trackGain=AC.createGain()
        v.buffer=temple;v.loop=true;g.gain.value=0;v.connect(g);g.connect(music);v.start()
      }
      if(this.loop&&this.playTemple!==!!temple){this.playTemple=!!temple;this.trackGain.gain.setTargetAtTime(temple?.72:0,AC.currentTime,.15)}
      if(temple)return
      const scene=PN.live===3?PN.music?.scene:null; if(scene!==this.scene){ this.scene=scene; n16=0 }
      const d = 60 / (scene==='rage'?168:scene==='giant'?142:this.calm ? 96 : this.boss ? 148 : [134,128,114,138,124,144,108,142][z]) / 4, now = AC.currentTime; if (next < now) next = now + 0.04;
      const tune = [[4, , , 5, 7, , 5, 4, 2, , 4, , 0, , , ,], [2, , 4, 5, 4, , 2, 0, 2, , , , -1, , , ,], [4, , , 5, 7, , 9, 10, 9, , 7, , 5, , 7, ,], [9, , 7, 5, 4, , 5, 2, 0, , , , 0, , , ,]];
      while (next < now + 0.18) {
        const s = n16 % 16, bar = (n16 >> 4) % 4, h = scene==='rage'?1:scene==='giant'?Math.max(.65,this.heat):this.heat, m = scene?PN.music.note(bar,s):tune[(bar+(this.calm?0:z))%4][s];
        if (m !== undefined && (scene || (n16 >> 6) % 2 === 0 || this.calm || h > 0.6)) { this.pluck(m+(this.calm?0:[0,1,-2,2,0,3,-3,1][z]), this.calm ? 2 : 4, this.calm ? 0.085 : 0.07, next, music); if (h > 0.5) this.tone(f(m, 2), 0.2, 'sawtooth', 0.022, 0, next, music); }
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
