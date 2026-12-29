/* What the great Nian's moves look like. Danger always wears the same dress, whatever the move: dark red ground that
   fills up as time runs out, an ink and yellow edge, and teeth or arrows. When the red is full, it hurts. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, rgba = PN.rgba, DEEP = [0.6, 0.02, 0.1], FULL = [0.96, 0.12, 0.14], INK = rgba(0.18, 0.01, 0.07, 0.95), EDGE = rgba(1, 0.86, 0.3, 1), rnd = (a, b) => a + (b - a) * Math.random();
  Object.assign(PN.TINTS, { bane: { ink: [0.12, 0, 0.05], deep: [0.38, 0.01, 0.1], mid: [0.82, 0.06, 0.16], hot: [1, 0.5, 0.2], cream: [1, 0.9, 0.55], smoke: [[0.34, 0.18, 0.26], [0.17, 0.07, 0.14]] } });
  Object.assign(PN.BLASTS, {
    strike: { tint: PN.TINTS.bane, star: [['spike0'], 1.1, 0.24], fire: [6, 0.5, 0.42], ring: [['jag'], 1.1, 0.36], smoke: [5, 0.45, 0.8], sparks: 10, mark: ['burn', 1.1, 0.6], kick: [0.12, 0.42], weight: 2 },
    split: { tint: PN.TINTS.bane, star: [['spike3'], 1.2, 0.26], fire: [4, 0.6, 0.45], smoke: [3, 0.5, 0.7], sparks: 6, mark: ['crack', 1.3, 0.6], kick: [0.05, 0.42], weight: 2 }
  });

  Object.assign(PN.Renderer.prototype, {
    bossMarks(S, t) {
      const G = this.gl, still = this.fx.calm, b = S.boss, X = this.X, A = this.atlas, box = (x, y, l, h, a, c) => this.box(x, y, l, h, a, c);
      for (const z of S.zones) {
        const u = PN.clamp(z.t / z.dur, 0, 1);
        if (z.k === 'disc') {
          if (!this.seen(z.x, z.y, z.r)) continue; const w = z.r * 2, h = w * 0.94, spin = still ? 0 : t * 0.6; G.bind(A); G.quad(this.S.disc, z.x, z.y, w, h, 0, rgba(...DEEP, 0.42), 0); G.quad(this.S.disc, z.x, z.y, w * u, h * u, 0, rgba(...FULL, 0.5), 0);
          G.bind(this.vfx); G.quad(X.teeth, z.x, z.y + 2, w + 12, h + 12, spin, INK, 0); G.quad(X.teeth, z.x, z.y, w + 2, h + 2, spin, EDGE, 0); G.bind(A);
          // What is coming down, so the eye finds it early
          if (!z.bite) { const y = z.y - (1 - u) * 420; this.sp('lantern', z.x, y, 0.8 + 0.2 * u, Math.sin(t * 5 + z.x) * 0.15); }
        } else if (z.k === 'lane') {
          const a = Math.atan2(z.ay, z.ax), at = (d, o, l, h, c) => box(z.x + z.ax * d - z.ay * o, z.y + z.ay * d + z.ax * o, l, h, a, c); at(z.L / 2, 0, z.L, z.w, rgba(...DEEP, 0.4)); at(z.L / 2, 0, z.L, z.w * u, rgba(...FULL, 0.5));
          for (const o of [-1, 1]) { at(z.L / 2, o * z.w / 2, z.L, 7, INK); at(z.L / 2, o * z.w / 2, z.L, 3.4, EDGE); } for (let d = 60; d < z.L; d += 64) { const k = 0.7 + 0.5 * u; box(z.x + z.ax * d, z.y + z.ay * d, 15 * k, 15 * k, a + 0.785, INK); box(z.x + z.ax * d, z.y + z.ay * d, 9 * k, 9 * k, a + 0.785, EDGE); }
        } else {
          // A ring running outward: drawn in short pieces, so that its two gaps are plain to see
          const n = 72, a0 = Math.min(1, (1 - u) * 5), len = TAU / n * z.R * 1.06; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = i / n * TAU, x = z.x + Math.cos(a) * z.R, y = z.y + Math.sin(a) * z.R; if (!S.inZone(z, x, y, 0)) continue; box(x, y, [30, 23, 7][k], len, a, k === 0 ? rgba(0.18, 0.01, 0.07, 0.95 * a0) : k === 1 ? rgba(0.96, 0.14, 0.16, a0) : rgba(1, 0.86, 0.3, a0)); }
          for (const g of [z.gap, z.gap + Math.PI]) { const x = z.x + Math.cos(g) * z.R, y = z.y + Math.sin(g) * z.R; this.sp('arrow', x, y, 1.7, g + Math.PI, rgba(0.05, 0.2, 0.1, 0.9 * a0)); this.sp('arrow', x, y, 1.25, g + Math.PI, rgba(0.6, 1, 0.55, a0)); }
        }
      }
      if (!b) return;
      if (b.beam) {
        const m = b.beam, B = PN.BEAM, c = Math.cos(m.a), s = Math.sin(m.a), at = (d, o, l, h, q) => box(b.x + c * d - s * o, b.y - 10 + s * d + c * o, l, h, m.a, q), W = B.W * 2;
        if (!m.on) { at(B.L / 2, 0, B.L, W, rgba(...DEEP, 0.42)); at(B.L / 2, 0, B.L, W * m.u, rgba(...FULL, 0.5)); for (const o of [-1, 1]) { at(B.L / 2, o * W / 2, B.L, 7, INK); at(B.L / 2, o * W / 2, B.L, 3.4, EDGE); } }
        else { G.bind(this.vfx); for (let k = 0; k < 4; k++) for (let i = 0; i < 11; i++) { const v = (i + (t * 5) % 1) / 11, d = 40 + v * (B.L - 50), z = W * [1.5, 1.22, 0.85, 0.42][k] * (0.72 + 0.4 * v) * (1 + 0.1 * Math.sin(t * 31 + i * 2)), f = 'puff' + (i & 1 ? 'a' : 'b') + '1'; G.quad(X[f], b.x + c * d, b.y - 10 + s * d, z * 1.25, z, m.a + i, k === 0 ? INK : k === 1 ? rgba(0.82, 0.06, 0.14, 1) : k === 2 ? rgba(1, 0.42, 0.1, 1) : rgba(1, 0.92, 0.55, 1), 0); } G.bind(A); }
        // Which way it will turn
        for (let i = 1; i < 6; i++) { const a = m.a + m.dir * (0.16 + i * 0.19), R = 250, k = 1 - i * 0.12, x = b.x + Math.cos(a) * R, y = b.y - 10 + Math.sin(a) * R, q = a + m.dir * Math.PI / 2; this.sp('arrow', x, y, 1.5 * k, q, INK); this.sp('arrow', x, y, 1.1 * k, q, rgba(1, 0.86, 0.3, k)); }
      }
      if (b.mode === 'pull') { const R = PN.PULL.R; G.bind(A); for (let i = 0; i < 3; i++) { const k = 1 - (((still ? 0 : t * 0.8) + i / 3) % 1), w = R * 2 * k; G.quad(this.S.dash, b.x, b.y, w, w * 0.94, 0, rgba(1, 0.86, 0.3, 0.75 * (1 - k) + 0.2), 0); } const p = S.p, a = Math.atan2(b.y - p.y, b.x - p.x), d = Math.hypot(b.x - p.x, b.y - p.y); if (d < R) for (let i = 1; i < 4; i++) { const q = 34 + i * 24 + (still ? 0 : (t * 70) % 24); this.sp('arrow', p.x + Math.cos(a) * q, p.y - 14 + Math.sin(a) * q, 1.15, a, INK); this.sp('arrow', p.x + Math.cos(a) * q, p.y - 14 + Math.sin(a) * q, 0.8, a, EDGE); } }
      if (b.mode === 'shift') { const w = 330 * (0.4 + 0.6 * (b.mt / PN.BOSS.shift)); G.bind(this.vfx); G.quad(X.jag, b.x, b.y - 40, w + 14, w + 14, -t * 2, INK, 0); G.quad(X.jag, b.x, b.y - 40, w, w, -t * 2, EDGE, 0); G.bind(A); }
      if (/^(ring|spiral|douse|cross|rain|pull|sweep|roar)$/.test(b.mode)) this.alarm(b.x, b.y - 178, 1.5, t);
      // Out of breath: time to hit it. Green, the one colour danger never has
      if (b.mode === 'dizzy') { const y = b.y - 196 + Math.sin(t * 9) * 7; this.sp('arrow', b.x, y, 2.5, Math.PI / 2, rgba(0.03, 0.2, 0.08, 1)); this.sp('arrow', b.x, y, 1.9, Math.PI / 2, rgba(0.5, 1, 0.45, 1)); }
    }
  });

  const handle = PN.Fx.prototype.handle, burn = PN.Fx.prototype.burn, T = PN.TINTS;
  PN.Fx.prototype.handle = function (e, S) {
    switch (e.t) {
      case 'strike': this.blast(e.bite ? 'land' : 'strike', e.x, e.y, e.r, { lv: 4, tint: T.bane }); this.light(e.x, e.y, e.r * 3, [1, 0.3, 0.2], 0.4, 0.8); if (e.bite) { this.wave(e.x, e.y, 420, 0.6, 0.035); this.jolt(0.45, 0.7); } return;
      case 'split': for (let d = 40; d < e.L; d += 58) this.blast('split', e.x + e.ax * d, e.y + e.ay * d, e.w * 0.62, { lv: 3, a: Math.atan2(e.ay, e.ax) }); this.jolt(0.16, 0.6); return;
      case 'shock': this.gust(e.x, e.y, 300, 260); this.wave(e.x, e.y, 480, 1.1, 0.02); return;
      case 'breath': this.jolt(0.3, 0.55); this.light(e.x, e.y, 420, [1, 0.35, 0.15], 0.6, 1); return;
      case 'crackle': this.blast('beat', e.x, e.y, 120, { lv: 3, tint: T.bane }); return;
      case 'pull': this.wave(e.x, e.y, 460, 0.9, -0.03); return;
    }
    handle.call(this, e, S);
  };
  PN.Fx.prototype.burn = function (S, dt) {
    burn.call(this, S, dt); const b = S.boss; if (!b || dt <= 0) return; const q = this.quality;
    if (b.beam && b.beam.on) for (let i = 0; i < 4 * q + 1; i++) { const d = rnd(40, PN.BEAM.L), a = b.beam.a; this.flame(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 10, rnd(26, 44), rnd(40, 120), rnd(0.25, 0.45), T.fire); if (i === 0) this.light(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 220, [1, 0.4, 0.15], 0.3, 0.7); }
    if (b.mode === 'pull') for (let i = 0; i < 5 * q; i++) { const a = Math.random() * TAU, d = rnd(150, PN.PULL.R); this.part(0, b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 12, -Math.cos(a) * 520, -Math.sin(a) * 520, 0, 0, 0.3, d / 560, rnd(3, 5), [1, 0.85, 0.6]); }
  };
})();
