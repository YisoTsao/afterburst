/* A simple player for the balance report. skill 0..1 sets how fast it reacts and how well it dodges. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D2, Y = D.YARD;
  PN.Bot2 = class {
    constructor(S, skill, seed) { this.S = S; this.k = skill; this.r = PN.makeRng(seed || 5); this.think = 0; this.dx = 0; this.dy = 0; }
    pick() {
      const S = this.S, o = S.offer.cards; if (this.r() > this.k) { S.choose((this.r() * o.length) | 0); return; }
      const worth = (c) => (c.kind === 'main' ? 9 : c.kind === 'sub' ? (c.lv === 1 ? 8 : 6) : c.id === 'peach' ? (S.p.hp < S.p.max * 0.5 ? 8.5 : 4) : { pouch: 7, glass: 6.5, knot: 6, seal: 5.5, bell: 5, luck: 4.5, wheel: 4 }[c.id] || 1); let b = 0; for (let i = 1; i < o.length; i++) if (worth(o[i]) > worth(o[b])) b = i; S.choose(b);
    }
    step() {
      const S = this.S, p = S.p; if (S.phase === 'levelup') { this.pick(); return; }
      if ((this.think -= PN.STEP2) <= 0) {
        this.think = 0.12 + (1 - this.k) * 0.5; const range = S.main.id === 'fire' ? 52 : 95; let best = -1e9, near = S.nearest(700), bx = 0, by = 0;
        for (let i = -1; i < 16; i++) {
          const a = i / 16 * PN.TAU, x = i < 0 ? 0 : Math.cos(a), y = i < 0 ? 0 : Math.sin(a); let s = (x * this.dx + y * this.dy) * 0.6 + this.r() * (1 - this.k) * 6;
          for (const d of [25, 60, 105]) { const qx = p.x + x * d, qy = p.y + y * d; if (Math.abs(qx) > Y.w - 20 || Math.abs(qy) > Y.h - 20) s -= 6; const n = S.around(qx, qy, 24).length; s -= n * (3.2 - d * 0.024); }
          s -= Math.hypot(p.x + x * 60, (p.y + y * 60) * 0.7) * 0.006; if (near) { const d = Math.hypot(near.x - p.x - x * 40, near.y - p.y - y * 40); s -= Math.abs(d - range) * 0.03; }
          if (s > best) { best = s; bx = x; by = y; }
        }
        this.dx = bx; this.dy = by;
      }
      S.input.x = this.dx; S.input.y = this.dy; const close = S.around(p.x, p.y, 34).length;
      if (S.can('dash') && close > 2 && this.r() < this.k * 0.12) S.dash(); if (S.can('cannon') && this.r() < 0.01 + this.k * 0.04 && S.around(p.x, p.y, 120).length > 5) S.cannon(); if (S.can('vortex') && this.r() < this.k * 0.03) S.vortex(); if (S.can('ult') && S.around(p.x, p.y, 120).length > 8 && this.r() < 0.02 + this.k * 0.1) S.ult();
    }
  };
})();
