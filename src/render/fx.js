/* Explosions, sparks, paper, smoke, damage figures, lights and camera kicks. Listens to simulation events and
   never changes the rules. Everything here comes from pools: a fight that has warmed up creates no new objects.
   What a blast looks like is in blasts.js; drawing is in renderer.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, TAU = Math.PI * 2, R = Math.random, rnd = (a, b) => a + (b - a) * R(), pick = (a) => a[(R() * a.length) | 0], { clamp } = PN;
  const PAPER = [[0.86, 0.16, 0.15], [0.7, 0.1, 0.14], [0.93, 0.3, 0.2], [1, 0.76, 0.26]];
  const SHOW = [[1, 0.32, 0.28], [1, 0.72, 0.28], [0.4, 1, 0.62], [0.45, 0.72, 1], [1, 0.45, 0.85], [0.72, 0.5, 1]];
  const GOLD = [1, 0.78, 0.34], WHITEGOLD = [1, 0.92, 0.66], ICE = [0.6, 0.88, 1], EMBER = [1, 0.5, 0.16];
  /* One tint for every hue a beast can have, for its puff of smoke */
  const PUFFS = PN.HUES.map((c) => { const m = (k, w) => c.map((v) => clamp(v * k + w, 0, 1)); return { ink: m(0.3, 0.02), deep: m(0.6, 0), mid: m(0.9, 0.05), hot: m(0.7, 0.3), cream: [1, 0.97, 0.86], smoke: [m(0.5, 0.36), m(0.42, 0.12)] }; });

  class Pool {
    constructor(max, make) { this.a = []; this.n = 0; this.max = max; this.make = make; }
    take() { if (this.n >= this.max) return null; const a = this.a; return a[this.n] || (a[this.n] = this.make()), a[this.n++]; }
    /* Lets go of what has run out. The rest keeps its order, so overlapping things never swap places. */
    sweep(dt) { const a = this.a; let m = 0; for (let i = 0; i < this.n; i++) { const o = a[i]; o.life -= dt; if (o.life > 0) { if (m !== i) { a[i] = a[m]; a[m] = o; } m++; } } this.n = m; }
    each(fn) { for (let i = 0; i < this.n; i++) fn(this.a[i]); }
  }
  PN.Pool = Pool;
  /* The three effect grades. parts: particles in the air. blasts: explosions at once. nums: damage figures. litter: paper on the ground that can still blow about */
  PN.GRADES = {
    low:  { parts: 420, blasts: 26, nums: 6, litter: 140, lights: 14, glow: 0.5, dpr: 1, scar: 512, bloom: 0, heat: 0, tears: 3 },
    mid:  { parts: 1300, blasts: 60, nums: 10, litter: 420, lights: 30, glow: 0.6, dpr: 1.5, scar: 1024, bloom: 0.8, heat: 1, tears: 7 },
    high: { parts: 2800, blasts: 110, nums: 13, litter: 900, lights: 60, glow: 1, dpr: 2, scar: 1024, bloom: 1, heat: 1, tears: 12 }
  };

  PN.Fx = class {
    constructor() {
      const bare = () => ({ life: 0 });
      this.P = new Pool(2800, () => ({ k: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 0, max: 1, size: 0, c: null, rot: 0, vr: 0, tw: false, em: 0, air: 0, v: 0, s: null, face: 1 }));
      this.sink = this.P.make();   // where a particle goes when the budget is spent
      this.B = new Pool(110, () => ({ q: null, c: null, x: 0, y: 0, r: 0, t: 0, life: 0, seed: 0, lv: 1, lod: 0, a: 0, fired: false, cut: '' }));
      this.L = new Pool(60, () => ({ x: 0, y: 0, r: 0, c: null, life: 0, max: 1, pow: 0 }));
      this.arts = new Pool(16, bare); this.waves = new Pool(6, bare); this.nums = new Pool(22, bare); this.shells = new Pool(40, bare); this.falls = new Pool(48, bare); this.words = new Pool(3, bare); this.ghosts = new Pool(14, bare); this.bodies = new Pool(26, bare); this.hearths = new Pool(4, bare); this.embers = new Pool(24, bare);
      this.bolts = new Pool(40, () => ({ p: new Float32Array(260), n: 0, at: new Float32Array(48), m: 0, life: 0, max: 1, big: false }));
      this.litter = Array.from({ length: 900 }, () => ({ on: false, x: 0, y: 0, rot: 0, size: 4, v: 0, c: PAPER[0], vx: 0, vy: 0 })); this.li = 0; this.stamps = [];
      this.load = new Float32Array(400); this.field = { x: 800, y: 800, lx: 760, ly: 760 }; this.path = new Float32Array(36); this.view = { x: 0, y: 0, w: 900, h: 700 }; this.calm = false; this.level('high'); this.clear();
    }
    /* grade: low, mid or high. spare: 0..1, how much of it the machine can take right now */
    level(grade, spare) {
      const G = this.G = PN.GRADES[grade] || PN.GRADES.high, k = spare === undefined ? 1 : spare; this.grade = grade; this.quality = { low: 0.2, mid: 0.6, high: 1 }[grade] * (0.5 + 0.5 * k);
      this.P.max = Math.round(G.parts * (0.35 + 0.65 * k)); this.B.max = Math.round(G.blasts * (0.5 + 0.5 * k)); this.L.max = G.lights; this.nums.max = G.nums; this.arts.max = Math.round(4 + 12 * this.quality);
    }
    clear() {
      for (const k of ['P', 'B', 'L', 'arts', 'waves', 'nums', 'shells', 'falls', 'words', 'ghosts', 'bodies', 'hearths', 'embers', 'bolts']) this[k].n = 0;
      for (const q of this.litter) q.on = false; this.stamps.length = 0; this.load.fill(0); this.fresh = true; this.pathN = 0;
      this.trauma = 0; this.kx = this.ky = this.kvx = this.kvy = 0; this.zoom = this.zv = 0; this.stop = 0; this.stopGap = 0; this.red = 0; this.died = 0; this.lvAt = -9; this.clock = 0; this.windX = 14; this.squash = 0;
    }

    /* ---- camera ----
       Shake is trauma squared, so small knocks stay small. Each source has a ceiling: a thousand
       ordinary hits can never add up to what a boss landing does. */
    jolt(add, most) { if (this.trauma < most) this.trauma = Math.min(most, this.trauma + add); }
    push(dx, dy, p) { const k = this.calm ? 0.3 : 1; this.kvx = clamp(this.kvx + dx * p * k, -420, 420); this.kvy = clamp(this.kvy + dy * p * k, -420, 420); }
    punch(v) { if (this.zv < v * 16) this.zv = v * 16 * (this.calm ? 0.3 : 1); }
    /* Freezes the picture for an instant. Only the big moments may, and never twice in a row. */
    halt(s, boss) { if (!boss && this.stopGap > 0) return; this.stop = Math.max(this.stop, s); this.stopGap = 0.9; }
    camera(dt) {
      this.clock += dt; this.stopGap -= dt; this.trauma = Math.max(0, this.trauma - dt * (0.9 + this.trauma)); this.squash = Math.max(0, this.squash - dt * 4);
      for (let left = Math.min(dt, 0.05); left > 0; left -= 1 / 120) { const h = Math.min(left, 1 / 120); this.kvx += (-this.kx * 260 - this.kvx * 20) * h; this.kvy += (-this.ky * 260 - this.kvy * 20) * h; this.kx += this.kvx * h; this.ky += this.kvy * h; this.zv += (-this.zoom * 320 - this.zv * 22) * h; this.zoom += this.zv * h; }
      const t = this.clock, s = this.trauma * this.trauma * (this.calm ? 7 : 24), w = (a, b) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.7) * 0.4; this.sx = this.kx + s * w(47, 71); this.sy = this.ky + s * w(53, 83);
      if (this.shake === false) this.sx = this.sy = 0;
    }

    /* ---- small things ---- */
    seen(x, y, m) { const v = this.view; return Math.abs(x - v.x) < v.w + m && Math.abs(y - v.y) < v.h + m; }
    /* field: half of what the light budget covers (x, y) and how far paper can blow (lx, ly) */
    /* Light from many blasts in one place: each new one there gets less, so a spot never burns out */
    spot(x, y) { const F = this.field; return clamp(((y + F.y) / F.y * 10) | 0, 0, 19) * 20 + clamp(((x + F.x) / F.x * 10) | 0, 0, 19); }
    room(x, y, w) { const i = this.spot(x, y), k = 1 / (1 + this.load[i] * 0.9); this.load[i] += w; return k; }
    crowdAt(x, y) { return this.load[this.spot(x, y)]; }
    part(k, x, y, z, vx, vy, vz, g, drag, life, size, c) {
      const p = this.P.take() || this.sink; p.k = k; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.g = g; p.drag = drag; p.life = p.max = life; p.size = size; p.c = c; p.rot = p.vr = p.em = p.air = p.v = 0; p.tw = false; p.s = null; return p;
    }
    light(x, y, r, c, life, pow) { if (!this.seen(x, y, r)) return; const l = this.L.take(); if (!l) return; l.x = x; l.y = y; l.r = r; l.c = c; l.life = l.max = life; l.pow = (pow || 1) * this.room(x, y, 0.25); }
    spark(x, y, z, a, s, up, c, life, size, g, drag) { return this.part(0, x, y, z, Math.cos(a) * s, Math.sin(a) * s * 0.75, up, g === undefined ? 260 : g, drag || 2.6, life, size, c); }
    ember(x, y, z, s, c) { const p = this.part(2, x, y, z, rnd(-s, s), rnd(-s, s) * 0.6, rnd(30, 110), -14, 1.1, rnd(0.6, 1.3), rnd(3, 6), c || EMBER); p.air = 1; return p; }
    paper(x, y, n, pow, dir) {
      n *= 0.35 + 0.65 * this.quality; for (let i = 0; i < n; i++) { const a = dir === undefined ? R() * TAU : dir + rnd(-0.8, 0.8), s = rnd(30, 170) * pow, p = this.part(1, x, y, 6, Math.cos(a) * s, Math.sin(a) * s * 0.8, rnd(80, 240) * pow, 420, 2.2, 3, rnd(5, 9.5), PAPER[(R() * 4) | 0]); p.rot = R() * 6; p.vr = rnd(-10, 10); p.v = (R() * 3) | 0; p.air = 0.7; if (pow > 1.4 && R() < 0.22 * this.quality) p.em = 1; }
    }
    flame(x, y, z, size, up, life, c) { const p = this.part(3, x, y, z, rnd(-16, 16), rnd(-6, 6), up, -40, 1.6, life, size, c || PN.TINTS.fire); p.rot = rnd(-0.25, 0.25); p.air = 0.5; p.v = R() < 0.5 ? -1 : 1; }
    fire(x, y, r, n, c) { for (let i = 0; i < n; i++) { if (i > 0 && R() > this.quality + 0.25) continue; const a = R() * TAU, d = Math.sqrt(R()) * r; this.flame(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2, rnd(22, 38) + r * 0.12, rnd(30, 110), rnd(0.28, 0.55), c); } }
    /* A ring that bends the picture as it runs outward */
    wave(x, y, r, life, s) { if (this.grade === 'low') return; let w = this.waves.take(); if (!w) { w = this.waves.a[0]; for (let i = 1; i < this.waves.n; i++) if (this.waves.a[i].s < w.s) w = this.waves.a[i]; if (Math.abs(w.s) > Math.abs(s)) return; } w.x = x; w.y = y; w.r = r; w.life = w.max = life; w.s = s; }
    /* Computed energy; see gl.js for the kinds */
    art(k, x, y, w, h, life, c1, c2, a, follow) { const q = this.arts.take(); if (!q) return; q.k = k; q.x = x; q.y = y; q.w = w; q.h = h; q.life = q.max = life; q.c1 = c1; q.c2 = c2; q.a = a || 1; q.seed = R(); q.follow = !!follow; }
    word(s, x, y, dur) { const w = this.words.take(); if (!w) return; w.s = s; w.x = x; w.y = y; w.t = 0; w.dur = w.life = dur; }
    /* A mark that stays for the night. Stamped into one picture, so the number of marks costs nothing. */
    mark(cut, x, y, s, a, c) { if (this.stamps.length < 60) this.stamps.push({ cut, x, y, s, a, rot: rnd(-0.5, 0.5) + (R() < 0.5 ? Math.PI : 0), c }); }
    /* A blast of air: paper on the ground lifts off and flutters away */
    gust(x, y, r, p) {
      const n = this.G.litter; for (let i = 0; i < n; i++) { const q = this.litter[i]; if (!q.on) continue; const dx = q.x - x, dy = q.y - y, d2 = dx * dx + dy * dy; if (d2 > r * r) continue; const d = Math.sqrt(d2) || 1, k = (1 - d / r) * p; if (k > 90 && R() < 0.5) { const o = this.part(1, q.x, q.y, 1, dx / d * k, dy / d * k, rnd(60, 150) + k * 0.5, 380, 2, 3, q.size, q.c); if (o === this.sink) continue; o.rot = q.rot; o.vr = rnd(-9, 9); o.v = q.v; o.air = 0.8; q.on = false; } else { q.vx += dx / d * k * 0.6; q.vy += dy / d * k * 0.6; } }
    }

    /* ---- one explosion ----
       o: tint, lv (rank 1..6: more lobes, a second star, an extra ring), a (which way it goes) */
    blast(name, x, y, r, o) {
      const q = PN.BLASTS[name], B = this.B, m = q.mark, lv = (o && o.lv) || 1, c = (o && o.tint) || q.tint || PN.SHOWS[(R() * 6) | 0];
      if (q.kick) { this.jolt(q.kick[0], q.kick[1]); if (q.push && o && o.from) { const dx = x - o.from.x, dy = y - o.from.y, d = Math.hypot(dx, dy) || 1; this.push(-dx / d, -dy / d, 150 * q.push); } if (q.punch) this.punch(q.punch); }
      if (m && (q.weight > 1 || R() < 0.45)) this.mark(m[0] === 'burn' ? 'burn' + (R() < 0.5 ? 0 : 1) : m[0], x, y, r * m[1], m[2] * (R() * 0.4 + (q.weight > 1 ? 1.05 : 0.6)), c === PN.TINTS.volt ? c.ink : null);
      if (!this.seen(x, y, r * 1.5)) return;
      const full = B.n / B.max; if (q.weight === 0 && full > 0.85) return;
      let b = B.take(); if (!b) { for (let i = 0; i < B.n; i++) if (B.a[i].q.weight < q.weight) { b = B.a[i]; break; } if (!b) return; }
      b.q = q; b.c = c; b.x = x; b.y = y; b.r = r; b.t = 0; b.seed = R() * 97; b.lv = lv; b.a = o && o.a !== undefined ? o.a : R() * TAU; b.fired = false; b.room = 0;
      b.lod = this.grade === 'low' ? 2 : full > 0.6 || (this.grade === 'mid' && q.weight < 1) ? 1 : 0; b.cut = q.star ? pick(q.star[0]) : '';
      b.life = Math.max(q.star ? q.star[2] : 0, q.fire ? q.fire[2] + 0.06 : 0, q.ring ? q.ring[2] + 0.12 * (q.ring[0].length - 1) + 0.04 : 0, q.smoke && b.lod < 2 ? q.smoke[2] + 0.2 : 0);
      if (q.weight > 0 && q.star) this.light(x, y, r * 2.6 + 60, c.mid, 0.34, 0.5 + q.weight * 0.12); if (q.bend) this.wave(x, y, r * 2.1, 0.45 + q.bend * 7, q.bend); if (q.weight > 1) this.gust(x, y, r * 2.2, 160 + q.weight * 60);
      if (q.heat && this.G.heat) { const e = this.embers.take(); if (e) { e.x = x; e.y = y; e.r = r; e.life = e.max = 1.5; e.rot = b.seed; } }
    }
    /* Sparks and scraps leave a moment after the star, once per blast */
    fire2(b) {
      b.fired = true; const q = b.q, k = (0.3 + 0.7 * this.quality) * (b.lod ? 0.6 : 1) * (1 + 0.1 * (b.lv - 1)), n = (q.sparks || 0) * k;
      for (let i = 0; i < n; i++) { const a = q.aim ? b.a + rnd(-0.7, 0.7) : i / n * TAU + rnd(-0.25, 0.25), p = this.spark(b.x, b.y, 6, a, rnd(1.4, 4.4) * b.r, rnd(40, 90 + b.r * 1.6), R() < 0.4 ? b.c.cream : b.c.hot, rnd(0.22, 0.6), rnd(3.6, 5.6)); p.tw = R() < 0.3; }
      if (q.scraps) this.paper(b.x, b.y, q.scraps * k, 0.9 + q.weight * 0.35, q.aim ? b.a : undefined); if (q.weight > 1) for (let i = 0; i < 5 * k; i++) this.ember(b.x + rnd(-1, 1) * b.r * 0.6, b.y + rnd(-1, 1) * b.r * 0.4, 8, 60, b.c.mid);
    }

    /* A shell opening in the air. Shapes: peony, ring, willow, star */
    burst(x, y, z, c, size, shape) {
      if (!this.seen(x, y - z, 260)) return; const q = 0.3 + 0.7 * this.quality, n = Math.round((shape === 'willow' ? 26 : 16 + size * 17) * q), sp = 210 + size * 150, c2 = shape === 'willow' ? GOLD : c;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + R() * 0.14, s = sp * (shape === 'ring' ? 1 : shape === 'star' ? 0.55 + 0.45 * Math.abs(Math.cos(a * 2.5)) : Math.sqrt(rnd(0.12, 1))), life = rnd(0.5, 0.9) * (shape === 'willow' ? 1.6 : 1) * (0.8 + size * 0.2);
        // Bursts open toward the viewer, so they spread evenly on screen
        const p = this.part(0, x, y, z, Math.cos(a) * s, 0, Math.sin(a) * s, shape === 'willow' ? 130 : 90, 2.7, life, 4 + size * 1.5, c2); p.tw = R() < 0.4; if (size > 1.6 && R() < 0.2 * q) p.em = 1;
      }
      this.light(x, y, 170 + size * 130, c, 0.5, 0.5 + size * 0.12);
    }
    shell(x, y, c, size, shape, h) { const s = this.shells.take(); if (!s) return; s.x = x; s.y = y; s.z = 0; s.t = 0; s.dur = s.life = 0.55; s.h = h || 260; s.c = c; s.size = size; s.shape = shape; }
    show(x, y, w, h, big) { this.shell(x + rnd(-w, w), y + rnd(-h * 0.2, h), pick(SHOW), rnd(1, 2.1) + (big || 0) * 0.6, pick(['peony', 'ring', 'willow', 'star', 'peony']), rnd(180, 330)); }
    /* A jagged line through n points of q (x, y pairs) */
    zap(q, n, life, big, wild) {
      const b = this.bolts.take(); if (!b) return; const P = b.p; let k = 0; b.life = b.max = life; b.big = big; b.m = 0; P[k++] = q[0]; P[k++] = q[1];
      for (let i = 1; i < n; i++) { const ax = q[i * 2 - 2], ay = q[i * 2 - 1], bx = q[i * 2], by = q[i * 2 + 1], m = i === 1 && wild ? 10 : 3; for (let j = 1; j <= m && k < 256; j++) { const u = j / m, w = j === m ? 0 : wild && i === 1 ? 26 : 11; P[k++] = ax + (bx - ax) * u + rnd(-w, w); P[k++] = ay + (by - ay) * u + rnd(-w, w) * 0.6; } }
      b.n = k / 2; return b;
    }

    /* ---- damage figures ----
       Hits that land near each other within a moment are added into one figure that swells, instead of a pile of them. */
    tally(S) {
      const H = S.hits, a = H.a, N = this.nums; let far = 0;
      for (let i = 0; i < H.n; i++) {
        const o = i * 4, x = a[o], y = a[o + 1], v = a[o + 2], crit = a[o + 3] > 0; if (!this.seen(x, y, 0)) continue; let q = null, near = 125 * 125;
        for (let j = 0; j < N.n; j++) { const w = N.a[j]; if (w.f === 'h' || w.t > 0.42 || w.crit !== crit) continue; const dx = w.hx - x, dy = w.hy - y, d = dx * dx + dy * dy; if (d < near) { near = d; q = w; } }
        if (!q) { if (N.n >= N.max - (crit ? 0 : 2) || ++far > 3) continue; q = N.take(); if (!q) continue; q.summary = false; q.f = 'b'; q.v = 0; q.k = 0; q.hx = x; q.hy = y; q.x = x + rnd(-10, 10); q.y = y; q.t = 0; q.crit = crit; q.life = 1; q.dir = rnd(-14, 14); if (crit) this.blast('crit', x, y - 10, 46, null); }
        q.v += v; q.k++; q.pop = 1; q.life = 0.85 + Math.min(0.3, q.k * 0.02); if (crit) q.t = Math.min(q.t, 0.2);
      }
      H.n = 0;
    }
    figure(f, v, x, y, dur) { const q = this.nums.take(); if (!q) return; q.summary = false; q.f = f; q.v = v; q.x = q.hx = x; q.y = q.hy = y; q.t = 0; q.k = 1; q.crit = false; q.pop = 1; q.life = dur; q.dir = 0; }

    /* ---- what the rules report ---- */
    handle(e, S) {
      const q = this.quality, T = PN.TINTS, p = S.p, rank = (id) => S.spells[id] || 1;
      switch (e.t) {
        case 'crack': this.blast('crack', e.x, e.y, e.r * 0.8, { tint: e.k % 3 ? T.red : T.gold }); if (e.k % 3 === 0) this.light(e.x, e.y, 120 + e.r * 1.6, [1, 0.52, 0.26], 0.26, 0.6); break;
        case 'boom': {
          const K = e.kind; if (K === 'rocket') this.blast('rocket', e.x, e.y, e.r, { lv: rank('rocket') });
          else if (K === 'ult') { this.blast('ult', e.x, e.y, e.r, { lv: S.mastery }); if (R() < 0.35) this.burst(e.x, e.y, 46, pick(SHOW), rnd(0.7, 1.3), pick(['peony', 'ring', 'star'])); }
          else if (K === 'tail') { this.blast('tail', e.x, e.y, e.r, { lv: S.mastery, from: p }); this.shell(e.x, e.y, GOLD, 1.8, 'willow', 210); }
          else this.blast('bomb', e.x, e.y, e.r, { lv: rank('bomb'), from: p });
          break;
        }
        case 'bolt': {
          const n = Math.min(24, e.pts.length), t = this.tmp || (this.tmp = new Float32Array(64)), big = !e.from; let k = 0; if (!this.seen(e.pts[0].x, e.pts[0].y, 200)) break;
          if (big) { t[k++] = e.pts[0].x + rnd(-70, 70); t[k++] = e.pts[0].y - 520; } else { t[k++] = e.from.x; t[k++] = e.from.y - 2; }
          for (let i = 0; i < n; i++) { t[k++] = e.pts[i].x; t[k++] = e.pts[i].y - 12; } const b = this.zap(t, k / 2, big ? 0.26 : 0.18, big, big); if (b) for (let i = 0; i < n; i++) { b.at[b.m * 2] = e.pts[i].x; b.at[b.m * 2 + 1] = e.pts[i].y - 12; b.m++; }
          if (big) { this.blast('thunder', e.pts[0].x, e.pts[0].y, 58, { lv: rank('thunder') }); this.light(e.pts[0].x, e.pts[0].y, 320, [0.55, 0.8, 1], 0.3, 0.9); this.jolt(0.05, 0.2); }
          for (let i = 0; i < n; i++) if (R() < q) this.spark(e.pts[i].x, e.pts[i].y, 10, R() * TAU, rnd(80, 240), rnd(30, 200), ICE, 0.3, 4); break;
        }
        case 'bee': this.light(e.x, e.y, 200, [1, 0.75, 0.35], 0.16, 0.6); this.push(-Math.cos(e.a), -Math.sin(e.a), 26); for (let i = 0; i < 4 * q + 1; i++) this.spark(e.x + Math.cos(e.a) * 16, e.y + Math.sin(e.a) * 16, 10, e.a + rnd(-0.6, 0.6), rnd(160, 420), 20, GOLD, 0.2, 5); break;
        case 'fizz': if (R() < 0.4 * q) this.spark(e.x, e.y, 8, R() * TAU, 90, 60, GOLD, 0.2, 3.4); break;
        case 'fountain': this.blast('fountain', e.x, e.y, e.r, { lv: rank('fountain') }); break;
        case 'gong': this.blast('gong', e.x, e.y, e.r, { lv: e.k + 1, tint: T.gold }); this.wave(e.x, e.y, e.r * 1.4, 0.5, 0.008 + e.k * 0.001); this.gust(e.x, e.y, e.r * 1.2, 170); break;
        case 'fall': { const f = this.falls.take(); if (f) { f.x = e.x; f.y = e.y; f.life = 0.24; f.c = pick(SHOW); } break; }
        case 'ult': this.halt(0.1); this.jolt(0.7, 0.85); this.punch(0.09); this.wave(e.x, e.y, 900, 0.9, 0.055); this.art(3, e.x, e.y, 330, 290, 3.7, [1, 0.86, 0.45], [1, 0.34, 0.14], 0.8, true); this.blast('finale', e.x, e.y, 190, { lv: 6 }); for (let i = 0; i < 44 * q; i++) this.spark(e.x, e.y, 20, R() * TAU, rnd(200, 800), rnd(50, 460), GOLD, rnd(0.4, 1), 6); break;
        case 'ultend': this.halt(0.07); this.blast('finale', e.x, e.y, 235, { lv: 6 }); this.burst(e.x, e.y, 60, GOLD, 3, 'peony'); this.burst(e.x, e.y, 60, SHOW[0], 2.3, 'ring'); this.paper(e.x, e.y, 70, 2.6); break;
        case 'levelup': this.blast('relic', e.x, e.y, 60, { tint: T.gold }); for (let i = 0; i < 16 * q; i++) this.spark(e.x, e.y, 6, R() * TAU, rnd(30, 110), rnd(200, 480), WHITEGOLD, 0.8, 5, 300, 1.4); if (this.clock - this.lvAt > 2.2) { this.lvAt = this.clock; this.word('lvup', e.x, e.y - 92, 0.9); } break;
        case 'awaken': this.blast('awaken', e.x, e.y, 170, { lv: 6 }); this.art(3, e.x, e.y, 150, 132, 1.5, [1, 0.88, 0.5], [1, 0.5, 0.14], 0.9, true); this.words.n = 0; this.word('awake', e.x, e.y - 108, 1.6); for (let i = 0; i < 3; i++) this.shell(e.x + (i - 1) * 90, e.y, SHOW[i], 1.8, 'ring', 230); break;
        /* her beast */
        case 'pounce': this.blast('pounce', e.x, e.y, e.r, { lv: 1 + e.k * 2 }); break;
        case 'feather': this.fire(e.x, e.y, 20 + e.k * 8, 3); this.light(e.x, e.y, 180, [1, 0.5, 0.2], 0.35, 0.6); for (let i = 0; i < 2; i++) this.ember(e.x, e.y, 26, 90, R() < 0.5 ? GOLD : SHOW[0]); break;
        case 'quake': this.blast('quake', e.x, e.y, e.r, { lv: 1 + e.k * 2 }); break;
        case 'horn': this.light(e.x, e.y - 30, 200, [0.6, 0.85, 1], 0.3, 0.7); for (let i = 0; i < 5 * q; i++) this.spark(e.x, e.y, 50, R() * TAU, rnd(60, 200), rnd(40, 160), ICE, 0.35, 4); break;
        case 'block': this.blast('block', e.x, e.y, 120); break;
        /* things in the yard */
        case 'relicready': this.blast('fountain', e.x, e.y, 60, { tint: T.gold }); break;
        case 'relic': this.light(e.x, e.y, 400, [1, 0.8, 0.45], 0.7, 0.9); this.blast('relic', e.x, e.y, e.kind === 'bowl' ? 190 : 100, { lv: e.kind === 'bowl' ? 6 : 3, tint: e.kind === 'lamp' ? T.rose : T.gold }); if (e.kind === 'bowl') { this.wave(e.x, e.y, 420, 0.7, 0.03); this.burst(e.x, e.y, 60, GOLD, 2.6, 'peony'); } break;
        case 'beat': this.blast('beat', e.x, e.y, e.r, { lv: 2 + e.i * 2, tint: e.i % 2 ? T.gold : T.red }); break;
        case 'mastery': this.art(3, e.x, e.y, 120, 105, 1, [0.8, 0.95, 1], [0.4, 0.6, 1], 0.8, true); break;
        case 'dash': this.squash = 1; this.blast('dash', e.x, e.y, 66, { a: Math.atan2(-e.ay, -e.ax) }); this.push(e.ax, e.ay, 130); this.wave(e.x, e.y, 170, 0.35, 0.014); this.light(e.x, e.y, 300, [1, 0.6, 0.25], 0.4, 0.8); break;
        case 'streak': this.fire(e.x, e.y, 22, 3); this.light(e.x, e.y, 200, [1, 0.5, 0.2], 0.5, 0.6); this.gust(e.x, e.y, 90, 200); break;
        case 'dashend': this.squash = 1; this.blast('dashend', e.x, e.y, e.r, { a: Math.atan2(p.ay, p.ax), lv: S.mastery, from: { x: e.x - p.ax, y: e.y - p.ay } }); break;
        case 'vortex': this.blast('whirl', e.x, e.y, e.r, { lv: S.mastery }); this.wave(e.x, e.y, 300, 0.6, -0.024); this.light(e.x, e.y, 400, [0.55, 0.45, 1], 0.7, 0.8); break;
        case 'collapse': this.halt(0.055); this.blast('collapse', e.x, e.y, e.r, { lv: S.mastery, from: p }); this.light(e.x, e.y, 640, [0.7, 0.55, 1], 0.8, 1); this.burst(e.x, e.y, 40, SHOW[5], 2.4, 'peony'); this.burst(e.x, e.y, 40, SHOW[3], 2, 'ring'); break;
        case 'hearth': {
          const h = this.hearths.take(); if (h) { h.poly = e.poly; h.life = 0.5; } this.blast('hearth', e.x, e.y, e.r * 1.05 + 24, { lv: Math.min(6, 1 + (e.n / 5 | 0)) }); if (e.n > 11) this.halt(0.045);
          const n = Math.min(40, e.r * 0.25) * q; for (let i = 0; i < n; i++) { const o = pick(e.poly), u = Math.sqrt(R()); this.spark(e.x + (o.x - e.x) * u, e.y + (o.y - e.y) * u, 5, R() * TAU, rnd(10, 70), rnd(200, 560), R() < 0.5 ? GOLD : SHOW[0], rnd(0.5, 1), 5, 420, 1.4); }
          this.shell(e.x, e.y, pick(SHOW), Math.min(2.4, 0.9 + e.n * 0.08), 'ring', 230); break;
        }
        case 'kill': this.fallen(e); break;
        case 'ignite': this.light(e.x, e.y, 200, [1, 0.8, 0.5], 0.4, 0.8); this.squash = Math.max(this.squash, 0.6); for (let i = 0; i < 14 * q; i++) this.spark(e.x, e.y, 12, R() * TAU, rnd(60, 260), rnd(60, 220), WHITEGOLD, rnd(0.2, 0.5), 4); break;
        case 'loop': this.blast('fountain', e.x, e.y, 46, { tint: T.gold }); break;
        case 'bite': if (R() < q) this.spark(e.x, e.y, 6, R() * TAU, rnd(60, 190), rnd(60, 220), SHOW[0], 0.3, 4); break;
        case 'hurt': this.red = 0.85; this.squash = 1; this.jolt(0.32, 0.5); this.figure('h', Math.max(1, Math.round(e.n)), e.x, e.y - 80, 0.95); for (let i = 0; i < 14 * q; i++) this.spark(e.x, e.y, 22, R() * TAU, rnd(60, 260), rnd(80, 320), [1, 0.2, 0.2], rnd(0.3, 0.6), 5); break;
        case 'heal': this.blast('fountain', e.x, e.y, 50, { tint: T.rose }); for (let i = 0; i < 14 * q; i++) this.spark(e.x, e.y, 20, R() * TAU, rnd(30, 120), rnd(100, 300), [1, 0.66, 0.6], 0.8, 5, 60); break;
        case 'wall': this.blast('land', e.x, e.y, 105, { from: p }); break;
        case 'land': this.blast('land', e.x, e.y, 130, { from: p }); break;
        case 'roar': case 'boss': this.jolt(0.4, 0.6); if (S.boss) { this.blast('beat', S.boss.x, S.boss.y - 20, 190, { lv: 3, tint: T.red }); this.wave(S.boss.x, S.boss.y - 40, 420, 0.7, 0.024); } break;
        case 'bossdown': this.halt(0.32, true); this.trauma = 1; this.punch(0.12); this.blast('finale', e.x, e.y, 200, { lv: 6 }); this.wave(e.x, e.y, 1000, 1.1, 0.065); e.segs.forEach((s, i) => { this.blast('bomb', s.x, s.y, 80, { lv: 6, tint: PN.SHOWS[i % 6] }); this.shell(s.x, s.y, SHOW[i % 6], 2, ['peony', 'ring', 'star'][i % 3], 170 + i * 26); }); this.burst(e.x, e.y, 40, GOLD, 3, 'peony'); this.paper(e.x, e.y, 70, 2.8); break;
        case 'spawn': if (e.type === 'giant') { this.blast('land', e.x, e.y, 70); this.jolt(0.2, 0.4); } break;
      }
    }
    /* One beast down. The first few of a frame get torn in two or thrown into the air; when hundreds
       fall in the same second the rest only puff, and past that they just leave scraps. */
    fallen(e) {
      const n = ++this.died, G = this.G, big = e.type !== 'little' && e.type !== 'quick', c = PUFFS[e.hue]; if (!this.seen(e.x, e.y, 40)) return;
      if (e.type === 'giant') { this.halt(0.07); this.punch(0.04); this.jolt(0.45, 0.65); this.blast('hearth', e.x, e.y, 95, { lv: 5, tint: PN.TINTS.fire }); for (let i = 0; i < 5; i++) this.shell(e.x + rnd(-60, 60), e.y, SHOW[i], 1.9, 'peony', rnd(120, 260)); }
      if (e.type === 'boss') return;
      if (big || (n < 3 && R() < 0.4)) { const b = this.bodies.take(); if (b) { b.type = e.type; b.tier = e.tier; b.hue = e.hue; b.x = e.x; b.y = e.y; b.z = 0; b.vx = e.dx * rnd(90, 210); b.vy = e.dy * rnd(50, 130); b.vz = rnd(260, 400); b.t = 0; b.life = rnd(0.22, 0.38); b.rot = 0; b.vr = rnd(-13, 13); b.big = big; b.c = PN.HUES[e.hue]; return; } }
      if (n <= G.tears) {
        // Torn down the middle like the paper it is made of
        for (let i = -1; i < 2; i += 2) { const o = this.part(4, e.x + i * 4, e.y, 2, e.dx * rnd(60, 150) + i * rnd(50, 110), e.dy * rnd(40, 110) + rnd(-20, 20), rnd(130, 260), 620, 1.4, rnd(0.34, 0.5), 1, null); o.s = e.type; o.v = e.tier; o.face = i; o.vr = i * rnd(4, 11); }
        this.blast('poof', e.x, e.y - 10, 24, { tint: c });
      } else if (n < G.tears * 3) this.blast('poof', e.x, e.y - 10, 22, { tint: c });
      if (n < 14) this.paper(e.x, e.y, R() < 0.5 ? 1 : 2, 0.8);
    }

    /* Fire that keeps burning while a spell lasts, and the trails behind whatever flies */
    burn(S, dt) {
      const q = this.quality, p = S.p; this.died = 0; this.acc = (this.acc || 0) + dt * 60; let k = 0; while (this.acc >= 1) { this.acc--; k++; } if (!k) return; const F = PN.TINTS.fire;
      for (let i = 0; i < this.arts.n; i++) { const a = this.arts.a[i]; if (a.follow) { a.x = p.x; a.y = p.y; } }
      const w = S.whirl; if (w) { for (let i = 0; i < 6 * q; i++) { const a = R() * TAU, d = w.r * rnd(0.5, 1.05); this.part(0, w.x + Math.cos(a) * d, w.y + Math.sin(a) * d * 0.9, 6, -Math.cos(a) * 330 - Math.sin(a) * 260, (-Math.sin(a) * 330 + Math.cos(a) * 260) * 0.9, 0, 0, 0.4, d / 480, rnd(3.5, 6), R() < 0.5 ? SHOW[5] : SHOW[3]); } if (R() < 0.2) this.gust(w.x, w.y, w.r, -120); }
      for (const f of S.fires) { if (!this.seen(f.x, f.y, f.r)) continue; if (R() < (f.low ? 0.3 : 0.8)) this.fire(f.x, f.y, f.r * 0.8, 1); if (!f.low && R() < 1.3 * q) this.spark(f.x + rnd(-8, 8), f.y, 4, R() * TAU, rnd(20, 130), rnd(260, 520), R() < 0.4 ? WHITEGOLD : GOLD, rnd(0.5, 0.95), 4.4, 520, 1); }
      for (const d of S.dragons) { if (this.seen(d.x, d.y, 60)) this.fire(d.x, d.y, d.r * 0.6, 2); const m = d.tail[(R() * d.tail.length) | 0]; if (m && this.seen(m.x, m.y, 60)) { this.fire(m.x, m.y, d.r * 0.5, 1); if (R() < q) this.ember(m.x, m.y, 14, 70, GOLD); } }
      if (S.state !== 'lost') for (const o of S.wheel) {
        if (o.kind === 0) { if (R() < 0.25 + 0.3 * q) this.flame(o.x + rnd(-5, 5), o.y + rnd(-5, 5), 6, rnd(22, 34), rnd(30, 90), rnd(0.22, 0.4), F); } else if (o.kind === 1) {
          // Lightning runs along the ring to the next one
          if (R() < 0.16 * q) { const b = this.bolts.take(); if (b) { const z = TAU / S.wheel.length; b.life = b.max = 0.1; b.big = false; b.m = 0; b.n = 7; for (let j = 0; j < 7; j++) { const a = o.a + z * j / 6, h = o.R + (j && j < 6 ? rnd(-12, 12) : 0); b.p[j * 2] = p.x + Math.cos(a) * h; b.p[j * 2 + 1] = p.y + Math.sin(a) * h - 8; } } }
        } else if (R() < 0.35 * q) this.ember(o.x, o.y, 8, 24, WHITEGOLD);
      }
      if (S.spells.sparkler && S.orbs) for (const o of S.orbs) if (R() < 0.4 * q) this.spark(o.x, o.y, 8, R() * TAU, rnd(30, 150), rnd(0, 120), WHITEGOLD, rnd(0.15, 0.35), 3.4);
      for (const s of S.shots) if (s.kind === 'rocket' && s.t > 0) { const t = s.trail || (s.trail = new Float32Array(16)), m = s.trailN || 0; if (this.tickTock) { for (let i = Math.min(7, m) * 2 - 1; i >= 0; i--) t[i + 2] = t[i]; t[0] = s.x; t[1] = s.y - 12; s.trailN = Math.min(8, m + 1); } if (R() < 0.12 * q) this.ember(s.x, s.y, 12, 20); }
      this.tickTock = !this.tickTock;
      // Where she has just been: ghosts and a ribbon while she dashes
      const T = this.path; for (let i = 33; i >= 0; i--) T[i + 2] = T[i]; T[0] = p.x; T[1] = p.y - 24; this.pathN = S.dashT > 0 ? Math.min(18, this.pathN + 1) : Math.max(0, this.pathN - 1);
      if (S.dashT > 0 && this.pathN % 2) { const g = this.ghosts.take(); if (g) { g.x = p.x; g.y = p.y; g.face = p.face; g.life = g.max = 0.34; } }
    }
    step(dt) {
      this.red = Math.max(0, this.red - dt * 1.8); const fade = Math.exp(-dt * 5), L = this.load; for (let i = 0; i < 400; i++) L[i] *= fade;
      const t = this.clock, A = this.P.a, wind = this.windX = 16 + 14 * Math.sin(t * 0.37) + 8 * Math.sin(t * 1.1), n0 = this.P.n; let m = 0;
      for (let i = 0; i < n0; i++) {
        const p = A[i]; p.life -= dt; let on = p.life > 0;
        if (on) {
          const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vz = p.vz * d - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.vr) p.rot += p.vr * dt;
          // Light things ride a slow swirl of air
          if (p.air) { const a = p.air * dt; p.vx += (Math.sin(p.y * 0.021 + t * 1.7) * 90 + Math.sin(p.x * 0.013 - t * 2.3) * 50 + wind) * a; p.vy += Math.cos(p.x * 0.019 + t * 1.3) * 60 * a; }
          if (p.em && R() < dt * 26 && this.P.n < this.P.max * 0.8) { const o = this.part(0, p.x, p.y, p.z, rnd(-20, 20), rnd(-12, 12), rnd(-10, 20), 60, 1.5, rnd(0.16, 0.32), 3, p.k === 1 ? GOLD : p.c); o.tw = true; }
          if (p.k === 1 && p.z <= 0) { this.settle(p); on = false; } else if (p.k === 4 && p.z <= 0 && p.vz < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.5; }
        }
        if (on) { if (m !== i) { A[i] = A[m]; A[m] = p; } m++; }
      }
      // Whatever was born during the loop follows the survivors
      for (let i = n0; i < this.P.n; i++, m++) if (m !== i) { const o = A[i]; A[i] = A[m]; A[m] = o; } this.P.n = m;
      for (let i = 0, n = this.G.litter; i < n; i++) { const q = this.litter[i]; if (!q.on || (!q.vx && !q.vy)) continue; q.x = clamp(q.x + q.vx * dt, -this.field.lx, this.field.lx); q.y = clamp(q.y + q.vy * dt, -this.field.ly, this.field.ly); q.rot += (q.vx + q.vy) * dt * 0.03; q.vx *= fade; q.vy *= fade; if (Math.abs(q.vx) + Math.abs(q.vy) < 3) q.vx = q.vy = 0; }
      // Now and then the wind picks up a scrap
      if (R() < dt * 6 * this.quality) { const q = this.litter[(R() * this.G.litter) | 0]; if (q.on && this.seen(q.x, q.y, 0)) { const o = this.part(1, q.x, q.y, 1, wind * 2, rnd(-10, 10), rnd(50, 110), 130, 1.2, 4, q.size, q.c); if (o !== this.sink) { o.rot = q.rot; o.vr = rnd(-5, 5); o.v = q.v; o.air = 1; q.on = false; } } }
      const N = this.nums; for (let i = 0; i < N.n; i++) { const q = N.a[i]; q.t += dt; q.pop = Math.max(0, q.pop - dt * 6); }
      for (const k of ['L', 'waves', 'arts', 'bolts', 'nums', 'ghosts', 'hearths', 'embers', 'falls']) this[k].sweep(dt);
      for (let i = 0; i < this.words.n; i++) this.words.a[i].t += dt; this.words.sweep(dt);
      for (let i = 0; i < this.B.n; i++) { const b = this.B.a[i]; b.t += dt; if (!b.fired && b.t > 0.035) this.fire2(b); } this.B.sweep(dt);
      for (let i = 0; i < this.bodies.n; i++) {
        const b = this.bodies.a[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 420 * dt; b.rot += b.vr * dt; if (R() < this.quality) this.spark(b.x, b.y, b.z, R() * TAU, 20, -40, GOLD, 0.3, 3.4);
        if (b.life - dt <= 0) { this.blast('pop', b.x, b.y - b.z, b.big ? 44 : 27, { tint: PUFFS[b.hue] }); if (b.big) this.burst(b.x, b.y, b.z, b.c, b.type === 'giant' ? 2.3 : 0.8, 'star'); }
      } this.bodies.sweep(dt);
      for (let i = 0; i < this.shells.n; i++) { const s = this.shells.a[i]; s.t += dt; s.z = s.h * (1 - Math.pow(1 - Math.min(1, s.t / s.dur), 2)); if (R() < 0.3 + this.quality) this.spark(s.x, s.y, s.z, R() * TAU, 14, -60, GOLD, 0.35, 4); if (s.life - dt <= 0) { this.burst(s.x, s.y, s.h, s.c, s.size, s.shape); if (this.onShell) this.onShell(s); } } this.shells.sweep(dt);
    }
    /* Paper that has landed. The oldest scrap is pressed into the ground for good to make room. */
    settle(p) { const q = this.litter[this.li]; this.li = (this.li + 1) % this.G.litter; if (q.on && this.stamps.length < 40) this.stamps.push({ cut: 'scrap' + q.v, x: q.x, y: q.y, s: q.size, a: 0.85, rot: q.rot, c: q.c, flat: true }); q.on = true; q.x = clamp(p.x, -this.field.lx, this.field.lx); q.y = clamp(p.y, -this.field.ly, this.field.ly); q.rot = p.rot; q.size = p.size; q.v = p.v; q.c = p.c; q.vx = p.vx * 0.3; q.vy = p.vy * 0.3; }
    get active() { return this.P.n + this.B.n; }
  };
})();
