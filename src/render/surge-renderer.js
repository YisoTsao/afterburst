/* Draws V2.1: a disc that fits the screen with its frame, small readable foes and light, and one bright stroke.
   Everything here is decoration. Its randomness is Math.random, so it can never disturb the seeded simulation. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU, C = AB.SURGE, R = AB.R_WINDOW, rnd = Math.random;

  /* Foes are about 15 px wide on a phone, so they get their own art: one dark faceted shape, one bright outline, one light heart.
     Points are in collision radii, nose towards +x. */
  const SHAPE = {
    moth: [[1.15, 0.12], [0.4, 0.26], [0.95, 1.3], [-0.15, 1.35], [-0.35, 0.62], [-1.0, 0.95], [-0.85, 0.16], [-0.85, -0.16], [-1.0, -0.95], [-0.35, -0.62], [-0.15, -1.35], [0.95, -1.3], [0.4, -0.26], [1.15, -0.12]],
    invader: [[1.25, 0], [0.45, 0.95], [-0.75, 0.95], [-0.4, 0], [-0.75, -0.95], [0.45, -0.95]],
    shell: [[1.05, 0.42], [0.42, 1.05], [-0.42, 1.05], [-1.05, 0.42], [-1.05, -0.42], [-0.42, -1.05], [0.42, -1.05], [1.05, -0.42]],
    swift: [[1.6, 0], [-0.2, 0.6], [-1.05, 1.0], [-0.6, 0], [-1.05, -1.0], [-0.2, -0.6]]
  };
  const art = {};
  function foeArt(type, r, line, hot) {
    const key = [type, r.toFixed(1), line.toFixed(2), hot].join('|'); if (art[key]) return art[key];
    const Q = 4, half = r * 1.9 + line, c = AB.canvas(half * 2 * Q), g = c.getContext('2d'), P = SHAPE[type]; g.scale(Q, Q); g.translate(half, half); g.lineJoin = 'round';
    const path = (k) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0] * r * k, p[1] * r * k) : g.moveTo(p[0] * r * k, p[1] * r * k))); g.closePath(); };
    path(1); g.strokeStyle = 'rgba(4,3,8,.9)'; g.lineWidth = line * 3.4; g.stroke();
    if (hot) { g.fillStyle = '#fff6e0'; g.fill(); } else {
      const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, '#4a4f74'); gr.addColorStop(0.5, '#171927'); gr.addColorStop(1, '#07070d'); g.fillStyle = gr; g.fill();
      P.forEach((p, i) => { if (i % 2) return; const q = P[(i + 1) % P.length]; g.beginPath(); g.moveTo(0, 0); g.lineTo(p[0] * r, p[1] * r); g.lineTo(q[0] * r, q[1] * r); g.closePath(); g.fillStyle = 'rgba(150,165,220,.17)'; g.fill(); });
      if (type === 'shell') { path(0.62); g.strokeStyle = 'rgba(255,241,214,.8)'; g.lineWidth = line * 0.8; g.stroke(); }
    }
    path(1); g.strokeStyle = '#fff1d6'; g.lineWidth = line; g.stroke();
    g.beginPath(); g.arc(type === 'swift' ? 0.1 * r : 0, 0, r * 0.26, 0, TAU); g.fillStyle = type === 'swift' ? '#ff8a7a' : '#ffd487'; g.fill();
    c.half = half; return (art[key] = c);
  }

  AB.SurgeRenderer = class extends AB.Renderer {
    constructor(cv) { super(cv); this.warmth = 0.4; this.wipe(); this.perf = { draw: 0, sim: 0, frames: [] }; }
    wipe() { this.fx.clear(); this.debris = []; this.beams = []; this.arcs = []; this.fly = []; this.rings = []; this.loopT = null; this.pts = null; this.fullT = 0; }

    /* Section 2: W and H are what is left after safe areas and HUD; the disc is 90 % of the smaller one, frame 96 %. */
    layout(W, H, safe) {
      const L = C.layout, tall = H > W * 1.05, fit = (AB.surgeSave ? AB.surgeSave.set.disc : 'fit') !== 'original', side = tall ? 0 : AB.clamp(W * 0.19, L.side[0], L.side[1]);
      const x0 = safe.l + side, y0 = safe.t + (tall ? L.top : L.wideMargin), w = W - safe.l - safe.r - side * 2, h = H - safe.t - safe.b - (tall ? L.top + L.bottom : L.wideMargin * 2), S = Math.min(w, h);
      const disc = S * (fit ? L.disc : L.discOriginal), frame = S * (fit ? L.frame : L.frameOriginal);
      return { tall, S, disc, frame, side, cx: x0 + w / 2, cy: y0 + h / 2 };
    }
    resize() {
      this.W = innerWidth; this.H = innerHeight;
      this.dpr = Math.min(this.quality < 0.6 ? 1 : 2, devicePixelRatio || 1);
      this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
      const css = getComputedStyle(document.documentElement), v = (k) => parseFloat(css.getPropertyValue(k)) || 0;
      const l = this.box = this.layout(this.W, this.H, { t: v('--st'), b: v('--sb'), l: v('--sl'), r: v('--sr') });
      this.tall = l.tall; this.scale = l.disc / 2 / R; this.cx = l.cx; this.cy = l.cy; this.frameR = l.frame / 2 / this.scale;
      this.stone = null; this.layer = null; this.bloomA = this.bloomB = null;
      document.body.style.setProperty('--side', l.side + 'px');
    }
    /* CSS px in world units, but never smaller than on a phone. */
    get u() { return Math.max(1 / this.scale, 1.45); }

    /* ---- events to visuals ---- */
    burst(x, y, n, color, v0, v1, peak) {
      const F = C.fx, low = this.quality < 0.7 || AB.surgeSave.set.lowFx, cap = low ? F.debrisLow : peak ? F.debrisPeak : F.debris;
      n = Math.ceil(n * (low ? 0.4 : 1));
      for (let i = 0; i < n && this.debris.length < cap; i++) { const a = rnd() * TAU, v = v0 + rnd() * (v1 - v0), l = F.debrisLife[0] + rnd() * (F.debrisLife[1] - F.debrisLife[0]); this.debris.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: color, l, m: l }); }
    }
    handle(e, S) {
      const fx = this.fx, gold = '#ffd487';
      switch (e.t) {
        case 'hit': this.burst(e.x, e.y, 5, 3, 60, 260); break;
        case 'kill': this.burst(e.x, e.y, 22, e.color, 90, 420); fx.shock(e.x, e.y, e.r * 2.4, AB.RGB[e.color], 2.4, 4); fx.kick(e.r > 18 ? 3 : 1);
          if (!this.pts) this.pts = { n: 0, k: 0, x: 0, y: 0, t: C.fx.merge }; this.pts.n += e.n; this.pts.k++; this.pts.x += e.x; this.pts.y += e.y; this.pts.mult = e.mult; break;
        case 'pane': this.burst(e.pane.cx, e.pane.cy, 14, e.pane.color, 30, 220); break;
        case 'relay': for (const b of e.beams) this.arcs.push(Object.assign({ l: 1 }, b)); break;
        case 'multi': if (e.n > 2) fx.text(0, -96, AB.t('s_multi', { n: e.n }), gold, 24, 1); break;
        case 'ring': this.rings.push({ ring: e.ring, wait: e.wait, l: 1, fresh: true }); fx.kick(9); break;
        case 'beam': this.beams.push(Object.assign({ l: 1 }, e)); fx.kick(3 + e.power * 7); for (let i = 0; i < 12; i++) { const k = i / 12; this.burst(AB.lerp(e.x0, e.x1, k), AB.lerp(e.y0, e.y1, k), 4 + e.power * 8, 3, 40, 260, true); } break;
        case 'pick': this.fly.push({ x: e.x, y: e.y, c: e.color, l: 1 }); break;
        case 'full': this.fullT = 1; break;
        case 'merge': fx.shock(e.x, e.y, 22, [255, 246, 224], 2, 4); break;
        case 'hurt': fx.red = 1; fx.kick(16); fx.shock(0, 0, 230, [255, 61, 85], 7, 1.8); fx.glassBreak(0, 0, 14, 36); this.burst(0, 0, 60, 0, 120, 520, true); break;
        case 'blocked': fx.shock(0, 0, 90, [255, 212, 135], 3, 3); break;
        case 'dash': fx.shock(e.x, e.y, 40, [255, 90, 90], 3, 2); break;
        case 'loop': this.loopT = { pts: e.pts, l: 1 }; break;
        case 'won': fx.shock(0, 0, 420, [255, 212, 135], 10, 0.9); fx.kick(7); break;
      }
    }
    animate(dt, S) {
      const live = (a, f) => { for (let i = a.length - 1; i >= 0; i--) if (f(a[i]) <= 0) { a[i] = a[a.length - 1]; a.pop(); } }, drag = Math.exp(-4 * dt);
      live(this.debris, (d) => { d.vx *= drag; d.vy *= drag; d.x += d.vx * dt; d.y += d.vy * dt; return (d.l -= dt); });
      live(this.arcs, (a) => ((a.wait -= dt) > 0 ? 1 : (a.l -= dt * 4.5)));
      live(this.beams, (b) => (b.l -= dt * 3.6)); live(this.fly, (p) => (p.l -= dt * 7));
      live(this.rings, (r) => { if ((r.wait -= dt) > 0) return 1; if (r.fresh) { r.fresh = false; for (const p of S.win.panes) if (p.ring === r.ring) { p.glow = 1; this.burst(p.cx, p.cy, 16, p.color, 60, 320, true); } } return (r.l -= dt * 1.5); });
      for (const p of S.win.panes) if (p.glow > 0) p.glow = Math.max(0, p.glow - dt * 1.8);
      if (this.loopT && (this.loopT.l -= dt * 3) <= 0) this.loopT = null;
      this.fullT = Math.max(0, this.fullT - dt * 2);
      if (this.pts && (this.pts.t -= dt) <= 0) { const p = this.pts; this.fx.text(p.x / p.k, p.y / p.k - 14, '+' + p.n, p.mult > 2 ? '#ffd487' : '#e9dcc3', Math.min(23, 14 + p.k * 1.6), 0.7); this.pts = null; }
    }

    draw(S, dt, opts) {
      const t0 = performance.now(), g = this.g, fx = this.fx, k = this.dpr * this.scale, set = AB.save.data.settings, calm = set.reduceFlash;
      opts = opts || {}; this.t += dt; fx.quality = Math.min(this.quality, AB.surgeSave.set.lowFx ? 0.5 : 1); fx.step(dt); this.animate(dt, S);
      if (!this.stone || this.stoneKey !== 1) { this.bakeStone(1); this.shade(); }
      this.syncGlass(S.win);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const sh = fx.shake * (calm ? 0 : 0.7), zoom = opts.zoom || 1, X = (opts.x || this.cx) * this.dpr, Y = (opts.y || this.cy) * this.dpr;
      g.setTransform(k * zoom, 0, 0, k * zoom, X + (rnd() - 0.5) * sh * k, Y + (rnd() - 0.5) * sh * k);
      const sw = this.W * this.margin / this.scale, sH = this.H * this.margin / this.scale;
      g.fillStyle = '#0c0a12'; g.fillRect(-sw, -sH, sw * 2, sH * 2);
      g.drawImage(this.stone, -sw / 2, -sH / 2, sw, sH);
      g.globalAlpha = 0.66; g.drawImage(this.layer, -330, -330, 660, 660); g.globalAlpha = 1;
      this.glassLight(S, S.win.onCount / S.win.total);
      if (S.state !== 'play') for (const e of S.foes) e.flash *= 0.85;       // the simulation has stopped, so fade hit flashes here
      this.marks(S); this.rim(S); this.reactor(S);
      this.light(S); for (const e of S.foes) if (!e.dead) this.foe(e, S);
      this.strokes(S); this.effects(); this.dust();
      if (!opts.demo && S.state === 'play') this.finger(S, opts.touch);
      if (!opts.demo) this.words();
      if (this.quality > 0.45 && !AB.surgeSave.set.lowFx) this.glow(calm ? 0.25 : 0.5, X, Y, this.frameR * k * zoom);
      this.flash(S);
      this.perf.draw += (performance.now() - t0 - this.perf.draw) * 0.05;
    }
    /* The vignette is baked into the wall once instead of being blended over the whole screen every frame. */
    shade() {
      const c = this.stone, g = c.getContext('2d'), v = g.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.12, c.width / 2, c.height / 2, Math.hypot(c.width, c.height) * 0.36);
      g.setTransform(1, 0, 0, 1, 0, 0); v.addColorStop(0, 'rgba(4,3,8,0)'); v.addColorStop(1, 'rgba(4,3,8,.8)'); g.fillStyle = v; g.fillRect(0, 0, c.width, c.height);
    }
    /* Same bloom as the original, limited to the disc: on a phone that is under half of the pixels. */
    glow(amount, X, Y, r) {
      const x = Math.max(0, Math.floor(X - r)), y = Math.max(0, Math.floor(Y - r)), w = Math.min(this.cv.width, Math.ceil(X + r)) - x, h = Math.min(this.cv.height, Math.ceil(Y + r)) - y, q = 4 * this.dpr, a = Math.max(1, Math.ceil(w / q)), b = Math.max(1, Math.ceil(h / q));
      if (w <= 0 || h <= 0) return;
      if (!this.bloomA || this.bloomA.width !== a || this.bloomA.height !== b) { this.bloomA = AB.canvas(a, b); this.bloomB = AB.canvas(a / 3, b / 3); }
      const A = this.bloomA.getContext('2d'), B = this.bloomB.getContext('2d'), g = this.g;
      A.globalCompositeOperation = 'copy'; A.drawImage(this.cv, x, y, w, h, 0, 0, a, b); A.globalCompositeOperation = 'multiply'; A.drawImage(this.bloomA, 0, 0);
      B.globalCompositeOperation = 'copy'; B.drawImage(this.bloomA, 0, 0, this.bloomB.width, this.bloomB.height);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = amount * 0.6; g.drawImage(this.bloomA, x, y, w, h); g.globalAlpha = amount; g.drawImage(this.bloomB, x, y, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    flash(S) {
      const g = this.g, W = this.cv.width, H = this.cv.height; g.setTransform(1, 0, 0, 1, 0, 0);
      if (this.fx.red > 0) { g.fillStyle = `rgba(190,14,34,${this.fx.red * (AB.save.data.settings.reduceFlash ? 0.1 : 0.3)})`; g.fillRect(0, 0, W, H); }
      if (S.state === 'lost') { g.fillStyle = 'rgba(4,3,8,.45)'; g.fillRect(0, 0, W, H); }
    }
    /* Which pane is being guided to, rings just closed, and the threat ring round the reactor. */
    marks(S) {
      const g = this.g, t = this.t, p = S.spawner.guide;
      if (p && !p.on) { const a = 0.45 + 0.35 * Math.sin(t * 6); AB.panePath(g, p); g.fillStyle = `rgba(255,212,135,${a * 0.18})`; g.fill(); g.strokeStyle = `rgba(255,226,170,${a})`; g.lineWidth = 2.2 * this.u; g.stroke(); }
      g.globalCompositeOperation = 'lighter';
      for (const r of this.rings) if (r.wait <= 0) for (const q of S.win.panes) if (q.ring === r.ring) { AB.panePath(g, q); g.fillStyle = `rgba(255,240,205,${r.l * 0.42})`; g.fill(); }
      g.globalCompositeOperation = 'source-over';
      let near = 1e9; for (const e of S.foes) near = Math.min(near, Math.hypot(e.x, e.y));
      if (near < R * 0.42) { const a = (1 - near / (R * 0.42)) * (0.5 + 0.5 * Math.sin(t * 13)); g.beginPath(); g.arc(0, 0, AB.R_HUB + 5, 0, TAU); g.strokeStyle = `rgba(255,84,84,${0.25 + a * 0.75})`; g.lineWidth = 3 * this.u; g.stroke(); }
    }
    /* The narrow margin outside the disc: where the next foes come in, and the full-energy outline. */
    rim(S) {
      const g = this.g, u = this.u, mid = (R + this.frameR) / 2;
      for (const w of S.spawner.warns) {
        const a = 0.5 + 0.5 * Math.sin(this.t * 16), c = w.type === 'swift' ? 0 : 3, s = w.type === 'shell' ? 0.085 : 0.055;
        g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, mid, w.a - s, w.a + s); g.strokeStyle = AB.rgba(c, 0.35 + a * 0.6); g.lineWidth = 3.4 * u; g.stroke();
        g.save(); g.rotate(w.a); g.translate(R - 13 * u * 0.6, 0); g.beginPath(); g.moveTo(4 * u, -5 * u); g.lineTo(-3 * u, 0); g.lineTo(4 * u, 5 * u); g.lineWidth = 1.8 * u; g.stroke(); g.restore();
      }
      if (S.energy >= S.k.energyMax) { g.beginPath(); g.arc(0, 0, R + 1.5 * u, 0, TAU); g.strokeStyle = `rgba(240,248,255,${0.75 + 0.25 * Math.sin(this.t * 8)})`; g.lineWidth = 2 * u; g.stroke(); }
      if (this.fullT > 0) { g.beginPath(); g.arc(0, 0, R * (1 - this.fullT * 0.25), 0, TAU); g.strokeStyle = `rgba(240,248,255,${this.fullT * 0.7})`; g.lineWidth = 3 * u; g.stroke(); }
    }
    /* Absorbable light: 3-5 px core, 7-9 px halo, short tail that points at the finger. */
    light(S) {
      const g = this.g, u = this.u, cx = S.cur.x, cy = S.cur.y, tails = this.quality > 0.85;
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      if (S.cur.seen && tails) for (let c = 0; c < 3; c++) {
        g.beginPath(); for (const p of S.photons) if (p.color === c) { const d = Math.hypot(cx - p.x, cy - p.y) || 1, l = 7 * u; g.moveTo(p.x, p.y); g.lineTo(p.x - (cx - p.x) / d * l, p.y - (cy - p.y) / d * l); }
        g.strokeStyle = AB.rgba(c, 0.5); g.lineWidth = 1.6 * u; g.stroke();
      }
      for (const p of S.photons) {
        const blink = p.life < 60 ? 0.35 + 0.65 * Math.abs(Math.sin(p.life * 0.25)) : 1, s = (p.env ? 7.5 : 8.6) * u;
        g.globalAlpha = blink * (p.delay > 0 ? 0.6 : 1); g.drawImage(AB.glowSprites[p.color], -s * 0.95 + p.x, -s * 0.95 + p.y, s * 1.9, s * 1.9);
      }
      g.globalCompositeOperation = 'source-over';
      for (const p of S.photons) {
        g.globalAlpha = p.life < 60 ? 0.35 + 0.65 * Math.abs(Math.sin(p.life * 0.25)) : 1; g.beginPath(); g.arc(p.x, p.y, 2.1 * u, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = AB.COLORS[p.color]; g.lineWidth = 1.3 * u; g.stroke();
        if (p.double) { g.beginPath(); g.arc(p.x, p.y, 5.2 * u, 0, TAU); g.strokeStyle = 'rgba(255,246,224,.9)'; g.lineWidth = 1 * u; g.stroke(); }
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
      for (const p of this.fly) { const k = 1 - p.l, x = AB.lerp(p.x, cx, k), y = AB.lerp(p.y, cy, k); g.strokeStyle = AB.rgba(p.c, 0.8); g.lineWidth = 2 * u; g.beginPath(); g.moveTo(AB.lerp(p.x, cx, Math.max(0, k - 0.25)), AB.lerp(p.y, cy, Math.max(0, k - 0.25))); g.lineTo(x, y); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
    }
    foe(e, S) {
      const g = this.g, u = this.u, d = Math.hypot(e.x, e.y), danger = e.mode > 0 || d < R * 0.42;
      g.save(); g.translate(e.x, e.y);
      g.beginPath(); g.arc(0, 0, e.r + 2.5 * u, 0, TAU); g.fillStyle = 'rgba(5,4,10,.5)'; g.fill();       // dark seat, so lit glass never swallows the outline
      if (danger) {
        g.save(); g.rotate(e.a); g.translate(e.r + 5 * u, 0); g.beginPath(); g.moveTo(-2 * u, -4 * u); g.lineTo(3.5 * u, 0); g.lineTo(-2 * u, 4 * u); g.closePath(); g.fillStyle = '#ff5c5c'; g.fill(); g.restore();
        g.beginPath(); g.arc(0, 0, e.r + 2.5 * u, 0, TAU); g.strokeStyle = `rgba(255,92,92,${e.mode === 1 ? 0.5 + 0.5 * Math.sin(this.t * 30) : 0.75})`; g.lineWidth = (e.mode ? 2.2 : 1.2) * u; g.stroke();
      }
      const pic = foeArt(e.type, e.r, 1.5 * u, e.flash > 0.6), flap = e.type === 'moth' ? 0.82 + 0.2 * Math.sin(this.t * 17 + e.id) : 1;
      g.save(); g.rotate(e.a); g.scale(1, flap); g.drawImage(pic, -pic.half, -pic.half, pic.half * 2, pic.half * 2); g.restore();
      if (e.hp < e.maxHp) { g.beginPath(); g.arc(0, 0, e.r + 3 * u, -Math.PI / 2, -Math.PI / 2 + TAU * e.hp / e.maxHp); g.strokeStyle = 'rgba(255,246,224,.9)'; g.lineWidth = 1.5 * u; g.stroke(); }
      if (e.goal) { g.beginPath(); g.arc(0, 0, e.r + 6 * u, 0, TAU); g.setLineDash([3 * u, 3 * u]); g.strokeStyle = 'rgba(255,212,135,.85)'; g.lineWidth = 1.2 * u; g.stroke(); g.setLineDash([]); }
      g.restore();
    }
    /* The stroke (thin and bright, fading in 120 ms), relay beams and the finisher. */
    strokes(S) {
      const g = this.g, u = this.u, T = S.trail, now = S.now, keep = C.fx.trail * 1000 * (this.quality < 0.85 ? 0.6 : 1);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      if (S.stroke) for (let i = 1; i < T.length; i++) {
        const a = T[i - 1], b = T[i]; if (!a || !b) continue; const f = 1 - (now - b[2]) / keep; if (f <= 0) continue;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
        g.strokeStyle = `rgba(150,190,255,${f * 0.16})`; g.lineWidth = S.sweepRadius * 2; g.stroke();
        g.strokeStyle = `rgba(255,250,236,${f * 0.95})`; g.lineWidth = 2.6 * u; g.stroke();
      }
      for (const a of this.arcs) {
        if (a.wait > 0) continue; const c = a.c;
        if (!a.hit) { const s = 9 * u; g.strokeStyle = AB.rgba(c, a.l * 0.8); g.lineWidth = 2 * u; g.beginPath(); g.moveTo(a.x0 - s, a.y0); g.lineTo(a.x0 + s, a.y0); g.moveTo(a.x0, a.y0 - s); g.lineTo(a.x0, a.y0 + s); g.stroke(); continue; }
        const mx = (a.x0 + a.x1) / 2 + (a.y1 - a.y0) * 0.18, my = (a.y0 + a.y1) / 2 - (a.x1 - a.x0) * 0.18;
        for (const [w, s] of [[8, AB.rgba(c, a.l * 0.3)], [3, AB.rgba(c, a.l)], [1.2, `rgba(255,255,255,${a.l})`]]) { g.beginPath(); g.moveTo(a.x0, a.y0); g.quadraticCurveTo(mx, my, a.x1, a.y1); g.strokeStyle = s; g.lineWidth = w * u; g.stroke(); }
      }
      for (const b of this.beams) {
        const w = C.tune.beamHalf * R * 2 * (0.5 + b.power * 0.5) * b.l;
        for (const [q, s] of [[2.4, `rgba(120,170,255,${b.l * 0.22})`], [1.15, `rgba(190,215,255,${b.l * 0.6})`], [0.5, `rgba(255,255,255,${b.l})`]]) { g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(b.x1, b.y1); g.strokeStyle = s; g.lineWidth = w * q; g.stroke(); }
      }
      if (this.loopT) { g.beginPath(); this.loopT.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = `rgba(190,215,255,${this.loopT.l * 0.35})`; g.fill(); }
      g.globalCompositeOperation = 'source-over';
    }
    dust() {
      const g = this.g; g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'; g.lineWidth = 1.4 * this.u;
      for (let c = 0; c < 4; c++) for (const hot of [0, 1]) { g.beginPath(); let any = false; for (const d of this.debris) if (d.c === c && (d.l > d.m * 0.45 ? 1 : 0) === hot) { any = true; g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * 0.02 - 1, d.y - d.vy * 0.02); } if (any) { g.strokeStyle = AB.rgba(c, hot ? 0.95 : 0.4); g.stroke(); } }
      g.globalCompositeOperation = 'source-over';
    }
    /* White core with a double ring, 18 px across, exactly under the finger. The release arrow floats above it. */
    finger(S, touch) {
      const K = S.cur; if (!K.seen && !K.down) return;
      const g = this.g, u = 1 / this.scale, live = K.down; g.save(); g.translate(K.x, K.y); g.globalAlpha = live ? 1 : 0.55;
      if (live) { g.beginPath(); g.arc(0, 0, S.pickupRadius, 0, TAU); g.strokeStyle = 'rgba(255,246,224,.2)'; g.lineWidth = u; g.stroke(); }
      g.strokeStyle = '#fff'; g.lineWidth = 1.6 * u; for (const r of [8.2, 5.2]) { g.beginPath(); g.arc(0, 0, r * u, 0, TAU); g.stroke(); }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 2.6 * u, 0, TAU); g.fill();
      if (S.armed && S.stroke.dir) {
        const d = S.stroke.dir, a = Math.atan2(d[1], d[0]), full = S.energy >= S.k.energyMax, h = K.y - 58 * u < -R ? 58 : -58;
        g.translate(0, (touch ? h : h * 0.6) * u); g.beginPath(); g.arc(0, 0, 13 * u, 0, TAU); g.fillStyle = 'rgba(8,7,14,.72)'; g.fill(); g.strokeStyle = full ? '#f0f8ff' : '#ffd487'; g.lineWidth = (full ? 2.4 : 1.5) * u; g.stroke();
        g.rotate(a); g.beginPath(); g.moveTo(-6 * u, -5 * u); g.lineTo(8 * u, 0); g.lineTo(-6 * u, 5 * u); g.lineTo(-3 * u, 0); g.closePath(); g.fillStyle = full ? '#f0f8ff' : '#ffd487'; g.fill();
      }
      g.restore();
    }
  };
})();
