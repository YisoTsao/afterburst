/* Shared helpers. Every file attaches to the global PN namespace, so the game
   runs by double-clicking index.html: no server, no build step. */
(function () {
  'use strict';
  const PN = globalThis.PN = globalThis.PN || {};
  PN.TAU = Math.PI * 2;
  PN.HALF = 740;   // half the side of the yard the ground and its lights are painted for
  PN.clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  PN.lerp = (a, b, t) => a + (b - a) * t;
  PN.fmt = (str, p) => str.replace(/\{(\w+)\}/g, (m, k) => (p && p[k] !== undefined ? p[k] : m));

  /* Seeded RNG (mulberry32). The simulation uses only this, so a seed replays. */
  PN.makeRng = (seed) => {
    let s = seed >>> 0;
    const next = () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.range = (a, b) => a + (b - a) * next();
    next.int = (n) => Math.floor(next() * n);
    next.pick = (arr) => arr[Math.floor(next() * arr.length)];
    return next;
  };

  /* Where segments ab and cd cross, or null */
  PN.cross = (ax, ay, bx, by, cx, cy, dx, dy) => {
    const rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy, d = rx * sy - ry * sx;
    if (Math.abs(d) < 1e-9) return null;
    const t = ((cx - ax) * sy - (cy - ay) * sx) / d, u = ((cx - ax) * ry - (cy - ay) * rx) / d;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: ax + rx * t, y: ay + ry * t } : null;
  };
  PN.inside = (poly, x, y) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  };
  PN.area = (poly) => {
    let s = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) s += poly[j].x * poly[i].y - poly[i].x * poly[j].y;
    return Math.abs(s / 2);
  };
})();
