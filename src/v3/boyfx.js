/* 劈哩啪年 V3: how 小龍's moves look and sound. Hers are paper, petals and many colours; his are a steel point, jade light and
   golden dragons. As with hers, everything is drawn twice: once with light, smoke and sparks, and once more crisp on the
   finished picture, at the size it really works:
     thrust  a tapered flash as long as it reaches      whirl  a full ring with the spear running round its edge
     seal    a red stamp over the head, then a gold pop pearl  an orb with a tail      pillar  the stone itself, and its circle */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, K = PN.K3, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), { clamp, lerp } = PN, R = Math.random, rnd = (a, b) => a + (b - a) * R(), tint = (c, a) => rgba(c[0], c[1], c[2], a);
  const SKY = [0.42, 0.86, 1], JADE = [0.4, 1, 0.84], GOLD = [1, 0.8, 0.3], PALE = [0.96, 1, 0.94], INK = [0.05, 0.05, 0.17];
  const T = PN.TINTS; T.dragon = { ink: [0.2, 0.05, 0.05], deep: [0.86, 0.3, 0.05], mid: [1, 0.66, 0.16], hot: [1, 0.9, 0.5], cream: [1, 1, 0.9], smoke: [[0.5, 0.42, 0.4], [0.28, 0.22, 0.26]] }; T.sky = { ink: [0.05, 0.1, 0.22], deep: [0.12, 0.44, 0.66], mid: [0.36, 0.84, 0.94], hot: [0.76, 1, 0.98], cream: [1, 1, 1], smoke: [[0.66, 0.84, 0.86], [0.4, 0.56, 0.64]] };
  Object.assign(PN.BLASTS, {
    sealpop: { tint: T.dragon, star: [['spike0', 'spike2'], 1.06, 0.2], ring: [['brush0'], 1.06, 0.3], sparks: 4, kick: [0.02, 0.3], weight: 1 },
    jab:     { tint: T.sky, star: [['spike1', 'spike3'], 1.2, 0.16], sparks: 6, weight: 1, aim: 1 },
    whirl2:  { tint: T.sky, ring: [['brush0', 'cloud'], 1.04, 0.36], smoke: [6, 0.24, 0.5], sparks: 14, kick: [0.14, 0.42], bend: 0.01, weight: 2 },
    clang:   { tint: T.sky, star: [['spike0'], 1.25, 0.3], ring: [['jag', 'cloud', 'brush0'], 1.12, 0.6], smoke: [12, 0.4, 1.2], sparks: 30, mark: ['crack', 1.4, 0.85], bend: 0.04, kick: [0.5, 0.74], punch: 0.05, weight: 3 },
    clouds:  { tint: T.sky, smoke: [8, 0.5, 0.7], sparks: 6, weight: 1 }
  });
  const F = PN.Fx3.prototype, V = PN.View3.prototype, mine = (S) => S && S.who === 'boy';

  /* ---- what each event sets off ---- */
  const SEE = {
    thrust(e, x, y) { const r = e.len * K; this.hit = { kind: 'thrust', a: e.a, t: 0, dur: 0.2, r }; this.jabs.push({ x, y, a: e.a, r, w: e.w * K, t: 0, dur: 0.2, big: e.big }); const c = Math.cos(e.a), s = Math.sin(e.a); this.push(c, s, 26); this.blast('jab', x + c * r * 0.86, y + s * r * 0.86, e.big ? 46 : 34, { a: e.a, lv: e.big ? 5 : 3 }); for (let i = 0; i < 7 * this.quality; i++) this.spark(x + c * r * 0.5, y + s * r * 0.5, 10, e.a + rnd(-0.16, 0.16), rnd(300, 800), rnd(0, 50), R() < 0.5 ? SKY : PALE, rnd(0.14, 0.28), 5); },
    whirl(e, x, y) { const r = e.r * K; this.hit = { kind: 'whirl', a: e.a, t: 0, dur: 0.34, r, back: e.again }; this.squash = 0.6; this.arcs.push({ x, y, a: e.a, arc: TAU, r, t: 0, dur: 0.34, back: e.again, c: e.again ? GOLD : SKY, her: true }); this.arcs.push({ x, y, a: e.a + 0.5, arc: TAU, r: r * 0.66, t: -0.04, dur: 0.3, back: e.again, c: JADE, thin: true, her: true }); this.blast('whirl2', x, y, r, { lv: 4 }); this.gust(x, y, r * 1.2, 180); if (e.n > 5) this.jolt(0.1, 0.5); },
    brand() {},
    bloom(e, x, y) { const many = e.n > 10, r = e.r * K; if (!many || R() < 0.5) this.blast('sealpop', x, y - 6, r, { lv: Math.min(6, 2 + (e.n / 5 | 0)) }); if (this.pops.length < 60) this.pops.push({ x, y, r, t: 0, a: R() * TAU }); if (e.n % 6 === 1) this.light(x, y, r * 3, [1, 0.74, 0.34], 0.3, 0.8); if (e.n % 12 === 0) this.wave(x, y, r * 3, 0.45, 0.018); },
    pearl(e, x, y) { this.call('w_pearl', x, y, 0.6, 0.5); const c = Math.cos(e.a), s = Math.sin(e.a); this.hit = { kind: 'thrust', a: e.a, t: 0, dur: 0.24, r: 70 }; this.push(-c, -s, 80); this.blast('jab', x + c * 40, y + s * 40, 52, { a: e.a, lv: 5 }); this.light(x, y, 320, JADE, 0.4, 0.8); },
    pillar(e, x, y) { this.call('w_pillar', this.at.x, this.at.y, 0.8, 0.5); this.light(x, y, 260, SKY, 0.6, 0.7); },
    clang(e, x, y) { const r = e.r * K; this.halt(0.05); this.blast('clang', x, y, r, { lv: 6 }); this.quakes.push({ x, y, r, t: 0, a: 0 }); this.wave(x, y, r * 3, 0.7, 0.045); this.light(x, y, r * 3, [0.7, 1, 1], 0.5, 1); this.gust(x, y, r * 2.4, 320); for (let i = 0; i < 26 * this.quality; i++) this.spark(x, y, 8, R() * TAU, rnd(140, 560), rnd(120, 420), R() < 0.5 ? JADE : GOLD, rnd(0.4, 0.8), 6); },
    cloudstep(e, x, y) { const a = Math.atan2(e.y1 - e.y, e.x1 - e.x); this.call('w_cloud', x, y, 0.6, 0.4); this.squash = 1; this.push(Math.cos(a), Math.sin(a), 150); this.rush = { x0: x, y0: y, a, t: 0 }; this.blast('clouds', x, y, 74, { lv: 4 }); this.wave(x, y, 190, 0.35, 0.016); this.light(x, y, 300, JADE, 0.4, 0.8); },
    landed(e, x, y) { this.blast('clouds', x, y, 62, { lv: 3 }); this.blast('whirl2', x, y, 60, { lv: 3 }); },
    inkstep(e, x, y) { this.blast('sealpop', x, y, e.r * K, { lv: 2 }); },
    dragons(e, x, y) { const r = e.r * K; this.call('w_dragons', x, y, 1.1, 1.5); this.squash = 1; this.halt(0.1); this.jolt(0.6, 0.85); this.punch(0.08); this.wave(x, y, r * 3, 0.9, 0.05); this.coil = { x, y, r: r * 0.86, t: 0, dur: e.awake ? 1.5 : 1, n: e.awake ? 3 : 1 }; this.blast('finale', x, y, r * 0.7, { lv: 6, tint: T.dragon }); this.art(3, x, y, r * 1.3, r * 1.15, 1.3, [1, 0.88, 0.46], [1, 0.46, 0.1], 0.7, true); this.light(x, y, r * 4, [1, 0.84, 0.5], 0.9, 1); },
    fall(e, x, y) { const r = e.r * K; this.blast('bomb', x, y, r * 0.86, { lv: 6, tint: T.dragon }); this.blast('clang', x, y, r * 0.7, { lv: 5, tint: T.dragon }); this.jolt(0.2, 0.7); this.wave(x, y, r * 2, 0.5, 0.024); this.light(x, y, r * 3, [1, 0.8, 0.4], 0.4, 0.9); }
  };
  const clear = F.clear, handle = F.handle3, burn = F.burn3, step = F.step;
  F.clear = function () { clear.call(this); this.quakes = []; this.jabs = []; this.pops = []; this.hit = this.rush = this.coil = null; this.at = { x: 0, y: 0 }; };
  F.handle3 = function (e, S, W) { const f = mine(S) && SEE[e.t]; if (f) { this.at = W.p; f.call(this, e, e.x * K, e.y * K, S); } else handle.call(this, e, S, W); };
  F.burn3 = function (S, W, dt) {
    burn.call(this, S, W, dt); if (!mine(S) || dt <= 0) return; const each = dt * 60;
    for (const s of W.sweeps) if (s.kind === 'pearl' && R() < 1.4 * each) this.spark(s.x + rnd(-10, 10), s.y + rnd(-10, 10), 12, R() * TAU, rnd(20, 90), rnd(20, 90), R() < 0.6 ? JADE : GOLD, rnd(0.25, 0.45), 5);
    for (const q of S.falls) if (q.t > 0) { const u = q.t / q.wait; this.fire(q.x * K, q.y * K - 380 * (1 - u * u), 30, 3, T.dragon); } if (this.rush && S.dashing && R() < each) this.blast('clouds', W.p.x, W.p.y + 6, 40, { lv: 2 });
    const c = this.coil; if (c && R() < 0.7 * each) for (const d of W.dragons) if (d.coil) this.spark(d.x, d.y, 16, R() * TAU, rnd(20, 120), rnd(40, 160), GOLD, rnd(0.3, 0.6), 6);
  };
  F.step = function (dt) { step.call(this, dt); if (!(dt > 0)) return; for (const k of ['quakes', 'jabs', 'pops']) { for (const o of this[k]) o.t += dt; this[k] = this[k].filter((o) => o.t < (o.dur || 0.4)); } for (const k of ['hit', 'coil']) if (this[k] && (this[k].t += dt) > this[k].dur) this[k] = null; if (this.rush && (this.rush.t += dt) > 0.36) this.rush = null; };

  /* ---- the picture ---- */
  const sync = V.sync, light = V.propLight, glow = V.propGlow, signs = V.signs, girl = V.girl, hero = V.hero, draw3 = V.draw3, string = V.string;
  /* The golden dragon of the ultimate flies round him on the rim of its reach; once it has wakened there are three */
  V.sync = function (S, dt) {
    const W = sync.call(this, S, dt); if (!mine(S)) return W; W.dashT = 0; const c = this.fx.coil; if (c) for (let i = 0; i < c.n; i++) { const u = c.t / c.dur, a = i / c.n * TAU + u * TAU * 1.5 - 1.2, tail = [], p = W.p; for (let j = 0; j < 44; j++) { const b = a - j * 0.07, r = c.r * (1 + 0.05 * Math.sin(j * 0.5 + c.t * 9)); tail.push({ x: p.x + Math.cos(b) * r, y: p.y + Math.sin(b) * r * 0.92 }); } W.dragons.push({ x: tail[0].x, y: tail[0].y, r: 30, tail, coil: true }); } return W;
  };
  V.string = function (W, f) { string.call(this, W, f); const S = W.sim; if (!mine(S)) return; const G = this.gl, t = this.t; for (const q of S.pillars) { const x = q.x * K, y = q.y * K, w = q.r * K * 2; this.gl.quad(this.S.dash, x, y, w, w * 0.94, t, tint(SKY, 0.9), 0); } for (const q of S.falls) if (q.t > 0) { const w = q.r * K * 2, u = q.t / q.wait; G.quad(this.S.disc, q.x * K, q.y * K, w * u, w * 0.94 * u, 0, tint(GOLD, 0.3), 0); G.quad(this.S.dash, q.x * K, q.y * K, w, w * 0.94, -t, tint(GOLD, 0.9), 0); } };
  V.propLight = function (W, lamp, t) { light.call(this, W, lamp, t); const S = W.sim; if (!mine(S)) return; for (const q of S.pillars) lamp(q.x * K, q.y * K, q.r * K * 1.8, SKY, 0.6); };
  V.propGlow = function (W, t) {
    glow.call(this, W, t); const S = W.sim; if (!mine(S)) return; const P = this.pts, G = this.gl;
    for (const s of W.sweeps) if (s.kind === 'pearl') { const dir = s.home ? s.a + Math.PI : s.a, c = Math.cos(dir), n = Math.sin(dir); for (const [w, q, a] of [[s.w * 0.9, JADE, 0.5], [s.w * 0.4, PALE, 0.8]]) { for (let i = 0; i < 5; i++) { P[i * 2] = s.x - c * i * 26; P[i * 2 + 1] = s.y - 12 - n * i * 26; } G.ribbon(P, 5, w, q[0], q[1], q[2], a); } this.add('glow', s.x, s.y - 12, s.w * 2.4, s.w * 2.4, 0, JADE, 0.7); }
    for (const q of S.pillars) if (!q.down) { const u = q.t / q.wait; this.add('streak', q.x * K, lerp(-460, 0, u * u) + q.y * K - 130, 300, 110, Math.PI / 2, SKY, 0.6); }
    const c = this.fx.rush; if (c) { const p = W.p, a = 1 - c.t / 0.36; for (const [w, q, k] of [[70, JADE, 0.5], [26, PALE, 0.8]]) { for (let i = 0; i < 4; i++) { P[i * 2] = lerp(p.x, c.x0, i / 3); P[i * 2 + 1] = lerp(p.y, c.y0, i / 3); } G.ribbon(P, 4, w, q[0], q[1], q[2], k * a); } }
  };
  V.signs = function (W, t) {
    signs.call(this, W, t); const S = W.sim; if (!mine(S)) return; const G = this.gl, fx = this.fx, p = W.p, q0 = this.S, cut = [];
    // The stamp over everybody who carries a seal, smaller when the street is full of them
    let n = 0; for (const e of S.foes) if (!e.dead && e.mark > S.t && n < 220) { const big = S.strong(e), x = e.x * K, y = e.y * K - e.r * K * (big ? 2.6 : 2.2) - 8; if (!this.seen(x, y, 14)) continue; n++; const left = e.mark - S.t, z = (big ? 1.7 : 1.02) * Math.min(1, left * 3); this.sp('sealed', x, y + (fx.calm ? 0 : Math.sin(t * 6 + e.id) * 1.6), z); }
    // A thrust: a spindle of ink, sky and white, exactly as long as it reaches
    for (const j of fx.jabs) { const u = j.t / j.dur, a = Math.min(1, (1 - u) * 2), c = Math.cos(j.a), s = Math.sin(j.a), head = j.r * Math.min(1, 0.35 + u * 3), from = j.r * clamp((u - 0.3) * 1.3, 0, 0.9), m = 9; for (const [k, w, col] of [[0, j.w * 0.62, INK], [1, j.w * 0.44, j.big ? GOLD : SKY], [2, j.w * 0.17, PALE]]) for (let i = 0; i < m; i++) { const v0 = lerp(from, head, i / m), v1 = lerp(from, head, (i + 1) / m), v = (i + 0.5) / m, th = Math.max(1.5, w * Math.sin(Math.PI * Math.pow(v, 1.7) * 0.96 + 0.06) * (1 - u * 0.5)); this.box(p.x + c * (v0 + v1) / 2, p.y - 12 + s * (v0 + v1) / 2, v1 - v0 + 2, th, j.a, tint(col, a * (k ? 1 : 0.8))); } }
    for (const o of fx.pops) { const u = o.t / 0.4, e = 1 - Math.pow(1 - u, 2.6), w = o.r * 2 * (0.35 + 0.65 * e), a = Math.min(1, (1 - u) * 2); cut.push([o, w, a]); } G.bind(this.vfx); for (const [o, w, a] of cut) this.sign('brush0', o.x, o.y - 4, w, w * 0.92, o.a + o.t * 5, GOLD, a * 0.85, 3);
    for (const q of fx.quakes) { const u = q.t / 0.4, e = 1 - Math.pow(1 - u, 3), w = q.r * 2 * (0.4 + 0.6 * e); this.sign('jag', q.x, q.y, w, w * 0.92, q.a, SKY, Math.min(1, (1 - u) * 2.2), 5); } G.bind(this.atlas);
    for (const s of W.sweeps) if (s.kind === 'pearl') this.sp('pearl', s.x, s.y - 12, s.w / 46, t * 11);
    for (const s of W.darts) if (s.kind === 'crest') { const w = s.r * 2.6; this.crescent({ x: s.x - Math.cos(s.a) * w * 0.6, y: s.y, a: s.a, arc: 2.2, r: w, t: 0.1, dur: 1, c: SKY }, p); }
    for (const q of S.falls) if (q.t > 0) { const u = q.t / q.wait, d = q0.dragon, y = q.y * K - 400 * (1 - u * u); if (d) G.quad(d, q.x * K, y, d.w * 1.25, d.h * 1.25, Math.PI / 2, WHITE, 0); }
    for (const q of S.pillars) { const x = q.x * K, y = q.y * K, left = q.wait + 0.9 - q.t, u = clamp(q.t / q.wait, 0, 1), k = q.down && q.t - q.wait < 0.12 ? 0.86 : 1, s = q0.pillar; if (s) G.quad(s, x, y + 12 - (1 - u * u) * 480, s.w * 1.25 * (2 - k), s.h * 1.25 * k, 0, rgba(1, 1, 1, Math.min(1, left * 4)), 0); }
  };

  /* ---- the boy himself ---- the spear rests on his shoulder, runs out along a thrust, and goes all the way round in a sweep */
  V.lance = function (p, fl, h) {
    const s = this.S.spear; if (!s) return; const z = h ? 1 : this.grown(), run = p.moving > 0.15, bob = run ? Math.abs(Math.sin(this.t * 20)) * 3 : 0, X = p.x + (fl && fl.ox || 0), Y = p.y - 24 * z - bob + (fl && fl.oy || 0); let x = X + p.face * 6 * z, y = Y + 4 * z, a = p.face > 0 ? -0.62 : Math.PI + 0.62, k = z;
    if (h && h.kind === 'thrust') { const u = h.t / h.dur, o = u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65, reach = Math.max(0, h.r - 82) * o; a = h.a; x = X + Math.cos(a) * (6 + reach); y = Y + 8 + Math.sin(a) * (6 + reach); k = 1.12; }
    else if (h) { const u = Math.min(1, h.t / h.dur * 1.5), e = u * (2 - u); a = h.a + (h.back ? -1 : 1) * e * TAU; k = clamp(h.r / 74, 1, 1.9); x = X + Math.cos(a) * 8; y = Y + 8 + Math.sin(a) * 8; } else a += Math.sin(this.t * (run ? 20 : 3)) * 0.04;
    this.gl.quad(s, x, y, s.w * k, s.h * k * (Math.cos(a) < 0 ? -1 : 1), a, WHITE, fl ? fl.c : 0);
  };
  const frame = (S, t, run, h, air) => (air ? 'j0' : h ? (h.kind === 'thrust' ? 'c0' : h.t / h.dur < 0.3 ? 'c1' : 'c2') : run ? 'r' + ((t * 15 | 0) % 8) : (t % 3.4) < 0.13 ? 's3' : 's' + [0, 1, 0, 2][(t * 2.6 | 0) % 4]);
  /* On a small screen he is drawn no smaller than the girl. His reach stays what the rules say, so only the spear at rest grows with him. */
  V.grown = function () { return Math.max(1, D.READ.hero / (PN.BOY_BOX[3] * this.k)); };
  V.girl = function (W, p, t, col, fl) {
    if (!mine(W.sim) || !this.S['hero~c0']) { girl.call(this, W, p, t, col, fl); return; } const h = this.fx.hit, run = p.moving > 0.15, n = this.S['hero~' + frame(W.sim, t, run, h, W.sim.dashing)], face = h && Math.abs(Math.cos(h.a)) > 0.2 ? Math.sign(Math.cos(h.a + (h.kind === 'whirl' ? h.t / h.dur * TAU : 0))) || 1 : p.face, k = this.fx.squash, sq = 1 + 0.16 * k * Math.cos((1 - k) * 9), front = h && (h.kind === 'whirl' || Math.sin(h.a) > -0.3), z = this.grown();
    if (!front) this.lance(p, fl, h); this.gl.quad(n, p.x + (fl && fl.ox || 0), p.y + 3 + (fl && fl.oy || 0), n.w * z * face * sq, n.h * z / sq, 0, col, fl ? fl.c : 0); if (front) this.lance(p, fl, h);
  };

  V.hero = function (W, p, t) { if (!mine(W.sim)) { hero.call(this, W, p, t); return; } if (this.demo) this.signs(W, t); const add = this.add; this.add = () => {}; hero.call(this, W, p, t); this.add = add; };   // no sparkler in his hand
  V.draw3 = function (S, dt, o) { this.demo = !!(o && o.demo); draw3.call(this, S, dt, o); };

  /* ---- how it sounds ---- a point through the air, a wooden drum for the seals, a low bell for what falls */
  const ring = (A, f, v, d) => { A.tone(f, d, 'sine', v, f * 0.995); A.tone(f * 2.76, d * 0.6, 'sine', v * 0.45, f * 2.74); }; let popped = 0;
  PN.heard3 = (e, S, A, U) => {
    switch (e.t) {
      case 'thrust': A.noise(0.1, 0.12, 1400, 4200, 'bandpass'); A.tone(620, 0.07, 'triangle', 0.05, 1400); break; case 'whirl': A.noise(0.26, 0.2, 500, 2600, 'bandpass'); A.tone(260, 0.2, 'triangle', 0.08, 620); break;
      case 'bloom': { const now = performance.now(); if (now - popped < 45) break; popped = now; A.noise(0.1, 0.16, 900, 3000, 'bandpass'); A.tone(300 + Math.min(20, e.n) * 34, 0.12, 'triangle', 0.1, 160); A.tone(110, 0.1, 'sine', 0.22, 60); break; }
      case 'chainrun': U.note(PN.t3('sealRun', { n: e.n })); break; case 'pearl': ring(A, 880, 0.1, 0.5); break; case 'pillar': A.tone(1500, 0.45, 'sine', 0.07, 320); break; case 'clang': ring(A, 392, 0.24, 0.9); A.tone(84, 0.4, 'sine', 0.8, 30); break;
      case 'cloudstep': A.noise(0.28, 0.24, 500, 3000, 'bandpass'); A.tone(420, 0.24, 'sine', 0.1, 980); break; case 'landed': A.noise(0.12, 0.14, 300, 900, 'lowpass'); break; case 'dragons': ring(A, 330, 0.3, 1.4); A.handle({ t: 'collapse' }); break; case 'fall': A.handle({ t: 'boom', kind: 'rocket' }); break;
    }
  };
})();
