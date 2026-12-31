/* 劈哩啪年 V3: how 阿鐵's moves look and sound. Hers are paper, petals and many colours; his are white-hot iron, black crust and
   blue steel, and no paper ever flies. As with hers, everything is drawn twice: once with light, smoke and sparks, and once
   more crisp on the finished picture, at the size it really works:
     swing  steel crescent with the hammer at its edge     slam   jagged steel ring and cracks
     pool   orange puddle with a dark rim                  bloom  a tree of iron: nine falling branches with bright tips
     anvil  blue ring closing in, then the anvil itself    charge three steel arrowheads */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, K = PN.K3, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), { clamp, lerp } = PN, R = Math.random, rnd = (a, b) => a + (b - a) * R(), tint = (c, a) => rgba(c[0], c[1], c[2], a);
  const STEEL = [0.62, 0.8, 1], IRON = [1, 0.56, 0.12], HOT = [1, 0.84, 0.36], PALE = [1, 0.96, 0.76], INK = [0.13, 0.03, 0.11], CRUST = [0.24, 0.05, 0.05];
  const T = PN.TINTS; T.iron = { ink: [0.2, 0.05, 0.05], deep: [0.78, 0.2, 0.04], mid: [1, 0.56, 0.1], hot: [1, 0.86, 0.4], cream: [1, 0.98, 0.84], smoke: [[0.4, 0.4, 0.47], [0.22, 0.21, 0.29]] }; T.steel = { ink: [0.07, 0.1, 0.2], deep: [0.24, 0.34, 0.56], mid: [0.56, 0.72, 0.94], hot: [0.86, 0.94, 1], cream: [1, 1, 1], smoke: [[0.56, 0.6, 0.7], [0.32, 0.35, 0.46]] };
  Object.assign(PN.BLASTS, {
    flower:  { tint: T.iron, star: [['spike0', 'spike2'], 1.05, 0.24], ring: [['brush0'], 1.08, 0.36], smoke: [4, 0.42, 0.85], sparks: 12, mark: ['burn', 1, 0.5], bend: 0.008, heat: 1, kick: [0.1, 0.42], weight: 2 },
    slam:    { tint: T.steel, star: [['spike2'], 1.1, 0.2], ring: [['jag', 'cloud'], 1.1, 0.4], smoke: [7, 0.4, 0.8], sparks: 14, mark: ['crack', 1.2, 0.7], bend: 0.018, kick: [0.24, 0.46], weight: 2 },
    tremor:  { tint: T.steel, ring: [['brush0', 'brush1'], 1.02, 0.42], smoke: [8, 0.2, 0.6], weight: 1 },
    clunk:   { tint: T.steel, star: [['spike1', 'spike3'], 1.1, 0.14], sparks: 4, weight: 0 },
    clang:   { tint: T.steel, star: [['spike0'], 1.25, 0.3], ring: [['jag', 'cloud', 'brush0'], 1.12, 0.6], smoke: [12, 0.4, 1.2], sparks: 30, mark: ['crack', 1.4, 0.85], bend: 0.04, kick: [0.5, 0.74], punch: 0.05, weight: 3 },
    puff:    { tint: T.iron, ring: [['cloud', 'brush1'], 1.04, 0.5], smoke: [9, 0.26, 0.6], sparks: 14, bend: 0.014, weight: 1 },
    plop:    { tint: T.iron, star: [['spike3'], 1.1, 0.18], smoke: [3, 0.4, 0.5], sparks: 9, mark: ['burn', 0.9, 0.4], weight: 1 }
  });
  const F = PN.Fx3.prototype, V = PN.View3.prototype, mine = (S) => S && S.who === 'smith';

  /* ---- what each event sets off ---- */
  /* Molten drops: they fly up, fall, and go out where they land */
  F.drops = function (x, y, a, arc, n, s0, s1, up0, up1, size) { n *= 0.3 + 0.7 * this.quality; for (let i = 0; i < n; i++) { const p = this.spark(x, y, 8, a + rnd(-0.5, 0.5) * arc, rnd(s0, s1), rnd(up0, up1), R() < 0.35 ? PALE : R() < 0.6 ? HOT : IRON, rnd(0.45, 0.95), size || rnd(4, 7), 640, 1.1); p.tw = R() < 0.25; } };
  F.flower = function (x, y, r, big) {
    if (this.trees.length > 30) this.trees.shift(); this.trees.push({ x, y, r, t: 0, dur: big ? 0.95 : 0.6, big, seed: R() * 6 }); this.blast('flower', x, y, r, { lv: big ? 6 : 4 }); this.light(x, y - 20, r * 3.4, [1, 0.68, 0.28], big ? 0.8 : 0.45, 1);
    this.drops(x, y, 0, TAU, big ? 60 : 24, r * 0.4, r * 2, r * 2.4, r * 5); this.gust(x, y, r * 1.6, 190);
  };
  const SEE = {
    swing(e, x, y) { const r = e.r * K; this.hit = { a: e.a, arc: e.arc, dir: e.dir, t: 0, dur: 0.26, r }; this.arcs.push({ x, y, a: e.a, arc: e.arc, r, t: 0, dur: 0.28, back: e.dir < 0, c: STEEL, her: true }); this.push(Math.cos(e.a), Math.sin(e.a), 34); this.drops(x + Math.cos(e.a) * r * 0.7, y + Math.sin(e.a) * r * 0.7, e.a + e.dir * 1.2, 1.4, 12, 120, 420, 20, 180); },
    raise(e) { this.hit = { slam: true, a: e.a, t: 0, dur: e.wait + 0.26, wait: e.wait }; },
    slam(e, x, y) { if(this.hit?.slam)this.hit.impact=true; const r = e.r * K; this.squash = 1; this.blast('slam', x, y, r, { lv: e.big ? 6 : 4, tint: T.steel }); this.quakes.push({ x, y, r, t: 0, a: e.a }); this.drops(x, y, 0, TAU, e.big ? 34 : 22, 80, 380, 160, 420); this.light(x, y, r * 2.6, [1, 0.7, 0.4], 0.3, 0.8); if (e.big) { this.wave(x, y, r * 2.2, 0.5, 0.024); this.halt(0.03); } },
    tremor(e, x, y) { this.blast('tremor', x, y, e.r * K); },
    pour(e, x, y) { this.fire(x, y, e.r * K * 0.5, 2, T.iron); },
    bloom(e, x, y) { this.flower(x, y, e.r * K, false); if (e.n >= 6) { this.jolt(0.12, 0.6); if (e.n % 6 === 0) this.wave(x, y, e.r * K * 3, 0.5, 0.02); } },
    splash(e, x, y) {
      const r = e.r * K, c = Math.cos(e.a), s = Math.sin(e.a); this.call('w_splash', x, y, 0.7, 0.6); this.squash = 1; this.push(-c, -s, 150); this.light(x + c * r * 0.5, y + s * r * 0.5, r * 2, [1, 0.6, 0.24], 0.5, 1); this.sheets.push({ x, y, a: e.a, arc: e.arc, r, t: 0, dur: 0.42 });
      this.drops(x + c * 20, y + s * 20, e.a, e.arc, 60, 260, 900, 60, 300); for (let i = 0; i < 9; i++) this.soon(0.05 + i * 0.02, () => { const a = e.a + rnd(-0.45, 0.45) * e.arc, d = r * rnd(0.3, 0.95); this.blast('plop', x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(26, 44), { lv: 4 }); this.fire(x + Math.cos(a) * d, y + Math.sin(a) * d, 20, 2, T.iron); });
    },
    anvil(e, x, y) { this.call('w_anvil', this.at.x, this.at.y, 0.8, 0.5); this.light(x, y, 260, STEEL, 0.6, 0.7); },
    clang(e, x, y) { const r = e.r * K; this.halt(0.06); this.blast('clang', x, y, r, { lv: 6 }); this.quakes.push({ x, y, r, t: 0, a: 0, big: true }); this.wave(x, y, r * 3, 0.7, 0.045); this.light(x, y, r * 3, [0.8, 0.9, 1], 0.5, 1); this.drops(x, y, 0, TAU, 46, 140, 620, 160, 480); this.gust(x, y, r * 2.4, 320); },
    charge(e, x, y) { const x1 = e.x1 * K, y1 = e.y1 * K, a = Math.atan2(y1 - y, x1 - x); this.call('w_charge', x, y, 0.6, 0.4); this.squash = 1; this.push(Math.cos(a), Math.sin(a), 170); this.rush = { x0: x, y0: y, a, t: 0 }; this.blast('dash', x, y, 70, { a: a + Math.PI, tint: T.steel }); this.wave(x, y, 190, 0.35, 0.016); this.light(x, y, 300, [1, 0.65, 0.3], 0.4, 0.8); },
    skid(e, x, y) { this.blast('slam', x, y, 58, { lv: 3 }); this.drops(x, y, e.a, 1.4, 20, 160, 520, 60, 260); },
    clunk(e, x, y) { this.blast('clunk', x, y - 10, 28); },
    whip() {}, scoop() {},
    puff(e, x, y) { const r = e.r * K; this.blast('puff', x, y, r, { lv: 4 }); this.gust(x, y, r * 1.3, 320); this.light(x, y, r * 1.8, [1, 0.55, 0.24], 0.35, 0.7); for (let i = 0; i < 26 * this.quality; i++) { const a = R() * TAU; this.spark(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 8, a, r * rnd(2, 3.4), rnd(0, 60), HOT, rnd(0.25, 0.45), 5, 60, 2); } },
    plop(e, x, y) { this.blast('plop', x, y, e.r * K, { lv: 4 }); this.drops(x, y, 0, TAU, 14, 60, 260, 120, 320); },
    iron(e, x, y) {
      const r = e.r * K; this.call('w_iron', x, y, 1.1, 1.5); this.squash = 1; this.halt(0.1); this.jolt(0.7, 0.85); this.punch(0.09); this.wave(x, y, r * 3, 0.9, 0.055); this.blast('clang', x, y, r * 0.9, { lv: 6, tint: T.iron }); this.quakes.push({ x, y, r, t: 0, a: 0, big: true }); this.art(3, x, y, r * 1.3, r * 1.15, 1.3, [1, 0.84, 0.42], [1, 0.4, 0.08], 0.7, true); this.light(x, y, r * 4, [1, 0.8, 0.5], 0.9, 1); this.drops(x, y, 0, TAU, 110, 160, 900, 200, 760);
      if (!e.awake) for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? r * (0.45 + 0.45 * ((i * 0.618) % 1)) : 0; this.soon(0.04 + i * 0.05, () => this.flower(x + Math.cos(a) * d, y + Math.sin(a) * d, i ? 64 : 110, !i)); }
    },
    tree(e, x, y) { this.flower(x, y, e.r * K, true); this.jolt(0.2, 0.7); this.wave(x, y, e.r * K * 2, 0.5, 0.024); }
  };
  const clear = F.clear, handle = F.handle3, burn = F.burn3, step = F.step;
  F.clear = function () { clear.call(this); this.trees = []; this.quakes = []; this.sheets = []; this.hit = this.rush = null; this.at = { x: 0, y: 0 }; };
  F.handle3 = function (e, S, W) { const f = mine(S) && SEE[e.t]; if (f) { this.at = W.p; f.call(this, e, e.x * K, e.y * K, S); } else handle.call(this, e, S, W); };
  F.burn3 = function (S, W, dt) {
    burn.call(this, S, W, dt); if (!mine(S) || dt <= 0) return; const q = this.quality, each = dt * 60;
    for (const o of S.pools) { const x = o.x * K, y = o.y * K; if (!this.seen(x, y, 40)) continue; if (R() < 0.1 * each) this.flame(x + rnd(-0.7, 0.7) * o.r * K, y + rnd(-0.5, 0.5) * o.r * K, 2, rnd(16, 28), rnd(30, 80), rnd(0.25, 0.45), T.iron); if (R() < 0.12 * q * each) this.drops(x + rnd(-20, 20), y, 0, TAU, 1, 10, 60, 120, 260, 4); }
    for (const o of S.rains) for (let i = 0; i < 2.2 * q * each; i++) { const a = R() * TAU, d = Math.sqrt(R()) * o.r * K; const p = this.part(0, o.x * K + Math.cos(a) * d, o.y * K + Math.sin(a) * d * 0.9, rnd(90, 190), rnd(-14, 14), 0, -rnd(160, 260), 420, 0.4, rnd(0.3, 0.45), rnd(4, 6.5), R() < 0.4 ? PALE : HOT); p.tw = R() < 0.3; }
    for (const o of S.scoops) if (o.t > 0 && R() < 0.8) { const [x, y] = lob(o); this.spark(x, y, 0, R() * TAU, rnd(10, 60), 0, HOT, 0.35, 5); } if (this.rush && S.dashing) { this.fire(W.p.x, W.p.y, 16, 2, T.iron); this.drops(W.p.x, W.p.y, this.rush.a + Math.PI, 1.2, 4, 60, 260, 40, 200); }
    const b = S.has('chain'); if (b && b.ball && b.lv >= 5 && R() < 0.6 * each) this.spark(b.ball.x * K, b.ball.y * K, 8, R() * TAU, rnd(10, 60), rnd(10, 60), IRON, 0.4, 5);
  };
  F.step = function (dt) { step.call(this, dt); if (!(dt > 0)) return; for (const k of ['trees', 'quakes', 'sheets']) { for (const o of this[k]) o.t += dt; this[k] = this[k].filter((o) => o.t < (o.dur || 0.42)); } if (this.hit && (this.hit.t += dt) > this.hit.dur) this.hit = null; if (this.rush && (this.rush.t += dt) > 0.36) this.rush = null; };
  const lob = (o) => { const u = clamp(o.t / o.wait, 0, 1); return [lerp(o.x0, o.x, u) * K, lerp(o.y0, o.y, u) * K - 14 - Math.sin(u * Math.PI) * 95]; };

  /* ---- the picture ---- */
  const sync = V.sync, ground = V.string, light = V.propLight, glow = V.propGlow, signs = V.signs, girl = V.girl, hero = V.hero, draw3 = V.draw3, aim = V.aim;
  V.sync = function (S, dt) { const W = sync.call(this, S, dt); if (mine(S)) W.dashT = 0; return W; };   // his charge has a shape of its own
  /* Puddles lie on the ground, under every foot: a dark crust, then iron that is brighter the hotter it is */
  V.string = function (W, f) {
    ground.call(this, W, f); const S = W.sim; if (!mine(S) || !S.pools.length) return; const G = this.gl, X = this.X, t = this.t; G.bind(this.vfx);
    for (let k = 0; k < 4; k++) for (const q of S.pools) { const x = q.x * K, y = q.y * K; if (!this.seen(x, y, 60)) continue; const s = q.x * 7.3 + q.y, a = Math.min(1, q.t * 7, (q.life - q.t) * 1.6 + 0.2), w = q.r * K * 2 * Math.min(1, 0.45 + q.t * 4), z = [1.22, 1.06, 0.8, 0.42][k] + (k > 1 ? 0.05 * Math.sin(t * 5 + s) : 0), lit = q.fuse >= 0, c = lit && k ? PALE : [CRUST, [0.86, 0.2, 0.04], IRON, HOT][k]; G.quad(X[(s | 0) & 1 ? 'puffa3' : 'puffb3'], x + (k === 3 ? Math.sin(t * 1.7 + s) * 6 : 0), y + (k ? 0 : 3), w * z, w * z * 0.86, s, tint(c, k === 3 ? a * 0.95 : a), 0); }
    for (const q of S.rains) { const w = q.r * K * 2, a = Math.min(1, q.t * 5, (D.HAMMER.rain.life - q.t) * 3); this.sign('brush1', q.x * K, q.y * K, w, w * 0.9, t * 1.5, IRON, a * 0.7, 3); } G.bind(this.atlas);
  };
  V.propLight = function (W, lamp, t) {
    light.call(this, W, lamp, t); const S = W.sim; if (!mine(S)) return; for (const q of S.pools) lamp(q.x * K, q.y * K, q.r * K * 3.2, [1, 0.52, 0.2], 0.5 * Math.min(1, (q.life - q.t))); for (const q of S.anvils) lamp(q.x * K, q.y * K, q.r * K * 1.8, STEEL, 0.6); for (const f of this.fx.trees) lamp(f.x, f.y - f.r * 0.5, f.r * 2.4, [1, 0.74, 0.36], 0.8 * (1 - f.t / f.dur));
  };
  V.propGlow = function (W, t) {
    glow.call(this, W, t); const S = W.sim; if (!mine(S)) return; const G = this.gl, P = this.pts;
    for (const q of S.pools) if (this.seen(q.x * K, q.y * K, 60)) this.add('glow', q.x * K, q.y * K, q.r * K * 2.7, q.r * K * 2.2, 0, IRON, (q.fuse >= 0 ? 0.9 : 0.36 + 0.06 * Math.sin(t * 6 + q.x)) * Math.min(1, (q.life - q.t)));
    for (const q of S.scoops) if (q.t > 0) { const [x, y] = lob(q); this.add('glow', x, y, 80, 80, 0, IRON, 0.8); }
    for (const q of S.anvils) if (!q.down) { const u = q.t / q.wait; this.add('streak', q.x * K, lerp(-460, 0, u * u) + q.y * K - 130, 300, 90, Math.PI / 2, STEEL, 0.6); }
    // The road of his charge is a band of fire that cools behind him
    const c = this.fx.rush; if (c) { const p = W.p, a = 1 - c.t / 0.36; for (const [w, q, k] of [[74, IRON, 0.6], [30, HOT, 0.85]]) { for (let i = 0; i < 4; i++) { P[i * 2] = lerp(p.x, c.x0, i / 3); P[i * 2 + 1] = lerp(p.y, c.y0, i / 3); } G.ribbon(P, 4, w, q[0], q[1], q[2], k * a); } }
    for (const f of this.fx.trees) { const u = f.t / f.dur, a = Math.min(1, (1 - u) * 1.8); this.add('glow', f.x, f.y - f.r * 0.45, f.r * 2.2, f.r * 2.2, 0, IRON, 0.5 * a); this.add('flare', f.x, f.y - 8, f.r * 1.7, f.r * 1.7, 0, PALE, 0.7 * a * (1 - u)); }
  };

  /* One flower of iron: nine branches thrown up and out that bend over and fall, each ending in a bright drop. ink, iron, cream. */
  V.ironTree = function (f) {
    const n = f.big ? 13 : 9, u = f.t / f.dur, a = Math.min(1, (1 - u) * 4), thin = Math.min(1, (1 - u) * 1.8), head = 1 - Math.pow(1 - Math.min(1, u * 1.7), 2.2), tail = clamp((u - 0.3) / 0.7, 0, 1) * 0.92, m = 5, at = (i, v) => { const k = (i - (n - 1) / 2) / ((n - 1) / 2), wide = f.r * k * (0.92 + 0.08 * Math.sin(i * 5 + f.seed)), tall = f.r * (1.5 - 0.62 * k * k) * (0.92 + 0.08 * Math.cos(i * 3 + f.seed)); return [f.x + wide * v, f.y - 6 - tall * (2.1 * v - 1.5 * v * v)]; };
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { let [x0, y0] = at(i, lerp(0, head, tail)); for (let j = 1; j <= m; j++) { const v = lerp(head * tail, head, j / m), [x, y] = at(i, v), w = (f.big ? 1.5 : 1) * (1.6 + 3.8 * j / m) * thin + (k ? 0 : 3); this.seg(x0, y0, x, y, k === 2 ? w * 0.42 : w, k === 0 ? tint(INK, a * 0.8) : k === 1 ? tint(i % 2 ? IRON : HOT, a) : tint(PALE, a)); x0 = x; y0 = y; } const s = (f.big ? 13 : 9.5) * thin; if (s > 1.5) this.gl.quad(this.S.disc, x0, y0, k === 0 ? s + 4 : k === 1 ? s : s * 0.55, k === 0 ? s + 4 : k === 1 ? s : s * 0.55, 0, k === 0 ? tint(INK, a * 0.8) : k === 1 ? tint(i % 2 ? IRON : HOT, a) : tint(PALE, a), 0); }
  };
  V.signs = function (W, t) {
    signs.call(this, W, t); const S = W.sim; if (!mine(S)) return; const G = this.gl, X = this.X, fx = this.fx, p = W.p, vfx = () => G.bind(this.vfx), own = () => G.bind(this.atlas);
    vfx(); for (const q of S.pools) { const x = q.x * K, y = q.y * K; if (q.fuse >= 0 && this.seen(x, y, 40)) this.sign('spike1', x, y, 52, 52, t * 6, PALE, 1, 4); }
    for (const q of fx.quakes) { const u = q.t / 0.42, e = 1 - Math.pow(1 - u, 3), w = q.r * 2 * (0.4 + 0.6 * e); this.sign('jag', q.x, q.y, w, w * 0.92, q.a, STEEL, Math.min(1, (1 - u) * 2.2), 5); }
    for (const q of S.anvils) { const x = q.x * K, y = q.y * K, w = q.r * K * 2; if (!q.down) { const u = q.t / q.wait; this.sign('brush0', x, y, w, w * 0.92, t * 2, STEEL, 0.5 + 0.5 * u, 4); G.quad(X.cloud, x, y, w * (1.7 - 0.72 * u), w * 0.92 * (1.7 - 0.72 * u), 0, tint(PALE, 0.35 + 0.5 * u), 0); } }
    own(); for (const q of fx.quakes) { const u = q.t / 0.42, a = Math.min(1, (1 - u) * 2), n = q.big ? 12 : 8; for (let i = 0; i < n; i++) { const g = q.a + i / n * TAU + 0.2, d0 = q.r * (0.18 + 0.4 * u), d1 = q.r * Math.min(0.94, 0.4 + u * 1.4), m = (d0 + d1) / 2, o = (i % 2 ? 1 : -1) * 7; const c = Math.cos(g), s = Math.sin(g), mx = q.x + c * m - s * o, my = q.y + (s * m + c * o) * 0.92; this.stroke(q.x + c * d0, q.y + s * d0 * 0.92, mx, my, 4.4, i % 2 ? IRON : PALE, a); this.stroke(mx, my, q.x + c * d1, q.y + s * d1 * 0.92, 3, i % 2 ? IRON : PALE, a); } }
    for (const q of fx.sheets) { const u = q.t / q.dur; for (let i = 0; i < 3; i++) { const v = clamp(u * 1.5 - i * 0.16, 0, 1); if (v > 0) this.crescent({ x: q.x, y: q.y, a: q.a, arc: q.arc * (0.94 + 0.02 * i), r: q.r * (0.3 + 0.7 * v), t: Math.max(0.3, u * 1.05 - 0.1), dur: 1, thin: true, c: i ? IRON : HOT }, p); } }
    if (fx.rush && S.dashing) { const a = fx.rush.a, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 3; i++) { const d = 56 - i * 24; this.sp('arrow', p.x + c * d, p.y - 22 + s * d, 3.6 - i * 0.4, a, tint(INK, 0.95)); this.sp('arrow', p.x + c * d, p.y - 22 + s * d, 2.9 - i * 0.4, a, tint(i ? STEEL : PALE, 1)); } }
    for (const f of fx.trees) if (this.seen(f.x, f.y, f.r)) this.ironTree(f);
    for (const q of S.scoops) if (q.t > 0) { const [x, y] = lob(q), r = D.LADLE.r * K; G.quad(this.S.dash, q.x * K, q.y * K, r * 2, r * 1.8, t, tint(IRON, 0.9), 0); G.quad(this.S.disc, x, y, 30, 26, 0, tint(INK, 0.9), 0); G.quad(this.S.disc, x, y, 24, 20, 0, tint(IRON, 1), 0); G.quad(this.S.disc, x - 3, y - 3, 11, 9, 0, tint(PALE, 1), 0); }
    const w = S.has('chain'), b = w && w.ball; if (b && b.r) { const x = b.x * K, y = b.y * K - 10, x0 = p.x - p.face * 12, y0 = p.y - 26, L = Math.hypot(x - x0, y - y0), n = Math.max(2, Math.round(L / 11)), a = Math.atan2(y - y0, x - x0), sag = Math.max(0, D.CHAIN.len[w.lv - 1] * K - L) * 0.35; for (let i = 1; i < n; i++) { const u = i / n; this.sp('link', lerp(x0, x, u), lerp(y0, y, u) + Math.sin(u * Math.PI) * sag, 1.15, a + (i % 2 ? 0 : 0.5)); } if(w.twin)this.sp('ball1',w.twin.x*K,w.twin.y*K-10,b.r*K/19,t); this.sp(w.lv >= 5 || b.hot>S.tick ? 'ball1' : 'ball0', x, y, b.r * K / 19, (b.x + b.y) * 0.03); }
    for (const q of S.anvils) { const x = q.x * K, y = q.y * K, left = q.wait + 0.9 - q.t, u = clamp(q.t / q.wait, 0, 1), k = q.down && q.t - q.wait < 0.12 ? 0.82 : 1; this.gl.quad(this.S.anvil, x, y + 16 - (1 - u * u) * 460, this.S.anvil.w * 1.5 * (2 - k), this.S.anvil.h * 1.5 * k, q.down ? 0 : Math.sin(q.t * 14) * 0.08, rgba(1, 1, 1, Math.min(1, left * 4)), 0); }
  };

  /* ---- the man himself ---- over his shoulder when he walks, at the edge of the crescent when he swings. It grows with the blow. */
  V.tool = function (p, fl) {
    const h = this.fx.hit, s = this.S.hammer, run = p.moving > 0.15, bob = run ? Math.abs(Math.sin(this.t * 20)) * 3.5 : 0, X = p.x + (fl && fl.ox || 0), Y = p.y - 34 - bob + (fl && fl.oy || 0); if (!s) return; let x = X - p.face * 6, y = Y + 12, a = -p.face * 0.72 + Math.sin(this.t * (run ? 20 : 3)) * 0.05, k = 1;
    if (h && h.slam) { const u = Math.min(1, h.t / h.wait), up = -Math.PI / 2 - p.face * 0.7, to = Math.atan2(Math.sin(h.a - up), Math.cos(h.a - up)), g = u < 0.55 ? up : up + to * Math.pow((u - 0.55) / 0.45, 2); a = g + Math.PI / 2; k = 1.35 + 0.35 * u; x = X + Math.cos(g) * 14; y = Y + 12 + Math.sin(g) * 14 + (u >= 1 ? 12 : 0); }
    else if (h) { const u = Math.min(1, h.t / h.dur * 2.2), g = h.a + h.dir * (u - 0.5) * h.arc; a = g + Math.PI / 2; k = clamp((h.r - 14) / 72, 1, 1.9) * (1 - 0.25 * clamp(h.t / h.dur * 2 - 1, 0, 1)); x = X + Math.cos(g) * 16; y = Y + 14 + Math.sin(g) * 14; }
    this.gl.quad(s, x, y, s.w * k * p.face, s.h * k, a, WHITE, fl ? fl.c : 0);
  };
  V.girl = function (W, p, t, col, fl) { if (!mine(W.sim)) { girl.call(this, W, p, t, col, fl); return; } const h = this.fx.hit; if(h?.slam && this.S.upHD && this.who.outfit==='smith_red'){
      const frame=h.impact?this.S.downHD:this.S.upHD;
      this.gl.quad(frame,p.x+(fl?.ox||0)+(h.impact?22*p.face:0),p.y+(fl?.oy||0),frame.w*p.face,frame.h,0,col,fl?.c||0);
      return;
    }
    if (!h) this.tool(p, fl); if (W.sim.dashing) W.dashT = 1; girl.call(this, W, p, t, col, fl); W.dashT = 0; if (h) this.tool(p, fl); };
  V.hero = function (W, p, t) { if (!mine(W.sim)) { hero.call(this, W, p, t); return; } if (this.demo) this.signs(W, t); const G = this.gl, add = this.add; this.add = () => {}; hero.call(this, W, p, t); this.add = add; void G; };   // no sparkler in his hand
  V.draw3 = function (S, dt, o) { this.demo = !!(o && o.demo); draw3.call(this, S, dt, o); };
  V.aim = function (W, A) { if (!mine(W.sim) || A.kind !== 'cannon') { aim.call(this, W, A); return; } const Q = D.SPLASH, p = W.p, r = Q.reach * K, n = 18, a = A.off ? 0.1 : 0.3; for (let i = 0; i < n; i++) { const g = A.a + ((i + 0.5) / n - 0.5) * Q.arc; this.box(p.x + Math.cos(g) * r / 2, p.y + Math.sin(g) * r / 2, r, r * Q.arc / n * 0.6, g, tint(IRON, a)); } for (const o of [-0.5, 0.5]) this.dashes(p.x, p.y, p.x + Math.cos(A.a + o * Q.arc) * r, p.y + Math.sin(A.a + o * Q.arc) * r, 4, tint(HOT, A.off ? 0.3 : 1)); for (const [d, o] of Q.spots) G0(this, p.x + Math.cos(A.a + o) * d * K, p.y + Math.sin(A.a + o) * d * K, A.off); };
  const G0 = (v, x, y, off) => { const w = D.POOL.r * K * 2; v.gl.quad(v.S.dash, x, y, w, w * 0.9, 0, tint(PALE, off ? 0.3 : 0.9), 0); };

  /* ---- sounds ---- iron on iron: two notes that do not quite agree, over a dull knock */
  const ring = (A, f, v, s) => { A.tone(f, s, 'triangle', v, f * 0.985); A.tone(f * 1.51, s * 0.7, 'sine', v * 0.7, f * 1.49); A.noise(0.04, v * 1.6, 5200, 2200, 'bandpass', 0, 0, 2); }; let bloomed = 0;
  PN.heard3 = (e, S, A, U) => {
    switch (e.t) {
      case 'swing': A.noise(0.16, 0.12, 500, 1500, 'bandpass'); ring(A, e.dir > 0 ? 880 : 990, 0.05, 0.16); break; case 'slam': A.tone(120, 0.2, 'sine', 0.5, 42); ring(A, 640, 0.09, 0.3); break; case 'tremor': A.tone(70, 0.24, 'sine', 0.3, 34); break;
      case 'bloom': { const now = performance.now(); if (now - bloomed < 45) break; bloomed = now; A.noise(0.32, 0.2, 7000, 1600, 'bandpass'); A.tone(520 + Math.min(12, e.n) * 70, 0.16, 'triangle', 0.08, 1200); A.tone(110, 0.14, 'sine', 0.3, 50); break; }
      case 'chainrun': U.note(PN.t3('flowerRun', { n: e.n })); break; case 'splash': A.noise(0.45, 0.4, 900, 4200, 'bandpass'); A.tone(180, 0.2, 'sine', 0.4, 70); break; case 'plop': A.noise(0.2, 0.16, 3200, 700, 'bandpass'); break;
      case 'anvil': A.tone(1500, 0.45, 'sine', 0.07, 320); break; case 'clang': ring(A, 430, 0.26, 0.9); A.tone(84, 0.4, 'sine', 0.8, 30); break; case 'charge': A.noise(0.26, 0.32, 400, 2400, 'bandpass'); A.tone(140, 0.24, 'sawtooth', 0.12, 260); break; case 'skid': A.tone(100, 0.16, 'sine', 0.5, 44); break;
      case 'whip': A.noise(0.18, 0.08, 700, 2000, 'bandpass'); break; case 'puff': A.noise(0.4, 0.2, 300, 1300, 'lowpass'); break; case 'iron': ring(A, 330, 0.3, 1.4); A.handle({ t: 'collapse' }); break; case 'tree': A.handle({ t: 'boom', kind: 'rocket' }); ring(A, 760, 0.1, 0.5); break;
    }
  };
})();
