/* Paints a whole festival ground, walls and all, as one picture: 2048 units square, one texel per unit. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2;
  const SPAN = PN.SPAN = 2048;
  /* The yard: hw, hh: half of what can be walked. sw, sh: the size of the whole picture. V3 brings bigger, oblong ones. */
  PN.YARD0 = { hw: PN.HALF, hh: PN.HALF, sw: SPAN, sh: SPAN, pad: 175 };
  PN.LOOKS = [
    { base: ['#2b6f78', '#2f7a80', '#27666f', '#33828a'], seam: '#1b4c57', edge: '#4aa2a4', mark: '#5bb8b0', out: '#10313b', roof: '#d8402f', roof2: '#a92a26', wall: '#f0c98a', glyph: '福', amb: [0.74, 0.76, 0.86], tile: 'slab', lamp: [1, 0.6, 0.3] },
    { base: ['#8f4157', '#9a485c', '#833a50', '#a45064'], seam: '#5d2540', edge: '#c06a78', mark: '#d98a86', out: '#32142c', roof: '#1d8f86', roof2: '#146a68', wall: '#ffd79a', glyph: '春', amb: [0.76, 0.68, 0.82], tile: 'brick', lamp: [1, 0.72, 0.35] },
    { base: ['#3a4f9c', '#4058a8', '#34478e', '#4862b4'], seam: '#25336e', edge: '#6f8ae0', mark: '#86a4f0', out: '#141a44', roof: '#f08a1d', roof2: '#c4611a', wall: '#ffe6b8', glyph: '圓', amb: [0.72, 0.7, 0.88], tile: 'fan', lamp: [1, 0.55, 0.45] },
    { base: ['#2f7d62', '#348a6b', '#2a7058', '#3b9676'], seam: '#1c4f42', edge: '#8fd6a8', mark: '#ffd66a', out: '#0f3329', roof: '#c4161c', roof2: '#94121a', wall: '#ffe6b0', glyph: '財', amb: [0.8, 0.76, 0.76], tile: 'cash', lamp: [1, 0.74, 0.32] }
  ];
  PN.paintGround = function (look, res, F, more) {
    F = F || PN.YARD0;
    const L = PN.LOOKS[look], c = document.createElement('canvas'); c.width = res || F.sw; c.height = Math.round(c.width * F.sh / F.sw);
    const x = c.getContext('2d'), r = PN.makeRng(11 + look), D = PN.draw, EX = F.hw + 26, EY = F.hh + 26, far = (s) => (s % 2 ? EX : EY), wide = (s) => (s % 2 ? EY : EX);   // far, wide: after s quarter turns, how far the edge ahead is and how long
    x.scale(c.width / F.sw, c.width / F.sw); x.fillStyle = L.out; x.fillRect(0, 0, F.sw, F.sh); x.translate(F.sw / 2, F.sh / 2);
    x.save(); x.beginPath(); x.rect(-EX, -EY, EX * 2, EY * 2); x.clip(); x.fillStyle = L.seam; x.fillRect(-EX, -EY, EX * 2, EY * 2);
    /* One paving stone: a lit upper edge, a shaded lower one, grain and now and then a crack.
       The tones sit close together, so the crowd always stands out against the floor. */
    const slab = (a, b, w, h) => {
      const f = r.pick(L.base); D.rr(x, a + 1.5, b + 1.5, w - 3, h - 3, 4, L.seam); D.rr(x, a + 1.5, b + 1, w - 3, h - 4, 4, f); x.globalAlpha = 0.3; D.rr(x, a + 4, b + 2.5, w - 8, 1.8, 1, L.edge); x.globalAlpha = 0.22; D.rr(x, a + 3, b + h - 7, w - 6, 3, 1.5, L.seam);
      x.fillStyle = L.seam; for (let i = 0; i < 3; i++) { x.globalAlpha = 0.16 + r() * 0.14; x.fillRect(a + 5 + r() * (w - 12), b + 5 + r() * (h - 12), 1.5 + r() * 2, 1.5); }
      x.globalAlpha = 0.4; if (r() < 0.07) D.line(x, [[a + w * r(), b + 3], [a + w * (0.3 + r() * 0.4), b + h * 0.5], [a + w * r(), b + h - 4]], 1.3, L.seam); if (r() < 0.05) { x.fillStyle = L.seam; x.beginPath(); x.moveTo(a + w - 2, b + h - 3); x.lineTo(a + w - 15, b + h - 3); x.lineTo(a + w - 2, b + h - 13); x.fill(); } x.globalAlpha = 1;
    };
    if (L.tile === 'slab') for (let j = 0, b = -EY; b < EY; b += 58, j++) for (let a = -EX - (j % 2) * 48; a < EX; a += 96) slab(a, b, 96, 58);
    if (L.tile === 'brick') { // Bricks in a basket weave, as in old courtyards
      for (let j = 0, b = -EY; b < EY; b += 64, j++) for (let i = 0, a = -EX; a < EX; a += 64, i++) for (let q = 0; q < 2; q++) (i + j) % 2 ? slab(a + q * 32, b, 32, 64) : slab(a, b + q * 32, 64, 32);
    }
    if (L.tile === 'fan') for (let j = 0, b = -EY; b < EY + 80; b += 36, j++) for (let a = -EX - (j % 2) * 40; a < EX + 80; a += 80) { const f = r.pick(L.base); D.circ(x, a, b, 41, L.seam); D.circ(x, a, b, 38.5, f); x.strokeStyle = L.edge; x.globalAlpha = 0.2; x.lineWidth = 2; for (const q of [28, 17]) { x.beginPath(); x.arc(a, b, q, 0, TAU); x.stroke(); } x.globalAlpha = 1; }
    // Linked coins, the pattern on every money pouch
    if (L.tile === 'cash') { for (let b = -EY; b < EY + 60; b += 60) for (let a = -EX; a < EX + 60; a += 60) { x.fillStyle = r.pick(L.base); x.fillRect(a, b, 60, 60); } x.strokeStyle = L.seam; x.lineWidth = 4; x.globalAlpha = 0.8; for (let b = -EY; b < EY + 60; b += 60) for (let a = -EX; a < EX + 60; a += 60) { x.beginPath(); x.arc(a, b, 42, 0, TAU); x.stroke(); } x.strokeStyle = L.edge; x.globalAlpha = 0.22; x.lineWidth = 2; for (let b = -EY; b < EY + 60; b += 60) for (let a = -EX; a < EX + 60; a += 60) { x.beginPath(); x.arc(a, b, 39, 0, TAU); x.stroke(); D.rr(x, a + 24, b + 24, 12, 12, 2, L.edge); } x.globalAlpha = 1; }
    // Boards, as on a quay or a stage; each row breaks somewhere else
    if (L.tile === 'plank') for (let j = 0, b = -EY; b < EY; b += 30, j++) for (let a = -EX - r() * 150; a < EX;) { const w = 130 + r() * 120; D.rr(x, a + 1, b + 1, w - 2, 28, 3, r.pick(L.base)); x.globalAlpha = 0.28; D.rr(x, a + 3, b + 2.5, w - 6, 2, 1, L.edge); D.rr(x, a + 3, b + 24, w - 6, 3, 1, L.seam); x.globalAlpha = 0.24; D.curve(x, [a + 12, b + 15, a + w / 2, b + 9 + r() * 10, a + w - 12, b + 15], 1.6, L.seam); x.globalAlpha = 0.5; for (const o of [7, w - 7]) D.circ(x, a + o, b + 14, 1.8, L.seam); x.globalAlpha = 1; a += w; }
    // Soft ground without a pattern of its own: snow, sand, mud, grass. Broad patches, then what lies on it
    if (L.tile === 'soft') {
      x.fillStyle = L.base[0]; x.fillRect(-EX, -EY, EX * 2, EY * 2); for (let i = 0; i < 300; i++) { x.globalAlpha = 0.34; D.ell(x, (r() - 0.5) * 2 * EX, (r() - 0.5) * 2 * EY, 50 + r() * 150, 26 + r() * 60, r.pick(L.base), (r() - 0.5) * 0.6); } x.globalAlpha = 1;
      for (let i = 0; i < 1500; i++) { const a = (r() - 0.5) * 2 * EX, b = (r() - 0.5) * 2 * EY; x.globalAlpha = 0.3 + r() * 0.3; if (L.tuft) { for (const o of [-4, 0, 4]) D.line(x, [[a + o * 0.5, b], [a + o * 1.5, b - 7 - r() * 7]], 2, r() < 0.5 ? L.edge : L.seam); } else if (i % 3) D.ell(x, a, b, 2 + r() * 4, 1.2 + r() * 2, r() < 0.55 ? L.edge : L.seam); else D.curve(x, [a, b, a + 16, b - 5, a + 34, b], 2, L.seam); } x.globalAlpha = 1;
    }
    if (!L.bare) { // Two processional ways of small square setts between kerbs, crossing under the medallion
    for (let s = 0; s < 2; s++) { x.save(); x.rotate(s * Math.PI / 2); const W = 78, E = far(s); x.fillStyle = L.seam; x.fillRect(-W - 9, -E, W * 2 + 18, E * 2); for (let b = -E; b < E; b += 26) for (let i = 0; i < 6; i++) { const a = -W + i * 26; D.rr(x, a + 1, b + 1, 24, 23.5, 3, r.pick(L.base)); x.globalAlpha = 0.22; D.rr(x, a + 3, b + 2, 20, 1.6, 0.8, L.edge); x.globalAlpha = 1; } for (const o of [-1, 1]) for (let b = -E; b < E; b += 52) { D.rr(x, o * (W + 5) - 5, b + 1, 10, 50, 2, L.base[1]); x.globalAlpha = 0.3; D.rr(x, o * (W + 5) - 4, b + 2, 2, 47, 1, L.edge); x.globalAlpha = 1; } x.restore(); }
    // Four carved plaques, plum-blossom shaped like a garden window
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      x.save(); x.translate(a * 390, b * 390); const lobe = (q, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 5; i++) { const g = i / 5 * TAU - 1.57; x.moveTo(Math.cos(g) * q + q * 0.72, Math.sin(g) * q); x.arc(Math.cos(g) * q, Math.sin(g) * q, q * 0.72, 0, TAU); } x.fill(); };
      lobe(66, L.seam); lobe(62, L.base[3]); lobe(56, L.base[2]); x.globalAlpha = 0.3; x.strokeStyle = L.mark; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.save(); x.rotate(i / 5 * TAU); x.beginPath(); x.arc(0, -46, 21, 0, TAU); x.moveTo(8, -46); x.arc(0, -46, 8, 0, TAU); x.moveTo(0, -25); x.lineTo(0, -10); x.stroke(); x.restore(); } x.beginPath(); x.arc(0, 0, 10, 0, TAU); x.stroke(); x.restore();
    }
    }
    // Wear: broad soft patches where many feet have passed or damp has crept in
    for (let i = 0; i < 26; i++) { const a = r.range ? r.range(-EX, EX) : (r() - 0.5) * 2 * EX, b = (r() - 0.5) * 2 * EY, q = 90 + r() * 170, g = x.createRadialGradient(a, b, 0, a, b, q), d = i % 2; g.addColorStop(0, d ? L.seam : L.edge); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = d ? 0.3 : 0.1; x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2); } x.globalAlpha = 1;
    if (!L.bare) { // Lucky clouds drift across the paving
    const cloud = (a, b, s, f) => { x.save(); x.translate(a, b); x.scale(s * f, s); x.strokeStyle = L.mark; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-86, 22); x.lineTo(70, 22); x.moveTo(-52, 22); x.arc(-40, 4, 18, 1.9, 7.2); x.moveTo(-26, -8); x.arc(0, -16, 27, 2.8, 7.4); x.moveTo(30, -4); x.arc(44, 4, 17, 3.9, 8); x.moveTo(8, -14); x.arc(0, -14, 8, 0, 4.6); x.moveTo(-34, 6); x.arc(-40, 6, 6, 0, 4.6); x.stroke(); x.restore(); };
    x.globalAlpha = 0.22; for (const [a, b, s, f] of [[-560, -190, 1.2, 1], [570, -210, 1.1, -1], [-570, 200, 1.1, -1], [560, 180, 1.25, 1], [-210, -560, 0.95, 1], [220, 570, 0.95, -1]]) cloud(a, b, s, f);
    // A paper-cut medallion set into the middle
    D.circ(x, 0, 0, 256, L.seam); D.circ(x, 0, 0, 250, L.base[1]); D.circ(x, 0, 0, 226, L.base[2]); D.circ(x, 0, 0, 204, L.base[0]);
    x.globalAlpha = 0.36; x.strokeStyle = x.fillStyle = L.mark; x.lineWidth = 6;
    for (const q of [236, 214]) { x.beginPath(); x.arc(0, 0, q, 0, TAU); x.stroke(); }
    for (let i = 0; i < 16; i++) { x.save(); x.rotate(i / 16 * TAU); x.beginPath(); x.moveTo(0, -198); x.quadraticCurveTo(34, -166, 0, -120); x.quadraticCurveTo(-34, -166, 0, -198); x.moveTo(0, -180); x.quadraticCurveTo(-13, -160, 0, -142); x.quadraticCurveTo(13, -160, 0, -180); x.fill('evenodd'); x.beginPath(); x.arc(0, -107, 5, 0, TAU); x.fill(); x.restore(); }
    x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 94, 0, TAU); x.stroke(); x.font = '900 128px "GoRound TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.glyph, 0, 6);
    }
    // Key-fret border
    x.lineWidth = 5; for (let s = 0; s < 4; s++) { const K = wide(s) - 44, Q = far(s) - 44; x.save(); x.rotate(s * Math.PI / 2); x.beginPath(); for (let a = -K; a < K - 30; a += 44) { x.moveTo(a, -Q); x.lineTo(a + 34, -Q); x.lineTo(a + 34, -Q + 20); x.lineTo(a + 12, -Q + 20); x.lineTo(a + 12, -Q + 10); x.lineTo(a + 23, -Q + 10); } x.stroke(); x.restore(); }
    // Shade that never moves: the walls lean over the edges, blossom dapples the corners
    x.globalAlpha = 1; for (let s = 0; s < 4; s++) { x.save(); x.rotate(s * Math.PI / 2); const d = s === 0 ? 120 : 70, Q = far(s), g = x.createLinearGradient(0, -Q, 0, -Q + d); g.addColorStop(0, 'rgba(12,4,26,.5)'); g.addColorStop(1, 'rgba(12,4,26,0)'); x.fillStyle = g; x.fillRect(-wide(s), -Q, wide(s) * 2, d); x.restore(); }
    for (const [a, b] of [[-640, -640], [640, -640], [-690, 250], [690, 420]]) for (let i = 0; i < 34; i++) { const g = r() * TAU, d = Math.sqrt(r()) * 130; D.ell(x, a + Math.cos(g) * d + 26, b + Math.sin(g) * d * 0.8 + 40, 10 + r() * 14, 7 + r() * 9, 'rgba(14,4,28,.13)', r() * 3); }
    if (more) more(x, L, slab);
    x.restore();
    // Four low walls with tiled roofs; the far one is taller and shows a painted face
    const roof = (len, depth) => {
      x.fillStyle = 'rgba(8,4,20,.45)'; x.fillRect(-len, 0, len * 2, 26); x.fillStyle = L.wall; x.fillRect(-len, -20, len * 2, 26); x.fillStyle = PN.INK.INK; x.globalAlpha = 0.8; x.fillRect(-len, 2, len * 2, 4); x.globalAlpha = 1;
      for (let q = 0; q < depth; q++) { const y = -24 - (depth - 1 - q) * 0 - q * 19; for (let a = -len; a < len; a += 26) { D.rr(x, a + 1, y - 14, 24, 24, [0, 0, 12, 12], (a / 26 + q) % 2 ? L.roof : L.roof2); } }
      const y = -24 - depth * 19 + 4; D.rr(x, -len, y - 9, len * 2, 12, 6, PN.INK.GOLD); for (let a = -len + 60; a < len; a += 190) { D.circ(x, a, y - 6, 12, PN.INK.GOLD); D.circ(x, a, y - 6, 6, L.roof); }
    };
    for (const [ang, dep] of [[Math.PI / 2, 5], [-Math.PI / 2, 5], [Math.PI, 5], [0, 8]]) { x.save(); x.rotate(ang); const s = Math.abs(ang) === Math.PI / 2 ? 1 : 0; x.translate(0, -far(s)); roof(wide(s) + 130, dep); x.restore(); }
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.save(); x.translate(a * (EX + 60), b * (EY + 60)); x.rotate(Math.PI / 4); D.rr(x, -74, -74, 148, 148, 14, PN.INK.GOLD); D.rr(x, -65, -65, 130, 130, 10, L.roof); x.rotate(-Math.PI / 4); x.fillStyle = PN.INK.CREAM; x.font = '900 84px "GoRound TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('春', 0, 5); x.restore(); }
    return c;
  };
  /* Lanterns stand along the walls and light the yard */
  PN.LAMPS = [];
  for (let i = 0; i < 5; i++) { const a = -600 + i * 300; PN.LAMPS.push([a, -PN.HALF - 14], [a, PN.HALF + 26]); if (i > 0 && i < 4) PN.LAMPS.push([-PN.HALF - 18, a], [PN.HALF + 18, a]); }
})();
