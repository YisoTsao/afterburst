/* Shared helpers. Every file attaches to the global AB namespace so the game
   runs by double-clicking index.html: no server, no build step. */
(function () {
  'use strict';
  const AB = globalThis.AB = globalThis.AB || {};
  const TAU = Math.PI * 2;

  AB.TAU = TAU;
  AB.clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  AB.lerp = (a, b, t) => a + (b - a) * t;
  AB.wrapAngle = (a) => {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  };
  AB.fmt = (str, params) => str.replace(/\{(\w+)\}/g, (m, k) => (params && params[k] !== undefined ? params[k] : m));

  /* Seeded RNG (mulberry32): the simulation only uses this, so a seed replays. */
  AB.makeRng = (seed) => {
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

  /* 0 red, 1 green, 2 blue, 3 white */
  AB.COLORS = ['#ff3d55', '#2fe58c', '#4a86ff', '#fff6e0'];
  AB.RGB = [[255, 61, 85], [47, 229, 140], [74, 134, 255], [255, 246, 224]];
  AB.rgba = (c, a) => `rgba(${AB.RGB[c][0]},${AB.RGB[c][1]},${AB.RGB[c][2]},${a})`;
})();
