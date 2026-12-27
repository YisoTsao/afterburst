/* The clear layer. Every effect of the game is drawn first and stays as it is; then, on the finished picture where no
   smoke or glow can cover it, each of her moves gets one crisp shape in ink and its own colour, at its true size.
   So a move is known by shape as well as by colour:
     rocket  gold rocket and star      bee       jade darts              sparkler  rose stars
     thunder blue zigzag               bomb      orange keg and ring     fountain  silver tree
     dragon  the whole dragon          gong      gold ring of clouds
     string  red crackers, gold loop   dash      orange crescent         whirl     violet spiral      ultimate  flowers, gold ring
   Danger from beasts is never drawn like this: it is always dark red with yellow teeth or arrows. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), tint = (c, a) => rgba(c[0], c[1], c[2], a), INK = [0.13, 0.03, 0.11];
  const C = PN.SIGNS = { rocket: [1, 0.8, 0.22], bee: [0.35, 1, 0.55], sparkler: [1, 0.5, 0.76], thunder: [0.42, 0.78, 1], bomb: [1, 0.52, 0.12], fountain: [0.86, 0.93, 1], gong: [1, 0.76, 0.24], string: [1, 0.26, 0.2], dash: [1, 0.56, 0.14], vortex: [0.72, 0.44, 1], ult: [1, 0.82, 0.32] };
  /* Which of her explosions are drawn again up here, and in what colour (null: each its own) */
  const SEEN = { rocket: C.rocket, bomb: C.bomb, crack: C.string, tail: C.string, ult: null, hearth: C.ult, dashend: C.dash, collapse: C.vortex, thunder: C.thunder };

  Object.assign(PN.Renderer.prototype, {
    /* A shape from the effects sheet with an ink edge. rim: how far the ink shows, in world units */
    sign(cut, x, y, w, h, rot, c, a, rim) { const G = this.gl, s = this.X[cut], k = rim || 5; G.quad(s, x, y, w + k * 2, h + k * 2, rot, tint(INK, a * 0.85), 0); G.quad(s, x, y, w, h, rot, tint(c, a), 0); },
    /* A line with an ink edge */
    stroke(x0, y0, x1, y1, w, c, a) { this.seg(x0, y0, x1, y1, w + 5, tint(INK, a * 0.85)); this.seg(x0, y0, x1, y1, w, tint(c, a)); },
    signs(S, t) {
      const G = this.gl, fx = this.fx, p = S.p, alive = S.state !== 'lost', on = (x, y, m) => this.seen(x, y, m), vfx = () => G.bind(this.vfx), own = () => G.bind(this.atlas);
      /* ---- on the ground: where a move works, at its true size ---- */
      vfx();
      if (S.whirl) {
        // Two sets of arms turning inward, and a ring that closes as the burst comes near
        const w = S.whirl, u = w.t / w.dur, a = Math.min(1, w.t * 5), d = w.r * 2; for (let i = 0; i < 3; i++) { const k = 1 - ((t * 0.75 + i / 3) % 1), z = d * (0.18 + 0.82 * k); this.sign('brush1', w.x, w.y, z, z * 0.9, -t * 5 - k * 3, C.vortex, a * Math.min(1, (1 - k) * 4, k * 5) * 0.8, 4); }
        this.sign('jag', w.x, w.y, d * (1.04 - 0.6 * u * u), d * (0.94 - 0.54 * u * u), t * 0.8, u > 0.75 && (t * 16 | 0) % 2 && !fx.calm ? [1, 0.9, 1] : C.vortex, a, 5);
      }
      for (const f of S.fires) if (!f.low && on(f.x, f.y, f.r)) { const a = Math.min(1, f.t * 5, (f.dur - f.t) * 3), w = f.r * 2; this.sign('petals', f.x, f.y, w, w * 0.84, t * 0.5, C.fountain, a * 0.9, 3); }
      for (const b of S.bombs) if (b.t > 0 && on(b.x, b.y, b.r)) { const u = b.t / b.dur, w = b.r * 2 * (1.35 - 0.35 * u); this.sign('brush0', b.x, b.y, w, w * 0.86, -t, C.bomb, 0.35 + 0.6 * u, 3); }
      if (S.ultT > 0) { const a = Math.min(1, S.ultT * 2, (3.6 - S.ultT) * 5), w = 330 + 14 * Math.sin(t * 6); this.sign('petals', p.x, p.y - 8, w, w * 0.88, t * 0.9, C.ult, a, 5); this.sign('cloud', p.x, p.y - 8, w * 0.76, w * 0.67, -t * 0.5, [1, 0.42, 0.26], a * 0.9, 4); }
      for (let i = 0; i < fx.falls.n; i++) { const f = fx.falls.a[i], u = 1 - f.life / 0.24, w = 100 * (1.5 - 0.5 * u); this.sign('petals', f.x, f.y, w, w * 0.88, t * 2, f.c, 0.4 + 0.6 * u, 3); }

      /* ---- the loop and the string as it burns ---- */
      own();
      for (const l of S.str.loops) this.outline(l.poly, C.ult, Math.min(1, l.age * 5), 4);
      for (let i = 0; i < fx.hearths.n; i++) { const h = fx.hearths.a[i]; this.outline(h.poly, C.ult, Math.min(1, h.life * 4), 7); }
      for (const b of S.burns) { const P = b.pts; for (let i = 1; i < P.length; i++) if (!P[i].popped && !P[i - 1].popped && on(P[i].x, P[i].y, 20)) this.stroke(P[i - 1].x, P[i - 1].y, P[i].x, P[i].y, 5, i % 4 < 2 ? C.string : C.ult, 1); }

      /* ---- the dash: a lane of flame with an edge, and a crescent at its head ---- */
      if (fx.pathN > 1) { G.flush(); for (const [w, c, k] of [[74, INK, 0.75], [58, C.dash, 0.95], [26, [1, 0.94, 0.6], 1]]) { G.ribbon(fx.path, fx.pathN, w, c[0], c[1], c[2], k); G.ribbons(); } }
      if (S.dashT > 0) { vfx(); const a = Math.atan2(p.ay, p.ax); this.sign('sweep', p.x + p.ax * 26, p.y - 20 + p.ay * 26, 150, 165, a, C.dash, 1, 6); G.quad(this.X.sweep, p.x + p.ax * 34, p.y - 20 + p.ay * 34, 100, 118, a, tint([1, 0.95, 0.7], 1), 0); }

      /* ---- explosions: ink, colour, cream. Only their first moment, so the smoke and sparks underneath keep the rest ---- */
      vfx();
      for (let i = 0; i < fx.B.n; i++) {
        const b = fx.B.a[i]; if (!b.sign || !b.cut) continue; const q = b.q, c = SEEN[b.sign] || b.c.mid, small = q.weight === 0, u = b.t / (small ? 0.2 : 0.34); if (u >= 1) continue;
        const open = u < 0.25 ? 0.45 + u * 2.4 : 1.05 - (u - 0.25) * 0.12, a = Math.min(1, (1 - u) * 2.6), w = b.r * 2 * open, rot = q.aim ? b.a : b.seed + u * 0.2;
        this.sign(b.cut, b.x, b.y - 4, w, w * (q.aim ? 1 : 0.92), rot, c, a, small ? 3 : 5); const z = w * 0.55 * (1 - u * 0.6); G.quad(this.X[b.cut], b.x, b.y - 4, z, z * 0.92, rot + 0.2, tint([1, 0.97, 0.82], a), 0);
        if (!small) { const e = 1 - Math.pow(1 - u, 3), d = b.r * 2 * (0.5 + 0.5 * e); this.sign(b.sign === 'collapse' ? 'jag' : b.sign === 'ult' ? 'petals' : 'brush0', b.x, b.y, d, d * 0.88, b.seed, c, a * 0.95, 4); }
      }
      for (let i = 0; i < fx.B.n; i++) { const b = fx.B.a[i]; if (b.sign !== 'gong') continue; const u = b.t / 0.4; if (u >= 1) continue; const d = b.r * 2 * (0.35 + 0.65 * (1 - Math.pow(1 - u, 3))); this.sign('cloud', b.x, b.y, d, d * 0.88, b.seed, C.gong, Math.min(1, (1 - u) * 2), 5); }

      /* ---- what flies ---- */
      own();
      for (let i = 0; i < fx.bolts.n; i++) { const b = fx.bolts.a[i]; if (!b.big) continue; const a = Math.min(1, b.life / b.max * 2), P = b.p; for (let k = 0; k < 3; k++) for (let j = 1; j < b.n; j++) this.seg(P[j * 2 - 2], P[j * 2 - 1], P[j * 2], P[j * 2 + 1], [12, 7, 3][k] * (j < 11 ? 1 : 0.5), [tint([0.05, 0.08, 0.34], a * 0.9), tint(C.thunder, a), tint([0.95, 1, 1], a)][k]); }
      for (const d of S.dragons) this.dragon(d, t);
      for (const b of S.bombs) if (b.t > 0) { const u = b.t / b.dur, x = PN.lerp(b.x0, b.x, u), y = PN.lerp(b.y0, b.y, u); this.sp('barrel', x, y + 6 - Math.sin(u * Math.PI) * 130, 0.5, u * 11); }
      for (const q of S.shots) {
        if (q.t < 0 || !on(q.x, q.y, 30)) continue; const a = Math.atan2(q.vy, q.vx), c = Math.cos(a), s = Math.sin(a);
        if (q.kind === 'bee') { this.seg(q.x - c * 24, q.y - 10 - s * 24, q.x, q.y - 10, 6, tint(INK, 0.7)); this.seg(q.x - c * 22, q.y - 10 - s * 22, q.x, q.y - 10, 3, tint(C.bee, 0.95)); this.sp('arrow', q.x + c * 4, q.y - 10 + s * 4, 0.95, a, tint(INK, 1)); this.sp('arrow', q.x + c * 4, q.y - 10 + s * 4, 0.68, a, tint(C.bee, 1)); }
        else { this.seg(q.x - c * 30, q.y - 12 - s * 30, q.x - c * 6, q.y - 12 - s * 6, 6.5, tint(INK, 0.6)); this.seg(q.x - c * 28, q.y - 12 - s * 28, q.x - c * 6, q.y - 12 - s * 6, 3.4, tint(C.rocket, 1)); this.sp('rocket', q.x, q.y - 12, 1.3, a + Math.PI / 2); }
      }
      if (alive && S.spells.sparkler && S.orbs) { vfx(); const big = S.spells.sparkler > 5 ? 1.35 : 1; for (const q of S.orbs) { this.sign('spike3', q.x, q.y - 8, 40 * big, 40 * big, t * 7 + q.a, C.sparkler, 1, 4); G.quad(this.X.spike3, q.x, q.y - 8, 20 * big, 20 * big, -t * 5, WHITE, 0); } }
      // The crown of each fire tree: a trunk of light and a silver flower
      for (const f of S.fires) if (!f.low && on(f.x, f.y - f.r, f.r * 2)) { const a = Math.min(1, f.t * 4, (f.dur - f.t) * 3), h = f.r * 1.25, w = f.r * 0.85 * (1 + 0.06 * Math.sin(t * 9 + f.x)); own(); this.stroke(f.x, f.y, f.x, f.y - h + 8, 6, [1, 0.86, 0.5], a * 0.9); vfx(); this.sign('petal1', f.x, f.y - h, w, w, t * 0.7 + f.x, C.fountain, a * 0.95, 4); }
      own();
      // The burning end of the string
      for (const b of S.burns) for (const f of b.fuses) if (f.x !== undefined) { this.sp('star', f.x, f.y - 5, 3, t * 9, tint(INK, 0.9)); this.sp('star', f.x, f.y - 5, 2.4, t * 9); }
    },
    outline(poly, c, a, w) { for (let k = 0; k < 2; k++) for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) this.seg(poly[j].x, poly[j].y, poly[i].x, poly[i].y, k ? w : w + 6, tint(k ? c : INK, k ? a : a * 0.8)); }
  });

  /* Remember which of her moves an explosion came from, call the move by name, and let the crowd step back into
     the dark for as long as she performs it */
  const blast = PN.Fx.prototype.blast, handle = PN.Fx.prototype.handle, step = PN.Fx.prototype.step, clear = PN.Fx.prototype.clear, NAMES = { ignite: 'w_string', dash: 'w_dash', vortex: 'w_vortex', ult: 'w_ult' };
  PN.Fx.prototype.blast = function (name, x, y, r, o) { const n = this.B.n; blast.call(this, name, x, y, r, o); const b = this.B.n > n ? this.B.a[n] : null; if (b) b.sign = name in SEEN || name === 'gong' ? name : ''; };
  PN.Fx.prototype.handle = function (e, S) { handle.call(this, e, S); const w = NAMES[e.t]; if (w) { this.words.n = 0; this.word(w, e.x, e.y - 96, 0.75); this.hush = 1; } };
  PN.Fx.prototype.clear = function () { clear.call(this); this.hush = 0; };
  PN.Fx.prototype.step = function (dt) { step.call(this, dt); this.hush = Math.max(0, this.hush - dt * 1.3); };
})();
