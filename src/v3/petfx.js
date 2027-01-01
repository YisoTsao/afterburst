/* 劈哩啪年 V3: what the four beasts look and sound like (their rules are in pets.js). Whatever a beast has in store can be read off the
   street: how full the lion is, how often the phoenix can still lift her, how many shells stand round her, whom the qilin has marked.
   Built from the pools, films and grand pieces that are there already; only the shell, the mark and the egg are new pictures. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, K = PN.K3, T = PN.TINTS, TAU = Math.PI * 2, F = PN.Fx3.prototype, V = PN.View3.prototype, rgba = PN.rgba, { clamp, lerp } = PN, R = Math.random, rnd = (a, b) => a + (b - a) * R();
  const GOLD = [1, 0.8, 0.34], JADE = [0.5, 1, 0.8], BLUE = [0.55, 0.85, 1], WHITE = rgba(1, 1, 1, 1), INK = rgba(0.18, 0.01, 0.07, 0.95), WHIRL = 9, BREATH = 10, GALAXY = 11, SHAFTS = 12;
  const FIRE = [[1, 0.6, 0.1], [0.86, 0.12, 0.03]], RICH = [[1, 0.86, 0.42], [1, 0.36, 0.12]], GREEN = [[0.6, 1, 0.84], [0.1, 0.66, 0.5]], STORM = [[0.72, 0.9, 1], [0.24, 0.46, 1]];

  /* ---- three pictures ---- */
  const extra = PN.extra3, { circ, ell, poly, line } = PN.draw;
  PN.extra3 = (o) => {
    extra(o); const hex = (r) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU + TAU / 12) * r, Math.sin(i / 6 * TAU + TAU / 12) * r]);
    o.cut('hexshell', [-18, -18, 36, 36], 2.4, 2.6, (c) => { poly(c, hex(16), '#2f9e6a'); poly(c, hex(11.5), '#8bf0b8'); poly(c, hex(7), '#2f9e6a'); poly(c, [[-8, -9], [-2, -12], [-6, -4]], '#eafff2'); }, '#0e3a2c');
    o.cut('omen', [-17, -20, 34, 40], 2.4, 2.6, (c) => { poly(c, [[0, -18], [15, 0], [0, 18], [-15, 0]], '#2f6fe8'); poly(c, [[0, -12], [10, 0], [0, 12], [-10, 0]], '#bfe6ff'); poly(c, [[3, -11], [-6, 2], [-1, 2], [-3, 11], [6, -2], [1, -2]], '#ffd23d'); }, '#101c4a');
    o.cut('egg', [-12, -16, 24, 30], 2.4, 2.4, (c) => { ell(c, 0, 0, 9.5, 12.5, '#ff7a2a'); ell(c, 0, 2.4, 6.4, 8.6, '#ffc83d'); ell(c, -3, -4.6, 2.2, 3.4, '#fff3b8'); for (const [x, y] of [[4, -3], [-4, 5], [3, 7]]) circ(c, x, y, 1.7, '#e2322d'); }, '#5a140c');
  };

  /* ---- what happens ---- */
  const handle = F.handle3, clear = F.clear, step = F.step, burn = F.burn3;
  F.clear = function () { clear.call(this); this.stomps = []; this.cracks = []; this.glee = 0; };
  F.step = function (dt) { step.call(this, dt); if (!(dt > 0)) return; this.glee = Math.max(0, this.glee - dt); for (const s of this.stomps) s.t += dt; this.stomps = this.stomps.filter((s) => s.t < s.at + 0.45); for (const c of this.cracks) c.t += dt; this.cracks = this.cracks.filter((c) => c.t < 0.5); };
  /* A bolt from the top of the picture to one spot */
  F.thunder = function (x, y, r) {
    const low = this.grade === 'low'; this.zap([x + rnd(-60, 60), y - 460, x + rnd(-26, 26), y - 210, x, y], 3, 0.3, true, true); this.blast('volley', x, y, r, { lv: 5, tint: T.silver }); this.light(x, y, r * 4.4, [0.6, 0.85, 1], 0.3, 1); this.wave(x, y, r * 2.6, 0.4, 0.02);
    if (!low) { this.mum(x, y, r * 1.5, STORM, 0, 0.6); this.forks(x, y, r * 1.1, 3, 0.02); } for (let i = 0; i < 9 * this.quality; i++) this.spark(x, y, 8, R() * TAU, rnd(90, 330), rnd(60, 260), BLUE, rnd(0.25, 0.5), 5);
  };
  F.handle3 = function (e, S, W) {
    if (!/^pet/.test(e.t)) { handle.call(this, e, S, W); return; } const x = e.x * K, y = e.y * K, r = (e.r || 0) * K, q = this.quality, p = W.p, low = this.grade === 'low';
    switch (e.t) {
      case 'petland': this.blast('land', x, y, r, { lv: e.join ? 6 : 4, tint: T.gold }); this.wave(x, y, r * 2, 0.4, e.join ? 0.03 : 0.016); this.gust(x, y, r, e.join ? 260 : 120); if (e.join) { this.blast('bomb', x, y, r * 0.8, { lv: 6, tint: T.gold }); if (!low) this.mum(x, y, r * 2, RICH, 0, 0.9); this.jolt(0.3, 0.65); this.paper(x, y, 18, 1.8); } break;
      case 'petstomps': for (const s of e.at) this.stomps.push({ x: s.x * K, y: s.y * K, at: s.t, t: 0, r: e.r * K }); break;
      case 'petchest': this.glee = 0.7; this.blast('relic', x, y - 20, 84, { lv: 5, tint: T.gold }); this.light(x, y, 320, GOLD, 0.6, 1); this.burst(x, y, 40, GOLD, 1.8, 'peony'); this.paper(x, y, 22, 1.8); break;
      case 'petcast': for (let i = 0; i < 5 * q; i++) this.spark(x, y - 30, 8, e.a + rnd(-0.5, 0.5), rnd(120, 360), 20, GOLD, 0.25, 4.6); break;
      case 'petash': this.fire(x, y, r * 0.7, Math.ceil(5 * q)); this.light(x, y, r * 3, [1, 0.5, 0.2], 0.35, 0.7); break;
      case 'petdive': { const L = D.PETS.phoenix.dive.len * K, w = D.PETS.phoenix.dive.w * K; this.blast('dashend', x, y, 70, { a: e.a, lv: 5 }); if (!low) this.piece(BREATH, x + Math.cos(e.a) * L * 0.5, y + Math.sin(e.a) * L * 0.5, L * 0.55, w * 1.1, 0.9, FIRE, 1, { rot: e.a, z: L * 0.55 / (w * 1.1), glow: 0.4, under: true }); break; }
      case 'petrise': handle.call(this, { t: 'again', x: e.x, y: e.y, r: e.r }, S, W); this.bird = { x, y, r: r * 0.95, a: -Math.PI / 2, t: 0, dur: 1.7 }; this.ringOfFire(x, y, r * 0.95, low ? 7 : 13, 60, 116, FIRE, 0.05, 1.4); if (!low) { this.piece(SHAFTS, x, y, r * 2.6, r * 2.4, 2, FIRE, this.calm ? 0.35 : 0.85, { under: true, follow: true, glow: 0.25 }); this.mum(x, y, r * 2.4, RICH, 0, 1.4); } break;
      case 'petwave': this.blast('beat', x, y, r, { lv: 4, tint: T.jade }); this.wave(x, y, r * 2, 0.5, 0.022); this.gust(x, y, r, 220); break;
      case 'petshell': if (e.on) { this.light(p.x, p.y, 200, JADE, 0.4, 0.7); for (let i = 0; i < 8 * q; i++) this.spark(p.x, p.y, 20, R() * TAU, rnd(30, 90), rnd(60, 180), JADE, 0.4, 4.4); break; }
        this.cracks.push({ x, y, t: 0, seed: R() * TAU }); this.blast('block', x, y, 110, { lv: 5, tint: T.jade }); this.blast('beat', x, y, r, { lv: 4, tint: T.jade }); this.wave(x, y, r * 2, 0.5, 0.026); this.gust(x, y, r * 1.2, 260); if (!low) this.mum(x, y, r * 1.5, GREEN, 0, 0.7); break;
      case 'petdome': if (!low) { this.piece(GALAXY, x, y, 190, 176, e.time, GREEN, 0.75, { under: true, follow: true, glow: 0.25 }); this.piece(SHAFTS, x, y, 240, 220, e.time, GREEN, this.calm ? 0.2 : 0.5, { under: true, follow: true, glow: 0.2 }); } this.wave(x, y, 420, 0.6, 0.03); break;
      case 'petbolt': this.light(x, y - 20, 240, [0.5, 0.85, 1], 0.3, 0.8); break;
      case 'petsky': this.thunder(x, y, r); break;
      case 'petjoin': if (e.id === 'phoenix') { const J = D.PETS.phoenix.join; this.bird = { x: p.x, y: p.y, r: J.r * K, a: -Math.PI / 2, t: 0, dur: 1.2 }; } else if (e.id === 'qilin' && !low) this.piece(SHAFTS, x, y, 260, 240, 1.2, STORM, this.calm ? 0.3 : 0.8, { under: true, glow: 0.3 }); this.blast('relic', x, y - 20, 80, { lv: 5, tint: { lion: T.gold, phoenix: T.fire, tortoise: T.jade, qilin: T.silver }[e.id] }); break;
    }
  };
  F.burn3 = function (S, W, dt) { burn.call(this, S, W, dt); if (!(dt > 0)) return; const m = W.mate; if (m && m.id === 'phoenix' && R() < 0.5 * this.quality) this.fire(m.x, m.y - m.z, 14, 1); for (const g of S.ash) if (R() < 0.22 * this.quality * dt * 60) this.fire((g.x + rnd(-0.7, 0.7) * g.r) * K, (g.y + rnd(-0.6, 0.6) * g.r) * K, 8, 1); };

  /* ---- what can be seen all the time ---- */
  const mate = V.mate, string = V.string, glow = V.propGlow, signs = V.signs;
  // While it dives it is the great bird itself
  V.mate = function (W, S) { mate.call(this, W, S); if (S.pet && S.pet.dive) W.mate = null; };
  V.string = function (W, f) {
    string.call(this, W, f); const S = W.sim, q = S.pet, G = this.gl, t = this.t; if (!q) return;
    for (const g of S.ash) { const x = g.x * K, y = g.y * K, w = g.r * K * 2; if (!this.seen(x, y, w)) continue; const a = Math.min(1, g.t * 6, (g.life - g.t) * 2.5); G.quad(this.S.disc, x, y, w, w * 0.92, 0, rgba(0.42, 0.05, 0.02, 0.55 * a), 0); G.quad(this.S.disc, x, y, w * 0.74, w * 0.68, 0, rgba(1, 0.42, 0.08, (0.42 + 0.1 * Math.sin(t * 9 + x)) * a), 0); G.quad(this.S.dash, x, y, w * 1.02, w * 0.94, t * 0.8 + x, rgba(1, 0.7, 0.2, 0.85 * a), 0); }
    // The lion's belly: a ring round its feet that fills with every bag
    if (q.id === 'lion' && W.mate) { const n = 20, u = clamp(q.belly / D.PETS.lion.full[q.lv - 1], 0, 1), x = W.mate.x, y = W.mate.y, at = (i) => { const a = -Math.PI / 2 + i / n * TAU; return [x + Math.cos(a) * 38, y + Math.sin(a) * 20]; }; if (W.mate.z < 6) for (const [w, c] of [[11, INK], [6.5, null]]) for (let i = 0; i < n; i++) { const [x0, y0] = at(i), [x1, y1] = at(i + 1); this.seg(x0, y0, x1, y1, w, c || (i < u * n - 0.001 ? rgba(1, 0.84, 0.3, 1) : rgba(0.45, 0.25, 0.2, 0.9))); } }
    if (S.t < S.domeUntil) { const a = Math.min(1, (S.domeUntil - S.t) * 3), w = 196 + 6 * Math.sin(t * 8), x = W.p.x, y = W.p.y; G.quad(this.S.disc, x, y, w, w * 0.92, 0, rgba(0.1, 0.6, 0.42, 0.34 * a), 0); G.quad(this.S.dash, x, y, w * 1.04, w * 0.96, t, rgba(0.62, 1, 0.84, a), 0); }
  };
  V.propGlow = function (W, t) {
    glow.call(this, W, t); const S = W.sim, q = S.pet; if (!q) return; for (const g of S.ash) if (this.seen(g.x * K, g.y * K, 60)) this.add('glow', g.x * K, g.y * K, g.r * K * 2.6, g.r * K * 2.2, 0, [1, 0.42, 0.12], 0.4 * Math.min(1, (g.life - g.t) * 2));
    if (S.t < S.domeUntil) { const w = 190 + 6 * Math.sin(t * 8); this.add('ring', W.p.x, W.p.y - 10, w, w, 0, JADE, 0.9); this.add('glow', W.p.x, W.p.y - 10, w * 1.3, w * 1.3, 0, JADE, 0.35); }
  };
  /* Where the shells stand: on a ring round her, those behind her higher and smaller */
  const orbit = (i, n, t, R0) => { const a = t * 1.5 + i / n * TAU; return [Math.cos(a) * R0, Math.sin(a) * R0 * 0.5, 0.86 + 0.16 * Math.sin(a)]; };
  V.signs = function (W, t) {
    signs.call(this, W, t); const S = W.sim, q = S.pet, fx = this.fx, still = fx.calm; if (!q || W.state === 'lost') return; const m = W.mate, p = W.p;
    if (q.id === 'tortoise') { const n = S.shell, dome = S.t < S.domeUntil, most = D.PETS.tortoise.shells[q.lv - 1]; for (let i = 0; i < n; i++) { const [ox, oy, z] = orbit(i, Math.max(1, most), still ? 0.6 : dome ? t * 3 : t, dome ? 88 : 56); this.sp('hexshell', p.x + ox, p.y - 26 + oy, z * 1.7, Math.sin(t * 2 + i) * 0.16); } }
    for (const c of fx.cracks) { const u = c.t / 0.5; for (let i = 0; i < 6; i++) { const a = c.seed + i / 6 * TAU, d = 34 + 120 * (1 - (1 - u) * (1 - u)); this.sp('hexshell', c.x + Math.cos(a) * d, c.y - 20 + Math.sin(a) * d * 0.7, 0.95 * (1 - u * 0.6), a + u * 7, rgba(1, 1, 1, Math.min(1, (1 - u) * 2.4))); } }
    if (q.id === 'phoenix' && m) for (let i = 0; i < S.lives; i++) this.sp('egg', m.x + (i - (S.lives - 1) / 2) * 26, m.y - m.z - 82 + Math.sin(t * 4 + i) * 3, 1);
    if (q.id === 'lion' && m && fx.glee > 0) this.sp('chest', m.x, m.y - m.z - 66 - (1 - fx.glee / 0.7) * 26, 0.9 * Math.min(1, (0.7 - fx.glee) * 8), 0);
    if (S.omens.size) for (const e of S.foes) { if (e.dead || !(S.omens.get(e.id) > S.t)) continue; const x = e.x * K, y = e.y * K; if (!this.seen(x, y, 40)) continue; const big = e.type === 'king' || e.type === 'giant', h = e.type === 'king' ? 190 : e.type === 'giant' ? 196 : 74; this.sp('omen', x, y - h + (still ? 0 : Math.sin(t * 6 + e.id) * 4), big ? 1.5 : 1, 0); }
    // The great lion of the ultimate: falls out of the sky, lands, and is gone
    for (const s of fx.stomps) {
      const n = this.S.mate1; if (!n) continue; const u = clamp((s.t - (s.at - 0.26)) / 0.26, 0, 1); if (u <= 0) continue; const after = s.t - s.at, a = after > 0.15 ? Math.max(0, 1 - (after - 0.15) / 0.3) : 1, z = 2.5, sq = after > 0 ? 1 - 0.22 * Math.max(0, 1 - after / 0.16) : 1.08, y = s.y - (1 - u * u) * 440;
      if (after < 0) this.gl.quad(this.S.disc, s.x, s.y, s.r * 1.6 * u, s.r * 1.4 * u, 0, rgba(0.1, 0.02, 0.06, 0.4 * u), 0); this.gl.quad(n, s.x, y + 20, n.w * z / sq, n.h * z * sq, 0, rgba(1, 0.97, 0.9, a), 0);
    }
  };

  /* ---- and what can be heard ---- */
  PN.petSaid = (e, S, audio, U, buzz) => {
    const tx = PN.t3, name = D.PETS[S.pet.id].name;
    switch (e.t) {
      case 'petland': audio.handle({ t: 'land' }); break; case 'petwave': audio.tone(210, 0.3, 'sine', 0.12, 90); break; case 'petcast': audio.tone(740, 0.08, 'triangle', 0.03, 1100); break; case 'petbolt': audio.noise(0.08, 0.06, 5200, 1800, 'bandpass'); break;
      case 'petdive': audio.tone(620, 0.34, 'sawtooth', 0.035, 1500); audio.noise(0.4, 0.07, 900, 3200, 'bandpass'); break; case 'petsky': audio.noise(0.16, 0.12, 3800, 500, 'bandpass'); audio.tone(120, 0.16, 'triangle', 0.09, 52); break;
      case 'petshell': if (e.on) audio.tone(880, 0.1, 'sine', 0.03, 1320); else { audio.handle({ t: 'shellhit' }); audio.tone(330, 0.24, 'triangle', 0.12, 120); } break;
      case 'petchest': U.note(tx('petChest', { n: name })); audio.tone(523, 0.12, 'triangle', 0.1, 784); audio.tone(784, 0.2, 'triangle', 0.08, 1046); break;
      case 'petrise': U.note(tx('petRise')); audio.handle({ t: 'awaken' }); buzz(120); break; case 'petdome': audio.tone(262, 0.5, 'sine', 0.12, 523); break; case 'petjoin': if (e.id !== 'tortoise') audio.tone(392, 0.3, 'triangle', 0.1, 784); break;
    }
  };
})();
