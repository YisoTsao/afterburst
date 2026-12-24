/* The firecracker string: laid behind the runner, then burned from the runner's feet back to the tail. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  const GAP = 13, MIN_LOOP = 3200, NEAR = 20;

  PN.String = class {
    constructor(max) { this.max = max; this.pts = []; this.loops = []; }
    get len() { return this.pts.length * GAP; }
    get full() { return this.pts.length >= this.max; }

    /* Adds crackers up to (x, y). Returns loops that just closed. */
    lay(x, y, wetAt) {
      const P = this.pts, made = [];
      for (;;) {
        const l = P[P.length - 1];
        if (!l) { P.push({ x, y, wet: wetAt(x, y) }); break; }
        const dx = x - l.x, dy = y - l.y, d = Math.hypot(dx, dy);
        if (d < GAP) break;
        const n = { x: l.x + dx / d * GAP, y: l.y + dy / d * GAP };
        n.wet = wetAt(n.x, n.y);
        const k = P.length;
        for (let j = 0; j < k - 8; j++) {
          let c = PN.cross(l.x, l.y, n.x, n.y, P[j].x, P[j].y, P[j + 1].x, P[j + 1].y);
          // Nearly touching counts too, once per meeting: a finger is not a compass
          if (!c && k - j > 18 && Math.hypot(P[j + 1].x - n.x, P[j + 1].y - n.y) < NEAR) c = { x: (P[j + 1].x + n.x) / 2, y: (P[j + 1].y + n.y) / 2 };
          if (!c || this.loops.some((o) => k - o.b < 14 && Math.abs(o.a - j) < 28)) continue;
          const poly = [c, ...P.slice(j + 1)];
          if (PN.area(poly) < MIN_LOOP) continue;
          const loop = { a: j + 1, b: k, poly, n: 0, age: 0 };
          this.loops.push(loop); made.push(loop);
        }
        if (this.loops.length > 8) this.loops.splice(0, this.loops.length - 8);
        P.push(n);
        while (P.length > this.max) this.trim();
      }
      return made;
    }
    trim() {
      this.pts.shift();
      for (const l of this.loops) { l.a--; l.b--; }
      this.loops = this.loops.filter((l) => l.a >= 0);
    }
  };
  PN.String.GAP = GAP;
  /* Crackers grow toward the tail: k counts from the runner's feet. */
  PN.String.radius = (k) => 27 + 25 * Math.min(1, k / 56);
})();
