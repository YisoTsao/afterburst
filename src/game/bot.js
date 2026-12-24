/* A simple runner for the title screen and balance tests.
   skill 0..1: how patient it is, how well it dodges, and how often it circles a crowd. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.Bot = class {
    constructor(S, skill, seed) { this.S = S; this.k = skill; this.r = PN.makeRng(seed || 5); this.a = 0; this.think = 0; this.side = 1; this.pause = 0; }
    step(dt) {
      const S = this.S, p = S.p; let ax = 0, ay = 0;
      if (S.draftDue > 0 && !S.burning) S.take(S.cards()[0] || 'fast');
      if (this.pause > 0) { this.pause -= dt; S.input.x = S.input.y = 0; return; }
      const near = S.foes.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) < 380);
      let cx = 0, cy = 0; for (const e of near) { cx += e.x; cy += e.y; }
      if (near.length) { cx /= near.length; cy /= near.length; const dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy) || 1, pull = d > 150 ? 0.9 : -0.8; ax += -dy / d * this.side + dx / d * pull * this.k; ay += dx / d * this.side + dy / d * pull * this.k; } else { ax = Math.cos(this.a); ay = Math.sin(this.a); this.a += dt * 0.7; }
      const look = 60 + 50 * this.k;
      for (const e of S.foes) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, R = look + e.r * 1.4 + (e.mode === 'aim' || e.mode === 'rush' ? 90 : 0); if (d < R) { const f = (1 - d / R) * (2 + 2.5 * this.k); ax += dx / d * f; ay += dy / d * f; } }
      const c = S.coins[0] && S.coins.reduce((b, q) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? q : b));
      if (c) { const d = Math.hypot(c.x - p.x, c.y - p.y) || 1; ax += (c.x - p.x) / d * 0.5; ay += (c.y - p.y) / d * 0.5; }
      const H = PN.HALF - (this.home || 110); if (Math.abs(p.x) > H) ax -= Math.sign(p.x) * 2; if (Math.abs(p.y) > H) ay -= Math.sign(p.y) * 2;
      if ((this.think -= dt) < 0) { this.think = 0.12 + (1 - this.k) * 0.3; const n = Math.hypot(ax, ay) || 1; this.dx = ax / n; this.dy = ay / n; if (this.r() < 0.02) this.side *= -1; }
      S.input.x = this.dx || 0; S.input.y = this.dy || 0;
      const want = this.want || 2 + this.k * 9, loop = S.str.loops.some((l) => l.age > 0.06 && S.foes.filter((e) => PN.inside(l.poly, e.x, e.y)).length >= 3);
      const close = S.foes.some((e) => e.type !== 'boss' && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 28);
      if (S.count >= want || loop || (S.str.full && S.count >= 1) || (close && S.count >= 2)) { S.input.x = S.input.y = 0; if (S.ignite()) this.pause = 0.06 + (1 - this.k) * 0.25; }
    }
  };
})();
