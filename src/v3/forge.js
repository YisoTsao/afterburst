/* 劈哩啪年 V3 with the baked art (see render/baked.js): heroes and beasts step through their frames, every explosion, flame,
   puff of smoke, ring and flash is a film dyed in the colours of its spell, and swings are painted by the graphics card.
   Sizes, times and colours stay where they were, in blasts.js, fx.js and signs.js. Without the art nothing here takes part. */
(function () {
  'use strict';
  const PN = globalThis.PN, K = PN.K3, V = PN.View3.prototype, F = PN.Fx3.prototype, TAU = Math.PI * 2, rgba = PN.rgba, clamp = PN.clamp, INK = [0.13, 0.03, 0.11], DARK = { deep: INK, mid: INK, hot: INK, cream: INK, smoke: [INK, INK] };
  const hash = (s, i) => { const v = Math.sin(s * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }, was = {}; for (const n of ['rebuild', 'girl', 'upright', 'other', 'effects', 'signs', 'sign', 'crescent', 'sp', 'magic', 'hero', 'resize']) was[n] = V[n];
  const on = () => !!PN.baked, wrap = (n, fn) => { V[n] = function (...a) { return on() && this.film ? fn.apply(this, a) : was[n].apply(this, a); }; };

  V.rebuild = function () {
    if (on() && this.gl.g.getParameter(this.gl.g.MAX_TEXTURE_SIZE) >= 4096) { this.who = Object.assign({ outfit: 'mask_red', pet: 'lion', form: 3, extra: PN.extra3 }, this.who, { baked: PN.baked, wide: 4096, tall: 3584 }); if (!this.film) { this.film = this.gl.texture(PN.baked.film, true, 2); this.X = Object.assign({}, this.X); const none = PN.spot(0, 0, 0.0002, 0.0002, 1, 1, 0.5, 0.5); this.X.sweep = this.X.spike3 = none; } }
    was.rebuild.call(this); if (!this.film) return;
    const S = this.S, kinds = ['quick', 'fat', 'giant'], step = (i) => { const o = Object.assign({}, this.calm); o.little = [0, 1, 2, 3].map((k) => { const n = S['little' + k + '~' + i]; return Object.assign({}, n, { w: n.w * 1.14, h: n.h * 1.14 }); }); for (const k of kinds) if (S[k + '~' + i]) o[k] = S[k + '~' + i]; return o; }; this.steps4 = [0, 1, 2, 3].map(step); this.rim = [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.3]].map(([ox, oy]) => ({ ox, oy, c: rgba(0.12, 0.03, 0.1, 1) }));
    if (this.W && this.gl.carved !== (this.grade !== 'low')) this.resize();
  };

  /* ---- who moves ---- */
  function girlFrame(S, t, run, cast, fx) {
    if (cast) {
      const remaining = fx.castT / (fx.castDuration || 0.34);
      return S[remaining > 0.8 ? 'hero~s1' : remaining > 0 && remaining < 0.24 ? 'hero~s2' : 'hero~c0'];
    }
    if (run) return S['hero~r' + ((t * 16 | 0) % 8)];
    const phase = t % 3.4;
    return S[phase > 3.27 ? 'hero~s3' : phase > 1.42 && phase < 1.82 ? 'hero~s2' : 'hero~s0'];
  }
  wrap('girl', function (W, q, t, col, fl) {
    const hd = PN.baked.girlHD && /^mask_/.test(this.who.outfit);
    const S = this.S, run = q.moving > 0.15, fx = this.fx, cast = S['hero~c0'] && (fx.castT > 0 || W.ultT > 0), idle = (t % 3.4) < 0.13 ? 3 : [0, 1, 0, 2][(t * 2.6 | 0) % 4], n = hd ? girlFrame(S, t, run, cast, fx) : cast ? S['hero~c0'] : run ? S['hero~r' + (t * 15 | 0) % 8] : S['hero~s' + idle], k = fx.squash, sq = 1 + 0.2 * k * Math.cos((1 - k) * 9), READ = PN.D3.READ, z = hd ? (this.demo ? Math.max(READ.home, READ.show / (n.h * this.k)) : Math.max(1.12, READ.hero / (n.h * this.k))) : 1.12, tilt = W.dashT > 0 ? 0.3 * q.face : run ? q.vx * 0.0004 : 0;
    this.gl.quad(n, q.x + (fl && fl.ox || 0), q.y + 3 + (fl && fl.oy || 0), n.w * z * q.face * sq, n.h * z / sq, tilt, col, fl ? fl.c : 0);
  });
  wrap('upright', function (W, k, q, t) {
    const S = this.S; if (k === 0) this.calm = this.steps4[(q.hop / TAU * 4 | 0) & 3]; else if (k === 1) S.boss = S.kingHD || S['boss~' + ((t * 6 | 0) & 3)]; else if (k === 8 && S['cub~r0']) S.pet0 = S.pet1 = S.pet2 = q.moving > 0.15 ? S['cub~r' + (t * 15 | 0) % 6] : S.cubHD || S['cub~s' + (t * 2 | 0) % 2]; was.upright.call(this, W, k, q, t);
  });
  wrap('other', function (W, k, q, t) { if (k === 13) this.S['g_' + q.kind] = this.S[q.kind+'HD'] || this.S['g_' + q.kind + '~' + ((t * 6 | 0) & 3)]; was.other.call(this, W, k, q, t); });

  /* ---- films ---- u: how far through, 0..1. cool: how much of the heat is gone */
  V.reel = function (name, take, u, x, y, w, h, rot, tint, a, cool) { const T = PN.baked.films[name], R = T[Math.abs(take | 0) % T.length], G = this.gl; G.quad(R[clamp(u * R.length | 0, 0, R.length - 1)], x, y, w, h, rot, rgba(1, 1, 1, a), G.dye(tint, cool)); };
  const CUT = { s: 'flash', b: 'volt', p: 'bloom' }, KIND = (cut) => (cut === 'sweep' ? 'slash' : CUT[cut[0]]), RING = { brush0: 'wave', brush1: 'wave', jag: 'wave', cloud: 'wind', petals: 'beads' };
  const star = (v, b, a, big) => { const q = b.q, u = b.t / q.star[2]; if (u >= 1) return; const n = KIND(b.cut), w = b.r * 2 * q.star[1] * (big || 1), rot = q.aim ? b.a : b.seed, h = w * (q.aim ? 1 : 0.94), tk = b.seed * 7 | 0; if (b.t < 0.04 && n !== 'bloom' && !v.fx.calm) v.reel(n, tk, 0, b.x, b.y - 6, w * 1.16, h * 1.16, rot, DARK, 1); v.reel(n, tk, u, b.x, b.y - 6, w, h, rot, b.c, a); if (b.lv > 3 && b.lod < 2 && n === 'flash') v.reel(n, tk + 1, u * 0.9, b.x, b.y - 6, w * 0.8, h * 0.8, rot + 0.7, b.c, a); };
  const ball = (v, b) => {
    const q = b.q, u = (b.t - 0.02) / (q.fire[2] * 1.25); if (u <= 0 || u >= 1) return; const n = b.r < 52 ? 1 : b.lod === 2 ? 3 : b.lod ? Math.ceil(q.fire[0] * 0.5) : q.fire[0], out = 1 - Math.pow(1 - u, 3);
    if (n === 1) { const w = b.r * 2.7; v.reel('boom', b.seed * 5 | 0, u, b.x, b.y - 6 - out * b.r * 0.15, w, w * 0.95, (b.seed % 1 - 0.5) * 0.9, b.c, 1); return; }
    for (let i = n - 1; i >= 0; i--) { const h1 = hash(b.seed, i), h2 = hash(b.seed, i + 31), a = q.aim ? b.a + (h1 - 0.5) * 1.5 : i / n * TAU + h1 * 0.7, d = b.r * (i === 0 ? 0 : 0.2 + 0.5 * out * (0.7 + 0.5 * h2)), w = b.r * 2 * q.fire[1] * 1.5 * (i ? 0.7 + 0.45 * h2 : 1.25), e = clamp(u * 1.12 - (i ? h2 * 0.12 : 0), 0, 0.999); v.reel('boom', i, e, b.x + Math.cos(a) * d, b.y - 4 + Math.sin(a) * d * 0.84 - out * b.r * 0.2, w, w * 0.95, (h1 - 0.5) * 1.2, b.c, 1); }
  };
  const smoke = (v, b) => {
    const q = b.q, n = b.lod ? Math.ceil(q.smoke[0] * 0.5) : q.smoke[0], wind = v.fx.windX;
    for (let i = 0; i < n; i++) { const h1 = hash(b.seed, i + 60), h2 = hash(b.seed, i + 90), u = (b.t - 0.06 - h1 * 0.14) / (q.smoke[2] * (0.75 + 0.25 * h2)); if (u <= 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 2.4), a = q.aim ? b.a + (h1 - 0.5) * 1.2 : i / n * TAU + h2, d = b.r * (0.3 + 0.62 * e), w = b.r * 2 * q.smoke[1] * 1.35 * (0.6 + 0.5 * e) * (0.7 + 0.5 * h2); v.reel('puff', i, u, b.x + Math.cos(a) * d + wind * u * q.smoke[2] * 0.8, b.y + Math.sin(a) * d * 0.8 - u * b.r * 0.55 - 4, w, w * 0.96, (h1 - 0.5) * 1.4, b.c, 0.92 * Math.min(1, (1 - u) * 2.4)); }
  };
  const shock = (v, b, big) => {
    const q = b.q, R = q.ring[0], n = b.lod === 2 ? 1 : R.length; for (let i = 0; i < n; i++) { const u = (b.t - 0.02 - i * 0.12) / q.ring[2]; if (u <= 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 3), w = b.r * 2 * q.ring[1] * (0.3 + 0.7 * e) * (1 - i * 0.16), a = Math.min(1, (1 - u) * 1.8), k = RING[R[i]], rot = b.seed + (i & 1 ? -1 : 1) * u * 0.5; if (k === 'wave' && w > 330) { if (big) big.push(b.x, b.y, w / 2, u, b, a); continue; } v.reel(k, 0, u, b.x, b.y, w, w * 0.86, rot, b.c, a * (k === 'wind' ? 0.95 : 0.85)); }
  };
  wrap('effects', function (W, t) {
    const fx = this.fx, G = this.gl, X = this.X, B = fx.B, P = fx.P, A = P.a, film = () => G.bind(this.film), big = this.wide || (this.wide = []); big.length = 0; G.keepClear(true); film(); G.mode(5);
    for (let i = 0; i < B.n; i++) if (B.a[i].q.smoke && B.a[i].lod < 2) smoke(this, B.a[i]);
    G.bind(this.vfx); G.mode(0);
    for (let i = 0; i < P.n; i++) { const q = A[i]; if (q.k === 1 && this.seen(q.x, q.y - q.z, 10)) { const f = Math.abs(Math.cos(q.rot * 1.7)), k = f > 0.5 ? 1 : 0.7; G.quad(X['scrap' + q.v], q.x, q.y - q.z, q.size * 1.6, q.size * (0.25 + f * 0.85), q.rot, rgba(q.c[0] * k, q.c[1] * k, q.c[2] * k, 1), 0); } }
    G.mode(2); for (let i = 0; i < fx.embers.n; i++) { const q = fx.embers.a[i], u = q.life / q.max; G.quad(X.burn0, q.x, q.y, q.r * 1.5 * (0.9 + 0.1 * u), q.r * 1.1, q.rot, rgba(1, 0.25 + u * 0.4, 0.08, u * u * 0.55), 0); }
    film(); G.mode(4); for (let i = 0; i < B.n; i++) if (B.a[i].q.ring) shock(this, B.a[i], big);
    for (let i = 0; i < P.n; i++) { const q = A[i]; if (q.k !== 3 || !this.seen(q.x, q.y - q.z, 40)) continue; const u = 1 - q.life / q.max; this.reel('lick', q.x * 3 | 0, u, q.x, q.y - q.z - q.size * 0.25, q.size * 1.5 * q.v, q.size * 2.15, q.rot, q.c, 1); }
    for (let i = 0; i < big.length; i += 6) { const b = big[i + 4]; G.art(7, big[i], big[i + 1], big[i + 2], big[i + 2] * 0.88, t, big[i + 3], b.seed % 1, b.c.hot, b.c.mid, big[i + 5]); }
    for (let i = 0; i < B.n; i++) if (B.a[i].q.fire) ball(this, B.a[i]);
    for (let i = 0; i < B.n; i++) if (B.a[i].q.star) star(this, B.a[i], 1);
    G.bind(this.atlas); G.mode(0); G.keepClear(false);
    for (let i = 0; i < P.n; i++) { const q = A[i]; if (q.k !== 4) continue; const g = this.torn[q.face > 0 ? 1 : 0], n = q.s === 'little' ? g.little[q.v] : g[q.s], u = q.life / q.max; if (n) G.quad(n, q.x, q.y - q.z - 12, n.w, n.h, q.rot, rgba(1, 1, 1, Math.min(1, u * 3)), rgba(1, 0.95, 0.8, Math.max(0, u - 0.72) * 3)); }
  });
  /* Into the glow: young fire shines, so its edges bleed light into the night */
  wrap('magic', function (W, t) {
    const G = this.gl, B = this.fx.B; was.magic.call(this, W, t); if (this.grade === 'low') return; G.bind(this.film); G.mode(6);
    for (let i = 0; i < B.n; i++) { const b = B.a[i], q = b.q; if (q.star && b.t < q.star[2]) { const w = b.r * 2 * q.star[1], a = 0.34 * (1 - b.t / q.star[2]); this.reel(KIND(b.cut), b.seed * 7 | 0, b.t / q.star[2], b.x, b.y - 6, w, w * 0.94, q.aim ? b.a : b.seed, b.c, a); } }
    G.bind(this.atlas); G.mode(1);
  });

  /* ---- the clear layer ---- the same shapes, crisp, each with an ink edge */
  const SIGN = { spike0: 'flash', spike1: 'flash', spike2: 'flash', spike3: 'flash', petal0: 'bloom', petal1: 'bloom', bolt0: 'volt', bolt1: 'volt', sweep: 'slash', brush0: 'beads', petals: 'beads', brush1: 'wind', cloud: 'wind', jag: 'wave' }, HOLD = { flash: 0.1, bloom: 0.5, slash: 0.1, beads: 0 };
  wrap('sign', function (cut, x, y, w, h, rot, c, a, rim) {
    const n = SIGN[cut]; if (!n) { was.sign.call(this, cut, x, y, w, h, rot, c, a, rim); return; } const G = this.gl, k = (rim || 5) * 0.8, u = n in HOLD ? HOLD[n] : (this.t * 1.7 + x * 0.01) % 1 * (n === 'wave' ? 0.4 : 1); G.bind(this.film); G.mode(4); if (n !== 'wind' && n !== 'beads') this.reel(n, 0, u, x, y, w + k * 2, h + k * 2, rot, DARK, a * 0.7); this.reel(n, 0, u, x, y, w, h, rot, c, a); G.mode(0); G.bind(this.vfx);
  });
  const SEEN = { slash: 1, slashb: 1, gale: 1, dash: 1 };
  wrap('signs', function (W, t) {
    const G = this.gl, fx = this.fx, B = fx.B, was0 = [], bolts = []; for (let i = 0; i < B.n; i++) { const b = B.a[i]; if (b.sign && b.sign !== 'gong') { was0.push(b, b.sign); b.sign = ''; } }
    for (let i = 0; i < fx.bolts.n; i++) { const b = fx.bolts.a[i]; if (b.big) { bolts.push(b); b.big = false; } }
    this.S.bird = this.S['bird~' + ((t * 9 | 0) & 3)]; was.signs.call(this, W, t); for (const b of bolts) b.big = true; G.bind(this.film); G.mode(4);
    for (let i = 0; i < was0.length; i += 2) {
      const b = was0[i], s = b.sign = was0[i + 1], q = b.q; if (SEEN[s] || !b.cut) continue; const small = q.weight === 0, u = b.t / (small ? 0.2 : 0.34); if (u >= 1) continue; const a = Math.min(1, (1 - u) * 2.6), w = b.r * 2 * 1.06, n = KIND(b.cut), tk = b.seed * 7 | 0;
      if (!small) { const e = 1 - Math.pow(1 - u, 3), d = b.r * 2 * (0.5 + 0.5 * e); if (d > 330) G.art(7, b.x, b.y, d / 2, d * 0.44, t, u, b.seed % 1, b.c.hot, b.c.mid, a); else this.reel('wave', 0, u, b.x, b.y, d, d * 0.88, b.seed, b.c, a * 0.9); G.bind(this.film); G.mode(4); }
      this.reel(n, tk, u, b.x, b.y - 5, w, w * (q.aim ? 1 : 0.94), q.aim ? b.a : b.seed, b.c, a);
    }
    G.mode(0); G.bind(this.atlas);
    // Lightning: ink, blue, white, each a ribbon that thins to its ends
    for (const b of bolts) { const a = Math.min(1, b.life / b.max * 2.2), w = b.thin ? 0.5 : 1; for (const [k, c, z] of [[17, INK, 0.75], [11, b.c || [0.34, 0.66, 1], 0.95], [4.5, [0.95, 1, 1], 1]]) { G.ribbon(b.p, b.n, k * w, c[0], c[1], c[2], a * z, true); G.ribbons(); } }
  });
  /* A swing: exactly the slice it hits, white hot along the edge, torn into strands behind it */
  wrap('crescent', function (c, p) {
    const u = clamp(c.t / c.dur, 0, 1), head = Math.min(1, u * 2.6 + 0.12), a = Math.min(1, (1 - u) * 2.4), x = c.her ? p.x : c.x, y = (c.her ? p.y : c.y) - 8, m = c.c, z = this.z4 || (this.z4 = [0, 0, 0, 0, 0]), arc = Math.min(c.arc, TAU - 0.02); z[0] = arc; z[1] = head; z[2] = c.back ? -1 : 1; z[3] = c.thin ? 1 : 0; z[4] = c.a;
    this.gl.art(6, x, y, c.r / 0.985, c.r / 0.985, this.t, u, (c.x * 0.013 + c.r * 0.007) % 1, m, [m[0] * 0.62, m[1] * 0.3, m[2] * 0.36], a, z);
  });
  /* Her fire spirits are flames, not paper */
  wrap('sp', function (n, x, y, s, rot, col, fl, sx) {
    if (n !== 'foxfire') { was.sp.call(this, n, x, y, s, rot, col, fl, sx); return; } const G = this.gl, t = this.t, k = (x * 0.05 % 1 + 1) % 1; G.bind(this.film); G.mode(4); this.reel('torch', 0, (t * 1.9 + k) % 1, x, y - 8, 53 * s, 70 * s, rot, DARK, 0.75); this.reel('torch', 0, (t * 1.9 + k) % 1, x, y - 8, 46 * s, 63 * s, rot, PN.TINTS.fire, 1); G.mode(0); G.bind(this.atlas); was.sp.call(this, 'foxface', x, y, s * 0.9, 0);
  });

  /* ---- lightning as it really runs ---- halved again and again, each half knocked aside, with branches that die out */
  const zap = F.zap; F.zap = function (q, n, life, big, wild) {
    if (!on()) return zap.call(this, q, n, life, big, wild); const R = Math.random, main = this.bolts.take(); if (!main) return; const run = (b, pts, m, rough) => { let P = pts; for (let k = 0; k < m; k++) { const O = [P[0], P[1]]; for (let i = 2; i < P.length; i += 2) { const dx = P[i] - P[i - 2], dy = P[i + 1] - P[i - 1], o = (R() - 0.5) * rough; O.push((P[i] + P[i - 2]) / 2 - dy * o, (P[i + 1] + P[i - 1]) / 2 + dx * o, P[i], P[i + 1]); } P = O; if (P.length > 128) break; } b.n = Math.min(130, P.length / 2); for (let i = 0; i < b.n * 2; i++) b.p[i] = P[i]; };
    const src = Array.from(q.slice(0, n * 2)); run(main, src, n > 8 ? 2 : wild ? 5 : 4, 0.42); main.life = main.max = life; main.big = big; main.m = 0; main.thin = false; main.c = null; const L = Math.hypot(src[2] - src[0], src[3] - src[1]);
    for (let k = 0; k < (wild ? 5 : 1); k++) { const b = this.bolts.take(); if (!b) break; const i = (main.n * (0.15 + 0.6 * R()) | 0) * 2, a = Math.atan2(src[3] - src[1], src[2] - src[0]) + (R() < 0.5 ? -1 : 1) * (0.4 + R() * 0.6), l = L * (0.12 + 0.2 * R()); run(b, [main.p[i], main.p[i + 1], main.p[i] + Math.cos(a) * l, main.p[i + 1] + Math.sin(a) * l], 4, 0.5); b.life = b.max = life * (0.6 + 0.3 * R()); b.big = big; b.thin = true; b.m = 0; b.c = null; }
    return main;
  };
  /* The drum giant strikes with thunder, the wind giant with wind. Its red marks on the ground are the warning; this is the blow. */
  const strike = F.strike, step = F.step, cannon = F.cannon, ultimate = F.ultimate, clear = F.clear;
  F.strike = function (h, W) {
    strike.call(this, h, W); const kind = h.owner && h.owner.kind; if (!on() || h.owner.type !== 'giant') return; const r = (h.r || h.w || 60) * K, far = h.kind === 'lane' ? h.len * K : 0, x = h.x * K, y = h.y * K, at = (d) => [x + Math.cos(h.a || 0) * far * d, y + Math.sin(h.a || 0) * far * d];
    if (kind === 'drum') for (let i = 0; i < 3; i++) this.soon(i * 0.05, () => { const [X, Y] = at(0.2 + i * 0.3), o = h.kind === 'ring' ? r * 0.8 : 0, a = i * 2.1, u = X + Math.cos(a) * o, v = Y + Math.sin(a) * o; this.zap(new Float32Array([u + 60 - i * 50, v - 520, u, v]), 2, 0.28, true, true); this.blast('thunder', u, v, 62, { lv: 4 }); this.light(u, v, 340, [0.55, 0.8, 1], 0.3, 0.9); });
    else if (kind === 'wind') { for (let i = 0; i < 3; i++) this.soon(i * 0.05, () => { const [X, Y] = at(0.2 + i * 0.3); this.blast('gale', X, Y, Math.max(60, r * 0.7), { lv: 3, a: h.a || i * 2 }); this.blast('gong', X, Y, Math.max(70, r * (0.6 + 0.2 * i)), { tint: PN.TINTS.jade }); }); this.breeze(x, y, h.a || 0, h.kind === 'lane' ? 0.6 : TAU, Math.max(90, r), 30); }
  };
  F.cannon = function (e) { this.castT = this.castDuration = 0.34; cannon.call(this, e); }; F.ultimate = function (...a) { this.castT = this.castDuration = 0.8; ultimate.apply(this, a); }; F.clear = function () { clear.call(this); this.castT = 0; }; F.step = function (dt) { step.call(this, dt); this.castT = Math.max(0, (this.castT || 0) - dt); };

  /* Faces on the cards, from the same figures */
  const unbake = PN.unbake; let faces = null; PN.unbake = () => faces || (faces = unbake().then((B) => {
    if (!B) return null; const bust = (n, bg, k, up) => (c) => { const p = B.picture(n), b = B.spot(n).box; c.save(); c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.clip(); c.fillStyle = bg; c.fillRect(-32, -32, 64, 64); c.drawImage(p, b[0] * k, (b[1] + up) * k, b[2] * k, b[3] * k); c.restore(); };
    /* A mask by itself: the lion's head off her own picture, and no face under it, so that nobody takes it for another girl */
    const mask = (n, bg) => (c) => { const p = B.picture(n), b = B.spot(n).box, k = 1.72; c.save(); c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.clip(); c.fillStyle = bg; c.fillRect(-32, -32, 64, 64); const u = p.height / b[3], h = 27 * u; c.drawImage(p, 9 * u, 0, 54 * u, h, -27 * k * 0.66, -14 * k * 0.66 - 2, 54 * k * 0.66, 27 * k * 0.66 * 1.06); c.restore(); };
    Object.assign(PN.draw3, { hero_girl: bust('mask_red~s0', '#fbd77e', 1.25, 46), mask_red: mask('mask_red~s0', '#ffe6b0'), mask_blue: mask('mask_blue~s0', '#cfeaff'), mask_gold: mask('mask_gold~s0', '#ffe9a8') }); PN.lost3();
    return B;
  }));
})();
