/* Draws one frame of a simulation. Layers, bottom to top: stone, glass, light, foes, photons, player, text, bloom. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  AB.SERIF = '"AB Serif TC", "Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif';

  AB.Renderer = class {
    constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.fx = new AB.Fx(); this.quality = 1; this.t = 0; this.inset = { top: 0, bottom: 0, left: 0, right: 0 }; this.menu = 0; }
    resize() {
      this.W = innerWidth; this.H = innerHeight;
      this.dpr = Math.min(this.quality < 0.6 ? 1 : 2, devicePixelRatio || 1);
      this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
      const tall = this.H > this.W * 1.05;
      this.tall = tall;
      this.scale = tall ? Math.min(this.W / 672, (this.H - 230) / 672) : Math.min(this.H / 690, this.W / 940);
      this.cx = this.W / 2; this.cy = tall ? this.H * 0.5 + 6 : this.H / 2;
      this.stone = null; this.layer = null; this.bloomA = this.bloomB = null;
    }
    toWorld(x, y) { return [(x - this.cx) / this.scale, (y - this.cy) / this.scale]; }

    /* ---- cached layers ---- */
    bakeStone(ch) {
      // Oversized, so the title and result screens can slide the whole window sideways
      const px = Math.min(this.dpr, 1.5), M = this.margin = 1.7;
      const c = this.stone = AB.canvas(this.W * M * px, this.H * M * px), g = c.getContext('2d'), C = AB.CHAPTERS[ch - 1], r = AB.makeRng(ch * 71);
      this.stoneKey = ch;
      const k = px * this.scale, X = c.width / 2, Y = c.height / 2;
      const bg = g.createRadialGradient(X, Y, 200 * k, X, Y, 900 * k);
      bg.addColorStop(0, C.stone[0]); bg.addColorStop(1, C.stone[1]);
      g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      g.setTransform(k, 0, 0, k, X, Y);
      // Masonry courses, drawn as rings around the window
      for (let ring = 0; ring < 9; ring++) {
        const r0 = 372 + ring * 74, n = 18 + ring * 4, off = ring % 2 ? 0.5 : 0;
        for (let i = 0; i < n; i++) {
          const a0 = (i + off) / n * TAU, a1 = (i + 1 + off) / n * TAU;
          g.beginPath(); g.arc(0, 0, r0 + 71, a0 + 0.004, a1 - 0.004); g.arc(0, 0, r0 + 2, a1 - 0.005, a0 + 0.005, true); g.closePath();
          g.fillStyle = `rgba(233,220,195,${r.range(0.004, 0.034)})`; g.fill();
          g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.stroke();
        }
      }
      // Carved frame: a stone ring with cusps
      const fr = g.createLinearGradient(-300, -350, 300, 350);
      fr.addColorStop(0, '#6d6156'); fr.addColorStop(0.45, '#2e2a2d'); fr.addColorStop(1, '#141217');
      g.beginPath(); g.arc(0, 0, 366, 0, TAU); g.arc(0, 0, 322, 0, TAU, true); g.fillStyle = fr; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3; g.stroke();
      const n = 24;
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate((i + 0.5) / n * TAU); g.translate(345, 0);
        g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(0, 13, 12, 0); g.quadraticCurveTo(0, -13, -11, 0);
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.strokeStyle = 'rgba(233,220,195,.2)'; g.lineWidth = 1.2; g.stroke(); g.restore();
      }
      g.beginPath(); g.arc(0, 0, 330, 0, TAU); g.strokeStyle = 'rgba(233,220,195,.26)'; g.lineWidth = 1.2; g.stroke();
      g.beginPath(); g.arc(0, 0, 360, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, 0, 323, 0, TAU); g.fillStyle = '#0a0a10'; g.fill();
    }
    /* Glass layer: only panes whose look changed are repainted. */
    syncGlass(win) {
      const k = this.dpr * this.scale, size = Math.ceil(2 * 330 * k);
      if (!this.layer || this.layerWin !== win) {
        this.layer = AB.canvas(size); this.layerWin = win; this.looks = [];
        const g = this.layer.getContext('2d'); g.setTransform(k, 0, 0, k, size / 2, size / 2); this.lg = g;
        AB.paintHub(g);
      }
      win.panes.forEach((p, i) => { const look = p.on ? p.color + (p.locked ? 10 : 0) : -1; if (this.looks[i] !== look) { this.looks[i] = look; AB.paintPane(this.lg, p, win.total); } });
    }

    draw(S, dt, opts) {
      const g = this.g, fx = this.fx, k = this.dpr * this.scale, calm = AB.save.data.settings.reduceFlash;
      opts = opts || {};
      this.t += dt; fx.step(dt); fx.quality = this.quality;
      const ch = S.level.endless ? (S.floor - 1) % 3 + 1 : S.level.ch;
      if (!this.stone || this.stoneKey !== ch) this.bakeStone(ch);
      this.syncGlass(S.win);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const sh = fx.shake * (calm ? 0.2 : 1), zoom = (opts.zoom || 1) * (1 + fx.zoom * (calm ? 0.2 : 1)), ox = (opts.ox || 0) * this.dpr, oy = (opts.oy || 0) * this.dpr;
      g.setTransform(k * zoom, 0, 0, k * zoom, this.cx * this.dpr + ox + (Math.random() - 0.5) * sh * k, this.cy * this.dpr + oy + (Math.random() - 0.5) * sh * k);

      const frac = S.win.onCount / S.win.total, sw = this.W * this.margin / this.scale, shh = this.H * this.margin / this.scale;
      g.drawImage(this.stone, -sw / 2, -shh / 2, sw, shh);
      g.globalAlpha = 0.74; g.drawImage(this.layer, -330, -330, 660, 660); g.globalAlpha = 1;
      this.glassLight(S, frac);
      this.warnings(S);
      if (S.night) this.night(S);
      for (const m of S.mirrors) this.mirror(m);
      for (const c of S.cores) this.core(c);
      this.reactor(S);
      for (const v of S.waves) this.wave(v);
      if (!opts.demo && S.state === 'play' && S.cur.down && S.aim) this.network(S);
      for (const e of S.foes) if (!e.dead) this.foe(e);
      for (const b of S.blasts) this.fuse(b);
      this.photons(S);
      this.effects();
      if (S.tut && !opts.demo) this.coach(S);
      if (!opts.demo && S.state === 'play') this.player(S);
      if (!opts.demo) { this.words(); this.chainWord(S); }
      if (this.quality > 0.45) this.bloom((calm ? 0.35 : 0.62) * (1 - fx.heat * 0.55));
      this.vignette(S);
    }
    glassLight(S, frac) {
      const g = this.g, t = this.t, fx = this.fx;
      g.globalCompositeOperation = 'lighter';
      for (const p of S.win.panes) {
        if (p.glow > 0 && p.on) { AB.panePath(g, p); g.fillStyle = AB.rgba(p.color, p.glow * 0.75); g.fill(); }
        else if (!p.on && p.lit > 0.04) { AB.panePath(g, p); g.fillStyle = AB.rgba(p.color < 0 ? 3 : p.color, Math.min(1, p.lit) * 0.24); g.fill(); }
        if (p.eater && p.eater.eat > 0 && p.on) { AB.panePath(g, p); g.fillStyle = `rgba(255,70,70,${0.12 + 0.12 * Math.sin(t * 18)})`; g.fill(); }
      }
      if (S.state === 'won') {        // the finished window blazes
        const w = 0.5 + 0.5 * Math.sin(t * 1.6);
        g.globalAlpha = 0.34 + w * 0.16; g.drawImage(this.layer, -330, -330, 660, 660); g.globalAlpha = 1;
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * TAU + t * 0.05, q = 0.09 + 0.03 * Math.sin(t + i * 2), gr = g.createRadialGradient(0, 0, 60, 0, 0, 760);
          gr.addColorStop(0, AB.rgba(i % 3, q)); gr.addColorStop(1, AB.rgba(i % 3, 0));
          g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 760, a, a + 0.2); g.fill();
        }
      }
      if (fx.heat > 0.05 && S.state !== 'won' && this.quality > 0.5) {           // a long reaction sets the whole window glowing from behind
        g.globalAlpha = fx.heat * 0.38; g.drawImage(this.layer, -330, -330, 660, 660);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU + t * 0.12, q = fx.heat * (0.1 + 0.05 * Math.sin(t * 3 + i * 2)), gr = g.createRadialGradient(0, 0, 40, 0, 0, 640);
          gr.addColorStop(0, AB.rgba(i % 3, q)); gr.addColorStop(1, AB.rgba(i % 3, 0));
          g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 640, a, a + 0.2); g.fill();
        }
        g.globalAlpha = 1;
      }
      const warm = 250 + frac * 160 + Math.sin(t * 2.3) * 6;
      g.globalAlpha = 0.24 + frac * 0.1; g.drawImage(AB.glowSprites[4], -warm, -warm, warm * 2, warm * 2); g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    /* The promise: every line is a burst that will reach its neighbour. Thicker and faster as the network grows. */
    network(S) {
      const g = this.g, A = S.aim, C = S.cur, t = this.t;
      if (!A.links.length) return;
      const big = Math.min(1, A.n / 12);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const wide of [1, 0]) for (let c = 0; c < 3; c++) {
        g.beginPath();
        for (const l of A.links) {
          if (l.c !== c || l.b.dead || l.a && l.a.dead || (wide && !l.a)) continue;
          const x = l.a ? l.a.x : C.x, y = l.a ? l.a.y : C.y;
          g.moveTo(x, y); g.lineTo(l.b.x, l.b.y);
        }
        if (wide) { g.strokeStyle = AB.rgba(c, 0.16 + big * 0.14); g.lineWidth = 11 + big * 7; g.stroke(); }
        else { g.setLineDash([12, 9]); g.lineDashOffset = -t * (70 + big * 160); g.strokeStyle = AB.rgba(c, 0.95); g.lineWidth = 2.6 + big * 1.4; g.stroke(); g.setLineDash([]); }
      }
      for (const l of A.links) if (!l.b.dead) { const r = l.b.r * (1.75 + 0.12 * Math.sin(t * 9 + l.b.seed)); g.globalAlpha = 0.45 + big * 0.35; g.drawImage(AB.glowSprites[l.b.color], l.b.x - r * 1.5, l.b.y - r * 1.5, r * 3, r * 3); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    fuse(b) {
      const g = this.g, k = Math.max(0, 1 - b.t / 0.09), r = 16 + k * 20;
      if (b.t > 0.1) return;
      g.globalCompositeOperation = 'lighter'; g.drawImage(AB.glowSprites[3], b.x - r, b.y - r, r * 2, r * 2); g.drawImage(AB.glowSprites[b.color], b.x - r * 2, b.y - r * 2, r * 4, r * 4); g.globalCompositeOperation = 'source-over';
    }
    /* Daybreak: rainbow rims ahead of a sheet of warm light. */
    wave(v) {
      const g = this.g, f = Math.max(0, 1 - v.r / 700), r = Math.max(1, v.r);
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(v.x, v.y, r * 0.35, v.x, v.y, r);
      gr.addColorStop(0, 'rgba(255,212,135,0)'); gr.addColorStop(0.8, `rgba(255,190,110,${0.1 * f})`); gr.addColorStop(1, `rgba(255,212,135,${0.28 * f})`);
      g.fillStyle = gr; g.beginPath(); g.arc(v.x, v.y, r, 0, TAU); g.fill();
      for (let c = 0; c < 4; c++) { g.beginPath(); g.arc(v.x, v.y, Math.max(1, r - (3 - c) * 17), 0, TAU); g.strokeStyle = AB.rgba(c, 0.8 * f); g.lineWidth = c === 3 ? 5 : 11; g.stroke(); }
      g.globalCompositeOperation = 'source-over';
    }
    chainWord(S) {
      const K = this.fx.chain, g = this.g;
      if (K.l <= 0 || K.n < 3) return;
      const u = Math.max(1, 0.8 / this.scale), tier = K.n >= 30 ? 4 : K.n >= 20 ? 3 : K.n >= 12 ? 2 : K.n >= 6 ? 1 : 0;
      const size = (34 + Math.min(40, K.n * 1.5)) * (1 + K.pop * 0.22) * u, y = -122;
      const hue = ['#fff6e0', '#ffd487', '#ffb04a', '#ff7f5c', '#ff6fb1'][tier];
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.globalAlpha = Math.min(1, K.l * 2.5);
      const put = (str, font, yy, col, w) => { g.font = font; g.strokeStyle = 'rgba(6,5,10,.85)'; g.lineWidth = w; g.strokeText(str, 0, yy); g.fillStyle = col; g.fillText(str, 0, yy); };
      put(String(K.n), `700 ${size}px "AB Gotisch", Georgia, serif`, y, hue, 9);
      const label = K.pts ? '+' + K.pts.toLocaleString('en-US') : AB.t('tier' + tier);
      put(label, `900 ${(16 + tier * 3) * u}px ${AB.SERIF}`, y + size * 0.52 + 12 * u, K.pts ? '#ffd487' : hue, 6);
      g.globalAlpha = 1;
    }
    warnings(S) {
      const g = this.g;
      for (const w of S.dir.warns) {
        const a = Math.min(1, w.t) * (0.55 + 0.45 * Math.sin(this.t * 14));
        g.lineCap = 'round';
        g.beginPath(); g.arc(0, 0, 344, w.a - w.span, w.a + w.span); g.strokeStyle = AB.rgba(w.color, a); g.lineWidth = 7; g.stroke();
        for (const r of [330, 318]) { g.save(); g.rotate(w.a); g.translate(r, 0); g.beginPath(); g.moveTo(5, -11); g.lineTo(-6, 0); g.lineTo(5, 11); g.strokeStyle = AB.rgba(w.color, a); g.lineWidth = 3.4; g.stroke(); g.restore(); }
      }
    }
    night(S) {
      const g = this.g, N = S.night, on = N.phase === 1;
      if (N.r < 400) {
        g.beginPath(); g.arc(0, 0, 900, 0, TAU); g.arc(0, 0, N.r, 0, TAU, true); g.fillStyle = `rgba(6,2,12,${on ? 0.62 : 0.3})`; g.fill();
        g.beginPath(); g.arc(0, 0, N.r, 0, TAU); g.strokeStyle = 'rgba(255,111,177,.85)'; g.lineWidth = 2.6; g.stroke();
        for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + this.t * 0.2, l = 9 + 7 * Math.sin(this.t * 5 + i * 2.4); g.beginPath(); g.moveTo(Math.cos(a - 0.05) * N.r, Math.sin(a - 0.05) * N.r); g.lineTo(Math.cos(a) * (N.r - l), Math.sin(a) * (N.r - l)); g.lineTo(Math.cos(a + 0.05) * N.r, Math.sin(a + 0.05) * N.r); g.fillStyle = 'rgba(255,111,177,.55)'; g.fill(); }
      } else if (N.warn) { g.beginPath(); g.arc(0, 0, 205, 0, TAU); g.setLineDash([10, 12]); g.strokeStyle = `rgba(255,111,177,${0.4 + 0.4 * Math.sin(this.t * 12)})`; g.lineWidth = 3; g.stroke(); g.setLineDash([]); }
    }
    mirror(m) {
      const g = this.g;
      g.save(); g.translate(m.x, m.y); g.rotate(m.a);
      const w = m.len / 2, gr = g.createLinearGradient(-w, -10, w, 10), s = (Math.sin(this.t * 0.9 + m.spin * 9) + 1) / 2;
      gr.addColorStop(0, '#6f8ba0'); gr.addColorStop(AB.clamp(s, 0.05, 0.95), '#ffffff'); gr.addColorStop(1, '#7c98ad');
      g.fillStyle = '#0a0d14'; g.fillRect(-w - 5, -9, m.len + 10, 18);
      g.fillStyle = gr; g.fillRect(-w, -5, m.len, 10);
      for (const x of [-w - 3, w + 3]) { g.beginPath(); g.moveTo(x - 10, 0); g.lineTo(x, -14); g.lineTo(x + 10, 0); g.lineTo(x, 14); g.closePath(); g.fillStyle = '#c08a3e'; g.fill(); g.strokeStyle = '#ffe3ad'; g.lineWidth = 1.5; g.stroke(); }
      g.restore();
    }
    core(c) {
      const g = this.g, grow = Math.min(1, c.age * 3), blink = c.life < 2.5 && Math.sin(this.t * 22) < 0 ? 0.45 : 1, r = c.r * grow * (1 + 0.06 * Math.sin(this.t * 4 + c.x));
      g.save(); g.translate(c.x, c.y); g.globalAlpha = blink;
      g.globalCompositeOperation = 'lighter'; g.drawImage(AB.glowSprites[c.color], -r * 3.6, -r * 3.6, r * 7.2, r * 7.2); g.globalCompositeOperation = 'source-over';
      g.save(); g.rotate(this.t * 0.7);
      for (let i = 0; i < 8; i++) {     // cut-glass bead
        const a = i / 8 * TAU, b = (i + 1) / 8 * TAU, lum = 0.5 + 0.5 * Math.sin(a + this.t * 0.7 + 3.6);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(b) * r, Math.sin(b) * r); g.closePath();
        g.fillStyle = `rgb(${AB.RGB[c.color].map((v) => (v * (0.45 + lum * 0.55) + lum * 60) | 0).map((v) => Math.min(255, v))})`; g.fill();
      }
      g.restore();
      g.beginPath(); g.arc(0, 0, r + 5, 0, TAU); g.strokeStyle = '#d9a24e'; g.lineWidth = 3; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.95)'; AB.glyph(g, 0, 0, r * 0.4, c.color); g.fill();
      g.restore();
    }
    reactor(S) {
      const g = this.g, t = this.t;
      let near = false;
      for (const e of S.foes) if (!e.dead && e.x * e.x + e.y * e.y < 28000) near = true;
      const beat = 1 + 0.04 * Math.sin(t * (near ? 14 : 4));
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.drawImage(AB.glowSprites[4], -96 * beat, -96 * beat, 192 * beat, 192 * beat); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const n = Math.max(S.armor0, S.armor);
      for (let i = 0; i < n; i++) {     // gilded armour petals
        const a = -Math.PI / 2 + i / n * TAU + t * 0.12, half = Math.PI / n - 0.14, on = i < S.armor;
        g.beginPath(); g.arc(0, 0, 54, a - half, a + half); g.arc(0, 0, 41, a + half * 0.86, a - half * 0.86, true); g.closePath();
        if (on) { const gr = g.createLinearGradient(-50, -50, 50, 50); gr.addColorStop(0, '#fff0c4'); gr.addColorStop(0.45, '#e8a23e'); gr.addColorStop(1, '#7c4413'); g.fillStyle = gr; g.fill(); g.strokeStyle = near ? '#ff7a5c' : '#ffe3ad'; }
        else { g.fillStyle = 'rgba(10,8,10,.7)'; g.fill(); g.strokeStyle = 'rgba(233,220,195,.2)'; }
        g.lineWidth = 1.5; g.stroke();
      }
      // Daybreak gauge: a rim of light that closes as reactions feed it
      g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.strokeStyle = 'rgba(8,6,12,.8)'; g.lineWidth = 6; g.stroke();
      if (S.dawnM > 0) { g.beginPath(); g.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + S.dawnM * TAU); g.strokeStyle = S.dawnReady ? '#fff6e0' : '#ffb04a'; g.lineWidth = 4; g.stroke(); }
      if (S.dawnReady) {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.5, l = 92 + 16 * Math.sin(t * 6 + i * 1.7); g.beginPath(); g.moveTo(Math.cos(a - 0.09) * 64, Math.sin(a - 0.09) * 64); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + 0.09) * 64, Math.sin(a + 0.09) * 64); g.fillStyle = 'rgba(255,212,135,.75)'; g.fill(); }
        g.globalCompositeOperation = 'source-over';
      }
      if (S.invuln > 0 && Math.sin(t * 30) > 0) { g.beginPath(); g.arc(0, 0, 61, 0, TAU); g.strokeStyle = 'rgba(255,227,173,.8)'; g.lineWidth = 2; g.stroke(); }
      // Lantern: six panes of amber glass around a flame
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU - Math.PI / 6, b = a + TAU / 6, l = Math.max(0, -Math.cos(a + 0.5 - Math.PI / 3) * 0.4 - Math.sin(a + 0.5) * 0.6);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 32, Math.sin(a) * 32); g.lineTo(Math.cos(b) * 32, Math.sin(b) * 32); g.closePath();
        g.fillStyle = `rgb(${150 + l * 105 | 0},${74 + l * 110 | 0},${18 + l * 60 | 0})`; g.fill(); g.strokeStyle = '#2a1708'; g.lineWidth = 2; g.stroke();
      }
      const f = Math.sin(t * 11) * 1.6 + Math.sin(t * 17.3) * 1.2;
      g.fillStyle = '#ffd487'; g.beginPath(); g.moveTo(f, -22); g.bezierCurveTo(5, -11, 13, -4, 11, 6); g.arc(0, 6, 11, 0, Math.PI); g.bezierCurveTo(-13, -4, -4, -9, f, -22); g.fill();
      g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(f * 0.5, -9); g.quadraticCurveTo(8, 1, 6, 7); g.arc(0, 7, 6, 0, Math.PI); g.quadraticCurveTo(-7, 1, f * 0.5, -9); g.fill();
    }
    foe(e) {
      const g = this.g, t = this.t, F = AB.FOES[e.type];
      g.save(); g.translate(e.x, e.y);
      // Rim light from the lantern, so black shapes separate from dark glass
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; const q = e.r * 1.9; g.drawImage(AB.glowSprites[e.color], -q, -q, q * 2, q * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (e.elite) { g.save(); g.rotate(t * 0.8); g.strokeStyle = '#ffd487'; g.lineWidth = 2.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, e.r + 11, i * TAU / 4 + 0.2, i * TAU / 4 + 1.2); g.stroke(); } g.restore(); }
      g.save();
      g.rotate(F.boss && e.type !== 'queen' ? t * 0.25 : e.a);
      if (e.eat > 0) g.translate(Math.sin(t * 40) * 1.4, 0);
      AB.drawFoe(g, e.type, e.r, e.color, e.flash, t + e.seed, e.eat > 0);
      g.restore();
      if (!F.boss) {   // ivory rim + dark halo: the threat stays readable inside dense light
        g.beginPath(); g.arc(0, 0, e.r + 4, 0, TAU); g.strokeStyle = 'rgba(5,5,9,.65)'; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.arc(0, 0, e.r + 4, 0, TAU); g.strokeStyle = 'rgba(233,220,195,.6)'; g.lineWidth = 1.8; g.stroke();
      }
      if (e.burn) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(AB.glowSprites[0], -e.r * 1.5, -e.r * 1.5, e.r * 3, e.r * 3); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (e.plates) for (const p of e.plates) {
        const a = e.rot + p, gr = g.createLinearGradient(Math.cos(a - 0.5) * 80, Math.sin(a - 0.5) * 80, Math.cos(a + 0.5) * 80, Math.sin(a + 0.5) * 80);
        gr.addColorStop(0, '#6f8ba0'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#7c98ad');
        g.beginPath(); g.arc(0, 0, e.r + 25, a - 0.52, a + 0.52); g.lineCap = 'butt'; g.strokeStyle = '#0a0d14'; g.lineWidth = 15; g.stroke(); g.strokeStyle = gr; g.lineWidth = 9; g.stroke();
      }
      if (e.aim > 0) { const a = Math.atan2(-e.y, -e.x); g.lineWidth = 2.5; g.setLineDash([8, 9]); g.strokeStyle = `rgba(255,90,90,${e.aim})`; for (const o of [-0.42, 0, 0.42]) { g.beginPath(); g.moveTo(Math.cos(a + o) * 62, Math.sin(a + o) * 62); g.lineTo(Math.cos(a + o) * (62 + 120 * e.aim), Math.sin(a + o) * (62 + 120 * e.aim)); g.stroke(); } g.setLineDash([]); }
      if (e.clasps) for (const c of e.clasps) {
        if (c.hp <= 0) continue;
        c.flash = Math.max(0, c.flash - 0.08);
        g.save(); g.rotate(e.rot + c.a); g.translate(e.r + 14, 0);
        g.beginPath(); g.moveTo(24, 0); g.lineTo(0, 25); g.lineTo(-20, 0); g.lineTo(0, -25); g.closePath();
        g.fillStyle = c.flash > 0.4 ? '#ffe6f1' : '#47152f'; g.fill(); g.strokeStyle = '#ff6fb1'; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.arc(0, 0, 32, -1.2, -1.2 + 2.4 * c.hp / c.max); g.strokeStyle = '#ffb3d5'; g.lineWidth = 3.5; g.stroke();
        g.restore();
      }
      if (!F.boss && e.maxHp >= 6 && e.hp < e.maxHp) {
        g.fillStyle = 'rgba(5,5,9,.8)'; g.fillRect(-e.r * 0.8 - 1, e.r + 9, e.r * 1.6 + 2, 6);
        g.fillStyle = AB.COLORS[e.color]; g.fillRect(-e.r * 0.8, e.r + 10, e.r * 1.6 * e.hp / e.maxHp, 4);
      }
      g.restore();
    }
    photons(S) {
      const g = this.g, P = S.photons, unit = Math.max(1, 0.72 / this.scale);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let c = 0; c < 4; c++) {
        g.beginPath();
        for (const p of P) {
          if (p.color !== c) continue;
          const k = p.state === 'proj' ? 0.05 : p.state === 'held' ? 0.02 : 0.03;
          g.moveTo(p.x - p.vx * k, p.y - p.vy * k); g.lineTo(p.x, p.y);
        }
        g.strokeStyle = AB.rgba(c, 0.42); g.lineWidth = 3.4 * unit; g.stroke();
      }
      const big = this.quality > 0.6;
      for (const p of P) {
        const a = p.state === 'free' ? Math.max(0.18, Math.min(0.85, p.life / 2.2)) : p.state === 'held' ? 0.72 : 1, s = (p.state === 'proj' ? 13 : p.state === 'held' ? 11.5 : 10) * unit;
        g.globalAlpha = a;
        if (big && (p.color === 0 || p.color === 1)) {
          const v = Math.hypot(p.vx, p.vy) || 1, c = p.vx / v, n = p.vy / v;
          g.save(); g.transform(c, n, -n, c, p.x, p.y); g.drawImage(AB.photonSprites[p.color], -s, -s, s * 2, s * 2); g.restore();
        } else g.drawImage(AB.photonSprites[p.color], p.x - s, p.y - s, s * 2, s * 2);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    effects() {
      const g = this.g, fx = this.fx;
      for (const s of fx.shards) {
        g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.globalAlpha = Math.min(1, s.l * 2);
        g.beginPath(); g.moveTo(s.s, 0); g.lineTo(-s.s * 0.7, s.s * 0.6); g.lineTo(-s.s * 0.3, -s.s * 0.7); g.closePath(); g.fillStyle = '#1b1d2d'; g.fill(); g.strokeStyle = 'rgba(233,220,195,.75)'; g.lineWidth = 1.1; g.stroke(); g.restore();
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
      // Additive light piles up to plain white in long chains, so share the exposure: colour has to survive
      const dimF = Math.min(1, 7 / (fx.flares.length + 1)), dimB = Math.min(1, 2.2 / (fx.beams.length + 0.2));
      for (const s of fx.flares) { const k = s.l * s.l * dimF, r = s.r * (1.5 - s.l * 0.5); g.globalAlpha = k * s.a; g.drawImage(AB.glowSprites[s.c], s.x - r, s.y - r, r * 2, r * 2); }
      g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const s of fx.beams) {     // blue: a lance of light with a white core
        const x = s.x + Math.cos(s.a) * s.L, y = s.y + Math.sin(s.a) * s.L;
        for (const [w, col] of [[2.6, AB.rgba(s.c, s.l * 0.28 * dimB)], [1.2, AB.rgba(s.c, s.l * 0.75 * dimB)], [0.3, `rgba(255,255,255,${s.l * 0.7 * dimB})`]]) { g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(x, y); g.strokeStyle = col; g.lineWidth = s.w * w * (0.35 + 0.65 * s.l); g.stroke(); }
      }
      for (const s of fx.bolts) {     // green: a crackling vine
        const dx = s.u - s.x, dy = s.v - s.y;
        g.beginPath(); g.moveTo(s.x, s.y);
        for (let i = 1; i <= 7; i++) { const q = i / 7, bow = Math.sin(q * Math.PI) * s.k + (i < 7 ? Math.sin(s.s + i * 5.1 + this.t * 40) * 0.055 : 0); g.lineTo(s.x + dx * q - dy * bow, s.y + dy * q + dx * bow); }
        g.strokeStyle = AB.rgba(s.c, s.l * 0.35); g.lineWidth = 13; g.stroke(); g.strokeStyle = AB.rgba(s.c, s.l); g.lineWidth = 5; g.stroke(); g.strokeStyle = `rgba(240,255,245,${s.l})`; g.lineWidth = 1.8; g.stroke();
      }
      for (const s of fx.sparks) { g.strokeStyle = AB.rgba(s.c, Math.min(1, s.l / s.m * 1.4)); g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035); g.stroke(); }
      for (const s of fx.shocks) { g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.strokeStyle = `rgba(${s.rgb},${s.l * 0.8})`; g.lineWidth = s.w * s.l + 0.5; g.stroke(); }
      for (const s of fx.rays) for (let i = 0; i < 12; i++) {
        const a = s.a + i / 12 * TAU, r = s.r * (i % 2 ? 0.65 : 1) * (1.2 - s.l * 0.4), w = 0.05 * s.l;
        g.beginPath(); g.moveTo(s.x + Math.cos(a) * 16, s.y + Math.sin(a) * 16); g.lineTo(s.x + Math.cos(a - w) * r, s.y + Math.sin(a - w) * r); g.lineTo(s.x + Math.cos(a + w) * r, s.y + Math.sin(a + w) * r); g.closePath(); g.fillStyle = AB.rgba(s.c, s.l * 0.5); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
    /* The ring itself is the ammo gauge: arc lengths are the colour mix, sweep is how full it is. */
    player(S) {
      const g = this.g, C = S.cur, t = this.t;
      if (!C.seen) return;
      const R = S.orbitR, w = S.weapon, col = { none: 3, red: 0, green: 1, blue: 2, white: 3 }[w], u = Math.max(1, 0.75 / this.scale);
      g.save(); g.translate(C.x, C.y); g.lineCap = 'butt';
      if (C.down) {
        const empty = S.emptyHold;
        g.beginPath(); g.arc(0, 0, S.magnetR, 0, TAU);
        g.strokeStyle = empty ? `rgba(255,90,90,${0.35 + 0.3 * Math.sin(t * 14)})` : 'rgba(233,220,195,.13)';
        g.lineWidth = empty ? 2.6 : 1.5; if (empty) g.setLineDash([10, 8]);
        g.stroke(); g.setLineDash([]);
        const boost = S.flickBoost;   // flick strength arc: gold fills as the throw gets faster
        if (boost > 0.03) { g.beginPath(); g.arc(0, 0, 20 * u, -Math.PI / 2, -Math.PI / 2 + boost * TAU); g.strokeStyle = boost > 0.66 ? '#ffd487' : 'rgba(255,212,135,.55)'; g.lineWidth = 3.4 * u; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; }
        if (S.held) {
          const G = R + 17 * u, full = S.held / S.capacity;
          g.beginPath(); g.arc(0, 0, G, 0, TAU); g.strokeStyle = 'rgba(8,8,14,.55)'; g.lineWidth = 7 * u; g.stroke();
          let a = -Math.PI / 2;
          for (let c = 0; c < 3; c++) { const s = S.colors[c] / S.capacity * TAU; if (s > 0.01) { g.beginPath(); g.arc(0, 0, G, a, a + s); g.strokeStyle = AB.COLORS[c]; g.lineWidth = 5 * u; g.stroke(); a += s; } }
          if (full >= 1) { g.beginPath(); g.arc(0, 0, G + 7 * u, 0, TAU); g.strokeStyle = `rgba(255,212,135,${0.6 + 0.4 * Math.sin(t * 12)})`; g.lineWidth = 2; g.stroke(); }
          this.aimAt(S, w, col, R, u);
          if (S.aim && S.aim.n > 1) {      // how many this release should bring down
            const n = S.aim.n; g.font = `700 ${(26 + Math.min(22, n * 1.4)) * u}px "AB Gotisch", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
            g.strokeStyle = 'rgba(6,5,10,.85)'; g.lineWidth = 6; g.strokeText('×' + n, 0, -G - 22 * u); g.fillStyle = n >= 12 ? '#ffb04a' : n >= 6 ? '#ffd487' : '#fff6e0'; g.fillText('×' + n, 0, -G - 22 * u);
          }
        }
      }
      if (S.dawnReady) { g.beginPath(); g.arc(0, 0, 22 * u + Math.sin(t * 9) * 2, 0, TAU); g.strokeStyle = '#ffd487'; g.lineWidth = 3.5 * u; g.stroke(); }
      g.strokeStyle = '#fffaf0'; g.lineWidth = 2.4 * u;
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.35; g.beginPath(); g.arc(0, 0, 12 * u, a, a + 0.87); g.stroke(); }
      g.fillStyle = S.held ? AB.COLORS[col] : '#fffaf0'; AB.glyph(g, 0, 0, 4.5 * u, S.held ? col : 3); g.fill();
      g.restore();
    }
    /* Tutorial pointers: where to press, then which way to throw. */
    coach(S) {
      const g = this.g, k = this.t * 0.9 % 1, T = S.tut.step, C = S.cur;
      g.lineCap = 'round'; g.lineJoin = 'round';
      if ((T === 0 || (T <= 2 && !S.held)) && S.cores.length) {
        const c = S.cores[0];
        for (const o of [0, 0.5]) { const q = (k + o) % 1; g.beginPath(); g.arc(c.x, c.y, 30 + (1 - q) * 48, 0, TAU); g.strokeStyle = `rgba(255,250,240,${q * 0.9})`; g.lineWidth = 3.5; g.stroke(); }
      } else if (T === 2 && S.held && S.foes.length) {
        let x = 0, y = 0; for (const e of S.foes) { x += e.x / S.foes.length; y += e.y / S.foes.length; }
        const a = Math.atan2(y - C.y, x - C.x), d = Math.hypot(x - C.x, y - C.y);
        for (let i = 0; i < 4; i++) { const r = S.orbitR + 50 + ((i + k) / 4) * Math.max(60, d - S.orbitR - 90), f = Math.sin((i + k) / 4 * Math.PI); g.save(); g.translate(C.x, C.y); g.rotate(a); g.translate(r, 0); g.beginPath(); g.moveTo(-9, -15); g.lineTo(8, 0); g.lineTo(-9, 15); g.strokeStyle = `rgba(255,212,135,${f})`; g.lineWidth = 6; g.stroke(); g.restore(); }
      }
    }
    aimAt(S, w, col, R, u) {
      const g = this.g;
      if (S.aim) {
        const a = S.aim.dir, s = { red: 0.5, green: 0.85, blue: 0.06 }[w], L = w === 'blue' ? 420 : 210;
        const gr = g.createRadialGradient(0, 0, R, 0, 0, L); gr.addColorStop(0, AB.rgba(col, 0.32)); gr.addColorStop(1, AB.rgba(col, 0));
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, a - s, a + s); g.closePath(); g.fillStyle = gr; g.fill();
        const C = S.cur;
        for (const m of S.mirrors) {      // where the shot will go after the mirror
          const dx = Math.cos(a), dy = Math.sin(a), ex = Math.cos(m.a) * m.len / 2, ey = Math.sin(m.a) * m.len / 2, den = dx * ey - dy * ex;
          if (Math.abs(den) < 1e-4) continue;
          const qx = m.x - C.x, qy = m.y - C.y, h = (qx * ey - qy * ex) / den, v = (qx * dy - qy * dx) / den;
          if (h < R || Math.abs(v) > 1) continue;
          const nx = -Math.sin(m.a), ny = Math.cos(m.a), d = dx * nx + dy * ny;
          g.setLineDash([9, 8]); g.beginPath(); g.moveTo(dx * R, dy * R); g.lineTo(dx * h, dy * h); g.lineTo(dx * h + (dx - 2 * d * nx) * 190, dy * h + (dy - 2 * d * ny) * 190); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.4 * u; g.stroke(); g.setLineDash([]);
        }
      }
    }
    words() {
      const g = this.g, u = Math.max(1, 0.8 / this.scale);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (const s of this.fx.texts) {
        const pop = 1 + Math.max(0, s.l - 0.85) * 2.2;
        g.font = `900 ${s.size * pop * u}px ${AB.SERIF}`; g.globalAlpha = Math.min(1, s.l * 2.4);
        g.strokeStyle = 'rgba(6,5,10,.85)'; g.lineWidth = 5; g.strokeText(s.str, s.x, s.y); g.fillStyle = s.color; g.fillText(s.str, s.x, s.y);
      }
      g.globalAlpha = 1;
    }
    /* Cheap bloom: shrink, square the values to keep only the bright parts, shrink again, add back. */
    bloom(amount) {
      const w = Math.ceil(this.cv.width / (4 * this.dpr)), h = Math.ceil(this.cv.height / (4 * this.dpr));
      if (!this.bloomA) { this.bloomA = AB.canvas(w, h); this.bloomB = AB.canvas(w / 3, h / 3); }
      const A = this.bloomA.getContext('2d'), B = this.bloomB.getContext('2d'), g = this.g;
      A.globalCompositeOperation = 'copy'; A.drawImage(this.cv, 0, 0, w, h);
      A.globalCompositeOperation = 'multiply'; A.drawImage(this.bloomA, 0, 0);
      B.globalCompositeOperation = 'copy'; B.drawImage(this.bloomA, 0, 0, this.bloomB.width, this.bloomB.height);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high';
      g.globalAlpha = amount * 0.6; g.drawImage(this.bloomA, 0, 0, this.cv.width, this.cv.height);
      g.globalAlpha = amount; g.drawImage(this.bloomB, 0, 0, this.cv.width, this.cv.height);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    vignette(S) {
      const g = this.g, W = this.cv.width, H = this.cv.height;
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (!this.vig || this.vig.width !== W >> 2 || this.vig.height !== H >> 2) {
        this.vig = AB.canvas(W >> 2, H >> 2); const v = this.vig.getContext('2d'), r = v.createRadialGradient(W / 8, H / 8, Math.min(W, H) / 9, W / 8, H / 8, Math.hypot(W, H) / 8);
        r.addColorStop(0, 'rgba(4,3,8,0)'); r.addColorStop(1, 'rgba(4,3,8,.8)'); v.fillStyle = r; v.fillRect(0, 0, W, H);
      }
      g.drawImage(this.vig, 0, 0, W, H);
      if (this.fx.edge && this.fx.edge.l > 0) { const eg = this.fx.edge, cols = ['255,212,135', '255,176,74', '255,111,177']; const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.hypot(W, H) / 2); gr.addColorStop(0, `rgba(${cols[eg.tier - 1]},0)`); gr.addColorStop(1, `rgba(${cols[eg.tier - 1]},${0.34 * eg.l * (AB.save.data.settings.reduceFlash ? 0.4 : 1)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      if (this.fx.red > 0) { g.fillStyle = `rgba(190,14,34,${this.fx.red * (AB.save.data.settings.reduceFlash ? 0.12 : 0.34)})`; g.fillRect(0, 0, W, H); }
      if (S.state === 'lost') { g.fillStyle = 'rgba(4,3,8,.45)'; g.fillRect(0, 0, W, H); }
    }
  };
})();
