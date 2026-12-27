/* Draws a V2 night with the project's own sprite batcher, straight to the screen: no bloom, no added light,
   no full-screen pass. The order never changes, so what matters is never covered:
   floor, ground skills, beasts, her shots, effects and figures, warnings, she and her life. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D2, TAU = PN.TAU, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), SIZE = 1024, NEAR = 30;
  const C = { teal: '#06434C', navy: '#082238', red: '#B5211D', gold: '#F2B747', cream: '#FFF0CA' };
  const el = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  /* The painted sprites plus what has to be drawn: slips, smoke, paper, figures */
  function sheet(img) {
    const cv = el(SIZE, SIZE), x = cv.getContext('2d'), S = {}, { circ, rr, poly, line } = PN.draw; x.drawImage(img, 0, 0);
    let px = 2, py = img.height + 4, row = 0;
    const spot = (n, X, Y, W, H, w, ax, ay) => { S[n] = PN.spot(X / SIZE, Y / SIZE, (X + W) / SIZE, (Y + H) / SIZE, w, w * H / W, ax, ay); };
    const put = (n, c, w, ax, ay) => { if (px + c.width + 3 > SIZE) { px = 2; py += row + 3; row = 0; } if (py + c.height > SIZE) throw new Error('sheet full at ' + n); x.drawImage(c, px, py); spot(n, px, py, c.width, c.height, w, ax === undefined ? 0.5 : ax, ay === undefined ? 0.5 : ay); px += c.width + 3; row = Math.max(row, c.height); };
    const cut = (n, box, k, edge, fn, tint) => put(n, PN.cutout(box, k, edge, fn, tint), box[2], -box[0] / box[2], -box[1] / box[3]);
    const wide = { girl: [43, 0.47, 0.955], phoenix: [36, 0.45, 0.6], nian0: [18.5, 0.5, 0.62], nian1: [18.5, 0.5, 0.62], quick: [18.5, 0.5, 0.62], elite0: [36, 0.5, 0.6], elite1: [36, 0.5, 0.6], string: [27, 0.5, 0.5], lamp: [27, 0.5, 0.02], gate: [132, 0.5, 1], wall: [35, 0, 1] };
    for (const n in PN.ART.at) { const [X, Y, W, H] = PN.ART.at[n], q = wide[n] || [27, 0.5, 0.62]; spot(n, X, Y, W, H, q[0], q[1], q[2]); }
    /* a slip, its head to the right */
    const slip = (c, s) => { c.save(); c.rotate(Math.PI / 2); c.scale(s, s); rr(c, -6, -9.5, 12, 19, 1.2, C.red); c.strokeStyle = C.gold; c.lineWidth = 1; c.strokeRect(-4.5, -8, 9, 16); c.fillStyle = C.gold; c.font = '700 8.5px "V2 Kai","GoRound TC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('符', 0, 0.4); c.restore(); };
    cut('charm', [-13, -9.5, 26, 19], 4, 1.5, (c) => slip(c, 1), C.cream); cut('slip', [-9, -7, 18, 14], 4, 1.2, (c) => slip(c, 0.62), C.cream);
    cut('frag', [-7, -5, 14, 10], 4, 1, (c) => { rr(c, -4.5, -2.4, 9, 4.8, 1, '#d8322a'); rr(c, 1.5, -2.4, 1.6, 4.8, 0, C.gold); }, C.cream);
    /* smoke like a paper cloud: lobes, a brown edge, three curls */
    cut('puff', [-32, -28, 64, 56], 3, 0, (c) => {
      const L = [[-15, 5, 12], [-9, -9, 12], [6, -12, 13], [17, -1, 12], [9, 10, 12], [-5, 12, 11], [0, 0, 16]]; for (const [a, b, r] of L) circ(c, a, b, r + 1.6, '#8a5a2c'); for (const [a, b, r] of L) circ(c, a, b, r, '#ffeec6'); for (const [a, b, r] of L.slice(3, 6)) circ(c, a + 1, b + 1.6, r - 2.6, '#f6dca6'); circ(c, 0, -2, 14, '#ffeec6');
      c.strokeStyle = '#a8743a'; c.lineWidth = 1.8; c.lineCap = 'round'; for (const [a, b, r, q] of [[5, -8, 6, 0.4], [-13, 4, 5, 2.4], [12, 6, 5, -0.6]]) { c.beginPath(); for (let i = 0; i < 26; i++) { const t = i / 25, g = q + t * 7.4, s = r * (1 - t * 0.8); c.lineTo(a + Math.cos(g) * s, b + Math.sin(g) * s); } c.stroke(); }
    });
    cut('ray', [-2, -5, 20, 10], 3, 0, (c) => { poly(c, [[0, 0], [17, -3.4], [15, 3]], '#8a5a2c'); poly(c, [[1.5, 0], [15.6, -2.2], [14, 1.9]], '#ffe9a8'); });
    cut('red', [-4, -3, 8, 6], 4, 0, (c) => poly(c, [[-3.4, -2], [2, -2.6], [3.4, 1.6], [-2, 2.4]], '#dc2a22')); cut('gold', [-4, -3, 8, 6], 4, 0, (c) => poly(c, [[-3, -1.6], [2.6, -2], [2.8, 1.8], [-2.4, 2]], C.gold)); cut('cream', [-4, -3, 8, 6], 4, 0, (c) => poly(c, [[-3.4, 0], [2.8, -1.8], [2.8, 1.8]], C.cream)); cut('ember', [-4, -4, 8, 8], 4, 0, (c) => { circ(c, 0, 0, 2.6, '#ff7a1f'); circ(c, 0, 0.4, 1.3, '#ffe08a'); });
    cut('bag', [-10, -12, 20, 22], 4, 1.4, (c) => { circ(c, 0, 2, 6.6, C.red); poly(c, [[-4, -3], [4, -3], [5.4, -8], [-5.4, -8]], C.red); rr(c, -4.6, -4.4, 9.2, 2, 1, C.gold); circ(c, 0, 2.6, 3.6, C.gold); c.fillStyle = C.red; c.fillRect(-1.1, 1.5, 2.2, 2.2); }, C.cream);
    /* the whirl: arms of brushed wind, no filled disc */
    cut('whirl', [-90, -90, 180, 180], 1.3, 0, (c) => { c.lineCap = 'round'; for (let k = 0; k < 5; k++) for (const [w, s, o] of [[5, '#0b5c86', 0], [2.6, '#d9f1f4', 0.1]]) { c.strokeStyle = s; for (let i = 0; i < 30; i++) { const f = (q) => { const g = k / 5 * TAU + q * 3.6 + o, r = 84 * Math.pow(1 - q, 1.15) + 5; return [Math.cos(g) * r, Math.sin(g) * r]; }; c.lineWidth = w * (0.35 + Math.sin(i / 30 * Math.PI)); c.beginPath(); c.moveTo(...f(i / 30)); c.lineTo(...f((i + 1) / 30)); c.stroke(); } } });
    cut('ring', [-64, -64, 128, 128], 1.7, 0, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 61, 0, TAU); c.stroke(); }); cut('disc', [-32, -32, 64, 64], 2, 0, (c) => circ(c, 0, 0, 31, '#fff'));
    cut('dash', [-64, -64, 128, 128], 1.7, 0, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([11, 7.2]); c.beginPath(); c.arc(0, 0, 61, 0, TAU); c.stroke(); });
    cut('cloud', [-50, -20, 100, 40], 2.4, 0, (c) => { c.strokeStyle = '#4f9aa0'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-46, 12); c.quadraticCurveTo(-34, 11, -28, 6); c.arc(-18, 3, 9, 2.8, 5.6); c.arc(-2, -4, 12, 3.4, 6.1); c.arc(15, 2, 9, 4.2, 7); c.quadraticCurveTo(34, 11, 46, 12); c.moveTo(-34, 14); c.lineTo(30, 14); c.stroke(); for (const [a, b, r] of [[-3, -2, 6], [15, 4, 4.4], [-18, 5, 4.4]]) { c.beginPath(); c.arc(a, b, r, 2.4, 7.4); c.stroke(); } });
    { const c = el(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, 'rgba(0,14,20,1)'); q.addColorStop(0.55, 'rgba(0,14,20,.8)'); q.addColorStop(1, 'rgba(0,14,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); put('shade', c, 1); }
    { const c = el(8, 8), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); put('px', c, 1); const s = S.px, m = 2.5 / SIZE; S.px = PN.spot(s.u0 + m, s.v0 + m, s.u1 - m, s.v1 - m, 1, 1, 0.5, 0.5); }
    for (const [k, f, e, s] of [['plain', '#fff6dc', '#3a1420', 15], ['big', '#ffd23d', '#8d1410', 19], ['hurt', '#ff5a48', '#fff0ca', 20]]) for (const d of '0123456789') { const w = s * 0.62; cut(k + d, [-w / 2 - 2, -s * 0.62, w + 4, s * 1.24], 2.6, 1.5, (c) => { c.font = `900 ${s}px "GoRound TC",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(d, 0, s * 0.04); }, e); S[k + d].adv = w; }
    return { cv, S };
  }
  /* One stretch of wall-to-wall paving, 240 by 168, that joins itself on every side */
  function paving() {
    const W = 240, H = 168, k = 3, c = el(W * k, H * k), x = c.getContext('2d'), r = PN.makeRng(7); x.scale(k, k); x.fillStyle = '#053740'; x.fillRect(0, 0, W, H);
    for (let j = 0; j < 6; j++) { const n = j % 2 ? [66, 54, 62, 58] : [58, 64, 54, 64]; let a = j % 2 ? -26 : 0; for (let i = 0; i < 5; i++) { const w = n[i % 4], f = (((i % 4) * 7 + j * 5) % 5) / 5; for (const o of [0, W]) if (a + o < W && a + o + w > 0) { PN.draw.rr(x, a + o + 0.7, j * 28 + 0.7, w - 1.4, 26.6, 2, `hsl(${188 - f * 3} ${82 - f * 6}% ${15 + f * 1.4}%)`); x.fillStyle = 'rgba(120,200,200,.07)'; x.fillRect(a + o + 2.5, j * 28 + 1.4, w - 5, 0.9); } a += w; if (i === 3) break; } if (j % 2) { const w = n[0]; void w; } }
    for (let i = 0; i < 420; i++) { x.fillStyle = i % 2 ? 'rgba(0,20,26,.12)' : 'rgba(150,215,210,.05)'; x.fillRect(r() * W, r() * H, 1 + r() * 1.4, 0.8); } return c;
  }

  PN.View2 = class {
    constructor(canvas, img) {
      this.c = canvas; const gl = this.gl = new PN.GL(canvas), a = sheet(img); this.S = a.S; this.sheet = a.cv; this.tex = gl.texture(a.cv, true, 2); this.floor = gl.texture(paving(), true, 2); this.tile = PN.spot(0, 0, 1, 1, 1, 1, 0, 0);
      this.fx = new PN.Fx2(); this.t = 0; this.rows = Array.from({ length: 300 }, () => []); this.trail = new Float32Array(32); this.fly = { x: 0, y: 0 }; this.shown = 0; this.boxes = false; this.fast = 0;
      const r = PN.makeRng(5); this.clouds = Array.from({ length: 22 }, (_, i) => [((i % 4) - 1.5) * 210 + (r() - 0.5) * 110, -D.YARD.h + 90 + ((i / 4) | 0) * 215 + (r() - 0.5) * 90, r() < 0.5 ? -1 : 1, 0.7 + r() * 0.4]);
    }
    resize(w, h, dpr) { this.W = w; this.H = h; this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr); this.gl.w = this.c.width; this.gl.h = this.c.height; this.k = w / 390; this.half = h / this.k / 2; }
    screen(x, y) { return [(x - this.cx) * this.k + this.W / 2, (y - this.cy) * this.k + this.H / 2]; }
    world(x, y) { return [(x - this.W / 2) / this.k + this.cx, (y - this.H / 2) / this.k + this.cy]; }
    sp(n, x, y, s, rot, col, fl, flip) { const q = this.S[n]; this.gl.quad(q, x, y, q.w * s * (flip < 0 ? -1 : 1), q.h * s, rot || 0, col === undefined ? WHITE : col, fl || 0); }
    box(x, y, w, h, rot, col) { this.gl.quad(this.S.px, x, y, w, h, rot, col, 0); }
    ring(n, x, y, r, col) { const q = this.S[n], s = r / 61; this.gl.quad(q, x, y, q.w * s, q.h * s, 0, col, 0); }
    /* Decoration steps aside close to her */
    shy(x, y, a) { const d = Math.hypot(x - this.px, y - this.py); return d >= NEAR ? a : a * Math.max(0.12, (d / NEAR) ** 2); }
    tail(x, y, a, len, w, r, g, b, al) { const P = this.trail; for (let i = 0; i < 5; i++) { P[i * 2] = x - Math.cos(a) * len * i / 4; P[i * 2 + 1] = y - Math.sin(a) * len * i / 4; } this.gl.ribbon(P, 5, w, r, g, b, al); }

    /* aim: { kind, a, x, y, off } while a move is being dragged */
    draw(S, dt, aim) {
      const G = this.gl, fx = this.fx, p = S.p, t = this.t += dt, vw = 195, vh = this.half, s = this.S; this.px = p.x; this.py = p.y; [this.cx, this.cy] = PN.camera2(p.x, p.y, vh); const q = fx.shake > 0 && !fx.calm ? fx.shake * 14 : 0; let cx = this.cx, cy = this.cy; if (q) { cx += Math.sin(t * 90) * q; cy += Math.cos(t * 77) * q; }
      const seen = (x, y, m) => Math.abs(x - cx) < vw + m && Math.abs(y - cy) < vh + m; G.quads = G.calls = 0; G.target(null, [0.012, 0.17, 0.2]); G.camera(cx, cy, 1 / vw, 1 / vh); G.mode(0); G.keepClear(false);

      /* 1. floor */
      const { w: YW, h: YH } = D.YARD; G.bind(this.floor); for (let y = Math.floor((cy - vh) / 168) * 168; y < cy + vh; y += 168) for (let x = Math.floor((cx - vw) / 240) * 240; x < cx + vw; x += 240) G.quad(this.tile, x, y, 240, 168, 0, WHITE, 0);
      G.bind(this.tex); for (const [x, y, f, z] of this.clouds) if (seen(x, y, 60)) this.sp('cloud', x, y, z, 0, rgba(1, 1, 1, 0.34), 0, f);
      if (cy + vh > YH) { this.box(0, YH + 130, 1200, 236, 0, rgba(0, 0.09, 0.12, 0.62)); this.box(0, YH + 14, 1200, 3, 0, rgba(0.95, 0.72, 0.28, 0.75)); this.box(0, YH + 19, 1200, 1.4, 0, rgba(0.95, 0.72, 0.28, 0.4)); } for (const f of [-1, 1]) if (cx * f + vw > YW + 11) { this.box(f * (YW + 41), 0, 60, 1800, 0, rgba(0, 0.09, 0.12, 0.62)); this.box(f * (YW + 12), 0, 2.4, 1800, 0, rgba(0.95, 0.72, 0.28, 0.75)); }
      if (cy - vh < -YH + 60) { const y = -YH - 6; this.box(0, y - 150, 1200, 200, 0, rgba(0.3, 0.03, 0.03, 1)); for (let x = -500; x < 500; x += 34.6) if (Math.abs(x + 17 - cx) < vw + 40) this.sp('wall', x, y, 1.004); this.sp('gate', 0, y, 1); for (let i = 1; i < 7; i++) for (const f of [-1, 1]) { const x = f * (46 + i * 66); if (seen(x, y, 60)) this.sp('lamp', x, y - 47, 1, Math.sin(t * 1.3 + i * 2 + f) * 0.04); } }

      /* 2. ground skills and what lies about */
      if (S.whirl) { const w = S.whirl, u = Math.min(1, w.t * 5, (D.VORTEX.time - w.t) * 5); this.sp('disc', w.x, w.y, w.r / 31, 0, rgba(0.2, 0.62, 0.85, 0.12 * u)); this.sp('whirl', w.x, w.y, w.r / 88 * (0.8 + 0.2 * u), -t * (fx.calm ? 1.5 : 4.5), rgba(1, 1, 1, 0.8 * u)); }
      for (const b of S.bombs) { const u = b.t / b.wait; this.ring('ring', b.x, b.y, b.r, rgba(1, 0.94, 0.79, 0.12 + 0.2 * u)); }
      for (const b of S.bags) if (seen(b.x, b.y, 20)) { this.gl.quad(s.shade, b.x, b.y + 5, 18, 7, 0, rgba(1, 1, 1, 0.4), 0); this.sp('bag', b.x, b.y - Math.abs(Math.sin(t * 3 + b.x)) * 3, 0.9); }

      /* 3. beasts, far to near */
      const F = S.foes, rows = this.rows, y0 = cy - vh - 30, step = (vh * 2 + 60) / rows.length; let shown = 0;
      for (let i = 0; i < F.length; i++) { const e = F[i]; if (e.dead || !seen(e.x, e.y, e.r + 12)) continue; shown++; this.gl.quad(s.shade, e.x + 1, e.y + e.r * 0.62, e.r * 2.6, e.r * 1.1, 0, rgba(1, 1, 1, 0.5), 0); rows[Math.max(0, Math.min(rows.length - 1, ((e.y - y0) / step) | 0))].push(e); }
      this.shown = shown; fx.crowd = shown; const still = shown > 600 || fx.calm;
      for (const row of rows) { for (const e of row) { const el = e.type === 'elite', n = el ? (e.id & 1 ? 'elite1' : 'elite0') : e.type === 'quick' ? 'quick' : e.id & 1 ? 'nian1' : 'nian0', w = t * (e.type === 'quick' ? 13 : 8) + e.id * 1.7, hot = S.t - e.hurt < 0.06 && !fx.calm; this.sp(n, e.x, e.y - (still ? 0 : Math.abs(Math.sin(w)) * 1.6), 1, still ? 0 : Math.sin(w) * 0.07, e.burn > 0 ? rgba(1, 0.82, 0.66, 1) : WHITE, hot ? rgba(1, 1, 1, 0.75) : 0); if (el && e.hp < e.max) { this.box(e.x, e.y - 25, 26, 4, 0, rgba(0.03, 0.1, 0.16, 0.9)); this.box(e.x - 12 * (1 - e.hp / e.max), e.y - 25, 24 * e.hp / e.max, 2.2, 0, rgba(1, 0.55, 0.15, 1)); } } row.length = 0; }
      for (const e of fx.fallen) { const u = e.t / 0.16, n = e.type === 'elite' ? 'elite0' : e.type === 'quick' ? 'quick' : 'nian0', q = s[n]; this.gl.quad(q, e.x, e.y + 3, q.w * (1 + u * 0.4), q.h * (1 - u * 0.75), 0, rgba(1, 1, 1, 1 - u), 0); }

      /* 4. her shots: solid paper with a short tail */
      for (const w of S.weapons) if (w.id === 'fire') { const dir = Math.PI / 2; for (let i = 0; i < w.orbs.length; i++) { const o = w.orbs[i]; if (o.x === undefined) continue; const P = this.trail; for (let j = 0; j < 6; j++) { const a = o.a - 0.16 - j * 0.085; P[j * 2] = p.x + Math.cos(a) * o.R; P[j * 2 + 1] = p.y + Math.sin(a) * o.R; } G.ribbon(P, 6, 8, 1, 0.8, 0.45, 0.85); void dir; } }
      for (const o of S.shots) if (o.t > 0.02) this.tail(o.x, o.y, o.a, Math.min(o.kind === 'charm' ? 26 : 13, o.t * 300), o.kind === 'charm' ? 6 : 3.5, 1, 0.93, 0.74, 0.8);
      const arc = (b, u) => [PN.lerp(b.x0, b.x, u), PN.lerp(b.y0, b.y, u) - Math.sin(u * Math.PI) * 46]; for (const b of S.bombs) { const u = b.t / b.wait, P = this.trail; for (let j = 0; j < 7; j++) { const [x, y] = arc(b, Math.max(0, u - j * 0.05)); P[j * 2] = x; P[j * 2 + 1] = y; } G.ribbon(P, 7, 4, 1, 0.94, 0.79, 0.8); }
      G.ribbons();
      for (const w of S.weapons) if (w.id === 'fire') w.orbs.forEach((o, i) => { if (o.x !== undefined) this.sp('fire' + i % 5, o.x, o.y + 2, w.main ? 1 : 0.8, Math.sin(t * 9 + i) * 0.08); });
      for (const o of S.shots) this.sp(o.kind, o.x, o.y, o.kind === 'charm' ? o.r / 5 * 0.95 : 1, o.kind === 'frag' ? o.t * 24 : o.a);
      for (const b of S.bombs) { const [x, y] = arc(b, b.t / b.wait); this.sp('string', x, y, 1, b.t * 9); }

      /* 5. effects, then figures */
      for (const l of fx.lanes) { const u = l.t / 0.25, c = Math.cos(l.a), n = Math.sin(l.a), L = D.CANNON; this.box(l.x + c * L.len / 2, l.y + n * L.len / 2, L.len, L.w, l.a, rgba(1, 0.75, 0.35, 0.15 * (1 - u))); for (let i = 0; i < 5; i++) { const d = Math.min(L.len, (u * 1.5 + i * 0.12) * L.len), o = (i % 2 ? 1 : -1) * (6 + i * 4); this.sp('ray', l.x + c * d - n * o, l.y + n * d + c * o, 1.7, l.a, rgba(1, 1, 1, 1 - u)); } this.sp('puff', l.x + c * L.len * Math.min(1, u * 1.6), l.y + n * L.len * Math.min(1, u * 1.6), 0.7, 0, rgba(1, 1, 1, 1 - u)); }
      for (const w of fx.waves) { const u = w.t / 0.35, R = w.r * Math.min(1, u * 1.5), n = { fire: 'fire0', charm: 'charm', cracker: 'string' }[w.id] || 'charm'; this.ring('ring', w.x, w.y, R, rgba(1, 0.86, 0.5, 1 - u)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; this.sp(n, w.x + Math.cos(a) * R, w.y + Math.sin(a) * R, 1.25, n === 'fire0' ? 0 : a, rgba(1, 1, 1, Math.min(1, 2 - u * 2))); } }
      for (const b of fx.blasts) { const u = b.t / b.life, z = b.r / 34 * (0.55 + 0.45 * Math.min(1, u * 3)), al = this.shy(b.x, b.y, u < 0.6 ? 1 : (1 - u) / 0.4); for (let i = 0; i < 6; i++) { const a = b.a + i * 1.05, d = b.r * (0.62 + u * 0.4); this.sp('ray', b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, b.r / 48, a, rgba(1, 1, 1, al)); } this.sp('puff', b.x, b.y, z, (b.a - 3) * 0.05, rgba(1, 1, 1, al)); }
      for (const b of fx.bits) this.sp(b.k, b.x, b.y - b.z, b.size, b.a, rgba(1, 1, 1, this.shy(b.x, b.y, Math.min(1, (1 - b.t / b.life) * 3))));
      for (const n of fx.nums) { const str = String(Math.round(n.n)), adv = s[n.look + '0'].adv, z = n.t < 0.08 ? 0.7 + n.t * 5 : 1.05, y = n.y - 8 - n.t * 22, al = Math.min(1, (0.6 - n.t) * 5); if (n.look === 'hurt') continue; for (let i = 0; i < str.length; i++) this.sp(n.look + str[i], n.x + (i - (str.length - 1) / 2) * adv * z, y, z, 0, rgba(1, 1, 1, this.shy(n.x, y, al))); }

      /* 6. warnings: a red dashed edge and slanting stripes. Only enemies ever mark the ground like this. */
      for (const h of S.hazards) this.warning(h, t);
      if (aim && aim.kind) this.aim(p, aim);

      /* 7. she, the little phoenix that points where she aims, and her life */
      for (const g of fx.ghosts) if (g.t >= 0) this.sp('girl', g.x, g.y + 10, 1, 0, rgba(0.6, 0.9, 1, 0.4 * (1 - g.t / 0.2)), 0, p.face);
      const walk = p.moving ? Math.sin(t * 13) : 0, e = Math.min(1, dt * 9), fxn = this.fly, a = S.aim; const ax = a.y > -0.6 && Math.abs(a.x) < 0.85 ? (a.x < 0 ? -30 : 30) : a.x * 34; fxn.x += (ax - fxn.x) * e;   // beside her, never over her face
       fxn.y += (a.y * 26 - 26 - fxn.y) * e; const bx = p.x + fxn.x, by = p.y + fxn.y + Math.sin(t * 4) * 2;
      this.gl.quad(s.shade, p.x, p.y + 10, 40, 14, 0, rgba(1, 1, 1, 0.75), 0); if (S.phase !== 'lost') { const P = this.trail; for (let i = 0; i < 6; i++) { const u = i / 5; P[i * 2] = PN.lerp(p.x + p.face * 11, bx, u); P[i * 2 + 1] = PN.lerp(p.y - 4, by + 4, u) + Math.sin(u * Math.PI) * 6; } G.ribbon(P, 6, 4, 1, 0.94, 0.79, 0.8, true); G.ribbons(); }
      const bad = p.inv > 0 && S.t - 0 > 0 && fx.red > 0; if (S.phase === 'lost') this.sp('girl', p.x, p.y + 10, 1, 1.3, WHITE, 0, 1); else this.sp('girl', p.x, p.y + 10 - Math.abs(walk) * 2, 1, walk * 0.06, WHITE, bad && fx.red > 0.29 ? rgba(1, 0.4, 0.3, 0.6) : 0, p.face); this.sp('phoenix', bx, by, 0.8, Math.sin(t * 6) * 0.06, WHITE, 0, a.x < 0 ? 1 : -1);
      const hp = p.hp / p.max; this.box(p.x, p.y + 17, 40, 7, 0, rgba(1, 0.94, 0.79, 1)); this.box(p.x, p.y + 17, 37.4, 4.6, 0, rgba(0.03, 0.1, 0.16, 1)); this.box(p.x - 18 * (1 - hp), p.y + 17, 36 * hp, 3.4, 0, hp < 0.35 ? rgba(0.93, 0.25, 0.16, 1) : rgba(0.46, 0.8, 0.2, 1));
      for (const n of fx.nums) if (n.look === 'hurt') { const str = String(n.n), adv = s.hurt0.adv; for (let i = 0; i < str.length; i++) this.sp('hurt' + str[i], n.x + (i - (str.length - 1) / 2) * adv, n.y - 14 - n.t * 18, 1.1, 0, rgba(1, 1, 1, Math.min(1, (0.6 - n.t) * 5))); }
      if (this.boxes) this.debug(S); G.flush();
    }
    warning(h, t) {
      const u = Math.min(1, h.t / h.wait), red = (a) => rgba(0.93, 0.2, 0.16, a);
      if (h.kind === 'lane') {
        const c = Math.cos(h.a), s = Math.sin(h.a), at = (d, o) => [h.x + c * d - s * o, h.y + s * d + c * o]; let [x, y] = at(h.len / 2, 0); this.box(x, y, h.len, h.w, h.a, red(0.14)); for (let d = 10; d < h.len; d += 18) { [x, y] = at(d, 0); this.box(x, y, 3, h.w * 1.1, h.a + 0.7, red(0.3)); }
        for (const o of [-1, 1]) for (let d = 6; d < h.len; d += 18) { [x, y] = at(d, o * h.w / 2); this.box(x, y, 12, 2.6, h.a, red(0.95)); } [x, y] = at(h.len * u / 2, 0); this.box(x, y, h.len * u, 2, h.a, red(0.9));
      } else { const q = this.S.disc; this.gl.quad(q, h.x, h.y, h.r * 2.06, h.r * 2.06, 0, red(0.14), 0); for (let d = -h.r + 10; d < h.r; d += 18) this.box(h.x + d * 0.7, h.y + d * 0.7, 3, Math.sqrt(h.r * h.r - d * d) * 2, 0.785, red(0.28)); this.ring('dash', h.x, h.y, h.r, red(1)); this.ring('ring', h.x, h.y, h.r * u, red(0.8)); }
    }
    aim(p, m) { const col = m.off ? rgba(0.6, 0.6, 0.65, 0.5) : rgba(1, 0.94, 0.79, 0.75); if (m.kind === 'cannon') { const L = D.CANNON, c = Math.cos(m.a), s = Math.sin(m.a); this.box(p.x + c * L.len / 2, p.y + s * L.len / 2, L.len, L.w, m.a, rgba(1, 0.94, 0.79, m.off ? 0.05 : 0.13)); for (const o of [-1, 1]) this.box(p.x + c * L.len / 2 - s * o * L.w / 2, p.y + s * L.len / 2 + c * o * L.w / 2, L.len, 1.4, m.a, col); } else if (m.kind === 'vortex') { this.sp('disc', p.x + m.x, p.y + m.y, D.VORTEX.r / 31, 0, rgba(0.5, 0.85, 1, m.off ? 0.05 : 0.13)); this.ring('ring', p.x + m.x, p.y + m.y, D.VORTEX.r, col); } }
    debug(S) { for (const e of S.foes) if (!e.dead) this.ring('ring', e.x, e.y, e.r, rgba(0.3, 1, 0.4, 0.8)); for (const o of S.shots) this.ring('ring', o.x, o.y, o.r, rgba(1, 1, 0.3, 1)); for (const w of S.weapons) for (const o of w.orbs) this.ring('ring', o.x, o.y, D.FIRE.r * S.wide, rgba(1, 1, 0.3, 1)); for (const b of S.bombs) this.ring('ring', b.x, b.y, b.r, rgba(1, 1, 0.3, 1)); this.ring('ring', S.p.x, S.p.y, D.PLAYER.r, rgba(1, 0.3, 1, 1)); }
  };
})();
