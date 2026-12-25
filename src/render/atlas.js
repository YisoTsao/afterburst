/* Paints every sprite once, as paper cut-outs with a cream edge, into one texture. Sizes are world units. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, SIZE = 2048;
  const CREAM = '#fff3d9', INK = '#2a1420', RED = '#e2322d', DEEP = '#a81c25', GOLD = '#ffc23d', AMBER = '#f08a1d';
  PN.INK = { CREAM, INK, RED, DEEP, GOLD, AMBER };
  /* Firework colours by monster: little, fat, thief, bull, water, boss */
  PN.HUES = [[1, 0.42, 0.78], [1, 0.62, 0.2], [0.55, 1, 0.35], [0.45, 0.75, 1], [0.3, 1, 0.95], [1, 0.8, 0.3]];

  const el = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const circ = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const ell = (c, x, y, a, b, f, rot) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, rot || 0, 0, TAU); c.fill(); };
  const poly = (c, pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
  const line = (c, pts, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
  const curve = (c, a, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[2], a[3], a[4], a[5]); c.stroke(); };
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  PN.draw = { circ, ell, poly, line, curve, rr };

  /* A lion-dance face: curls of mane, brow, big eyes, one horn */
  function nian(c, o) {
    const r = o.r, y = -r - 3;
    for (const s of [-1, 1]) { ell(c, s * r * 0.5, -3, r * 0.34, 5, o.mane2); circ(c, s * r * 0.5, -2, 2, o.gold || GOLD); }
    const n = o.curls || 11;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; circ(c, Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.82, r * 0.33, i % 2 ? o.mane : o.mane2); }
    circ(c, 0, y, r * 0.95, o.mane);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; c.strokeStyle = o.line || 'rgba(255,243,217,.55)'; c.lineWidth = 1.3; c.beginPath(); c.arc(Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.82, r * 0.15, a, a + 4.3); c.stroke(); }
    ell(c, 0, y + r * 0.12, r * 0.74, r * 0.66, o.face);
    if (o.horn === 'one') { poly(c, [[-r * 0.2, y - r * 0.62], [r * 0.2, y - r * 0.62], [r * 0.08, y - r * 1.42]], GOLD); line(c, [[-r * 0.12, y - r * 0.85], [r * 0.13, y - r * 0.92]], 1.6, AMBER); }
    if (o.horn === 'two') for (const s of [-1, 1]) { c.fillStyle = o.tusk || CREAM; c.beginPath(); c.moveTo(s * r * 0.4, y - r * 0.7); c.quadraticCurveTo(s * r * 1.3, y - r * 0.8, s * r * 1.35, y - r * 1.6); c.quadraticCurveTo(s * r * 0.9, y - r * 1.25, s * r * 0.15, y - r * 0.95); c.fill(); line(c, [[s * r * 0.85, y - r * 0.75], [s * r * 0.75, y - r * 1.02]], 1.8, AMBER); }
    if (o.horn === 'drop') { c.fillStyle = '#eafcff'; c.beginPath(); c.moveTo(0, y - r * 1.65); c.quadraticCurveTo(r * 0.42, y - r * 0.95, 0, y - r * 0.72); c.quadraticCurveTo(-r * 0.42, y - r * 0.95, 0, y - r * 1.65); c.fill(); }
    if (o.horn === 'tuft') for (const a of [-0.5, 0, 0.5]) ell(c, Math.sin(a) * r * 0.6, y - r * 0.95, r * 0.13, r * 0.42, o.mane2, a);
    const ey = y - r * 0.02, er = r * (o.scared ? 0.31 : 0.27);
    for (const s of [-1, 1]) {
      circ(c, s * r * 0.34, ey, er, '#fff'); circ(c, s * r * 0.34 + (o.scared ? 0 : r * 0.06), ey + (o.scared ? 0 : r * 0.04), er * (o.scared ? 0.32 : 0.56), INK);
      if (!o.scared) circ(c, s * r * 0.34 + r * 0.11, ey - r * 0.04, er * 0.2, '#fff');
      curve(c, o.scared ? [s * r * 0.16, ey - r * 0.55, s * r * 0.4, ey - r * 0.62, s * r * 0.62, ey - r * 0.36] : [s * r * 0.08, ey - r * 0.2, s * r * 0.36, ey - r * 0.5, s * r * 0.72, ey - r * 0.52], r * 0.17, o.brow || INK);
    }
    ell(c, 0, y + r * 0.27, r * 0.15, r * 0.1, o.nose || RED);
    if (o.scared) { ell(c, 0, y + r * 0.53, r * 0.17, r * 0.15, INK); return; }
    c.fillStyle = INK; c.beginPath(); c.moveTo(-r * 0.42, y + r * 0.38); c.quadraticCurveTo(0, y + r * (o.big ? 1.12 : 0.88), r * 0.42, y + r * 0.38); c.quadraticCurveTo(0, y + r * 0.5, -r * 0.42, y + r * 0.38); c.fill();
    for (const s of [-1, 1]) poly(c, [[s * r * 0.33, y + r * 0.4], [s * r * 0.15, y + r * 0.44], [s * r * 0.23, y + r * 0.64]], '#fff');
    if (o.big) ell(c, 0, y + r * 0.66, r * 0.17, r * 0.1, '#ff6f7d');
  }
  /* The girl: twin buns with ribbons, a fur-trimmed red cape, and a sparkler for a wand */
  function kid(c, step) {
    const f = step * 5, H = '#2b1a33';
    line(c, [[-4.5, -10], [-5.5 - f, -2]], 5.5, '#ffe1c2'); line(c, [[4.5, -10], [5.5 + f, -2]], 5.5, '#ffe1c2'); ell(c, -5 - f, -1.5, 5, 3.2, DEEP); ell(c, 6.5 + f, -1.5, 5, 3.2, DEEP);
    line(c, [[14, -20 - f * 0.5], [24, -40 - f * 0.5]], 2.6, AMBER); circ(c, 24.5, -42 - f * 0.5, 4, '#fff6c8'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(c, [[24.5 + Math.cos(a) * 5, -42 - f * 0.5 + Math.sin(a) * 5], [24.5 + Math.cos(a) * 8, -42 - f * 0.5 + Math.sin(a) * 8]], 1.8, GOLD); }
    c.fillStyle = RED; c.beginPath(); c.moveTo(-7, -29); c.lineTo(7, -29); c.quadraticCurveTo(13, -18, 16, -9); c.quadraticCurveTo(0, -4, -16, -9); c.quadraticCurveTo(-13, -18, -7, -29); c.fill();
    for (let i = -3; i <= 3; i++) circ(c, i * 5, -8.500 + Math.abs(i) * -0.4 + 1, 3.4, CREAM);
    line(c, [[0, -26], [0, -13]], 2, GOLD); circ(c, 0, -20, 2, GOLD); line(c, [[9, -24], [15, -20 - f * 0.5]], 6, DEEP); circ(c, 15.5, -20.500 - f * 0.5, 3.4, '#ffe1c2'); line(c, [[-9, -24], [-15, -16 + f * 0.6]], 6, DEEP); circ(c, -15.5, -15 + f * 0.6, 3.2, '#ffe1c2');
    for (const s of [-1, 1]) { circ(c, s * 13, -54, 8, H); line(c, [[s * 13, -48], [s * (19 + f * 0.3), -40]], 3.4, RED); line(c, [[s * 12, -48], [s * (14 + f * 0.3), -38]], 3.4, RED); circ(c, s * 12.5, -48, 3.6, GOLD); }
    circ(c, 0, -41, 15.5, H); ell(c, 1.5, -37.5, 11.5, 10.5, '#ffe9d2');
    c.fillStyle = H; c.beginPath(); c.moveTo(-12, -40); c.quadraticCurveTo(-8, -54, 2, -53); c.quadraticCurveTo(13, -53, 14, -40); c.quadraticCurveTo(9, -47, 5, -45); c.quadraticCurveTo(0, -42, -3, -45); c.quadraticCurveTo(-8, -46, -12, -40); c.fill();
    circ(c, 1.5, -49, 1.8, RED);
    for (const x of [-3, 6.5]) { ell(c, x, -37, 2.3, 3.3, H); circ(c, x + 0.8, -38.4, 1, '#fff'); } ell(c, -6.2, -32.8, 2.6, 1.6, '#ff9d8a'); ell(c, 10, -32.8, 2.2, 1.6, '#ff9d8a'); curve(c, [0, -32, 2, -29.4, 4.4, -32], 1.6, DEEP);
  }
  /* A festival dragon, seen from the side, breathing sparks */
  function dragonHead(c) {
    for (let i = 0; i < 6; i++) poly(c, [[-34, -26 + i * 9], [-58 - (i % 2) * 8, -30 + i * 11], [-30, -14 + i * 8]], i % 2 ? GOLD : RED);
    ell(c, -8, -2, 33, 25, RED); ell(c, 24, 2, 24, 15, '#ff6a2a'); ell(c, 26, 14, 20, 8, DEEP); poly(c, [[10, 9], [44, 8], [40, 15], [12, 17]], INK);
    for (const x of [16, 24, 32, 39]) poly(c, [[x - 3, 9], [x + 3, 9], [x, 15]], '#fff'); circ(c, 42, -5, 4, GOLD);
    for (const y of [0, 7]) line(c, [[-14, -22 + y], [-30, -42 + y], [-50, -42 + y]], 5, GOLD); circ(c, 2, -9, 11, CREAM); circ(c, 5, -9, 6, INK); circ(c, 7, -11, 2, '#fff'); curve(c, [-10, -20, 2, -30, 17, -18], 6, GOLD); curve(c, [38, -2, 58, -14, 66, 2], 3, GOLD);
  }
  function bossHead(c, scared) {
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU; circ(c, Math.cos(a) * 52, -56 + Math.sin(a) * 47, 17, ['#e2322d', '#ffc23d', '#18a58c'][i % 3]); }
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU; c.strokeStyle = CREAM; c.lineWidth = 2; c.beginPath(); c.arc(Math.cos(a) * 54, -56 + Math.sin(a) * 49, 8, a, a + 4.4); c.stroke(); }
    ell(c, 0, -56, 51, 46, '#c61f2b'); ell(c, 0, -44, 43, 33, '#ffcf56');
    for (const s of [-1, 1]) { c.fillStyle = GOLD; c.beginPath(); c.moveTo(s * 14, -96); c.quadraticCurveTo(s * 62, -100, s * 66, -142); c.quadraticCurveTo(s * 38, -124, s * 4, -108); c.fill(); line(c, [[s * 34, -103], [s * 30, -114]], 3, AMBER); line(c, [[s * 47, -109], [s * 42, -122]], 3, AMBER); }
    circ(c, 0, -88, 11, '#eafcff'); circ(c, 0, -88, 7, '#4fd9d0'); circ(c, -2, -90, 2.4, '#fff');
    for (const s of [-1, 1]) {
      circ(c, s * 20, -62, 15, CREAM); circ(c, s * 20, -62, 12, '#fff');
      if (scared) { for (const a of [0.78, 2.35]) line(c, [[s * 20 - Math.cos(a) * 8, -62 - Math.sin(a) * 8], [s * 20 + Math.cos(a) * 8, -62 + Math.sin(a) * 8]], 3.6, INK); } else { circ(c, s * 18, -60, 7, INK); circ(c, s * 18 + 2.4, -63, 2.4, '#fff'); }
      curve(c, [s * 5, -74, s * 22, -92, s * 40, -72], 7.5, '#18a58c'); circ(c, s * 42, -36, 6, '#ff7a5c');
    }
    ell(c, 0, -42, 12, 8, RED); circ(c, -4, -41, 2, INK); circ(c, 4, -41, 2, INK);
    c.fillStyle = INK; c.beginPath(); c.moveTo(-36, -34); c.quadraticCurveTo(0, 12, 36, -34); c.quadraticCurveTo(0, -20, -36, -34); c.fill();
    for (const x of [-26, -13, 0, 13, 26]) poly(c, [[x - 5, -31 + Math.abs(x) * -0.05 + 3], [x + 5, -31 + 3], [x, -18]], '#fff');
    ell(c, 0, -13, 12, 5, '#ff6f7d'); for (let i = -3; i <= 3; i++) line(c, [[i * 7, -8 + Math.abs(i) * -2.5], [i * 8, 3 - Math.abs(i) * 2]], 5, CREAM);
  }

  PN.buildAtlas = function () {
    const cv = el(SIZE, SIZE), A = cv.getContext('2d'), S = {}; let px = 2, py = 2, row = 0;
    const put = (name, c, w, h, ax, ay) => {
      if (px + c.width + 2 > SIZE) { px = 2; py += row + 3; row = 0; }
      if (py + c.height > SIZE) throw new Error('atlas full at ' + name);
      A.drawImage(c, px, py); S[name] = { u0: px / SIZE, v0: py / SIZE, u1: (px + c.width) / SIZE, v1: (py + c.height) / SIZE, w, h, ax, ay };
      px += c.width + 3; row = Math.max(row, c.height);
    };
    /* box: [left, top, width, height] around the origin, k texels per unit, edge = cream outline width */
    const cut = (name, box, k, edge, fn, tint) => {
      const c = el(box[2] * k, box[3] * k), x = c.getContext('2d'); x.scale(k, k); x.translate(-box[0], -box[1]); fn(x);
      if (!edge) { put(name, c, box[2], box[3], -box[0] / box[2], -box[1] / box[3]); return; }
      const t = el(c.width, c.height), tx = t.getContext('2d'); tx.drawImage(c, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = tint || CREAM; tx.fillRect(0, 0, t.width, t.height);
      const o = el(c.width, c.height), ox = o.getContext('2d'); for (let i = 0; i < 20; i++) ox.drawImage(t, Math.cos(i / 20 * TAU) * edge * k, Math.sin(i / 20 * TAU) * edge * k); ox.drawImage(c, 0, 0);
      put(name, o, box[2], box[3], -box[0] / box[2], -box[1] / box[3]);
    };
    // Little ones change colour and grow meaner every four levels
    const FO = {
      little0: { r: 12, mane: '#8c3fc2', mane2: '#b65be0', face: '#ffd0e6', horn: 'one' },
      little1: { r: 12, mane: '#d23a74', mane2: '#ff7aa2', face: '#ffe3d6', horn: 'one' },
      little2: { r: 12, mane: '#c4301f', mane2: '#ff8a2a', face: '#ffd45e', horn: 'two', tusk: AMBER },
      little3: { r: 12, mane: '#2a1836', mane2: '#5c3a78', face: '#ff5a48', horn: 'two', tusk: GOLD, brow: GOLD, line: GOLD },
      quick: { r: 12, mane: '#2f9e4f', mane2: '#8bd450', face: '#efffc4', horn: 'tuft', big: true },
      bull: { r: 17, mane: '#2f63c8', mane2: '#63a6ff', face: '#dfeeff', horn: 'two' },
      water: { r: 14, mane: '#1fa3b5', mane2: '#7be8e6', face: '#e2fffb', horn: 'drop' },
      fat: { r: 25, mane: '#e8622a', mane2: '#ffa53a', face: '#ffe6b8', horn: 'tuft', curls: 14, big: true },
      giant: { r: 50, mane: '#3a1230', mane2: '#8f1f3a', face: '#ffb84a', horn: 'two', tusk: AMBER, curls: 17, big: true, line: GOLD }
    };
    for (const k in FO) { const r = FO[k].r, b = [-r * 1.75 - 4, -r * 3 - 6, r * 3.5 + 8, r * 3 + 14], q = r > 40 ? 1.8 : 2.4; cut(k, b, q, r > 40 ? 3 : 1.7, (c) => nian(c, FO[k])); cut(k + '!', b, q, r > 40 ? 3 : 1.7, (c) => nian(c, Object.assign({}, FO[k], { scared: true }))); }
    cut('dragon', [-74, -52, 146, 86], 1.8, 2.6, dragonHead);
    cut('peach', [-15, -18, 30, 32], 2.6, 1.8, (c) => { circ(c, -4, 0, 9, '#ff8fa3'); circ(c, 4, 0, 9, '#ff8fa3'); poly(c, [[-11, 4], [11, 4], [0, 12]], '#ff8fa3'); circ(c, -5, -2, 3, '#ffd0d8'); ell(c, 5, -11, 6, 3, '#58b24a', -0.5); });
    [-1, 0, 1].forEach((s, i) => cut('kid' + i, [-32, -68, 68, 74], 2.6, 2.2, (c) => kid(c, s)));
    cut('boss', [-84, -152, 168, 166], 2.1, 3.2, (c) => bossHead(c, false)); cut('boss!', [-84, -152, 168, 166], 2.1, 3.2, (c) => bossHead(c, true));
    const seg = (a, b) => (c) => { for (let i = 0; i < 9; i++) circ(c, -28 + i * 7, -5, 6, i % 2 ? CREAM : GOLD); c.fillStyle = a; c.beginPath(); c.ellipse(0, -22, 33, 25, 0, 0, TAU); c.fill(); c.strokeStyle = b; c.lineWidth = 3; for (const y of [-34, -25, -16]) for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * 12, y + 5, 6, Math.PI, TAU); c.stroke(); } };
    cut('seg0', [-40, -54, 80, 62], 2, 2.8, seg('#e2322d', '#ffc23d')); cut('seg1', [-40, -54, 80, 62], 2, 2.8, seg('#18a58c', '#c8fff0'));
    cut('tail', [-34, -64, 68, 70], 2, 2.8, (c) => { for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) ell(c, Math.sin(a) * 18, -28 - Math.cos(a) * 12, 8, 21, Math.abs(a) > 0.5 ? RED : a ? GOLD : '#18a58c', a); circ(c, 0, -13, 12, RED); });

    // String and props
    const cracker = (a, b) => (c) => { rr(c, -4, -9, 8, 18, 2, a); c.fillStyle = b; c.fillRect(-4, -6, 8, 2.6); c.fillRect(-4, 3.6, 8, 2.6); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-2.6, -8, 1.6, 16); };
    cut('cracker', [-8, -13, 16, 26], 3, 1.4, cracker(RED, GOLD), '#5d0f18'); cut('cracker2', [-8, -13, 16, 26], 3, 1.4, cracker('#ff9e1f', RED), '#5d0f18'); cut('wet', [-8, -13, 16, 26], 3, 1.4, cracker('#6f8a99', '#a5c0cc'), '#2f4650');
    cut('barrel', [-34, -86, 68, 94], 2.2, 2.8, (c) => {
      rr(c, -24, -64, 48, 62, 8, RED); c.fillStyle = GOLD; c.fillRect(-24, -60, 48, 7); c.fillRect(-24, -13, 48, 7); c.fillStyle = DEEP; c.fillRect(12, -53, 12, 40);
      poly(c, [[0, -52], [18, -33], [0, -14], [-18, -33]], GOLD); c.fillStyle = INK; c.font = '900 21px "GoRound TC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('春', 0, -32.5); curve(c, [0, -64, 2, -78, 12, -78], 3.6, CREAM); circ(c, 13, -78, 4, AMBER);
    });
    cut('crate', [-40, -76, 80, 84], 2.2, 2.8, (c) => {
      for (let i = 0; i < 4; i++) { rr(c, -28 + i * 14.5, -62 + (i % 2) * 5, 12, 30, 3, [RED, '#18a58c', GOLD, '#8c3fc2'][i]); ell(c, -22 + i * 14.5, -61 + (i % 2) * 5, 5.4, 2.6, INK); }
      rr(c, -32, -40, 64, 38, 5, '#ffb52e'); c.fillStyle = RED; c.fillRect(-32, -30, 64, 18); c.fillStyle = CREAM; c.font = '900 17px "GoRound TC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('煙火', 0, -20.5);
    });
    cut('drum', [-42, -72, 84, 80], 2.2, 2.8, (c) => {
      line(c, [[-26, -16], [-32, -2]], 6, '#7a2f18'); line(c, [[26, -16], [32, -2]], 6, '#7a2f18'); c.fillStyle = RED; c.beginPath(); c.moveTo(-32, -46); c.quadraticCurveTo(-42, -26, -28, -8); c.lineTo(28, -8); c.quadraticCurveTo(42, -26, 32, -46); c.fill();
      ell(c, 0, -46, 33, 15, '#ffe6b8'); c.strokeStyle = AMBER; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -46, 20, 8.5, 0, 0, TAU); c.stroke(); circ(c, 0, -46, 4, RED); for (let i = -3; i <= 3; i++) circ(c, i * 9.6, -33 + (9 - i * i) * 0.45, 2.4, GOLD); line(c, [[-16, -66], [2, -49]], 4, CREAM); line(c, [[24, -67], [8, -50]], 4, CREAM);
    });
    cut('empty', [-34, -24, 68, 32], 2, 2, (c) => { ell(c, 0, -5, 25, 8, '#59303a'); poly(c, [[-22, -7], [-16, -16], [-8, -8], [0, -18], [7, -8], [15, -15], [22, -7]], '#7c4046'); });
    cut('lantern', [-26, -58, 52, 74], 2.4, 2, (c) => { line(c, [[0, -56], [0, -46]], 2.5, INK); ell(c, 0, -24, 21, 20, '#ff5038'); ell(c, 0, -24, 12, 20, '#ff8a4a'); ell(c, 0, -24, 4, 20, '#ffd27a'); rr(c, -9, -47, 18, 5, 2, GOLD); rr(c, -9, -6, 18, 5, 2, GOLD); for (const x of [-4, 0, 4]) line(c, [[x, -1], [x, 10]], 2, RED); });
    cut('coin', [-9, -9, 18, 18], 3.4, 1.2, (c) => { circ(c, 0, 0, 6.6, GOLD); c.strokeStyle = '#a85c10'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.stroke(); c.fillStyle = '#8a3d10'; c.fillRect(-1.9, -1.9, 3.8, 3.8); }, '#8a3d10');
    cut('rocket', [-7, -14, 14, 34], 2.6, 1.2, (c) => { line(c, [[0, 0], [0, 18]], 1.8, CREAM); rr(c, -3.4, -6, 6.8, 13, 1.5, RED); poly(c, [[-4.5, -5], [4.5, -5], [0, -12]], GOLD); });
    cut('blob', [-14, -16, 28, 30], 2.4, 1.6, (c) => { circ(c, 0, 2, 9, '#4fd9d0'); poly(c, [[-7, -3], [7, -3], [0, -13]], '#4fd9d0'); circ(c, -3, 1, 2.4, '#fff'); });
    cut('puddle', [-60, -40, 120, 80], 1.6, 0, (c) => { ell(c, 0, 0, 54, 32, 'rgba(50,190,215,.62)'); ell(c, 24, 8, 32, 24, 'rgba(50,190,215,.5)'); c.strokeStyle = 'rgba(225,255,255,.85)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(-8, -6, 34, 17, 0, 3.4, 5.2); c.stroke(); c.beginPath(); c.ellipse(14, 6, 22, 11, 0, 0.3, 1.7); c.stroke(); });
    cut('star', [-9, -9, 18, 18], 3, 1.2, (c) => { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 3 : 7; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(c, p, GOLD); });

    // Soft shapes, drawn white and tinted
    const soft = (name, w, h, fn) => { const c = el(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = PN.clamp(fn((i + 0.5) / w * 2 - 1, (j + 0.5) / h * 2 - 1), 0, 1), o = (j * w + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = a * 255; } x.putImageData(im, 0, 0); put(name, c, 1, 1, 0.5, 0.5); };
    soft('glow', 128, 128, (x, y) => { const d = Math.hypot(x, y); return Math.pow(Math.max(0, 1 - d), 2.2); });
    soft('disc', 128, 128, (x, y) => (1 - Math.hypot(x, y)) * 40);
    soft('shadow', 64, 64, (x, y) => (1 - Math.hypot(x, y)) * 3);
    soft('streak', 128, 32, (x, y) => { const u = (x + 1) / 2, w = 0.25 + 0.65 * u; return Math.pow(u, 1.5) * Math.pow(Math.max(0, 1 - Math.abs(y) / w), 1.4) * Math.min(1, (1 - u) * 14); });
    soft('ring', 256, 256, (x, y) => { const d = Math.hypot(x, y); return Math.max(0, 1 - Math.abs(d - 0.93) / 0.06) + (d < 0.93 ? Math.pow(d / 0.93, 7) * 0.4 : 0); });
    soft('dash', 256, 256, (x, y) => { const d = Math.hypot(x, y), a = Math.atan2(y, x) / TAU * 28; return Math.min(1, (0.05 - Math.abs(d - 0.93)) * 60) * ((a - Math.floor(a)) < 0.58 ? 1 : 0); });
    soft('flare', 128, 128, (x, y) => { const ax = Math.abs(x), ay = Math.abs(y); return Math.max(0, 1 - ax) * Math.max(0, 1 - ay * 16) + Math.max(0, 1 - ay) * Math.max(0, 1 - ax * 16) + Math.pow(Math.max(0, 1 - Math.hypot(x, y) * 2.4), 2); });
    soft('smoke', 96, 96, (x, y) => { let v = 0; for (const [a, b, r] of [[0, 0.1, 0.62], [-0.38, 0.2, 0.42], [0.4, 0.15, 0.42], [0.1, -0.36, 0.42]]) v = Math.max(v, (r - Math.hypot(x - a, y - b)) * 7); return v; });
    { const c = el(8, 8), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 8); put('px', c, 1, 1, 0.5, 0.5); const s = S.px; const m = 2.5 / SIZE; s.u0 += m; s.v0 += m; s.u1 -= m; s.v1 -= m; }
    cut('scorch', [-40, -30, 80, 60], 1.2, 0, (c) => { const r = PN.makeRng(4); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * 22; ell(c, Math.cos(a) * d, Math.sin(a) * d * 0.7, 9, 6, 'rgba(255,255,255,.22)'); } });
    cut('arrow', [-16, -16, 32, 32], 2, 0, (c) => poly(c, [[-10, -12], [12, 0], [-10, 12], [-4, 0]], '#fff'));

    // Lettering: digits for the running count, praise for a good string
    const word = (name, s, size, fill, edge) => { const m = el(4, 4).getContext('2d'), f = `900 ${size}px "GoRound TC",sans-serif`; m.font = f; const w = m.measureText(s).width + 18, h = size * 1.3 + 8; cut(name, [-w / 2, -h / 2, w, h], size > 50 ? 1.7 : 2, 4, (c) => { c.font = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(s, 0, size * 0.04); }, edge); S[name].adv = w - 18; };
    for (const d of '0123456789') word('n' + d, d, 34, CREAM, '#8f1520');
    for (const d of '-0123456789') { word('h' + d, d, 40, '#ff5a4a', '#fff3d9'); word('b' + d, d, 24, '#ffe27a', '#7a1420'); }
    word('nx', '×', 26, GOLD, '#8f1520');
    word('lvup', PN.t('levelup'), 34, '#ffe27a', '#c3161f'); word('awake', PN.t('awaken'), 46, '#ffe27a', '#c3161f');
    return { canvas: cv, S, used: py + row };
  };
})();
