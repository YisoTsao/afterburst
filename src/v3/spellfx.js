/* 劈哩啪年 V3: how the spells and the three ultimates look and sound. The rules (spells.js) say when and where a blow lands; the big
   pictures come from spellgl.js, the blasts, sparks and camera kicks from the effects everything else uses.
   Each school keeps to its own colours and its own beast: vermilion and the phoenix, violet with gold and the edict, jade with
   the long dragon. On weak machines fewer pieces are drawn, never fewer blows. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, K = PN.K3, TAU = Math.PI * 2, T = PN.TINTS, A = PN.SPELLART, F = PN.Fx3.prototype, V = PN.View3.prototype, R = Math.random, rnd = (a, b) => a + (b - a) * R(), { clamp, lerp } = PN;
  const FIRE = [[1, 0.62, 0.14], [0.9, 0.14, 0.06]], ROSE = [[1, 0.56, 0.5], [0.95, 0.1, 0.32]], GOLD = [[1, 0.86, 0.42], [1, 0.34, 0.16]], STORM = [[0.8, 0.74, 1], [0.38, 0.22, 1]], SEAL = [[1, 0.84, 0.4], [0.42, 0.16, 0.9]], SEA = [[0.46, 1, 0.94], [0.04, 0.42, 0.72]], ICE = [[0.7, 0.95, 1], [0.16, 0.5, 0.9]], MANY = [GOLD, ROSE, [[1, 0.72, 0.3], [1, 0.3, 0.5]], [[1, 0.9, 0.6], [1, 0.5, 0.12]]];
  const INK = { fire: FIRE, thunder: STORM, loong: SEA }; PN.SCHOOL_INK = { fire: '#ff8a2a', thunder: '#9a7bff', loong: '#2fd6bd' };
  T.storm = { ink: [0.1, 0.04, 0.26], deep: [0.3, 0.16, 0.8], mid: [0.6, 0.5, 1], hot: [0.86, 0.82, 1], cream: [1, 1, 1], smoke: [[0.5, 0.44, 0.7], [0.24, 0.18, 0.4]] }; T.sea = { ink: [0.02, 0.12, 0.2], deep: [0.04, 0.4, 0.62], mid: [0.24, 0.86, 0.86], hot: [0.7, 1, 0.96], cream: [1, 1, 1], smoke: [[0.6, 0.84, 0.88], [0.34, 0.54, 0.64]] };
  Object.assign(PN.BLASTS, {
    boltfoot: { tint: T.storm, star: [['spike1', 'spike3', 'spike0'], 1.2, 0.22], sparks: 9, mark: ['soot', 0.9, 0.5], kick: [0.06, 0.4], weight: 1 },
    splash:   { tint: T.sea, ring: [['cloud', 'brush0'], 1.1, 0.4], smoke: [6, 0.4, 0.6], sparks: 12, kick: [0.08, 0.4], weight: 1 },
    embers:   { tint: T.fire, star: [['spike0', 'spike2'], 1.15, 0.28], fire: [6, 0.5, 0.5], smoke: [3, 0.4, 0.8], sparks: 14, scraps: 5, mark: ['burn', 1, 0.6], heat: 1, kick: [0.1, 0.42], weight: 2 }
  });

  /* ---- pieces ---- as in grand.js, for the kinds of spellgl.js. go: where it sets out from, when it moves */
  F.rune = function (k, x, y, w, h, dur, c, a, o) { if (this.runes.length > 64) return; o = o || {}; this.runes.push({ k, x, y, w, h, dur, t: -(o.wait || 0), c1: c[0], c2: c[1], a, under: !!o.under, follow: !!o.follow, go: o.go, glow: o.glow === undefined ? 0.35 : o.glow, grow: o.grow || 0, seed: R(), z: [o.z || 0, 0, 0, 0, o.rot || 0], flap: o.flap }); };
  F.bolt3 = function (x, y, r, big) { const h = big ? 460 : 340; this.rune(A.BOLT, x, y - h * 0.7, big ? 170 : 118, h, big ? 0.5 : 0.36, STORM, 1, { z: big ? 1.15 : 0.8, glow: 0.35 }); this.light(x, y, r * (big ? 6 : 4), [0.72, 0.62, 1], 0.3, 1); this.blast('boltfoot', x, y, r, { lv: big ? 6 : 4 }); };
  F.treeAt = function (x, y, r, wait) { const h = r * 2.1; this.rune(A.TREE, x, y - h, r * 1.75, h, 1.5, MANY[(R() * 4) | 0], 1, { wait, glow: 0.5 }); };
  const clear = F.clear, step = F.step, handle = F.handle3, burn = F.burn3;
  F.clear = function () { clear.call(this); this.runes = []; this.fliers = []; this.rider = null; };
  F.step = function (dt) { step.call(this, dt); if (!(dt > 0)) return; for (const g of this.runes) g.t += dt; this.runes = this.runes.filter((g) => g.t < g.dur); for (const g of this.fliers) g.t += dt; this.fliers = this.fliers.filter((g) => g.t < g.time + 0.5); };

  /* ---- what each event sets off ---- */
  const low = (f) => f.grade === 'low', HIT = {
    tree(e, x, y, r) { this.blast('embers', x, y, r, { lv: 4, tint: T.gold }); this.light(x, y - 60, r * 5, [1, 0.8, 0.45], 0.7, 1); this.burst(x, y - r * 1.9, 22, GOLD[0], 1.5, 'willow'); },
    meteor(e, x, y, r) { this.blast('bomb', x, y, r, { lv: 6, tint: T.fire }); this.light(x, y, r * 5, [1, 0.62, 0.28], 0.45, 1); this.jolt(0.1, 0.5); if (e.i % 3 === 0) this.wave(x, y, r * 3.2, 0.45, 0.02); if (!low(this)) this.piece(9, x, y - r * 0.9, r * 0.62, r * 1.15, 0.7, FIRE, 1, { glow: 0.3 }); },
    bolt(e, x, y, r) { this.bolt3(x, y, r, e.by === 'ult'); if (e.i % 5 === 0) this.wave(x, y, r * 3.4, 0.4, 0.02); if (e.by === 'ult' && e.i % 3 === 0) this.jolt(0.16, 0.5); },
    frost(e, x, y, r) { this.rune(A.ICE, x, y, r * 1.12, r * 1.04, 1.5, ICE, 1, { under: true, glow: 0.3 }); this.wave(x, y, r * 2.8, 0.6, 0.032); this.light(x, y, r * 3.4, [0.6, 0.9, 1], 0.7, 1); this.blast('splash', x, y, r * 0.8, { lv: 5 }); this.jolt(0.2, 0.55); for (let i = 0; i < 34 * this.quality; i++) this.spark(x, y, 20, R() * TAU, rnd(120, 520), rnd(60, 260), R() < 0.5 ? ICE[0] : [1, 1, 1], rnd(0.3, 0.7), 5.5); },
    shell(e, x, y, r) { const c = MANY[e.i % 4]; this.treeAt(x, y, r * 0.86, 0); this.mum(x, y, r * 1.5, c, 0.05, 1.1); this.blast('bomb', x, y, r * 0.86, { lv: 6, tint: PN.SHOWS[e.i % 6] }); this.light(x, y, r * 4, c[0], 0.5, 0.9); },
    wing(e, x, y, r) { this.blast('embers', x, y, r * 0.9, { lv: 6 }); if (!low(this) || e.i % 2) this.piece(9, x, y - r * 0.8, r * 0.56, r, 0.85, FIRE, 1, { glow: 0.3 }); if (e.i % 3 === 0) this.light(x, y, r * 4, FIRE[0], 0.5, 0.8); },
    tide(e, x, y, r) { this.rune(A.TIDE, x, y, r * 1.14, r * 1.08, 0.95, SEA, 1, { under: true, glow: 0.3 }); this.wave(x, y, r * 2.4, 0.7, 0.036); this.light(x, y, r * 3, SEA[0], 0.5, 0.8); this.jolt(0.2, 0.6); },
    core(e, x, y, r, S) {
      const s = S.school; this.halt(0.08); this.punch(0.07); this.jolt(0.5, 0.8); this.light(x, y, r * 6, INK[s][0], 0.8, 1); this.wave(x, y, r * 3.6, 0.8, 0.045);
      if (s === 'fire') { this.mum(x, y, r * 2.3, GOLD, 0, 1.4); this.mum(x, y, r * 1.5, ROSE, 0.08, 1.2); this.blast('finale', x, y, r * 0.9, { lv: 6, tint: T.fire }); }
      else if (s === 'thunder') { this.bolt3(x, y, r * 0.8, true); this.forks(x, y, r * 1.6, low(this) ? 4 : 8, 0.03); this.blast('finale', x, y, r * 0.8, { lv: 6, tint: T.storm }); }
      else { this.rune(A.TIDE, x, y, r * 1.5, r * 1.42, 0.8, SEA, 1, { under: true }); this.blast('finale', x, y, r * 0.8, { lv: 6, tint: T.sea }); for (let i = 0; i < 40 * this.quality; i++) this.spark(x, y, 16, R() * TAU, rnd(200, 760), rnd(120, 460), R() < 0.6 ? SEA[0] : [1, 1, 1], rnd(0.4, 0.9), 6); }
    },
    last(e, x, y, r, S) {
      const s = S.school, v = this.view; this.halt(0.1); this.punch(0.1); this.jolt(0.8, 0.9); this.wave(x, y, r * 2.6, 1, 0.06); this.soon(0.14, () => this.wave(x, y, r * 2, 0.8, 0.04)); this.light(x, y, r * 4, [1, 0.94, 0.8], 0.8, 1);
      if (s === 'fire') { this.mum(x, y, r * 1.25, GOLD, 0, 1.7); this.mum(x, y, r * 0.85, ROSE, 0.1, 1.5); this.mum(x, y, r * 0.5, GOLD, 0.18, 1.3); this.blast('finale', x, y, r * 0.5, { lv: 6, tint: T.fire }); const n = low(this) ? 4 : 8; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3; this.treeAt(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.6, 76, 0.05 + i * 0.05); } this.rainOfGold(x, y, v.w * 0.9, v.h * 0.8, 150, 0.1, GOLD[0]); for (let i = 0; i < 4; i++) this.show(x, y, v.w * 0.8, v.h * 0.6, 1); }
      else if (s === 'thunder') { this.rune(A.BEAM, x, y - 380, 210, 400, 0.9, [[0.9, 0.84, 1], [0.5, 0.3, 1]], 1, { glow: 0.6 }); this.blast('edict', x, y, r * 0.3, { lv: 6 }); this.mum(x, y, r * 1.15, STORM, 0.02, 1.5); this.mum(x, y, r * 0.7, GOLD, 0.1, 1.3); const n = low(this) ? 6 : 12; for (let i = 0; i < n; i++) { const a = i / n * TAU; this.soon(0.04 + i * 0.02, () => this.bolt3(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.7, 54, i % 3 === 0)); } this.forks(x, y, r, low(this) ? 5 : 12, 0); this.paper(x, y, 50, 2.4); }
      else { this.rune(A.TIDE, x, y, r * 1.1, r * 1.04, 1.1, SEA, 1, { under: true, glow: 0.35 }); this.rune(A.TIDE, x, y, r * 0.8, r * 0.76, 0.9, SEA, 1, { under: true, wait: 0.12 }); this.rune(A.BEAM, x, y - 380, 190, 400, 0.9, SEA, 1, { glow: 0.5 }); this.blast('finale', x, y, r * 0.3, { lv: 6, tint: T.sea }); this.mum(x, y, r * 1.1, SEA, 0.04, 1.5); this.mum(x, y, r * 0.66, GOLD, 0.12, 1.3); const n = low(this) ? 4 : 8; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = x + Math.cos(a) * r * 0.6, Y = y + Math.sin(a) * r * 0.56; this.rune(A.SPOUT, X, Y - 110, 76, 135, 0.95, SEA, 0.95, { wait: 0.05 + i * 0.03, glow: 0.2 }); } for (let i = 0; i < 70 * this.quality; i++) this.spark(x, y, 20, R() * TAU, rnd(260, 980), rnd(160, 560), R() < 0.6 ? SEA[0] : GOLD[0], rnd(0.5, 1.1), 6.5); }
    }
  };
  const SEE = {
    learn(e, x, y, S) { const c = INK[S.school]; this.blast('awaken', x, y, 120, { lv: 5, tint: { fire: T.fire, thunder: T.storm, loong: T.sea }[S.school] }); this.rune(S.school === 'loong' ? A.POOL : A.EDICT, x, y, 150, 140, 1.3, S.school === 'fire' ? GOLD : S.school === 'thunder' ? SEAL : SEA, 1, { under: true, follow: true }); this.light(x, y, 420, c[0], 0.9, 1); this.wave(x, y, 360, 0.7, 0.024); this.squash = 1; },
    spellaim(e, x, y) { const r = e.r * K; if (e.k === 'tree') this.treeAt(x, y, r, 0); else { const L = 700, a = 1.18; this.rune(A.METEOR, x, y - 8, r * 2.3, r * 0.95, e.wait, FIRE, 1, { rot: a, go: [x - Math.cos(a) * L, y - Math.sin(a) * L], glow: 0.6 }); } },
    spell(e, x, y, S) {
      if (e.id === 's_phoenix') { this.light(x, y, 520, FIRE[0], 0.6, 1); this.wave(x, y, 340, 0.5, 0.022); } else if (e.id === 's_tail') { this.light(x, y, 520, SEA[0], 0.6, 1); this.wave(x, y, 340, 0.5, 0.022); this.jolt(0.24, 0.6); }
      else if (e.id === 's_scroll') { this.rune(A.EDICT, x, y, 170, 158, 1.5, SEAL, 1, { under: true, follow: true }); this.light(x, y, 420, STORM[0], 0.7, 0.9); this.squash = 1; } else if (e.id === 's_spout') { this.blast('splash', x, y, 60, { lv: 4 }); } else if (e.id === 's_bagua') { this.light(x, y, e.r * K * 3, STORM[0], 0.8, 0.9); this.wave(x, y, e.r * K * 2.4, 0.6, 0.02); } else if (e.id === 's_frost') this.light(x, y, 420, ICE[0], 0.4, 1);
    },
    spellhit(e, x, y, S) { HIT[e.k].call(this, e, x, y, e.r * K, S); },
    /* The beginning of an ultimate: the street goes dark, the sign lights up under the hero, and its beast sets out */
    grand(e, x, y, S) {
      const s = e.school, n = e.stage, G = D.GRAND[s], far = e.r * K, long_ = n > 2 ? G.last.at : n > 1 ? 1.5 : 1; this.call(s === 'loong' ? 'w_dragons' : 'w_' + s, x, y, 1.1, this.calm ? 0.4 : long_ + 0.2); this.squash = 1; this.halt(0.1);
      this.piece(12, x, y, far * 1.5, far * 1.4, long_ + 1, [INK[s][0], INK[s][1]], this.calm ? 0.3 : 0.75, { under: true, glow: 0.2 });
      if (s === 'fire') {
        this.rune(A.EDICT, x, y, 260, 244, long_ + 0.5, GOLD, 0.9, { under: true }); const up = this.calm ? 0.7 : 1; this.rune(A.PHOENIX, x, y - 420, 250, 250, 1, FIRE, up, { rot: -Math.PI / 2, go: [x, y + 30], flap: 9, glow: 0.35, grow: 0.5 });
        for (const q of G.rings) if (q.from > 1 && n >= q.from) this.fliers.push({ kind: 'circle', x, y, R: q.R * S.wide * K, t: -q.at, time: q.n * q.gap, size: q.from > 2 ? 190 : 165, dir: 1, more: q.from > 2 ? 2 : 1 });
        if (n > 2) this.soon(G.last.at - 0.5, () => this.rune(A.PHOENIX, x, y - 60, 470, 470, 1.5, FIRE, 0.94, { rot: -Math.PI / 2, go: [x, y + 190], flap: 6, glow: 0.3, grow: 0.25 }));
      } else if (s === 'thunder') { this.rune(A.EDICT, x, y, far * 0.94, far * 0.88, long_ + 0.6, SEAL, 1, { under: true, glow: 0.4 }); if (n > 1) this.rune(A.BAGUA, x, y, far * 0.46, far * 0.43, long_ + 0.4, SEAL, 0.95, { under: true, glow: 0.3 }); if (n > 2) this.fliers.push({ kind: 'edict', x, y, t: -(G.last.at - 0.5), time: 0.5 }); }
      else { this.rune(A.POOL, x, y, far * (n > 2 ? 0.9 : 0.62), far * (n > 2 ? 0.84 : 0.58), long_ + 0.5, SEA, 0.9, { under: true, glow: 0.3 }); if (n > 1) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; this.rune(A.SPOUT, x + Math.cos(a) * 190, y + Math.sin(a) * 175 - 110, 72, 130, 1.3, SEA, 0.9, { wait: 0.3 + i * 0.06, glow: 0.2 }); } }
    }
  };
  F.handle3 = function (e, S, W) { const f = SEE[e.stage ? 'grand' : e.t]; if (f) f.call(this, e, e.x * K, e.y * K, S); else handle.call(this, e, S, W); };
  const OWN = { phoenix: 1, loong: 1 };
  F.burn3 = function (S, W, dt) {
    const all = W.sweeps; W.sweeps = all.filter((s) => !OWN[s.kind]); burn.call(this, S, W, dt); W.sweeps = all; if (!(dt > 0)) return; const each = dt * 60, q = this.quality;
    for (const s of S.sweeps) if (OWN[s.kind] && !s.told) { s.told = true; this.fliers.push({ kind: s.kind, x: s.x * K, y: s.y * K, a: s.a, len: s.len * K, time: s.time, w: s.w * K, t: 0, id: this.turnOf = (this.turnOf || 0) + 1, ult: s.by === 'ult', acc: 0 }); }
    for (const g of this.fliers) {
      if (g.t < 0 || g.t > g.time) continue; const u = g.t / g.time; if (g.kind === 'phoenix') { const x = g.x + Math.cos(g.a) * g.len * u, y = g.y + Math.sin(g.a) * g.len * u; this.fire(x, y, g.w * 0.45, Math.ceil(6 * each * q)); if ((g.acc += dt) > 0.07) { g.acc = 0; const o = rnd(-0.34, 0.34) * g.w; this.piece(9, x - Math.sin(g.a) * o, y + Math.cos(g.a) * o - 48, 36, 66, 0.8, FIRE, 1, { glow: 0.25 }); this.light(x, y, 480, FIRE[0], 0.45, 0.9); this.blast('embers', x + rnd(-30, 30), y + rnd(-30, 30), 54, { lv: 4 }); } }
      else if (g.kind === 'loong') { const x = g.x + Math.cos(g.a) * g.len * u, y = g.y + Math.sin(g.a) * g.len * u; if ((g.acc += dt) > (g.ult ? 0.11 : 0.06)) { g.acc = 0; this.blast('splash', x + rnd(-0.3, 0.3) * g.w, y + rnd(-0.3, 0.3) * g.w, g.w * 0.5, { lv: 4 }); this.light(x, y, 380, SEA[0], 0.4, 0.8); } for (let i = 0; i < 2 * each * q; i++) this.spark(x + rnd(-0.5, 0.5) * g.w, y + rnd(-0.5, 0.5) * g.w, 20, g.a + Math.PI + rnd(-0.7, 0.7), rnd(60, 300), rnd(60, 260), R() < 0.7 ? SEA[0] : GOLD[0], rnd(0.3, 0.6), 5.5); }
      else if (g.kind === 'circle' && R() < each) for (let m = 0; m < g.more; m++) { const [x, y] = ring(g, m); this.fire(x, y, 46, Math.ceil(3 * q)); }
    }
    for (const c of S.spouts) for (let i = 0; i < 1.6 * each * q; i++) { const a = R() * TAU; this.spark(c.x * K + Math.cos(a) * c.r * K * 0.6, c.y * K + Math.sin(a) * 20, rnd(4, 120), a + 1.4, rnd(80, 240), rnd(80, 320), R() < 0.5 ? SEA[0] : [1, 1, 1], rnd(0.25, 0.5), 5); }
    for (const s of W.darts) if (s.by === 's_scroll' && R() < 0.4 * each * q) this.spark(s.x, s.y, 12, R() * TAU, rnd(10, 60), rnd(10, 60), R() < 0.5 ? STORM[0] : GOLD[0], 0.35, 4.6);
  };
  const ring = (g, m) => { const u = g.t / g.time, a = -Math.PI / 2 + u * TAU + m * Math.PI, r = g.R * (1 + Math.max(0, u - 1) * 1.4); return [g.x + Math.cos(a) * r, g.y + Math.sin(a) * r * 0.96, a + Math.PI / 2]; };

  /* ---- the picture ---- */
  const string = V.string, effects = V.effects, magic = V.magic, light = V.propLight, signs = V.signs, P = new Float32Array(128);
  const draw = (v, g, a) => { if (g.t < 0) return; const u = g.t / g.dur; if (g.follow) { const p = v.nightW.p; g.x = p.x; g.y = p.y; } let x = g.x, y = g.y, w = g.w, h = g.h; if (g.go) { const e = g.k === A.METEOR ? u * (0.6 + 0.4 * u) : 1 - (1 - u) * (1 - u); x = lerp(g.go[0], x, e); y = lerp(g.go[1], y, e); } if (g.grow) { const e = 1 - g.grow * (1 - Math.min(1, u * 1.6)); w *= e; h *= e; } if (!v.seen(x, y, Math.max(w, h))) return; if (g.flap) { g.z[0] = Math.sin(v.t * g.flap); a *= Math.min(1, u * 7, (1 - u) * 3); } v.gl.spell(g.k, x, y, w, h, v.t, u, g.seed, g.c1, g.c2, g.a * a, g.z); };
  /* A dragon along its road: the body swings behind the head, and comes out of the place where it set out */
  V.longDragon = function (g, a) {
    const c = Math.cos(g.a), s = Math.sin(g.a), v = g.len / g.time, head = v * g.t, wide = g.w * (g.ult ? 0.4 : 0.44), gap = wide * 0.3, n0 = g.ult ? 34 : 52, gone = head + 30; let n = 0; for (; n < n0; n++) { const d = n * gap; if (d > gone) break; const o = Math.sin(n * 0.26 - g.t * 9 + g.id) * wide * 0.85 * Math.min(1, n / 7); P[n * 2] = g.x + c * (head - d) - s * o; P[n * 2 + 1] = g.y + s * (head - d) + c * o - 10; }
    if (n > 4) this.gl.dragon3(P, n, wide, this.t, g.id % 2 || !g.ult ? 'jade' : 'gold', a * clamp((g.time + 0.5 - g.t) * 3, 0, 1), this.atlas);
  };
  /* One of the nine, straight down out of the sky; q: an entry of falls in the rules */
  V.diving = function (q, pass) { const u = clamp(q.t / q.wait, 0, 1), x = q.x * K, y = q.y * K - 620 * (1 - u * u), n = 30, wide = q.r * K * 0.3; for (let i = 0; i < n; i++) { P[i * 2] = x + Math.sin(i * 0.3 - this.t * 8 + q.i) * wide * Math.min(1, i / 6) + i * 3; P[i * 2 + 1] = y - i * wide * 0.34; } this.gl.dragon3(P, n, wide, this.t, q.i % 2 ? 'gold' : 'jade', pass, this.atlas); };
  V.fly3 = function (a) {
    const fx = this.fx, t = this.t, G = this.gl; for (const g of fx.fliers) {
      if (g.t < 0) continue; const out = clamp((g.time + 0.5 - g.t) * 3, 0, 1), into = Math.min(1, g.t * 6); if (g.kind === 'loong') this.longDragon(g, a);
      else if (g.kind === 'phoenix') { const d = g.len * g.t / g.time, x = g.x + Math.cos(g.a) * d, y = g.y + Math.sin(g.a) * d - 14, w = g.w * 0.86; if (this.seen(x, y, w)) G.spell(A.PHOENIX, x, y, w, w, t, 0.5, 0.3, FIRE[0], FIRE[1], a * out * into, [Math.sin(t * 9), 0, 0, 0, g.a]); }
      else if (g.kind === 'circle') for (let m = 0; m < g.more; m++) { const [x, y, r] = ring(g, m); if (this.seen(x, y, g.size)) G.spell(A.PHOENIX, x, y - 14, g.size, g.size, t, 0.5, 0.3 + m * 0.2, m ? ROSE[0] : FIRE[0], m ? ROSE[1] : FIRE[1], a * out * into, [Math.sin(t * 11 + m), 0, 0, 0, r]); }
    }
  };
  V.string = function (W, f) { string.call(this, W, f); this.nightW = W; for (const g of this.fx.runes) if (g.under) draw(this, g, 1); const q = W.sim.bagua, p = W.p; if (q) this.gl.spell(A.BAGUA, p.x, p.y, q.r * K, q.r * K * 0.95, this.t, q.t / q.life, 0.4, SEAL[0], SEAL[1], 0.92); };
  V.effects = function (W, t) {
    effects.call(this, W, t); this.nightW = W; for (const c of W.sim.spouts) { const r = c.r * K, h = r * 2.1, x = c.x * K, y = c.y * K; if (this.seen(x, y, h * 2)) this.gl.spell(A.SPOUT, x, y - h * 0.82, r * 1.25, h, t, c.t / c.T.life, c.seed, SEA[0], SEA[1], 0.96); } for (const g of this.fx.runes) if (!g.under) draw(this, g, 1); this.fly3(1); for (const q of W.sim.falls) if (q.t > 0) this.diving(q, 1);
  };
  V.magic = function (W, t) { magic.call(this, W, t); if (this.grade === 'low') return; this.nightW = W; for (const g of this.fx.runes) if (g.glow) draw(this, g, g.glow); this.fly3(0.3); const q = W.sim.bagua, p = W.p; if (q) this.gl.spell(A.BAGUA, p.x, p.y, q.r * K, q.r * K * 0.95, t, q.t / q.life, 0.4, SEAL[0], SEAL[1], 0.3); for (const s of W.darts) if (s.by === 's_scroll') this.add('glow', s.x, s.y - 10, 62, 62, 0, STORM[0], 0.5); };
  V.propLight = function (W, lamp, t) { light.call(this, W, lamp, t); const S = W.sim, p = W.p; if (S.bagua) lamp(p.x, p.y, S.bagua.r * K * 2, STORM[0], 0.7); for (const c of S.spouts) lamp(c.x * K, c.y * K - 40, 240, SEA[0], 0.8); for (const q of S.falls) if (q.t > 0) lamp(q.x * K, q.y * K - 120, 260, SEA[0], 0.8); for (const g of this.fx.fliers) { if (g.t < 0) continue; if (g.kind === 'circle') { const [x, y] = ring(g, 0); lamp(x, y, 320, FIRE[0], 0.9); } else if (g.len) { const d = g.len * g.t / g.time; for (const k of [0, 170]) lamp(g.x + Math.cos(g.a) * (d - k), g.y + Math.sin(g.a) * (d - k), 300, g.kind === 'loong' ? [0.8, 1, 0.95] : FIRE[0], 0.9); } } };
  /* The great edict comes down with the last blow of the storm */
  V.signs = function (W, t) { signs.call(this, W, t); for (const g of this.fx.fliers) if (g.kind === 'edict' && g.t > 0) { const u = Math.min(1, g.t / g.time), s = this.S.edict; if (s) this.gl.quad(s, g.x, g.y + 40 - 560 * (1 - u * u), s.w * 2.5, s.h * 2.5, 0, PN.rgba(1, 1, 1, clamp((g.time + 0.3 - g.t) * 4, 0, 1)), 0); } };

  /* ---- what is heard ---- */
  const bell = (S, f, v, d) => { S.tone(f, d, 'sine', v, f * 0.995); S.tone(f * 2.01, d * 0.5, 'triangle', v * 0.4, f * 2); }; let last = 0;
  PN.spellSaid = (e, S, au) => {
    if (e.t === 'learn') { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bell(au, f, 0.16, 0.5), i * 70)); return; }
    if (e.t === 'spell') { const id = e.id; if (id === 's_phoenix') { au.tone(700, 0.5, 'triangle', 0.16, 1700); au.noise(0.5, 0.2, 500, 3200, 'bandpass'); } else if (id === 's_tail') { au.tone(120, 0.6, 'sawtooth', 0.1, 320); au.noise(0.6, 0.24, 300, 1800, 'bandpass'); } else if (id === 's_bagua') bell(au, 392, 0.2, 1); else if (id === 's_scroll') au.noise(0.5, 0.18, 1600, 5200, 'bandpass'); else if (id === 's_spout') au.noise(0.8, 0.2, 300, 1500, 'lowpass'); return; }
    const now = performance.now(); if (e.k !== 'last' && e.k !== 'core' && now - last < 60) return; last = now; const k = e.k; if (k === 'bolt') { au.noise(0.16, 0.3, 4200, 300, 'bandpass'); au.tone(1400, 0.1, 'sawtooth', 0.07, 90); } else if (k === 'frost') { bell(au, 1568, 0.14, 0.6); au.noise(0.3, 0.2, 3000, 6000, 'bandpass'); } else if (k === 'tree') { au.noise(0.35, 0.16, 2200, 5200, 'bandpass'); } else if (k === 'tide') au.noise(0.7, 0.3, 300, 1400, 'lowpass'); else if (k === 'last' || k === 'core') { au.handle({ t: 'collapse' }); au.tone(70, 0.6, 'sine', 0.8, 28); } else au.handle({ t: 'boom', kind: 'rocket' });
  };

  /* ---- pictures on the page ---- in a box 64 wide around (0, 0), as in art.js */
  const { circ, line, poly, curve } = PN.draw, { CREAM, INK: BLACK } = PN.INK, back = (c, a, b) => { const g = c.createRadialGradient(-8, -10, 4, 0, 0, 32); g.addColorStop(0, a); g.addColorStop(1, b); circ(c, 0, 0, 31, '#fff3cf'); circ(c, 0, 0, 28.5, g); };
  const fire = (f) => (c) => { back(c, '#a3241c', '#4a0d1c'); f(c); }, storm = (f) => (c) => { back(c, '#4b2fa8', '#1c1150'); f(c); }, sea = (f) => (c) => { back(c, '#137a8c', '#08304e'); f(c); }, wavy = (c, x, y, l, w, f) => curve(c, [x, y, x + l * 0.25, y - 7, x + l * 0.5, y, x + l * 0.75, y + 7, x + l, y], w, f);
  Object.assign(PN.draw3, {
    s_tree: fire((c) => { poly(c, [[-3, 24], [3, 24], [2, -4], [-2, -4]], '#ffd36a'); for (let i = 0; i < 11; i++) { const a = -Math.PI * (i / 10), X = Math.cos(a) * 20, Y = -6 + Math.sin(a) * 17; curve(c, [0, -5, X * 0.7, Y - 5, X, Y + 6], 2.6, i % 2 ? '#ffb23c' : '#fff0b0'); circ(c, X, Y + 6, 2.4, i % 2 ? '#ff6a6a' : '#fff'); } }),
    s_meteor: fire((c) => { for (const [x, y, s] of [[-2, 4, 1], [13, -10, 0.56], [-15, 17, 0.5]]) { poly(c, [[x - 19 * s, y - 21 * s], [x + 9 * s, y - 4 * s], [x - 5 * s, y + 9 * s]], '#ff7a1e'); poly(c, [[x - 10 * s, y - 12 * s], [x + 7 * s, y - 2 * s], [x - 2 * s, y + 7 * s]], '#ffd45a'); circ(c, x + 4 * s, y + 5 * s, 9.5 * s, '#fff0b0'); circ(c, x + 4 * s, y + 5 * s, 6.6 * s, '#7c2410'); } }),
    s_phoenix: fire((c) => { for (const s of [-1, 1]) { poly(c, [[s * 2, 2], [s * 12, -15], [s * 27, -19], [s * 22, -8], [s * 25, -2], [s * 17, 3], [s * 17, 10], [s * 6, 9]], '#ff8a22'); poly(c, [[s * 3, 1], [s * 12, -10], [s * 21, -13], [s * 14, -2], [s * 6, 5]], '#ffdc6a'); curve(c, [0, 8, s * 8, 16, s * 7, 26], 3, '#ffb23c'); } curve(c, [0, 6, 0, 16, 0, 27], 3.4, '#ffe08a'); poly(c, [[-5, 8], [5, 8], [4, -12], [-4, -12]], '#fff3c4'); circ(c, 0, -15, 5, '#fff3c4'); poly(c, [[-2.4, -18], [2.4, -18], [0, -25]], '#ff5a1e'); }),
    s_five: storm((c) => { for (const [x, s] of [[-16, 0.66], [0, 1], [16, 0.66]]) { const z = (p) => p.map(([a, b]) => [x + a * s, -2 + b * s]); poly(c, z([[3, -25], [-9, 3], [-1, 2], [-5, 24], [10, -5], [1, -4], [9, -25]]), '#fff'); poly(c, z([[3, -21], [-5, 1], [2, 0], [-1, 15], [7, -3], [-1, -2], [6, -21]]), x ? '#b7a2ff' : '#ffe06a'); } }),
    s_bagua: storm((c) => { circ(c, 0, 0, 23, '#ffd978'); circ(c, 0, 0, 21, '#2a1870'); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); c.fillStyle = '#ffd978'; c.fillRect(-5, -19, i % 2 ? 4 : 10, 2); if (i % 2) c.fillRect(1, -19, 4, 2); c.fillRect(-5, -15.6, 10, 2); c.restore(); } circ(c, 0, 0, 11, CREAM); c.fillStyle = BLACK; c.beginPath(); c.arc(0, 0, 11, Math.PI / 2, -Math.PI / 2); c.arc(0, -5.5, 5.5, -Math.PI / 2, Math.PI / 2, true); c.arc(0, 5.5, 5.5, -Math.PI / 2, Math.PI / 2); c.fill(); circ(c, 0, -5.5, 1.9, BLACK); circ(c, 0, 5.5, 1.9, CREAM); }),
    s_scroll: storm((c) => { for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * TAU / 7); c.fillStyle = '#ffd34d'; c.fillRect(-4.4, -27, 8.8, 15); c.fillStyle = '#c4161c'; c.fillRect(-1, -24.5, 2, 10); c.fillRect(-2.8, -21, 5.6, 1.8); c.restore(); } circ(c, 0, 0, 8, '#fff'); circ(c, 0, 0, 5.6, '#a58cff'); }),
    s_spout: sea((c) => { for (let i = 0; i < 6; i++) { const y = -19 + i * 8, w = 21 - i * 3; curve(c, [-w, y, 0, y + 9, w, y - 2], 5.4, i % 2 ? '#e8ffff' : '#45d8d2'); } }),
    s_frost: sea((c) => { for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); poly(c, [[-4, -5], [0, -26], [4, -5]], '#dffaff'); poly(c, [[0, -5], [0, -26], [4, -5]], '#7fd0ff'); line(c, [[-7, -19], [0, -13], [7, -19]], 2.4, '#fff'); c.restore(); } circ(c, 0, 0, 6, '#fff'); }),
    s_tail: sea((c) => { c.save(); c.scale(0.26, 0.26); c.translate(-12, -14); PN.paintLoongHead(c, 'jade'); c.restore(); wavy(c, -25, 19, 48, 7, '#45d8d2'); wavy(c, -25, 19, 48, 2.6, '#fff0a8'); }),
    u_fire: fire((c) => { c.save(); c.scale(1.08, 1.08); for (const s of [-1, 1]) { poly(c, [[s * 2, 4], [s * 10, -18], [s * 25, -23], [s * 22, -10], [s * 27, -4], [s * 18, 2], [s * 19, 10], [s * 6, 10]], '#ff6a1a'); poly(c, [[s * 2, 2], [s * 11, -13], [s * 20, -16], [s * 13, -3], [s * 6, 6]], '#ffe27a'); } for (const x of [-9, 0, 9]) { curve(c, [0, 8, x * 0.7, 16, x, 23], 3.2, '#ffc24a'); circ(c, x, 23, 3, '#ff4a4a'); circ(c, x, 23, 1.3, '#fff'); } poly(c, [[-5, 9], [5, 9], [4, -12], [-4, -12]], '#fff3c4'); circ(c, 0, -15, 5.4, '#fff3c4'); c.restore(); }),
    u_thunder: storm((c) => { c.fillStyle = '#ffd34d'; c.fillRect(-9, -25, 18, 36); c.fillStyle = '#c4161c'; c.fillRect(-1.3, -21, 2.6, 27); c.fillRect(-6, -18, 12, 2.4); c.fillRect(-5, -10, 10, 2.4); c.fillRect(-6, -2, 12, 2.4); for (const s of [-1, 1]) poly(c, [[s * 17, -18], [s * 12, 2], [s * 17, 1], [s * 13, 19], [s * 24, -3], [s * 19, -2], [s * 23, -18]], '#fff'); poly(c, [[2, 8], [-7, 18], [-1, 18], [-4, 28], [8, 15], [2, 15], [7, 8]], '#fff'); })
  });
  /* 小梅's limb */
  const S3 = PN.draw3, half = (id, s, x, y) => (c) => { c.save(); c.translate(x, y); c.scale(s, s); S3[id](c); c.restore(); }, bloom = (c, x, y, r, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; line(c, [[x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3], [X, Y]], 2.8, i % 2 ? '#ffb23c' : '#fff0b0'); circ(c, X, Y, 2.5, i % 2 ? '#ff6a6a' : '#fff'); } circ(c, x, y, r * 0.17, '#fff'); };
  Object.assign(S3, {
    petal: fire((c) => bloom(c, 0, 0, 22, 12)), sleeve: fire((c) => { for (const [y, k] of [[-9, 1], [7, 0.75]]) { curve(c, [-24 * k, y + 8, -8, y - 18, 6, y + 14, 25 * k, y - 4], 7.5, '#ff8a9c'); curve(c, [-24 * k, y + 8, -8, y - 18, 6, y + 14, 25 * k, y - 4], 2.6, '#ffe3e0'); } }),
    powder: fire((c) => { poly(c, [[-15, -5], [15, -5], [19, 22], [-19, 22]], '#c4161c'); poly(c, [[-15, -5], [15, -5], [16, 2], [-16, 2]], '#ffd34d'); circ(c, 0, 12, 6, '#ffd34d'); curve(c, [0, -5, 4, -14, 12, -15], 3, '#f4e3b8'); bloom(c, 14, -16, 9, 8); }), chant: fire((c) => { for (const [x, y, s] of [[-12, 8, 1], [3, 0, 1], [18, -8, 1]]) poly(c, [[x - 9 * s, y - 13], [x + 2 * s, y], [x - 9 * s, y + 13], [x - 2, y + 13], [x + 9 * s, y], [x - 2, y - 13]], x > 10 ? '#fff' : '#ffd34d'); }),
    hush: fire((c) => { for (const [r, w] of [[22, 3], [14, 3.4]]) curve(c, [-r, 4, -r * 0.5, 4 - r, r * 0.5, 4 - r, r, 4, r * 0.5, 4 + r * 0.8, -r * 0.3, 4 + r * 0.7], w, '#9fe8ff'); for (const x of [-15, 0, 15]) bloom(c, x, x ? -10 : -19, 6, 5); }), double: fire((c) => { half('s_tree', 0.62, -11, 7)(c); half('s_meteor', 0.62, 11, -7)(c); }), sparks: fire((c) => { for (const [x, y, r] of [[-15, 15, 8], [0, 1, 9], [15, -13, 11]]) bloom(c, x, y, r, 8); })
  });
  PN.icons3 = Object.keys(PN.draw3);
  const extra = PN.extra3; PN.extra3 = (t) => { extra(t); t.word('w_fire', PN.t3('w_fire'), 46, '#fff3c0', '#a8180f'); t.word('w_thunder', PN.t3('w_thunder'), 46, '#f4efff', '#3b1f9c'); };
})();
