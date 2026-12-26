/* Draws a simulation. Order: ground and sprites, then light, then glow, then lettering on top. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), BASE = { ax: 0.5, ay: 0.5 };
  /* The colours of her wheel: flame, lightning, light */
  const WHEEL = [[1, 0.45, 0.12], [0.45, 0.75, 1], [1, 0.82, 0.4]];
  PN.Renderer = class {
    constructor(canvas) {
      this.c = canvas; this.gl = new PN.GL(canvas); this.fx = new PN.Fx(); this.quality = 1; this.t = 0; this.cam = { x: 0, y: 0 }; this.look = -1; this.pop = 0; this.lastCount = 0; this.k = 1;
      this.rebuild();
    }
    /* Repaints the sheet when she has changed clothes or brings another beast */
    dress(who) { const key = JSON.stringify(who); if (key === this.worn) return; this.worn = key; this.who = who; this.rebuild(); }
    rebuild() { const a = PN.buildAtlas(this.who); this.S = a.S; if (this.atlas) this.gl.g.deleteTexture(this.atlas); this.atlas = this.gl.texture(a.canvas, true, 1.3); this.used = a.used;
      const g = (x) => { const o = { little: [0, 1, 2, 3].map((i) => a.S['little' + i + x]) }; for (const k of ['quick', 'bull', 'water', 'fat', 'giant']) o[k] = a.S[k + x]; return o; }; this.calm = g(''); this.scared = g('!'); }
    setLook(i) { if (i === this.look) return; this.look = i; if (this.ground) this.gl.g.deleteTexture(this.ground); this.ground = this.gl.texture(PN.paintGround(i), true); }
    resize() {
      const W = this.c.clientWidth || innerWidth, H = this.c.clientHeight || innerHeight, d = Math.min(2, devicePixelRatio || 1) * (this.quality < 0.6 ? 0.7 : 1);
      this.W = W; this.H = H; this.c.width = Math.round(W * d); this.c.height = Math.round(H * d); this.dpr = this.c.width / W;
      this.k = Math.max(0.4, Math.sqrt(W * H / 1060000)); this.gl.size(this.c.width, this.c.height);
    }
    view() { return { w: this.W / this.k / 2, h: this.H / this.k / 2 }; }
    toScreen(x, y) { const k = this.k * this.z; return [(x - this.cx) * k + this.W / 2, (y - this.cy) * k + this.H / 2]; }
    sp(n, x, y, s, rot, col, fl, sx) { const q = this.S[n]; this.gl.quad(q, x, y, q.w * s * (sx || 1), q.h * s, rot || 0, col === undefined ? WHITE : col, fl || 0); }
    box(x, y, w, h, rot, col) { const q = this.S.px; this.gl.quad(q, x, y, w, h, rot, col, 0); }
    seg(x0, y0, x1, y1, w, col) { const dx = x1 - x0, dy = y1 - y0; this.box((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(dx, dy) + w * 0.5, w, Math.atan2(dy, dx), col); }

    draw(S, dt, o) {
      o = o || {}; const G = this.gl, fx = this.fx, s = this.S, p = S.p, t = this.t += dt, V = this.view(), look = PN.LOOKS[this.look];
      G.quads = 0; this.flame = PN.OUTFITS[(this.who && this.who.outfit) || 'red'].fire; WHEEL[0] = this.flame;
      // Camera leads the runner a little and stays inside the walls
      const lim = (v, h) => { const m = Math.max(0, PN.HALF + 175 - h); return PN.clamp(v, -m, m); }, e = 1 - Math.exp(-dt * 7);
      const fx0 = p.x + p.vx * 0.22, fy0 = p.y + p.vy * 0.22; this.cam.x += (fx0 - this.cam.x) * e; this.cam.y += (fy0 - this.cam.y) * e;
      this.z = (o.zoom || 1) * (1 + fx.zoom); const sh = fx.shake * (fx.calm ? 0.3 : 0.75);
      const cx = this.cx = lim(this.cam.x + (o.ox || 0), V.w / this.z) + (Math.sin(t * 91) * sh), cy = this.cy = lim(this.cam.y - 14 + (o.oy || 0), V.h / this.z) + Math.cos(t * 83) * sh;
      const cam = [cx, cy, 2 * this.k * this.z / this.W, 2 * this.k * this.z / this.H], seen = (x, y, m) => Math.abs(x - cx) < V.w / this.z + m && Math.abs(y - cy) < V.h / this.z + m;
      G.camera(...cam);

      /* ---- scene ---- */
      G.target('scene', [0, 0, 0]); G.mode(false); G.bind(this.ground);
      G.quad({ u0: 0, v0: 0, u1: 1, v1: 1, ax: 0.5, ay: 0.5 }, 0, 0, PN.SPAN, PN.SPAN, 0, WHITE, 0); G.bind(this.atlas);
      for (const q of fx.scorch) if (seen(q.x, q.y, 90)) this.sp('scorch', q.x, q.y, q.s, q.rot, rgba(0.1, 0.04, 0.1, 0.6 * Math.max(0, 1 - q.t / 26)));
      for (const q of fx.litter) if (q && seen(q.x, q.y, 10)) this.box(q.x, q.y, q.size * 1.5, q.size, q.rot, rgba(q.c[0], q.c[1], q.c[2], 1));
      this.warnings(S);
      this.string(S, seen);
      const dark = (x, y, r, a) => G.quad(s.shadow, x, y, r * 2.3, r * 1.1, 0, rgba(0.05, 0.01, 0.09, a), 0), y0 = cy - V.h - 60, B = this.rows || (this.rows = Array.from({ length: 640 }, () => []));
      let rows = 0; const put = (y, k, q) => { const i = Math.max(0, Math.min(639, ((y - y0) / 4) | 0)); B[i].push(k, q); if (i >= rows) rows = i + 1; };
      let shown = 0;
      for (const f of S.foes) {
        if (!seen(f.x, f.y, f.r > 40 ? 170 : 34)) continue; shown++;
        if (f.type === 'boss') { dark(f.x, f.y, 52, f.air > 0 ? 0.55 : 0.4); f.segs.forEach((q, i) => { dark(q.x, q.y, 30, 0.4); q.i = i; q.b = f; put(q.y - 1, 2, q); }); put(f.y, 1, f); } else { dark(f.x, f.y, f.r, 0.4); put(f.y, 0, f); }
      }
      this.shown = shown;
      for (const b of fx.bodies) put(b.y + 2, 4, b);
      for (const c of S.picks) if (seen(c.x, c.y, 20)) put(c.y - 4, 5, c);
      for (const l of PN.LAMPS) if (seen(l[0], l[1], 90)) put(l[1] + 6, 6, l);
      for (const q of PN.SCENERY[this.look]) if (seen(q[1], q[2] - 60, 190)) put(q[2], 9, q);
      for (const q of S.relics) if (seen(q.x, q.y, 90)) { dark(q.x, q.y, 34, 0.45); put(q.y, 10, q); }
      if (S.pet && S.state !== 'lost') { dark(S.pet.x, S.pet.y, 19, 0.4); put(S.pet.y, 8, S.pet); }
      if (S.state !== 'lost') { dark(p.x, p.y, 17, 0.45); put(p.y, 7, p); }
      for (let i = 0; i < rows; i++) { const row = B[i]; for (let j = 0; j < row.length; j += 2) this.upright(S, row[j], row[j + 1], t); row.length = 0; }
      for (const b of S.blobs) { dark(b.x, b.y, 9, 0.3); this.sp('blob', b.x, b.y - 16, 1.15, Math.sin(b.t * 9) * 0.2); }
      for (const b of S.bombs) if (b.t > 0) { const u = b.t / b.dur, x = PN.lerp(b.x0, b.x, u), y = PN.lerp(b.y0, b.y, u); dark(x, y, 9, 0.3); this.sp('barrel', x, y + 6 - Math.sin(u * Math.PI) * 130, 0.42, u * 11); }
      for (const q of S.shots) if (q.t > 0 && q.kind === 'rocket') this.sp('rocket', q.x, q.y - 12, 1.05, Math.atan2(q.vy, q.vx) + Math.PI / 2);
      for (const d of S.dragons) this.dragon(d, t);
      for (const q of fx.parts) {
        if (q.k === 1) { if (seen(q.x, q.y - q.z, 10)) { const f = Math.abs(Math.cos(q.rot * 1.7)); this.box(q.x, q.y - q.z, q.size * 1.5, q.size * (0.25 + f * 0.75), q.rot, rgba(q.c[0], q.c[1], q.c[2], 1)); } } else if (q.k === 2) { const u = q.life / q.max; G.quad(s.smoke, q.x, q.y - q.z, q.size * (1.9 - u * 0.8), q.size * (1.9 - u * 0.8), q.rot, rgba(q.c[0], q.c[1], q.c[2], q.a * Math.min(1, u * 1.8)), 0); }
      }

      this.air(t, cx, cy, V, 'scene');

      /* ---- light ---- */
      const night = o.dark ? 0.6 : 1; G.target('light', look.amb.map((v) => v * night)); G.mode(true);
      const lamp = (x, y, r, c, a) => { if (seen(x, y, r)) G.quad(s.glow, x, y, r * 2, r * 1.7, 0, rgba(c[0], c[1], c[2], Math.min(1, a)), 0); };
      PN.LAMPS.forEach((l, i) => lamp(l[0], l[1] + 10, 250, look.lamp, 0.72 + 0.08 * Math.sin(t * 3 + i * 2)));
      if (S.state !== 'lost') lamp(p.x, p.y - 10, 260 + S.level * 5, [1, 0.86, 0.66], 0.62);
      for (const q of S.relics) lamp(q.x, q.y - 20, 170, look.lamp, q.cd > 0 ? 0.25 : 0.8);
      if (S.pet && S.state !== 'lost') lamp(S.pet.x, S.pet.y - 20, 150 + S.pet.form * 40, [1, 0.88, 0.7], 0.55);
      if (S.whirl) lamp(S.whirl.x, S.whirl.y, S.whirl.r * 2.2, [0.55, 0.5, 1], 0.9);
      for (const f of S.fires) lamp(f.x, f.y, f.r * 2.6, [1, 0.5, 0.2], 0.75 * Math.min(1, (f.dur - f.t) * 2));
      for (const d of S.dragons) { lamp(d.x, d.y, 300, [1, 0.55, 0.22], 0.95); if (d.tail[20]) lamp(d.tail[20].x, d.tail[20].y, 210, [1, 0.45, 0.2], 0.6); }
      if (S.state !== 'lost') for (const q of S.wheel) lamp(q.x, q.y, 150, WHEEL[q.kind], 0.5);
      if (S.spells.sparkler && S.orbs) for (const q of S.orbs) lamp(q.x, q.y, 95, [1, 0.8, 0.5], 0.42);
      if (S.ultT > 0) lamp(p.x, p.y, Math.max(V.w, V.h) * 1.9, [1, 0.72, 0.42], 0.55);
      if (S.boss) lamp(S.boss.x, S.boss.y - 30, 230, [1, 0.6, 0.45], 0.45);
      const crowd = 1 / (1 + Math.max(0, fx.lights.length - 12) * 0.05), calm = fx.calm ? 0.5 : 1;
      for (const l of fx.lights) lamp(l.x, l.y, l.r, l.c, l.life / l.max * l.pow * crowd * calm);

      /* ---- glow ---- */
      G.target('glow', [0, 0, 0]); G.gain = 1; const busy = calm / (1 + fx.heat * 0.03);
      const add = (n, x, y, w, h, rot, c, a) => G.quad(s[n], x, y, w, h, rot, rgba(c[0], c[1], c[2], Math.min(1, a)), 0);
      PN.LAMPS.forEach((l, i) => { if (seen(l[0], l[1], 80)) add('glow', l[0], l[1] - 66, 86, 86, 0, look.lamp, 0.42 + 0.05 * Math.sin(t * 5 + i)); });
      this.tip(S, add, t); this.air(t, cx, cy, V, 'glow', add);
      for (const q of S.relics) if (q.cd <= 0 && seen(q.x, q.y, 120)) { const u = (t * 0.7) % 1; add('dash', q.x, q.y, 104, 90, t * 0.8, [1, 0.85, 0.45], 0.75); add('ring', q.x, q.y, 90 + u * 60, 78 + u * 52, 0, [1, 0.8, 0.4], 0.6 * (1 - u)); add('glow', q.x, q.y - 26, 130, 130, 0, [1, 0.7, 0.3], 0.32); }
      if (S.pet && S.pet.form && S.state !== 'lost') { const g = S.pet, c = { lion: [1, 0.7, 0.25], phoenix: [1, 0.45, 0.2], tortoise: [0.3, 1, 0.8], qilin: [0.5, 0.75, 1] }[g.id]; add('glow', g.x, g.y - g.z - 24, 90 + g.form * 26, 90 + g.form * 26, 0, c, 0.22 + g.form * 0.1); for (let i = 0; i < g.form * 3; i++) { const a = t * 2.4 + i / (g.form * 3) * TAU; add('flare', g.x + Math.cos(a) * 34, g.y - g.z - 24 + Math.sin(a) * 18, 22, 22, a, c, 0.8); } }
      for (const h of fx.hearths) this.hatch(h.poly, 7, (x0, x1, y) => add('px', (x0 + x1) / 2, y, x1 - x0, 7.5, 0, [1, 0.62, 0.24], (1 - h.t / 0.5) * 0.75 * calm));
      for (const r of fx.rings) { const u = 1 - r.life / r.max, w = r.r * 2 * (0.25 + 0.8 * (1 - Math.pow(1 - u, 3))); if (seen(r.x, r.y, r.r)) add('ring', r.x, r.y, w, w * 0.86, 0, r.c, (1 - u) * 0.62 * r.w * busy); }
      for (const q of fx.parts) {
        if (q.k === 0) {
          const y = q.y - q.z; if (!seen(q.x, y, 40)) continue;
          const u = q.life / q.max, vy = q.vy - q.vz, v = Math.hypot(q.vx, vy), a = Math.min(1, u * 1.7) * (q.tw && u < 0.6 ? 0.35 + 0.65 * Math.abs(Math.sin(q.life * 46)) : 1), rot = Math.atan2(vy, q.vx), l = Math.max(q.size * 1.8, v * 0.11), c = q.c;
          // White-hot first, then its own colour
          const w = Math.max(0, u - 0.72) * 2.2; G.quad(s.streak, q.x - Math.cos(rot) * l * 0.4, y - Math.sin(rot) * l * 0.4, l, q.size * (0.6 + u * 0.7), rot, rgba(Math.min(1, c[0] + w), Math.min(1, c[1] + w), Math.min(1, c[2] + w), a), 0);
        } else if (q.k === 4) { const u = q.life / q.max, w = q.size * (0.35 + u * 0.65); add('glow', q.x, q.y - q.z, w, w * 1.5, 0, [1, 0.25 + u * 0.55, 0.06 + u * u * 0.4], Math.min(1, u * 1.6) * 0.62); } else if (q.k === 5) { const u = q.life / q.max; add('streak', q.x, q.y, 120, q.size * (0.3 + u), q.rot, q.c, u); } else if (q.k === 3) { const u = q.life / q.max; add('glow', q.x, q.y - q.z, q.size, q.size, 0, q.c, u * 0.85 * busy); if (q.size > 170) add('flare', q.x, q.y - q.z, q.size * 1.3, q.size * 1.3, 0, [1, 0.92, 0.75], u * 0.7 * busy); }
      }
      this.magic(S, add, t, busy);
      for (const f of S.foes) if (f.elite && seen(f.x, f.y, 60)) { add('ring', f.x, f.y, 78, 60, 0, [1, 0.78, 0.25], 0.8); add('glow', f.x, f.y - 26, 92, 92, 0, [1, 0.7, 0.2], 0.4); }
      const lit = 0.4 + 0.6 * calm;
      if (S.state !== 'lost' && S.wheel.length && this.quality > 0.3) { const R0 = S.wheel[0].R / 0.66; G.art(5, p.x, p.y - 8, R0, R0, t, 0, 0.3, this.flame, [0.35, 0.7, 1], (0.5 + Math.min(0.4, S.level * 0.015)) * lit); }
      for (const f of S.fires) if (!f.low && this.quality > 0.3 && seen(f.x, f.y, 150)) { const a = Math.min(1, f.t * 4, (f.dur - f.t) * 3); G.art(2, f.x, f.y - f.r * 1.55, f.r * 0.95, f.r * 1.75, t, 0, (f.x * 0.013) % 1, [1, 0.72, 0.25], [1, 0.2, 0.04], a * 0.9 * lit); }
      if (S.whirl) { const w = S.whirl, a = Math.min(1, w.t * 4, (w.dur - w.t) * 6 + 0.4), z = w.r * (1.05 - 0.25 * Math.pow(w.t / w.dur, 3)); G.art(0, w.x, w.y, z, z * 0.9, t, 0, 0.5, [0.78, 0.6, 1], [0.22, 0.35, 1], a * lit); }
      for (const q of fx.arts) { const u = 1 - q.life / q.max; if (seen(q.x, q.y, Math.max(q.w, q.h))) G.art(q.k, q.x, q.y, q.w, q.h, t, u, q.seed, q.c1, q.c2, q.a * lit * (q.k === 1 ? 1 : Math.min(1, u * 7, (1 - u) * 3))); }
      for (const c of S.picks) if (seen(c.x, c.y, 10) && ((t * 1.3 + c.x * 0.013) % 1) < 0.12) add('flare', c.x + 3, c.y - 10, 20, 20, 0, [1, 0.9, 0.6], 0.9);

      const uvx = (x) => (x - cx) * this.k * this.z / this.W + 0.5, uvy = (y) => 0.5 - (y - cy) * this.k * this.z / this.H, scale = this.k * this.z / this.H, bend = fx.calm ? 0.35 : 1;
      const waves = fx.waves.map((w) => { const u = 1 - w.life / w.max; return [uvx(w.x), uvy(w.y), w.r * scale * (1 - Math.pow(1 - u, 2)), w.s * (1 - u) * bend]; }), wh = S.whirl;
      G.compose({ waves, hole: wh && [uvx(wh.x), uvy(wh.y), wh.r * 1.25 * scale, Math.min(1, wh.t * 3, (wh.dur - wh.t) * 8) * bend], bloom: this.quality < 0.4 ? 0 : 0.9 * calm, dim: Math.max(o.dim || 0, S.ultT > 0 ? 0.35 : 0), red: Math.max(fx.red, S.p.hp < S.p.max * 0.3 && S.state === 'play' ? 0.5 + 0.3 * Math.sin(t * 7) : 0) });

      /* ---- on top ---- */
      G.target(null); G.camera(...cam); G.mode(false); G.bind(this.atlas);
      if (!o.demo) this.overlay(S, dt, t, V);
      G.flush();
    }

    /* Red ground marks: where a charge or a slam will land */
    warnings(S) {
      for (const f of S.foes) {
        if (f.mode === 'aim') {
          const L = f.type === 'boss' ? 560 : 290, w = f.type === 'boss' ? 92 : 32, a = Math.atan2(f.ay, f.ax), u = 1 - f.mt / (f.type === 'boss' ? 0.95 : 0.8);
          this.box(f.x + f.ax * L / 2, f.y + f.ay * L / 2, L, w, a, rgba(1, 0.16, 0.2, 0.26)); this.box(f.x + f.ax * L * u / 2, f.y + f.ay * L * u / 2, L * u, w, a, rgba(1, 0.2, 0.2, 0.36));
          for (let i = 1; i < L / 70; i++) this.sp('arrow', f.x + f.ax * i * 70, f.y + f.ay * i * 70, w / 46, a, rgba(1, 0.92, 0.85, 0.75));
        } else if (f.mode === 'slam') { const u = 1 - f.mt / 1.25, x = PN.clamp(f.tx, -PN.HALF, PN.HALF), y = PN.clamp(f.ty, -PN.HALF, PN.HALF); this.gl.quad(this.S.disc, x, y, 260, 230, 0, rgba(1, 0.16, 0.2, 0.26), 0); this.gl.quad(this.S.disc, x, y, 260 * u, 230 * u, 0, rgba(1, 0.2, 0.2, 0.36), 0); this.gl.quad(this.S.dash, x, y, 270, 240, 0, rgba(1, 0.9, 0.85, 0.9), 0); }
      }
    }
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
    tip(S, add, t) {
      for (const b of S.burns) for (const f of b.fuses) if (f.x !== undefined) { add('glow', f.x, f.y - 5, 110, 110, 0, [1, 0.7, 0.35], 0.9); add('flare', f.x, f.y - 5, 120, 120, t * 9, [1, 0.95, 0.8], 0.9); }
      if (S.state === 'play') { const p = S.p; add('flare', p.x + p.face * 24, p.y - 42, 40 + 9 * Math.sin(t * 40), 40 + 9 * Math.cos(t * 33), t * 5, [1, 0.8, 0.45], 0.9); }
    }
    /* Everything her spells throw into the air, drawn as light */
    magic(S, add, t, busy) {
      const p = S.p, fx = this.fx, k = Math.min(1, S.level / 25), hot = [1, 0.72, 0.36];
      if (S.state !== 'lost') { add('glow', p.x, p.y - 24, 90 + S.level * 3.2, 90 + S.level * 3.2, 0, [1, 0.66 - k * 0.2, 0.3], 0.2 + k * 0.22); for (let i = 0; i < Math.min(6, (S.level / 5) | 0); i++) { const a = t * 1.8 + i / Math.min(6, (S.level / 5) | 0) * TAU; add('flare', p.x + Math.cos(a) * 30, p.y - 26 + Math.sin(a) * 12, 24, 24, a, [1, 0.88, 0.5], 0.85); } }
      if (S.state !== 'lost' && S.wheel.length) {
        const R = S.wheel[0].R, pulse = 0.5 + 0.5 * Math.sin(t * 5.2); add('ring', p.x, p.y - 8, R * 2.12, R * 2.12, 0, [1, 0.6, 0.25], 0.3 + 0.14 * pulse); add('dash', p.x, p.y - 8, R * 1.7, R * 1.7, t * 1.4, [1, 0.8, 0.45], 0.28); add('ring', p.x, p.y - 8, R * 1.45, R * 1.45, 0, [0.5, 0.8, 1], 0.12 + 0.12 * (1 - pulse));
        for (const q of S.wheel) {
          // A comet: a bright head and a long tail bent along the circle
          const c = WHEEL[q.kind]; for (let j = 1; j < 13; j++) { const a = q.a + j * 0.085, u = 1 - j / 13; add('streak', p.x + Math.cos(a) * R, p.y + Math.sin(a) * R - 8, 30, 34 * u, a + Math.PI / 2, c, 0.8 * u); }
          const f = 1 + 0.15 * Math.sin(t * 31 + q.a); add('glow', q.x, q.y - 8, 74 * f, 74 * f, 0, c, 0.6); add('flare', q.x, q.y - 8, 84 * f, 84 * f, q.kind === 1 ? t * 21 : t * 5, q.kind === 0 ? [1, 0.85, 0.5] : [1, 1, 1], 0.95); add('glow', q.x, q.y - 8, 24, 24, 0, [1, 1, 0.95], 1);
        }
      }
      if (S.spells.sparkler && S.orbs && S.state === 'play') { const big = S.spells.sparkler > 5 ? 1.5 : 1; for (const q of S.orbs) { for (let j = 0; j < 5; j++) { const a = q.a - j * 0.13, R = Math.hypot(q.x - p.x, q.y - p.y); add('glow', p.x + Math.cos(a) * R, p.y + Math.sin(a) * R - 8, (42 - j * 6) * big, (42 - j * 6) * big, 0, hot, 0.7 - j * 0.12); } add('flare', q.x, q.y - 8, 66 * big, 66 * big, t * 11 + q.a, [1, 0.95, 0.75], 0.95); } }
      for (const q of S.shots) { if (q.t < 0) continue; const a = Math.atan2(q.vy, q.vx); if (q.kind === 'bee') { add('streak', q.x - Math.cos(a) * 22, q.y - 10 - Math.sin(a) * 22, 58, 11, a, [1, 0.78, 0.3], 0.95); add('glow', q.x, q.y - 10, 26, 26, 0, [1, 0.6, 0.25], 0.75); } else { add('streak', q.x - Math.cos(a) * 30, q.y - 12 - Math.sin(a) * 30, 60, 15, a, [1, 0.55, 0.2], 0.9); add('glow', q.x - Math.cos(a) * 12, q.y - 12 - Math.sin(a) * 12, 40, 40, 0, hot, 0.75); } }
      for (const b of S.bombs) if (b.t > 0) { const u = b.t / b.dur, x = PN.lerp(b.x0, b.x, u), y = PN.lerp(b.y0, b.y, u) - Math.sin(u * Math.PI) * 130; add('flare', x, y, 44, 44, t * 12, hot, 0.95); add('dash', b.x, b.y, b.r * 2, b.r * 1.8, t, [1, 0.5, 0.2], 0.3); }
      for (const f of S.fires) { const a = Math.min(1, f.t * 5, (f.dur - f.t) * 3); add('glow', f.x, f.y, f.r * 2.5, f.r * 2, 0, [1, 0.42, 0.12], 0.5 * a * busy); add('ring', f.x, f.y, f.r * 2, f.r * 1.75, 0, [1, 0.6, 0.2], 0.4 * a); }
      for (const d of S.dragons) { for (let i = 0; i < d.tail.length; i += 2) { const q = d.tail[i], u = 1 - i / d.tail.length; add('glow', q.x, q.y - 14, d.r * (1.1 + u * 2), d.r * (1.1 + u * 2), 0, [1, 0.3 + u * 0.4, 0.1], (0.42 * u * busy + 0.1) * (Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 90 ? 0.35 : 1)); } add('flare', d.x, d.y - 14, d.r * 4, d.r * 4, 0, hot, 0.55); }
      for (const b of S.blobs) add('glow', b.x, b.y - 14, 54, 54, 0, [0.3, 0.9, 1], 0.6);
      for (const b of fx.bolts) { const u = b.life / b.max, c = [0.55 + u * 0.45, 0.8 + u * 0.2, 1]; for (let i = 0; i < b.seg.length; i++) { const q = b.seg[i], x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2, l = Math.hypot(q[2] - q[0], q[3] - q[1]), a = Math.atan2(q[3] - q[1], q[2] - q[0]); add('px', x, y, l + 2, 3.2 * u + 0.8, a, [1, 1, 1], u); add('glow', x, y, l + 26, 30, a, c, 0.5 * u); } for (const q of b.at) add('flare', q.x, q.y - 12, 84 * u, 84 * u, 0, c, u); }
      for (const f of fx.falls) { const u = f.t / 0.24, x = f.x + (1 - u) * 130, y = f.y - (1 - u) * 620; add('streak', x + 26, y - 124, 260, 26, Math.atan2(620, -130), f.c, 0.95); add('glow', x, y, 90, 90, 0, f.c, 0.9); }
    }
    dragon(d, t) {
      for (let i = d.tail.length - 1; i > 5; i -= 5) { const q = d.tail[i], n = d.tail[i - 1], z = 14 + Math.sin(t * 9 - i * 0.3) * 5; this.sp(i > 41 ? 'tail' : 'seg' + ((i / 5 | 0) % 2 ? 0 : 0), q.x, q.y - z + 14, d.r / 52 * (1.05 - i * 0.009), Math.atan2(n.y - q.y, n.x - q.x) * 0.15); }
      const n = d.tail[3] || d, a = Math.atan2(d.y - n.y, d.x - n.x), flip = Math.cos(a) < 0; const s = this.S.dragon, k = d.r / 46; this.gl.quad(s, d.x, d.y - 14, s.w * k, s.h * k * (flip ? -1 : 1), a, WHITE, 0);
    }
    upright(S, k, q, t) {
      const hit = (f) => (f.flash > 0.05 ? rgba(1, 1, 1, f.flash * 0.8) : 0);
      if (k === 0) {
        const scared = S.slowT > 0 || q.stun > 0.13, h = Math.abs(Math.sin(q.hop)), j = S.slowT > 0 ? Math.sin(t * 60 + q.hop * 9) * 1.2 : 0, grow = Math.min(1, q.age * 5), sq = q.mode === 'aim' ? 1 + 0.12 * Math.sin(t * 50) : 1, F = scared ? this.scared : this.calm, qd = q.type === 'little' ? F.little[q.tier] : F[q.type];
        this.gl.quad(qd, q.x + j, q.y + 2 - h * 5, qd.w * q.face * grow * (1 + (1 - h) * 0.07) * sq, qd.h * grow * (1 - (1 - h) * 0.07) / sq, Math.sin(q.hop) * 0.09, WHITE, hit(q));
        if (q.r <= 20 && q.sore > 0 && Math.abs(q.x - S.p.x) + Math.abs(q.y - S.p.y) < 260) { const w = 26, y = q.y - q.r * 3 - 3, h = Math.max(0, q.hp / q.top); this.box(q.x, y, w + 4, 6.5, 0, rgba(0.16, 0.08, 0.13, 0.9)); this.box(q.x - w / 2 * (1 - h), y, w * h, 3.4, 0, rgba(1, 0.3, 0.25, 1)); }
        if (q.r > 20 && q.hp < q.top) { const w = q.r * 1.7, y = q.y - q.r * 2.9; this.box(q.x, y, w + 4, 8, 0, rgba(0.16, 0.08, 0.13, 0.9)); this.box(q.x - w / 2 * (1 - q.hp / q.top), y, w * q.hp / q.top, 4.5, 0, rgba(1, 0.3, 0.25, 1)); }
      } else if (k === 1) {
        const sc = q.mode === 'dizzy', z = (q.air || 0) * 190, n = this.S[sc ? 'boss!' : 'boss'], w = q.mode === 'aim' ? Math.sin(t * 60) * 3 : 0, b = 1 + 0.03 * Math.sin(t * 7);
        this.gl.quad(n, q.x + w, q.y + 6 - z, n.w * q.face * b * 1.15, n.h * 1.15 / b, sc ? Math.sin(t * 6) * 0.1 : Math.sin(t * 5) * 0.05, WHITE, q.flash > 0.05 ? rgba(1, 1, 1, q.flash * 0.35) : 0);
        if (sc) for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; this.sp('star', q.x + Math.cos(a) * 52, q.y - 150 + Math.sin(a) * 13, 1.4, a); }
      } else if (k === 2) { const i = q.i, z = Math.max(0, (q.b.air || 0) * 190 - i * 22); this.sp(i === 6 ? 'tail' : 'seg' + i % 2, q.x, q.y + 4 - z - Math.abs(Math.sin(t * 6 - i * 0.8)) * 5, 1.1 - i * 0.03, Math.sin(t * 5 - i) * 0.1); } else if (k === 4) { const n = q.type === 'little' ? this.scared.little[q.tier] : this.scared[q.type]; if (n) this.gl.quad(n, q.x, q.y - q.z, n.w, n.h, q.rot, WHITE, rgba(1, 0.95, 0.8, Math.min(0.85, q.t * 2.5))); } else if (k === 5) {
        const a = Math.min(1, q.age * 6), y = q.y - 6 - Math.abs(Math.sin(Math.min(1, q.age * 2) * Math.PI)) * 18; if (q.kind === 'coin') this.sp('coin', q.x, y, a * (q.v > 8 ? 1.7 : 1.05), 0, WHITE, 0, Math.max(0.2, Math.abs(Math.cos(t * 3 + q.x)))); else this.sp('peach', q.x, y - Math.sin(t * 4) * 3, a * 1.35);
      } else if (k === 6) this.sp('lantern', q[0], q[1] - 42, 1.05, Math.sin(t * 1.4 + q[0]) * 0.07);
      else if (k === 9) this.sp(q[0], q[1], q[2], 1, 0, WHITE, 0, q[3] || 1);
      else if (k === 10) { const on = q.cd <= 0, b = on ? 1 + 0.03 * Math.sin(t * 6) : 1; this.sp('r_' + q.kind, q.x, q.y + 4, 1.12 * b, 0, on ? WHITE : rgba(0.45, 0.42, 0.55, 1)); }
      else if (k === 8) {
        const go = q.moving > 0.15 || q.id === 'phoenix', f = go ? [0, 1, 2, 1][(t * (q.id === 'phoenix' ? 9 : 12) | 0) % 4] : 1, n = this.S['pet' + f]; if (!n) return; const z = 0.95 + q.form * 0.12, hop = go && q.id !== 'phoenix' ? Math.abs(Math.sin(t * 17)) * 3 : 0;
        this.gl.quad(n, q.x, q.y + 2 - q.z - hop, n.w * z * q.face, n.h * z * (1 + 0.02 * Math.sin(t * 5)), q.mode === 'leap' ? (0.5 - q.t / 0.36) * -0.9 * q.face : 0, WHITE, 0);
      } else if (k === 7) {
        const run = q.moving > 0.15, f = run ? [0, 1, 2, 1][(t * 13 | 0) % 4] : 1, n = this.S['kid' + f], blink = q.inv > 0 && S.ultT <= 0 && S.dashT <= 0 && (t * 14 | 0) % 2, b = run ? Math.abs(Math.sin(t * 20)) * 3.5 : 0, br = run ? 1 : 1 + 0.02 * Math.sin(t * 4), tilt = S.dashT > 0 ? 0.35 * q.face : 0, up = S.ultT > 0 ? 34 * Math.min(1, (3.6 - S.ultT) * 4, S.ultT * 3) : 0;
        this.gl.quad(n, q.x, q.y + 2 - b - up, n.w * 1.18 * q.face / br, n.h * 1.18 * br, tilt || (run ? q.vx * 0.0005 : 0), blink ? rgba(1, 1, 1, 0.5) : WHITE, 0);
      }
    }
    /* What drifts through the air of each place: embers, plum petals, sky lanterns, gold leaf */
    air(t, cx, cy, V, pass, add) {
      if (this.quality < 0.35) return; const n = this.look === 2 ? 14 : 34, W = V.w * 2 + 80, H = V.h * 2 + 80, wrap = (v, m) => ((v % m) + m) % m;
      for (let i = 0; i < n; i++) {
        const a = (i * 0.618) % 1, b = (i * 0.381 + 0.17) % 1, s = 0.7 + ((i * 0.77) % 1) * 0.6, up = this.look === 0 || this.look === 2 ? -1 : 1;
        const x = cx - W / 2 + wrap(a * W + t * (14 + 18 * b) + Math.sin(t * 0.9 + i) * 26 - cx, W), y = cy - H / 2 + wrap(b * H + up * t * (24 + 26 * a) - cy, H);
        if (this.look === 1 && pass === 'scene') this.sp('petal', x, y, s, t * (0.6 + a) + i, WHITE, 0, 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)));
        else if (this.look === 3 && pass === 'scene') this.box(x, y, 7 * s, 7 * s * Math.abs(Math.sin(t * 2.2 + i)), t + i, rgba(1, 0.82, 0.35, 0.9));
        else if (this.look === 2) { if (pass === 'scene') this.sp('skylamp', x, y, s * 0.95, Math.sin(t + i) * 0.12); else add('glow', x, y, 74 * s, 74 * s, 0, [1, 0.6, 0.25], 0.4); } else if (this.look === 0 && pass === 'glow') add('glow', x, y, 11 * s, 11 * s, 0, [1, 0.6, 0.25], 0.75 * Math.abs(Math.sin(t * 1.7 + i)));
      }
    }
    number(v, x, y, s, mul) { const d = String(v), S = this.S; let w = mul ? S.nx.adv * s : 0; for (const c of d) w += S['n' + c].adv * s; let a = x - w / 2; if (mul) { this.sp('nx', a + S.nx.adv * s / 2, y + 3 * s, s); a += S.nx.adv * s; } for (const c of d) { const q = S['n' + c]; this.sp('n' + c, a + q.adv * s / 2, y, s); a += q.adv * s; } }
    overlay(S, dt, t, V) {
      const p = S.p, fx = this.fx, u = 1 / Math.max(0.75, this.k);
      for (const q of S.relics) if (q.cd <= 0) this.sp('arrow', q.x, q.y - 104 + Math.sin(t * 6) * 6, 1.5, Math.PI / 2, rgba(1, 0.85, 0.35, 1));
      // Surrounded: a red ring just outside her wheel closes in again and again, tighter the longer she stands
      if (S.surrounded && S.state === 'play') { const u = fx.calm ? 1 : (t * 0.9) % 1, w = 2 * ((S.wheel.length ? S.wheel[0].R : 60) + 30 + 50 * S.heat), q = w * (1.35 - 0.35 * u); this.gl.quad(this.S.dash, p.x, p.y - 8, w, w * 0.94, -t * 0.5, rgba(1, 0.13, 0.13, 1), 0); this.gl.quad(this.S.ring, p.x, p.y - 8, q, q * 0.94, 0, rgba(1, 0.1, 0.1, 0.35 + 0.6 * u), 0); }
      if (S.pet && S.state !== 'lost') this.upright(S, 8, S.pet, t);
      if (S.state !== 'lost') this.upright(S, 7, p, t);   // painted again above all the light, so she never gets lost in the crowd
      if (S.state === 'play') { const w = 46, h = PN.clamp(p.hp / p.max, 0, 1), y = p.y + 14; this.box(p.x, y, w + 5, 9.5, 0, rgba(0.16, 0.08, 0.13, 0.92)); this.box(p.x - w / 2 * (1 - h), y, w * h, 5.5, 0, h > 0.3 ? rgba(0.45, 0.95, 0.45, 1) : rgba(1, 0.3, 0.25, 1)); }
      for (const w of fx.nums) { const s = (w.f === 'h' ? 1 : 0.78) * u * (1 + 0.7 * Math.max(0, 1 - w.t * 9)), c = rgba(1, 1, 1, Math.min(1, (w.dur - w.t) * 5)); let l = 0; for (const d of w.v) l += this.S[w.f + d].adv * s; let x = w.x - l / 2; for (const d of w.v) { const v = this.S[w.f + d].adv * s; this.sp(w.f + d, x + v / 2, w.y - w.t * 60, s, 0, c); x += v; } }
      for (const w of fx.words) {
        const a = Math.min(1, w.t * 7), s = (a < 1 ? 1.9 - 0.9 * a : 1 + 0.03 * Math.sin(w.t * 20) * (1 - w.t / w.dur)) * u, out = Math.min(1, (w.dur - w.t) * 5);
        this.sp(w.s, w.x, w.y - w.t * 26, s, 0, rgba(1, 1, 1, out));
      }
      const b = S.boss; if (b) { const dx = b.x - this.cx, dy = b.y - 40 - this.cy, w = V.w - 34, h = V.h - 92; if (Math.abs(dx) > w + 30 || Math.abs(dy) > h + 60) { const m = Math.min(w / Math.abs(dx), h / Math.abs(dy)), a = Math.atan2(dy, dx); this.gl.quad(this.S.disc, this.cx + dx * m, this.cy + dy * m, 44, 44, 0, rgba(0.76, 0.08, 0.13, 0.95), 0); this.sp('arrow', this.cx + dx * m, this.cy + dy * m, 0.9 + 0.1 * Math.sin(t * 10), a); } }
    }
  };
})();
