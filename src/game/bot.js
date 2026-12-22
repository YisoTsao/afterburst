/* A simple player. Runs the title-screen demo and the balance tests.
   skill 0..1 sets reaction time, aim error and how well it avoids ring breaks. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  AB.Bot = class {
    constructor(S, skill, seed) { this.S = S; this.k = skill; this.r = AB.makeRng(seed || 7); this.t = 0.6; this.mode = 'wait'; this.x = 0; this.y = -150; this.goal = [0, -150]; }
    move(speed, dt) {
      const dx = this.goal[0] - this.x, dy = this.goal[1] - this.y, d = Math.hypot(dx, dy), m = Math.min(d, speed * dt);
      if (d > 0.01) { this.x += dx / d * m; this.y += dy / d * m; }
      this.S.pointer('move', this.x, this.y);
      return d - m;
    }
    richest() {
      const S = this.S, near = [];
      for (const p of S.photons) if (p.state === 'free' && p.color < 3) near.push(p);
      let best = null, bs = -1;
      for (let i = 0; i < 10 && near.length; i++) {
        const c = this.r.pick(near);
        if (Math.hypot(c.x, c.y) > 330) continue;
        let n = 0;
        for (const q of near) if (Math.hypot(q.x - c.x, q.y - c.y) < S.magnetR * 0.8) n++;
        for (const e of S.foes) if (Math.hypot(e.x - c.x, e.y - c.y) < 90) n -= 14 * this.k;
        if (n > bs) { bs = n; best = c; }
      }
      return best;
    }
    step(dt) {
      const S = this.S;
      this.t -= dt;
      if (this.mode === 'wait') {
        if (this.t > 0) return;
        const core = S.cores.find((c) => !c.dead && c.age > 0.4), rich = this.richest();
        this.goal = core && this.r() < 0.75 ? [core.x, core.y] : rich ? [rich.x, rich.y] : core ? [core.x, core.y] : [0, -160];
        this.mode = 'go';
      } else if (this.mode === 'go') {
        if (this.move(900, dt) < 2) { S.pointer('down', this.x, this.y); this.mode = 'hold'; this.t = this.r.range(0.9, 1.5); this.want = this.k > this.r(); }
      } else if (this.mode === 'hold') {
        const rich = this.r() < 0.05 && this.richest();
        if (rich) this.goal = [rich.x, rich.y];
        this.move(170, dt);
        const threat = this.k > 0.4 && S.foes.some((e) => !e.dead && Math.hypot(e.x - this.x, e.y - this.y) < e.r + 34);
        // Patient players wait for the preview to grow, unless something is close to the reactor
        const close = S.foes.some((e) => !e.dead && !e.enter && Math.hypot(e.x, e.y) < 130), ready = S.aim && S.aim.n >= (this.min || (this.k > 0.5 ? 9 : 1));
        if (threat || S.holdT > 3.4 || (this.t < 0 && (ready || close))) { S.pointer('up', this.x, this.y); this.mode = 'wait'; this.t = this.r.range(0.12, 0.25) + (1 - this.k) * 0.9; }
      }
    }
  };
})();
