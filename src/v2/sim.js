/* 年獸大作戰 V2: the rules. No page, picture or sound in here, and one seeded source of chance, so the same
   seed and the same input always give the same night. Effects only read `events` and the public lists. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D2, { clamp, TAU } = PN;
  const CELL = 64, COLS = 48, ORG = -CELL * COLS / 2, DT = PN.STEP2 = 1 / 60;
  const cell = (v) => { v = ((v - ORG) / CELL) | 0; return v < 0 ? 0 : v >= COLS ? COLS - 1 : v; };
  /* Where the camera's middle is when she stands at (x, y). h: half the height it shows. */
  PN.camera2 = (x, y, h) => [clamp(x, -(D.YARD.w + 16 - 195), D.YARD.w + 16 - 195), clamp(y, -(D.YARD.h + 134) + h, D.YARD.h + 150 - h)];

  PN.Sim2 = class {
    /* opt: seed, main (weapon id) */
    constructor(opt) {
      opt = opt || {}; this.seed = opt.seed || 1; this.rng = PN.makeRng(this.seed); this.runId = opt.runId || 'seed-' + this.seed;
      this.phase = 'play'; this.t = 0; this.tick = 0; this.events = [];
      this.p = { x: 0, y: -D.YARD.h + 292, vx: 0, vy: 0, hp: D.PLAYER.hp, max: D.PLAYER.hp, inv: 0, face: 1, ax: 0, ay: -1, moving: false };
      this.input = { x: 0, y: 0 }; this.aim = { x: 0, y: -1 };
      this.weapons = []; this.passives = {}; this.level = 1; this.xp = 0; this.offer = null; this.offers = 0; this.again = D.DRAW.again; this.bans = D.DRAW.bans; this.banned = {};
      this.foes = []; this.ids = 0; this.head = new Int32Array(COLS * COLS); this.next = new Int32Array(4096); this.found = [];
      this.shots = []; this.bombs = []; this.bags = []; this.hazards = []; this.whirl = null; this.spare = { foes: [], shots: [] };
      this.cd = { dash: 0, cannon: 0, vortex: 0 }; this.dashing = null; this.energy = 0;
      this.kills = 0; this.score = 0; this.coins = 0; this.streak = 0; this.streakT = 0; this.bestStreak = 0; this.elites = 0; this.dashes = 0; this.dealt = {}; this.sent = 0; this.firstUp = 0;
      this.wave = 0; this.waves = 0; this.queue = []; this.spots = { at: -1, list: [] }; this.free = !!opt.empty; [this.cx, this.cy] = PN.camera2(this.p.x, this.p.y, 350);   // empty: a yard for tests
      this.gain(opt.main || 'fire', true); if (!this.free) { this.nextWave(); } this.rebuild();
    }
    ev(t, o) { if (this.events.length < 600) { o = o || {}; o.t = t; this.events.push(o); } }
    get left() { return D.TOTAL - this.kills; }
    get main() { return this.weapons[0]; }
    pass(id) { return (this.passives[id] || 0) * D.PASSIVES[id].each; }
    get wide() { return 1 + this.pass('knot'); }
    get wait() { return Math.max(D.MIN_WAIT, 1 - this.pass('glass')); }
    get speed() { return D.PLAYER.speed * (1 + this.pass('wheel')); }
    get guard() { return Math.min(D.MAX_GUARD, this.pass('bell')); }
    get crit() { return D.CRIT.rate + this.pass('luck'); }
    get reach() { return D.BAG.r + this.pass('cat'); }

    /* ---- the crowd ---- */
    rebuild() { const F = this.foes, H = this.head, N = this.next; H.fill(-1); for (let i = 0; i < F.length; i++) { const e = F[i], c = cell(e.y) * COLS + cell(e.x); N[i] = H[c]; H[c] = i; } }
    /* The fallen stay listed until the next step begins, so the squares above always point at the right ones */
    sweep() { let n = 0; const F = this.foes; for (const e of F) if (e.dead) this.spare.foes.push(e); else F[n++] = e; F.length = n; }
    get alive() { let n = 0; for (const e of this.foes) if (!e.dead) n++; return n; }
    /* The living ones touching a circle, in a list that the next call reuses */
    around(x, y, r) {
      const out = this.found, F = this.foes, N = this.next, H = this.head, q = r + 16; out.length = 0;
      for (let cy = cell(y - q), y1 = cell(y + q); cy <= y1; cy++) for (let cx = cell(x - q), x1 = cell(x + q); cx <= x1; cx++) for (let i = H[cy * COLS + cx]; i >= 0; i = N[i]) { const e = F[i]; if (e.dead) continue; const dx = e.x - x, dy = e.y - y, m = r + e.r; if (dx * dx + dy * dy < m * m) out.push(e); }
      return out;
    }
    /* On the screen, so nothing is ever shot before it has been seen */
    seen(e) { return Math.abs(e.x - this.cx) < 195 + e.r && Math.abs(e.y - this.cy) < 350 + e.r; }
    nearest(range) { let best = null, bd = range * range; const p = this.p; for (const e of this.foes) { if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y, d = dx * dx + dy * dy; if ((d < bd || (d === bd && best && e.id < best.id)) && this.seen(e)) { bd = d; best = e; } } return best; }
    /* The fullest squares of 64 units, counted five times a second. Fullest first, then nearest. */
    packed(range) {
      if (this.spots.at < 0 || this.tick - this.spots.at >= 12) {
        const m = new Map(); for (const e of this.foes) { if (e.dead || !this.seen(e)) continue; const k = cell(e.y) * COLS + cell(e.x); let c = m.get(k); if (!c) m.set(k, c = { k, n: 0, sx: 0, sy: 0 }); c.n++; c.sx += e.x; c.sy += e.y; }
        this.spots.list = [...m.values()].map((c) => ({ k: c.k, n: c.n, x: c.sx / c.n, y: c.sy / c.n })); this.spots.at = this.tick;
      }
      const p = this.p, d = (c) => Math.hypot(c.x - p.x, c.y - p.y); return this.spots.list.filter((c) => d(c) <= range).sort((a, b) => b.n - a.n || d(a) - d(b) || a.k - b.k);
    }

    spawn(type, x, y, o) {
      const T = D.FOES[type], e = this.spare.foes.pop() || {}; const hp = Math.round(D.foeHp(Math.max(1, this.wave)) * T.hp);
      Object.assign(e, { id: ++this.ids, type, x, y, r: T.r, hp, max: hp, kx: 0, ky: 0, burn: 0, burnAt: 0, burnBy: '', touched: -9, hurt: -9, dead: false, march: 0, mx: 0, my: 0, off: 0, still: false }, o); this.foes.push(e); return e;
    }

    /* ---- waves ---- */
    nextWave() {
      const w = D.WAVES[this.wave]; if (!w) return; this.wave++; this.waveT = 0; this.acc = 0;
      // Which ones are strong or quick is drawn once for the whole wave. In the tide the strong ones come in packs.
      const q = this.queue = new Array(w.n).fill('nian'), el = Math.round(w.n * w.elite), qu = Math.round(w.n * w.quick), put = (kind, i) => { while (q[i % w.n] !== 'nian') i++; q[i % w.n] = kind; };
      for (let i = 0; i < el; i++) put('elite', w.shape === 'tide' ? Math.floor((((i / 6) | 0) + 0.6) * w.n / Math.ceil(el / 6)) + i % 6 : Math.floor((i + 0.3 + this.rng() * 0.6) * w.n / el));
      for (let i = 0; i < qu; i++) put('quick', this.rng.int(w.n));
      this.at = 0; this.ev('wave', { n: this.wave });
    }
    /* Always outside the picture and at least 180 from her */
    place(i) {
      const w = D.WAVES[this.wave - 1], r = this.rng, X = 212, Y = 440, o = {}; let x, y;
      const side = (s, h) => { x = s * (X + r() * 46); y = this.p.y - this.cy + (r() * 2 - 1) * h; };
      switch (w.shape) {
        case 'side': side(-1, 170); break;
        case 'turns': side(((i / 14) | 0) % 2 ? 1 : -1, 90); y += ((i / 14) | 0) % 4 < 2 ? -110 : 110; break;
        case 'ranks': { const s = i % 2 ? 1 : -1; side(s, 270); o.off = s * 46; o.march = 9; break; }          // they halt either side of a lane down the middle
        case 'arc': { const gap = Math.floor(this.waveT / 5) * 1.9; let a = r() * (TAU - 1.3) + 0.65 + gap; x = Math.cos(a) * (X + 24); y = Math.sin(a) * Y; break; }
        case 'cross': { const s = ((i / 6) | 0) % 2 ? 1 : -1; side(s, 60); y -= 150; o.march = 5; o.mx = -s * 0.86; o.my = 0.5; break; }
        case 'tide': { if (i % 45 === 0 || this.tide === undefined) this.tide = r() * TAU; const a = this.tide + (r() - 0.5) * 1.5; x = Math.cos(a) * (X + 30 + r() * 40); y = Math.sin(a) * (Y - 60 + r() * 60); if (Math.abs(x) < X && Math.abs(y) < Y) { if (Math.abs(y) > 330) y = Math.sign(y) * Y; else x = (x < 0 ? -1 : 1) * (X + r() * 40); } break; }
        default: side(i % 2 ? 1 : -1, 250);
      }
      x += this.cx; y += this.cy; const dx = x - this.p.x, dy = y - this.p.y, d = Math.hypot(dx, dy) || 1; if (d < 180) { x = this.p.x + dx / d * 180; y = this.p.y + dy / d * 180; }
      return [x, y, o];
    }
    enter() { const kind = this.queue[this.at], [x, y, o] = this.place(this.at); this.at++; this.sent++; this.spawn(kind, x, y, o); }
    stepWaves(dt) {
      if (this.free) return; const w = D.WAVES[this.wave - 1]; this.waveT += dt; this.acc += w.rate * dt;
      while (this.acc >= 1) { this.acc--; if (this.at < w.n) { if (this.foes.length >= D.MAX_FOES) { this.acc = 1; break; } this.enter(); } }
      if (this.at >= w.n && this.foes.length <= w.n * D.NEXT_AT && this.wave > this.waves) { if (this.wave < D.WAVES.length) { this.waves = this.wave; this.nextWave(); } else if (!this.foes.length) this.waves = this.wave; }
    }

    stepFoes(dt) {
      const F = this.foes, p = this.p, N = this.next, H = this.head, W = this.whirl;
      for (let i = 0; i < F.length; i++) {
        const e = F[i]; if (e.dead) continue; const T = D.FOES[e.type];
        if (e.burn > 0) { e.burn -= dt; if (this.t >= e.burnAt) { e.burnAt += 0.5; this.hurtFoe(e, D.FIRE.burn * 0.5 * e.burnK, false, 'fire'); if (e.dead) continue; } }
        let tx = p.x + e.off - e.x, ty = p.y - e.y; const near = tx * tx + ty * ty;
        if (e.march > 0) { e.march -= dt; if (e.mx || e.my) { tx = e.mx; ty = e.my; if (near < 8100) e.march = 0; } if (e.march <= 0) { e.off = 0; e.mx = e.my = 0; } }
        const d = Math.sqrt(tx * tx + ty * ty) || 1, v = e.still ? 0 : T.speed * Math.min(1, e.off ? d / 10 : 1); let mx = tx / d * v * dt, my = ty / d * v * dt;
        if (W && T !== D.FOES.king) { const wx = W.x - e.x, wy = W.y - e.y, wd = Math.sqrt(wx * wx + wy * wy) || 1; if (wd < W.r + e.r && wd > 6) { const s = Math.min(wd, D.VORTEX.pull * dt); mx = wx / wd * s; my = wy / wd * s; } }
        if (e.kx || e.ky) { const k = Math.min(1, dt * 12); mx += e.kx * k; my += e.ky * k; e.kx -= e.kx * k; e.ky -= e.ky * k; if (Math.abs(e.kx) + Math.abs(e.ky) < 0.05) e.kx = e.ky = 0; }
        // Shoulder to shoulder: half of them make room each step
        if (((i + this.tick) & 1) === 0) {
          let sx = 0, sy = 0; const q = e.r + 9;
          for (let cy = cell(e.y - q), y1 = cell(e.y + q); cy <= y1; cy++) for (let cx = cell(e.x - q), x1 = cell(e.x + q); cx <= x1; cx++) for (let j = H[cy * COLS + cx]; j >= 0; j = N[j]) {
            if (j === i) continue; const o = F[j], ox = e.x - o.x, oy = e.y - o.y, m = (e.r + o.r) * 0.92, q2 = ox * ox + oy * oy; if (q2 >= m * m || o.dead) continue;
            const od = Math.sqrt(q2) || 0.01, s = (m - od) / m * (o.r / e.r); sx += (q2 ? ox / od : (e.id & 1 ? 1 : -1)) * s; sy += (q2 ? oy / od : 0.3) * s;
          }
          const l = Math.sqrt(sx * sx + sy * sy); if (l > 0) { const s = Math.min(1.5, l * 2.4) / l; mx += sx * s; my += sy * s; }
        }
        e.x += mx; e.y += my;
        // Against her: it stops at her edge and bites
        const dx = e.x - p.x, dy = e.y - p.y, r = D.PLAYER.r + e.r, q = dx * dx + dy * dy;
        if (q < r * r) { this.hurt(T.hit); const l = Math.sqrt(q) || 1, m = r - 2; if (l < m && !e.still) { e.x = p.x + dx / l * m; e.y = p.y + dy / l * m; } }
      }
    }
    push(e, x, y, far) { const k = far * D.FOES[e.type].knock, d = Math.hypot(x, y) || 1; e.kx += x / d * k; e.ky += y / d * k; }

    /* ---- damage ---- */
    /* direct: can be critical. by: what the report counts it under */
    hurtFoe(e, dmg, direct, by) {
      if (e.dead) return false; let big = false; if (direct && this.rng() < this.crit) { dmg *= D.CRIT.times; big = true; }
      dmg = Math.max(1, Math.round(dmg)); this.dealt[by] = (this.dealt[by] || 0) + Math.min(dmg, e.hp); e.hp -= dmg; e.hurt = this.t; this.ev('hit', { x: e.x, y: e.y - e.r, n: dmg, big, soft: !direct });
      if (e.hp > 0) return false; this.kill(e); return true;
    }
    kill(e) {
      const T = D.FOES[e.type]; e.dead = true; this.kills++; this.score += T.score; this.streak++; this.streakT = D.STREAK; this.bestStreak = Math.max(this.bestStreak, this.streak); if (e.type === 'elite') this.elites++;
      this.energy = Math.min(D.ULT.cost, this.energy + T.energy); this.xp += T.xp; this.ev('kill', { x: e.x, y: e.y, r: e.r, type: e.type, id: e.id });
      const luck = this.pass('envelope'); if (luck && this.rng() < luck) this.heal(2);
      if (this.kills % D.BAG.every === 0) this.bags.push({ x: clamp(e.x, -D.YARD.w, D.YARD.w), y: clamp(e.y, -D.YARD.h, D.YARD.h), t: 0, n: D.BAG.coins * (1 + this.pass('wealth')) });
    }
    heal(n) { const p = this.p, was = p.hp; p.hp = Math.min(p.max, p.hp + n); if (p.hp > was) this.ev('heal', { n: p.hp - was }); return n - (p.hp - was); }
    hurt(n) {
      const p = this.p; if (p.inv > 0 || this.phase !== 'play' || this.safe) return false; n = Math.max(1, Math.round(n * (1 - this.guard))); p.hp = Math.max(0, p.hp - n); p.inv = D.PLAYER.inv; this.ev('hurt', { n, x: p.x, y: p.y }); return true;
    }
    /* Marks on the ground that strike once when their time is up. lane: x, y, a, len, w. circle: x, y, r */
    warn(h) { h.t = 0; this.hazards.push(h); this.ev('warn', { kind: h.kind }); return h; }
    stepHazards(dt) {
      const p = this.p; for (const h of this.hazards) { h.t += dt; if (h.t < h.wait) continue; h.out = true; let in_; if (h.kind === 'lane') { const dx = p.x - h.x, dy = p.y - h.y, c = Math.cos(h.a), s = Math.sin(h.a), u = dx * c + dy * s; in_ = u > 0 && u < h.len && Math.abs(dy * c - dx * s) < h.w / 2; } else in_ = Math.hypot(p.x - h.x, p.y - h.y) < h.r; this.ev('strike', h); if (in_) this.hurt(h.dmg); }
      this.hazards = this.hazards.filter((h) => !h.out);
    }

    /* ---- weapons ---- one timer each. With nobody in sight a weapon waits, loaded. */
    gain(id, main) { const w = { id, lv: 1, main: !!main, cd: 0, a: -Math.PI / 2, t: 0, orbs: [] }; this.weapons.push(w); return w; }
    has(id) { return this.weapons.find((w) => w.id === id); }
    power(w) { return w.main ? 1 : D.SUB.power; }
    stepWeapons(dt) {
      for (const w of this.weapons) { if (w.id === 'fire') { this.stepFire(w, dt); continue; } w.cd -= dt; if (w.cd <= 0) { if (this[w.id](w)) w.cd = D[w.id.toUpperCase()].every * this.wait; else w.cd = 0; } }
      this.stepShots(dt); this.stepBombs(dt);
    }
    stepFire(w, dt) {
      const T = D.FIRE, k = w.lv - 1, n = T.n[k], p = this.p, r = T.r * this.wide; w.t += dt; w.a += TAU / (T.turn[k] * this.wait) * dt;
      const R = (w.lv >= 5 ? PN.lerp(T.R, T.far, 0.5 - 0.5 * Math.cos(w.t / T.swing * TAU)) : T.R) * this.wide; w.orbs.length = n;
      for (let i = 0; i < n; i++) {
        const a = w.a + i / n * TAU, o = w.orbs[i] || (w.orbs[i] = {}); o.a = a; o.R = R; o.x = p.x + Math.cos(a) * R; o.y = p.y + Math.sin(a) * R; const list = this.around(o.x, o.y, r);
        for (let j = 0; j < list.length; j++) { const e = list[j]; if (this.t - e.touched < T.again) continue; e.touched = this.t; if (!this.hurtFoe(e, T.dmg * this.power(w), true, 'fire') && w.lv >= 3) { if (e.burn <= 0) e.burnAt = this.t + 0.5; e.burn = T.burnT; e.burnK = this.power(w); } this.ev('singe', { x: e.x, y: e.y }); }
      }
    }
    shoot(kind, x, y, a, speed, life, dmg, pierce, r, by) { const s = this.spare.shots.pop() || { seen: [] }; s.seen.length = 0; s.id = ++this.ids; s.kind = kind; s.x = s.x0 = x; s.y = s.y0 = y; s.a = a; s.vx = Math.cos(a) * speed; s.vy = Math.sin(a) * speed; s.life = life; s.t = 0; s.dmg = dmg; s.pierce = pierce; s.r = r; s.by = by; s.split = 0; s.out = false; this.shots.push(s); return s; }
    charm(w) {
      const T = D.CHARM, k = w.lv - 1, p = this.p, e = this.nearest(T.speed * T.life); if (!e) return false; const n = T.n[k] + this.pass('pouch'), a = Math.atan2(e.y - p.y, e.x - p.x); this.aim.x = Math.cos(a); this.aim.y = Math.sin(a);
      for (let i = 0; i < n; i++) { const s = this.shoot('charm', p.x, p.y, a + (i - (n - 1) / 2) * T.fan, T.speed, T.life, T.dmg * this.power(w), T.pierce[k] + this.pass('seal'), T.r * this.wide, 'charm'); if (w.lv >= 5) s.split = T.split * this.power(w); }
      this.ev('charm', { x: p.x, y: p.y, a, n }); return true;
    }
    stepShots(dt) {
      const born = [];
      for (const s of this.shots) {
        s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; const list = this.around(s.x, s.y, s.r); if (list.length > 1) list.sort((a, b) => a.id - b.id);
        for (let j = 0; j < list.length; j++) {
          const e = list[j]; if (s.seen.includes(e.id)) continue; s.seen.push(e.id); this.hurtFoe(e, s.dmg, true, s.by); this.ev('stick', { x: s.x, y: s.y, a: s.a, kind: s.kind });
          if (--s.pierce < 0) { s.out = true; if (s.split) for (const q of [-0.6, 0.6]) born.push([s, q, e.id]); break; }
        }
        if (s.t >= s.life) s.out = true;
      }
      for (const [s, q, id] of born) { const c = this.shoot('slip', s.x, s.y, s.a + q, D.CHARM.speed, 0.5, s.split, 0, s.r, 'charm'); c.seen.push(id); }
      let n = 0; for (const s of this.shots) if (s.out) this.spare.shots.push(s); else this.shots[n++] = s; this.shots.length = n;
    }
    cracker(w) {
      const T = D.CRACKER, k = w.lv - 1, p = this.p, list = this.packed(T.range); if (!list.length) return false; const n = T.n[k] + this.pass('pouch'), took = [];
      for (let i = 0; i < n; i++) { const c = list.find((q) => took.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > 88)) || list[i % list.length]; took.push(c); this.bombs.push({ x0: p.x, y0: p.y, x: c.x, y: c.y, t: 0, wait: T.delay[k], r: T.r * this.wide, dmg: T.dmg * this.power(w), k: this.power(w), lv: w.lv }); }
      this.aim.x = took[0].x - p.x; this.aim.y = took[0].y - p.y; const l = Math.hypot(this.aim.x, this.aim.y) || 1; this.aim.x /= l; this.aim.y /= l; this.ev('toss', { n }); return true;
    }
    stepBombs(dt) {
      const T = D.CRACKER;
      for (const b of this.bombs) {
        b.t += dt; if (b.t < b.wait) continue; b.out = true; const list = this.around(b.x, b.y, b.r).slice().sort((a, c) => a.id - c.id), fell = []; this.ev('burst', { x: b.x, y: b.y, r: b.r });
        for (const e of list) if (this.hurtFoe(e, b.dmg, true, 'cracker')) fell.push(e.x, e.y);
        if (b.lv >= 3) { const a0 = this.rng() * TAU; for (let i = 0; i < T.frags; i++) { const s = this.shoot('frag', b.x, b.y, a0 + i / T.frags * TAU, 260, 0.38, T.frag * b.k, 0, 4, 'cracker'); for (const e of list) s.seen.push(e.id); } }
        // Only what the string itself felled may go off again, and that second bang starts no third
        if (b.lv >= 5) for (let i = 0; i < fell.length; i += 2) if (this.rng() < T.chance) { this.ev('burst', { x: fell[i], y: fell[i + 1], r: T.r2 * this.wide, small: true }); for (const e of this.around(fell[i], fell[i + 1], T.r2 * this.wide).slice()) this.hurtFoe(e, T.dmg2 * b.k, true, 'cracker'); }
      }
      this.bombs = this.bombs.filter((b) => !b.out);
    }

    /* ---- the four moves ---- each returns whether it went off; only then does it cost anything */
    can(id) { if (this.phase !== 'play') return false; return id === 'ult' ? this.energy >= D.ULT.cost : this.cd[id] <= 0 && !(id === 'dash' && this.dashing); }
    dash() {
      if (!this.can('dash')) return false; const p = this.p, i = this.input, l = Math.hypot(i.x, i.y); if (l > 0.08) { p.ax = i.x / l; p.ay = i.y / l; }
      const x = clamp(p.x + p.ax * D.DASH.len, -D.YARD.w, D.YARD.w), y = clamp(p.y + p.ay * D.DASH.len, -D.YARD.h, D.YARD.h);
      this.dashing = { x0: p.x, y0: p.y, x, y, t: 0 }; p.inv = Math.max(p.inv, D.DASH.inv); this.cd.dash = D.DASH.cd; this.dashes++; this.ev('dash', { x: p.x, y: p.y, x1: x, y1: y }); return true;
    }
    /* a: direction she drags to, or nothing for the nearest one */
    cannon(a) {
      if (!this.can('cannon')) return false; const p = this.p, T = D.CANNON; if (a === undefined || a === null) { const e = this.nearest(500); if (!e) return false; a = Math.atan2(e.y - p.y, e.x - p.x); }
      const c = Math.cos(a), s = Math.sin(a), w = T.w / 2; this.cd.cannon = T.cd; this.ev('cannon', { x: p.x, y: p.y, a });
      for (const e of this.around(p.x + c * T.len / 2, p.y + s * T.len / 2, T.len / 2 + w).slice()) { const dx = e.x - p.x, dy = e.y - p.y, u = dx * c + dy * s; if (u < -e.r || u > T.len + e.r || Math.abs(dy * c - dx * s) > w + e.r) continue; if (!this.hurtFoe(e, T.dmg, true, 'cannon')) this.push(e, c, s, T.push); }
      return true;
    }
    /* at: { x, y } from her, or nothing for the fullest place in reach */
    vortex(at) {
      if (!this.can('vortex')) return false; const p = this.p, T = D.VORTEX; let x, y;
      if (at) { const d = Math.hypot(at.x, at.y) || 1, k = Math.min(1, T.range / d); x = p.x + at.x * k; y = p.y + at.y * k; } else { const c = this.packed(T.range)[0]; if (!c) return false; x = c.x; y = c.y; }
      this.whirl = { x, y, r: T.r, t: 0 }; this.cd.vortex = T.cd; this.ev('vortex', { x, y }); return true;
    }
    ult() {
      if (!this.can('ult')) return false; const p = this.p, T = D.ULT, list = this.around(p.x, p.y, T.r).slice(); if (!list.length) return false; this.energy = 0; this.ev('ult', { x: p.x, y: p.y, r: T.r, id: this.main.id });
      for (const e of list) if (!this.hurtFoe(e, T.dmg, true, 'ult')) this.push(e, e.x - p.x, e.y - p.y, T.push); return true;
    }

    /* ---- levels ---- the night stands still while a card is chosen */
    get slots() { return D.SUB.slots.filter((l) => this.level >= l).length; }
    get subs() { return this.weapons.length - 1; }
    levelUp() { this.xp -= D.need(this.level); this.level++; if (!this.firstUp) this.firstUp = this.t; this.phase = 'levelup'; this.deal(); this.ev('levelup', { n: this.level }); }
    deal() { this.offer = { id: ++this.offers, level: this.level, cards: this.draw([], 3) }; }
    fits(id) { const f = D.PASSIVES[id].fits; return !f || f.some((w) => this.has(w)) || id === D.WEAPONS[this.main.id].recipe; }
    /* Everything that could be on a card now, by kind */
    pool(skip) {
      const no = (k) => this.banned[k] || skip.includes(k), m = this.main, o = { main: [], sub: [], passive: [] }, kinds = Object.keys(this.passives).length;
      if (m.lv < 5 && !no(m.id)) o.main.push({ kind: 'main', id: m.id, lv: m.lv + 1 });
      if (this.level >= D.SUB.slots[0]) { for (let i = 1; i < this.weapons.length; i++) { const w = this.weapons[i]; if (w.lv < 5 && !no(w.id)) o.sub.push({ kind: 'sub', id: w.id, lv: w.lv + 1 }); } if (this.subs < this.slots) for (const id in D.WEAPONS) if (D.WEAPONS[id].ready && !this.has(id) && !no(id)) o.sub.push({ kind: 'sub', id, lv: 1 }); }
      for (const id in D.PASSIVES) { const lv = this.passives[id] || 0; if (lv < D.PASSIVE_MAX && (lv || kinds < D.PASSIVE_SLOTS) && this.fits(id) && !no(id)) o.passive.push({ kind: 'passive', id, lv: lv + 1 }); }
      return o;
    }
    draw(kept, n) {
      const cards = kept.slice(), skip = cards.map((c) => c.id), add = (c) => { cards.push(c); skip.push(c.id); }, room = () => cards.length < n, any = (a) => a[this.rng.int(a.length)];
      // Promises first: her own weapon early on, a helper for an empty slot, the last empty slot for the missing half of her pair
      let P = this.pool(skip); if (room() && this.level <= 4 && P.main.length) add(P.main[0]);
      if (room() && this.level >= D.SUB.slots[0] && this.subs < this.slots && !cards.some((c) => c.kind === 'sub' && c.lv === 1)) { const f = this.pool(skip).sub.filter((c) => c.lv === 1); if (f.length) add(any(f)); }
      const recipe = D.WEAPONS[this.main.id].recipe; if (room() && Object.keys(this.passives).length === D.PASSIVE_SLOTS - 1 && !this.passives[recipe] && !skip.includes(recipe)) add({ kind: 'passive', id: recipe, lv: 1 });
      while (room()) {
        P = this.pool(skip); const kinds = (this.level <= 4 ? ['passive'] : ['main', 'sub', 'passive']).filter((k) => P[k].length); if (!kinds.length) break;
        let r = this.rng() * kinds.reduce((s, k) => s + D.DRAW[k], 0), kind = kinds[kinds.length - 1]; for (const k of kinds) { r -= D.DRAW[k]; if (r < 0) { kind = k; break; } } add(any(P[kind]));
      }
      for (const id in D.FILL) if (room() && !skip.includes(id)) add({ kind: 'fill', id, lv: 0 });
      return cards;
    }
    /* token: the offer the player was looking at. A second tap on a spent offer does nothing. */
    choose(i, token) {
      const o = this.offer, p = this.p; if (this.phase !== 'levelup' || !o || (token !== undefined && token !== o.id) || !o.cards[i]) return false; const c = o.cards[i]; this.offer = null;
      if (c.kind === 'main') this.main.lv = c.lv; else if (c.kind === 'sub') { const w = this.has(c.id); if (w) w.lv = c.lv; else this.gain(c.id); } else if (c.kind === 'passive') { this.passives[c.id] = c.lv; if (c.id === 'peach') { p.max += D.PASSIVES.peach.each; p.hp += D.PASSIVES.peach.each; } } else if (c.id === 'heal') this.coins += this.heal(D.FILL.heal.n); else if (c.id === 'coin') this.coins += D.FILL.coin.n; else { const over = Math.max(0, this.energy + D.FILL.energy.n - D.ULT.cost); this.energy = Math.min(D.ULT.cost, this.energy + D.FILL.energy.n); this.coins += over; }
      this.ev('picked', { id: c.id, kind: c.kind, lv: c.lv }); if (this.xp >= D.need(this.level)) this.levelUp(); else this.phase = 'play'; return true;
    }
    redraw(token) { if (this.phase !== 'levelup' || this.again <= 0 || (token !== undefined && token !== this.offer.id)) return false; this.again--; this.deal(); return true; }
    canBan(c) { return this.bans > 0 && c.kind !== 'main' && c.kind !== 'fill' && c.id !== D.WEAPONS[this.main.id].recipe; }
    ban(i, token) {
      const o = this.offer; if (this.phase !== 'levelup' || !o || (token !== undefined && token !== o.id)) return false; const c = o.cards[i]; if (!c || !this.canBan(c)) return false; this.bans--; this.banned[c.id] = 1;
      const kept = o.cards.filter((q) => q !== c), all = this.draw(kept, 3), fresh = all.find((q) => !kept.includes(q)); kept.splice(i, 0, fresh); this.offer = { id: ++this.offers, level: o.level, cards: kept }; return true;
    }

    /* ---- one step ---- */
    step() {
      if (this.phase !== 'play') return; const dt = DT, p = this.p, i = this.input; this.t += dt; this.tick++;
      const l = Math.hypot(i.x, i.y), k = l > 1 ? 1 / l : 1; p.moving = l > 0.08; if (p.moving) { p.ax = i.x / l; p.ay = i.y / l; if (Math.abs(p.ax) > 0.2) p.face = p.ax < 0 ? -1 : 1; }
      if (this.dashing) { const d = this.dashing; d.t = Math.min(1, d.t + dt / D.DASH.time); p.x = PN.lerp(d.x0, d.x, d.t); p.y = PN.lerp(d.y0, d.y, d.t); if (d.t >= 1) this.dashing = null; } else if (p.moving) { p.x = clamp(p.x + i.x * k * this.speed * dt, -D.YARD.w, D.YARD.w); p.y = clamp(p.y + i.y * k * this.speed * dt, -D.YARD.h, D.YARD.h); }
      [this.cx, this.cy] = PN.camera2(p.x, p.y, 350); p.inv = Math.max(0, p.inv - dt); for (const c in this.cd) this.cd[c] = Math.max(0, this.cd[c] - dt); this.energy = Math.min(D.ULT.cost, this.energy + D.ULT.idle * dt); if ((this.streakT -= dt) <= 0) this.streak = 0;
      this.sweep(); this.stepWaves(dt); this.rebuild(); this.stepWeapons(dt); if (this.whirl && (this.whirl.t += dt) >= D.VORTEX.time) this.whirl = null; this.stepFoes(dt); this.stepHazards(dt);
      for (const b of this.bags) { b.t += dt; if (b.t > D.BAG.life || (b.t > 0.35 && Math.hypot(b.x - p.x, b.y - p.y) < this.reach)) { b.out = true; this.coins += b.n; this.ev('coin', { x: b.x, y: b.y, n: Math.round(b.n) }); } } this.bags = this.bags.filter((b) => !b.out);
      // Losing comes before winning, and both before a level
      if (p.hp <= 0) this.end('lost'); else if (!this.free && this.left <= 0) this.end('won'); else if (this.xp >= D.need(this.level) && !this.calm) this.levelUp();
    }
    end(how) { this.phase = how; if (how === 'won') this.waves = this.wave; for (const b of this.bags) this.coins += b.n; this.bags.length = 0; this.coins = Math.floor(this.coins); this.ev(how); }
    /* The few numbers that must match when two nights were the same */
    digest() { let h = 17; const mix = (v) => { h = (Math.imul(h, 31) + Math.round(v * 100)) | 0; }; for (const e of this.foes) if (!e.dead) { mix(e.x); mix(e.y); mix(e.hp); } mix(this.p.x); mix(this.p.y); for (const c in this.cd) mix(this.cd[c]); return { t: +this.t.toFixed(3), hp: this.p.hp, kills: this.kills, energy: +this.energy.toFixed(3), score: this.score, level: this.level, foes: this.alive, hash: h }; }
  };
})();
