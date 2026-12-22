/* Turns simulation events into short-lived visuals. Purely decorative: dropping any of it never changes play. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU, R = Math.random;
  AB.Fx = class {
    constructor() { this.clear(); this.quality = 1; }
    clear() { this.sparks = []; this.shards = []; this.shocks = []; this.texts = []; this.rays = []; this.shake = 0; this.red = 0; this.blaze = 0; this.sayCd = 0; }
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
    kick(n) { this.shake = Math.max(this.shake, n); }
    handle(e, S) {
      const t = AB.t, gold = '#ffd487';
      switch (e.t) {
        case 'kill': this.glassBreak(e.x, e.y, AB.FOES[e.type].boss ? 60 : e.r * 0.5, e.r); this.spark(e.x, e.y, 9, e.color, 80, 330, 0.5);
          this.shock(e.x, e.y, e.r * 2.6, AB.RGB[e.color], 3, 3.2); if (AB.FOES[e.type].boss) { this.kick(18); this.shock(e.x, e.y, 420, [255, 212, 135], 9, 0.9); } else this.kick(e.r > 30 ? 5 : 1.6); break;
        case 'boom': this.spark(e.x, e.y, 26, e.color, 160, 620, 0.6); this.shock(e.x, e.y, 170, AB.RGB[e.color], 7); this.shock(e.x, e.y, 105, [255, 255, 255], 4, 3.4);
          this.rays.push({ x: e.x, y: e.y, c: e.color, l: 1, a: R() * TAU, r: 190 }); this.kick(7); break;
        case 'fling': {
          const col = e.weapon === 'weak' ? 3 : { red: 0, green: 1, blue: 2, white: 3, none: 3 }[e.base];
          this.kick(e.weapon === 'halo' || e.weapon === 'white' ? 12 : 2 + e.n / 40);
          if (e.weapon === 'halo' || e.weapon === 'white') { this.shock(e.x, e.y, 300, AB.RGB[col], 7, 1.8); this.rays.push({ x: e.x, y: e.y, c: col, l: 1, a: 0, r: 260 }); this.text(e.x, e.y - e.r - 26, t(e.weapon === 'halo' ? 'halo' : 'nova'), AB.COLORS[col], 26); }
          if (e.perfect) { this.text(e.x, e.y - e.r - 54, t('perfect'), gold, 20, 0.6); this.shock(e.x, e.y, 160, [255, 212, 135], 5); }
          break;
        }
        case 'cross': this.text(e.x, e.y - 74, t('cross'), '#fff6e0', 25); this.shock(e.x, e.y, 210, [255, 246, 224], 5); this.kick(8); break;
        case 'pane': { const p = e.pane; this.spark(p.cx, p.cy, e.locked ? 12 : 6, p.color, 30, 150, 0.7); if (e.locked) this.shock(p.cx, p.cy, 52, [255, 212, 135], 2.5, 2); break; }
        case 'eaten': this.glassBreak(e.pane.cx, e.pane.cy, 7, 30); this.text(e.pane.cx, e.pane.cy, t('eaten'), '#ff9d9d', 15); break;
        case 'graze': this.shock(e.x, e.y, e.r + 34, [47, 229, 140], 2.5, 3); break;
        case 'break': this.text(e.x, e.y - 46, t('ringbreak'), '#ff8b98', 20); this.shock(e.x, e.y, 110, [255, 61, 85], 5); this.kick(8); break;
        case 'full': this.text(S.cur.x, S.cur.y - S.orbitR - 26, t('full'), gold, 17, 0.7); break;
        case 'points': this.text(e.x, e.y, '+' + e.n, '#e9dcc3', e.big ? 26 : 15, e.big ? 1.3 : 0.7); break;
        case 'mult': if (e.n % 2 === 0) this.text(0, -92, t('chain') + ' ×' + e.n, gold, 26 + e.n * 1.5); break;
        case 'hurt': this.red = 1; this.kick(20); this.shock(0, 0, 260, [255, 61, 85], 8, 1.6); this.glassBreak(0, 0, 16, 40); break;
        case 'immune': this.text(e.x, e.y, t('immune'), '#cfe8f5', 16); break;
        case 'clasp': this.text(e.x, e.y, t('claspfirst'), '#ff9fcb', 17); break;
        case 'claspdown': this.text(e.x, e.y - 40, t(e.left ? 'claspdown' : 'exposed'), '#ff9fcb', 24, 1.4); this.glassBreak(e.x, e.y, 20, 30); this.shock(e.x, e.y, 190, [255, 111, 177], 6); this.kick(11); break;
        case 'spark': this.spark(e.x, e.y, 2, e.color, 60, 260, 0.3); break;
        case 'bounce': this.spark(e.x, e.y, 2, 3, 60, 220, 0.25); break;
        case 'echo': this.shock(e.x, e.y, 80, AB.RGB[e.color], 3, 3); break;
        case 'summon': case 'surge': this.shock(e.x, e.y, 150, [255, 111, 177], 5, 1.8); break;
        case 'won': this.blaze = 1; this.kick(8); this.shock(0, 0, 520, [255, 212, 135], 12, 0.8); break;
        case 'floor': this.shock(0, 0, 520, [255, 212, 135], 12, 0.8); this.red = 0; break;
        case 'event': if (e.kind === 'pulse') this.shock(0, 0, 330, [255, 212, 135], 8, 1.3); break;
      }
    }
    step(dt) {
      this.shake = Math.max(0, this.shake - dt * (16 + this.shake * 5));
      this.red = Math.max(0, this.red - dt * 1.5);
      const live = (a, f) => { for (let i = a.length - 1; i >= 0; i--) if (f(a[i]) <= 0) { a[i] = a[a.length - 1]; a.pop(); } };
      live(this.sparks, (s) => { const k = Math.exp(-3 * dt); s.vx *= k; s.vy *= k; s.x += s.vx * dt; s.y += s.vy * dt; return (s.l -= dt); });
      live(this.shards, (s) => { const k = Math.exp(-1.9 * dt); s.vx *= k; s.vy *= k; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt; return (s.l -= dt); });
      live(this.shocks, (s) => { s.r += (s.R - s.r) * Math.min(1, dt * 7); return (s.l -= dt * s.d); });
      live(this.rays, (s) => (s.l -= dt * 2.4));
      this.texts = this.texts.filter((s) => { s.y -= 34 * s.l * dt; return (s.l -= dt * s.d) > 0; });
    }
  };
})();
