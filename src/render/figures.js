/* The girl in each of her outfits, the four beasts, and the things that stand about the yard.
   Everything is drawn around the feet at (0, 0), facing right, in world units. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, { circ, ell, poly, line, curve, rr } = PN.draw, { CREAM, INK, RED, DEEP, GOLD, AMBER } = PN.INK, SKIN = '#ffe1c2';
  const han = (c, s, x, y, size, f) => { c.fillStyle = f; c.font = `900 ${size}px "GoRound TC",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const arc = (c, x, y, r, a, b, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };

  /* The lion's head she wears: a white edge, big eyes and a fringe. It hides none of her face. */
  const hood = (c, fur, dark) => {
    for (let i = 0; i < 11; i++) { const a = Math.PI + i / 10 * Math.PI; circ(c, 1 + Math.cos(a) * 19, -45 + Math.sin(a) * 15, 5.6, i % 2 ? CREAM : dark); } ell(c, 1, -54, 18, 12, CREAM); ell(c, 1, -54, 16, 10.4, fur);
    for (const s of [-1, 1]) { ell(c, 1 + s * 17, -62, 5, 7, dark, s * 0.5); circ(c, 1 + s * 7.5, -56.5, 5.4, '#fff'); circ(c, 2 + s * 7.5, -56, 2.9, INK); circ(c, 3 + s * 7.5, -57.2, 1, '#fff'); curve(c, [1 + s * 2, -62, 1 + s * 9, -68, 1 + s * 15, -60], 3, '#18a58c'); } ell(c, 1, -49.6, 3.6, 2.4, dark === '#9c1a24' ? GOLD : RED); poly(c, [[-3, -63], [5, -63], [1, -72]], GOLD); circ(c, 1, -64, 2.6, '#eafcff');
  };

  /* ---- outfits ---- */
  const LOOK = {
    red: { robe: RED, sleeve: DEEP, trim: CREAM, line: GOLD, tie: RED, bead: GOLD, shoe: DEEP },
    lion: { robe: '#ffb52e', sleeve: '#e8622a', trim: CREAM, line: RED, tie: RED, bead: '#18a58c', shoe: RED, over: (c) => {
      // A lion-dance hood pushed up on her head
      for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; circ(c, 1 + Math.cos(a) * 17, -46 + Math.sin(a) * 13, 5, i % 2 ? CREAM : RED); }
      ell(c, 1, -52, 15, 9, '#ffb52e'); for (const s of [-1, 1]) { circ(c, 1 + s * 7, -55, 4.6, '#fff'); circ(c, 2 + s * 7, -54.5, 2.4, INK); curve(c, [1 + s * 2, -60, 1 + s * 8, -64, 1 + s * 13, -58], 2.6, '#18a58c'); } ell(c, 1, -49.5, 3, 2, RED); poly(c, [[-2, -60], [4, -60], [1, -67]], GOLD);
    } },
    porcelain: { robe: '#f6faff', sleeve: '#dfeafc', trim: '#2456b8', line: '#2456b8', tie: '#2456b8', bead: '#7fb0ff', shoe: '#2456b8', cloth: (c) => { for (const [x, y] of [[-7, -14], [7, -14], [-4, -21], [5, -21]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(c, x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 1.1, '#2456b8'); } } }, over: (c) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(c, -9 + Math.cos(a) * 3.4, -52 + Math.sin(a) * 3.4, 2.7, '#f6faff'); circ(c, -9 + Math.cos(a) * 3.4, -52 + Math.sin(a) * 3.4, 1.4, '#7fb0ff'); } circ(c, -9, -52, 1.8, GOLD); } },
    rabbit: { robe: '#ffb7d0', sleeve: '#ff94b8', trim: '#fff', line: '#fff', tie: '#ff6f9d', bead: '#fff', shoe: '#ff6f9d', under: (c) => { for (const [x, a] of [[-6, -0.22], [9, 0.25]]) { ell(c, x, -64, 4.6, 13, '#fff', a); ell(c, x, -63, 2.2, 9, '#ffb7d0', a); } }, over: (c) => { curve(c, [-13, -46, 1, -63, 15, -46], 4, '#fff'); circ(c, 12, -51, 3, '#ff6f9d'); } },
    wuxia: { robe: '#1e8f78', sleeve: '#125a50', trim: '#d8fff0', line: '#d8fff0', tie: '#0f4a44', bead: '#d8fff0', shoe: '#0f3a38', cloth: (c) => { rr(c, -10, -19, 20, 3.6, 1.5, '#0f4a44'); line(c, [[-6, -17], [-12, -7]], 2.6, '#0f4a44'); }, over: (c) => { poly(c, [[-22, -47], [1, -65], [24, -47]], '#d9a552'); ell(c, 1, -47, 23, 4.6, '#b57f34'); for (const x of [-12, -4, 6, 14]) line(c, [[1, -63], [x, -48]], 1, '#9a6a28'); line(c, [[-13, -46], [-10, -30]], 1.6, RED); } },
    caishen: { robe: GOLD, sleeve: AMBER, trim: RED, line: RED, tie: RED, bead: RED, shoe: DEEP, cloth: (c) => { circ(c, 0, -17, 5.4, RED); circ(c, 0, -17, 3.6, GOLD); c.fillStyle = RED; c.fillRect(-1.3, -18.3, 2.6, 2.6); }, over: (c) => { rr(c, -12, -59, 26, 12, 4, '#c4161c'); rr(c, -8, -66, 18, 10, 4, INK); for (const s of [-1, 1]) { line(c, [[1 + s * 12, -55], [1 + s * 26, -58]], 4.6, INK); circ(c, 1 + s * 26, -58, 3.4, GOLD); } poly(c, [[-6, -57], [8, -57], [5, -50], [-3, -50]], GOLD); circ(c, 1, -56, 3.2, '#fff0a8'); } },
    crown: { robe: '#8a2fc0', sleeve: '#5e1a90', trim: GOLD, line: GOLD, tie: '#c3161f', bead: GOLD, shoe: '#5e1a90', cloth: (c) => { arc(c, -4, -15, 4, 0.5, 4.6, 1.8, GOLD); arc(c, 5, -13, 3.4, 3.6, 8, 1.8, GOLD); }, over: (c) => { for (const s of [-1, 0, 1]) { poly(c, [[1 + s * 9 - 5, -50], [1 + s * 9 + 5, -50], [1 + s * 11, -65 + Math.abs(s) * 5]], GOLD); circ(c, 1 + s * 11, -64 + Math.abs(s) * 5, 2.6, s ? '#4fd9d0' : '#ff3b52'); } rr(c, -14, -53, 30, 5, 2, AMBER); for (const s of [-1, 1]) { line(c, [[1 + s * 15, -50], [1 + s * 17, -38]], 1.6, GOLD); circ(c, 1 + s * 17, -37, 2.2, '#ff3b52'); } } }
  };
  /* The three lion masks of V3: the same hood over a robe that goes with it */
  for (const [id, robe, sleeve, line, shoe] of [['red', '#d92b2b', '#9c1a24', GOLD, '#7a1420'], ['blue', '#2b7fc4', '#1b4f94', '#bfe9ff', '#143a78'], ['gold', '#ffb52e', '#e8622a', RED, RED]]) LOOK['mask_' + id] = { robe, sleeve, trim: CREAM, line, tie: RED, bead: '#18a58c', shoe, over: (c) => hood(c, robe, sleeve) };
  /* Twin buns with ribbons, a trimmed robe, and a sparkler for a wand. step -1..1 is her stride. */
  PN.paintKid = function (c, step, outfit) {
    const o = LOOK[outfit] || LOOK.red, f = step * 5, H = '#2b1a33';
    if (o.under) o.under(c);
    line(c, [[-4.5, -10], [-5.5 - f, -2]], 5.5, SKIN); line(c, [[4.5, -10], [5.5 + f, -2]], 5.5, SKIN); ell(c, -5 - f, -1.5, 5, 3.2, o.shoe); ell(c, 6.5 + f, -1.5, 5, 3.2, o.shoe);
    line(c, [[14, -20 - f * 0.5], [24, -40 - f * 0.5]], 2.6, AMBER); circ(c, 24.5, -42 - f * 0.5, 4, '#fff6c8'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(c, [[24.5 + Math.cos(a) * 5, -42 - f * 0.5 + Math.sin(a) * 5], [24.5 + Math.cos(a) * 8, -42 - f * 0.5 + Math.sin(a) * 8]], 1.8, GOLD); }
    c.fillStyle = o.robe; c.beginPath(); c.moveTo(-7, -29); c.lineTo(7, -29); c.quadraticCurveTo(13, -18, 16, -9); c.quadraticCurveTo(0, -4, -16, -9); c.quadraticCurveTo(-13, -18, -7, -29); c.fill();
    for (let i = -3; i <= 3; i++) circ(c, i * 5, -7.5 - Math.abs(i) * 0.4, 3.4, o.trim);
    line(c, [[0, -26], [0, -13]], 2, o.line); circ(c, 0, -20, 2, o.line); if (o.cloth) o.cloth(c);
    line(c, [[9, -24], [15, -20 - f * 0.5]], 6, o.sleeve); circ(c, 15.5, -20.5 - f * 0.5, 3.4, SKIN); line(c, [[-9, -24], [-15, -16 + f * 0.6]], 6, o.sleeve); circ(c, -15.5, -15 + f * 0.6, 3.2, SKIN);
    for (const s of [-1, 1]) { circ(c, s * 13, -54, 8, H); line(c, [[s * 13, -48], [s * (19 + f * 0.3), -40]], 3.4, o.tie); line(c, [[s * 12, -48], [s * (14 + f * 0.3), -38]], 3.4, o.tie); circ(c, s * 12.5, -48, 3.6, o.bead); }
    circ(c, 0, -41, 15.5, H); ell(c, 1.5, -37.5, 11.5, 10.5, '#ffe9d2');
    c.fillStyle = H; c.beginPath(); c.moveTo(-12, -40); c.quadraticCurveTo(-8, -54, 2, -53); c.quadraticCurveTo(13, -53, 14, -40); c.quadraticCurveTo(9, -47, 5, -45); c.quadraticCurveTo(0, -42, -3, -45); c.quadraticCurveTo(-8, -46, -12, -40); c.fill();
    if (o.over) o.over(c); else circ(c, 1.5, -49, 1.8, RED);
    for (const x of [-3, 6.5]) { ell(c, x, -37, 2.3, 3.3, H); circ(c, x + 0.8, -38.4, 1, '#fff'); } ell(c, -6.2, -32.8, 2.6, 1.6, '#ff9d8a'); ell(c, 10, -32.8, 2.2, 1.6, '#ff9d8a'); curve(c, [0, -32, 2, -29.4, 4.4, -32], 1.6, DEEP);
  };
  PN.KID_BOX = [-32, -80, 68, 86];

  /* ---- beasts ---- form 0 young, 1 grown, 2 divine; step -1..1 is the stride or wing beat */
  const eye = (c, x, y, r) => { circ(c, x, y, r, '#fff'); circ(c, x + r * 0.25, y, r * 0.58, INK); circ(c, x + r * 0.45, y - r * 0.3, r * 0.22, '#fff'); };
  const halo = (c, y) => { for (let i = 0; i < 9; i++) { const a = Math.PI * 0.75 + i / 8 * Math.PI * 1.5; poly(c, [[Math.cos(a - 0.16) * 24, y + Math.sin(a - 0.16) * 24], [Math.cos(a + 0.16) * 24, y + Math.sin(a + 0.16) * 24], [Math.cos(a) * 36, y + Math.sin(a) * 36]], i % 2 ? GOLD : '#ff8a3a'); } };
  const BEAST = {
    lion(c, k, f) {
      const fur = [RED, '#f08a1d', '#ffd23d', '#2f7fd0'][k], tip = [GOLD, CREAM, RED, '#bfe9ff'][k]; if (k === 2) halo(c, -28);   // 3: the blue cub that shows her the way in V3
      for (const [x, s] of [[-17, 1], [-8, -1], [8, 1], [16, -1]]) { line(c, [[x, -13], [x + f * s * 5, -3]], 8, fur); ell(c, x + f * s * 5 + 1, -2, 6, 3.4, CREAM); }
      ell(c, -3, -20, 23, 13, fur); for (let i = 0; i < 7; i++) circ(c, -22 + i * 6, -10, 4, i % 2 ? CREAM : tip); for (let i = 0; i < 4; i++) arc(c, -16 + i * 8, -21, 4.5, Math.PI, TAU, 2, tip);
      for (const a of [-1.2, -0.7, -0.2]) ell(c, -27 + a * 3, -28 - (a + 1.2) * 8, 4, 9, a > -0.9 && a < -0.5 ? tip : fur, a);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; circ(c, 14 + Math.cos(a) * 16, -33 + Math.sin(a) * 15, 6, i % 2 ? CREAM : tip); }
      circ(c, 14, -33, 16, fur); ell(c, 16, -28, 13, 9, CREAM); eye(c, 9, -38, 5.6); eye(c, 21, -38, 5.6); curve(c, [3, -45, 9, -50, 14, -44], 3, '#18a58c'); curve(c, [17, -44, 22, -50, 27, -44], 3, '#18a58c');
      ell(c, 17, -31, 4, 2.6, RED); c.fillStyle = INK; c.beginPath(); c.moveTo(6, -27); c.quadraticCurveTo(17, -13, 28, -27); c.quadraticCurveTo(17, -23, 6, -27); c.fill(); ell(c, 17, -21.5, 4, 2, '#ff6f7d'); poly(c, [[10, -49], [18, -49], [14, -60]], GOLD); circ(c, 14, -50, 3.6, '#eafcff');
    },
    phoenix(c, k, f) {
      const a1 = ['#ff7a2a', '#ff4a2a', '#ffcf3a'][k], a2 = [GOLD, '#ffb52e', '#ff5a7a'][k], n = 3 + k; if (k > 1) halo(c, -30);
      for (let i = 0; i < n; i++) { const y = -24 + (i - (n - 1) / 2) * 8 + f * 2; curve(c, [-8, -26, -26, y - 6, -42 - k * 3, y + 6 + i * 2], 5.5, i % 2 ? a2 : a1); circ(c, -42 - k * 3, y + 6 + i * 2, 4.6, i % 2 ? '#18a58c' : RED); circ(c, -42 - k * 3, y + 6 + i * 2, 2, GOLD); }
      const wing = (x, col, s) => { for (let i = 0; i < 4; i++) { const a = -1.9 + i * 0.32 + f * 0.55; line(c, [[x, -30], [x + Math.cos(a) * (30 - i * 4) * s, -30 + Math.sin(a) * (30 - i * 4)]], 8 - i, i % 2 ? a2 : col); } };
      wing(-2, '#c4301f', 0.8); ell(c, 0, -26, 16, 11, a1); ell(c, 4, -23, 10, 6.5, a2); wing(2, a1, 1.05);
      curve(c, [10, -30, 18, -34, 17, -44], 10, a1); circ(c, 18, -46, 8.5, a1); for (const s of [-0.5, 0, 0.5]) { line(c, [[15, -53], [11 + s * 14, -64 + Math.abs(s) * 4]], 2.6, a2); circ(c, 11 + s * 14, -64 + Math.abs(s) * 4, 2.4, RED); } poly(c, [[25, -48], [34, -44], [25, -42]], '#fff0a8'); eye(c, 20, -47, 3.8); line(c, [[-2, -16], [-4, -8]], 2.4, AMBER); line(c, [[5, -16], [4, -8]], 2.4, AMBER);
    },
    tortoise(c, k, f) {
      const sh = ['#2f8a5a', '#2456b8', '#5e2a9a'][k], rim = ['#8bd450', '#7be8e6', GOLD][k], skin = ['#9fd86a', '#7fc4e8', '#c9a8ff'][k]; if (k > 1) halo(c, -26);
      for (const [x, s] of [[-16, 1], [14, -1]]) { line(c, [[x, -10], [x + f * s * 4, -3]], 10, skin); }
      curve(c, [-20, -14, -42, -20, -34, -38], 5.5, '#3a2a5a'); circ(c, -33, -40, 4.6, '#3a2a5a'); circ(c, -31.5, -41, 1.5, '#fff'); line(c, [[-29, -39], [-24, -38]], 1.4, RED);
      line(c, [[18, -16], [28, -27]], 9, skin); circ(c, 29, -30, 9, skin); eye(c, 31, -32, 3.8); curve(c, [30, -26, 34, -24, 37, -27], 1.6, INK); circ(c, 27, -25, 2, '#ff9d8a');
      c.fillStyle = sh; c.beginPath(); c.moveTo(-27, -12); c.quadraticCurveTo(-24, -44, 0, -44); c.quadraticCurveTo(24, -44, 25, -12); c.closePath(); c.fill(); rr(c, -29, -15, 57, 7, 3.5, rim);
      for (const [x, y] of [[0, -31], [-14, -25], [14, -25]]) { const p = []; for (let i = 0; i < 6; i++) p.push([x + Math.cos(i / 6 * TAU) * 7, y + Math.sin(i / 6 * TAU) * 7]); c.strokeStyle = rim; c.lineWidth = 2.2; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.stroke(); } if (k) for (const x of [-12, 0, 12]) poly(c, [[x - 4, -42 + Math.abs(x) * 0.3], [x + 4, -42 + Math.abs(x) * 0.3], [x, -52 + Math.abs(x) * 0.3]], rim);
    },
    qilin(c, k, f) {
      const b = ['#2fb0a0', '#3a78e8', '#f4f0ff'][k], m = [GOLD, '#ff7a4a', '#ff9ac8'][k], sc = ['#c8fff0', '#cfe2ff', GOLD][k]; if (k > 1) halo(c, -34);
      for (const [x, s] of [[-15, 1], [-9, -1], [8, 1], [14, -1]]) { line(c, [[x, -18], [x + f * s * 6, -5]], 5.5, b); ell(c, x + f * s * 6 + 1, -2.5, 4.4, 3, INK); poly(c, [[x + f * s * 6 - 5, -8], [x + f * s * 6 + 1, -6], [x + f * s * 6 - 8, -14]], m); }
      for (const a of [-0.6, 0, 0.6]) curve(c, [-18, -26, -32, -30 + a * 10, -36 + Math.abs(a) * 6, -42 + a * 14], 5.5, a ? m : RED);
      ell(c, -2, -24, 20, 11, b); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) arc(c, -14 + i * 6 + j * 3, -22 - j * 5, 2.8, Math.PI, TAU, 1.5, sc);
      for (let i = 0; i < 5; i++) ell(c, 7 - i * 1.5, -34 - i * 5, 5, 8, i % 2 ? m : RED, -0.9); line(c, [[12, -28], [18, -42]], 11, b); ell(c, 21, -45, 11, 8.5, b); ell(c, 29, -42, 6.5, 5, sc); circ(c, 33, -43, 1.3, INK); eye(c, 21, -48, 4);
      for (const s of [0, 6]) { line(c, [[13 + s, -52], [9 + s, -63], [3 + s, -68]], 2.8, AMBER); line(c, [[10 + s, -61], [14 + s, -67]], 2.4, AMBER); } curve(c, [30, -39, 38, -36, 40, -44], 1.8, m); circ(c, 14, -41, 2, '#ff9d8a');
    }
  };
  PN.paintPet = (c, id, form, step) => BEAST[id](c, form, step);
  PN.PET_BOX = [-52, -76, 98, 80];

  /* ---- things in the yard ---- */
  const blossom = (c, x, y, r, f) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; circ(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, f); } circ(c, x, y, r * 0.5, GOLD); };
  const stand = (c, w) => { rr(c, -w, -12, w * 2, 12, 2, '#6b2a24'); rr(c, -w + 4, -16, w * 2 - 8, 6, 2, '#8f3a2c'); };
  PN.THINGS = {
    // A gateway across the street
    gate: { box: [-170, -190, 340, 200], k: 1.3, draw(c) {
      for (const x of [-142, -62, 62, 142]) { rr(c, x - 8, -132, 16, 132, 2, RED); rr(c, x - 13, -16, 26, 16, 3, '#cfc6c0'); rr(c, x - 10, -128, 20, 8, 2, GOLD); }
      const roof = (x, y, w) => { for (let i = 0; i < 2; i++) for (let a = -w; a < w; a += 13) rr(c, x + a, y - 12 + i * 9, 12, 13, [0, 0, 6, 6], ((a / 13 + i) | 0) % 2 ? '#1d8f86' : '#146a68'); rr(c, x - w - 6, y - 17, w * 2 + 12, 7, 3, GOLD); for (const s of [-1, 1]) curve(c, [x + s * (w + 2), y - 13, x + s * (w + 14), y - 14, x + s * (w + 17), y - 26], 6, GOLD); };
      for (const s of [-1, 1]) { rr(c, s * 102 - 44, -112, 88, 16, 2, '#1f5fa8'); rr(c, s * 102 - 44, -94, 88, 7, 2, GOLD); roof(s * 102, -122, 46); } rr(c, -66, -134, 132, 34, 3, '#1f5fa8'); rr(c, -58, -130, 116, 26, 3, GOLD); han(c, '新春大吉', 0, -116, 22, DEEP); rr(c, -66, -97, 132, 8, 2, GOLD); roof(0, -148, 66); poly(c, [[-9, -172], [9, -172], [0, -188]], '#ff5038'); circ(c, 0, -174, 6, GOLD);
      for (const x of [-34, 34]) { line(c, [[x, -90], [x, -82]], 2, INK); ell(c, x, -71, 13, 12, '#ff5038'); ell(c, x, -71, 6, 12, '#ff9a4a'); rr(c, x - 6, -84, 12, 4, 1, GOLD); line(c, [[x, -58], [x, -50]], 3, GOLD); }
    } },
    guard: { box: [-34, -84, 68, 90], k: 1.8, draw(c) {
      const s = '#d8d4dc', d = '#a39cae'; rr(c, -26, -20, 52, 20, 2, d); rr(c, -29, -24, 58, 7, 2, s); rr(c, -22, -15, 44, 9, 1, '#8c8498'); ell(c, -4, -38, 17, 17, s); line(c, [[10, -36], [13, -26]], 9, s); line(c, [[-9, -30], [-13, -25]], 10, d);
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; circ(c, 6 + Math.cos(a) * 14, -58 + Math.sin(a) * 13, 5.5, i % 2 ? s : d); arc(c, 6 + Math.cos(a) * 14, -58 + Math.sin(a) * 13, 2.6, a, a + 4, 1.3, '#6f6880'); } circ(c, 7, -57, 13, s); for (const x of [2, 13]) { circ(c, x, -60, 3.6, '#fff'); circ(c, x + 0.8, -60, 1.9, INK); } ell(c, 9, -53.5, 4, 2.4, d); curve(c, [0, -49, 8, -44, 17, -49], 2.4, INK); circ(c, 18, -28, 6.5, d); arc(c, 18, -28, 3, 0, TAU, 1.3, s); rr(c, -9, -43, 17, 4, 2, RED); circ(c, 1, -38, 3.6, GOLD);
    } },
    censer: { box: [-36, -88, 72, 94], k: 1.8, draw(c) {
      for (const x of [-18, 0, 18]) line(c, [[x, -14], [x * 1.2, -2]], 7, '#8a5a18'); c.fillStyle = '#c98a22'; c.beginPath(); c.moveTo(-28, -44); c.quadraticCurveTo(-34, -12, 0, -10); c.quadraticCurveTo(34, -12, 28, -44); c.fill(); rr(c, -32, -50, 64, 9, 4, GOLD); for (const s of [-1, 1]) arc(c, s * 30, -52, 7, s > 0 ? -1.8 : 1.3, s > 0 ? 1.8 : 5, 4, GOLD); han(c, '福', 0, -28, 19, '#fff0b0');
      ell(c, 0, -50, 25, 5, '#e8ddd0'); for (const x of [-12, -5, 2, 9]) { line(c, [[x, -52], [x * 1.3, -76 - (x + 12) % 5]], 2.4, RED); circ(c, x * 1.3, -77 - (x + 12) % 5, 2.6, '#ffdf7a'); }
    } },
    plum: { box: [-66, -128, 132, 136], k: 1.5, draw(c) {
      const w = '#4a2a34'; rr(c, -22, -16, 44, 16, 4, '#2456b8'); rr(c, -26, -20, 52, 7, 3, '#f6faff'); curve(c, [0, -18, 14, -48, -6, -72], 11, w); curve(c, [2, -50, 30, -62, 40, -92], 6.5, w); curve(c, [-3, -66, -34, -76, -42, -104], 6, w); curve(c, [-5, -70, 4, -96, 14, -114], 5, w); curve(c, [30, -68, 50, -66, 56, -78], 4, w); curve(c, [-24, -76, -48, -72, -56, -82], 4, w);
      const r = PN.makeRng(8); for (const [x, y] of [[40, -92], [28, -76], [56, -80], [-42, -104], [-30, -88], [-56, -83], [14, -115], [2, -98], [-14, -78], [18, -60], [34, -106], [-22, -110], [46, -66], [-44, -68], [8, -84]]) blossom(c, x, y, 4.6 + r() * 2, r() < 0.4 ? '#fff0f4' : '#ff7fa6');
    } },
    bamboo: { box: [-44, -132, 88, 138], k: 1.5, draw(c) {
      for (const [x, h, l] of [[-20, 104, -0.08], [-4, 126, 0.02], [14, 112, 0.09], [28, 84, 0.16]]) for (let y = 0; y < h; y += 19) { const a = x + l * y, b = x + l * (y + 17); line(c, [[a, -y - 4], [b, -y - 15]], 6.5, '#4fa85a'); line(c, [[a - 3.6, -y - 2], [a + 3.6, -y - 2]], 2, '#bfe88a'); } for (const [x, y, s] of [[-28, -98, -1], [-10, -120, 1], [24, -108, 1], [36, -78, 1], [-24, -66, -1], [18, -64, 1], [0, -90, -1]]) for (const a of [-0.5, 0.1, 0.7]) ell(c, x + s * 9, y + a * 9, 10, 2.8, a > 0.5 ? '#2f8a4a' : '#7fce62', s * (0.25 + a * 0.6)); ell(c, 2, -3, 34, 7, '#6b5a4a');
    } },
    vase: { box: [-28, -84, 56, 90], k: 1.8, draw(c) {
      const b = '#2456b8'; stand(c, 20); c.fillStyle = '#f6faff'; c.beginPath(); c.moveTo(-9, -80); c.lineTo(9, -80); c.quadraticCurveTo(6, -68, 11, -62); c.quadraticCurveTo(30, -46, 11, -16); c.lineTo(-11, -16); c.quadraticCurveTo(-30, -46, -11, -62); c.quadraticCurveTo(-6, -68, -9, -80); c.fill(); for (const [y, w] of [[-78, 9], [-64, 9], [-22, 13]]) line(c, [[-w, y], [w, y]], 3, b);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ell(c, Math.cos(a) * 7, -44 + Math.sin(a) * 7, 5, 2.8, b, a); } circ(c, 0, -44, 2.6, b); for (const s of [-1, 1]) arc(c, s * 17, -44, 4, s > 0 ? 1 : -2, s > 0 ? 5 : 2, 1.8, b);
    } },
    umbrella: { box: [-54, -112, 108, 118], k: 1.5, draw(c) {
      line(c, [[0, -2], [0, -100]], 4, '#8a5a28'); stand(c, 14); c.fillStyle = '#ff7a4a'; c.beginPath(); c.moveTo(-50, -62); c.quadraticCurveTo(-30, -104, 0, -106); c.quadraticCurveTo(30, -104, 50, -62); c.quadraticCurveTo(0, -78, -50, -62); c.fill(); for (const x of [-34, -17, 0, 17, 34]) line(c, [[0, -105], [x, -68 - (34 - Math.abs(x)) * 0.12]], 1.5, '#ffd9a8'); blossom(c, -20, -80, 5, CREAM); blossom(c, 20, -80, 5, CREAM); circ(c, 0, -107, 3.4, GOLD);
    } },
    rabbitlamp: { box: [-38, -92, 76, 98], k: 1.8, draw(c) {
      stand(c, 22); for (const x of [-7, 7]) { ell(c, x + 8, -76, 5, 13, '#ffe4ee', x * 0.03); ell(c, x + 8, -75, 2.4, 8, '#ff94b8', x * 0.03); } ell(c, -6, -32, 25, 17, '#ffe4ee'); circ(c, 10, -52, 16, '#fff6fa'); ell(c, -6, -32, 15, 10, '#ffd27a'); circ(c, -30, -36, 6.5, '#fff6fa'); circ(c, 7, -54, 2.6, '#e2322d'); circ(c, 18, -54, 2.6, '#e2322d'); ell(c, 13, -49, 2.2, 1.5, '#ff6f9d'); ell(c, 2, -47, 3, 1.8, '#ff9d8a'); han(c, '福', -7, -32, 16, RED);
    } },
    lotus: { box: [-42, -60, 84, 66], k: 1.8, draw(c) {
      ell(c, 0, -6, 38, 8, '#2f8a5a'); for (const [a, f] of [[-1.15, '#ff6f9d'], [1.15, '#ff6f9d'], [-0.75, '#ff94b8'], [0.75, '#ff94b8'], [-0.35, '#ffb7d0'], [0.35, '#ffb7d0'], [0, '#ffe4ee']]) ell(c, Math.sin(a) * 20, -14 - Math.cos(a) * 14, 9.5, 21, f, a); ell(c, 0, -20, 7, 10, '#ffdf7a');
    } },
    ingots: { box: [-46, -62, 92, 68], k: 1.8, draw(c) {
      const one = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-20, -14); c.quadraticCurveTo(0, -6, 20, -14); c.quadraticCurveTo(18, 0, 10, 0); c.lineTo(-10, 0); c.quadraticCurveTo(-18, 0, -20, -14); c.fill(); ell(c, 0, -10, 9, 7, '#ffe27a'); curve(c, [-13, -4, 0, 0, 13, -4], 2, AMBER); c.restore(); }; one(-22, 0, 1); one(22, 0, 1); one(0, -2, 1.05); one(-11, -17, 1); one(12, -17, 1); one(0, -34, 1.1);
    } },
    /* A firecracker stall: awning, counter, strings of bangers hanging in a row */
    booth: { box: [-92, -150, 184, 158], k: 1.6, draw(c) {
      for (const x of [-76, 76]) rr(c, x - 4, -118, 8, 118, 2, '#8f3a2c'); rr(c, -74, -100, 148, 62, 2, '#5a2430');
      for (let i = 0; i < 7; i++) { const x = -60 + i * 20, n = 3 + (i * 5) % 3; line(c, [[x, -98], [x, -92]], 1.6, GOLD); for (let j = 0; j < n; j++) for (const s of [-1, 1]) { rr(c, x + s * 4 - 3, -92 + j * 13, 6, 11, 1.5, (i + j) % 3 ? RED : DEEP); rr(c, x + s * 4 - 3, -92 + j * 13, 6, 2.2, 1, GOLD); } }
      rr(c, -84, -44, 168, 9, 3, GOLD); rr(c, -80, -36, 160, 34, 3, RED); for (const s of [-1, 1]) { c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(s * 50 - 22, -30, 44, 22); circ(c, s * 50, -19, 6, GOLD); circ(c, s * 50, -19, 2.8, RED); } rr(c, -24, -33, 48, 28, 3, CREAM); han(c, '爆竹', 0, -18, 19, DEEP);
      for (const [x, h, f] of [[-68, 16, '#18a58c'], [-56, 22, RED], [58, 24, AMBER], [70, 15, '#8c3fc2']]) { rr(c, x - 5, -44 - h, 10, h, 2, f); poly(c, [[x - 7, -44 - h], [x + 7, -44 - h], [x, -54 - h]], CREAM); }
      for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? CREAM : RED; c.beginPath(); const x = -88 + i * 22; c.moveTo(x + 7 - i, -142); c.lineTo(x + 28 - i, -142); c.lineTo(x + 22, -116); c.arc(x + 11, -116, 11, 0, Math.PI); c.closePath(); c.fill(); } rr(c, -84, -147, 168, 8, 4, GOLD);
    } },
    /* A crate of rockets waiting to be sold */
    crate: { box: [-36, -66, 72, 72], k: 1.6, draw(c) {
      for (let i = 0; i < 5; i++) { const x = -22 + i * 11, h = 24 + (i * 7) % 11; rr(c, x - 4, -32 - h * 0.7, 8, 26, 2, [RED, '#18a58c', AMBER, RED, '#5a7ae0'][i]); poly(c, [[x - 6, -32 - h * 0.7], [x + 6, -32 - h * 0.7], [x, -43 - h * 0.7]], CREAM); } rr(c, -30, -34, 60, 32, 3, '#a8622e'); for (const y of [-26, -13]) line(c, [[-28, y], [28, y]], 2, '#7a4020'); rr(c, -30, -34, 7, 32, 2, '#c98244'); rr(c, 23, -34, 7, 32, 2, '#c98244'); c.save(); c.translate(0, -18); c.rotate(Math.PI / 4); rr(c, -9, -9, 18, 18, 1, RED); c.restore(); han(c, '福', 0, -17, 14, GOLD);
    } },
    /* An old plum tree. The blossom is cut apart so that the wind can move it. */
    oldplum: { box: [-66, -150, 132, 158], k: 1.5, draw(c) {
      const w = '#4a2a34', l = '#6d4350'; ell(c, 0, -4, 44, 9, '#5a4a52'); ell(c, 0, -6, 38, 7, '#74626a'); curve(c, [-4, -4, 16, -44, -6, -84], 19, w); curve(c, [-7, -8, 11, -44, -9, -78], 4, l); curve(c, [2, -52, 34, -70, 48, -112], 9, w); curve(c, [-2, -66, -36, -84, -46, -118], 9, w); curve(c, [-6, -82, 2, -112, 10, -140], 7, w); curve(c, [30, -78, 50, -80, 58, -92], 5, w); circ(c, 4, -38, 4, l); arc(c, 4, -38, 2, 0, TAU, 1, w);
    } },
    bloom: { box: [-52, -40, 104, 80], k: 1.6, edge: 1.4, draw(c) {
      const r = PN.makeRng(21), P = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()); P.push([Math.cos(a) * d * 40, Math.sin(a) * d * 27, 6 + r() * 3.4]); } P.sort((a, b) => a[1] - b[1]); ell(c, 0, 2, 38, 24, '#c9486f'); P.forEach(([x, y, s], i) => blossom(c, x, y, s, ['#ff7fa6', '#ffa3be', '#ffd6e2', '#f0608c'][i % 4]));
    } },
    /* A rack of paper pinwheels. The wheels spin on their own. */
    rack: { box: [-46, -112, 92, 118], k: 1.4, draw(c) { for (const x of [-36, 36]) rr(c, x - 3, -108, 6, 108, 2, '#8f3a2c'); for (const y of [-100, -58]) rr(c, -40, y - 3, 80, 6, 2, '#a8622e'); for (const x of [-36, 36]) line(c, [[x, -2], [x * 1.2, -2]], 6, '#6b2a24'); for (const [x, y] of [[-22, -80], [22, -80], [0, -38], [-26, -34], [26, -34]]) line(c, [[x, y], [x, y - 20]], 2, CREAM); } },
    vane: { box: [-19, -19, 38, 38], k: 2, edge: 1.4, draw(c) { for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); poly(c, [[0, 0], [0, -17], [12, -12]], [RED, GOLD, '#18a58c', '#ff7fa6'][i]); poly(c, [[0, 0], [12, -12], [6, -3]], [DEEP, AMBER, '#0f7a68', '#d9587e'][i]); c.restore(); } circ(c, 0, 0, 3, CREAM); } },
    /* A tall festival flag on a pole */
    pole: { box: [-14, -168, 46, 174], k: 1.4, draw(c) { line(c, [[0, -4], [0, -158]], 5, '#8a5a28'); rr(c, -11, -10, 22, 10, 2, '#6b2a24'); line(c, [[-4, -150], [28, -150]], 3.5, '#8a5a28'); circ(c, 0, -161, 5, GOLD); } },
    flag: { box: [-13, -2, 26, 104], k: 1.7, edge: 1.4, draw(c) { c.fillStyle = RED; c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.lineTo(11, 86); c.lineTo(0, 98); c.lineTo(-11, 86); c.closePath(); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.6; c.strokeRect(-8, 4, 16, 78); ['新', '春', '大', '吉'].forEach((s, i) => han(c, s, 0, 14 + i * 19, 14, GOLD)); } },
    /* Lanterns and paper pennants on a line, hung along the far wall */
    garland: { box: [-152, -8, 304, 78], k: 1.3, edge: 1.4, draw(c) {
      const y = (x) => 34 * (1 - (x / 150) * (x / 150)); c.strokeStyle = '#6b2a24'; c.lineWidth = 2.4; c.beginPath(); for (let x = -150; x <= 150; x += 10) c.lineTo(x, y(x)); c.stroke();
      for (let i = -6; i <= 6; i++) { const x = i * 22; if (i % 3) { c.save(); c.translate(x, y(x)); poly(c, [[-7, 0], [7, 0], [5, 15], [0, 11], [-5, 15]], [GOLD, '#18a58c', '#ff7fa6', CREAM][(i + 8) % 4]); c.restore(); } else { const b = y(x); line(c, [[x, b], [x, b + 5]], 1.6, INK); ell(c, x, b + 15, 11, 10, '#ff5038'); ell(c, x, b + 15, 5, 10, '#ff9a4a'); rr(c, x - 5, b + 4, 10, 3, 1, GOLD); rr(c, x - 5, b + 23, 10, 3, 1, GOLD); line(c, [[x, b + 26], [x, b + 32]], 2, GOLD); } }
    } },
    /* The four that do something when she steps on them */
    r_drum: { box: [-42, -72, 84, 80], k: 2.2, draw(c) {
      line(c, [[-26, -16], [-32, -2]], 6, '#7a2f18'); line(c, [[26, -16], [32, -2]], 6, '#7a2f18'); c.fillStyle = RED; c.beginPath(); c.moveTo(-32, -46); c.quadraticCurveTo(-42, -26, -28, -8); c.lineTo(28, -8); c.quadraticCurveTo(42, -26, 32, -46); c.fill();
      ell(c, 0, -46, 33, 15, '#ffe6b8'); c.strokeStyle = AMBER; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -46, 20, 8.5, 0, 0, TAU); c.stroke(); circ(c, 0, -46, 4, RED); for (let i = -3; i <= 3; i++) circ(c, i * 9.6, -33 + (9 - i * i) * 0.45, 2.4, GOLD); line(c, [[-16, -66], [2, -49]], 4, CREAM); line(c, [[24, -67], [8, -50]], 4, CREAM);
    } },
    r_stall: { box: [-40, -76, 80, 84], k: 2.2, draw(c) {
      for (let i = 0; i < 4; i++) { rr(c, -28 + i * 14.5, -62 + (i % 2) * 5, 12, 30, 3, [RED, '#18a58c', GOLD, '#8c3fc2'][i]); ell(c, -22 + i * 14.5, -61 + (i % 2) * 5, 5.4, 2.6, INK); }
      rr(c, -32, -40, 64, 38, 5, '#ffb52e'); c.fillStyle = RED; c.fillRect(-32, -30, 64, 18); han(c, '煙火', 0, -20.5, 17, CREAM);
    } },
    r_bowl: { box: [-42, -70, 84, 78], k: 2.2, draw(c) {
      for (const [x, y] of [[-16, -42], [0, -47], [16, -42], [-8, -52], [9, -53], [0, -59]]) { circ(c, x, y, 7.5, GOLD); arc(c, x, y, 5, 0, TAU, 1.4, AMBER); c.fillStyle = AMBER; c.fillRect(x - 1.8, y - 1.8, 3.6, 3.6); }
      c.fillStyle = '#c4161c'; c.beginPath(); c.moveTo(-34, -40); c.quadraticCurveTo(-34, -6, 0, -4); c.quadraticCurveTo(34, -6, 34, -40); c.fill(); rr(c, -37, -44, 74, 8, 4, GOLD); han(c, '寶', 0, -21, 23, '#ffe27a'); rr(c, -16, -7, 32, 7, 2, AMBER);
    } },
    r_lamp: { box: [-34, -84, 68, 92], k: 2.2, draw(c) {
      ell(c, 0, -3, 22, 5, '#4a2a34'); c.fillStyle = '#ff8a3a'; c.beginPath(); c.moveTo(-15, -14); c.lineTo(15, -14); c.quadraticCurveTo(32, -48, 22, -68); c.quadraticCurveTo(0, -84, -22, -68); c.quadraticCurveTo(-32, -48, -15, -14); c.fill(); ell(c, 0, -32, 13, 18, '#ffd27a'); han(c, '願', 0, -52, 21, DEEP); rr(c, -16, -17, 32, 5, 2, AMBER); poly(c, [[-5, -12], [5, -12], [0, -24]], '#fff0a8');
    } }
  };
  /* Loose pieces that hang on a thing and move: [sprite, dx, dy, how, scale].
     sway: leans with the wind. spin: turns with it. nod: rides up and down a little. */
  /* These carry writing, so they are never turned over: written characters would read backwards. tests/marks.test.js keeps the list whole. */
  PN.LETTERED = new Set(['gate', 'censer', 'rabbitlamp', 'booth', 'crate', 'pole', 'flag', 'stage', 'screen', 'riddlepost', 'rockets', 'noodle', 'doll', 'shutter', 'float', 'dinner', 'boat', 'hut', 'altar', 'wardrum', 'jar']);
  PN.MOVING = {
    oldplum: [['bloom', -46, -120, 'nod', 0.9], ['bloom', 48, -114, 'nod', 0.95], ['bloom', 8, -146, 'nod', 1], ['bloom', 2, -108, 'nod', 0.72]],
    rack: [['vane', -22, -100, 'spin', 1], ['vane', 22, -100, 'spin', 0.9], ['vane', 0, -58, 'spin', 1.1], ['vane', -26, -54, 'spin', 0.8], ['vane', 26, -54, 'spin', 0.85]],
    pole: [['flag', 16, -148, 'sway', 1]], garland: []
  };
  /* What stands where, by look. Along the walls, out of the way of the fight. */
  PN.SCENERY = [
    [['gate', 0, -712], ['guard', -205, -690], ['guard', 205, -690, -1], ['censer', -450, -700], ['censer', 450, -700], ['bamboo', -700, -420], ['bamboo', 704, -420], ['bamboo', -704, 130], ['bamboo', 700, 130], ['guard', -260, 734], ['guard', 260, 734, -1], ['booth', -310, -704], ['crate', -385, -676], ['booth', 330, -704], ['oldplum', -640, -676], ['oldplum', 640, -676, -1], ['pole', -120, -690], ['pole', 118, -690], ['rack', -704, -60], ['rack', 704, -90], ['crate', 712, 330], ['garland', -450, -806], ['garland', 450, -806]],
    [['umbrella', -430, -690], ['umbrella', 430, -690], ['plum', -160, -706], ['plum', 160, -706, -1], ['vase', 0, -700], ['plum', -690, -130], ['plum', 690, -130, -1], ['umbrella', -690, 440], ['umbrella', 690, 440], ['vase', -160, 734], ['vase', 160, 734], ['booth', -300, -704], ['booth', 300, -704], ['crate', -375, -678], ['rack', -560, -690], ['oldplum', 620, -672, -1], ['pole', -75, -692], ['pole', 73, -692], ['rack', 704, 180], ['crate', -708, 180], ['garland', -450, -806], ['garland', -150, -806], ['garland', 150, -806], ['garland', 450, -806]],
    [['gate', 0, -712], ['rabbitlamp', -215, -690], ['rabbitlamp', 215, -690, -1], ['lotus', -440, -690], ['lotus', 440, -690], ['rabbitlamp', -690, -140], ['rabbitlamp', 690, -140, -1], ['lotus', -690, 160], ['lotus', 690, 160], ['plum', -690, 470], ['plum', 690, 470, -1], ['lotus', -170, 734], ['lotus', 170, 734], ['booth', -320, -704], ['booth', 330, -704], ['oldplum', -620, -672], ['oldplum', 620, -672, -1], ['pole', -120, -690], ['pole', 118, -690], ['rack', 704, 320], ['rack', -704, 320], ['garland', -450, -806], ['garland', 450, -806]],
    [['gate', 0, -712], ['ingots', -215, -690], ['ingots', 215, -690], ['vase', -440, -696], ['vase', 440, -696], ['plum', -690, -130], ['plum', 690, -130, -1], ['ingots', -690, 170], ['ingots', 690, 170], ['bamboo', -700, 470], ['bamboo', 700, 470], ['ingots', -170, 734], ['ingots', 170, 734], ['booth', -325, -704], ['crate', -395, -676], ['booth', 330, -704], ['oldplum', -620, -672], ['oldplum', 620, -672, -1], ['pole', -120, -690], ['pole', 118, -690], ['rack', -704, 320], ['rack', 704, 320], ['garland', -450, -806], ['garland', 450, -806]]
  ];
})();
