/* Plays V2.1 for the balance table and the title-screen demo: long strokes through foes, light on the way, release at the crowd.
   opts.scribble ignores everything and just rubs the disc.
   opts.rim keeps it on the outer ring only, to check that circling the edge is not enough. */
(function () {
  'use strict';
  const AB = globalThis.AB, R = AB.R_WINDOW;
  AB.SurgeBot = class {
    constructor(S, skill, seed, opts) { this.S = S; this.k = skill; this.o = opts || {}; this.r = AB.makeRng(seed || 5); this.x = 0; this.y = -200; this.wait = 0.4; this.think = 0; this.goal = [0, -200]; }
    choose() {
      const S = this.S; let best = null, bs = -1e9;
      if (this.o.scribble) { const a = this.r() * AB.TAU, l = Math.sqrt(this.r()) * R * 0.9; return [Math.cos(a) * l, Math.sin(a) * l]; }
      for (const e of S.foes) {
        const d = Math.hypot(e.x, e.y), p = S.paneOf(e.x, e.y); if (this.o.rim && d < R * 0.72) continue;
        const reach = Math.hypot(e.x - this.x, e.y - this.y), danger = d < R * 0.42 ? 260 : 0;
        let s = -reach + danger + (p && !p.on ? 150 * this.k : 0) + this.r() * 90 * (1 - this.k);
        if (p && p.on && !danger && !this.o.rim) s -= 420 * this.k;      // let foes walk on to a dark pane
        if (s > bs) { bs = s; best = e; }
      }
      if (best && bs > -330) { const a = Math.atan2(best.y - this.y, best.x - this.x), over = 26, err = (1 - this.k) * 34; return [best.x + Math.cos(a) * over + (this.r() - 0.5) * err, best.y + Math.sin(a) * over + (this.r() - 0.5) * err]; }
      let ph = null, bd = 1e9; for (const p of S.photons) { const l = Math.hypot(p.x, p.y); if (this.o.rim && l < R * 0.7) continue; let d = Math.hypot(p.x - this.x, p.y - this.y); if (this.k > 0.5 && !this.o.rim) for (const e of S.foes) { const q = S.paneOf(e.x, e.y); if (q && q.on && Math.hypot(e.x - p.x, e.y - p.y) < 60) d += 150; } if (d < bd && d > 12) { bd = d; ph = p; } }
      return ph ? [ph.x, ph.y] : [this.x + (this.r() - 0.5) * 120, this.y + (this.r() - 0.5) * 120];
    }
    step(dt) {
      const S = this.S; if (S.state !== 'play') return;
      if (!S.stroke) { if ((this.wait -= dt) <= 0) { S.input('down', S.now + 1, this.x, this.y); this.held = 0; this.wait = 0.12 + (1 - this.k) * 0.25; } return; }
      this.held += dt;
      if ((this.think -= dt) <= 0 && !(this.o.scribble && Math.hypot(this.goal[0] - this.x, this.goal[1] - this.y) > 12)) { this.goal = this.choose(); this.think = 0.1 + (1 - this.k) * 0.2; }
      const v = (650 + 550 * this.k) * dt, dx = this.goal[0] - this.x, dy = this.goal[1] - this.y, d = Math.hypot(dx, dy);
      if (d > 1) { const m = Math.min(d, v); this.x += dx / d * m; this.y += dy / d * m; } else this.think = 0;
      const l = Math.hypot(this.x, this.y); if (l > R - 4) { this.x *= (R - 4) / l; this.y *= (R - 4) / l; }
      const crowd = S.foes.filter((e) => Math.hypot(e.x, e.y) < R * 0.45).length;
      const go = this.held > 1.2 && d > 20 && (S.energy > 100 || (S.energy > 45 && crowd > 1));
      S.input(go ? 'up' : 'move', S.now + 8, this.x, this.y);
    }
  };
})();
