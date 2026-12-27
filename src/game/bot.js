/* A simple player for the title screen and balance tests. skill 0..1 sets reactions and dodging.
   picks false: it never touches the upgrade slips and lets every one run out. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.Bot = class {
    constructor(S, skill, seed, picks) { this.picks = picks !== false; this.wait = 0; this.S = S; this.k = skill; this.r = PN.makeRng(seed || 5); this.think = 0; this.dx = 1; this.dy = 0; this.hold = 0; }
    step(dt) {
      const S = this.S, p = S.p;
      if ((this.think -= dt) < 0) {
        this.think = 0.1 + (1 - this.k) * 0.45; let best = -1e9;
        // The night's task pulls it, unless it is badly hurt or already there
        const goal = p.hp > p.max * 0.35 && S.target; let gx = 0, gy = 0; if (goal) { const d = Math.hypot(goal.x - p.x, goal.y - p.y); if (d > (goal === S.goal ? 130 : 8)) { gx = (goal.x - p.x) / d; gy = (goal.y - p.y) / d; } }
        // Look along sixteen headings and take the one with the fewest monsters and the most coins
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * PN.TAU, x = Math.cos(a), y = Math.sin(a); let s = (x * this.dx + y * this.dy) * 0.8 * this.k + this.r() * (1 - this.k) * 5;
          for (const d of [40, 95, 160]) { const qx = p.x + x * d, qy = p.y + y * d; if (Math.abs(qx) > PN.HALF - 40 || Math.abs(qy) > PN.HALF - 40) s -= 7; s -= S.around(qx, qy, 30).length * (1.6 - d * 0.006); }
          // A good player reads the marks a boss leaves on the ground; a new one sees some of them
          if (S.boss) for (const d of [30, 80, 130]) s -= S.danger(p.x + x * d, p.y + y * d) * (3 + this.k * 13);
          s -= Math.hypot(p.x + x * 100, p.y + y * 100) * 0.004; for (const c of S.picks) { const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy); if (d < 220 && d > 1) s += Math.max(0, (dx * x + dy * y) / d) * (c.kind === 'coin' ? 0.12 : 2.5 * (1 - p.hp / p.max)); }
          if (goal) s += (x * gx + y * gy) * (5 + this.k * 9);
          if (s > best) { best = s; this.nx = x; this.ny = y; }
        }
        this.dx = this.nx; this.dy = this.ny;
      }
      if (S.offers.length && this.picks && (this.wait += dt) > 0.4 + (1 - this.k) * 3) { this.wait = 0; this.choose(); }
      S.input.x = this.dx; S.input.y = this.dy;
      if (S.canString && (this.hold += dt) > (1 - this.k) * 4 && S.str.pts.length > 25) { this.hold = 0; S.string(); }
      if (S.canVortex && this.r() < 0.01 + this.k * 0.05) S.vortex();
      if (S.canDash && this.r() < 0.004 + this.k * 0.03 && S.around(p.x, p.y, 60).length > 2) S.dash();
      if (S.boss && S.canDash && this.r() < this.k * 0.12 && S.danger(p.x, p.y) >= 1) S.dash();
      if (S.canUlt && (this.k > 0.3 || this.r() < 0.004)) S.ultimate();
    }
    /* A good player takes what adds damage (what speeds up every spell, then a trained spell, then a
       new one) and a charm when hurt. A new one takes anything, or lets it run out. */
    choose() {
      const S = this.S, o = S.offers[0].options; if (this.k < 0.5) { if (this.r() < 0.5) S.choose((this.r() * o.length) | 0); return; }
      const worth = (id) => (id === 'charm' ? (S.p.hp < S.p.max * 0.5 ? 9 : 0) : PN.SPELLS[id] ? (S.spells[id] ? 2 + S.spells[id] * 0.1 : 1.5) : { power: 2.35, haste: 2.3, wide: 1.8 }[id] || 1);
      let b = 0; for (let i = 1; i < o.length; i++) if (worth(o[i]) > worth(o[b])) b = i; S.choose(b);
    }
  };
})();
