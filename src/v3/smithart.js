/* 劈哩啪年 V3: pictures of 阿鐵 and his tools, in the same cut paper as everything else. He is drawn around his feet, facing
   right. His hammer is a picture of its own, so that it can swing; see smithfx.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, { circ, ell, poly, line, curve, rr } = PN.draw, { CREAM, INK, RED, DEEP, GOLD, AMBER } = PN.INK;
  const SKIN = '#e9ab7c', SHADE = '#c98456', HAIR = '#241a28', STEEL = '#8d9db2', PALE = '#cfdbe8', DARK = '#4a5870', HIDE = '#7a4426', HOT = '#ff8a24';
  const BAND = { smith_red: [RED, DEEP], smith_blue: ['#2b7fc4', '#1b4f94'], smith_gold: ['#ffb52e', '#e8622a'] };

  /* Broad where she is small: bare arms, a leather apron, a topknot and a cloth in the colour of the lion he follows */
  PN.paintSmith = function (c, step, outfit) {
    const f = step * 5, [cloth, deep] = BAND[outfit] || BAND.smith_red;
    line(c, [[-14, -58], [-24 - f * 0.4, -62 + f * 0.5], [-30, -56]], 4.4, cloth); line(c, [[-14, -57], [-24, -52 - f * 0.4]], 4, deep);
    line(c, [[-6, -18], [-7.5 - f, -4]], 10, '#33415e'); line(c, [[6, -18], [7.5 + f, -4]], 10, '#33415e'); ell(c, -6.5 - f, -2, 7, 4, INK); ell(c, 9 + f, -2, 7, 4, INK); for (const s of [-1, 1]) line(c, [[s * 7 + s * f - 4, -8], [s * 7 + s * f + 4, -8]], 2.4, cloth);
    line(c, [[-15, -39], [-22, -29], [-19, -20 + f * 0.5]], 9.6, SHADE); rr(c, -24, -25 + f * 0.5, 10, 6, 2, DARK); circ(c, -18.5, -16 + f * 0.5, 5, SKIN);
    c.fillStyle = SKIN; c.beginPath(); c.moveTo(-18, -42); c.quadraticCurveTo(0, -50, 18, -42); c.quadraticCurveTo(17, -26, 12, -16); c.lineTo(-12, -16); c.quadraticCurveTo(-17, -26, -18, -42); c.fill();
    c.fillStyle = HIDE; c.beginPath(); c.moveTo(-9, -40); c.lineTo(10, -40); c.quadraticCurveTo(13, -30, 15, -11); c.quadraticCurveTo(0, -6, -14, -11); c.quadraticCurveTo(-13, -30, -9, -40); c.fill(); line(c, [[-9, -40], [-13, -46]], 3, HIDE); line(c, [[10, -40], [13, -46]], 3, HIDE);
    rr(c, -14, -25, 29, 6, 2, cloth); circ(c, 1, -22, 4.4, GOLD); circ(c, 1, -22, 2, AMBER); for (const [x, y] of [[-5, -33], [6, -35], [8, -15], [-7, -14]]) circ(c, x, y, 1.1, '#ffb04a'); line(c, [[-6, -12], [7, -12]], 1.6, '#a8683a');
    circ(c, 0, -70, 6.4, HAIR); rr(c, -4, -68, 8, 4, 1.5, cloth); circ(c, 0, -56, 14, HAIR); ell(c, 1.5, -53, 11.6, 11, SKIN); circ(c, -10.5, -53, 3, SHADE);
    c.fillStyle = HAIR; c.beginPath(); c.moveTo(-9, -50); c.quadraticCurveTo(-7, -40, 2, -40); c.quadraticCurveTo(12, -40, 13, -50); c.quadraticCurveTo(8, -46, 2, -46.5); c.quadraticCurveTo(-5, -46, -9, -50); c.fill();
    c.fillStyle = cloth; c.beginPath(); c.moveTo(-14, -60); c.quadraticCurveTo(1, -68, 15, -59); c.lineTo(14.5, -54.6); c.quadraticCurveTo(1, -62, -14, -55); c.fill(); circ(c, 2, -61.6, 2.4, GOLD);
    for (const x of [-3, 7]) { ell(c, x, -52, 2, 2.6, INK); circ(c, x + 0.7, -53, 0.8, '#fff'); } line(c, [[-6.5, -56.6], [-0.6, -55]], 2.6, HAIR); line(c, [[4.4, -55], [10.4, -56.8]], 2.6, HAIR); curve(c, [-0.5, -44.4, 3, -42, 6.5, -45], 1.8, CREAM); line(c, [[9.5, -50], [11.5, -46.8]], 1.3, SHADE);
  };
  const kid = PN.paintKid; PN.paintKid = function (c, step, outfit) { return BAND[outfit] ? PN.paintSmith(c, step, outfit) : kid.call(this, c, step, outfit); };

  /* The end of the handle is at (0, 0); the head is up */
  const hammer = (c) => {
    line(c, [[0, 2], [0, -46]], 6, HIDE); line(c, [[-1.2, 0], [-1.2, -44]], 1.6, '#b57a48'); for (const y of [-2, -7, -12]) line(c, [[-3, y], [3, y - 2]], 2, RED); circ(c, 0, 3, 3.6, GOLD);
    rr(c, -21, -68, 42, 24, 4, DARK); rr(c, -21, -68, 42, 15, 4, STEEL); rr(c, -17, -66, 34, 4, 2, PALE); rr(c, -26, -70, 8, 28, 3, HOT); rr(c, 18, -70, 8, 28, 3, HOT); rr(c, -26, -67, 4, 20, 2, '#ffe08a'); rr(c, 22, -67, 4, 20, 2, '#ffe08a'); rr(c, -5, -70, 10, 28, 2, GOLD); circ(c, 0, -56, 3, DEEP);
  };
  const anvil = (c) => {
    c.fillStyle = DARK; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-10, -10, -13, -24); c.lineTo(13, -24); c.quadraticCurveTo(10, -10, 26, 0); c.fill(); rr(c, -30, -4, 60, 8, 3, '#36425a');
    c.fillStyle = STEEL; c.beginPath(); c.moveTo(-56, -46); c.quadraticCurveTo(-30, -26, -18, -22); c.lineTo(30, -22); c.lineTo(36, -46); c.fill(); rr(c, -34, -52, 74, 12, 3, PALE); poly(c, [[-34, -52], [-60, -47], [-34, -40]], PALE); rr(c, -30, -50, 64, 3, 1, '#fff'); rr(c, -12, -38, 26, 14, 2, RED); c.fillStyle = GOLD; c.font = '900 13px "GoRound TC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('鐵', 1, -30.6);
  };
  const ball = (hot) => (c) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; poly(c, [[Math.cos(a - 0.22) * 14, Math.sin(a - 0.22) * 14], [Math.cos(a + 0.22) * 14, Math.sin(a + 0.22) * 14], [Math.cos(a) * 23, Math.sin(a) * 23]], hot ? '#ffd45e' : PALE); } circ(c, 0, 0, 16, hot ? '#d8401c' : DARK); circ(c, -2, -2, 12.5, hot ? HOT : STEEL); circ(c, -5, -6, 4.4, hot ? '#fff0b0' : PALE); };

  const extra = PN.extra3; PN.extra3 = (T) => {
    extra(T); const { cut, word } = T; cut('hammer', [-31, -75, 62, 85], 2.6, 2.4, hammer); cut('anvil', [-64, -58, 110, 66], 2.2, 3, anvil); cut('ball0', [-26, -26, 52, 52], 2.2, 1.8, ball(false)); cut('ball1', [-26, -26, 52, 52], 2.2, 1.8, ball(true)); cut('link', [-6, -4, 12, 8], 2.6, 1, (c) => { c.strokeStyle = PALE; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, 0, 4, 2.3, 0, 0, TAU); c.stroke(); }, '#1c2436');
    word('w_splash', PN.t3('w_splash'), 38, '#fff0b8', '#a33a0c'); word('w_anvil', PN.t3('w_anvil'), 38, '#f2f8ff', '#33476e'); word('w_charge', PN.t3('w_charge'), 36, '#f2f8ff', '#33476e'); word('w_iron', PN.t3('w_iron'), 52, '#fff6c8', '#a33a0c');
  };

  /* ---- cards and buttons ---- in a box 64 wide around (0, 0) */
  const small = (c, s, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(c); c.restore(); }, drop = (c, x, y, r) => { ell(c, x, y, r, r * 0.55, '#c8340f'); ell(c, x, y - 1, r * 0.78, r * 0.38, HOT); ell(c, x - r * 0.15, y - 2, r * 0.42, r * 0.18, '#fff0b0'); };
  const tree = (c, x, y, r) => { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.34, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r + Math.abs(i - 4) * 2.4; curve(c, [x, y, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.95, ex, ey], 3.4, i % 2 ? HOT : GOLD); circ(c, ex, ey, 3.2, '#fff3b8'); } };
  const face = (f) => (c) => { c.save(); c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.clip(); f(c); c.restore(); };
  Object.assign(PN.draw3, {
    hero_girl: face((c) => { circ(c, 0, 0, 31, '#fbd77e'); c.scale(1.35, 1.35); c.translate(-1, 46); kid(c, 0, 'mask_red'); }), hero_smith: face((c) => { circ(c, 0, 0, 31, '#9fb6d4'); c.scale(1.35, 1.35); c.translate(-1, 56); PN.paintSmith(c, 0, 'smith_red'); }),
    hammer: (c) => { small(c, 0.86, -17, 24, 0.62, hammer); for (const [x, y] of [[21, 20], [27, 9], [10, 27]]) circ(c, x, y, 2.6, GOLD); },
    splash: (c) => { for (const [x, y, r] of [[-14, 18, 13], [12, 22, 15], [4, 8, 9]]) drop(c, x, y, r); for (const [a, l] of [[-2.3, 26], [-1.75, 32], [-1.2, 30], [-0.7, 24]]) { curve(c, [-2, 10, Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.8, Math.cos(a) * l, Math.sin(a) * l], 6, HOT); circ(c, Math.cos(a) * l, Math.sin(a) * l, 4.6, '#ffe08a'); } },
    anvil: (c) => { for (const x of [-20, 0, 20]) line(c, [[x, -30], [x, -16 - Math.abs(x) * 0.2]], 3.4, '#9fd0ff'); small(c, 0.62, 4, 22, 0, anvil); line(c, [[-28, 27], [28, 27]], 3, GOLD); },
    charge: (c) => { for (const y of [-16, 0, 16]) line(c, [[-30, y], [-14, y]], 4.4, '#9fd0ff'); poly(c, [[-8, -24], [28, 0], [-8, 24], [2, 0]], STEEL); poly(c, [[-2, -15], [22, 0], [-2, 15], [6, 0]], PALE); circ(c, 25, 0, 5, HOT); },
    iron: (c) => { drop(c, 0, 25, 15); tree(c, 0, 20, 40); }, flower: (c) => { drop(c, 0, 25, 13); tree(c, 0, 20, 36); }, pool: (c) => { drop(c, 0, 4, 28); drop(c, -16, 22, 10); drop(c, 18, 22, 8); },
    chain: (c) => { for (let i = 0; i < 4; i++) { c.save(); c.translate(-25 + i * 8, -23 + i * 7); c.rotate(0.72); c.strokeStyle = PALE; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 5.4, 3, 0, 0, TAU); c.stroke(); c.restore(); } small(c, 0.95, 10, 9, 0, ball(false)); },
    bellows: (c) => { poly(c, [[-26, -20], [8, -8], [8, 8], [-26, 20]], HIDE); for (const x of [-20, -11, -2]) line(c, [[x, -18 + (x + 26) * 0.35], [x, 18 - (x + 26) * 0.35]], 2.6, '#c98244'); rr(c, -29, -23, 6, 46, 2, GOLD); rr(c, 7, -5, 12, 10, 2, STEEL); for (const y of [-9, 0, 9]) curve(c, [20, y * 0.5, 25, y - 3, 31, y], 3.4, HOT); },
    // His limb of the tree
    coal: (c) => { drop(c, 0, 12, 26); for (const [x, s] of [[-13, 1.1], [3, 1.6], [16, 1]]) { curve(c, [x, 14, x - 7 * s, 2, x, -18 * s], 7 * s, HOT); circ(c, x, 6, 3.4 * s, '#ffe08a'); } }, steel: (c) => { for (const r of [28, 19]) { c.strokeStyle = r > 20 ? GOLD : '#9fd0ff'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 14, r, r * 0.5, 0, 0, TAU); c.stroke(); } small(c, 0.68, 0, 6, Math.PI, hammer); }, spark: (c) => { drop(c, 0, 26, 11); tree(c, 0, 22, 34); circ(c, 19, 18, 11, '#2f9e4f'); line(c, [[19, 24], [19, 12]], 3.6, CREAM); line(c, [[13.6, 17], [19, 11.6], [24.4, 17]], 3.6, CREAM); },
    tempo: (c) => { small(c, 0.7, -15, 22, 0.5, hammer); for (const r of [17, 25, 33]) { c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(-16, 16, r + 14, -1.0, -0.35); c.stroke(); } }, daze: (c) => { small(c, 0.62, 4, 26, 0, anvil); for (const x of [-18, 0, 18]) { poly(c, [[x, -28], [x + 3, -21], [x + 10, -20], [x + 4.5, -15.5], [x + 6, -8], [x, -12], [x - 6, -8], [x - 4.5, -15.5], [x - 10, -20], [x - 3, -21]], GOLD); } }, encore: (c) => { small(c, 0.66, -13, 26, -0.25, hammer); small(c, 0.66, 14, 26, 0.35, hammer); }, steps: (c) => { for (const [x, y, r] of [[-17, 20, 10], [1, 6, 11], [18, -9, 12]]) { drop(c, x, y, r); tree(c, x, y - 2, r * 1.35); } },
    ladle: (c) => { line(c, [[-2, 4], [24, -24]], 5, HIDE); c.fillStyle = DARK; c.beginPath(); c.arc(-9, 6, 18, 0, Math.PI); c.fill(); ell(c, -9, 6, 18, 6, STEEL); ell(c, -9, 6, 14, 4, HOT); ell(c, -11, 5, 7, 2, '#fff0b0'); curve(c, [-25, 8, -30, 14, -28, 24], 5, HOT); circ(c, -28, 26, 3.6, '#ffe08a'); }
  });
  PN.icons3 = Object.keys(PN.draw3);
})();
