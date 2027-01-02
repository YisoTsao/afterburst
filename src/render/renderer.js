/* Draws a simulation. Order: ground and sprites, then light, then glow, then lettering on top. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1);
  /* The colours of her wheel: flame, lightning, light */
  const WHEEL = [[1, 0.45, 0.12], [0.45, 0.75, 1], [1, 0.82, 0.4]], AURA = { lion: [1, 0.7, 0.25], phoenix: [1, 0.45, 0.2], tortoise: [0.3, 1, 0.8], qilin: [0.5, 0.75, 1] };
  const SHADE = rgba(0.05, 0.01, 0.09, 0.4), SOOT = [0.09, 0.04, 0.1], INKY = rgba(0.12, 0.03, 0.1, 1), tint = (c, a) => rgba(c[0], c[1], c[2], a), hash = (s, i) => { const v = Math.sin(s * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  const GLYPH = { b: {}, h: {} }; for (const d of '-0123456789') { GLYPH.b[d] = 'b' + d; GLYPH.h[d] = 'h' + d; }
  PN.Renderer = class {
    constructor(canvas) {
      this.c = canvas; this.gl = new PN.GL(canvas); this.fx = new PN.Fx(); this.grade = 'high'; this.spare = 1; this.t = 0; this.cam = { x: 0, y: 0 }; this.look = -1; this.k = 1; this.stats = {}; this.field = PN.YARD0; this.lamps = PN.LAMPS; this.lead = 0.22;
      const v = PN.buildVfx(); this.X = v.X; this.vfx = this.gl.texture(v.canvas, true, 2); this.waveData = new Float32Array(24); this.heroAt = [0, 0, 0, 0]; this.yard = PN.spot(0, 0, 1, 1, 1, 1, 0.5, 0.5); this.scarred = PN.spot(0, 1, 1, 0, 1, 1, 0.5, 0.5);
      this.rows = Array.from({ length: 640 }, () => []); this.rebuild();
    }
    /* Repaints the sheet when she has changed clothes or brings another beast */
    dress(who) { const key = JSON.stringify(who); if (key === this.worn) return; this.worn = key; this.who = who; this.rebuild(); }
    rebuild() {
      const a = PN.buildAtlas(this.who), S = this.S = a.S; if (this.atlas) this.gl.g.deleteTexture(this.atlas); this.atlas = this.gl.texture(a.canvas, true, a.bump ? 2 : 1.3); this.gl.tex = null; if (this.bump) this.gl.g.deleteTexture(this.bump); this.bump = a.bump ? this.gl.texture(a.bump, true, 1) : null; this.gl.bumps.clear(); if (a.bump) this.gl.bumps.set(this.atlas, this.bump); this.used = a.used;
      const kinds = ['quick', 'bull', 'water', 'fat', 'giant', 'bang', 'drum', 'thief'], g = (f) => { const o = { little: [0, 1, 2, 3].map((i) => f('little' + i)) }; for (const k of kinds) o[k] = f(k); return o; }; this.calm = g((k) => S[k]); this.scared = g((k) => S[k + '!']);
      // The two halves of a torn one
      const half = (side) => (k) => { const s = S[k + '!'], m = (s.u0 + s.u1) / 2; return PN.spot(side ? m : s.u0, s.v0, side ? s.u1 : m, s.v1, s.w / 2, s.h, side ? s.ax * 2 - 1 : s.ax * 2, s.ay * 0.8); }; this.torn = [g(half(0)), g(half(1))];
    }
    setLook(i) { const res = this.grade === 'high' && this.fine ? 3072 : 2048; if (i === this.look && res === this.res) return; this.look = i; this.res = res; if (this.ground) this.gl.g.deleteTexture(this.ground); this.ground = this.gl.texture(this.paint(i, res), true); this.gl.tex = null; }
    paint(i, res) { return PN.paintGround(i, res); }
    scale(W, H) { return Math.max(0.4, Math.sqrt(W * H / 1060000)); }
    /* grade: low, mid, high. spare: how much of that grade the machine keeps up with, 0..1 */
    level(grade, spare) { const was = this.grade; this.spare = spare; this.grade = grade; this.fx.level(grade, spare); if (was !== grade && this.W) { this.resize(); if (this.look >= 0) this.setLook(this.look); } }
    resize() {
      const W = this.c.clientWidth || innerWidth, H = this.c.clientHeight || innerHeight, G = this.fx.G, d = Math.min(G.dpr, devicePixelRatio || 1) * (this.grade === 'low' ? 0.8 : 1);
      this.W = W; this.H = H; this.c.width = Math.round(W * d); this.c.height = Math.round(H * d); this.dpr = this.c.width / W; this.fine = this.gl.g.getParameter(this.gl.g.MAX_TEXTURE_SIZE) >= 4096 && W >= 1000;
      this.k = this.scale(W, H); this.gl.glowScale = G.glow; this.gl.carved = !!this.bump && this.grade !== 'low'; this.gl.size(this.c.width, this.c.height); if (this.scar !== G.scar) { this.scar = G.scar; this.gl.scars(G.scar); }
    }
    view() { return { w: this.W / this.k / 2, h: this.H / this.k / 2 }; }
    toScreen(x, y) { const k = this.k * this.z; return [(x - this.cx) * k + this.W / 2, (y - this.cy) * k + this.H / 2]; }
    sp(n, x, y, s, rot, col, fl, sx) { const q = this.S[n]; this.gl.quad(q, x, y, q.w * s * (sx || 1), q.h * s, rot || 0, col === undefined ? WHITE : col, fl || 0); }
    box(x, y, w, h, rot, col) { this.gl.quad(this.S.px, x, y, w, h, rot, col, 0); }
    seg(x0, y0, x1, y1, w, col) { const dx = x1 - x0, dy = y1 - y0; this.box((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(dx, dy) + w * 0.5, w, Math.atan2(dy, dx), col); }
    add(n, x, y, w, h, rot, c, a) { this.gl.quad(this.S[n], x, y, w, h, rot, rgba(c[0], c[1], c[2], a > 1 ? 1 : a), 0); }
    seen(x, y, m) { return Math.abs(x - this.cx) < this.vw + m && Math.abs(y - this.cy) < this.vh + m; }
    dark(x, y, r, a) { this.gl.quad(this.S.shadow, x, y, r * 2.3, r * 1.1, 0, rgba(0.05, 0.01, 0.09, a), 0); }
    put(y, k, q) { const i = Math.max(0, Math.min(639, ((y - this.y0) / 4) | 0)); this.rows[i].push(k, q); if (i >= this.top) this.top = i + 1; }

    /* From back to front: ground and its marks, shadows, everything that stands in the yard, effects;
       then light and glow are worked in; then, on the finished picture where no effect can hide them:
       danger marks, the girl, damage figures. The readouts are page elements above it all. */
    draw(S, dt, o) {
      o = o || {}; const G = this.gl, fx = this.fx, s = this.S, p = S.p, t = this.t += dt, F0 = this.field, V = this.view(), look = PN.LOOKS[this.look], alive = S.state !== 'lost', D = fx.G;
      G.quads = G.calls = 0; this.flame = (PN.OUTFITS[this.who && this.who.outfit] || PN.OUTFITS.red).fire; WHEEL[0] = this.flame;
      // Camera leads the runner a little and stays inside the walls
      const lim = (v, h, half) => { const m = Math.max(0, half + F0.pad - h); return PN.clamp(v, -m, m); }, e = 1 - Math.exp(-dt * 7);
      this.cam.x += (p.x + p.vx * this.lead - this.cam.x) * e; this.cam.y += (p.y + p.vy * this.lead - this.cam.y) * e; const z = this.z = (o.zoom || 1) * (1 + fx.zoom), vw = this.vw = V.w / z, vh = this.vh = V.h / z;
      const cx = this.cx = lim(this.cam.x + (o.ox || 0), vw, F0.hw) + (fx.sx || 0), cy = this.cy = lim(this.cam.y - 14 + (o.oy || 0), vh, F0.hh) + (fx.sy || 0), kx = 2 * this.k * z / this.W, ky = 2 * this.k * z / this.H;
      fx.view.x = cx; fx.view.y = cy; fx.view.w = vw; fx.view.h = vh;
      // The busier it is around her, the more the effects there step aside
      this.busy = (this.busy || 0) + (Math.min(1, fx.crowdAt(p.x, p.y) * 0.6 + S.wheel.length * 0.03) - (this.busy || 0)) * Math.min(1, dt * 6); const clear = alive && !o.demo ? 0.45 + 0.4 * this.busy : alive ? 0.4 : 0;
      G.hero[0] = p.x; G.hero[1] = p.y - 26; G.hero[2] = S.sim ? 60*PN.K3 : 96; G.hero[3] = S.sim ? Math.max(0.6,clear) : clear;

      this.scars(cx, cy, kx, ky);
      /* ---- scene ---- */
      G.target('scene', [0, 0, 0]); G.camera(cx, cy, kx, ky); G.mode(0); G.keepClear(false); G.bind(this.ground); G.quad(this.yard, 0, 0, F0.sw, F0.sh, 0, WHITE, 0);
      G.bind(G.buf.scar.t); G.quad(this.scarred, 0, 0, F0.sw, F0.sh, 0, rgba(1, 1, 1, 0.85), 0);
      G.bind(this.vfx); for (let i = 0, n = D.litter; i < n; i++) { const q = fx.litter[i]; if (q.on && this.seen(q.x, q.y, 10)) G.quad(this.X['scrap' + q.v], q.x, q.y, q.size * 1.5, q.size, q.rot, rgba(q.c[0], q.c[1], q.c[2], 0.95), 0); }
      G.bind(this.atlas); this.string(S, (x, y, m) => this.seen(x, y, m));
      this.y0 = cy - V.h - 60; this.top = 0; let shown = 0; const F = S.foes;
      // Shadows first, all in one layer, so none ever falls across a neighbour's face
      for (let i = 0; i < F.length; i++) {
        const f = F[i]; if (!this.seen(f.x, f.y, f.r > 40 ? 170 : 34)) continue; shown++;
        if (f.type === 'boss') { this.dark(f.x, f.y, 56, f.air > 0 ? 0.6 : 0.45); for (let j = 0; j < f.segs.length; j++) { const q = f.segs[j]; this.dark(q.x, q.y, 32, 0.42); q.i = j; q.b = f; this.put(q.y - 1, 2, q); } this.put(f.y, 1, f); } else { G.quad(s.shadow, f.x + 3, f.y + 1, f.r * 2.5, f.r * 1.05, 0, SHADE, 0); this.put(f.y, 0, f); }
      }
      this.shown = shown;
      for (let i = 0; i < fx.bodies.n; i++) { const b = fx.bodies.a[i]; this.dark(b.x, b.y, 14, 0.3); this.put(b.y + 2, 4, b); }
      for (const c of S.picks) if (this.seen(c.x, c.y, 20)) this.put(c.y - 4, 5, c);
      for (const l of this.lamps) if (this.seen(l[0], l[1], 90)) this.put(l[1] + 6, 6, l);
      for (const q of this.scenery || PN.SCENERY[this.look]) if (this.seen(q[1], q[2] - 60, 190)) this.put(q[2], 9, q);
      for (const q of S.relics) if (this.seen(q.x, q.y, 90)) { this.dark(q.x, q.y, 36, 0.5); this.put(q.y, 10, q); }
      this.props(S);
      if (S.pet && alive) { this.dark(S.pet.x, S.pet.y, 19, 0.4); this.put(S.pet.y, 8, S.pet); } if (alive) { this.dark(p.x, p.y, 18, 0.5); this.put(p.y, 7, p); }
      for (let i = 0; i < this.top; i++) { const row = this.rows[i]; for (let j = 0; j < row.length; j += 2) this.upright(S, row[j], row[j + 1], t); row.length = 0; }
      for (const d of S.dragons) this.dragon(d, t);
      for (const b of S.bombs) if (b.t > 0) { const u = b.t / b.dur, x = PN.lerp(b.x0, b.x, u), y = PN.lerp(b.y0, b.y, u); this.dark(x, y, 9, 0.3); this.sp('barrel', x, y + 6 - Math.sin(u * Math.PI) * 130, 0.42, u * 11); }
      for (const q of S.shots) if (q.t > 0 && q.kind === 'rocket') this.sp('rocket', q.x, q.y - 12, 1.05, Math.atan2(q.vy, q.vx) + Math.PI / 2);
      this.air(t, cx, cy, V, 0); this.effects(S, t);

      /* ---- light ---- */
      const night = o.dark || S.fate.dark ? 0.42 : 1, calm = fx.calm ? 0.55 : 1, A = look.amb; G.target('light', [A[0] * night, A[1] * night, A[2] * night, 0]); G.lightPass = true; G.bind(this.atlas); G.mode(1);
      const lamp = (x, y, r, c, a) => { if (this.seen(x, y, r)) G.quad(s.glow, x, y, r * 2, r * 1.7, 0, rgba(c[0], c[1], c[2], a > 1 ? 1 : a), 0); };
      for (let i = 0; i < this.lamps.length; i++) lamp(this.lamps[i][0], this.lamps[i][1] + 10, 260, look.lamp, 0.66 + 0.08 * Math.sin(t * 3 + i * 2));
      if (alive) lamp(p.x, p.y - 10, 270 + S.level * 4, [1, 0.9, 0.76], 0.55);
      for (const q of S.relics) lamp(q.x, q.y - 20, 170, look.lamp, q.cd > 0 ? 0.2 : 0.7);
      if (S.pet && alive) lamp(S.pet.x, S.pet.y - 20, 150 + S.pet.form * 40, [1, 0.9, 0.75], 0.4);
      this.propLight(S, lamp, t);
      if (S.whirl) lamp(S.whirl.x, S.whirl.y, S.whirl.r * 2.2, [0.55, 0.5, 1], 0.7);
      for (const f of S.fires) lamp(f.x, f.y, f.r * 2.4, [1, 0.58, 0.28], (f.low ? 0.3 : 0.5) * Math.min(1, (f.dur - f.t) * 2) * (0.9 + 0.1 * Math.sin(t * 17 + f.x)));
      for (const d of S.dragons) { lamp(d.x, d.y, 280, [1, 0.62, 0.3], 0.7); if (d.tail[20]) lamp(d.tail[20].x, d.tail[20].y, 200, [1, 0.5, 0.25], 0.4); }
      if (alive) for (let i = 0; i < S.wheel.length; i += 2) lamp(S.wheel[i].x, S.wheel[i].y, 150, WHEEL[S.wheel[i].kind], 0.3);
      if (S.ultT > 0) lamp(p.x, p.y, Math.max(V.w, V.h) * 1.9, [1, 0.8, 0.55], 0.4); if (S.boss) lamp(S.boss.x, S.boss.y - 30, 230, [1, 0.7, 0.55], 0.4);
      const crowd = 1 / (1 + Math.max(0, fx.L.n - 10) * 0.05); for (let i = 0; i < fx.L.n; i++) { const l = fx.L.a[i]; lamp(l.x, l.y, l.r, l.c, l.life / l.max * l.pow * crowd * calm); }
      if (D.heat && !fx.calm) { G.mode(3); const hot = (x, y, r, a) => { if (this.seen(x, y, r)) G.quad(s.glow, x, y, r * 2, r * 2.4, 0, rgba(0, 0, 0, a > 1 ? 1 : a), 0); }; for (const f of S.fires) if (!f.low) hot(f.x, f.y - f.r, f.r * 1.5, 0.6); for (const d of S.dragons) hot(d.x, d.y - 30, 90, 0.7); for (let i = 0; i < fx.embers.n; i++) { const q = fx.embers.a[i]; hot(q.x, q.y - q.r * 0.5, q.r * 1.5, 0.8 * q.life / q.max); } }
      G.flush(); G.lightPass = false;

      /* ---- glow: only what truly shines is drawn here, and only this is blurred into bloom ---- */
      G.target('glow', [0, 0, 0]); G.mode(1); G.keepClear(true);
      for (let i = 0; i < this.lamps.length; i++) { const l = this.lamps[i]; if (this.seen(l[0], l[1], 80)) this.add('glow', l[0], l[1] - 66, 86, 86, 0, look.lamp, 0.36 + 0.05 * Math.sin(t * 5 + i)); }
      this.tip(S, t); this.air(t, cx, cy, V, 1);
      for (const q of S.relics) if (q.cd <= 0 && this.seen(q.x, q.y, 120)) { const u = (t * 0.7) % 1; this.add('dash', q.x, q.y, 104, 90, t * 0.8, [1, 0.85, 0.45], 0.7); this.add('ring', q.x, q.y, 90 + u * 60, 78 + u * 52, 0, [1, 0.8, 0.4], 0.5 * (1 - u)); this.add('glow', q.x, q.y - 26, 120, 120, 0, [1, 0.7, 0.3], 0.22); }
      if (S.pet && S.pet.form && alive) { const g = S.pet, c = AURA[g.id]; this.add('glow', g.x, g.y - g.z - 24, 84 + g.form * 24, 84 + g.form * 24, 0, c, 0.16 + g.form * 0.08); for (let i = 0; i < g.form * 3; i++) { const a = t * 2.4 + i / (g.form * 3) * TAU; this.add('flare', g.x + Math.cos(a) * 34, g.y - g.z - 24 + Math.sin(a) * 18, 20, 20, a, c, 0.7); } }
      for (let i = 0; i < fx.hearths.n; i++) { const h = fx.hearths.a[i], a = h.life / 0.5 * 0.6 * calm; this.hatch(h.poly, 7, (x0, x1, y) => this.add('px', (x0 + x1) / 2, y, x1 - x0, 6, 0, [1, 0.62, 0.24], a)); }
      for (let i = 0; i < fx.P.n; i++) {
        const q = fx.P.a[i]; if (q.k !== 0 && q.k !== 2) continue; const y = q.y - q.z; if (!this.seen(q.x, y, 40)) continue; const u = q.life / q.max, c = q.c;
        if (q.k === 2) { const a = Math.min(1, u * 2) * (0.6 + 0.4 * Math.sin(q.life * 21 + q.x)); this.add('glow', q.x, y, q.size * 3, q.size * 3, 0, c, a * 0.7); this.add('px', q.x, y, q.size * 0.5, q.size * 0.5, 0.78, c, a); continue; }
        // A spark is drawn out along its own path, thick at the head and gone at the tail
        const vy = q.vy - q.vz, v = Math.sqrt(q.vx * q.vx + vy * vy) || 1, a = Math.min(1, u * 1.7) * (q.tw && u < 0.6 ? 0.35 + 0.65 * Math.abs(Math.sin(q.life * 46)) : 1), l = Math.max(q.size * 1.8, v * 0.1), w = Math.max(0, u - 0.75) * 1.4;
        G.quad(s.streak, q.x - q.vx / v * l * 0.4, y - vy / v * l * 0.4, l, q.size * (0.6 + u * 0.7), Math.atan2(vy, q.vx), rgba(Math.min(1, c[0] + w), Math.min(1, c[1] + w), Math.min(1, c[2] + w), a), 0);
      }
      this.magic(S, t); this.propGlow(S, t); this.blastLight(calm);
      for (const f of F) if (f.elite && this.seen(f.x, f.y, 60)) this.add('glow', f.x, f.y - 26, 86, 86, 0, [1, 0.7, 0.2], 0.3);
      const lit = (0.4 + 0.6 * calm) * 0.8, rich = this.grade !== 'low';
      if (alive && S.wheel.length && rich && !this.plain) { const R0 = S.wheel[0].R / 0.66; G.art(5, p.x, p.y - 8, R0, R0, t, 0, 0.3, this.flame, [0.35, 0.7, 1], (0.42 + Math.min(0.2, S.level * 0.008)) * lit * (0.5 + 0.5 * S.heat)); }
      if (rich) for (const f of S.fires) if (!f.low && this.seen(f.x, f.y, 150)) { const a = Math.min(1, f.t * 4, (f.dur - f.t) * 3); G.art(2, f.x, f.y - f.r * 1.4, f.r * 0.85, f.r * 1.55, t, 0, (f.x * 0.013) % 1, [1, 0.9, 0.72], [0.55, 0.5, 0.95], a * 0.75 * lit); }
      if (S.whirl) { const w = S.whirl, a = Math.min(1, w.t * 4, (w.dur - w.t) * 6 + 0.4), z = w.r * (1.05 - 0.25 * Math.pow(w.t / w.dur, 3)); G.art(0, w.x, w.y, z, z * 0.9, t, 0, 0.5, [0.72, 0.52, 1], [0.2, 0.3, 0.95], a * lit); }
      for (let i = 0; i < fx.arts.n; i++) { const q = fx.arts.a[i], u = 1 - q.life / q.max; if (this.seen(q.x, q.y, Math.max(q.w, q.h))) G.art(q.k, q.x, q.y, q.w, q.h, t, u, q.seed, q.c1, q.c2, q.a * lit * Math.min(1, u * 7, (1 - u) * 3)); }
      for (const c of S.picks) if (this.seen(c.x, c.y, 10) && ((t * 1.3 + c.x * 0.013) % 1) < 0.12) this.add('flare', c.x + 3, c.y - 10, 20, 20, 0, [1, 0.9, 0.6], 0.8);
      G.ribbons(); G.keepClear(false);

      const W = this.waveData, scale = this.k * z / this.H, bend = fx.calm ? 0.3 : 1, wh = S.whirl, ux = (x) => (x - cx) * kx * 0.5 + 0.5, uy = (y) => 0.5 - (y - cy) * ky * 0.5; let n = 0;
      for (let i = 0; i < fx.waves.n; i++) { const w = fx.waves.a[i], u = 1 - w.life / w.max; W[n++] = ux(w.x); W[n++] = uy(w.y); W[n++] = w.r * scale * (1 - Math.pow(1 - u, 2)); W[n++] = w.s * (1 - u) * bend; }
      const H = this.heroAt; H[0] = ux(p.x); H[1] = uy(p.y - 26); H[2] = 96 * scale; H[3] = clear * 0.55; const low = p.hp < p.max * 0.3 && S.state === 'play' && !o.demo;
      G.compose({ T: t, waves: W, waveN: n / 4, hero: H, hole: wh && [ux(wh.x), uy(wh.y), wh.r * 1.25 * scale, Math.min(1, wh.t * 3, (wh.dur - wh.t) * 8) * bend], bloom: D.bloom * calm, dim: fx.calm ? 0 : Math.max(o.dim || 0, S.ultT > 0 ? 0.42 : 0, S.whirl ? 0.3 : 0, S.burns.length ? 0.3 : 0, Math.min(0.42, fx.hush)), red: Math.max(fx.red, low ? 0.45 + 0.25 * Math.sin(t * 7) : 0) });

      /* ---- on top of the finished picture ---- */
      G.target(null); G.camera(cx, cy, kx, ky); G.mode(0); G.bind(this.atlas);
      if (!o.demo) this.overlay(S, dt, t, V); else if (alive) { this.hero(S, p, t); } G.flush();
      const st = this.stats; st.calls = G.calls; st.quads = G.quads; st.shown = shown;
    }

    /* Presses new marks into the ground picture, and lets the whole of it weather a little now and then,
       so a long night grows worn but never black */
    scars(cx, cy, kx, ky) {
      const fx = this.fx, G = this.gl, Q = fx.stamps; if (fx.fresh) { fx.fresh = false; this.marks = 0; G.scars(this.scar); this.aged = this.t; } if (!Q.length && this.t - this.aged < 4) return;
      G.target('scar'); G.camera(0, 0, 2 / this.field.sw, 2 / this.field.sh); G.keepClear(false); if (this.t - this.aged >= 4) { this.aged = this.t; G.weather(0.95); } G.mode(0); G.bind(this.vfx);
      for (const q of Q) { const c = q.c || SOOT, w = q.flat ? q.s * 1.6 : q.s * 2; G.quad(this.X[q.cut], q.x, q.y, w, q.flat ? q.s * 1.2 : w * 0.76, q.rot, rgba(c[0], c[1], c[2], q.a), 0); } this.marks = (this.marks || 0) + Q.length; Q.length = 0; G.flush();
    }

    /* ---- explosions and what they throw ----
       Smoke and paper are lit by the yard; fire, stars and rings shine by themselves. Nothing here adds light on light,
       so however many go off together the colours stay the colours of cut paper. */
    effects(S, t) {
      const fx = this.fx, G = this.gl, X = this.X, B = fx.B, P = fx.P, A = P.a; G.keepClear(true); G.bind(this.vfx); G.mode(0);
      for (let i = 0; i < B.n; i++) if (B.a[i].q.smoke && B.a[i].lod < 2) this.smoke(B.a[i]);
      for (let i = 0; i < P.n; i++) { const q = A[i]; if (q.k === 1 && this.seen(q.x, q.y - q.z, 10)) { const f = Math.abs(Math.cos(q.rot * 1.7)), k = f > 0.5 ? 1 : 0.74; G.quad(X['scrap' + q.v], q.x, q.y - q.z, q.size * 1.6, q.size * (0.25 + f * 0.85), q.rot, rgba(q.c[0] * k, q.c[1] * k, q.c[2] * k, 1), 0); } }
      G.mode(2);
      // Marks still glowing from the heat
      for (let i = 0; i < fx.embers.n; i++) { const q = fx.embers.a[i], u = q.life / q.max; G.quad(X.burn0, q.x, q.y, q.r * 1.5 * (0.9 + 0.1 * u), q.r * 1.1, q.rot, rgba(1, 0.25 + u * 0.4, 0.08, u * u * 0.55), 0); }
      for (let i = 0; i < P.n; i++) { const q = A[i]; if (q.k !== 3 || !this.seen(q.x, q.y - q.z, 40)) continue; const u = 1 - q.life / q.max, f = X['lick' + Math.min(5, (u * 6) | 0)], c = q.c, y = q.y - q.z, w = q.size * 1.15 * q.v, h = q.size * 1.6; G.quad(f, q.x, y, w * 1.12, h * 1.08, q.rot, rgba(c.deep[0], c.deep[1], c.deep[2], 0.9), 0); G.quad(f, q.x, y + h * 0.07, w * 0.78, h * 0.78, q.rot, tint(c.mid, 0.95), 0); if (u < 0.6) G.quad(f, q.x, y + h * 0.15, w * 0.42, h * 0.45, q.rot, tint(c.hot, 1), 0); }
      for (let i = 0; i < B.n; i++) if (B.a[i].q.ring) this.shock(B.a[i]);
      for (let i = 0; i < B.n; i++) if (B.a[i].q.fire) this.fireball(B.a[i]);
      for (let i = 0; i < B.n; i++) if (B.a[i].q.star) this.star(B.a[i]);
      // The torn ones are cut from the beasts' own sheet
      G.bind(this.atlas); G.mode(0); G.keepClear(false);
      for (let i = 0; i < P.n; i++) { const q = A[i]; if (q.k !== 4) continue; const g = this.torn[q.face > 0 ? 1 : 0], n = q.s === 'little' ? g.little[q.v] : g[q.s], u = q.life / q.max; if (n) G.quad(n, q.x, q.y - q.z - 12, n.w, n.h, q.rot, rgba(1, 1, 1, Math.min(1, u * 3)), rgba(1, 0.95, 0.8, Math.max(0, u - 0.72) * 3)); }
    }
    /* The star: ink and cream for an instant, then red, gold and cream paper laid over each other. It snaps
       open past its size, settles, and thins away to its points. */
    star(b) {
      const q = b.q, u = b.t / q.star[2]; if (u >= 1) return; const G = this.gl, X = this.X, c = b.c, s = X[b.cut], open = u < 0.3 ? Math.sin(u / 0.3 * 1.9) * 1.06 : 1 - (u - 0.3) * 0.14, w = b.r * 2 * q.star[1] * open, rot = q.aim ? b.a : b.seed + u * 0.3, thin = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55, h = w * (q.aim ? 1 : 0.92);
      if (b.t < 0.034 && !this.fx.calm) { G.quad(s, b.x, b.y - 6, w * 1.2, h * 1.2, rot, tint(c.ink, 1), 0); G.quad(s, b.x, b.y - 6, w * 0.86, h * 0.86, rot, tint(c.cream, 1), 0); return; }
      const a = Math.min(1, thin * 2.2); G.quad(s, b.x, b.y - 6, w * 1.08, h * 1.08, rot, tint(c.deep, 0.92 * a), 0); if (b.lv > 3 && b.lod < 2 && !q.aim) G.quad(s, b.x, b.y - 6, w * 0.92, h * 0.92, rot + 0.5, tint(c.mid, 0.85 * a), 0);
      G.quad(s, b.x, b.y - 6, w * 0.84 * (0.4 + 0.6 * thin), h * 0.84 * (0.4 + 0.6 * thin), rot, tint(c.hot, a), 0); if (thin > 0.4) G.quad(s, b.x, b.y - 6, w * 0.5 * thin, h * 0.5 * thin, rot + 0.2, tint(c.cream, a), 0);
    }
    /* The fireball: lumps of cloud in three colours. Each colour goes down as one layer, so the lumps read as one mass. */
    fireball(b) {
      const q = b.q, u = (b.t - 0.035) / q.fire[2]; if (u <= 0 || u >= 1) return; const G = this.gl, X = this.X, c = b.c, n = b.lod === 2 ? 3 : b.lod ? Math.ceil(q.fire[0] * 0.6) : q.fire[0] + (b.lv > 3 ? 2 : 0), out = 1 - Math.pow(1 - u, 3), f = Math.min(7, (u * u * 9) | 0);
      for (let k = 0; k < 3; k++) {
        if (k === 2 && u > 0.55) break; const col = k === 0 ? tint(u > 0.6 ? c.ink : c.deep, 0.95) : k === 1 ? tint(u > 0.62 ? c.deep : c.mid, 1) : tint(c.hot, 1), z = [1.14, 0.9, 0.55][k] * (k === 2 ? 1 - u * 0.9 : 1);
        for (let i = 0; i < n; i++) { const h1 = hash(b.seed, i), h2 = hash(b.seed, i + 31), a = q.aim ? b.a + (h1 - 0.5) * 1.5 : i / n * TAU + h1 * 0.7, d = b.r * (i === 0 ? 0 : 0.2 + 0.52 * out * (0.7 + 0.5 * h2)), w = b.r * 2 * q.fire[1] * (0.55 + 0.45 * Math.min(1, u * 5)) * (0.72 + 0.5 * h2) * z; G.quad(X[(i & 1 ? 'puffa' : 'puffb') + Math.max(0, f - (k === 0 ? 0 : 1) + (k === 1 && u > 0.5 ? 1 : 0))], b.x + Math.cos(a) * d, b.y - 4 + Math.sin(a) * d * 0.84 - out * b.r * 0.18, w, w * 0.94, h1 * 6, col, 0); }
      }
    }
    shock(b) {
      const q = b.q, R = q.ring[0], G = this.gl, n = b.lod === 2 ? 1 : R.length; for (let i = 0; i < n; i++) { const u = (b.t - 0.02 - i * 0.12) / q.ring[2]; if (u <= 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 3), w = b.r * 2 * q.ring[1] * (0.3 + 0.7 * e) * (1 - i * 0.16), a = Math.min(1, (1 - u) * 1.7), rot = b.seed + (i & 1 ? -1 : 1) * u * 0.5, s = this.X[R[i]]; if (b.lod < 2) G.quad(s, b.x, b.y + 2, w * 1.03, w * 0.89, rot, tint(b.c.deep, a * 0.6), 0); G.quad(s, b.x, b.y, w, w * 0.86, rot, tint(i ? b.c.hot : b.c.mid, a * 0.95), 0); }
    }
    /* Cartoon smoke: it swells, drifts up with the wind, and is eaten into holes */
    smoke(b) {
      const q = b.q, G = this.gl, X = this.X, C = b.c.smoke, n = b.lod ? Math.ceil(q.smoke[0] * 0.5) : q.smoke[0], wind = this.fx.windX;
      for (let i = 0; i < n; i++) {
        const h1 = hash(b.seed, i + 60), h2 = hash(b.seed, i + 90), u = (b.t - 0.06 - h1 * 0.14) / (q.smoke[2] * (0.75 + 0.25 * h2)); if (u <= 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 2.4), a = q.aim ? b.a + (h1 - 0.5) * 1.2 : i / n * TAU + h2, d = b.r * (0.3 + 0.62 * e), w = b.r * 2 * q.smoke[1] * (0.5 + 0.6 * e) * (0.7 + 0.5 * h2), f = Math.min(7, (u * 8) | 0), x = b.x + Math.cos(a) * d + wind * u * q.smoke[2] * 0.8, y = b.y + Math.sin(a) * d * 0.8 - u * b.r * 0.55 - 4, s = X[(i & 1 ? 'puffb' : 'puffa') + f], al = 0.86 * Math.min(1, (1 - u) * 2.2);
        G.quad(s, x, y + w * 0.06, w * 1.08, w * 1.02, h1 * 6, tint(C[1], al), 0); G.quad(s, x, y, w * 0.94, w * 0.88, h1 * 6, tint(C[0], al), 0);
      }
    }
    /* What little real light a blast gives off. Each spot has a budget; see room() in fx.js. */
    blastLight(calm) { const B = this.fx.B; for (let i = 0; i < B.n; i++) { const b = B.a[i], u = b.t / 0.28; if (u >= 1 || b.q.weight < 1 || !b.q.star) continue; if (b.t < 0.05 && !b.room) { b.room = this.fx.room(b.x, b.y, 0.5); } const w = b.r * 2.6; this.add('glow', b.x, b.y - 6, w, w * 0.9, 0, b.c.mid, 0.42 * (1 - u) * (b.room || 0.5) * calm); if (u > 0.9) b.room = 0; } }

    /* Danger, drawn over every effect. Each threat has its own shape as well as its own colours, so it can be told
       apart without them: a charge is a lane of chevrons, a leap is a ring of teeth, a water ball a drop in a diamond. */
    warnings(S, t) {
      const G = this.gl, still = this.fx.calm;
      for (const f of S.foes) {
        if (f.mode === 'aim') {
          const boss = f.type === 'boss', L = boss ? 560 : 290, w = boss ? 92 : 34, a = Math.atan2(f.ay, f.ax), u = PN.clamp(1 - f.mt / (boss ? f.aimT : 0.8), 0, 1), at = (d, o, l, h, c) => this.box(f.x + f.ax * d - f.ay * o, f.y + f.ay * d + f.ax * o, l, h, a, c);
          at(L / 2, 0, L, w, rgba(0.62, 0.02, 0.1, 0.34)); at(L * u / 2, 0, L * u, w, rgba(0.95, 0.12, 0.14, 0.42)); for (const o of [-1, 1]) { at(L / 2, o * w / 2, L, 6, rgba(0.2, 0.02, 0.08, 0.9)); at(L / 2, o * w / 2, L, 3, rgba(1, 0.86, 0.3, 1)); }
          const gap = boss ? 70 : 48, run = still ? 0 : (t * 150) % gap; for (let d = gap * 0.4 + run; d < L - 8; d += gap) { this.sp('arrow', f.x + f.ax * d, f.y + f.ay * d, w / 40, a, rgba(0.2, 0.02, 0.08, 0.85)); this.sp('arrow', f.x + f.ax * d, f.y + f.ay * d, w / 52, a, rgba(1, 0.9, 0.4, 1)); }
          this.alarm(f.x, f.y - (boss ? 178 : 66), boss ? 1.5 : 0.9, t);
        } else if (f.mode === 'slam') {
          const u = PN.clamp(1 - f.mt / 1.25, 0, 1), x = PN.clamp(f.tx, -PN.HALF, PN.HALF), y = PN.clamp(f.ty, -PN.HALF, PN.HALF), q = 260 * (1.5 - 0.5 * u); G.quad(this.S.disc, x, y, 260, 230, 0, rgba(0.62, 0.02, 0.1, 0.36), 0); G.quad(this.S.disc, x, y, 260 * u, 230 * u, 0, rgba(0.95, 0.12, 0.14, 0.42), 0);
          G.bind(this.vfx); G.quad(this.X.teeth, x, y + 2, 276, 244, still ? 0 : t * 0.5, rgba(0.2, 0.02, 0.08, 0.95), 0); G.quad(this.X.teeth, x, y, 266, 235, still ? 0 : t * 0.5, rgba(1, 0.86, 0.3, 1), 0); if (!still) G.quad(this.X.petals, x, y, q, q * 0.88, -t, rgba(1, 0.3, 0.25, 0.8), 0); G.bind(this.atlas); this.alarm(x, y - 10, 1.4, t);
        }
      }
      for (const b of S.blobs) { const x = b.x, y = b.y - 16, r = 25 + (still ? 0 : Math.sin(t * 12) * 2); this.box(x, y, r, r, 0.785, rgba(0.2, 0.02, 0.12, 0.9)); this.box(x, y, r - 4, r - 4, 0.785, rgba(1, 0.86, 0.3, 1)); this.box(x, y, r - 8, r - 8, 0.785, rgba(0.1, 0.16, 0.36, 1)); this.sp('blob', x, y + 1, 0.86, Math.sin(b.t * 9) * 0.2); }
    }
    alarm(x, y, s, t) { const G = this.gl, k = s * (this.fx.calm ? 1 : 1 + 0.14 * Math.sin(t * 22)); G.bind(this.vfx); G.quad(this.X.bang, x, y, 30 * k, 40 * k, 0, rgba(0.2, 0.02, 0.08, 1), 0); G.quad(this.X.bang, x, y, 21 * k, 31 * k, 0, rgba(1, 0.86, 0.3, 1), 0); G.bind(this.atlas); }
    /* Fills a polygon with slanted stripes, like cut paper */
    hatch(poly, step, fn) {
      let lo = 1e9, hi = -1e9; for (const q of poly) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
      for (let y = Math.ceil(lo / step) * step; y < hi; y += step) { const xs = []; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > y) !== (b.y > y)) xs.push((b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 1) fn(xs[i], xs[i + 1], y); }
    }
    string(S, seen) {
      const str = S.str, P = str.pts, n = P.length, t = this.t, G = this.gl;
      for (const l of str.loops) { const k = Math.min(1, l.age * 6), a = 0.86 + 0.1 * Math.sin(t * 7); this.hatch(l.poly, 10, (x0, x1, y) => { const m = (x0 + x1) / 2, w = (x1 - x0) * k; this.box(m, y, w, 5.5, 0, rgba(1, 0.78, 0.25, a * 0.6)); this.box(m, y + 5, w, 4.6, 0, rgba(0.95, 0.3, 0.2, a * 0.45)); }); }
      const one = (q, i, len) => {
        const k = len - 1 - i; if (!seen(q.x, q.y, 20)) return;
        const near = P2[i + 1] || P2[i - 1]; if (!near) return; const a = P2[i + 1] ? Math.atan2(near.y - q.y, near.x - q.x) : Math.atan2(q.y - near.y, q.x - near.x), side = i % 2 ? 1 : -1, sz = 0.8 + 0.5 * Math.min(1, k / 56);
        this.sp(q.wet ? 'wet' : (i % 7 === 0 ? 'cracker2' : 'cracker'), q.x + Math.cos(a + side * 1.57) * 3.6 * sz, q.y + Math.sin(a + side * 1.57) * 4 * sz, sz, a + (side > 0 ? 0.65 : Math.PI - 0.65));
      };
      let P2;
      const lay = (Q) => { P2 = Q; for (let i = 1; i < Q.length; i++) if (!Q[i].popped && !Q[i - 1].popped && seen(Q[i].x, Q[i].y, 20)) { this.seg(Q[i - 1].x, Q[i - 1].y + 3, Q[i].x, Q[i].y + 3, 11, rgba(0.05, 0.01, 0.08, 0.28)); } for (let i = 1; i < Q.length; i++) if (!Q[i].popped && !Q[i - 1].popped && seen(Q[i].x, Q[i].y, 20)) this.seg(Q[i - 1].x, Q[i - 1].y, Q[i].x, Q[i].y, 2.6, rgba(1, 0.86, 0.6, 1)); for (let i = 0; i < Q.length; i++) if (!Q[i].popped) one(Q[i], i, Q.length); };
      for (const b of S.burns) lay(b.pts);
      lay(P);
      // The tail shows how big the finale will be
      if (n > 12 && S.canString) { const R = (62 + n * 1.3) * S.wide, a = Math.min(1, (n - 12) / 14); G.quad(this.S.disc, P[0].x, P[0].y, R * 2, R * 1.9, 0, rgba(1, 0.66, 0.2, 0.09 * a), 0); G.quad(this.S.dash, P[0].x, P[0].y, R * 2.1, R * 2, t * 0.4, rgba(1, 0.86, 0.45, 0.62 * a), 0); }
    }
    tip(S, t) {
      for (const b of S.burns) for (const f of b.fuses) if (f.x !== undefined) { this.add('glow', f.x, f.y - 5, 96, 96, 0, [1, 0.7, 0.35], 0.7); this.add('flare', f.x, f.y - 5, 110, 110, t * 9, [1, 0.9, 0.66], 0.8); }
    }
    /* The light her spells carry. Trails are ribbons, which taper; only heads get a glow. */
    magic(S, t) {
      const G = this.gl, p = S.p, fx = this.fx, hot = [1, 0.72, 0.36], T = this.pts || (this.pts = new Float32Array(64)), alive = S.state !== 'lost';
      const arc = (R, a, len, n) => { for (let j = 0; j < n; j++) { const q = a + len * j / (n - 1); T[j * 2] = p.x + Math.cos(q) * R; T[j * 2 + 1] = p.y + Math.sin(q) * R - 8; } return n; };
      if (alive && S.wheel.length) {
        const R = S.wheel[0].R, dim = 0.45 + 0.55 * S.heat;
        for (const q of S.wheel) { const c = WHEEL[q.kind], n = arc(R, q.a, 1.05, 12); G.ribbon(T, n, 30, c[0], c[1], c[2], 0.5 * dim); G.ribbon(T, 8, 11, Math.min(1, c[0] + 0.25), Math.min(1, c[1] + 0.25), Math.min(1, c[2] + 0.2), 0.8 * dim); const f = 1 + 0.15 * Math.sin(t * 31 + q.a); this.add('glow', q.x, q.y - 8, 58 * f, 58 * f, 0, c, 0.5 * dim); this.add('flare', q.x, q.y - 8, 66 * f, 66 * f, q.kind === 1 ? t * 21 : t * 5, q.kind === 1 ? [0.85, 0.95, 1] : [1, 0.88, 0.6], 0.8 * dim); }
      }
      if (S.spells.sparkler && S.orbs && S.state === 'play') { const big = S.spells.sparkler > 5 ? 1.4 : 1; for (const q of S.orbs) { const n = arc(Math.hypot(q.x - p.x, q.y - p.y), q.a, -0.75, 8); G.ribbon(T, n, 20 * big, 1, 0.5, 0.74, 0.7); this.add('flare', q.x, q.y - 8, 56 * big, 56 * big, t * 11 + q.a, [1, 0.8, 0.9], 0.85); } }
      for (const q of S.shots) { if (q.t < 0 || !this.seen(q.x, q.y, 40)) continue; if (q.kind === 'bee') { const a = Math.atan2(q.vy, q.vx); this.add('streak', q.x - Math.cos(a) * 20, q.y - 10 - Math.sin(a) * 20, 54, 10, a, PN.SIGNS.bee, 0.95); } else { if (q.trailN > 1) { G.ribbon(q.trail, q.trailN, 17, 1, 0.5, 0.16, 0.75); G.ribbon(q.trail, Math.min(5, q.trailN), 7, 1, 0.88, 0.5, 0.9); } this.add('glow', q.x, q.y - 12, 34, 34, 0, hot, 0.6); } }
      // Where a banger will land: a ring of beads drawing in, the breath before the blast
      for (const b of S.bombs) if (b.t > 0) { const u = b.t / b.dur, x = PN.lerp(b.x0, b.x, u), y = PN.lerp(b.y0, b.y, u) - Math.sin(u * Math.PI) * 130, w = b.r * 2 * (1.5 - 0.6 * u); this.add('flare', x, y, 40, 40, t * 12, hot, 0.85); this.add('dash', b.x, b.y, w, w * 0.88, t * 2, [1, 0.5, 0.2], 0.2 + 0.4 * u); }
      for (const d of S.dragons) { let n = 0; for (let i = 0; i < d.tail.length && n < 24; i += 2) { T[n * 2] = d.tail[i].x; T[n * 2 + 1] = d.tail[i].y - 14 + Math.sin(t * 12 - i * 0.5) * 4; n++; } G.ribbon(T, n, d.r * 2.1, 1, 0.36, 0.1, 0.42); G.ribbon(T, n, d.r * 1.1, 1, 0.66, 0.24, 0.36); this.add('glow', d.x, d.y - 14, d.r * 3, d.r * 3, 0, hot, 0.36); }
      if (fx.pathN > 1) { G.ribbon(fx.path, fx.pathN, 62, this.flame[0], this.flame[1], this.flame[2], 0.6); G.ribbon(fx.path, Math.min(fx.pathN, 12), 24, 1, 0.86, 0.5, 0.7); }
      for (let i = 0; i < fx.bolts.n; i++) { const b = fx.bolts.a[i], u = b.life / b.max, w = b.big ? 1.6 : 1; G.ribbon(b.p, b.n, 26 * w * u + 6, 0.3, 0.55, 1, 0.5 * u, true); G.ribbon(b.p, b.n, 7 * w * u + 1.5, 0.86, 0.96, 1, u, true); for (let j = 0; j < b.m; j++) this.add('flare', b.at[j * 2], b.at[j * 2 + 1], 62 * u, 62 * u, 0, [0.6, 0.86, 1], u * 0.8); }
      for (let i = 0; i < fx.falls.n; i++) { const f = fx.falls.a[i], u = 1 - f.life / 0.24, x = f.x + (1 - u) * 130, y = f.y - (1 - u) * 620, w = 96 * (1.3 - 0.5 * u); this.add('streak', x + 26, y - 124, 260, 22, Math.atan2(620, -130), f.c, 0.9); this.add('dash', f.x, f.y, w, w * 0.88, t * 3, f.c, 0.5 * u); }
    }
    dragon(d, t) {
      for (let i = d.tail.length - 1; i > 5; i -= 5) { const q = d.tail[i], n = d.tail[i - 1], z = 14 + Math.sin(t * 9 - i * 0.3) * 5; this.sp(i > 41 ? 'tail' : 'seg' + ((i / 5 | 0) % 2 ? 0 : 0), q.x, q.y - z + 14, d.r / 52 * (1.05 - i * 0.009), Math.atan2(n.y - q.y, n.x - q.x) * 0.15); }
      const n = d.tail[3] || d, a = Math.atan2(d.y - n.y, d.x - n.x), flip = Math.cos(a) < 0; const s = this.S.dragon, k = d.r / 46; this.gl.quad(s, d.x, d.y - 14, s.w * k, s.h * k * (flip ? -1 : 1), a, WHITE, 0);
    }
    upright(S, k, q, t) {
      if (k === 0) {
        const scared = S.slowT > 0 || q.stun > 0.13, h = Math.abs(Math.sin(q.hop)), j = S.slowT > 0 ? Math.sin(t * 60 + q.hop * 9) * 1.2 : 0, grow = Math.min(1, q.age * 5), sq = q.mode === 'aim' ? 1 + 0.12 * Math.sin(t * 50) : 1, F = scared ? this.scared : this.calm, qd = (!scared && S.sim && this.S[q.variant || ('mob'+(q.type==='little'?q.tier:q.type))]) || (q.type === 'little' ? F.little[q.tier] : F[q.type]);
        // Struck: it flattens against the blow, is thrown back, and springs past where it stood
        let ox = 0, oy = 0, kx = 1, ky = 1, fl = 0; if (q.jolt > 0) { const e = q.jolt * q.jolt, v = 1 - q.jolt, side = Math.abs(q.hx), b = e * Math.cos(v * 8.5) * (q.r > 40 ? 0.07 : q.r > 20 ? 0.16 : 0.3), push = e * Math.sin(v * 7.5 + 0.35) * (q.r > 40 ? 5 : q.r > 20 ? 9 : 13); ox = q.hx * push; oy = q.hy * push * 0.8; kx = 1 - b * (side * 1.5 - 0.5); ky = 1 + b * (side * 1.5 - 0.6); if (q.jolt > 0.62) fl = rgba(1, 0.95, 0.82, Math.min(0.86, (q.jolt - 0.62) * 3.4)); }
        this.gl.quad(qd, q.x + j + ox, q.y + 2 - h * 5 + oy, qd.w * q.face * grow * (1 + (1 - h) * 0.07) * sq * kx, qd.h * grow * (1 - (1 - h) * 0.07) / sq * ky, Math.sin(q.hop) * 0.09 + ox * 0.018, WHITE, fl);
        if(q.variant && !this.S[q.variant]){
          const c=q.variant==='blow'?rgba(0.9,0.94,1,1):q.variant==='jump'?rgba(1,0.76,0.04,1):rgba(0.62,0.3,0.09,1);
          this.box(q.x,q.y-q.r*2,12,12,0.785,c);
        }
        if (q.coin) this.box(q.x,q.y-q.r*3-6,10,10,Math.PI/4,rgba(1,0.8,0.16,1));
        if (q.sealed) {
          this.box(q.x,q.y-q.r*3,9,16,0.2,rgba(1,0.84,0.22,1));
          this.box(q.x,q.y-q.r*3,3,9,0.2,rgba(0.8,0.09,0.07,1));
        }
        if (!S.sim && q.r <= 20 && q.sore > 0 && Math.abs(q.x - S.p.x) + Math.abs(q.y - S.p.y) < 260) { const w = 26, y = q.y - q.r * 3 - 3, h = Math.max(0, q.hp / q.top); this.box(q.x, y, w + 4, 6.5, 0, rgba(0.16, 0.08, 0.13, 0.9)); this.box(q.x - w / 2 * (1 - h), y, w * h, 3.4, 0, rgba(1, 0.3, 0.25, 1)); }
        if ((S.sim ? q.elite || q.type === "giant" || q.type === "boss" : q.r > 20) && q.hp < q.top) { const w = q.r * 1.7, y = q.y - q.r * 2.9; this.box(q.x, y, w + 4, 8, 0, rgba(0.16, 0.08, 0.13, 0.9)); this.box(q.x - w / 2 * (1 - q.hp / q.top), y, w * q.hp / q.top, 4.5, 0, rgba(1, 0.3, 0.25, 1)); }
      } else if (k === 1) {
        const sc = q.mode === 'dizzy', z = (q.air || 0) * 190, n = this.S[sc ? 'boss!' : 'boss'], w = q.mode === 'aim' ? Math.sin(t * 60) * 3 : 0, b = 1 + 0.03 * Math.sin(t * 7);
        this.gl.quad(n, q.x + w, q.y + 6 - z, n.w * q.face * b * 1.15 * (1 + Math.max(0, q.jolt) * 0.05), n.h * 1.15 / b * (1 - Math.max(0, q.jolt) * 0.05), sc ? Math.sin(t * 6) * 0.1 : Math.sin(t * 5) * 0.05, S.sim && q.hp<=q.top/2 ? rgba(1,.55,.4,1) : WHITE, q.jolt > 0.6 ? rgba(1, 0.95, 0.82, (q.jolt - 0.6) * 1.1) : 0);
        if (sc) for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; this.sp('star', q.x + Math.cos(a) * 52, q.y - 150 + Math.sin(a) * 13, 1.4, a); }
      } else if (k === 2) { const i = q.i, z = Math.max(0, (q.b.air || 0) * 190 - i * 22); this.sp(i === 6 ? 'tail' : 'seg' + i % 2, q.x, q.y + 4 - z - Math.abs(Math.sin(t * 6 - i * 0.8)) * 5, 1.1 - i * 0.03, Math.sin(t * 5 - i) * 0.1); } else if (k === 4) { const n = q.type === 'little' ? this.scared.little[q.tier] : this.scared[q.type]; if (n) this.gl.quad(n, q.x, q.y - q.z, n.w, n.h, q.rot, WHITE, rgba(1, 0.95, 0.8, Math.max(0, 0.7 - q.t * 7))); } else if (k === 5) {
        const a = Math.min(1, q.age * 6), y = q.y - 6 - Math.abs(Math.sin(Math.min(1, q.age * 2) * Math.PI)) * 18; if (q.kind === 'coin') this.sp('coin', q.x, y, a * (q.v > 8 ? 1.7 : 1.05), 0, WHITE, 0, Math.max(0.2, Math.abs(Math.cos(t * 3 + q.x)))); else this.sp('peach', q.x, y - Math.sin(t * 4) * 3, a * 1.35);
      } else if (k === 6) this.sp('lantern', q[0], q[1] - 42, 1.05, Math.sin(t * 1.4 + q[0]) * 0.07);
      else if (k === 9) {
        const f = PN.LETTERED.has(q[0]) ? 1 : q[3] || 1, M = PN.MOVING[q[0]], w = this.fx.windX / 24, hung = q[0] === 'garland'; this.sp(q[0], q[1], q[2], 1, hung ? Math.sin(t * 0.9 + q[1]) * 0.012 * w : 0, WHITE, 0, f); if (!M) return;
        for (let i = 0; i < M.length; i++) { const m = M[i], s = Math.sin(t * (1.1 + i * 0.13) + q[1] + i * 1.7); this.sp(m[0], q[1] + m[1] * f + (m[3] === 'nod' ? s * 2.2 * w : 0), q[2] + m[2] + (m[3] === 'nod' ? s * 1.4 : 0), m[4], m[3] === 'spin' ? t * (2 + i * 0.4) * w * f : m[3] === 'sway' ? (-0.05 * w + s * 0.05 * w) : s * 0.03 * w, WHITE, 0, f); }
      }
      else if (k === 11) this.prop(S, q, t); else if (k > 11) this.other(S, k, q, t);
      else if (k === 10) { const on = q.cd <= 0, b = on ? 1 + 0.03 * Math.sin(t * 6) : 1; this.sp('r_' + q.kind, q.x, q.y + 4, 1.12 * b, 0, on ? WHITE : rgba(0.45, 0.42, 0.55, 1)); }
      else if (k === 8) {
        const go = q.moving > 0.15 || q.id === 'phoenix', f = go ? [0, 1, 2, 1][(t * (q.id === 'phoenix' ? 9 : 12) | 0) % 4] : 1, n = this.S['pet' + f]; if (!n) return; const z = 0.95 + q.form * 0.12, hop = go && q.id !== 'phoenix' ? Math.abs(Math.sin(t * 17)) * 3 : 0;
        this.gl.quad(n, q.x, q.y + 2 - q.z - hop, n.w * z * q.face, n.h * z * (1 + 0.02 * Math.sin(t * 5)), q.mode === 'leap' ? (0.5 - q.t / 0.36) * -0.9 * q.face : 0, WHITE, 0);
      } else if (k === 7) this.girl(S, q, t, WHITE, 0);
    }
    girl(S, q, t, col, fl) {
      const run = q.moving > 0.15, f = run ? [0, 1, 2, 1][(t * 13 | 0) % 4] : 1, n = this.S['kid' + f], b = run ? Math.abs(Math.sin(t * 20)) * 3.5 : 0, k = this.fx.squash, sq = 1 + 0.22 * k * Math.cos((1 - k) * 9), br = (run ? 1 : 1 + 0.02 * Math.sin(t * 4)) / sq, tilt = S.dashT > 0 ? 0.35 * q.face : run ? q.vx * 0.0005 : 0, up = S.ultT > 0 ? 34 * Math.min(1, (3.6 - S.ultT) * 4, S.ultT * 3) : 0;
      this.gl.quad(n, q.x + (fl && fl.ox || 0), q.y + 2 - b - up + (fl && fl.oy || 0), n.w * 1.18 * q.face / br, n.h * 1.18 * br, tilt, col, fl ? fl.c : 0);
    }
    /* Her last coat of paint goes on after every effect: a dark rim, then the girl herself, so she reads against anything */
    hero(S, p, t) {
      const G = this.gl, O = this.rim || (this.rim = [[-2.6, 0], [2.6, 0], [0, -2.6], [0, 2.2]].map(([ox, oy]) => ({ ox, oy, c: INKY }))), fx = this.fx, n = this.S.kid1, c = this.flame;
      for (let i = 0; i < fx.ghosts.n; i++) { const g = fx.ghosts.a[i], u = g.life / g.max; G.quad(n, g.x, g.y + 2, n.w * 1.18 * g.face, n.h * 1.18, 0.35 * g.face, rgba(1, 1, 1, u * 0.5), rgba(c[0], c[1], c[2], 0.85)); }
      G.quad(this.S.glow, p.x, p.y - 28, 130, 140, 0, rgba(0.08, 0.02, 0.1, 0.42), 0); // Just hurt and safe for a moment: the rim blinks, she herself never fades
      if (S.sim) {
        const r = PN.D3.READ, gold = rgba(1, 0.86, 0.47, 0.85);
        let x = p.x + r.haloX, y = p.y;
        for (let i = 1; i <= r.segments; i++) {
          const a = i * Math.PI * 2 / r.segments, nx = p.x + Math.cos(a) * r.haloX, ny = p.y + Math.sin(a) * r.haloY;
          this.seg(x, y, nx, ny, 2, gold); x = nx; y = ny;
        }
      }
      const safe = p.inv > 0 && S.ultT <= 0 && S.dashT <= 0 && (t * 12 | 0) % 2; for (const q of O) { q.c = S.sim ? rgba(1, 0.96, 0.82, 1) : safe ? WHITE : INKY; this.girl(S, p, t, WHITE, q); } this.girl(S, p, t, WHITE, 0); const f = 34 + 8 * Math.sin(t * 40); G.mode(1); this.add('flare', p.x + p.face * 28, p.y - 48, f, f, t * 5, [1, 0.8, 0.45], 0.8); G.mode(0);
    }
    /* What drifts through the air of each place: embers, plum petals, sky lanterns, gold leaf */
    air(t, cx, cy, V, glow) {
      if (this.grade === 'low') return; const pass = glow ? 'glow' : 'scene', add = (...a) => this.add(...a), n = this.look === 2 ? 14 : 34, W = V.w * 2 + 80, H = V.h * 2 + 80, wrap = (v, m) => ((v % m) + m) % m;
      for (let i = 0; i < n; i++) {
        const a = (i * 0.618) % 1, b = (i * 0.381 + 0.17) % 1, s = 0.7 + ((i * 0.77) % 1) * 0.6, up = this.look === 0 || this.look === 2 ? -1 : 1;
        const x = cx - W / 2 + wrap(a * W + t * (14 + 18 * b) + Math.sin(t * 0.9 + i) * 26 - cx, W), y = cy - H / 2 + wrap(b * H + up * t * (24 + 26 * a) - cy, H);
        if (this.look === 1 && pass === 'scene') this.sp('petal', x, y, s, t * (0.6 + a) + i, WHITE, 0, 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)));
        else if (this.look === 3 && pass === 'scene') this.box(x, y, 7 * s, 7 * s * Math.abs(Math.sin(t * 2.2 + i)), t + i, rgba(1, 0.82, 0.35, 0.9));
        else if (this.look === 2) { if (pass === 'scene') this.sp('skylamp', x, y, s * 0.95, Math.sin(t + i) * 0.12); else add('glow', x, y, 74 * s, 74 * s, 0, [1, 0.6, 0.25], 0.4); } else if (this.look === 0 && pass === 'glow') add('glow', x, y, 11 * s, 11 * s, 0, [1, 0.6, 0.25], 0.75 * Math.abs(Math.sin(t * 1.7 + i)));
      }
    }
    // One figure per knot of beasts, swelling as its hits add up. Those go behind her so her face stays clear; her own losses go in front.
    figures(u, hers) {
      const G = this.gl, fx = this.fx;
      for (let i = 0; i < fx.nums.n; i++) {
        const w = fx.nums.a[i], own = w.f === 'h'; if (own !== hers) continue; const v = Math.round(w.v), big = own ? 1 : w.summary ? PN.D3.READ.small : Math.min(1.1, 0.4 + Math.log10(1 + v) * 0.19) * (w.crit ? 1.45 : 1), s = big * u * (1 + 0.38 * w.pop * w.pop), a = Math.min(1, w.life * 5), c = rgba(1, 1, 1, a), fl = w.crit ? rgba(1, 0.45, 0.12, 0.45) : 0, rise = 1 - Math.pow(1 - Math.min(1, w.t / 0.7), 2), y = w.y - rise * 34, x0 = w.x + w.dir * rise, str = (own ? '-' : '') + v, G0 = GLYPH[w.f]; let l = 0; for (let k = 0; k < str.length; k++) l += this.S[G0[str[k]]].adv * s; let x = x0 - l / 2; for (let k = 0; k < str.length; k++) { const g = this.S[G0[str[k]]], d = g.adv * s; G.quad(g, x + d / 2, y, g.w * s, g.h * s, 0, c, fl); x += d; }
      }
    }
    overlay(S, dt, t, V) {
      const p = S.p, fx = this.fx, G = this.gl, u = 1 / Math.max(0.75, this.k), alive = S.state !== 'lost'; this.signs(S, t); if (S.state === 'play') { this.propMarks(S, t, V); this.warnings(S, t); this.bossMarks(S, t); }
      for (const q of S.relics) if (q.cd <= 0) this.sp('arrow', q.x, q.y - 104 + Math.sin(t * 6) * 6, 1.5, Math.PI / 2, rgba(1, 0.85, 0.35, 1));
      // Surrounded: a red ring just outside her wheel closes in again and again, tighter the longer she stands
      if (S.surrounded && S.state === 'play') { const u = fx.calm ? 1 : (t * 0.9) % 1, w = 2 * ((S.wheel.length ? S.wheel[0].R : 60) + 30 + 50 * S.heat), q = w * (1.35 - 0.35 * u); G.quad(this.S.dash, p.x, p.y - 8, w * 1.02, w * 0.96, -t * 0.5, rgba(0.2, 0.02, 0.08, 0.8), 0); G.quad(this.S.dash, p.x, p.y - 8, w, w * 0.94, -t * 0.5, rgba(1, 0.2, 0.18, 1), 0); G.quad(this.S.ring, p.x, p.y - 8, q, q * 0.94, 0, rgba(1, 0.14, 0.12, 0.3 + 0.5 * u), 0); }
      this.figures(u, false); if (S.pet && alive) this.upright(S, 8, S.pet, t); if (alive) this.hero(S, p, t);
      if (S.state === 'play') { const w = 46, h = PN.clamp(p.hp / p.max, 0, 1), y = p.y + 14; this.box(p.x, y, w + 6, 11, 0, rgba(1, 0.76, 0.26, 1)); this.box(p.x, y, w + 3, 8, 0, rgba(0.16, 0.05, 0.1, 1)); this.box(p.x - w / 2 * (1 - h), y, w * h, 5.5, 0, h > 0.3 ? rgba(0.42, 0.86, 0.36, 1) : rgba(1, 0.3, 0.25, 1)); }
      this.figures(u, true); if (this.bars) this.bars(S);
      for (let i = 0; i < fx.words.n; i++) { const w = fx.words.a[i], a = Math.min(1, w.t * 7), s = (a < 1 ? 1.9 - 0.9 * a : 1) * u, out = Math.min(1, (w.dur - w.t) * 5); this.sp(w.s, w.x, w.y - w.t * 26 - (S.ultT > 0 ? 48 : 0), s, 0, rgba(1, 1, 1, out)); }
      const b = S.boss; if (b) { const dx = b.x - this.cx, dy = b.y - 40 - this.cy, w = V.w - 34, h = V.h - 92; if (Math.abs(dx) > w + 30 || Math.abs(dy) > h + 60) { const m = Math.min(w / Math.abs(dx), h / Math.abs(dy)), a = Math.atan2(dy, dx); this.gl.quad(this.S.disc, this.cx + dx * m, this.cy + dy * m, 44, 44, 0, rgba(0.76, 0.08, 0.13, 0.95), 0); this.sp('arrow', this.cx + dx * m, this.cy + dy * m, 0.9 + 0.1 * Math.sin(t * 10), a); } }
    }
  };
})();
