/* Turns simulation events into short-lived visuals. Purely decorative: dropping any of it never changes play. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU, R = Math.random;
  AB.Fx = class {
    constructor() { this.clear(); this.quality = 1; }
    clear() { this.sparks = []; this.shards = []; this.shocks = []; this.texts = []; this.rays = []; this.shake = 0; this.red = 0; this.blaze = 0; this.beams = []; this.bolts = []; this.flares = []; this.later = []; this.zoom = 0; this.heat = 0; this.chain = { n: 0, l: 0, pop: 0, pts: 0 }; this.edge = { l: 0, tier: 1 }; }
    spark(x, y, n, color, v0, v1, life) {
      n = Math.ceil(n * this.quality);
      for (let i = 0; i < n && this.sparks.length < 420; i++) { const a = R() * TAU, v = v0 + R() * (v1 - v0); this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: color, l: life * (0.6 + R() * 0.7), m: life }); }
    }
    shock(x, y, r, rgb, w, d) { this.shocks.push({ x, y, r: 8, R: r, rgb, w: w || 3, l: 1, d: d || 2.4 }); }
    text(x, y, str, color, size, hold) { this.texts.push({ x, y, str, color, size, l: 1, d: 1 / (hold || 0.9) }); if (this.texts.length > 22) this.texts.shift(); }
    glassBreak(x, y, n, r) {
      for (let i = 0; i < Math.ceil(n * this.quality) && this.shards.length < 160; i++) {
        const a = R() * TAU, v = 60 + R() * 300;
        this.shards.push({ x: x + Math.cos(a) * r * 0.4, y: y + Math.sin(a) * r * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: R() * TAU, w: (R() - 0.5) * 14, s: 4 + R() * Math.min(15, r * 0.4), l: 0.7 + R() * 0.6 });
      }
    }
    flare(x, y, r, c, a, d) { if (this.flares.length < 90) this.flares.push({ x, y, r, c, a: a || 0.9, l: 1, d: d || 3.2 }); }
    /* One link of a reaction. Each colour bursts in its own shape, and later links burn bigger. */
    blast(e) {
      const c = e.color, grow = Math.min(1.7, 1 + e.link * 0.03) * (e.echo ? 0.7 : 1), rgb = AB.RGB[c];
      this.heat = Math.min(1, this.heat + 0.075);
      this.flare(e.x, e.y, 80 * e.power * grow, c, 0.85); this.flare(e.x, e.y, 26 * grow, 3, 0.6, 6.5);
      this.spark(e.x, e.y, e.core ? 30 : 9, c, 130, 520 * grow, 0.55);
      if (e.shape === 'round') {
        this.shock(e.x, e.y, e.R, rgb, 8 * grow, 2.7); this.shock(e.x, e.y, e.R * 0.62, [255, 236, 200], 4, 3.8);
        this.rays.push({ x: e.x, y: e.y, c, l: 1, a: R() * TAU, r: e.R * 1.35 });
      } else if (e.shape === 'fork') {
        this.shock(e.x, e.y, 46, rgb, 4, 3.4);
        for (const q of e.to) { this.bolts.push({ x: e.x, y: e.y, u: q[0], v: q[1], c, l: 1, k: (R() - 0.5) * 0.7, s: R() * 99 }); this.spark(q[0], q[1], 4, c, 60, 240, 0.35); }
      } else {
        this.shock(e.x, e.y, 46, rgb, 4, 3.4);
        for (const a of e.dirs) this.beams.push({ x: e.x, y: e.y, a, L: e.L, c, l: 1, w: 15 * grow * e.power });
      }
      this.kick(Math.min(11, (e.core ? 6 : 1.6) + e.link * 0.22)); this.zoom = Math.min(0.045, this.zoom + (e.core ? 0.016 : 0.0045));
    }
    kick(n) { this.shake = Math.max(this.shake, n); }
    handle(e, S) {
      const t = AB.t, gold = '#ffd487';
      switch (e.t) {
        case 'kill': this.glassBreak(e.x, e.y, AB.FOES[e.type].boss ? 60 : e.r * 0.5, e.r); this.flare(e.x, e.y, 28, 3, 0.6, 8);
          if (AB.FOES[e.type].boss) { this.kick(18); this.shock(e.x, e.y, 420, [255, 212, 135], 9, 0.9); } else this.kick(e.r > 30 ? 5 : 1); break;
        case 'blast': this.blast(e); break;
        case 'chain': { const k = this.chain; k.n = e.n; k.l = 1; k.pop = 1; k.pts = 0; break; }
        case 'milestone': this.edge = { l: 1, tier: e.tier }; this.shock(0, 0, 300 + e.tier * 70, [255, 212, 135], 5 + e.tier, 1.6); this.kick(3 + e.tier * 2); break;
        case 'settle': { const k = this.chain; k.pts = e.pts; k.l = 1; if (e.n >= 12) this.shock(0, 0, 240 + e.n * 5, [255, 212, 135], 6, 1.4); break; }
        case 'dawn': this.kick(20); this.zoom = 0.07; this.heat = 1; this.text(e.x, e.y - 60, t('dawn'), '#fff6e0', 46, 1.5);
          this.flare(e.x, e.y, 420, 3, 0.7, 2.6); this.flare(e.x, e.y, 640, 4, 0.7, 1.1);
          for (let i = 0; i < 3; i++) this.rays.push({ x: e.x, y: e.y, c: i, l: 1.25, a: i * 0.18, r: 620 }); break;
        case 'fling': this.kick(2 + e.n / 40 + (e.boost || 0) * 5); this.shock(e.x, e.y, e.r + 40, AB.RGB[{ red: 0, green: 1, blue: 2 }[e.weapon]], 5, 3); this.flare(e.x, e.y, e.r + 30, { red: 0, green: 1, blue: 2 }[e.weapon], 0.7, 4); break;
        case 'pane': { const p = e.pane; this.spark(p.cx, p.cy, e.locked ? 12 : 6, p.color, 30, 150, 0.7); if (e.locked) this.shock(p.cx, p.cy, 52, [255, 212, 135], 2.5, 2); break; }
        case 'eaten': this.glassBreak(e.pane.cx, e.pane.cy, 7, 30); this.text(e.pane.cx, e.pane.cy, t('eaten'), '#ff9d9d', 15); break;
        case 'break': this.text(e.x, e.y - 46, t('ringbreak'), '#ff8b98', 20); this.shock(e.x, e.y, 110, [255, 61, 85], 5); this.kick(8); break;
        case 'full': this.text(S.cur.x, S.cur.y - S.orbitR - 26, t('full'), gold, 17, 0.7); break;
        case 'points': this.text(e.x, e.y, '+' + e.n, '#e9dcc3', e.big ? 26 : 15, e.big ? 1.3 : 0.7); break;
        case 'hurt': this.red = 1; this.kick(20); this.shock(0, 0, 260, [255, 61, 85], 8, 1.6); this.glassBreak(0, 0, 16, 40); break;
        case 'immune': this.text(e.x, e.y, t('immune'), '#cfe8f5', 16); break;
        case 'clasp': this.text(e.x, e.y, t('claspfirst'), '#ff9fcb', 17); break;
        case 'claspdown': this.text(e.x, e.y - 40, t(e.left ? 'claspdown' : 'exposed'), '#ff9fcb', 24, 1.4); this.glassBreak(e.x, e.y, 20, 30); this.shock(e.x, e.y, 190, [255, 111, 177], 6); this.kick(11); break;
        case 'spark': this.spark(e.x, e.y, 2, e.color, 60, 260, 0.3); break;
        case 'bounce': this.spark(e.x, e.y, 2, 3, 60, 220, 0.25); break;
        case 'summon': case 'surge': this.shock(e.x, e.y, 150, [255, 111, 177], 5, 1.8); break;
        case 'won': this.blaze = 1; this.kick(8); this.zoom = 0.06;
          for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 70 + R() * 240, c = i % 3; this.later.push({ t: 0.15 + i * 0.07, e: { x: Math.cos(a) * d, y: Math.sin(a) * d, color: c, link: 12, power: 1.2, shape: 'round', R: 110, to: [], dirs: [] } }); }
           this.shock(0, 0, 520, [255, 212, 135], 12, 0.8); break;
        case 'floor': this.shock(0, 0, 520, [255, 212, 135], 12, 0.8); this.red = 0; break;
       
      }
    }
    step(dt) {
      this.shake = Math.max(0, this.shake - dt * (16 + this.shake * 5));
      this.red = Math.max(0, this.red - dt * 1.5);
      this.zoom *= Math.exp(-6 * dt); this.heat *= Math.exp(-1.1 * dt);
      const K = this.chain; K.pop *= Math.exp(-9 * dt); if (K.l > 0) K.l -= dt * (K.pts ? 0.75 : 0.45);
      if (this.edge.l > 0) this.edge.l = Math.max(0, this.edge.l - dt * 0.9);
      this.later = this.later.filter((q) => { if ((q.t -= dt) > 0) return true; this.blast(q.e); return false; });
      const live = (a, f) => { for (let i = a.length - 1; i >= 0; i--) if (f(a[i]) <= 0) { a[i] = a[a.length - 1]; a.pop(); } };
      live(this.sparks, (s) => { const k = Math.exp(-3 * dt); s.vx *= k; s.vy *= k; s.x += s.vx * dt; s.y += s.vy * dt; return (s.l -= dt); });
      live(this.shards, (s) => { const k = Math.exp(-1.9 * dt); s.vx *= k; s.vy *= k; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt; return (s.l -= dt); });
      live(this.shocks, (s) => { s.r += (s.R - s.r) * Math.min(1, dt * 7); return (s.l -= dt * s.d); });
      live(this.flares, (s) => (s.l -= dt * s.d));
      live(this.beams, (s) => (s.l -= dt * 3)); live(this.bolts, (s) => (s.l -= dt * 3.2));
      live(this.rays, (s) => (s.l -= dt * 2.4));
      this.texts = this.texts.filter((s) => { s.y -= 34 * s.l * dt; return (s.l -= dt * s.d) > 0; });
    }
  };
})();
