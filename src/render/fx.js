/* Fireworks, paper scraps, smoke, lights and camera kicks. Listens to simulation events; never changes the rules. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, R = Math.random, rnd = (a, b) => a + (b - a) * R();
  const PAPER = [[0.9, 0.2, 0.17], [0.78, 0.12, 0.15], [0.95, 0.32, 0.22], [1, 0.76, 0.26]];
  const SHOW = [[1, 0.32, 0.28], [1, 0.72, 0.28], [0.4, 1, 0.62], [0.45, 0.72, 1], [1, 0.45, 0.85], [0.72, 0.5, 1]];

  PN.Fx = class {
    constructor() { this.quality = 1; this.calm = false; this.clear(); }
    clear() {
      this.parts = []; this.lights = []; this.rings = []; this.bodies = []; this.litter = []; this.li = 0; this.scorch = []; this.words = []; this.shells = []; this.hearths = []; this.bolts = []; this.falls = []; this.nums = []; this.waves = []; this.arts = []; this.n = 0;
      this.shake = 0; this.zoom = 0; this.stop = 0; this.red = 0; this.heat = 0; this.countPop = 0; this.wrap = 0;
    }
    get cap() { return 700 + 3300 * this.quality; }
    part(o) { if (this.parts.length < this.cap) this.parts.push(o); }
    light(x, y, r, c, life, pow) { if (this.lights.length < 80) this.lights.push({ x, y, r, c, life, max: life, pow: pow || 1 }); }
    spark(x, y, z, a, s, up, c, life, size, g, drag) { this.part({ k: 0, x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.75, vz: up, g: g === undefined ? 260 : g, drag: drag || 2.6, life, max: life, size, c }); }
    paper(x, y, n, pow) {
      for (let i = 0; i < n; i++) { const a = R() * TAU, s = rnd(30, 150) * pow; this.part({ k: 1, x, y, z: 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8, vz: rnd(80, 230) * pow, g: 420, drag: 2.4, life: 3, max: 3, size: rnd(3, 6), c: PAPER[(R() * 4) | 0], rot: R() * 6, vr: rnd(-9, 9) }); }
    }
    flame(x, y, z, size, up, life) { this.part({ k: 4, x, y, z, vx: rnd(-22, 22), vy: rnd(-8, 8), vz: up, g: -60, drag: 1.4, life, max: life, size, c: null }); }
    fire(x, y, r, n) { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r; this.flame(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2, rnd(26, 52) + r * 0.12, rnd(40, 170), rnd(0.25, 0.6)); } }
    /* A ring that bends the picture as it runs outward */
    wave(x, y, r, life, s) { if (this.waves.length > 5) this.waves.shift(); this.waves.push({ x, y, r, life, max: life, s }); }
    /* Computed energy; see gl.js for the kinds */
    art(k, x, y, w, h, life, c1, c2, a, follow) { if (this.arts.length < 6 + 10 * this.quality) this.arts.push({ k, x, y, w, h, life, max: life, c1, c2, a: a || 1, seed: R(), follow }); }
    nova(x, y, r, life, c1, c2, a) { this.art(1, x, y, r, r * 0.88, life, c1 || [1, 0.75, 0.3], c2 || [1, 0.22, 0.05], a); }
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
          for (let i = 0; i < 2 + this.quality * 3; i++) this.spark(e.x, e.y, 5, R() * TAU, rnd(110, 420), rnd(20, 230), R() < 0.3 ? [1, 0.95, 0.75] : g, rnd(0.18, 0.45), 4.6);
          this.paper(e.x, e.y, 3, 0.9); this.flame(e.x, e.y, 4, 44, 90, 0.4); if (R() < 0.45) this.smoke(e.x, e.y, rnd(15, 26) + e.r * 0.2, rnd(0.6, 1.1));
          if (e.k % 2 === 0) this.light(e.x, e.y, 120 + e.r * 1.7, [1, 0.52, 0.26], 0.26, 0.7);
          if (e.k % 4 === 0) this.mark(e.x, e.y, 0.55); this.shake = Math.max(this.shake, 1.6 + e.k * 0.02);
          break;
        }
        case 'boom': {
          const big = e.r > 90, K = e.kind, c = K === 'ult' ? SHOW[(R() * 6) | 0] : K === 'rocket' ? [1, 0.55, 0.25] : [1, 0.6, 0.24], q = 0.35 + this.quality * 0.65;
          this.ring(e.x, e.y, e.r * 1.1, c, big ? 0.42 : 0.28, big ? 1.6 : 1);
          this.part({ k: 3, x: e.x, y: e.y, z: 8, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0.2, max: 0.2, size: e.r * 2.9, c });
          for (let i = 0; i < (K === 'rocket' ? 8 : 14 + e.r * 0.2) * q; i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(1, 4.6) * e.r, rnd(40, 330), R() < 0.35 ? [1, 0.93, 0.7] : c, rnd(0.25, 0.7), big ? 5.5 : 4.4);
          this.fire(e.x, e.y, e.r * 0.8, (K === 'rocket' ? 5 : 11) * q); this.light(e.x, e.y, e.r * 3 + 60, c, 0.42, big ? 1 : 0.65);
          if (K !== 'rocket') this.nova(e.x, e.y, e.r * 1.5, K === 'ult' ? 0.5 : 0.55, K === 'ult' ? [Math.min(1, c[0] + 0.3), Math.min(1, c[1] + 0.3), Math.min(1, c[2] + 0.3)] : null, K === 'ult' ? c : null, 0.9); else if (R() < 0.3) this.nova(e.x, e.y, e.r * 1.7, 0.35, null, null, 0.7);
          if (K === 'bomb') this.wave(e.x, e.y, e.r * 2, 0.4, 0.012);
          if (K === 'bomb' || K === 'tail') { this.paper(e.x, e.y, 16 * q, 1.5); this.smoke(e.x, e.y, 50, 1.1, 0.22); this.shake = Math.max(this.shake, 5); this.mark(e.x, e.y, e.r / 60); } else if (K === 'rocket') this.paper(e.x, e.y, 2, 1);
          if (K === 'tail') { this.shake = Math.max(this.shake, 11); this.shell(e.x, e.y, [1, 0.74, 0.34], 1.8, 'willow', 210); this.wave(e.x, e.y, e.r * 2.6, 0.6, 0.03); }
          if (K === 'ult') { this.shake = Math.max(this.shake, 7); this.burst(e.x, e.y, 46, c, rnd(0.8, 1.7), ['peony', 'ring', 'star', 'willow'][(R() * 4) | 0]); if (R() < 0.4) this.mark(e.x, e.y, 1.4); if (R() < 0.5) this.paper(e.x, e.y, 6, 1.4); }
          break;
        }
        case 'bolt': {
          const seg = []; const P = [e.from ? { x: e.from.x, y: e.from.y + 12 } : { x: e.pts[0].x + rnd(-70, 70), y: e.pts[0].y - 520 }, ...e.pts];
          for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = i === 1 && !e.from ? 11 : 4; let x = a.x, y = a.y - (i === 1 ? 0 : 12); for (let j = 1; j <= m; j++) { const u = j / m, w = j === m ? 0 : i === 1 && !e.from ? 26 : 11, nx = PN.lerp(a.x, b.x, u) + rnd(-w, w), ny = PN.lerp(a.y - (i === 1 ? 0 : 12), b.y - 12, u) + rnd(-w, w) * 0.6; seg.push([x, y, nx, ny]); x = nx; y = ny; } }
          this.bolts.push({ seg, at: e.pts, life: 0.24, max: 0.24 }); if (!e.from) { const q = e.pts[0]; this.art(4, q.x, q.y - 300, 90, 300, 0.26, [0.6, 0.85, 1], [0.35, 0.4, 1], 0.9); this.nova(q.x, q.y, 95, 0.35, [0.75, 0.95, 1], [0.25, 0.4, 1], 0.9); this.wave(q.x, q.y, 130, 0.3, 0.008); } this.light(e.pts[0].x, e.pts[0].y, 330, [0.55, 0.8, 1], 0.3, 1.1); if (!e.from) this.shake = Math.max(this.shake, 3.5); for (const q of e.pts) for (let i = 0; i < 2; i++) this.spark(q.x, q.y, 10, R() * TAU, rnd(80, 240), rnd(30, 200), [0.6, 0.88, 1], 0.3, 4); break;
        }
        case 'bee': this.light(e.x, e.y, 220, [1, 0.75, 0.35], 0.16, 0.8); for (let i = 0; i < 6; i++) this.flame(e.x + Math.cos(e.a) * 20, e.y - 6 + Math.sin(e.a) * 20, 6, 40, 30, 0.2); break;
        case 'fizz': if (R() < 0.5) this.spark(e.x, e.y, 8, R() * TAU, 90, 60, [1, 0.75, 0.4], 0.2, 3.4); break;
        case 'fountain': this.art(3, e.x, e.y, e.r * 1.2, e.r, 0.7, [1, 0.8, 0.4], [1, 0.35, 0.1], 0.9); this.ring(e.x, e.y, e.r * 1.2, [1, 0.6, 0.25], 0.4, 1.2); this.mark(e.x, e.y, e.r / 40); break;
        case 'gong': this.wave(e.x, e.y, e.r * 1.4, 0.5, 0.014 + e.k * 0.001); this.nova(e.x, e.y, e.r * 1.25, 0.5, [1, 0.9, 0.5], [1, 0.5, 0.1], 0.6); this.ring(e.x, e.y, e.r * 1.05, [1, 0.8, 0.4], 0.42, 1.5); this.ring(e.x, e.y, e.r * 0.75, [1, 0.5, 0.3], 0.5, 1); for (let i = 0; i < 26; i++) this.spark(e.x, e.y, 8, i / 26 * TAU, e.r * 3, 20, [1, 0.86, 0.5], 0.36, 4.6); this.light(e.x, e.y, e.r * 1.8, [1, 0.75, 0.4], 0.3, 0.6); this.shake = Math.max(this.shake, 2.5); break;
        case 'fall': this.falls.push({ x: e.x, y: e.y, t: 0, c: SHOW[(R() * 6) | 0] }); break;
        case 'ult': this.wave(e.x, e.y, 900, 0.9, 0.06); this.art(3, e.x, e.y, 330, 290, 3.7, [1, 0.9, 0.5], [1, 0.3, 0.15], 1, true); this.art(4, e.x, e.y - 420, 190, 430, 0.9, [1, 0.85, 0.5], [1, 0.4, 0.2], 1); this.nova(e.x, e.y, 460, 0.9); this.stop = 0.12; this.zoom = 0.1; this.shake = 16; for (let i = 0; i < 4; i++) this.ring(e.x, e.y, 200 + i * 130, [1, 0.8 - i * 0.1, 0.4], 0.5 + i * 0.14, 2); this.light(e.x, e.y, 700, [1, 0.8, 0.5], 0.8, 1.2); for (let i = 0; i < 70; i++) this.spark(e.x, e.y, 20, R() * TAU, rnd(200, 900), rnd(50, 500), [1, 0.85, 0.45], rnd(0.4, 1), 7); this.fire(e.x, e.y, 120, 30); break;
        case 'ultend': this.wave(e.x, e.y, 1000, 1, 0.075); this.nova(e.x, e.y, 560, 1); this.nova(e.x, e.y, 380, 0.7, [1, 1, 0.8], [1, 0.7, 0.2]); this.zoom = 0.07; this.shake = 20; this.burst(e.x, e.y, 60, [1, 0.8, 0.35], 3.4, 'peony'); this.burst(e.x, e.y, 60, [1, 0.35, 0.3], 2.6, 'ring'); this.ring(e.x, e.y, 420, [1, 0.8, 0.4], 0.7, 2.4); this.paper(e.x, e.y, 90, 3); break;
        case 'levelup': this.ring(e.x, e.y, 130, [1, 0.85, 0.4], 0.5, 1.8); for (let i = 0; i < 26; i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(30, 120), rnd(200, 520), [1, 0.88, 0.45], 0.8, 5, 300, 1.4); this.words.push({ s: 'lvup', x: e.x, y: e.y - 88, t: 0, dur: 1 }); break;
        case 'awaken': this.wave(e.x, e.y, 420, 0.7, 0.025); this.art(3, e.x, e.y, 150, 132, 1.5, [1, 0.95, 0.6], [1, 0.55, 0.15], 1, true); this.art(4, e.x, e.y - 300, 110, 310, 0.8, [1, 0.9, 0.5], [1, 0.55, 0.15], 0.9); this.words.push({ s: 'awake', x: e.x, y: e.y - 105, t: 0, dur: 1.7 }); for (let i = 0; i < 3; i++) this.shell(e.x + (i - 1) * 90, e.y, SHOW[i], 2, 'ring', 230); this.ring(e.x, e.y, 260, [1, 0.8, 0.4], 0.7, 2); break;
        /* her beast */
        case 'pounce': this.wave(e.x, e.y, e.r * 2, 0.4, 0.016 + e.k * 0.006); this.nova(e.x, e.y, e.r * 1.4, 0.45, [1, 0.85, 0.4], [1, 0.3, 0.1]); this.shake = Math.max(this.shake, 5 + e.k * 2); this.mark(e.x, e.y, 1); this.paper(e.x, e.y, 10 + e.k * 6, 1.4); for (let i = 0; i < 18; i++) this.spark(e.x, e.y, 6, i / 18 * TAU, rnd(200, 380), rnd(60, 240), [1, 0.8, 0.35], 0.4, 5); this.light(e.x, e.y, e.r * 3, [1, 0.7, 0.35], 0.35, 0.9); break;
        case 'feather': this.fire(e.x, e.y, 20 + e.k * 8, 5); this.light(e.x, e.y, 200, [1, 0.5, 0.2], 0.4, 0.8); for (let i = 0; i < 3; i++) this.spark(e.x, e.y, 26, R() * TAU, rnd(40, 170), rnd(20, 120), R() < 0.5 ? [1, 0.8, 0.3] : [1, 0.35, 0.15], 0.6, 6, 120); break;
        case 'quake': this.wave(e.x, e.y, e.r * 1.6, 0.6, 0.022 + e.k * 0.007); this.nova(e.x, e.y, e.r * 1.2, 0.6, [0.6, 1, 0.8], [0.1, 0.6, 0.5], 0.8); this.art(3, e.x, e.y, e.r * 0.8, e.r * 0.7, 0.8, [0.6, 1, 0.85], [0.2, 0.6, 1], 0.8); this.shake = Math.max(this.shake, 6 + e.k * 2); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; this.smoke(e.x + Math.cos(a) * e.r * 0.7, e.y + Math.sin(a) * e.r * 0.6, 34, 0.7, 0.25); } break;
        case 'horn': this.light(e.x, e.y - 30, 220, [0.6, 0.85, 1], 0.3, 0.9); for (let i = 0; i < 8; i++) this.spark(e.x, e.y, 50, R() * TAU, rnd(60, 200), rnd(40, 160), [0.7, 0.9, 1], 0.35, 4); break;
        case 'block': this.wave(e.x, e.y, 260, 0.5, 0.04); this.nova(e.x, e.y, 170, 0.6, [0.6, 1, 0.9], [0.1, 0.5, 0.9]); this.art(3, e.x, e.y, 120, 106, 0.9, [0.7, 1, 0.9], [0.2, 0.7, 1], 1, true); this.shake = Math.max(this.shake, 7); break;
        /* things in the yard */
        case 'relicready': this.ring(e.x, e.y, 90, [1, 0.85, 0.4], 0.6, 1.5); break;
        case 'relic': this.light(e.x, e.y, 420, [1, 0.8, 0.45], 0.7, 1.1); this.paper(e.x, e.y, 24, 2); this.art(3, e.x, e.y, 130, 115, 1.4, [1, 0.9, 0.5], [1, 0.45, 0.15], 1); if (e.kind === 'bowl') { this.wave(e.x, e.y, 420, 0.7, 0.04); this.nova(e.x, e.y, 260, 0.8, [1, 0.95, 0.6], [1, 0.65, 0.1]); this.art(4, e.x, e.y - 300, 130, 310, 1, [1, 0.9, 0.45], [1, 0.6, 0.1], 1); this.burst(e.x, e.y, 60, [1, 0.82, 0.3], 3, 'peony'); } else if (e.kind === 'lamp') this.art(4, e.x, e.y - 300, 120, 310, 0.9, [1, 0.8, 0.5], [1, 0.4, 0.2], 0.9); break;
        case 'beat': this.wave(e.x, e.y, e.r * 1.9, 0.75, 0.045); this.nova(e.x, e.y, e.r * 1.25, 0.65, [1, 0.8, 0.4], [1, 0.25, 0.12]); this.shake = Math.max(this.shake, 11); this.zoom = Math.max(this.zoom, 0.03); for (let i = 0; i < 26; i++) this.spark(e.x, e.y, 8, i / 26 * TAU, e.r * 3, 40, [1, 0.8, 0.4], 0.4, 5); break;
        case 'mastery': this.art(3, e.x, e.y, 120, 105, 1, [0.8, 0.95, 1], [0.4, 0.6, 1], 1, true); break;
        case 'dash': this.wave(e.x, e.y, 170, 0.35, 0.02); this.nova(e.x, e.y, 110, 0.35); this.light(e.x, e.y, 330, [1, 0.6, 0.25], 0.4, 1); this.shake = Math.max(this.shake, 4); for (let i = 0; i < 26; i++) { const a = Math.atan2(-e.ay, -e.ax) + rnd(-0.6, 0.6); this.spark(e.x, e.y, 14, a, rnd(150, 620), rnd(-20, 160), [1, 0.75, 0.35], rnd(0.2, 0.5), 5); } break;
        case 'streak': { const a = Math.atan2(e.ay, e.ax); for (let i = -1; i < 2; i++) this.part({ k: 5, x: e.x - e.ax * 30 - e.ay * i * 20, y: e.y - 16 - e.ay * 30 + e.ax * i * 20, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0.32, max: 0.32, size: i ? 13 : 30, rot: a, c: i ? [1, 0.85, 0.5] : [1, 0.42, 0.12] }); this.fire(e.x, e.y, 26, 7); this.light(e.x, e.y, 210, [1, 0.5, 0.2], 0.5, 0.8); break; }
        case 'dashend': this.wave(e.x, e.y, e.r * 2, 0.45, 0.026); this.nova(e.x, e.y, e.r * 1.4, 0.5); this.shake = Math.max(this.shake, 8); this.mark(e.x, e.y, 1.3); this.paper(e.x, e.y, 16, 1.5); for (let i = 0; i < 24; i++) this.spark(e.x, e.y, 8, i / 24 * TAU, rnd(250, 420), rnd(40, 200), [1, 0.7, 0.3], 0.4, 5); break;
        case 'vortex': this.wave(e.x, e.y, 300, 0.6, -0.03); this.art(3, e.x, e.y, e.r, e.r * 0.88, 0.8, [0.75, 0.6, 1], [0.3, 0.4, 1], 0.9); this.light(e.x, e.y, 420, [0.55, 0.45, 1], 0.7, 1); break;
        case 'collapse': this.stop = 0.05; this.zoom = Math.max(this.zoom, 0.07); this.shake = Math.max(this.shake, 17); this.wave(e.x, e.y, e.r * 3.2, 0.85, 0.07); this.nova(e.x, e.y, e.r * 1.7, 0.85, [0.85, 0.75, 1], [0.35, 0.25, 1]); this.nova(e.x, e.y, e.r * 1.05, 0.6, [1, 0.95, 0.7], [1, 0.4, 0.9], 0.6);
          this.art(4, e.x, e.y - 380, 170, 400, 0.6, [0.8, 0.7, 1], [0.4, 0.3, 1], 1); this.light(e.x, e.y, 720, [0.7, 0.55, 1], 0.9, 1.2); this.mark(e.x, e.y, 3); this.burst(e.x, e.y, 40, [0.7, 0.5, 1], 3, 'peony'); this.burst(e.x, e.y, 40, [0.45, 0.8, 1], 2.4, 'ring'); this.paper(e.x, e.y, 50, 2.6); break;
        case 'ring': this.ring(e.x, e.y, e.r, e.kind === 'spark' ? [1, 0.9, 0.55] : PN.HUES[e.hue || 0], 0.3, 1); if (e.kind === 'spark') for (let i = 0; i < 40; i++) this.spark(e.x, e.y, 10, i / 40 * TAU, e.r * 3, 30, [1, 0.92, 0.6], 0.35, 4); break;
        case 'hearth': {
          this.hearths.push({ poly: e.poly, t: 0 }); this.wave(e.x, e.y, e.r * 2.4 + 100, 0.7, 0.045); this.nova(e.x, e.y, e.r * 1.5 + 30, 0.7); this.ring(e.x, e.y, e.r * 1.7 + 30 + e.reach, [1, 0.8, 0.35], 0.5, 2);
          const n = Math.min(60, e.r * 0.35); for (let i = 0; i < n; i++) { const q = e.poly[(R() * e.poly.length) | 0], u = Math.sqrt(R()), x = e.x + (q.x - e.x) * u, y = e.y + (q.y - e.y) * u; this.spark(x, y, 5, R() * TAU, rnd(10, 70), rnd(200, 620), R() < 0.5 ? [1, 0.8, 0.36] : [1, 0.42, 0.3], rnd(0.5, 1), 5, 420, 1.4); }
          this.light(e.x, e.y, e.r * 3.4 + 150, [1, 0.6, 0.3], 0.8, 0.9); this.paper(e.x, e.y, 46, 1.8); this.mark(e.x, e.y, Math.min(4, e.r / 32));
          this.shake = Math.max(this.shake, 9 + Math.min(9, e.n)); this.zoom = Math.max(this.zoom, 0.05); 
          this.shell(e.x, e.y, SHOW[(R() * 6) | 0], Math.min(2.6, 0.9 + e.n * 0.09), 'ring', 230);
          break;
        }
        case 'kill': {
          // Hundreds can fall in one second: the first few of a frame get the full show
          const c = PN.HUES[e.hue], n = ++this.n, big = e.type !== 'little' && e.type !== 'quick';
          if (e.type !== 'boss' && (big || (n < 9 && this.bodies.length < 46))) this.bodies.push({ type: e.type, tier: e.tier, x: e.x, y: e.y, z: 0, vx: e.dx * rnd(50, 150), vy: e.dy * rnd(30, 90), vz: rnd(260, 400), t: 0, dur: rnd(0.2, 0.36), rot: 0, vr: rnd(-13, 13), c, big });
          else if (n < 60) { this.part({ k: 3, x: e.x, y: e.y, z: 10, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0.16, max: 0.16, size: 74, c }); this.flame(e.x, e.y, 8, 40, 120, 0.35); for (let i = 0; i < 3; i++) this.spark(e.x, e.y, 10, R() * TAU, rnd(80, 260), rnd(60, 260), c, rnd(0.2, 0.45), 4.6); }
          if (n < 25) this.paper(e.x, e.y, 2, 1); if (e.type === 'giant') { this.shake = 12; for (let i = 0; i < 5; i++) this.shell(e.x + rnd(-60, 60), e.y, SHOW[i], 2, 'peony', rnd(120, 260)); }
          break;
        }
        case 'ignite': this.light(e.x, e.y, 210, [1, 0.8, 0.5], 0.4, 1); this.ring(e.x, e.y, 74, [1, 0.8, 0.45], 0.22, 0.8); for (let i = 0; i < 18; i++) this.spark(e.x, e.y, 12, R() * TAU, rnd(60, 260), rnd(60, 220), [1, 0.9, 0.6], rnd(0.2, 0.5), 4); break;
        case 'loop': this.ring(e.x, e.y, 60, [1, 0.85, 0.4], 0.35, 1.2); for (let i = 0; i < 16; i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(60, 190), rnd(30, 160), [1, 0.85, 0.4], 0.45, 4); break;
        case 'fizzle': if (this.words.some((w) => w.s === 'wetword' && w.t < 0.8)) break; for (let i = 0; i < 6; i++) this.smoke(e.x + rnd(-10, 10), e.y, rnd(20, 34), 1.2, 0.4); this.words.push({ s: 'wetword', x: e.x, y: e.y - 30, t: 0, dur: 1.1, size: 1 }); break;
        case 'splash': this.ring(e.x, e.y, 56, [0.4, 0.95, 1], 0.4, 1); for (let i = 0; i < 16; i++) this.spark(e.x, e.y, 4, R() * TAU, rnd(40, 170), rnd(80, 220), [0.4, 0.9, 1], 0.4, 3.6); break;
        case 'bite': if (this.nums.length < 26) this.nums.push({ f: 'b', v: String(e.v), x: e.x + rnd(-8, 8), y: e.y - 8, t: 0, dur: 0.5 }); for (let i = 0; i < 2; i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(60, 190), rnd(60, 220), [1, 0.35, 0.25], 0.3, 4); break;
        case 'hurt':
          this.red = 1; this.shake = Math.max(this.shake, 7); this.ring(e.x, e.y, 95, [1, 0.3, 0.3], 0.4, 1.6); this.nums.push({ f: 'h', v: '-' + Math.max(1, Math.round(e.n)), x: e.x, y: e.y - 74, t: 0, dur: 0.95 });
          for (let i = 0; i < 18; i++) this.spark(e.x, e.y, 22, R() * TAU, rnd(60, 260), rnd(80, 320), [1, 0.18, 0.2], rnd(0.3, 0.6), 5.5); break;
        case 'heal': this.ring(e.x, e.y, 90, [1, 0.5, 0.5], 0.6, 2); for (let i = 0; i < 24; i++) this.spark(e.x, e.y, 20, R() * TAU, rnd(30, 120), rnd(100, 300), [1, 0.6, 0.5], 0.8, 5, 60); break;
        case 'bump': this.shake = Math.max(this.shake, 6); break;
        case 'bosshit': if (R() < 0.5) for (let i = 0; i < 4; i++) this.spark(e.x, e.y, 45, R() * TAU, rnd(80, 240), rnd(20, 200), [1, 0.85, 0.4], 0.35, 4); break;
        case 'rocket': this.light(e.x, e.y, 100, [1, 0.7, 0.4], 0.2, 0.6); for (let i = 0; i < 5; i++) this.spark(e.x, e.y, 8, R() * TAU, 90, 100, [1, 0.8, 0.5], 0.3, 3); break;
        case 'wall': case 'land': this.wave(e.x, e.y, 300, 0.5, 0.03); this.shake = Math.max(this.shake, 15); this.ring(e.x, e.y, 130, [1, 0.75, 0.4], 0.45, 1.8); for (let i = 0; i < 12; i++) this.smoke(e.x + rnd(-70, 70), e.y + rnd(-40, 40), rnd(34, 60), 0.9, 0.35); break;
        case 'roar': case 'boss': this.shake = Math.max(this.shake, 9); if (S.boss) for (let i = 0; i < 3; i++) this.ring(S.boss.x, S.boss.y - 40, 150 + i * 90, [1, 0.5, 0.35], 0.6 + i * 0.12, 1.2); break;
        case 'bossdown': this.stop = 0.35; this.zoom = 0.12; this.shake = 20; this.wave(e.x, e.y, 1000, 1.1, 0.075); this.nova(e.x, e.y, 480, 1); e.segs.forEach((s, i) => this.shell(s.x, s.y, SHOW[i % 6], 2, ['peony', 'ring', 'star'][i % 3], 170 + i * 26)); this.burst(e.x, e.y, 40, [1, 0.8, 0.35], 3, 'peony'); break;
        case 'spawn': if (e.type === 'giant') for (let i = 0; i < 8; i++) this.smoke(e.x + rnd(-8, 8), e.y, 22, 0.5, 0.3); break;
      }
      this.shake *= calm < 1 ? 0.7 : 1;
    }
    mark(x, y, s) { this.scorch.push({ x, y, s, rot: R() * 6, t: 0 }); if (this.scorch.length > 90) this.scorch.shift(); }

    /* Fire that keeps burning while a spell lasts */
    burn(S, dt) {
      const q = 0.35 + 0.65 * this.quality; this.n = 0; this.acc = (this.acc || 0) + dt * 60; let k = 0; while (this.acc >= 1) { this.acc--; k++; } if (!k) return;
      for (const q of this.arts) if (q.follow) { q.x = S.p.x; q.y = S.p.y; }
      const w = S.whirl; if (w) for (let i = 0; i < 9 * q; i++) { const a = R() * TAU, d = w.r * rnd(0.5, 1.05); this.part({ k: 0, x: w.x + Math.cos(a) * d, y: w.y + Math.sin(a) * d * 0.9, z: 6, vx: -Math.cos(a) * 330 - Math.sin(a) * 260, vy: (-Math.sin(a) * 330 + Math.cos(a) * 260) * 0.9, vz: 0, g: 0, drag: 0.4, life: d / 480, max: d / 480, size: rnd(3.5, 6), c: R() < 0.5 ? [0.72, 0.55, 1] : [0.45, 0.8, 1] }); }
      for (const f of S.fires) { this.fire(f.x, f.y, f.r * 0.85, R() < q ? 2 : 1); if (!f.low) for (let i = 0; i < 2 * q; i++) this.spark(f.x + rnd(-8, 8), f.y, 4, R() * TAU, rnd(20, 130), rnd(260, 560), R() < 0.4 ? [1, 0.95, 0.75] : [1, 0.7, 0.3], rnd(0.5, 0.95), 4.4, 520, 1); }
      for (const d of S.dragons) { this.fire(d.x, d.y, d.r * 0.7, 3 * q); const m = d.tail[(R() * d.tail.length) | 0]; if (m) this.fire(m.x, m.y, d.r * 0.6, 2 * q); for (let i = 0; i < 2; i++) this.spark(d.x, d.y, 14, R() * TAU, rnd(60, 260), rnd(40, 260), [1, 0.8, 0.4], rnd(0.3, 0.7), 4.6); }
      if (S.state !== 'lost') for (const o of S.wheel) {
        if (o.kind === 0) { this.flame(o.x + rnd(-6, 6), o.y + rnd(-5, 5), 6, rnd(30, 48), rnd(40, 130), rnd(0.25, 0.5)); if (R() < q) this.spark(o.x, o.y, 8, R() * TAU, rnd(20, 90), rnd(60, 200), [1, 0.6, 0.2], 0.4, 4); } else if (o.kind === 1) {
          // Lightning runs along the ring to the next one
          if (R() < 0.3) { const seg = [], c = S.p, w = Math.PI * 2 / S.wheel.length; let x = o.x, y = o.y - 8; for (let j = 1; j <= 7; j++) { const a = o.a + w * j / 7, z = o.R + (j < 7 ? rnd(-13, 13) : 0), nx = c.x + Math.cos(a) * z, ny = c.y + Math.sin(a) * z - 8; seg.push([x, y, nx, ny]); x = nx; y = ny; } this.bolts.push({ seg, at: [], life: 0.1, max: 0.1 }); }
          if (R() < 0.6 * q) this.spark(o.x, o.y, 8, R() * TAU, rnd(50, 200), rnd(0, 90), [0.6, 0.9, 1], 0.2, 3.6);
        } else if (R() < 0.8 * q) this.spark(o.x, o.y, 8, R() * TAU, rnd(8, 50), rnd(30, 120), [1, 0.92, 0.6], rnd(0.4, 0.8), 5, 60, 1);
      }
      if (S.spells.sparkler && S.orbs) for (const o of S.orbs) if (R() < 0.7 * q) this.spark(o.x, o.y, 8, R() * TAU, rnd(30, 170), rnd(0, 130), [1, 0.9, 0.6], rnd(0.15, 0.4), 3.6);
      for (const s of S.shots) if (s.t > 0 && s.kind === 'rocket' && R() < 0.55 * q) this.flame(s.x, s.y, 12, 22, 10, 0.25);
    }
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
      keep(this.lights); keep(this.waves); keep(this.arts); keep(this.bolts); for (const f of this.falls) f.t += dt; this.falls = this.falls.filter((f) => f.t < 0.24); for (const q of this.nums) q.t += dt; this.nums = this.nums.filter((q) => q.t < q.dur); keep(this.rings);
      for (const b of this.bodies) {
        b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 420 * dt; b.rot += b.vr * dt;
        this.spark(b.x, b.y, b.z, R() * TAU, 20, -40, [1, 0.85, 0.5], 0.3, 3.4);
        if (b.t > b.dur) { b.out = true; this.burst(b.x, b.y, b.z, b.c, b.boss ? 3 : b.type === 'giant' ? 2.6 : b.big ? 1.25 : 0.42, b.boss ? 'peony' : b.big ? 'star' : ['peony', 'ring'][(R() * 2) | 0]); }
      }
      this.bodies = this.bodies.filter((b) => !b.out);
      for (const s of this.shells) { s.t += dt; s.z = s.h * (1 - Math.pow(1 - s.t / s.dur, 2)); this.spark(s.x, s.y, s.z, R() * TAU, 14, -60, [1, 0.82, 0.5], 0.35, 4); if (s.t >= s.dur) { s.out = true; this.burst(s.x, s.y, s.h, s.c, s.size, s.shape); if (this.onShell) this.onShell(s); } }
      this.shells = this.shells.filter((s) => !s.out);
      for (const s of this.scorch) s.t += dt; for (const h of this.hearths) h.t += dt; this.hearths = this.hearths.filter((h) => h.t < 0.5);
      for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < w.dur); if (this.words.length > 4) this.words.shift();
    }
  };
})();
