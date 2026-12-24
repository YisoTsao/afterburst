/* Fireworks, paper scraps, smoke, lights and camera kicks. Listens to simulation events; never changes the rules. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, R = Math.random, rnd = (a, b) => a + (b - a) * R();
  const PAPER = [[0.9, 0.2, 0.17], [0.78, 0.12, 0.15], [0.95, 0.32, 0.22], [1, 0.76, 0.26]];
  const SHOW = [[1, 0.32, 0.28], [1, 0.72, 0.28], [0.4, 1, 0.62], [0.45, 0.72, 1], [1, 0.45, 0.85], [0.72, 0.5, 1]];

  PN.Fx = class {
    constructor() { this.quality = 1; this.calm = false; this.clear(); }
    clear() {
      this.parts = []; this.lights = []; this.rings = []; this.bodies = []; this.litter = []; this.li = 0; this.scorch = []; this.words = []; this.shells = []; this.hearths = [];
      this.shake = 0; this.zoom = 0; this.stop = 0; this.red = 0; this.heat = 0; this.countPop = 0; this.wrap = 0;
    }
    get cap() { return 500 + 2300 * this.quality; }
    part(o) { if (this.parts.length < this.cap) this.parts.push(o); }
    light(x, y, r, c, life, pow) { if (this.lights.length < 70) this.lights.push({ x, y, r, c, life, max: life, pow: pow || 1 }); }
    spark(x, y, z, a, s, up, c, life, size, g, drag) { this.part({ k: 0, x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.75, vz: up, g: g === undefined ? 260 : g, drag: drag || 2.6, life, max: life, size, c }); }
    paper(x, y, n, pow) {
      for (let i = 0; i < n; i++) { const a = R() * TAU, s = rnd(30, 150) * pow; this.part({ k: 1, x, y, z: 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8, vz: rnd(80, 230) * pow, g: 420, drag: 2.4, life: 3, max: 3, size: rnd(3, 6), c: PAPER[(R() * 4) | 0], rot: R() * 6, vr: rnd(-9, 9) }); }
    }
    smoke(x, y, s, life, a) { this.part({ k: 2, x, y, z: 8, vx: rnd(-14, 14), vy: rnd(-10, 6), vz: rnd(12, 34), g: 0, drag: 1, life, max: life, size: s, a: a || 0.2, rot: R() * 6, c: [1, 0.93, 0.9] }); }
    ring(x, y, r, c, life, w) { this.rings.push({ x, y, r, c, life, max: life, w: w || 1 }); }

    /* A shell opening in the air. Shapes: peony, ring, willow, star */
    burst(x, y, z, c, size, shape) {
      const q = 0.45 + 0.55 * this.quality, n = Math.round((shape === 'willow' ? 34 : 30 + size * 26) * q), sp = 210 + size * 165, c2 = shape === 'willow' ? [1, 0.74, 0.36] : c;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + R() * 0.14; let s = sp * (shape === 'ring' ? 1 : shape === 'star' ? 0.55 + 0.45 * Math.abs(Math.cos(a * 2.5)) : Math.sqrt(rnd(0.12, 1)));
        const life = rnd(0.55, 0.95) * (shape === 'willow' ? 1.6 : 1) * (0.8 + size * 0.25);
        // Bursts open toward the viewer, so they spread evenly on screen
        this.part({ k: 0, x, y, z, vx: Math.cos(a) * s, vy: 0, vz: Math.sin(a) * s, g: shape === 'willow' ? 130 : 90, drag: 2.7, life, max: life, size: 4.6 + size * 1.7, c: c2, tw: R() < 0.4 });
      }
      if (size > 0.9) for (let i = 0; i < 14 * q; i++) { const a = R() * TAU, s = sp * 0.4 * R(); this.part({ k: 0, x, y, z, vx: Math.cos(a) * s, vy: 0, vz: Math.sin(a) * s, g: 90, drag: 2.4, life: 0.7, max: 0.7, size: 3.2, c: [1, 0.96, 0.82], tw: true }); }
      this.part({ k: 3, x, y, z, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0.2, max: 0.2, size: 80 + size * 95, c });
      this.light(x, y, 190 + size * 170, c, 0.55, 0.75 + size * 0.2);
    }
    shell(x, y, c, size, shape, h) { this.shells.push({ x, y, z: 0, t: 0, dur: 0.55, h: h || 260, c, size, shape }); }
    show(x, y, w, h, big) { const c = SHOW[(R() * 6) | 0]; this.shell(x + rnd(-w, w), y + rnd(-h * 0.2, h), c, rnd(1.1, 2.4) + (big || 0), ['peony', 'ring', 'willow', 'star', 'peony'][(R() * 5) | 0], rnd(180, 330)); }

    handle(e, S) {
      const calm = this.calm ? 0.45 : 1;
      switch (e.t) {
        case 'crack': {
          const g = [1, 0.66, 0.3]; this.heat += 0.6;
          this.part({ k: 3, x: e.x, y: e.y, z: 4, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0.13, max: 0.13, size: e.r * 2.5, c: g });
          for (let i = 0; i < 4 + this.quality * 4; i++) this.spark(e.x, e.y, 5, R() * TAU, rnd(110, 420), rnd(20, 230), R() < 0.3 ? [1, 0.95, 0.75] : g, rnd(0.18, 0.45), 4.6);
          this.paper(e.x, e.y, e.echo ? 1 : 4, 0.9); if (R() < 0.45) this.smoke(e.x, e.y, rnd(15, 26) + e.r * 0.2, rnd(0.6, 1.1));
          if (e.k % 2 === 0) this.light(e.x, e.y, 120 + e.r * 1.7, [1, 0.52, 0.26], 0.26, 0.7);
          if (e.k % 4 === 0) this.mark(e.x, e.y, 0.55); this.shake = Math.max(this.shake, 1.6 + e.k * 0.02);
          break;
        }
        case 'boom': {
          if (e.kind === 'drum') { this.ring(e.x, e.y, e.r, [1, 0.85, 0.5], 0.6, 2); this.ring(e.x, e.y, e.r * 0.7, [1, 0.45, 0.35], 0.75, 1.5); this.shake = Math.max(this.shake, 9); this.light(e.x, e.y, 420, [1, 0.7, 0.4], 0.6, 0.9); break; }
          const big = e.r > 90, c = e.kind === 'rocket' ? SHOW[(R() * 6) | 0] : [1, 0.6, 0.24];
          this.ring(e.x, e.y, e.r, c, big ? 0.42 : 0.26, big ? 1.6 : 0.8);
          this.part({ k: 3, x: e.x, y: e.y, z: 8, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0.2, max: 0.2, size: e.r * 2.9, c });
          for (let i = 0; i < e.r * 0.42 * (0.4 + this.quality * 0.6); i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(0.6, 4.2) * e.r, rnd(40, 330), R() < 0.35 ? [1, 0.93, 0.7] : c, rnd(0.3, 0.8), big ? 5 : 3.4);
          this.light(e.x, e.y, e.r * 3.2, c, 0.5, big ? 1.1 : 0.6);
          if (big) { this.paper(e.x, e.y, 50, 1.9); for (let i = 0; i < 9; i++) this.smoke(e.x + rnd(-40, 40), e.y + rnd(-30, 30), rnd(40, 70), rnd(1, 1.7), 0.26); this.mark(e.x, e.y, 2.2); this.shake = Math.max(this.shake, 11); this.stop = Math.max(this.stop, 0.045); if (e.kind === 'tail') this.shell(e.x, e.y, [1, 0.74, 0.34], Math.min(2.4, 0.8 + e.n / 60), 'willow', 210); } else this.paper(e.x, e.y, 5, 1);
          break;
        }
        case 'ring': this.ring(e.x, e.y, e.r, e.kind === 'spark' ? [1, 0.9, 0.55] : PN.HUES[e.hue || 0], 0.3, 1); if (e.kind === 'spark') for (let i = 0; i < 40; i++) this.spark(e.x, e.y, 10, i / 40 * TAU, e.r * 3, 30, [1, 0.92, 0.6], 0.35, 4); break;
        case 'hearth': {
          this.hearths.push({ poly: e.poly, t: 0 }); this.ring(e.x, e.y, e.r * 1.7 + 30 + e.reach, [1, 0.8, 0.35], 0.5, 2);
          const n = Math.min(60, e.r * 0.35); for (let i = 0; i < n; i++) { const q = e.poly[(R() * e.poly.length) | 0], u = Math.sqrt(R()), x = e.x + (q.x - e.x) * u, y = e.y + (q.y - e.y) * u; this.spark(x, y, 5, R() * TAU, rnd(10, 70), rnd(200, 620), R() < 0.5 ? [1, 0.8, 0.36] : [1, 0.42, 0.3], rnd(0.5, 1), 5, 420, 1.4); }
          this.light(e.x, e.y, e.r * 3.4 + 150, [1, 0.6, 0.3], 0.8, 0.9); this.paper(e.x, e.y, 46, 1.8); this.mark(e.x, e.y, Math.min(4, e.r / 32));
          this.shake = Math.max(this.shake, 9 + Math.min(9, e.n)); this.zoom = Math.max(this.zoom, 0.05); this.stop = Math.max(this.stop, e.n > 5 ? 0.11 : 0.05);
          this.shell(e.x, e.y, SHOW[(R() * 6) | 0], Math.min(2.6, 0.9 + e.n * 0.09), 'ring', 230);
          break;
        }
        case 'kill': {
          const c = PN.HUES[e.hue], boss = e.type === 'boss';
          this.bodies.push({ type: e.type, x: e.x, y: e.y, z: 0, vx: e.dx * rnd(50, 130), vy: e.dy * rnd(30, 80), vz: rnd(330, 430), t: 0, dur: rnd(0.3, 0.46), rot: 0, vr: rnd(-13, 13), c, big: e.type !== 'little', boss });
          this.paper(e.x, e.y, 3, 1);
          break;
        }
        case 'ignite': this.light(e.x, e.y, 210, [1, 0.8, 0.5], 0.4, 1); this.ring(e.x, e.y, 74, [1, 0.8, 0.45], 0.22, 0.8); for (let i = 0; i < 18; i++) this.spark(e.x, e.y, 12, R() * TAU, rnd(60, 260), rnd(60, 220), [1, 0.9, 0.6], rnd(0.2, 0.5), 4); break;
        case 'loop': this.ring(e.x, e.y, 60, [1, 0.85, 0.4], 0.35, 1.2); for (let i = 0; i < 16; i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(60, 190), rnd(30, 160), [1, 0.85, 0.4], 0.45, 4); break;
        case 'fizzle': if (this.words.some((w) => w.s === 'wetword' && w.t < 0.8)) break; for (let i = 0; i < 6; i++) this.smoke(e.x + rnd(-10, 10), e.y, rnd(20, 34), 1.2, 0.4); this.words.push({ s: 'wetword', x: e.x, y: e.y - 30, t: 0, dur: 1.1, size: 1 }); break;
        case 'splash': this.ring(e.x, e.y, 56, [0.4, 0.95, 1], 0.4, 1); for (let i = 0; i < 16; i++) this.spark(e.x, e.y, 4, R() * TAU, rnd(40, 170), rnd(80, 220), [0.4, 0.9, 1], 0.4, 3.6); break;
        case 'hurt': this.red = 1; this.shake = Math.max(this.shake, 13); this.stop = Math.max(this.stop, 0.12); this.ring(e.x, e.y, 170, [1, 0.35, 0.35], 0.4, 1.4); break;
        case 'heal': this.ring(e.x, e.y, 90, [1, 0.5, 0.5], 0.6, 2); for (let i = 0; i < 24; i++) this.spark(e.x, e.y, 20, R() * TAU, rnd(30, 120), rnd(100, 300), [1, 0.6, 0.5], 0.8, 5, 60); break;
        case 'bump': this.shake = Math.max(this.shake, 6); break;
        case 'bosshit': if (R() < 0.5) for (let i = 0; i < 4; i++) this.spark(e.x, e.y, 45, R() * TAU, rnd(80, 240), rnd(20, 200), [1, 0.85, 0.4], 0.35, 4); break;
        case 'rocket': this.light(e.x, e.y, 100, [1, 0.7, 0.4], 0.2, 0.6); for (let i = 0; i < 5; i++) this.spark(e.x, e.y, 8, R() * TAU, 90, 100, [1, 0.8, 0.5], 0.3, 3); break;
        case 'wall': case 'land': this.shake = Math.max(this.shake, 15); this.ring(e.x, e.y, 130, [1, 0.75, 0.4], 0.45, 1.8); for (let i = 0; i < 12; i++) this.smoke(e.x + rnd(-70, 70), e.y + rnd(-40, 40), rnd(34, 60), 0.9, 0.35); break;
        case 'roar': case 'boss': this.shake = Math.max(this.shake, 9); if (S.boss) for (let i = 0; i < 3; i++) this.ring(S.boss.x, S.boss.y - 40, 150 + i * 90, [1, 0.5, 0.35], 0.6 + i * 0.12, 1.2); break;
        case 'bossdown': this.stop = 0.35; this.zoom = 0.12; this.shake = 20; e.segs.forEach((s, i) => this.shell(s.x, s.y, SHOW[i % 6], 2, ['peony', 'ring', 'star'][i % 3], 170 + i * 26)); this.burst(e.x, e.y, 40, [1, 0.8, 0.35], 3, 'peony'); break;
        case 'spawn': if (e.type !== 'boss') for (let i = 0; i < 2; i++) this.smoke(e.x + rnd(-8, 8), e.y, 22, 0.5, 0.3); break;
        case 'settle': this.words.push({ s: 'praise' + e.tier, n: e.n, x: e.x, y: e.y - 60, t: 0, dur: 1.5 + e.tier * 0.12, size: 1, tier: e.tier }); if (e.tier > 2) { for (let i = 0; i < e.tier * 2; i++) this.show(S.p.x, S.p.y, S.view.w * 0.8, S.view.h * 0.6); } break;
      }
      this.shake *= calm < 1 ? 0.7 : 1;
    }
    mark(x, y, s) { this.scorch.push({ x, y, s, rot: R() * 6, t: 0 }); if (this.scorch.length > 90) this.scorch.shift(); }

    step(dt) {
      this.heat *= Math.exp(-dt * 3); this.shake *= Math.exp(-dt * 7); this.zoom *= Math.exp(-dt * 4); this.red = Math.max(0, this.red - dt * 1.6);
      let n = 0; const P = this.parts;
      for (let i = 0; i < P.length; i++) {
        const p = P[i]; p.life -= dt; if (p.life <= 0) continue;
        const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vz = p.vz * d - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.vr) p.rot += p.vr * dt;
        if (p.k === 1 && p.z <= 0) { this.litter[this.li] = p; this.li = (this.li + 1) % (400 + Math.round(1000 * this.quality)); continue; }
        P[n++] = p;
      }
      P.length = n;
      const keep = (a) => { let m = 0; for (const q of a) { q.life -= dt; if (q.life > 0) a[m++] = q; } a.length = m; };
      keep(this.lights); keep(this.rings);
      for (const b of this.bodies) {
        b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 420 * dt; b.rot += b.vr * dt;
        this.spark(b.x, b.y, b.z, R() * TAU, 20, -40, [1, 0.85, 0.5], 0.3, 3.4);
        if (b.t > b.dur) { b.out = true; this.burst(b.x, b.y, b.z, b.c, b.boss ? 3 : b.big ? 1.25 : 0.55, b.boss ? 'peony' : b.big ? 'star' : ['peony', 'ring'][(R() * 2) | 0]); }
      }
      this.bodies = this.bodies.filter((b) => !b.out);
      for (const s of this.shells) { s.t += dt; s.z = s.h * (1 - Math.pow(1 - s.t / s.dur, 2)); this.spark(s.x, s.y, s.z, R() * TAU, 14, -60, [1, 0.82, 0.5], 0.35, 4); if (s.t >= s.dur) { s.out = true; this.burst(s.x, s.y, s.h, s.c, s.size, s.shape); if (this.onShell) this.onShell(s); } }
      this.shells = this.shells.filter((s) => !s.out);
      for (const s of this.scorch) s.t += dt; for (const h of this.hearths) h.t += dt; this.hearths = this.hearths.filter((h) => h.t < 0.5);
      for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < w.dur); if (this.words.length > 4) this.words.shift();
    }
  };
})();
