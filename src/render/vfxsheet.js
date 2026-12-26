/* The effects' own sprite sheet: cut-paper shapes painted white, so each spell can colour and layer them.
   Clouds and flames are short flip-books; stars, rings and marks come in several cuts, so two blasts seldom match. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, W = 2048, H = 1024;
  PN.PUFF_FRAMES = 8; PN.LICK_FRAMES = 6;

  PN.buildVfx = function () {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), X = {}, r = PN.makeRng(77); let px = 2, py = 2, row = 0;
    /* fn paints around (0, 0) in a w by h box */
    const cut = (name, w, h, fn) => {
      if (px + w + 4 > W) { px = 2; py += row + 4; row = 0; } if (py + h > H) throw new Error('effects sheet full at ' + name);
      c.save(); c.beginPath(); c.rect(px, py, w, h); c.clip(); c.translate(px + w / 2, py + h / 2); c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineCap = 'round'; fn(w / 2, h / 2); c.restore();
      X[name] = PN.spot(px / W, py / H, (px + w) / W, (py + h) / H, 1, 1, 0.5, 0.5); px += w + 4; row = Math.max(row, h);
    };
    const disc = (x, y, q) => { c.beginPath(); c.arc(x, y, Math.max(0, q), 0, TAU); c.fill(); };
    const shape = (pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
    const hole = (fn) => { c.globalCompositeOperation = 'destination-out'; fn(); c.globalCompositeOperation = 'source-over'; };

    // A cloud that swells, then is eaten away from inside until only crumbs are left
    for (const v of ['a', 'b']) {
      const n = v === 'a' ? 7 : 6, lobes = Array.from({ length: n }, (_, i) => [i / n * TAU + r.range(-0.2, 0.2), r.range(0.8, 1.12), r.range(0.36, 0.5)]), gaps = Array.from({ length: 6 }, (_, i) => [i / 6 * TAU + r.range(-0.5, 0.5), r.range(0.05, 0.6), r.range(0.7, 1.1)]);
      for (let f = 0; f < PN.PUFF_FRAMES; f++) cut('puff' + v + f, 116, 116, (R) => {
        const u = f / (PN.PUFF_FRAMES - 1), g = R * (0.6 + 0.4 * Math.min(1, u * 2.2)), eat = Math.max(0, u - 0.32) / 0.68;
        disc(0, 0, g * 0.62 * (1 - eat * 0.3)); for (const [a, d, s] of lobes) disc(Math.cos(a) * g * 0.56 * d, Math.sin(a) * g * 0.56 * d, g * s * (1 - eat * 0.42));
        if (eat > 0) hole(() => { for (const [a, d, s] of gaps) disc(Math.cos(a) * g * d, Math.sin(a) * g * d, g * 0.5 * s * eat); });
      });
    }
    // One tongue of flame, flickering, with its tip coming loose at the end
    for (let f = 0; f < PN.LICK_FRAMES; f++) cut('lick' + f, 84, 116, (a, b) => {
      const s = Math.sin(f * 2.1) * a * 0.32, w = a * [0.66, 0.8, 0.76, 0.66, 0.5, 0.3][f], top = -b * [0.62, 0.86, 0.96, 0.9, 0.7, 0.42][f], base = b * 0.92;
      c.beginPath(); c.moveTo(s, top); c.bezierCurveTo(w * 0.5 + s, top * 0.4, w * 1.25, base * 0.2, w * 0.72, base * 0.74); c.quadraticCurveTo(0, base * 1.12, -w * 0.72, base * 0.74); c.bezierCurveTo(-w * 1.2, base * 0.1, -w * 0.2 + s * 1.4, top * 0.25, s, top); c.fill();
      if (f > 2) disc(s * 1.4 + a * 0.25, top * 0.92, a * 0.13); if (f > 3) hole(() => disc(-w * 0.2, base * 0.35, w * 0.5));
    });

    const star = (n, inner, wild, skew) => (R) => { const pts = []; let a = 0; const step = TAU / n; for (let i = 0; i < n; i++) { const L = R * (1 - wild * r()), da = step * r.range(-0.22, 0.22); pts.push([Math.cos(a + da) * L * 0.98, Math.sin(a + da) * L * 0.98], [Math.cos(a + step * (0.5 + skew)) * R * inner * r.range(0.85, 1.15), Math.sin(a + step * (0.5 + skew)) * R * inner * r.range(0.85, 1.15)]); a += step; } shape(pts); };
    cut('spike0', 200, 200, star(11, 0.4, 0.42, 0)); cut('spike1', 200, 200, star(9, 0.34, 0.5, 0)); cut('spike2', 200, 200, star(14, 0.46, 0.38, 0)); cut('spike3', 200, 200, star(8, 0.3, 0.3, 0.12));
    // Lightning: few, long, crooked arms
    for (let v = 0; v < 2; v++) cut('bolt' + v, 200, 200, (R) => { const n = 6 + v; for (let i = 0; i < n; i++) { const a = i / n * TAU + r.range(-0.25, 0.25), L = R * r.range(0.6, 0.97), k = r() < 0.5 ? 1 : -1, at = (d, o) => [Math.cos(a) * d - Math.sin(a) * o, Math.sin(a) * d + Math.cos(a) * o]; shape([at(0, R * 0.14), at(L * 0.42, R * 0.13 * k + R * 0.05), at(L * 0.4, R * 0.02 * k), at(L, 0), at(L * 0.52, -R * 0.09 * k), at(L * 0.5, R * 0.01 * k), at(0, -R * 0.14)]); } disc(0, 0, R * 0.26); });
    // Plum petals, for show fireworks
    for (let v = 0; v < 2; v++) cut('petal' + v, 200, 200, (R) => { const n = v ? 8 : 5; for (let i = 0; i < n; i++) { const a = i / n * TAU - 1.57; c.save(); c.rotate(a); c.beginPath(); c.moveTo(R * 0.12, 0); c.bezierCurveTo(R * 0.35, -R * (v ? 0.3 : 0.55), R * 0.95, -R * (v ? 0.22 : 0.45), R * 0.9, -R * 0.05); c.lineTo(R * 0.8, 0); c.lineTo(R * 0.9, R * 0.05); c.bezierCurveTo(R * 0.95, R * (v ? 0.22 : 0.45), R * 0.35, R * (v ? 0.3 : 0.55), R * 0.12, 0); c.fill(); c.restore(); } disc(0, 0, R * 0.2); });
    // A sweeping cut, for the dash
    cut('sweep', 200, 200, (R) => { c.beginPath(); c.arc(0, 0, R * 0.95, -1.15, 1.15); c.quadraticCurveTo(R * 0.62, 0, Math.cos(1.15) * R * 0.95, -Math.sin(1.15) * R * 0.95); c.fill(); for (const [a, s] of [[-0.75, 0.5], [0.1, 0.72], [0.8, 0.45]]) shape([[Math.cos(a - 0.09) * R * 0.5, Math.sin(a - 0.09) * R * 0.5], [Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98], [Math.cos(a + 0.09) * R * 0.5, Math.sin(a + 0.09) * R * 0.5], [Math.cos(a) * R * (0.5 - s * 0.4), Math.sin(a) * R * (0.5 - s * 0.4)]]); });

    // Shock rings. brush: ink dragged round. cloud: scalloped. jag: torn. petal: beads and leaves. coin: linked squares
    cut('brush0', 256, 256, (R) => { for (let i = 0; i < 150; i++) { const a = i / 150 * TAU, w = R * (0.045 + 0.05 * Math.pow(0.5 + 0.5 * Math.sin(a * 2 + 1), 2) + 0.02 * r()); disc(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, w); } hole(() => { for (let i = 0; i < 9; i++) { const a = r() * TAU; c.lineWidth = R * 0.02; c.beginPath(); c.arc(0, 0, R * r.range(0.82, 0.93), a, a + r.range(0.3, 0.9)); c.stroke(); } }); });
    cut('brush1', 256, 256, (R) => { for (let k = 0; k < 3; k++) { const a0 = k / 3 * TAU + r() * 0.5; for (let i = 0; i < 46; i++) { const u = i / 45, a = a0 + u * 1.85; disc(Math.cos(a) * R * (0.86 + 0.06 * u), Math.sin(a) * R * (0.86 + 0.06 * u), R * 0.075 * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04))); } } });
    cut('cloud', 256, 256, (R) => { const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU; disc(Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84, R * 0.145); } hole(() => { disc(0, 0, R * 0.8); c.lineWidth = R * 0.022; for (let i = 0; i < n; i++) { const a = i / n * TAU; c.beginPath(); c.arc(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86, R * 0.06, a - 1.2, a + 2.6); c.stroke(); } }); });
    cut('jag', 256, 256, (R) => { const p = [], q = [], n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU, o = i % 2 ? 0.97 : r.range(0.78, 0.88); p.push([Math.cos(a) * R * o, Math.sin(a) * R * o]); q.push([Math.cos(a + 0.1) * R * (o - r.range(0.05, 0.13)), Math.sin(a + 0.1) * R * (o - r.range(0.05, 0.13))]); } shape(p); hole(() => shape(q)); });
    cut('petals', 256, 256, (R) => { const n = 20; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); c.beginPath(); if (i % 2) c.arc(R * 0.86, 0, R * 0.035, 0, TAU); else c.ellipse(R * 0.86, 0, R * 0.11, R * 0.05, 0, 0, TAU); c.fill(); c.restore(); } });
    // Danger under a leap: teeth pointing in, unlike anything of hers
    cut('teeth', 256, 256, (R) => { const n = 16; c.lineWidth = R * 0.05; c.beginPath(); c.arc(0, 0, R * 0.95, 0, TAU); c.stroke(); for (let i = 0; i < n; i++) { const a = i / n * TAU, w = 0.12; shape([[Math.cos(a - w) * R * 0.95, Math.sin(a - w) * R * 0.95], [Math.cos(a + w) * R * 0.95, Math.sin(a + w) * R * 0.95], [Math.cos(a) * R * 0.72, Math.sin(a) * R * 0.72]]); } });
    cut('bang', 72, 96, (a, b) => { shape([[-a * 0.42, -b * 0.92], [a * 0.42, -b * 0.92], [a * 0.2, b * 0.3], [-a * 0.2, b * 0.3]]); disc(0, b * 0.68, a * 0.27); });

    // Marks on the ground
    const soot = (R, n, spread) => { for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.pow(r(), 0.7) * R * spread; c.globalAlpha = 0.3; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.72, R * r.range(0.12, 0.3), R * r.range(0.08, 0.2), r() * 3, 0, TAU); c.fill(); } c.globalAlpha = 1; };
    for (let v = 0; v < 2; v++) cut('burn' + v, 168, 128, (R, h) => { soot(R, 26, 0.55); c.globalAlpha = 0.55; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + r() * 0.3, L = r.range(0.62, 0.97), w = 0.07; shape([[Math.cos(a - w) * R * 0.35, Math.sin(a - w) * h * 0.35], [Math.cos(a) * R * L, Math.sin(a) * h * L], [Math.cos(a + w) * R * 0.35, Math.sin(a + w) * h * 0.35]]); } c.globalAlpha = 1; });
    cut('soot', 128, 100, (R) => soot(R, 18, 0.6));
    const crack = (R, h, n, w) => { c.lineWidth = w; for (let i = 0; i < n; i++) { let a = i / n * TAU + r.range(-0.2, 0.2), x = 0, y = 0; for (let k = 0; k < 4; k++) { const L = R * r.range(0.17, 0.27), nx = x + Math.cos(a) * L, ny = y + Math.sin(a) * L * h / R; c.lineWidth = w * (1 - k * 0.22); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); if (k === 1 && r() < 0.7) { const b = a + (r() < 0.5 ? 0.8 : -0.8); c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx + Math.cos(b) * L * 0.8, ny + Math.sin(b) * L * 0.8 * h / R); c.stroke(); } x = nx; y = ny; a += r.range(-0.6, 0.6); } } };
    cut('crack', 200, 156, (R, h) => { crack(R, h, 9, 6); c.globalAlpha = 0.5; soot(R, 8, 0.3); });
    cut('volt', 160, 124, (R, h) => { crack(R, h, 7, 3.4); soot(R, 7, 0.2); });

    // Torn scraps of red paper
    for (let v = 0; v < 3; v++) cut('scrap' + v, 28, 28, (R) => shape([[-R * 0.9, -R * r.range(0.3, 0.7)], [R * r.range(0, 0.4), -R * 0.8], [R * 0.9, -R * r.range(0, 0.4)], [R * r.range(0.4, 0.9), R * 0.7], [-R * r.range(0.1, 0.5), R * r.range(0.4, 0.9)]]));
    cut('dot', 12, 12, (R) => c.fillRect(-R, -R, R * 2, R * 2)); { const m = 4 / W, s = X.dot; X.dot = PN.spot(s.u0 + m, s.v0 + m, s.u1 - m, s.v1 - m, 1, 1, 0.5, 0.5); }
    return { canvas: cv, X };
  };
})();
