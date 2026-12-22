/* The rose window: the arena floor, the objective and the progress bar in one.
   Rings are bounded by edge curves r = edge(i, angle); each ring is cut into sectors. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  AB.R_HUB = 66;
  AB.R_WINDOW = 322;

  const tri = (x) => { const f = x - Math.floor(x); return 1 - Math.abs(f * 2 - 1); }; // 0 at sector edges, 1 mid-sector

  const DESIGNS = {
    petal: { rings: [6, 12, 12], edges: [66, 150, 236, 304], amp: [0, 18, 0, 18], curve: (x) => Math.sin(Math.PI * (x - Math.floor(x))), skew: 0,
      target: (r, i) => (r === 0 ? 0 : r === 1 ? (i % 2 ? 2 : 1) : [0, 2, 1][i % 3]) },
    facet: { rings: [8, 8, 16], edges: [66, 138, 224, 304], amp: [0, 30, 26, 18], curve: tri, skew: 0,
      target: (r, i) => (r === 0 ? (i % 2 ? 2 : 1) : r === 1 ? [2, 0][i % 2] : [1, 2, 2, 0][i % 4]) },
    swirl: { rings: [6, 10, 15], edges: [66, 146, 232, 322], amp: [0, 0, 0, 0], curve: () => 0, skew: 0.9,
      target: (r, i) => (r === 0 ? [0, 2][i % 2] : r === 1 ? [2, 0, 1, 2, 0][i % 5] : [0, 1, 2][i % 3]) }
  };

  AB.Rosette = class {
    constructor(design, charge) {
      this.design = design;
      this.d = DESIGNS[design];
      this.charge = charge || 1;
      this.panes = [];
      this.start = [];
      this.d.rings.forEach((n, ring) => {
        this.start.push(this.panes.length);
        for (let i = 0; i < n; i++) {
          const mid = this.fromLocal(ring, i + 0.5, 0.5);
          this.panes.push({ id: this.panes.length, ring, idx: i, target: this.d.target(ring, i), lit: 0, color: -1, on: false,
            locked: false, glow: 0, cx: mid[0], cy: mid[1], poly: this.outline(ring, i) });
        }
      });
      this.total = this.panes.length;
      this.onCount = 0;
    }
    edge(i, a) {
      const n = this.d.rings[Math.min(i, this.d.rings.length - 1)];
      const ref = i === 0 ? n : this.d.rings[i - 1];
      return this.d.edges[i] + this.d.amp[i] * this.d.curve((a + Math.PI / 2) / TAU * ref);
    }
    /* sector coordinate s (in panes) and depth k (0..1) -> x, y */
    fromLocal(ring, s, k) {
      const a = s / this.d.rings[ring] * TAU - Math.PI / 2;
      const r = AB.lerp(this.edge(ring, a), this.edge(ring + 1, a), k);
      const b = a + this.d.skew * (r - AB.R_HUB) / (AB.R_WINDOW - AB.R_HUB);
      return [Math.cos(b) * r, Math.sin(b) * r];
    }
    outline(ring, i) {
      const pts = [], N = 8;
      for (let k = 0; k <= N; k++) pts.push(this.fromLocal(ring, i + k / N, 0));
      for (let k = 1; k < 5; k++) pts.push(this.fromLocal(ring, i + 1, k / 5));
      for (let k = N; k >= 0; k--) pts.push(this.fromLocal(ring, i + k / N, 1));
      for (let k = 4; k > 0; k--) pts.push(this.fromLocal(ring, i, k / 5));
      return pts;
    }
    paneAt(x, y) {
      const r = Math.hypot(x, y);
      if (r < AB.R_HUB || r > AB.R_WINDOW + 2) return null;
      let a = Math.atan2(y, x) - this.d.skew * (r - AB.R_HUB) / (AB.R_WINDOW - AB.R_HUB);
      for (let ring = 0; ring < this.d.rings.length; ring++) {
        if (r < this.edge(ring + 1, a)) {
          const n = this.d.rings[ring];
          let s = Math.floor(((a + Math.PI / 2) / TAU % 1 + 1) % 1 * n);
          return this.panes[this.start[ring] + Math.min(n - 1, s)];
        }
      }
      return null;
    }
    /* Returns 'lit', 'locked' or null. White light always counts as the matching colour. */
    light(pane, color, amount) {
      const c = color === 3 ? pane.target : color;
      const match = c === pane.target;
      if (pane.on) {
        if (pane.locked || !match) return null;
        pane.lit += amount * 0.6 / this.charge;      // a lit pane can still be tuned to its own colour
        if (pane.lit < 2) return null;
        pane.locked = true; pane.color = c; pane.glow = 1;
        return 'locked';
      }
      pane.lit += amount * (match ? 1.35 : 1) / this.charge;
      pane.color = c;
      if (pane.lit < 1) return null;
      pane.on = true; pane.lit = 1; pane.locked = match; pane.glow = 1;
      this.onCount++;
      return match ? 'locked' : 'lit';
    }
    darken(pane) {
      if (!pane.on || pane.locked) return false;
      pane.on = false; pane.lit = 0; pane.color = -1; this.onCount--;
      return true;
    }
    get done() { return this.onCount >= this.total; }
    get lockedCount() { let n = 0; for (const p of this.panes) if (p.locked) n++; return n; }
  };
})();
