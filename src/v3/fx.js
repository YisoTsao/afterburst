/* 劈哩啪年 V3: what every event of the new rules looks like. Built on the classic effects: the same pools, the same cut-paper
   explosions, the same camera kicks. Events come in units of the rules and are turned into picture units (K3) here. */
(function () {
  'use strict';
  const PN = globalThis.PN, K = PN.K3, T = PN.TINTS, TAU = Math.PI * 2, R = Math.random, rnd = (a, b) => a + (b - a) * R(), pick = (a) => a[(R() * a.length) | 0], lerp = PN.lerp, F = PN.FIELD3;
  const SHOW = [[1, 0.32, 0.28], [1, 0.72, 0.28], [0.4, 1, 0.62], [0.45, 0.72, 1], [1, 0.45, 0.85], [0.72, 0.5, 1]], GOLD = [1, 0.78, 0.34], PALE = [1, 0.92, 0.66], JADE = [0.55, 1, 0.82], MUD = [1, 0.3, 0.2];
  Object.assign(PN.BLASTS, {
    // One crackle of the closing rope: loud and quick, over before the next one
    rope:   { tint: T.red, star: [['spike1', 'spike3', 'spike0'], 1.25, 0.22], fire: [3, 0.55, 0.3], smoke: [2, 0.5, 0.6], sparks: 6, scraps: 3, mark: ['soot', 0.8, 0.3], kick: [0.03, 0.34], weight: 1 },
    // The whole triangle going up
    triangle: { tint: T.gold, star: [['spike2', 'petal1'], 1.25, 0.46], fire: [13, 0.44, 0.72], ring: [['brush0', 'petals', 'cloud'], 1.5, 0.75], smoke: [12, 0.4, 1.4], sparks: 46, scraps: 46, mark: ['burn', 1.2, 0.7], bend: 0.045, heat: 1, kick: [0.5, 0.8], punch: 0.06, weight: 4 },
    // The swing itself is drawn as a crisp crescent by the view (`arcs`), exactly as wide as it hits; these add its sparks
    slash:  { tint: T.gold, sparks: 7, weight: 1, aim: 1 },
    slashb: { tint: T.silver, sparks: 3, weight: 1, aim: 1 },
    gale:   { tint: T.jade, smoke: [3, 0.3, 0.5], sparks: 5, weight: 1, aim: 1 },
    volley: { tint: T.fire, star: [['spike0', 'spike2'], 1.35, 0.26], fire: [6, 0.6, 0.45], ring: [['brush1'], 1.3, 0.36], smoke: [4, 0.55, 0.9], sparks: 11, scraps: 9, mark: ['burn', 1.1, 0.55], bend: 0.008, heat: 1, kick: [0.12, 0.42], weight: 2 },
    seal:   { tint: T.gold, star: [['spike1', 'petal0'], 1.1, 0.16], sparks: 3, weight: 0 },
    singe:  { tint: T.fire, star: [['spike3', 'spike1'], 1.1, 0.15], sparks: 2, weight: 0 },
    edict:  { tint: T.gold, star: [['petal1', 'spike2'], 1.15, 0.5], fire: [10, 0.42, 0.6], ring: [['jag', 'petals'], 1.4, 0.7], smoke: [9, 0.4, 1.2], sparks: 34, scraps: 26, mark: ['crack', 1.2, 0.8], bend: 0.05, heat: 1, kick: [0.6, 0.85], punch: 0.06, weight: 4 }
  });
  /* The new moves join the clear layer: drawn once more, crisp, on the finished picture (see render/signs.js) */
  const CLEAR = { rope: 1, triangle: 1, slash: 1, slashb: 1, gale: 1, volley: 1, edict: 1 };
  const HUE = { nian: 0, quick: 2, elite: 1, giant: 1, king: 5 }, LOOK = { nian: 'little', quick: 'quick', elite: 'fat', giant: 'giant', king: 'boss' }; PN.LOOK3 = LOOK;

  PN.Fx3 = class extends PN.Fx {
    tally(W) {
      if (!this.numbers) { this.sum = this.elapsed = this.nums.n = W.hits.n = 0; return; }
      const h = W.hits, a = h.a, r = PN.D3.READ;
      for (let i = 0; i < h.n; i++) {
        const j = i * 4;
        if (!this.seen(a[j], a[j + 1], 0)) continue;
        if (!a[j + 3] && a[j + 2] < r.large) {
          this.sum += a[j + 2]; this.sumX = a[j]; this.sumY = a[j + 1]; continue;
        }
        const n = this.nums;
        if (n.n >= n.max) continue;
        this.figure('b', a[j + 2], a[j], a[j + 1], 0.75);
        if (a[j + 3] === 1) { n.a[n.n - 1].crit = true; this.blast('crit', a[j], a[j + 1], 46, null); }
      }
      h.n = 0;
      if (this.elapsed >= r.bucket) {
        if (this.sum && this.nums.n < this.nums.max) {
          this.figure('b', this.sum, this.sumX, this.sumY, 0.55);
          this.nums.a[this.nums.n - 1].summary = true;
        }
        this.elapsed %= r.bucket; this.sum = 0;
      }
    }
    constructor() { super(); this.field = { x: F.hw + 210, y: F.hh + 210, lx: F.hw + 14, ly: F.hh + 14 }; this.tier = 0; this.numbers = true; }
    clear() { super.clear(); this.sum = this.elapsed = 0; this.late = []; this.arcs = []; this.held = []; this.ring = null; this.lane = null; this.clouds = []; }
    soon(t, fn) { if (this.late.length < 400) this.late.push({ t, fn }); }
    blast(name, x, y, r, o) { super.blast(name, x, y, r, o); if (CLEAR[name] && this.B.n) { const b = this.B.a[this.B.n - 1]; if (b.q === PN.BLASTS[name] && b.t === 0) b.sign = name; } }
    call(w, x, y, dur, hush) { this.words.n = 0; this.word(w, x, y - 96, dur || 0.75); this.hush = hush === undefined ? 1 : hush; }

    /* ---- the rope burns back ---- from the lamp she just lit along both its edges, then the far edge from both ends.
       0.45 seconds, and what stands inside goes when the fire has closed round it. */
    closing(e, S) {
      const g = e.set, P = g.pts.map((q) => ({ x: q.x * K, y: q.y * K })), c = P[g.visited[2]], a = P[g.visited[0]], b = P[g.visited[1]], x = e.x * K, y = e.y * K, n = e.n, area = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / 2, r = Math.sqrt(area), lv = PN.D3.LINK.grades[e.grade - 1];
      if (!this.calm) this.halt(PN.D3.LINK.freeze, true);
      const run = (p, q, t0, t1, both) => { const len = Math.hypot(q.x - p.x, q.y - p.y), m = Math.max(4, Math.round(len / 36)); for (let i = 0; i <= m; i++) { const u = i / m, w = both ? 1 - Math.abs(u * 2 - 1) : u; this.soon(lerp(t0, t1, w), () => { const X = lerp(p.x, q.x, u), Y = lerp(p.y, q.y, u); this.blast('rope', X + rnd(-5, 5), Y + rnd(-5, 5), rnd(30, 40), { tint: i % 3 ? T.red : T.gold, lv: 3 }); if (i % 2) this.light(X, Y, 170, [1, 0.5, 0.24], 0.26, 0.6); if (i % 3 === 0) this.crackle && this.crackle(i); }); } };
      this.ring = { a, b, c, poly: P, t: 0 }; run(c, a, 0, 0.27); run(c, b, 0, 0.27); run(a, b, 0.24, 0.43, true); this.squash = 1;
      for (const q of P) this.soon(0.4, () => { this.blast('relic', q.x, q.y - 40, 74, { lv: 4, tint: T.gold }); this.shell(q.x, q.y - 60, pick(SHOW), 1.9, pick(['ring', 'star', 'peony']), 190); });
      this.soon(0.45, () => {
        const h = this.hearths.take(); if (h) { h.poly = P; h.life = 0.5; }  this.blast('triangle', x, y, r * 0.92, { lv }); this.wave(x, y, r * 2.8, 0.75, 0.034); this.light(x, y, r * 4, [1, 0.72, 0.36], 0.6, 1); this.gust(x, y, r * 2.2, 280); this.burst(x, y, 50, GOLD, 2.4, 'peony'); if (e.grade >= 2) { this.burst(x, y, 60, SHOW[0], 2.2, 'ring'); this.burst(x, y, 40, SHOW[4], 1.8, 'willow'); } this.call('w_ring', x, y - 30, 0.95, e.grade === 3 && !this.calm ? 0.8 : 0); if (this.boom) this.boom(n);
        const q = this.quality; for (let i = 0; i < (18 + n * 2) * q; i++) { let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } this.spark(a.x + (b.x - a.x) * u + (c.x - a.x) * v, a.y + (b.y - a.y) * u + (c.y - a.y) * v, 5, R() * TAU, rnd(10, 80), rnd(240, 620), R() < 0.5 ? GOLD : SHOW[0], rnd(0.5, 1), 5, 420, 1.4); }
      });
      // Strings of bangers go off all over the inside, not only in the middle
      const more = PN.D3.LINK.shells[e.grade - 1]; for (let i = 0; i < more; i++) { let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } u = 0.08 + u * 0.8; v = 0.08 + v * 0.8; this.soon(0.47 + i * 0.028, () => this.blast(i % 3 ? 'ult' : 'bomb', a.x + (b.x - a.x) * u + (c.x - a.x) * v, a.y + (b.y - a.y) * u + (c.y - a.y) * v, rnd(44, 66), { lv: 5, tint: PN.SHOWS[i % 6] })); }

    }
    /* Struck off the list by the rules at once, but the picture lets them stand until the fire gets to them */
    hold(e) { if (this.held.length < 260) this.held.push({ x: e.x, y: e.y, r: e.r, type: e.type, kind: e.kind, tier: e.tier, hue: e.hue, dx: e.dx, dy: e.dy, face: e.face, t: 0, when: 0.45 + R() * 0.16 }); else this.fallen(e); }

    cannon(e) {
      const D = PN.D3.CANNON, x = e.x * K, y = e.y * K, c = Math.cos(e.a), s = Math.sin(e.a), L = D.len * K, W = D.w * K; this.call('w_cannon', x, y, 0.7, 0.7); this.lane = { x, y, a: e.a, L, W, t: 0 }; this.halt(0.035); this.push(-c, -s, 190); this.squash = 1; this.blast('dashend', x + c * 34, y + s * 34, 62, { a: e.a, lv: 5 }); this.light(x, y, 420, [1, 0.62, 0.28], 0.4, 1);
      for (let i = 0; i < 6; i++) this.soon(i * 0.032, () => { const d = (i + 0.7) / 6 * L, o = i % 2 ? 16 : -16; this.blast(i === 5 ? 'bomb' : 'volley', x + c * d - s * o, y + s * d + c * o, W * (i === 5 ? 0.62 : 0.52), { lv: 5, tint: i % 2 ? T.fire : T.gold }); if (i === 5) this.wave(x + c * d, y + s * d, 330, 0.5, 0.028); });
      for (let i = 0; i < 26 * this.quality; i++) this.spark(x + c * 20, y + s * 20, 10, e.a + rnd(-0.32, 0.32), rnd(300, 1000), rnd(0, 90), R() < 0.5 ? PALE : GOLD, rnd(0.25, 0.5), 5.4);
    }
    /* Her ultimate before it wakens: a crown of fireworks as wide as it really reaches */
    crown(x, y, r, id) {
      const tint = { fire: T.fire, charm: T.gold, cracker: T.red, coin: T.gold, sword: T.silver, lantern: T.rose, dragon: T.gold, fan: T.jade }[id] || T.gold; this.halt(0.1); this.jolt(0.7, 0.85); this.punch(0.09); this.wave(x, y, r * 3.4, 0.9, 0.055); this.art(3, x, y, r * 1.35, r * 1.2, 1.5, [1, 0.86, 0.45], [1, 0.34, 0.14], 0.8, true); this.blast('finale', x, y, r * 0.86, { lv: 6, tint }); this.light(x, y, r * 4, [1, 0.8, 0.5], 0.9, 1);
      for (let i = 0; i < 44 * this.quality; i++) this.spark(x, y, 20, R() * TAU, rnd(200, 800), rnd(50, 460), GOLD, rnd(0.4, 1), 6);
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU * 2.6, d = r * (0.35 + 0.6 * ((i * 0.618) % 1)); this.soon(0.06 + i * 0.045, () => { this.blast('ult', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, rnd(52, 74), { lv: 6, tint: PN.SHOWS[i % 6] }); if (i % 3 === 0) this.shell(x + Math.cos(a) * d, y + Math.sin(a) * d, SHOW[i % 6], 2, pick(['peony', 'ring', 'star', 'willow']), rnd(180, 320)); }); }
    }
    ultimate(e, S, W) {
      const x = e.x * K, y = e.y * K; this.call('w_ult', x, y, 1, 1.5); this.squash = 1; if (!e.awake) { this.crown(x, y, e.r * K, e.id); return; }
      this.halt(0.12); this.jolt(0.6, 0.85); this.punch(0.08); this.blast('awaken', x, y, 150, { lv: 6 }); this.wave(x, y, 760, 0.8, 0.045); this.light(x, y, 700, [1, 0.8, 0.5], 0.8, 1); const v = this.view;
      if (e.id === 'lantern') { for (let i = 0; i < 34; i++) this.soon(i * 0.022, () => { const X = v.x + rnd(-v.w, v.w), Y = v.y + rnd(-v.h, v.h); this.blast('ult', X, Y, rnd(54, 84), { lv: 6, tint: i % 2 ? T.gold : T.rose }); if (i % 4 === 0) this.shell(X, Y, SHOW[i % 6], 2.2, 'peony', 260); }); this.art(3, x, y, v.w, v.h, 1.6, [1, 0.8, 0.45], [1, 0.4, 0.3], 0.7, true); }
      else if (e.id === 'fan') { const r = PN.D3.AWAKE.fan.reach * K; for (let i = 0; i < 6; i++) this.soon(i * 0.06, () => { const q = r * (0.35 + i * 0.13); for (const o of [-0.9, 0, 0.9]) this.blast('gale', x, y, q, { lv: 6, a: e.a + o }); this.gust(x, y, q, 420); this.arcs.push({ x, y, a: e.a, arc: Math.PI, r: q, t: 0, dur: 0.3, c: [0.36, 0.94, 0.72], thin: true }); this.wave(x, y, q * 1.6, 0.4, 0.02); }); this.breeze(x, y, e.a, Math.PI, r, 90); }

    }
    breeze(x, y, a, arc, r, n, back) { for (let i = 0; i < n * this.quality; i++) { const b = a + rnd(-0.5, 0.5) * arc, d = back ? r : rnd(10, r * 0.4), p = this.spark(x + Math.cos(b) * d, y + Math.sin(b) * d, 8, back ? b + Math.PI : b, rnd(1.6, 3) * r, rnd(0, 50), R() < 0.6 ? JADE : [0.95, 1, 0.98], rnd(0.3, 0.55), rnd(4, 7), 20, 1.6); p.air = 0.6; } }

    /* ---- the danger marks strike ---- */
    strike(h, W) {
      const x = h.x * K, y = h.y * K, O = { lv: 4, tint: T.bane };
      // What he only does on this street: a wave down each road of water, a stall coming down
      if (h.own === 'river') { const c = Math.cos(h.a), s = Math.sin(h.a), L = h.len * K, w = h.w * K; for (let d = 40; d < L; d += 54) this.soon(d / L * 0.24, () => { this.blast('split', x + c * d, y + s * d, w * 0.8, { lv: 4, a: h.a, tint: T.silver }); if (d % 108 < 54) this.wave(x + c * d, y + s * d, w * 1.6, 0.35, 0.02); }); this.jolt(0.3, 0.7); return; }
      if (h.falls) { this.blast('land', x, y, h.r * K, O); this.blast('bomb', x, y, h.r * K * 0.8, { lv: 4, tint: T.fire }); this.jolt(0.24, 0.7); for (let i = 0; i < 10 * this.quality; i++) this.spark(x, y, 10, R() * TAU, rnd(60, 240), rnd(120, 380), MUD, rnd(0.4, 0.8), 6); return; }
      if (h.kind === 'lane') { const ax = Math.cos(h.a), ay = Math.sin(h.a), L = h.len * K, w = h.w * K; if (h.claw) { this.blast('strike', x + ax * L * 0.5, y + ay * L * 0.5, w * 0.7, O); for (let i = 0; i < 3; i++) for (let d = 30; d < L; d += 56) { const o = (i - 1) * w * 0.3; this.soon(d / L * 0.1, () => this.blast('split', x + ax * d - ay * o, y + ay * d + ax * o, w * 0.42, { lv: 3, a: h.a, tint: T.bane })); } } else for (let d = 34; d < L; d += 52) this.soon(d / L * 0.22, () => { this.blast('split', x + ax * d, y + ay * d, w * 0.66, { lv: 3, a: h.a, tint: T.bane }); this.blast('pounce', x + ax * d, y + ay * d, w * 0.5, { lv: 2 }); }); this.jolt(h.charge ? 0.4 : 0.22, 0.7); }
      else if (h.kind === 'ring') { const n = 14, m = (h.r0 + h.r) / 2 * K; for (let i = 0; i < n; i++) { const a = h.a + h.gap / 2 + 0.16 + (TAU - h.gap - 0.32) * i / (n - 1); this.blast('strike', x + Math.cos(a) * m, y + Math.sin(a) * m, (h.r - h.r0) * K * 0.62, O); } this.blast('beat', x, y, h.r * K, { lv: 5, tint: T.bane }); this.wave(x, y, h.r * K * 1.8, 0.6, 0.03); this.jolt(0.4, 0.7); }
      else { this.blast(h.slam ? 'land' : 'strike', x, y, h.r * K, O); this.light(x, y, h.r * K * 3, [1, 0.3, 0.2], 0.4, 0.8); if (h.slam) { this.wave(x, y, 420, 0.6, 0.035); this.jolt(0.45, 0.7); this.blast('strike', x, y, h.r * K * 0.7, O); } }

    }

    /* e: an event of the rules. S: the rules. W: the same night in picture units, see view.js */
    handle3(e, S, W) {
      const x = e.x * K, y = e.y * K, q = this.quality, p = W.p;
      switch (e.t) {
        case 'hit': { const H = W.hits; if (this.numbers && H.n < 600 && e.by !== 'lamp') { const o = H.n++ * 4; H.a[o] = x; H.a[o + 1] = y - 20; H.a[o + 2] = e.n; H.a[o + 3] = e.big ? 1 : e.link || S.has(e.by)?.fused || S.has(e.by)?.evolved ? 2 : 0; } break; }
        case 'kill': {
          if (e.type === 'king') break; const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1, f = this.dead || (this.dead = {}); f.x = x; f.y = y; f.r = e.r * K; f.type = LOOK[e.type]; f.kind = e.kind; f.tier = this.tier; f.hue = HUE[e.type]; f.dx = dx / d; f.dy = dy / d; f.face = dx > 0 ? -1 : 1; if (e.by === 'lamp') this.hold(f); else { this.fallen(f); if (e.type === 'giant') { this.blast('finale', x, y, 130, { lv: 6 }); this.wave(x, y, 520, 0.8, 0.04); } } break;
        }
        case 'hurt': case 'levelup': super.handle(e.t === 'hurt' ? { t: 'hurt', n: e.n, x, y } : { t: 'levelup', x: p.x, y: p.y }, W); break;
        case 'heal': if (e.n > 2.5) super.handle({ t: 'heal', x: p.x, y: p.y }, W); break;
        case 'coin': this.light(x, y, 160, [1, 0.8, 0.4], 0.35, 0.6); for (let i = 0; i < 9 * q + 2; i++) this.spark(x, y, 10, R() * TAU, rnd(40, 160), rnd(120, 320), GOLD, rnd(0.3, 0.6), 4.6); break;
        case 'gem': if (e.size || e.n % 4 === 1) for (let i = 0; i < (e.size === 2 ? 10 : 2) * q; i++) this.spark(p.x, p.y, 26, R() * TAU, rnd(30, 120), rnd(60, 200), e.size === 2 ? GOLD : e.size ? [0.5, 0.82, 1] : [0.55, 1, 0.7], rnd(0.2, 0.4), 4); break;
        case 'dash': { const dx = e.x1 - e.x, dy = e.y1 - e.y, d = Math.hypot(dx, dy) || 1; super.handle({ t: 'dash', x, y, ax: dx / d, ay: dy / d }, W); for (let i = 1; i < 5; i++) this.soon(i * 0.03, () => this.fire(lerp(x, e.x1 * K, i / 5), lerp(y, e.y1 * K, i / 5), 16, 3)); break; }
        case 'cannon': this.cannon(e); break;
        case 'vortex': super.handle({ t: 'vortex', x, y, r: S.whirlR * K }, W); break;
        case 'ult': this.ultimate(e, S, W); break;

        /* the lamps */
        case 'lamps': e.set.pts.forEach((o, i) => this.soon(i * 0.12, () => { this.blast('relic', o.x * K, o.y * K, 62, { tint: T.jade }); this.light(o.x * K, o.y * K - 60, 260, [0.4, 0.95, 0.95], 0.6, 0.8); })); break;
        case 'lamplit': this.blast('relic', x, y - 30, 86, { lv: 4, tint: T.gold }); this.wave(x, y, 260, 0.5, 0.016); this.light(x, y - 60, 420, [1, 0.76, 0.36], 0.8, 1); this.shell(x, y - 80, GOLD, 1.5, 'star', 130); for (let i = 0; i < 20 * q; i++) this.spark(x, y, 70, R() * TAU, rnd(40, 200), rnd(60, 300), PALE, rnd(0.4, 0.8), 5); if (e.n > 1) this.squash = 1; break;
        case 'lampslost': for (const o of e.set.pts) this.blast('poof', o.x * K, o.y * K - 60, 46, { tint: T.dust }); break;
        case 'lampclose': this.closing(e, S); break;
        case 'again': { const r = e.r * K; super.handle({ t: 'awaken', x, y }, W); this.words.n = 0; this.blast('finale', x, y, r, { lv: 6, tint: T.gold }); this.wave(x, y, r * 2.6, 0.9, 0.05); this.light(x, y, r * 3, [1, 0.8, 0.4], 1, 1); this.halt(0.09); this.paper(x, y, 60, 2.2); break; }
        case 'roped': for (let i = 0; i < 2; i++) this.spark(x, y, 6, R() * TAU, rnd(30, 90), rnd(60, 160), GOLD, 0.3, 3.6); break;

        /* her weapons */
        case 'singe': this.blast('singe', x, y - 10, 24); if (R() < 0.6) this.fire(x, y, 8, 1); break;
        case 'draw': this.blast('whirl', x, y, e.r * K, { tint: T.fire }); this.wave(x, y, e.r * K * 1.7, 0.5, -0.02); break;
        case 'charm': case 'coins': case 'toss': { const c = e.t === 'charm' ? PALE : GOLD, a = Math.atan2(S.aim.y, S.aim.x); for (let i = 0; i < 4 * q + 1; i++) this.spark(p.x + S.aim.x * 16, p.y - 16 + S.aim.y * 16, 8, a + rnd(-0.6, 0.6), rnd(120, 360), 20, c, 0.2, 4.6); break; }
        case 'stick': this.blast(e.kind === 'bee' || e.kind === 'frag' ? 'rocket' : 'seal', x, y - 10, e.kind === 'wave' || e.kind === 'sword' ? 34 : 24, e.kind === 'blade' ? { tint: T.jade } : e.kind === 'charm' || e.kind === 'slip' ? { tint: T.red } : null); break;
        case 'burst': {
          const r = e.r * K; if (e.kind === 'edict') { this.blast('edict', x, y, r, { lv: 6 }); this.wave(x, y, r * 2.4, 0.8, 0.05); this.halt(0.07); this.burst(x, y, 50, GOLD, 2.8, 'peony'); this.paper(x, y, 50, 2.2); } else if (e.kind === 'feast') { this.blast('bomb', x, y, r, { lv: 6, tint: pick(PN.SHOWS), from: p }); this.shell(x, y, pick(SHOW), 2, 'peony', 220); this.jolt(0.2, 0.7); } else if (e.kind === 'drop') { this.blast('volley', x, y, r, { lv: 5, tint: T.silver }); this.blast('crit', x, y, r * 0.8); }
          else if (e.small) this.blast('volley', x, y, r, { lv: 4, tint: T.gold }); else { this.blast('bomb', x, y, r, { lv: e.r > 80 ? 6 : 1 + S.main.lv, from: p }); if (e.r > 80) { this.wave(x, y, r * 2.4, 0.6, 0.03); this.jolt(0.2, 0.6); } } break;
        }
        case 'slash': { const r = e.r * K; this.arcs.push({ x, y, a: e.a, arc: e.arc, r, t: 0, dur: e.big ? 0.34 : 0.24, back: e.back, c: e.big ? [1, 0.45, 0.16] : e.back ? [0.78, 0.88, 1] : [1, 0.8, 0.3], her: true }); for (const o of e.arc > 2.4 ? [-0.62, 0.62] : [0]) this.blast(e.back ? 'slashb' : 'slash', x, y, r, { lv: 5, a: e.a + o, tint: e.big ? T.fire : undefined }); for (let i = 0; i < 9 * q; i++) { const a = e.a + rnd(-0.5, 0.5) * e.arc; this.spark(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 8, a + 1.5, rnd(80, 260), rnd(0, 80), e.back ? [0.8, 0.88, 1] : PALE, 0.28, 5); } break; }
        case 'gust': { const r = e.r * K; for (let i = 0; i < 3; i++) this.arcs.push({ x, y, a: e.a, arc: e.arc, r: r * (0.5 + i * 0.25), t: -(e.back ? 2 - i : i) * 0.05, dur: 0.26, back: e.back, c: [0.36, 0.94, 0.72], thin: true, her: true }); for (let i = 0; i < 3; i++) this.soon((e.back ? 2 - i : i) * 0.05, () => { const w = r * (0.5 + i * 0.25); for (const o of e.arc > 1.8 ? [-0.42, 0.42] : [0]) this.blast('gale', x, y, w, { lv: 3, a: e.a + o }); }); this.gust(x + Math.cos(e.a) * r * 0.5, y + Math.sin(e.a) * r * 0.5, r * 0.7, e.back ? -200 : 260); this.breeze(x, y, e.a, e.arc, r, 26, e.back); break; }
        case 'lamp': this.blast('relic', x, y, 58, { tint: T.rose }); this.light(x, y, 240, [1, 0.7, 0.4], 0.5, 0.7); break;
        case 'dragon': this.blast('dash', x, y, 74, { a: e.a + Math.PI, tint: T.fire }); this.light(x, y, 320, [1, 0.6, 0.3], 0.4, 0.8); break;
        case 'bees': super.handle({ t: 'bee', x, y, a: e.a }, W); this.blast('dash', x, y, 40, { a: e.a, tint: T.jade }); break;

        /* the big ones */
        case 'giant': this.blast('beat', x, y, 170, { lv: 4, tint: T.bane }); this.wave(x, y, 420, 0.7, 0.024); this.jolt(0.4, 0.6); break;
        case 'gone': for (let i = 0; i < 3; i++) this.blast('land', W.gone.x + rnd(-30, 30), W.gone.y + rnd(-20, 20), 70, { tint: T.dust }); break;
        case 'king': super.handle({ t: 'boss', x, y }, W); break;
        case 'strike': this.strike(e.h, W); break;

        /* chests, and the beast that walks with her */
        case 'chestfall': this.light(x, y, 260, [1, 0.8, 0.4], 0.5, 0.8); for (let i = 0; i < 12 * q; i++) this.spark(x, y, 10, R() * TAU, rnd(40, 200), rnd(120, 340), GOLD, rnd(0.3, 0.6), 4.6); break;
        case 'chest': { this.blast(e.big ? 'finale' : 'relic', p.x, p.y - 20, e.big ? 150 : 96, { lv: e.big ? 6 : 4, tint: T.gold }); this.light(p.x, p.y, 460, [1, 0.8, 0.4], 0.7, 1); this.squash = 1; this.burst(p.x, p.y, e.big ? 44 : 24, GOLD, 2, 'peony'); if (e.big) { this.wave(p.x, p.y, 520, 0.7, 0.03); this.paper(p.x, p.y, 40, 2); } if (e.got.some((g) => g.kind === 'evolve')) { super.handle({ t: 'awaken', x: p.x, y: p.y }, W); this.words.n = 0; this.word('w_fuse', p.x, p.y - 108, 1.5); } break; }
        case 'petland': this.blast('land', x, y, e.r * K, { lv: 4, tint: T.gold }); this.wave(x, y, e.r * K * 2, 0.4, 0.016); this.gust(x, y, e.r * K, 120); break;
        case 'petwave': { const r = e.r * K; this.blast('beat', x, y, r, { lv: 4, tint: T.jade }); this.wave(x, y, r * 2, 0.5, 0.022); this.gust(x, y, r, 220); break; }
        case 'petcast': for (let i = 0; i < 5 * q; i++) this.spark(x, y - 30, 8, e.a + rnd(-0.5, 0.5), rnd(120, 360), 20, GOLD, 0.25, 4.6); break;
        case 'petbolt': this.light(x, y - 20, 240, [0.5, 0.85, 1], 0.3, 0.8); break;
        case 'petshell': if (!e.on) { this.blast('block', x, y, 110, { lv: 4, tint: T.jade }); this.wave(x, y, 300, 0.5, 0.02); } break;
        case 'kingdown': super.handle({ t: 'bossdown', x, y, segs: W.segs }, W); for (let i = 0; i < 16; i++) this.soon(0.2 + i * 0.09, () => { const v = this.view; this.show(v.x, v.y + v.h * 0.35, v.w * 0.9, v.h * 0.7, 0.8); }); break;
        case 'picked': if (e.kind === 'branch' || e.kind === 'active') { super.handle({ t: 'awaken', x: p.x, y: p.y }, W); this.words.n = 0; if (e.kind === 'branch') this.word('w_evolve', p.x, p.y - 108, 1.5); } else if (e.kind !== 'fill') this.blast('relic', p.x, p.y, 74, { tint: e.kind === 'passive' ? T.jade : T.gold }); break;
        case 'fused': case 'awake': super.handle({ t: 'awaken', x: p.x, y: p.y }, W); if (e.t === 'fused') { this.words.n = 0; this.word('w_fuse', p.x, p.y - 108, 1.5); this.blast('finale', p.x, p.y, 170, { lv: 6, tint: T.violet }); } break;
        case 'streak': for (let i = 0; i < 3; i++) this.shell(p.x + (i - 1) * 110, p.y, SHOW[(e.n / 50 + i | 0) % 6], 1.8, 'ring', 240); break;
      }
    }

    /* What burns, blows and glitters for as long as something lasts */
    burn3(S, W, dt) {
      super.burn(W, dt); if (dt <= 0) return; const q = this.quality, each = dt * 60;
      for (const s of W.sweeps) { if (s.kind === 'coin') { if (R() < 0.7 * q) this.spark(s.x, s.y, 10, R() * TAU, rnd(20, 90), rnd(10, 90), GOLD, 0.35, 4.6); continue; } this.fire(s.x, s.y, s.w * 0.4, Math.ceil(5 * each * q)); if ((s.acc = (s.acc || 0) + dt) > 0.045) { s.acc = 0; this.blast('volley', s.x + rnd(-0.4, 0.4) * s.w, s.y + rnd(-0.4, 0.4) * s.w, s.w * 0.36, { lv: 5, tint: R() < 0.5 ? T.fire : T.gold }); this.light(s.x, s.y, 420, [1, 0.6, 0.25], 0.4, 0.9); } }
      for (const g of W.gusts) for (let i = 0; i < 2 * q * each; i++) { const a = R() * TAU, d = g.r * rnd(0.3, 1); this.part(0, g.x + Math.cos(a) * d, g.y + Math.sin(a) * d * 0.8, rnd(0, 60), -Math.sin(a) * 260, Math.cos(a) * 200, rnd(40, 160), 0, 0.6, rnd(0.2, 0.45), rnd(3, 6), R() < 0.5 ? JADE : [1, 1, 1]); }
      for (const l of W.zones3) if (R() < 0.2 * q * each) this.ember(l.x + rnd(-1, 1) * l.r * 0.8, l.y + rnd(-1, 1) * l.r * 0.7, 6, 26, GOLD);
      let k = 0; for (const f of W.foes) if (f.lit && k < 60 && R() < 0.16 * q * each) { k++; if (this.seen(f.x, f.y, 20)) this.flame(f.x + rnd(-6, 6), f.y - f.r, 6, rnd(16, 24), rnd(30, 80), rnd(0.2, 0.36), T.fire); }
      if (S.lampSet && S.lampSet.status === 'open') for (const o of S.lampSet.pts) if (o.lit && R() < 0.3 * q * each) this.spark(o.x * K, o.y * K, 80, R() * TAU, rnd(20, 70), rnd(20, 120), PALE, rnd(0.3, 0.6), 4);
      for (const h of S.hazards) if (h.charge && R() < 0.5 * q) this.spark(h.x * K, h.y * K, 6, h.a + Math.PI + rnd(-0.6, 0.6), rnd(80, 260), rnd(20, 90), MUD, 0.4, 5);
    }
    step(dt) {
      super.step(dt); if (!(dt > 0)) return; let L = this.late; if (L.length) { const now = []; for (const q of L) if ((q.t -= dt) <= 0) now.push(q); if (now.length) { this.late = L.filter((q) => q.t > 0); for (const q of now) q.fn(); } }
      if (this.held.length) { let n = 0; const H = this.held; for (const h of H) if ((h.t += dt) < h.when) H[n++] = h; else { this.fallen(h); if (n % 3 === 0) this.blast('pop', h.x, h.y - 14, 32, { tint: pick(PN.SHOWS) }); if (h.type === 'giant') this.blast('finale', h.x, h.y, 130, { lv: 6 }); } H.length = n; }
      for (const c of this.arcs) c.t += dt; this.arcs = this.arcs.filter((c) => c.t < c.dur); if (this.ring && (this.ring.t += dt) > 0.46) this.ring = null; if (this.lane && (this.lane.t += dt) > 0.34) this.lane = null;
    }
  };
})();
