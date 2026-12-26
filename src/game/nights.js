/* The tasks, surprises, couplets and boss tricks of data/nights.js. Same rules as sim.js: no DOM, and every
   random choice comes from the night's own generator. These are methods of PN.Sim, kept apart to stay readable. */
(function () {
  'use strict';
  const PN = globalThis.PN, { clamp, TAU } = PN, HALF = PN.HALF;
  /* The chair walks only while she is near. Beasts pressing on it wear it down; it then rests for a moment and goes on. */
  const NEAR = 215, CHAIR_V = 92, CHAIR_HP = 100, CHAIR_REST = 6;
  /* A vigil fire burns for this long untouched, and faster with beasts on it. Stepping close feeds it. */
  const FUEL = 22, FEED_R = 66, SNUFF = 0.0045;
  const GOLD_MAX = 5, GOLD_OUT = 6, GOLD_SLOW = 0.04, TOUCH = 46, ALTAR_R = 78;
  const LURE = 230, FEVER = 8, THIEF_TIME = 16, ARMOUR = 3, ARMOUR_TIME = 20;
  /* What her own hand set off. Only this cracks a boss's golden shell. */
  const BY_HAND = { string: 1, dash: 1, vortex: 1, collapse: 1, ult: 1, relic: 1 };

  // Copied as descriptors, so that getters stay getters
  Object.defineProperties(PN.Sim.prototype, Object.getOwnPropertyDescriptors({
    /* ---- the task ---- */
    setGoal(kind) {
      if (!kind) { this.goal = null; return; }
      const g = this.goal = { kind, n: 0, need: PN.GOALS[kind].need, done: false, t: 0, tick: 0, lures: [] };
      if (kind === 'escort') { const [x, y] = PN.ROUTE[0]; Object.assign(g, { x, y, leg: 1, hp: CHAIR_HP, top: CHAIR_HP, wait: 0, rest: 0, moving: 0, face: 1, bell: 1 }); g.lures.push(g); }
      else if (kind === 'lamps') { g.lamps = PN.VIGIL.map(([x, y]) => ({ x, y, fuel: 0 })); }
      else if (kind === 'gold') { g.items = []; g.carry = 0; g.next = 0; for (let i = 0; i < GOLD_OUT; i++) this.layGold(g); }
      else if (kind === 'figure') { g.at = 0; g.pts = PN.FIGURES[0]; }
    },
    layGold(g) { for (let i = 0; i < 30; i++) { const a = this.rng() * TAU, d = this.rng.range(300, 640), x = Math.cos(a) * d, y = Math.sin(a) * d; if (Math.abs(x) < HALF - 50 && Math.abs(y) < HALF - 50 && !g.items.some((q) => Math.hypot(q.x - x, q.y - y) < 130)) { g.items.push({ x, y, age: 0 }); return; } } },
    /* Where the task wants her next. The picture points there, and bots go there. */
    get target() {
      const g = this.goal, p = this.p; if (!g || g.done) return null;
      if (g.kind === 'escort') return g;
      if (g.kind === 'lamps') { let b = null, bs = 1e9; for (const q of g.lamps) { const s = q.fuel * 900 + Math.hypot(q.x - p.x, q.y - p.y) * 0.5; if (q.fuel < 0.72 && s < bs) { bs = s; b = q; } } return b; }
      if (g.kind === 'gold') { if (g.carry >= GOLD_MAX || (g.carry && g.n + g.carry >= g.need) || (g.carry && !g.items.length)) return { x: 0, y: 0 }; let b = null, bd = 1e9; for (const q of g.items) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } return b; }
      const q = g.pts[g.at]; return { x: q[0], y: q[1] };
    },
    stepGoal(dt) {
      const g = this.goal, p = this.p; if (!g) return; g.t += dt; const lv = 1 + this.level * 0.06;
      if (g.kind === 'lamps') {
        let lit = 0; if ((g.tick -= dt) <= 0) g.tick += 0.5; const beat = g.tick > 0.5 - dt * 1.01; g.lures.length = 0;
        for (const q of g.lamps) {
          if (!g.done) { if (q.fuel > 0) { if (beat) q.mob = Math.min(12, this.around(q.x, q.y, 40).length); q.fuel -= dt * (1 / FUEL + (q.mob || 0) * SNUFF); g.lures.push(q); if (q.fuel <= 0) { q.fuel = 0; this.ev('lampout', { x: q.x, y: q.y }); } }
            if (q.fuel < 0.85 && Math.hypot(p.x - q.x, p.y - q.y) < FEED_R) { const low = q.fuel < 0.6; q.fuel = 1; if (low) { this.blast(q.x, q.y, 150 * this.wide, 34 * lv, 300, 'relic'); this.ev('lamplit', { x: q.x, y: q.y, r: 150 }); } } }
          if (q.fuel > 0) { lit++; if (beat) this.blast(q.x, q.y, 92 * this.wide, 11 * lv, 40, 'fountain'); }
        }
        if (g.done) return; g.lit = lit; g.n += dt * (lit === 4 ? 1 : lit === 3 ? 0.5 : 0); if (g.n >= g.need) this.goalDone(0, 0);
        return;
      }
      if (g.done) { if (g.kind === 'escort') g.moving = 0; return; }
      if (g.kind === 'escort') {
        if (g.rest > 0) { g.moving = 0; if ((g.rest -= dt) <= 0) { g.hp = CHAIR_HP * 0.6; this.ev('chairup', { x: g.x, y: g.y }); } return; }
        if ((g.tick -= dt) <= 0) { g.tick = 0.25; const n = this.around(g.x, g.y - 10, 34).length; g.hp = n > 2 ? g.hp - Math.min(11, n) * 0.25 : Math.min(CHAIR_HP, g.hp + 1.5); if (g.hp <= 0) { g.hp = 0; g.rest = CHAIR_REST; this.ev('chairdown', { x: g.x, y: g.y }); return; } }
        // Its bell keeps shoving the crowd aside, a little
        if ((g.bell -= dt) <= 0) { g.bell = 1.3; this.blast(g.x, g.y, 100, 10 * lv, 330, 'gong'); this.ev('bell', { x: g.x, y: g.y, r: 100 }); }
        const near = Math.hypot(p.x - g.x, p.y - g.y) < NEAR; g.near = near; if (g.wait > 0) { g.wait -= dt; g.moving = 0; return; } if (!near) { g.moving = 0; return; }
        const [tx, ty] = PN.ROUTE[g.leg], dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, CHAIR_V * dt); g.x += dx / d * s; g.y += dy / d * s; g.moving = 1; if (Math.abs(dx) > 8) g.face = Math.sign(dx);
        if (d <= s + 0.5) { g.n++; g.leg++; g.wait = 1.1; if (g.n >= g.need) this.goalDone(g.x, g.y); else this.grace(g.x, g.y); }
      } else if (g.kind === 'gold') {
        for (const q of g.items) { q.age += dt; if (g.carry < GOLD_MAX && q.age > 0.5 && Math.hypot(p.x - q.x, p.y - q.y) < TOUCH) { q.out = true; g.carry++; this.ev('pickup', { x: q.x, y: q.y, n: g.carry }); } } g.items = g.items.filter((q) => !q.out);
        if (g.items.length < GOLD_OUT && (g.next -= dt) <= 0) { g.next = 1.2; this.layGold(g); }
        if (g.carry && Math.hypot(p.x, p.y) < ALTAR_R) {
          // One ingot pops. Five shake the yard.
          const n = g.carry; g.carry = 0; g.n = Math.min(g.need, g.n + n); this.purse += n; const r = 95 + n * 21; this.blast(0, 0, r, (30 + 22 * n) * lv, 430, 'relic'); this.ev('offering', { x: 0, y: 0, n, r });
          if (n > 2) for (let i = 0; i < n * 2; i++) this.after(0.12 + i * 0.05, () => { const a = i / (n * 2) * TAU, x = Math.cos(a) * r * 1.35, y = Math.sin(a) * r * 1.35; this.blast(x, y, 74, 24 * n * lv, 160, 'bomb'); this.ev('boom', { x, y, r: 74, kind: 'ult' }); });
          for (let i = 0; i < n * 2; i++) this.drop('coin', this.rng.range(-130, 130), this.rng.range(-130, 130), 5 + this.level * 1.2); if (g.n >= g.need) this.goalDone(0, 0);
        }
      } else if (g.kind === 'figure') {
        const q = g.pts[g.at]; if (Math.hypot(p.x - q[0], p.y - q[1]) < TOUCH + 8) {
          g.at++; this.blast(q[0], q[1], 120 * this.wide, 30 * lv, 260, 'relic'); this.ev('node', { x: q[0], y: q[1], i: g.at });
          if (g.at === g.pts.length) {
            const pts = g.pts, R = Math.hypot(pts[0][0], pts[0][1]), was = this.kills; for (const e of this.around(0, 0, R * 0.9).slice()) this.hurtFoe(e, 120 * lv, 0, 0, 300, 'relic'); this.ev('figure', { x: 0, y: 0, poly: pts.map(([x, y]) => ({ x, y })), r: Math.min(260, R * 0.7), n: this.kills - was });
            g.n++; g.at = 0; if (g.n >= g.need) { this.goalDone(0, 0); return; } g.pts = PN.FIGURES[g.n];
          }
        }
        // The lines already drawn burn whatever crosses them
        if ((g.tick -= dt) <= 0) { g.tick = 0.22; for (let i = 1; i < g.at; i++) { const a = g.pts[i - 1], b = g.pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 52); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; this.blast(PN.lerp(a[0], b[0], u), PN.lerp(a[1], b[1], u), 27, 9 * lv, 30, 'wheel'); } } }
      }
    },
    /* A stop on the way: a small blessing */
    grace(x, y) { this.blast(x, y, 195, 60 * (1 + this.level * 0.06), 420, 'relic'); this.p.hp = Math.min(this.p.max, this.p.hp + 10); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; this.drop('coin', x + Math.cos(a) * 80, y + Math.sin(a) * 70, 5 + this.level); } this.ev('grace', { x, y, r: 195, n: this.goal.n }); },
    /* The task is done: health, lucky money, a free choice of upgrade, and heaven joins in */
    goalDone(x, y) {
      const g = this.goal; g.done = true; g.carry = 0; g.lures.length = 0; this.goals = (this.goals || 0) + 1; this.purse += 40; this.p.hp = Math.min(this.p.max, this.p.hp + 35); if (g.lamps) for (const q of g.lamps) q.fuel = 1; this.ev('goaldone', { x, y, kind: g.kind }); this.offer();
      const lv = 1 + this.level * 0.06; for (let i = 0; i < 40; i++) this.after(0.2 + i * 0.07, () => { const e = this.pick(620, 4); if (!e) return; const bx = e.x, by = e.y, r = 82 * this.wide; this.ev('fall', { x: bx, y: by }); this.after(0.24, () => { this.blast(bx, by, r, 58 * lv, 160, 'bomb'); this.ev('boom', { x: bx, y: by, r, kind: 'ult' }); }); });
    },
    /* A hit makes her drop one ingot at her feet */
    fumble() { const g = this.goal, p = this.p; if (!g || g.kind !== 'gold' || !g.carry) return; g.carry--; const a = this.rng() * TAU; g.items.push({ x: clamp(p.x + Math.cos(a) * 90, -HALF + 40, HALF - 40), y: clamp(p.y + Math.sin(a) * 90, -HALF + 40, HALF - 40), age: 0 }); this.ev('fumble', { x: p.x, y: p.y }); },
    get burden() { const g = this.goal; return g && g.carry ? 1 - GOLD_SLOW * g.carry : 1; },

    /* ---- what turns up ---- */
    stepSurprise(dt) {
      if (this.bag && this.luck < this.bag.length && this.progress >= PN.SURPRISE_AT[this.luck] && !this.boss) this.surprise(this.bag[this.luck++]);
      if (this.fever > 0) { this.fever -= dt; this.stringCd = Math.min(this.stringCd, 0.7); this.dashCd = Math.min(this.dashCd, 0.55); this.vortexCd = Math.min(this.vortexCd, 0.9); if (this.fever <= 0) this.ev('feverend', {}); }
    },
    fillBag() { const b = PN.SURPRISES.slice(); this.luck = 0; for (let i = b.length - 1; i > 0; i--) { const j = this.rng.int(i + 1), q = b[i]; b[i] = b[j]; b[j] = q; } this.bag = b.slice(0, PN.SURPRISE_AT.length); },
    surprise(kind) {
      const p = this.p; this.ev('surprise', { kind });
      if (kind === 'fever') { this.fever = FEVER; this.stringCd = this.dashCd = this.vortexCd = 0; }
      else if (kind === 'thief') { const a = this.rng() * TAU; this.spawn('thief', clamp(p.x + Math.cos(a) * 260, -HALF + 80, HALF - 80), clamp(p.y + Math.sin(a) * 260, -HALF + 80, HALF - 80), { bold: true, mode: 'flee', mt: THIEF_TIME, drip: 1 }); }
      else if (kind === 'siege') for (let i = 0; i < 84; i++) { const a = i / 84 * TAU, d = 300 + (i % 2) * 34; this.after(0.5 + (i % 12) * 0.03, () => this.join('little', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, { bold: true, siege: 6 })); }
      else {
        // A column marches straight across, rank by rank, drums in the middle of it
        const side = this.rng() < 0.5 ? 1 : -1, flat = this.rng() < 0.5, at = clamp(flat ? p.y : p.x, -HALF + 130, HALF - 130), ax = flat ? side : 0, ay = flat ? 0 : side; this.lane = { x: flat ? 0 : at, y: flat ? at : 0, ax, ay, t: 1.6 };
        for (let r = 0; r < 14; r++) this.after(1.6 + r * 0.3, () => { for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 34, type = r % 5 === 2 && (i === 2 || i === 3) ? 'drum' : 'little'; this.join(type, flat ? -side * HALF : at + o, flat ? at + o : -side * HALF, { bold: true, mode: 'march', ax, ay, mt: 9 }); } });
      }
    },
    /* Extra arrivals are part of the night's count, like all others, so none come when the count is full */
    join(type, x, y, o) { if (this.state === 'play' && this.stage.total - this.sent > 0) this.spawn(type, x, y, o); },
    /* The new kinds. Returns true when it has steered the beast itself. */
    thinkNew(e, dt) {
      const p = this.p;
      if (e.type === 'drum' && e.mode !== 'march') { if ((e.beat -= dt) <= 0) { e.beat = 2.6; for (const q of this.around(e.x, e.y, 150)) if (q.r < 40) q.hurry = 1.5; this.ev('drumbeat', { x: e.x, y: e.y }); } }
      if (e.mode === 'march') { e.vx = e.ax * 128; e.vy = e.ay * 128; e.face = e.ax ? e.ax : e.face; if (e.mt < 0 || (e.age > 2 && (Math.abs(e.x + e.ax * 40) > HALF || Math.abs(e.y + e.ay * 40) > HALF))) e.mode = 'chase'; return true; }
      if (e.mode === 'flee') {
        let dx = e.x - p.x, dy = e.y - p.y; const d = Math.hypot(dx, dy) || 1, k = d < 300 ? 1 : 0.35, w = 1.7; dx /= d; dy /= d; const tx = -dy * e.side, ty = dx * e.side; dx += tx * 0.8; dy += ty * 0.8;
        // Near a wall it turns along it instead of running into the corner
        dx -= w * Math.sign(e.x) * Math.max(0, (Math.abs(e.x) - HALF + 190) / 150); dy -= w * Math.sign(e.y) * Math.max(0, (Math.abs(e.y) - HALF + 190) / 150); const l = Math.hypot(dx, dy) || 1, s = 198 * k, q = Math.min(1, dt * 6); e.vx += (dx / l * s - e.vx) * q; e.vy += (dy / l * s - e.vy) * q; if (Math.abs(e.vx) > 6) e.face = Math.sign(e.vx);
        if ((e.drip -= dt) <= 0) { e.drip = 0.9; this.drop('coin', e.x, e.y, 3 + this.level * 0.6); } if (e.mt < 0) { e.mode = 'chase'; e.spent = true; this.ev('thieftired', { x: e.x, y: e.y }); } return true;
      }
      return false;
    },
    /* Something in the yard that draws beasts to it. Half of them care. */
    lured(e) { const L = this.goal && this.goal.lures; if (!L || !L.length || e.side < 0) return null; for (let i = 0; i < L.length; i++) { const dx = L[i].x - e.x, dy = L[i].y - e.y; if (dx * dx + dy * dy < LURE * LURE) return L[i]; } return null; },
    fallenNew(e) {
      if (e.type === 'bang') {
        // The keg on its back goes off, and may set off the next one
        const x = e.x, y = e.y, r = 84 * (this.fate.bang || 1), dmg = 20 * PN.foeHp(e.lv) / this.power; this.after(0.13, () => { this.chain = this.t - (this.chainAt || -9) < 0.5 ? (this.chain || 0) + 1 : 1; this.chainAt = this.t; this.bestChain = Math.max(this.bestChain || 0, this.chain); this.blast(x, y, r, dmg, 190, 'bang'); this.ev('boom', { x, y, r, kind: 'bang', n: this.chain }); if (Math.hypot(this.p.x - x, this.p.y - y) < r * 0.6) this.hurt(PN.FOES.bang.hit * PN.foeHit(e.lv), 'bang'); });
      } else if (e.type === 'drum') { for (const q of this.around(e.x, e.y, 170)) if (q.r < 40) { q.stun = Math.max(q.stun, 1.2); q.hurry = 0; } }
      else if (e.type === 'thief' && !e.spent) { this.purse += 15; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = 24 + (i % 3) * 26; this.drop('coin', e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 6 + this.level * 1.6); } this.drop('peach', e.x, e.y, 20); this.ev('caught', { x: e.x, y: e.y }); }
    },

    /* ---- couplets ---- */
    paired(id) { return !!this.pairs[id]; },
    match() { for (const id in PN.PAIRS) { const [a, b] = PN.PAIRS[id]; if (!this.pairs[id] && (this.spells[a] || 0) >= PN.PAIR_RANK && (this.spells[b] || 0) >= PN.PAIR_RANK) { this.pairs[id] = true; this.ev('pair', { id, x: this.p.x, y: this.p.y }); if (id === 'pearl') this.dragons.push({ coil: true, cx: 0, cy: 0, a: 0, D: 0, t: 0, dur: Infinity, r: 40, dmg: 0, src: 'dragon', wave: 1, x: this.p.x, y: this.p.y, tail: [], tick: 0 }); } } },
    /* Would taking this spell complete a couplet, or is it half of one? Used by the slips. */
    pairOf(id) { for (const k in PN.PAIRS) { const i = PN.PAIRS[k].indexOf(id); if (i >= 0) return { id: k, other: PN.PAIRS[k][1 - i] }; } return null; },
    stepCoil(d, dt) {
      const p = this.p, k = this.spells.dragon || 3; d.t += dt; d.a += dt * 2.5; d.r = (36 + k * 2) * this.wide; const R = 205 + Math.sin(d.t * 1.3) * 34; d.x = p.x + Math.cos(d.a) * R; d.y = p.y + Math.sin(d.a) * R * 0.88; d.tail.unshift({ x: d.x, y: d.y }); if (d.tail.length > 46) d.tail.pop();
      if ((d.tick -= dt) <= 0) { d.tick = 0.13; const dmg = PN.SPELLS.dragon.dmg[k - 1] * 0.42; this.blast(d.x, d.y, d.r, dmg, 110, 'dragon'); const m = d.tail[24]; if (m) this.blast(m.x, m.y, d.r * 0.75, dmg * 0.5, 0, 'dragon'); }
    },

    /* ---- the great Nian's second wind ---- one new trick per night, below half health */
    rage(e) {
      e.raged = true; const m = this.stage.trick; if (!m) return; const kind = this.stage.endless ? ['ring', 'douse', 'gold', 'spiral'][(this.round - 1) % 4] : m; this.ev('rage', { x: e.x, y: e.y, kind });
      if (kind === 'gold') { e.armour = ARMOUR; e.armourT = ARMOUR_TIME; e.crackAt = -9; } else e.trick = kind; if (e.mode === 'roam' || e.mode === 'dizzy') { e.mode = 'roam'; e.mt = 0.5; }
    },
    /* Returns how much of the blow gets through */
    shell(e, src) {
      if (!e.armour) return 1; if (BY_HAND[src] && this.t - e.crackAt > 0.7) { e.crackAt = this.t; e.armour--; this.ev('shellhit', { x: e.x, y: e.y, left: e.armour }); if (!e.armour) { this.ev('shellbreak', { x: e.x, y: e.y }); this.dizzy(e, 4); return 1; } } return 0.12;
    },
    spit(e, a, v) { const x = e.x + Math.cos(a) * 44, y = e.y - 14 + Math.sin(a) * 40; this.blobs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, hit: 12 }); },
    stepTrick(e, dt) {
      if (e.mode === 'ring') {
        // Two rings of water with a gap to slip through. The second gap is elsewhere.
        if (e.mt < 1.1 && e.shot < 2 && e.mt < 1.1 - e.shot * 0.75) { const gap = this.rng() * TAU, n = 26; for (let i = 0; i < n; i++) { const a = gap + 0.55 + i / (n - 1) * (TAU - 1.1); this.spit(e, a, 172); } e.shot++; this.ev('spray', { x: e.x, y: e.y }); } if (e.mt < 0) this.dizzy(e, 1.8);
      } else if (e.mode === 'spiral') {
        if (e.mt < 3.2) { e.shot += dt * 15; while (e.shot >= 1) { e.shot--; e.spin += 0.23; for (let k = 0; k < 2; k++) this.spit(e, e.spin + k * Math.PI, 158); } } if (e.mt < 0) this.dizzy(e, 2.2);
      } else if (e.mode === 'douse' && e.mt < 0) {
        const g = this.goal; if (g && g.lamps && !g.done) for (const q of g.lamps) if (q.fuel > 0) { q.fuel = 0; this.ev('lampout', { x: q.x, y: q.y }); }
        const n = 18; for (let i = 0; i < n; i++) this.spit(e, i / n * TAU, 140); this.ev('spray', { x: e.x, y: e.y, wind: true }); this.dizzy(e, 1.6);
      }
    }
  }));
})();
