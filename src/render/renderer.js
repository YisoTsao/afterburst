/* Draws a simulation. Order: ground and sprites, then light, then glow, then lettering on top. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), BASE = { ax: 0.5, ay: 0.5 };
  PN.Renderer = class {
    constructor(canvas) {
      this.c = canvas; this.gl = new PN.GL(canvas); this.fx = new PN.Fx(); this.quality = 1; this.t = 0; this.cam = { x: 0, y: 0 }; this.look = -1; this.stick = null; this.pop = 0; this.lastCount = 0; this.k = 1;
      this.rebuild();
    }
    rebuild() { const a = PN.buildAtlas(); this.S = a.S; if (this.atlas) this.gl.g.deleteTexture(this.atlas); this.atlas = this.gl.texture(a.canvas); this.used = a.used; }
    setLook(i) { if (i === this.look) return; this.look = i; if (this.ground) this.gl.g.deleteTexture(this.ground); this.ground = this.gl.texture(PN.paintGround(i), true); }
    resize() {
      const W = this.c.clientWidth || innerWidth, H = this.c.clientHeight || innerHeight, d = Math.min(2, devicePixelRatio || 1) * (this.quality < 0.6 ? 0.7 : 1);
      this.W = W; this.H = H; this.c.width = Math.round(W * d); this.c.height = Math.round(H * d); this.dpr = this.c.width / W;
      this.k = Math.max(0.5, Math.sqrt(W * H / 684000)); this.gl.size(this.c.width, this.c.height);
    }
    view() { return { w: this.W / this.k / 2, h: this.H / this.k / 2 }; }
    toScreen(x, y) { const k = this.k * this.z; return [(x - this.cx) * k + this.W / 2, (y - this.cy) * k + this.H / 2]; }
    sp(n, x, y, s, rot, col, fl, sx) { const q = this.S[n]; this.gl.quad(q, x, y, q.w * s * (sx || 1), q.h * s, rot || 0, col === undefined ? WHITE : col, fl || 0); }
    box(x, y, w, h, rot, col) { const q = this.S.px; this.gl.quad(q, x, y, w, h, rot, col, 0); }
    seg(x0, y0, x1, y1, w, col) { const dx = x1 - x0, dy = y1 - y0; this.box((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(dx, dy) + w * 0.5, w, Math.atan2(dy, dx), col); }

    draw(S, dt, o) {
      o = o || {}; const G = this.gl, fx = this.fx, s = this.S, p = S.p, t = this.t += dt, V = this.view(), look = PN.LOOKS[this.look];
      G.quads = 0;
      // Camera leads the runner a little and stays inside the walls
      const lim = (v, h) => { const m = Math.max(0, PN.HALF + 175 - h); return PN.clamp(v, -m, m); }, e = 1 - Math.exp(-dt * 5);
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
      for (const q of S.puddles) this.sp('puddle', q.x, q.y, Math.min(1, (7 - q.t) * 6, q.t * 2) * 0.98, 0);
      this.warnings(S);
      this.string(S, seen);
      for (const q of S.props) if (q.cd > 0) this.sp('empty', q.x, q.y, 1);
      // Shadows, then everything upright from back to front
      const list = [], shade = rgba(0.05, 0.01, 0.09, 0.4), dark = (x, y, r, a) => G.quad(s.shadow, x, y, r * 2.3, r * 1.1, 0, a === undefined ? shade : rgba(0.05, 0.01, 0.09, a), 0);
      for (const f of S.foes) {
        if (!seen(f.x, f.y, 180)) continue;
        if (f.type === 'boss') { dark(f.x, f.y, 52, f.air > 0 ? 0.55 : 0.4); f.segs.forEach((q, i) => { dark(q.x, q.y, 30); list.push([q.y - 1, 2, q, i, f]); }); list.push([f.y, 1, f]); } else { dark(f.x, f.y, f.r); if (f.hot) G.quad(s.glow, f.x, f.y - f.r, f.r * 6.4, f.r * 6.4, 0, rgba(1, 0.8, 0.2, 0.95), rgba(1, 0.8, 0.2, 1)); list.push([f.y, 0, f]); }
      }
      for (const q of S.props) if (q.cd <= 0) { dark(q.x, q.y, 34); list.push([q.y, 3, q]); }
      for (const b of fx.bodies) { dark(b.x, b.y, 14, 0.25); list.push([b.y + 2, 4, b]); }
      for (const c of S.coins) if (seen(c.x, c.y, 20)) list.push([c.y - 4, 5, c]);
      for (const l of PN.LAMPS) if (seen(l[0], l[1], 90)) { list.push([l[1] + 6, 6, l]); }
      if (S.state !== 'lost') { dark(p.x, p.y, 17); list.push([p.y, 7, p]); }
      list.sort((a, b) => a[0] - b[0]);
      for (const it of list) this.upright(S, it, t);
      for (const b of S.blobs) { const u = b.t / b.dur, x = PN.lerp(b.x0, b.x, u), y = PN.lerp(b.y0, b.y, u); dark(x, y, 9); this.sp('blob', x, y - 20 - Math.sin(u * Math.PI) * 110, 1); }
      for (const r of S.rockets) { dark(r.x, r.y, 6, 0.25); this.sp('rocket', r.x, r.y - 26, 1, Math.atan2(r.vy, r.vx) + Math.PI / 2); }
      for (const q of fx.parts) {
        if (q.k === 1) { if (seen(q.x, q.y - q.z, 10)) { const f = Math.abs(Math.cos(q.rot * 1.7)); this.box(q.x, q.y - q.z, q.size * 1.5, q.size * (0.25 + f * 0.75), q.rot, rgba(q.c[0], q.c[1], q.c[2], 1)); } } else if (q.k === 2) { const u = q.life / q.max; G.quad(s.smoke, q.x, q.y - q.z, q.size * (1.9 - u * 0.8), q.size * (1.9 - u * 0.8), q.rot, rgba(q.c[0], q.c[1], q.c[2], q.a * Math.min(1, u * 1.8)), 0); }
      }

      /* ---- light ---- */
      const night = o.dark ? 0.6 : 1; G.target('light', look.amb.map((v) => v * night)); G.mode(true);
      const lamp = (x, y, r, c, a) => { if (seen(x, y, r)) G.quad(s.glow, x, y, r * 2, r * 1.7, 0, rgba(c[0], c[1], c[2], Math.min(1, a)), 0); };
      PN.LAMPS.forEach((l, i) => lamp(l[0], l[1] + 10, 250, look.lamp, 0.72 + 0.08 * Math.sin(t * 3 + i * 2)));
      if (S.state !== 'lost') lamp(p.x, p.y - 10, 260, [1, 0.86, 0.66], 0.62);
      for (const q of S.props) if (q.cd <= 0) lamp(q.x, q.y - 20, 120, [1, 0.75, 0.45], 0.3);
      if (S.boss) lamp(S.boss.x, S.boss.y - 30, 230, [1, 0.6, 0.45], 0.45);
      const crowd = 1 / (1 + Math.max(0, fx.lights.length - 9) * 0.045), calm = fx.calm ? 0.5 : 1;
      for (const l of fx.lights) lamp(l.x, l.y, l.r, l.c, l.life / l.max * l.pow * crowd * calm);

      /* ---- glow ---- */
      G.target('glow', [0, 0, 0]); G.gain = 1; const busy = calm / (1 + fx.heat * 0.03);
      const add = (n, x, y, w, h, rot, c, a) => G.quad(s[n], x, y, w, h, rot, rgba(c[0], c[1], c[2], Math.min(1, a)), 0);
      PN.LAMPS.forEach((l, i) => { if (seen(l[0], l[1], 80)) add('glow', l[0], l[1] - 66, 86, 86, 0, look.lamp, 0.42 + 0.05 * Math.sin(t * 5 + i)); });
      this.tip(S, add, t);
      for (const h of fx.hearths) this.hatch(h.poly, 7, (x0, x1, y) => add('px', (x0 + x1) / 2, y, x1 - x0, 7.5, 0, [1, 0.62, 0.24], (1 - h.t / 0.5) * 0.75 * calm));
      for (const r of fx.rings) { const u = 1 - r.life / r.max, w = r.r * 2 * (0.25 + 0.8 * (1 - Math.pow(1 - u, 3))); if (seen(r.x, r.y, r.r)) add('ring', r.x, r.y, w, w * 0.86, 0, r.c, (1 - u) * 0.62 * r.w * busy); }
      for (const q of fx.parts) {
        if (q.k === 0) {
          const y = q.y - q.z; if (!seen(q.x, y, 40)) continue;
          const u = q.life / q.max, vy = q.vy - q.vz, v = Math.hypot(q.vx, vy), a = Math.min(1, u * 1.7) * (q.tw && u < 0.6 ? 0.35 + 0.65 * Math.abs(Math.sin(q.life * 46)) : 1), rot = Math.atan2(vy, q.vx), l = Math.max(q.size * 1.8, v * 0.11), c = q.c;
          // White-hot first, then its own colour
          const w = Math.max(0, u - 0.72) * 2.2; G.quad(s.streak, q.x - Math.cos(rot) * l * 0.4, y - Math.sin(rot) * l * 0.4, l, q.size * (0.6 + u * 0.7), rot, rgba(Math.min(1, c[0] + w), Math.min(1, c[1] + w), Math.min(1, c[2] + w), a), 0);
        } else if (q.k === 3) { const u = q.life / q.max; add('glow', q.x, q.y - q.z, q.size, q.size, 0, q.c, u * 0.85 * busy); if (q.size > 110) add('flare', q.x, q.y - q.z, q.size * 1.3, q.size * 1.3, 0, [1, 0.92, 0.75], u * 0.7 * busy); }
      }
      for (const r of S.rockets) add('glow', r.x - r.vx * 0.03, r.y - 26 - r.vy * 0.03, 34, 34, 0, [1, 0.7, 0.35], 0.9);
      for (const c of S.coins) if (seen(c.x, c.y, 10) && ((t * 1.3 + c.x * 0.013) % 1) < 0.12) add('flare', c.x + 3, c.y - 10, 20, 20, 0, [1, 0.9, 0.6], 0.9);

      G.compose({ bloom: this.quality < 0.4 ? 0 : 0.9 * calm, dim: o.dim || 0, red: fx.red });

      /* ---- on top ---- */
      G.target(null); G.camera(...cam); G.mode(false); G.bind(this.atlas);
      if (!o.demo) this.overlay(S, dt, t, V);
      G.flush();
    }

    /* Red ground marks: where a charge or a slam will land */
    warnings(S) {
      for (const f of S.foes) {
        if (f.mode === 'aim') {
          const L = f.type === 'boss' ? 560 : 320, w = f.type === 'boss' ? 92 : 40, a = Math.atan2(f.ay, f.ax), u = 1 - f.mt / (f.type === 'boss' ? 0.95 : 0.75);
          this.box(f.x + f.ax * L / 2, f.y + f.ay * L / 2, L, w, a, rgba(1, 0.16, 0.2, 0.26)); this.box(f.x + f.ax * L * u / 2, f.y + f.ay * L * u / 2, L * u, w, a, rgba(1, 0.2, 0.2, 0.36));
          for (let i = 1; i < L / 70; i++) this.sp('arrow', f.x + f.ax * i * 70, f.y + f.ay * i * 70, w / 46, a, rgba(1, 0.92, 0.85, 0.75));
        } else if (f.mode === 'slam') { const u = 1 - f.mt / 1.25, x = PN.clamp(f.tx, -PN.HALF, PN.HALF), y = PN.clamp(f.ty, -PN.HALF, PN.HALF); this.gl.quad(this.S.disc, x, y, 260, 230, 0, rgba(1, 0.16, 0.2, 0.26), 0); this.gl.quad(this.S.disc, x, y, 260 * u, 230 * u, 0, rgba(1, 0.2, 0.2, 0.36), 0); this.gl.quad(this.S.dash, x, y, 270, 240, 0, rgba(1, 0.9, 0.85, 0.9), 0); }
      }
      for (const b of S.blobs) this.gl.quad(this.S.dash, b.x, b.y, 104, 80, 0, rgba(0.5, 1, 1, 0.8), 0);
    }
    /* Fills a polygon with slanted stripes, like cut paper */
    hatch(poly, step, fn) {
      let lo = 1e9, hi = -1e9; for (const q of poly) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }
      for (let y = Math.ceil(lo / step) * step; y < hi; y += step) { const xs = []; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > y) !== (b.y > y)) xs.push((b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 1) fn(xs[i], xs[i + 1], y); }
    }
    string(S, seen) {
      const str = S.str, P = str.pts, n = P.length, t = this.t, G = this.gl;
      for (const l of str.loops) { const k = Math.min(1, l.age * 6), a = 0.86 + 0.1 * Math.sin(t * 7); this.hatch(l.poly, 10, (x0, x1, y) => { const m = (x0 + x1) / 2, w = (x1 - x0) * k; this.box(m, y, w, 5.5, 0, rgba(1, 0.78, 0.25, a)); this.box(m, y + 5, w, 4.6, 0, rgba(0.95, 0.3, 0.2, a * 0.7)); }); }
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
      if (n > 12 && !S.wetCut) { const R = S.tailR(n), a = Math.min(1, (n - 12) / 14); G.quad(this.S.disc, P[0].x, P[0].y, R * 2, R * 1.9, 0, rgba(1, 0.66, 0.2, 0.09 * a), 0); G.quad(this.S.dash, P[0].x, P[0].y, R * 2.1, R * 2, t * 0.4, rgba(1, 0.86, 0.45, 0.62 * a), 0); }
    }
    tip(S, add, t) {
      for (const b of S.burns) for (const f of b.fuses) if (f.x !== undefined) { add('glow', f.x, f.y - 5, 110, 110, 0, [1, 0.7, 0.35], 0.9); add('flare', f.x, f.y - 5, 120, 120, t * 9, [1, 0.95, 0.8], 0.9); }
      if (S.canIgnite) { const p = S.p; add('flare', p.x + p.face * 19, p.y - 22, 26 + 8 * Math.sin(t * 40), 26 + 8 * Math.cos(t * 33), t * 5, [1, 0.8, 0.45], 0.9); }
    }
    upright(S, it, t) {
      const q = it[2], k = it[1], gold = rgba(1, 0.9, 0.4, 0.1 + 0.08 * Math.sin(t * 12)), hit = (f) => (f.flash > 0.05 ? rgba(1, 1, 1, f.flash * 0.8) : 0);
      if (k === 0) {
        const scared = S.scareT > 0 || q.stun > 0 || q.mode === 'tired', h = Math.abs(Math.sin(q.hop)), j = S.scareT > 0 ? Math.sin(t * 60 + q.id) * 1.3 : 0, grow = Math.min(1, q.age * 5), sq = q.mode === 'aim' ? 1 + 0.12 * Math.sin(t * 50) : 1, r = q.r / PN.FOES[q.type].r;
        const qd = this.S[scared ? q.type + '!' : q.type];
        this.gl.quad(qd, q.x + j, q.y + 2 - h * 6, qd.w * q.face * grow * r * (1 + (1 - h) * 0.07) * sq, qd.h * grow * r * (1 - (1 - h) * 0.07) / sq, Math.sin(q.hop) * 0.09, WHITE, hit(q) || (q.hot ? gold : 0));
      } else if (k === 1) {
        const sc = q.mode === 'dizzy', z = (q.air || 0) * 190, n = this.S[sc ? 'boss!' : 'boss'], w = q.mode === 'aim' ? Math.sin(t * 60) * 3 : 0, b = 1 + 0.03 * Math.sin(t * 7);
        this.gl.quad(n, q.x + w, q.y + 6 - z, n.w * q.face * b * 1.05, n.h * 1.05 / b, sc ? Math.sin(t * 6) * 0.1 : Math.sin(t * 5) * 0.05, WHITE, hit(q) || (q.hot ? gold : 0));
        if (sc) for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; this.sp('star', q.x + Math.cos(a) * 52, q.y - 138 + Math.sin(a) * 13, 1.4, a); }
      } else if (k === 2) { const i = it[3], b = it[4], z = Math.max(0, (b.air || 0) * 190 - i * 22), n = i === 6 ? 'tail' : 'seg' + i % 2; this.sp(n, q.x, q.y + 4 - z - Math.abs(Math.sin(t * 6 - i * 0.8)) * 5, 1 - i * 0.03, Math.sin(t * 5 - i) * 0.1, WHITE, hit(b) || (b.hot ? gold : 0)); } else if (k === 3) this.sp(q.type, q.x, q.y, 1 + (q.hot ? 0.06 * Math.sin(t * 14) : 0), 0, WHITE, q.hot ? gold : 0);
      else if (k === 4) { if (!q.boss) this.sp(q.type + '!', q.x, q.y - q.z, 1, q.rot, WHITE, rgba(1, 0.95, 0.8, Math.min(0.85, q.t * 2))); } else if (k === 5) { const a = Math.min(1, q.age * 6), y = q.y - 6 - Math.abs(Math.sin(Math.min(1, q.age * 2) * Math.PI)) * 20; this.sp('coin', q.x, y, a * 1.1, 0, WHITE, 0, Math.max(0.2, Math.abs(Math.cos(t * 3 + q.x)))); } else if (k === 6) this.sp('lantern', q[0], q[1] - 42, 1.05, Math.sin(t * 1.4 + q[0]) * 0.07);
      else if (k === 7) {
        const run = q.moving > 0.15, f = run ? [0, 1, 2, 1][(t * 13 | 0) % 4] : 1, n = this.S['kid' + f], blink = q.inv > 0 && (t * 14 | 0) % 2, b = run ? Math.abs(Math.sin(t * 20)) * 3.5 : 0, br = run ? 1 : 1 + 0.02 * Math.sin(t * 4);
        this.gl.quad(n, q.x, q.y + 2 - b, n.w * q.face / br, n.h * br, run ? q.vx * 0.0005 : 0, blink ? rgba(1, 1, 1, 0.45) : WHITE, 0);
      }
    }
    number(v, x, y, s, mul) { const d = String(v), S = this.S; let w = mul ? S.nx.adv * s : 0; for (const c of d) w += S['n' + c].adv * s; let a = x - w / 2; if (mul) { this.sp('nx', a + S.nx.adv * s / 2, y + 3 * s, s); a += S.nx.adv * s; } for (const c of d) { const q = S['n' + c]; this.sp('n' + c, a + q.adv * s / 2, y, s); a += q.adv * s; } }
    overlay(S, dt, t, V) {
      const p = S.p, fx = this.fx, u = 1 / Math.max(0.75, this.k);
      if (S.count !== this.lastCount) { if (S.count > this.lastCount) this.pop = 1; this.lastCount = S.count; } this.pop = Math.max(0, this.pop - dt * 5);
      if (S.count > 0 && S.state === 'play') this.number(S.count, p.x, p.y - 84, Math.min(1.5, 0.72 + S.count * 0.022) * (1 + this.pop * 0.3) * u);
      for (const w of fx.words) {
        const a = Math.min(1, w.t * 7), s = (a < 1 ? 1.9 - 0.9 * a : 1 + 0.03 * Math.sin(w.t * 20) * (1 - w.t / w.dur)) * u, out = Math.min(1, (w.dur - w.t) * 5);
        if (w.tier === undefined) { this.sp(w.s, w.x, w.y - w.t * 26, s, 0, rgba(1, 1, 1, out)); continue; }
        // Praise stays on screen near the runner
        const x = PN.clamp(this.cx, p.x - 40, p.x + 40), y = p.y - Math.min(215, V.h * 0.52) - w.t * 14, q = this.S[w.s], f = Math.min(1, (V.w * 1.8) / (q.w * u)); this.sp(w.s, x, y, s * f, -0.05, rgba(1, 1, 1, out * a)); if (out > 0.9 && a === 1) this.number(w.n, x + 8, y + q.h * 0.62 * u * f + 6, 0.62 * u, true);
      }
      const b = S.boss; if (b) { const dx = b.x - this.cx, dy = b.y - 40 - this.cy, w = V.w - 34, h = V.h - 92; if (Math.abs(dx) > w + 30 || Math.abs(dy) > h + 60) { const m = Math.min(w / Math.abs(dx), h / Math.abs(dy)), a = Math.atan2(dy, dx); this.gl.quad(this.S.disc, this.cx + dx * m, this.cy + dy * m, 44, 44, 0, rgba(0.76, 0.08, 0.13, 0.95), 0); this.sp('arrow', this.cx + dx * m, this.cy + dy * m, 0.9 + 0.1 * Math.sin(t * 10), a); } }
      if (this.stick) { const [x, y, dx, dy] = this.stick, k = 1 / (this.k * this.z), X = (v) => (v - this.W / 2) * k + this.cx, Y = (v) => (v - this.H / 2) * k + this.cy; this.gl.quad(this.S.dash, X(x), Y(y), 112 * k, 112 * k, 0, rgba(1, 0.95, 0.85, 0.35), 0); this.gl.quad(this.S.disc, X(x + dx * 46), Y(y + dy * 46), 44 * k, 44 * k, 0, rgba(1, 0.95, 0.85, 0.4), 0); }
    }
  };
})();
