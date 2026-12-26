/* What the tasks and surprises of data/nights.js look like: the props, their light, and the marks that lead her to them.
   Sprites join the shared sheet through PN.THINGS; drawing happens inside the renderer's own passes. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), { circ, ell, poly, line, curve, rr } = PN.draw, { CREAM, INK, RED, DEEP, GOLD, AMBER } = PN.INK;
  const han = (c, s, x, y, size, f) => { c.fillStyle = f; c.font = `900 ${size}px "GoRound TC",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  const ingot = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-22, -16); c.quadraticCurveTo(0, -6, 22, -16); c.quadraticCurveTo(20, 0, 11, 0); c.lineTo(-11, 0); c.quadraticCurveTo(-20, 0, -22, -16); c.fill(); ell(c, 0, -12, 10, 8, '#ffe99a'); curve(c, [-14, -5, 0, 0, 14, -5], 2, AMBER); ell(c, -3, -15, 3, 1.6, '#fff'); c.restore(); };

  Object.assign(PN.THINGS, {
    /* The earth god's chair: tiled roof, curtains, the little god inside, carrying poles */
    sedan: { box: [-78, -128, 156, 134], k: 1.9, edge: 2.6, draw(c) {
      for (const y of [-26, -18]) line(c, [[-72, y], [72, y]], 5, '#8a4a24'); for (const s of [-1, 1]) { circ(c, s * 72, -26, 4, GOLD); circ(c, s * 72, -18, 4, GOLD); }
      rr(c, -36, -84, 72, 74, 4, DEEP); rr(c, -29, -78, 58, 54, 3, '#4a1420');
      ell(c, 0, -34, 18, 15, RED); circ(c, 0, -55, 13, '#ffd9b0'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-11, -52); c.quadraticCurveTo(0, -20, 11, -52); c.quadraticCurveTo(0, -44, -11, -52); c.fill(); rr(c, -14, -71, 28, 9, 3, GOLD); circ(c, 0, -73, 4, RED); for (const s of [-1, 1]) { circ(c, s * 5, -56, 1.8, INK); circ(c, s * 8.5, -51, 2.6, '#ff9d8a'); }
      for (const s of [-1, 1]) { c.fillStyle = RED; c.beginPath(); c.moveTo(s * 30, -80); c.lineTo(s * 9, -80); c.quadraticCurveTo(s * 14, -50, s * 27, -44); c.lineTo(s * 30, -26); c.closePath(); c.fill(); line(c, [[s * 27, -45], [s * 20, -46]], 4, GOLD); }
      rr(c, -38, -25, 76, 16, 3, RED); rr(c, -38, -25, 76, 4, 1, GOLD); for (let i = -3; i <= 3; i++) circ(c, i * 10, -14, 2.4, GOLD);
      for (let i = 0; i < 2; i++) for (let a = -46; a < 46; a += 11.5) rr(c, a, -98 + i * 9, 10.5, 12, [0, 0, 6, 6], ((a / 11.5 + i) | 0) % 2 ? '#1d8f86' : '#146a68'); rr(c, -50, -103, 100, 7, 3, GOLD); for (const s of [-1, 1]) { curve(c, [s * 46, -99, s * 62, -100, s * 63, -116], 6, GOLD); line(c, [[s * 50, -86], [s * 50, -70]], 2.4, RED); circ(c, s * 50, -70, 3.4, GOLD); }
      poly(c, [[-16, -103], [16, -103], [0, -118]], RED); circ(c, 0, -119, 5.5, GOLD);
    } },
    /* The bearers' feet, two drawings that take turns */
    feet0: { box: [-64, -14, 128, 20], k: 1.8, draw(c) { for (const x of [-56, -44, 44, 56]) ell(c, x + (x % 3 ? 3 : -2), -4 - (Math.abs(x) === 44 ? 4 : 0), 7, 4.5, INK); } },
    feet1: { box: [-64, -14, 128, 20], k: 1.8, draw(c) { for (const x of [-56, -44, 44, 56]) ell(c, x - 2, -4 - (Math.abs(x) === 56 ? 4 : 0), 7, 4.5, INK); } },
    /* A fire bowl to keep through New Year's Eve */
    brazier: { box: [-40, -70, 80, 78], k: 2, edge: 2.4, draw(c) {
      for (const s of [-1, 0, 1]) line(c, [[s * 15, -26], [s * 25, -2]], 6, '#6b2a24'); c.fillStyle = '#8f3a2c'; c.beginPath(); c.moveTo(-32, -52); c.quadraticCurveTo(-28, -18, 0, -16); c.quadraticCurveTo(28, -18, 32, -52); c.fill(); rr(c, -36, -57, 72, 9, 4, GOLD); han(c, '歲', 0, -34, 20, '#ffe27a'); for (const [x, a] of [[-14, 0.4], [2, -0.2], [15, -0.6]]) { c.save(); c.translate(x, -58); c.rotate(a); rr(c, -13, -4, 26, 8, 3, '#7a4a30'); circ(c, 12, 0, 3, '#c98a5a'); c.restore(); }
    } },
    ingot: { box: [-28, -30, 56, 36], k: 2.4, edge: 2, draw(c) { ingot(c, 0, 0, 1.05); } },
    /* The altar where the gold goes */
    altar: { box: [-70, -84, 140, 92], k: 1.8, edge: 2.6, draw(c) {
      rr(c, -58, -44, 116, 42, 4, RED); rr(c, -64, -52, 128, 11, 4, GOLD); for (const s of [-1, 1]) { rr(c, s * 52 - 6, -42, 12, 42, 2, DEEP); rr(c, s * 47 - 5, -76, 10, 25, 2, RED); poly(c, [[s * 47 - 5, -76], [s * 47 + 5, -76], [s * 47, -84]], '#ffdf7a'); } han(c, '財', 0, -22, 30, GOLD); for (const x of [-34, 34]) { circ(c, x, -22, 7, GOLD); c.fillStyle = DEEP; c.fillRect(x - 2, -24, 4, 4); } ell(c, 0, -53, 30, 6, '#fff0c8');
    } },
    /* A lantern waiting to be lit */
    node: { box: [-34, -84, 68, 90], k: 2, edge: 2.4, draw(c) {
      line(c, [[0, -2], [0, -26]], 5, '#8a4a24'); ell(c, 0, -3, 17, 5, '#6b2a24'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ell(c, Math.cos(a) * 17, -48 + Math.sin(a) * 17, 11, 7.5, i % 2 ? '#ff8fb0' : '#ffd0de', a); } circ(c, 0, -48, 17, '#fff3d9'); c.strokeStyle = GOLD; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -48, 15, 0, TAU); c.stroke(); for (const x of [-7, 0, 7]) line(c, [[x, -28], [x * 1.3, -14]], 2.2, RED);
    } }
  });

  // Copied as descriptors, like the methods in game/nights.js
  Object.defineProperties(PN.Renderer.prototype, Object.getOwnPropertyDescriptors({
    /* Everything of the task that stands in the yard */
    props(S) {
      const g = S.goal; if (!g) return; const L = this.propList || (this.propList = []); let n = 0; const add = (kind, x, y, q) => { if (!this.seen(x, y - 40, 110)) return; const o = L[n] || (L[n] = {}); n++; o.kind = kind; o.x = x; o.y = y; o.q = q; this.dark(x, y, kind === 'sedan' || kind === 'altar' ? 52 : kind === 'ingot' ? 18 : 26, 0.45); this.put(y, 11, o); };
      if (g.kind === 'escort') add('sedan', g.x, g.y, g); else if (g.kind === 'lamps') for (const q of g.lamps) add('brazier', q.x, q.y, q); else if (g.kind === 'gold') { add('altar', 0, 0, g); if (!g.done) for (const q of g.items) add('ingot', q.x, q.y, q); } else if (!g.done) for (let i = 0; i < g.pts.length; i++) { const q = g.pts[i]; add('node', q[0], q[1], i); }
    },
    prop(S, o, t) {
      const g = S.goal, q = o.q;
      if (o.kind === 'sedan') { const w = q.moving ? Math.abs(Math.sin(t * 9)) * 5 : 0, down = q.rest > 0; if (!down) this.sp('feet' + (q.moving ? (t * 9 / Math.PI | 0) % 2 : 0), o.x, o.y + 2, 1); this.sp('sedan', o.x, o.y + (down ? 6 : -6 - w), 1, down ? 0.12 : Math.sin(t * 9) * 0.03 * q.moving, down ? rgba(0.6, 0.55, 0.66, 1) : WHITE, 0, q.face); if (!g.done) this.gauge(o.x, o.y + 14, 84, down ? 1 - q.rest / 6 : q.hp / q.top, down ? [0.6, 0.6, 0.75] : [0.42, 0.86, 0.36]); }
      else if (o.kind === 'brazier') { this.sp('brazier', o.x, o.y + 4, 1, 0, q.fuel > 0 ? WHITE : rgba(0.5, 0.46, 0.6, 1)); if (!g.done) this.gauge(o.x, o.y + 14, 62, q.fuel, q.fuel > 0.35 ? [1, 0.72, 0.24] : [1, 0.3, 0.25]); }
      else if (o.kind === 'ingot') this.sp('ingot', o.x, o.y - Math.abs(Math.sin(t * 3 + o.x)) * 6, Math.min(1, q.age * 5) * 1.15);
      else if (o.kind === 'altar') { this.sp('altar', o.x, o.y + 6, 1); const n = Math.min(12, g.n * 0.6 | 0); for (let i = 0; i < n; i++) { const r = i < 5 ? 0 : i < 9 ? 1 : 2, k = i - [0, 5, 9][r], w = [5, 4, 3][r]; this.sp('ingot', o.x + (k - (w - 1) / 2) * 16, o.y - 44 - r * 11, 0.42); } }
      else { const lit = q < g.at, next = q === g.at; this.sp('node', o.x, o.y + 4, next ? 1.12 + 0.06 * Math.sin(t * 7) : 1, 0, lit || next ? WHITE : rgba(0.78, 0.76, 0.9, 1)); const d = this.S['h' + (q + 1)]; this.gl.quad(d, o.x, o.y - 45, d.w * 0.62, d.h * 0.62, 0, WHITE, 0); }
    },
    gauge(x, y, w, u, c) { u = PN.clamp(u, 0, 1); this.box(x, y, w + 6, 10, 0, rgba(1, 0.76, 0.26, 1)); this.box(x, y, w + 3, 7.5, 0, rgba(0.16, 0.05, 0.1, 1)); this.box(x - w / 2 * (1 - u), y, w * u, 5, 0, rgba(c[0], c[1], c[2], 1)); },
    /* The light it throws on the ground */
    propLight(S, lamp, t) {
      const g = S.goal; if (!g) return; if (g.kind === 'escort') lamp(g.x, g.y - 30, 230, [1, 0.78, 0.45], g.rest > 0 ? 0.15 : 0.6); else if (g.kind === 'lamps') { for (const q of g.lamps) if (q.fuel > 0) lamp(q.x, q.y - 20, 300, [1, 0.62, 0.28], (0.35 + 0.45 * q.fuel) * (0.92 + 0.08 * Math.sin(t * 13 + q.x))); } else if (g.kind === 'gold') { lamp(0, -20, 260, [1, 0.8, 0.4], 0.55); if (!g.done) for (const q of g.items) lamp(q.x, q.y, 120, [1, 0.8, 0.35], 0.5); } else if (!g.done) for (let i = 0; i < g.pts.length; i++) lamp(g.pts[i][0], g.pts[i][1] - 30, i <= g.at ? 230 : 110, [1, 0.62, 0.6], i <= g.at ? 0.7 : 0.3);
    },
    /* What of it shines */
    propGlow(S, t) {
      const g = S.goal, G = this.gl, T = this.wire || (this.wire = new Float32Array(48)), p = S.p;
      if (g && !g.done) {
        if (g.kind === 'escort') { const near = g.near, r = 430; this.add('dash', g.x, g.y, r, r * 0.94, t * 0.25, near ? [1, 0.82, 0.4] : [0.75, 0.75, 0.9], near ? 0.34 : 0.55); const q = PN.ROUTE[g.leg]; if (q) { this.add('ring', q[0], q[1], 120 + 14 * Math.sin(t * 5), 106 + 12 * Math.sin(t * 5), 0, [1, 0.8, 0.4], 0.6); this.beads(g.x, g.y, q[0], q[1], t, [1, 0.8, 0.45]); } }
        else if (g.kind === 'gold') { for (const q of g.items) this.add('flare', q.x + 8, q.y - 16, 46, 46, t * 2 + q.x, [1, 0.92, 0.6], 0.35 + 0.35 * Math.sin(t * 4 + q.x)); if (g.carry) { const r = 170 + g.carry * 12; this.add('ring', 0, 0, r, r * 0.88, 0, [1, 0.8, 0.35], 0.4 + 0.25 * Math.sin(t * 8)); this.beads(p.x, p.y, 0, 0, t, [1, 0.84, 0.4]); } }
        else if (g.kind === 'figure') {
          const P = g.pts, wire = (ax, ay, bx, by, w, a) => { const n = 12; for (let i = 0; i < n; i++) { const u = i / (n - 1), k = Math.sin(u * Math.PI) * 5; T[i * 2] = PN.lerp(ax, bx, u) + Math.sin(t * 21 + i * 2) * k; T[i * 2 + 1] = PN.lerp(ay, by, u) - 40 + Math.cos(t * 17 + i * 3) * k; } G.ribbon(T, n, w * 3.4, 1, 0.35, 0.5, a * 0.5, true); G.ribbon(T, n, w, 1, 0.9, 0.7, a, true); };
          for (let i = 1; i < g.at; i++) wire(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 9, 0.95); const q = P[g.at]; if (g.at) wire(P[g.at - 1][0], P[g.at - 1][1], p.x, p.y + 14, 5, 0.6);
          for (let i = Math.max(1, g.at); i < P.length + 1; i++) { const a = P[i - 1], b = P[i % P.length]; this.beads(a[0], a[1] - 40, b[0], b[1] - 40, 0, [0.75, 0.7, 1]); } this.add('ring', q[0], q[1] - 44, 100 + 12 * Math.sin(t * 6), 100 + 12 * Math.sin(t * 6), 0, [1, 0.7, 0.75], 0.8); for (let i = 0; i < g.at; i++) this.add('glow', P[i][0], P[i][1] - 44, 120, 120, 0, [1, 0.55, 0.6], 0.5);
        }
      }
      if (g && g.kind === 'lamps') for (const q of g.lamps) if (this.seen(q.x, q.y, 140)) { if (q.fuel > 0) { const h = 44 + 46 * q.fuel; G.art(2, q.x, q.y - 50 - h * 0.7, 34 + 12 * q.fuel, h, t, 0, (q.x * 0.017) % 1, [1, 0.74, 0.28], [0.95, 0.24, 0.05], 0.9); this.add('glow', q.x, q.y - 70, 150 * (0.6 + 0.5 * q.fuel), 150 * (0.6 + 0.5 * q.fuel), 0, [1, 0.55, 0.2], 0.42); } else if (!g.done) { const r = 130 + 16 * Math.sin(t * 6); this.add('dash', q.x, q.y, r, r * 0.88, t, [1, 0.45, 0.35], 0.8); } }
      // Kegs smoulder, the thief glitters, drummers send out rings
      for (const f of S.foes) if ((f.type === 'bang' || f.type === 'thief') && this.seen(f.x, f.y, 40)) { if (f.type === 'bang') { const k = 24 + 8 * Math.sin(t * 24 + f.hop); this.add('flare', f.x + 5, f.y - 45, k * 1.6, k * 1.6, t * 6, [1, 0.8, 0.4], 0.9); } else if (!f.spent) { this.add('glow', f.x, f.y - 28, 130, 130, 0, [1, 0.8, 0.3], 0.5); this.add('flare', f.x + Math.sin(t * 5) * 20, f.y - 40, 60, 60, t * 3, [1, 0.95, 0.7], 0.8); } }
      const b = S.boss; if (b && b.armour) { const r = 190; this.add('glow', b.x, b.y - 56, 250, 250, 0, [1, 0.75, 0.25], 0.34); for (let i = 0; i < b.armour; i++) { const a = t * 1.6 + i / 3 * TAU; this.add('ring', b.x + Math.cos(a) * 74, b.y - 56 + Math.sin(a) * 26, 44, 44, 0, [1, 0.85, 0.4], 0.95); } this.add('dash', b.x, b.y - 50, r, r, -t, [1, 0.8, 0.35], 0.6); }
      if (S.fever > 0) { const a = Math.min(1, S.fever); this.add('dash', p.x, p.y - 8, 330, 300, t * 2.4, [1, 0.5, 0.3], 0.6 * a); this.add('dash', p.x, p.y - 8, 370, 340, -t * 1.8, [1, 0.85, 0.4], 0.5 * a); }
    },
    /* A dotted path that flows towards where it leads */
    beads(x0, y0, x1, y1, t, c) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.min(24, d / 36 | 0); for (let i = 0; i < n; i++) { const u = (i + (t * 1.4) % 1) / n; this.add('glow', PN.lerp(x0, x1, u), PN.lerp(y0, y1, u), 20, 20, 0, c, 0.65 * Math.min(1, u * 5, (1 - u) * 5)); } },
    /* On the finished picture: the way to go, what she carries, where a column will march */
    propMarks(S, t, V) {
      const p = S.p, G = this.gl, g = S.goal, L = S.lane, still = this.fx.calm;
      if (L) { const a = Math.atan2(L.ay, L.ax), len = PN.HALF * 2; this.box(L.x, L.y, len, 220, a, rgba(0.62, 0.02, 0.1, 0.2)); for (const o of [-1, 1]) this.box(L.x - L.ay * o * 110, L.y + L.ax * o * 110, len, 5, a, rgba(1, 0.86, 0.3, 0.9)); const run = still ? 0 : (t * 260) % 120; for (let d = -PN.HALF + run; d < PN.HALF; d += 120) for (const o of [-60, 0, 60]) this.sp('arrow', L.x + L.ax * d - L.ay * o, L.y + L.ay * d + L.ax * o, 1.3, a, rgba(1, 0.86, 0.3, 0.8)); }
      if (g && g.carry) for (let i = 0; i < g.carry; i++) this.sp('ingot', p.x + Math.sin(t * 7 + i * 0.6) * i * 0.9, p.y - 84 - i * 13 - Math.abs(Math.sin(t * 14)) * 2, 0.72, Math.sin(t * 7 + i) * 0.05);
      const thief = S.foes.length && S.bag ? (this.thief && !this.thief.dead && S.foes.includes(this.thief) ? this.thief : this.thief = null) : null; if (S.bag && !thief && (this.look4 = (this.look4 || 0) + 1) % 20 === 0) this.thief = S.foes.find((f) => f.type === 'thief' && !f.spent) || null;
      const q = S.target; if (q && Math.hypot(q.x - p.x, q.y - p.y) > (q === g ? 200 : 90)) this.pointer(q.x, q.y, t, V, [0.85, 0.36, 0.05]); if (thief && !thief.spent) { this.gauge(thief.x, thief.y - 72, 50, thief.mt / 16, [1, 0.8, 0.3]); this.pointer(thief.x, thief.y, t, V, [0.55, 0.16, 0.6]); }
      if (S.boss && (S.boss.mode === 'ring' || S.boss.mode === 'spiral' || S.boss.mode === 'douse')) { const b = S.boss, r = 170 + 30 * Math.sin(t * 16); G.quad(this.S.ring, b.x, b.y - 30, r, r, 0, rgba(1, 0.86, 0.3, 0.9), 0); this.alarm(b.x, b.y - 178, 1.5, t); }
    },
    /* An arrow: beside the thing itself while it is in view, at the edge of the screen when not */
    pointer(x, y, t, V, c) {
      const dx = x - this.cx, dy = y - 40 - this.cy, w = V.w - 44, h = V.h - 104; if (Math.abs(dx) < w && Math.abs(dy) < h) { const by = y - 118 + Math.sin(t * 6) * 7; this.sp('arrow', x, by, 1.75, Math.PI / 2, rgba(0.2, 0.02, 0.08, 1)); this.sp('arrow', x, by, 1.35, Math.PI / 2, rgba(1, 0.88, 0.35, 1)); return; }
      const m = Math.min(w / (Math.abs(dx) || 1), h / (Math.abs(dy) || 1)), a = Math.atan2(dy, dx), px = this.cx + dx * m, py = this.cy + dy * m, k = 1 + 0.1 * Math.sin(t * 8); this.gl.quad(this.S.disc, px, py, 58 * k, 58 * k, 0, rgba(1, 0.8, 0.3, 1), 0); this.gl.quad(this.S.disc, px, py, 50 * k, 50 * k, 0, rgba(c[0], c[1], c[2], 1), 0); this.sp('arrow', px, py, 1.15 * k, a);
    }
  }));

  /* What the new events throw into the air. Falls through to the old handler for everything else. */
  const old = PN.Fx.prototype.handle, rnd = (a, b) => a + (b - a) * Math.random(), SHOW = [[1, 0.32, 0.28], [1, 0.72, 0.28], [0.4, 1, 0.62], [0.45, 0.72, 1], [1, 0.45, 0.85], [0.72, 0.5, 1]], GLD = [1, 0.78, 0.34];
  Object.assign(PN.BLASTS, {
    // A keg going off: orange and square-shouldered, so a chain of them reads as one run
    bang: { tint: PN.TINTS.fire, star: [['spike2', 'spike0'], 1.4, 0.26], fire: [6, 0.6, 0.44], ring: [['brush1'], 1.4, 0.38], smoke: [4, 0.55, 0.9], sparks: 12, scraps: 12, mark: ['burn', 1.1, 0.5], bend: 0.01, kick: [0.08, 0.34], weight: 1 }
  });
  PN.Fx.prototype.handle = function (e, S) {
    const T = PN.TINTS, gold = (x, y, n, up) => { for (let i = 0; i < n * this.quality; i++) this.spark(x, y, 20, Math.random() * TAU, rnd(60, 280), rnd(120, up || 420), GLD, rnd(0.4, 0.9), 5); };
    switch (e.t) {
      case 'boom': if (e.kind === 'bang') { this.blast('bang', e.x, e.y, e.r, { lv: Math.min(6, e.n) }); return; } break;
      case 'bell': this.blast('gong', e.x, e.y, e.r, { tint: T.gold }); return;
      case 'grace': case 'offering': this.blast(e.t === 'offering' && e.n < 3 ? 'relic' : 'hearth', e.x, e.y, e.r, { lv: Math.min(6, 1 + e.n) }); gold(e.x, e.y, 30 + e.n * 8); this.burst(e.x, e.y, 90, GLD, 1 + e.n * 0.35, 'peony'); if (e.n > 3) { this.wave(e.x, e.y, 460, 0.7, 0.03); this.shell(e.x, e.y, SHOW[e.n % 6], 2, 'ring', 240); } return;
      case 'lamplit': this.blast('fountain', e.x, e.y, e.r, { lv: 4, tint: T.fire }); this.fire(e.x, e.y - 40, 26, 9); gold(e.x, e.y - 40, 22); this.light(e.x, e.y, 420, [1, 0.66, 0.3], 0.6, 0.9); return;
      case 'lampout': this.blast('poof', e.x, e.y - 54, 60, { tint: T.volt }); return;
      case 'node': this.blast('relic', e.x, e.y - 30, 90, { tint: T.rose, lv: 3 }); this.burst(e.x, e.y, 60, SHOW[(e.i + 3) % 6], 1.3, 'star'); return;
      case 'figure': old.call(this, Object.assign({}, e, { t: 'hearth' }), S); this.halt(0.06); e.poly.forEach((q, i) => { this.shell(q.x, q.y, SHOW[i % 6], 2.1, ['peony', 'ring', 'star'][i % 3], 200 + i * 20); this.blast('bomb', q.x, q.y, 90, { lv: 5, tint: PN.SHOWS[i % 6] }); }); this.wave(e.x, e.y, 800, 0.9, 0.045); return;
      case 'goaldone': this.halt(0.09); this.punch(0.06); this.blast('finale', e.x, e.y, 210, { lv: 6 }); this.wave(e.x, e.y, 900, 1, 0.05); this.art(3, S.p.x, S.p.y, 200, 176, 2.2, [1, 0.88, 0.5], [1, 0.5, 0.14], 0.9, true); for (let i = 0; i < 8; i++) this.shell(e.x + rnd(-300, 300), e.y + rnd(-160, 160), SHOW[i % 6], 2.2, ['peony', 'ring', 'star', 'willow'][i % 4], rnd(180, 330)); this.paper(e.x, e.y, 60, 2.6); return;
      case 'pickup': this.blast('fountain', e.x, e.y, 40, { tint: T.gold }); gold(e.x, e.y, 10, 260); return;
      case 'chairdown': case 'fumble': this.blast('land', e.x, e.y, 60, { from: S.p }); return;
      case 'chairup': this.blast('relic', e.x, e.y, 90, { tint: T.gold }); return;
      case 'caught': this.halt(0.06); this.blast('hearth', e.x, e.y, 110, { lv: 6, tint: T.gold }); gold(e.x, e.y, 60, 620); this.burst(e.x, e.y, 50, GLD, 2.6, 'willow'); return;
      case 'drumbeat': if (this.seen(e.x, e.y, 0)) this.blast('gong', e.x, e.y, 120, { tint: T.red }); return;
      case 'surprise': if (e.kind === 'fever') { this.blast('awaken', S.p.x, S.p.y, 180, { lv: 6, tint: T.red }); this.wave(S.p.x, S.p.y, 500, 0.7, 0.03); } return;
      case 'pair': this.blast('awaken', e.x, e.y, 190, { lv: 6, tint: T.red }); this.art(3, e.x, e.y, 170, 150, 1.8, [1, 0.8, 0.4], [1, 0.25, 0.2], 0.9, true); this.punch(0.04); for (let i = 0; i < 4; i++) this.shell(e.x + (i - 1.5) * 90, e.y, SHOW[i], 1.9, 'willow', 250); return;
      case 'rage': this.jolt(0.5, 0.75); this.blast('collapse', e.x, e.y - 30, 170, { lv: 5, tint: e.kind === 'gold' ? T.gold : T.red, from: S.p }); this.wave(e.x, e.y, 700, 0.8, 0.04); return;
      case 'shellhit': this.blast('block', e.x, e.y - 40, 130, { tint: T.gold }); gold(e.x, e.y - 40, 24); this.jolt(0.2, 0.5); return;
      case 'shellbreak': this.halt(0.1); this.blast('hearth', e.x, e.y - 30, 160, { lv: 6, tint: T.gold }); gold(e.x, e.y - 40, 70, 600); return;
      case 'spray': this.blast('gong', e.x, e.y - 10, 120, { tint: T.volt }); return;
    }
    old.call(this, e, S);
  };
})();
