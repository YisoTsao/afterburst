/* A simple player for the title screen and balance tests. skill 0..1 sets reactions and dodging. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.Bot = class {
    constructor(S, skill, seed) { this.S = S; this.k = skill; this.r = PN.makeRng(seed || 5); this.think = 0; this.dx = 1; this.dy = 0; this.hold = 0; }
    step(dt) {
      const S = this.S, p = S.p;
      if ((this.think -= dt) < 0) {
        this.think = 0.1 + (1 - this.k) * 0.45; let best = -1e9;
        // Look along sixteen headings and take the one with the fewest monsters and the most coins
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * PN.TAU, x = Math.cos(a), y = Math.sin(a); let s = (x * this.dx + y * this.dy) * 0.8 * this.k + this.r() * (1 - this.k) * 5;
          for (const d of [40, 95, 160]) { const qx = p.x + x * d, qy = p.y + y * d; if (Math.abs(qx) > PN.HALF - 40 || Math.abs(qy) > PN.HALF - 40) s -= 7; s -= S.around(qx, qy, 30).length * (1.6 - d * 0.006); }
          s -= Math.hypot(p.x + x * 100, p.y + y * 100) * 0.004; for (const c of S.picks) { const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy); if (d < 220 && d > 1) s += Math.max(0, (dx * x + dy * y) / d) * (c.kind === 'coin' ? 0.12 : 2.5 * (1 - p.hp / p.max)); }
          if (s > best) { best = s; this.nx = x; this.ny = y; }
        }
        this.dx = this.nx; this.dy = this.ny;
      }
      S.input.x = this.dx; S.input.y = this.dy;
      if (S.canString && (this.hold += dt) > (1 - this.k) * 4 && S.str.pts.length > 25) { this.hold = 0; S.string(); }
      if (S.canVortex && this.r() < 0.01 + this.k * 0.05) S.vortex();
      if (S.canDash && this.r() < 0.004 + this.k * 0.03 && S.around(p.x, p.y, 60).length > 2) S.dash();
      if (S.canUlt && (this.k > 0.3 || this.r() < 0.004)) S.ultimate();
    }
  };
})();
