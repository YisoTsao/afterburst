/* All art is drawn in code and baked once to small canvases. Light comes from the upper left. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  const BONE = '#e9dcc3', Q = 3;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h || w); return c; };
  AB.canvas = canvas;

  const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  /* Obsidian: one facet per edge, shaded by which way the facet faces. */
  function facets(g, pts, cx, cy, inner, tint) {
    const n = pts.length, mid = pts.map((p) => [AB.lerp(cx, p[0], inner), AB.lerp(cy, p[1], inner)]);
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n], c = mid[(i + 1) % n], d = mid[i];
      const nx = (a[0] + b[0]) / 2 - cx, ny = (a[1] + b[1]) / 2 - cy, l = Math.hypot(nx, ny) || 1;
      const k = Math.max(0, (-nx * 0.55 - ny * 0.83) / l) ** 1.4, t = tint || [92, 98, 138];
      poly(g, [a, b, c, d]);
      g.fillStyle = `rgb(${16 + t[0] * k | 0},${17 + t[1] * k | 0},${26 + t[2] * k | 0})`;
      g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 0.6; g.stroke();
    }
    poly(g, mid);
    const gr = g.createLinearGradient(cx - 20, cy - 20, cx + 20, cy + 20);
    gr.addColorStop(0, tint ? '#7d8ea5' : '#2b2e45'); gr.addColorStop(1, '#0b0c14');
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(233,220,195,.22)'; g.lineWidth = 0.8; g.stroke();
    poly(g, pts); g.strokeStyle = BONE; g.globalAlpha = 0.85; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke(); g.globalAlpha = 1;
  }
  /* The heart glows in the colour of the light the foe will drop. Shape repeats the colour. */
  function heart(g, x, y, s, color) {
    const c = AB.COLORS[color], gl = g.createRadialGradient(x, y, 0, x, y, s * 2.6);
    gl.addColorStop(0, AB.rgba(color, 0.75)); gl.addColorStop(1, AB.rgba(color, 0));
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, s * 2.6, 0, TAU); g.fill();
    g.fillStyle = c; shape(g, x, y, s, color); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; shape(g, x - s * 0.12, y - s * 0.12, s * 0.42, color); g.fill();
  }
  /* red = triangle, green = leaf, blue = round, white = diamond: readable without colour vision */
  function shape(g, x, y, s, color) {
    g.beginPath();
    if (color === 0) { g.moveTo(x + s * 1.15, y); g.lineTo(x - s * 0.75, y + s); g.lineTo(x - s * 0.75, y - s); }
    else if (color === 1) { g.moveTo(x + s * 1.3, y); g.quadraticCurveTo(x, y + s * 1.25, x - s * 1.3, y); g.quadraticCurveTo(x, y - s * 1.25, x + s * 1.3, y); }
    else if (color === 2) g.arc(x, y, s * 0.9, 0, TAU);
    else { g.moveTo(x + s * 1.2, y); g.lineTo(x, y + s); g.lineTo(x - s * 1.2, y); g.lineTo(x, y - s); }
    g.closePath();
  }
  AB.glyph = shape;

  const ring = (n, r, off, sx) => Array.from({ length: n }, (_, i) => { const a = (i + (off || 0)) / n * TAU; return [Math.cos(a) * r * (sx || 1), Math.sin(a) * r]; });
  const DRAW = {
    husk(g, r, c) {
      const pts = [[1.05, -0.2], [0.72, 0], [1.05, 0.2], [0.62, 0.74], [-0.2, 0.98], [-0.9, 0.55], [-1.05, 0], [-0.9, -0.55], [-0.2, -0.98], [0.62, -0.74]].map((p) => [p[0] * r, p[1] * r]);
      facets(g, pts, -r * 0.06, 0, 0.52); heart(g, -r * 0.05, 0, r * 0.24, c);
    },
    dart(g, r, c) {
      const pts = [[1.6, 0], [-0.35, 0.62], [-1.15, 1.02], [-0.7, 0.2], [-0.95, 0], [-0.7, -0.2], [-1.15, -1.02], [-0.35, -0.62]].map((p) => [p[0] * r, p[1] * r]);
      facets(g, pts, 0, 0, 0.36); heart(g, -r * 0.05, 0, r * 0.22, c);
    },
    needle(g, r, c) {
      const pts = [[2.3, 0], [0.1, 0.42], [-1.5, 0.16], [-1.1, 0], [-1.5, -0.16], [0.1, -0.42]].map((p) => [p[0] * r, p[1] * r]);
      facets(g, pts, 0, 0, 0.3); heart(g, 0, 0, r * 0.2, c);
    },
    bulwark(g, r, c) {
      facets(g, ring(8, r * 1.02, 0.5), 0, 0, 0.72);
      facets(g, ring(8, r * 0.66, 0.5), 0, 0, 0.6);
      heart(g, 0, 0, r * 0.2, c);
      g.strokeStyle = '#07080d'; g.lineWidth = r * 0.09;
      for (const y of [-0.16, 0.16]) { g.beginPath(); g.moveTo(-r * 0.4, r * y); g.lineTo(r * 0.4, r * y); g.stroke(); }
      g.fillStyle = BONE;
      for (const p of ring(8, r * 0.84, 0)) { g.beginPath(); g.arc(p[0], p[1], r * 0.045, 0, TAU); g.fill(); }
    },
    mirror(g, r, c) {
      DRAW.husk(g, r * 0.9, c);
      const out = [], inn = [];
      for (let i = -6; i <= 6; i++) { const a = i / 6 * 1.12; out.push([Math.cos(a) * r * 1.34, Math.sin(a) * r * 1.34]); inn.unshift([Math.cos(a) * r * 1.04 - r * 0.02, Math.sin(a) * r * 1.04]); }
      const gr = g.createLinearGradient(r * 0.4, -r, r * 1.2, r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#a9c9dc'); gr.addColorStop(0.52, '#f4fbff'); gr.addColorStop(1, '#5d7890');
      poly(g, out.concat(inn)); g.fillStyle = gr; g.fill(); g.strokeStyle = '#0a0d14'; g.lineWidth = 1.4; g.stroke();
    },
    mothBody(g, r, c) {
      facets(g, [[1, 0], [0.5, 0.26], [-0.9, 0.2], [-1.15, 0], [-0.9, -0.2], [0.5, -0.26]].map((p) => [p[0] * r, p[1] * r]), 0, 0, 0.4);
      g.strokeStyle = BONE; g.lineWidth = 1.2;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(r * 0.9, 0); g.quadraticCurveTo(r * 1.5, s * r * 0.2, r * 1.6, s * r * 0.6); g.stroke(); }
      heart(g, r * 0.1, 0, r * 0.18, c);
    },
    mothWing(g, r, c) {   // one side; mirrored and flapped at draw time
      const pts = [[0.35, 0.1], [1.05, 1.15], [0.6, 1.55], [-0.05, 1.3], [-0.55, 1.45], [-1.05, 0.95], [-0.6, 0.15]].map((p) => [p[0] * r, p[1] * r]);
      facets(g, pts, -r * 0.05, r * 0.8, 0.45);
      g.strokeStyle = AB.rgba(c, 0.9); g.lineWidth = 1.6; g.beginPath(); g.arc(r * 0.12, r * 0.92, r * 0.24, 0, TAU); g.stroke();
      g.fillStyle = AB.rgba(c, 0.55); g.beginPath(); g.arc(r * 0.12, r * 0.92, r * 0.11, 0, TAU); g.fill();
    },
    prism(g, r, c) {
      facets(g, ring(6, r, 0.5), 0, 0, 0.7, [110, 150, 190]);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.save(); g.rotate(a); g.fillStyle = AB.rgba(i % 3, 0.5); poly(g, [[r * 0.2, 0], [r * 0.58, r * 0.16], [r * 0.58, -r * 0.16]]); g.fill(); g.restore(); }
      heart(g, 0, 0, r * 0.2, c);
    },
    eclipse(g, r) {
      for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * TAU); facets(g, [[r * 1.16, 0], [r * 0.86, r * 0.17], [r * 0.7, 0], [r * 0.86, -r * 0.17]], r * 0.88, 0, 0.4); g.restore(); }
      facets(g, ring(12, r * 0.74, 0.5), 0, 0, 0.74);
      const gr = g.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 0.62);
      gr.addColorStop(0, '#000'); gr.addColorStop(0.72, '#05030a'); gr.addColorStop(0.8, '#ff6fb1'); gr.addColorStop(1, 'rgba(255,111,177,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.fill();
    }
  };
  DRAW.queenBody = DRAW.mothBody; DRAW.queenWing = DRAW.mothWing;

  const cache = {};
  AB.foeSprite = function (kind, r, color, white) {
    const key = kind + '|' + r + '|' + color + '|' + (white ? 1 : 0);
    if (cache[key]) return cache[key];
    const half = r * 2.6, c = canvas(half * 2 * Q), g = c.getContext('2d');
    g.scale(Q, Q); g.translate(half, half);
    DRAW[kind](g, r, color);
    if (white) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,246,224,.82)'; g.fillRect(-half, -half, half * 2, half * 2); }
    c.half = half;
    return (cache[key] = c);
  };
  /* Draws a foe at the current transform (used by the arena and the codex). */
  AB.drawFoe = function (g, type, r, color, flash, t, folded) {
    const put = (kind) => { const s = AB.foeSprite(kind, r, color, flash > 0.6); g.drawImage(s, -s.half, -s.half, s.half * 2, s.half * 2); };
    if (type === 'moth' || type === 'queen') {
      const k = folded ? 1.12 + Math.sin(t * 3) * 0.05 : type === 'queen' ? 0.8 + Math.sin(t * 8) * 0.24 : 0.68 + Math.sin(t * 17) * 0.32;
      for (const s of [1, -1]) { g.save(); g.scale(1, s * k); put(type + 'Wing'); g.restore(); }
      put(type + 'Body');
    } else put(type);
  };

  /* Photon sprites: saturated body, small hot centre. Colour must survive at 6 px, because colour is the weapon. */
  AB.photonSprites = [0, 1, 2, 3].map((c) => {
    const k = canvas(64), g = k.getContext('2d');
    g.translate(32, 32);
    const gl = g.createRadialGradient(0, 0, 2, 0, 0, 31);
    gl.addColorStop(0, AB.rgba(c, 0.8)); gl.addColorStop(0.35, AB.rgba(c, 0.26)); gl.addColorStop(1, AB.rgba(c, 0));
    g.fillStyle = gl; g.fillRect(-32, -32, 64, 64);
    g.fillStyle = AB.COLORS[c]; shape(g, 0, 0, 12, c); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; shape(g, 0, 0, 4.6, c); g.fill();
    return k;
  });
  AB.glowSprites = [0, 1, 2, 3, 4].map((c) => {
    const rgb = c === 4 ? '255,180,84' : AB.RGB[c].join(','), k = canvas(128), g = k.getContext('2d');
    const gl = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gl.addColorStop(0, `rgba(${rgb},1)`); gl.addColorStop(0.3, `rgba(${rgb},.42)`); gl.addColorStop(0.65, `rgba(${rgb},.1)`); gl.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gl; g.fillRect(0, 0, 128, 128);
    return k;
  });
})();
