/* 劈哩啪年 V3: what goes into the sprite sheet for 小龍 (his frames, his spear, the seal, the pillar) and the pictures on his
   cards and buttons. He himself is drawn in boyfig.js; how his moves look is in boyfx.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, { circ, ell, poly, line, curve, rr } = PN.draw, { CREAM, INK, RED, DEEP, GOLD, AMBER } = PN.INK, TEAL = '#1fa3a8', JADE = '#7ff0dc', STONE = '#8d9db2', PALE = '#d6e2f0', DARK = '#4a5870';
  const mine = (o) => /^boy_/.test(o || ''), han = (c, s, x, y, z, f) => { c.fillStyle = f; c.font = `900 ${z}px "GoRound TC",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const kid = PN.paintKid; PN.paintKid = function (c, step, outfit) { return mine(outfit) ? PN.paintBoy(c, ['r1', 's0', 'r5'][step + 1], outfit) : kid.call(this, c, step, outfit); };

  /* A stone pillar with a dragon wound round it; its foot at (0, 0) */
  const pillar = (c) => {
    rr(c, -34, -12, 68, 14, 4, DARK); rr(c, -29, -20, 58, 10, 3, STONE); rr(c, -19, -112, 38, 94, 4, STONE); rr(c, -19, -112, 11, 94, 4, PALE); rr(c, 9, -112, 10, 94, 4, DARK); rr(c, -28, -124, 56, 14, 4, STONE); rr(c, -28, -124, 56, 5, 2, PALE); rr(c, -23, -131, 46, 8, 3, GOLD);
    for (const [y, d] of [[-34, 1], [-60, 1], [-86, 1]]) { c.save(); for (const [w, f] of [[17, '#0f5f66'], [13, TEAL], [4.5, JADE]]) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, y + 9); c.quadraticCurveTo(0, y + 8 - d * 4, 24, y - 8); c.stroke(); } for (let i = 0; i < 5; i++) poly(c, [[-18 + i * 9, y + 1 - i * 3], [-12 + i * 9, y - 1 - i * 3], [-16 + i * 9, y - 9 - i * 3]], GOLD); c.restore(); }
    circ(c, 15, -101, 14, '#0f5f66'); circ(c, 15, -101, 11.5, TEAL); ell(c, 26, -97, 11, 7.5, TEAL); poly(c, [[6, -111], [0, -128], [13, -113]], GOLD); poly(c, [[17, -113], [18, -130], [25, -110]], GOLD); circ(c, 19, -103, 4.2, '#fff'); circ(c, 20, -103, 2.3, INK); curve(c, [22, -92, 29, -90, 36, -95], 2, INK); circ(c, 33, -99, 1.5, INK); curve(c, [33, -95, 44, -100, 42, -110], 2.4, GOLD);
  };
  /* The seal he leaves: a red stamp, the corners worn */
  const seal = (c) => { rr(c, -9, -9, 18, 18, 4, '#d8261f'); c.strokeStyle = '#ffd98a'; c.lineWidth = 1.5; c.strokeRect(-6.6, -6.6, 13.2, 13.2); han(c, '龍', 0, 0.8, 11.5, '#fff0b8'); };
  const pearl = (c) => { circ(c, 0, 0, 17, '#0f7f86'); circ(c, 0, 0, 14.5, '#35c9c4'); circ(c, -2, -3, 10, '#a8fff0'); circ(c, -4, -6, 4.4, '#fff'); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; curve(c, [Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a + 0.5) * 24, Math.sin(a + 0.5) * 24, Math.cos(a + 1) * 19, Math.sin(a + 1) * 19], 5, i ? GOLD : '#ff8a2a'); } };

  const extra = PN.extra3; PN.extra3 = (T) => {
    extra(T); const { cut, word } = T, o = PN.wornBoy; if (o) { for (const k of PN.BOY_POSES) cut('hero~' + k, PN.BOY_BOX, 2, 1.6, (c) => PN.paintBoy(c, k, o)); cut('spear', PN.SPEAR_BOX, 2.4, 1.6, (c) => PN.paintSpear(c, o)); cut('pillar', [-50, -138, 100, 146], 1.9, 3, pillar); cut('sealed', [-12, -12, 24, 24], 2.4, 1.6, seal, '#5a0f14'); cut('pearl', [-27, -27, 54, 54], 2.2, 2, pearl); }
    word('w_pearl', PN.t3('w_pearl'), 38, '#e6fffb', '#0f6f78'); word('w_pillar', PN.t3('w_pillar'), 38, '#f2f8ff', '#33476e'); word('w_cloud', PN.t3('w_cloud'), 36, '#e6fffb', '#0f6f78'); word('w_dragons', PN.t3('w_dragons'), 46, '#fff6c8', '#a3260f');
  };

  /* ---- cards and buttons ---- in a box 64 wide around (0, 0) */
  const small = (c, s, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(c); c.restore(); }, face = (f) => (c) => { c.save(); c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.clip(); f(c); c.restore(); }, spear = (c) => PN.paintSpear(c, 'boy_red'), plus = (c) => { circ(c, 19, 18, 11, '#2f9e4f'); line(c, [[19, 24], [19, 12]], 3.6, CREAM); line(c, [[13.6, 17], [19, 11.6], [24.4, 17]], 3.6, CREAM); };
  const puff = (c, x, y, s, f) => { for (const [a, b, r] of [[-11, 2, 8], [0, -3, 11], [12, 2, 8], [0, 5, 9]]) circ(c, x + a * s, y + b * s, r * s, f); };
  const dragon = (c, s) => { c.save(); c.scale(s, s); for (const [w, f] of [[13, '#a8541a'], [9.5, GOLD], [3, '#fff3b8']]) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 20, 0.5, 5.3); c.stroke(); } c.translate(13, -17); c.rotate(0.5); circ(c, 0, 0, 10, GOLD); ell(c, 9, 3, 8, 5.4, '#ffdf7a'); poly(c, [[-6, -7], [-10, -18], [0, -9]], RED); poly(c, [[1, -8], [3, -19], [7, -7]], RED); circ(c, 2, -2, 3.2, '#fff'); circ(c, 3, -2, 1.8, INK); circ(c, 14, 1, 1.3, INK); c.restore(); };
  const D3 = PN.draw3; for (const k of ['hero_smith', 'hammer', 'splash', 'anvil', 'charge', 'iron', 'chain', 'bellows', 'ladle']) delete D3[k];
  Object.assign(D3, {
    hero_girl: face((c) => { circ(c, 0, 0, 31, '#fbd77e'); c.scale(1.35, 1.35); c.translate(-1, 46); kid(c, 0, 'mask_red'); }), hero_boy: face((c) => { circ(c, 0, 0, 31, '#8fd3e8'); c.scale(1.02, 1.02); c.translate(-2, 48); PN.paintBoy(c, 's0', 'boy_red'); }),
    spear: (c) => { curve(c, [-27, -6, -22, -28, 4, -29], 4, '#9fe8ff'); curve(c, [27, 8, 22, 29, -4, 29], 4, '#9fe8ff'); small(c, 0.84, -15, 13, -0.72, spear); }, pearl: (c) => { for (const y of [-9, 2, 13]) line(c, [[-30, y + 6], [-12, y]], 3.6, JADE); small(c, 1.1, 6, 0, 0, pearl); }, pillar: (c) => small(c, 0.43, -2, 29, 0, pillar),
    cloudstep: (c) => { puff(c, -9, 17, 1.3, '#bdeee8'); puff(c, 13, 19, 1, '#e6fffb'); for (const [y, l] of [[-18, 20], [-6, 28], [6, 16]]) line(c, [[-28, y], [-28 + l, y]], 4.4, '#9fe8ff'); poly(c, [[2, -24], [28, -7], [2, 9], [10, -7]], GOLD); poly(c, [[6, -17], [23, -7], [6, 3], [12, -7]], '#fff3b8'); }, dragons: (c) => dragon(c, 1.1),
    // His limb of the tree
    coal: (c) => { small(c, 1.9, 0, 0, 0, seal); }, steel: (c) => { for (const r of [28, 19]) { c.strokeStyle = r > 20 ? GOLD : '#9fd0ff'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 12, r, r * 0.5, 0, 0, TAU); c.stroke(); } small(c, 0.72, -12, 9, -0.5, spear); }, spark: (c) => { small(c, 1.5, -5, -4, 0, seal); plus(c); },
    tempo: (c) => { for (const y of [-14, 0, 14]) small(c, 0.62, -10, y, 0, spear); }, daze: (c) => { small(c, 0.36, 0, 30, 0, pillar); for (const x of [-20, 20]) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? 4 : 9; p.push([x + Math.cos(a) * r, -14 + Math.sin(a) * r]); } poly(c, p, GOLD); } },
    encore: (c) => { curve(c, [-27, -4, -20, -27, 5, -28], 4.4, '#9fe8ff'); curve(c, [27, 4, 20, 27, -5, 28], 4.4, GOLD); small(c, 0.62, -12, 8, -0.72, spear); small(c, 0.62, 12, -8, 2.42, spear); }, steps: (c) => { for (const [x, y] of [[-17, 18], [1, 2], [18, -14]]) small(c, 0.95, x, y, -0.3, seal); }
  });
  PN.icons3 = Object.keys(D3);
})();
