/* The rules. No DOM, canvas or sound here, so it runs in Node for tests and bots.
   Spells cast themselves. The player only steers, and calls string(), dash(), vortex() and ultimate(). */
(function () {
  'use strict';
  const PN = globalThis.PN, { clamp, TAU } = PN, FOES = PN.FOES;
  const HALF = PN.HALF = 740, CELL = 40, COLS = 40, ORG = -800;
  const STRING_CD = 6.5, DASH_CD = 4.5, DASH_TIME = 0.26, VORTEX_CD = 13, VORTEX_TIME = 2.3, MIN_STRING = 12, ULT_TIME = 3.6;
  /* Standing still in a packed crowd stops being free: no regeneration, a shorter breath after each hit, a
     smaller shove, and her wheel slowly burns down. It punishes staying, not being new: running for half a
     second ends it. Her wheel burns whatever comes close, so the crowd is
     counted out to CROWD_R beyond the wheel's edge. */
  const CROWD_R = 70, CROWD_N = 30, CROWD_EVERY = 0.25, CROWD_TIME = 2, CROWD_FREE = 0.5, STILL = 0.15, RUNNING = 0.4;
  const HURT_INV = 0.65, HURT_INV_CROWD = 0.45, SHOVE_R = 92, SHOVE_R_CROWD = 56, WHEEL_FADE = 0.012, WHEEL_MIN = 0.4;
  /* Most experience lies on the ground, so running reaches further for it and standing still reaches less.
     Peaches wait on the ground until she needs one. */
  const REACH = 80, REACH_RUN = 1.5, REACH_STILL = 0.6, PEACH_HP = 0.85;
  /* A level offers three slips. Play goes on, and the first one is taken when time runs out. */
  const OFFER_TIME = PN.OFFER_TIME = 6, OFFER_N = 3, OFFER_MAX = 2;
  /* Landmarks of a night. The giant's warning leaves time to back off; the boss is announced by progress. */
  const GIANT_WARN = 3, BOSS_WARN = 0.82, BOSS_AT = PN.BOSS_AT = 0.86, RAIN_COINS = 24, SQUAD = 10, SQUAD_LV = 2;
  /* How many monsters one hit of each kind can hurt. Without a limit a packed yard melts in seconds. */
  const CAP = PN.CAP = { rocket: 5, bomb: 13, fountain: 6, dragon: 12, sparkler: 4, wheel: 4, string: 7, ult: 4, gong: 60, dash: 14, vortex: 10, collapse: 90, pet: 14, quake: 45, relic: 60, bang: 16 };
  /* Things in the yard she sets off by stepping on them. cd: seconds until they work again */
  PN.RELICS = { drum: { cd: 22 }, stall: { cd: 24 }, bowl: { cd: 26 }, lamp: { cd: 24 } };
  const SPOTS = [[-300, -230], [300, 230], [300, -230], [-300, 230]], PLAIN = { hp: 0, power: 1, haste: 1, charge: 1, speed: 1, purse: 1, wide: 1, dash: 1, petPower: 1, pet: null };
  /* Damage from the four moves, as opposed to what casts itself */
  const HAND = { string: 1, dash: 1, vortex: 1, collapse: 1, ult: 1, relic: 1, bang: 1 };
  const cellOf = (v) => (v = ((v - ORG) / CELL) | 0, v < 0 ? 0 : v >= COLS ? COLS - 1 : v);

  PN.Sim = class {
    constructor(stage, opt) {
      opt = opt || {};
      this.stage = stage; this.rng = PN.makeRng(opt.seed || 1); this.events = []; this.state = 'play'; this.round = 1;
      const M = this.meta = Object.assign({}, PLAIN, opt.meta);   // what she trained, wears and brings along
      // The fortune she drew bends the numbers of this one night
      const Q = this.fate = Object.assign({}, PN.FATES && PN.FATES[opt.fate]); this.fateId = opt.fate || null; M.purse *= Q.purse || 1; M.speed *= Q.speed || 1; M.charge *= Q.charge || 1; M.hp += Q.hp || 0;
      this.mix = stage.mix.map(([u, m]) => { if (!Q.mix) return [u, m]; const o = Object.assign({}, m); for (const k in Q.mix) o[k] = (o[k] || 0) + Q.mix[k]; return [u, o]; }); this.pairs = {}; this.fever = 0; this.lane = null; this.bag = null; this.luck = 0; this.goal = null; this.bestChain = 0;
      this.t = 0; this.tick = 0; this.view = { w: 510, h: 510 };   // half of what the camera shows
      this.p = { x: 0, y: 0, vx: 0, vy: 0, hp: 100 + M.hp, max: 100 + M.hp, inv: 0, face: 1, moving: 0, ax: 1, ay: 0 };
      this.input = { x: 0, y: 0 }; this.purse = 0;
      this.pet = M.pet && { id: M.pet.id, lv: M.pet.lv, form: PN.petForm(M.pet.lv), x: -50, y: 10, z: 0, vx: 0, vy: 0, face: 1, moving: 0, mode: 'heel', t: 0, cd: 1.5, guard: 4, balm: 8, left: 0 };
      { const R = stage.relic || []; this.relics = SPOTS.map(([x, y], i) => ({ kind: R[i % R.length], x, y, cd: 4 + i * 2 })).slice(0, R.length === 1 ? 2 : R.length); }
      this.spells = { rocket: 1 }; this.passives = {}; this.cd = { rocket: 0.4 }; this.level = 1; this.mastered = 1; this.xp = 0; this.spin = 0; this.wheel = [];
      this.foes = []; this.head = new Int32Array(COLS * COLS); this.next = new Int32Array(4096); this.near = [];
      this.shots = []; this.bombs = []; this.fires = []; this.dragons = []; this.blobs = []; this.picks = []; this.burns = []; this.later = [];
      this.kills = 0; this.score = 0; this.sent = 0; this.foeLevel = 1; this.boss = null; this.bossSent = false; this.giants = 0; this.bullAt = 0; this.bitten = 0;
      this.stringCd = 0; this.stringCdMax = STRING_CD; this.charge = 0; this.ultT = 0; this.ultKills = 0; this.ults = 0; this.bestUlt = 0; this.bestLoop = 0; this.slowT = 0; this.combo = 0; this.comboT = 0; this.bestCombo = 0;
      this.crowd = 0; this.crowdT = 0; this.crowdTick = 0; this.freeT = 0; this.crowdLong = 0; this.surrounded = false; this.coins = 0; this.offers = []; this.marks = 0; this.giantT = 0; this.bossWarned = false;
      this.hits = { n: 0, a: new Float32Array(4 * 192) };   // damage dealt since the picture last looked: x, y, amount, heavy. Only read by effects
      this.dashCd = 0; this.dashCdMax = DASH_CD; this.dashT = 0; this.vortexCd = 3; this.vortexCdMax = VORTEX_CD; this.whirl = null; this.bestWhirl = 0;
      this.order = Object.keys(PN.SPELLS).filter((k) => k !== 'rocket'); for (let i = this.order.length - 1; i > 0; i--) { const j = this.rng.int(i + 1), q = this.order[i]; this.order[i] = this.order[j]; this.order[j] = q; }
      this.str = new PN.String(this.maxString()); for (let i = 0; i < (stage.gift || 0) + (Q.gift || 0); i++) this.improve();
      // The yard is already full when the night begins
      for (let i = 0, n = stage.alive[0][1]; i < n; i++) { const a = this.rng() * TAU, d = 210 + this.rng() * 600, x = Math.cos(a) * d, y = Math.sin(a) * d; if (Math.abs(x) < HALF - 8 && Math.abs(y) < HALF - 8) this.spawn('little', x, y); }
      this.rebuild(); if (stage.surprises) this.fillBag(); this.setGoal(stage.endless && stage.goal ? this.nextGoal() : stage.goal);
    }
    /* An endless night goes through all four tasks, one each round, then starts over */
    nextGoal() { return ['escort', 'gold', 'figure', 'lamps'][(this.round - 1) % 4]; }
    ev(t, o) { if (this.events.length < 900) { o = o || {}; o.t = t; this.events.push(o); } }
    pass(id) { return this.passives[id] || 0; }
    get power() { return this.meta.power * (1 + 0.14 * this.pass('power')) * (1 + 0.05 * (this.level - 1)); }
    get haste() { return this.meta.haste / (1 + 0.1 * this.pass('haste')); }
    get wide() { return this.meta.wide * (1 + 0.09 * this.pass('wide')); }
    get speed() { return 235 * this.meta.speed * (1 + 0.08 * this.pass('feet')) * this.burden; }
    maxString() { return 62 + 12 * this.pass('long'); }
    need() { const l = this.level; return Math.round(10 + l * 8 + l * l * 1.2); }
    get chargeMax() { return Math.round((260 + 130 * Math.min(8, this.ults)) * this.meta.charge); }
    get left() { return Math.max(0, this.stage.total - this.sent) + this.foes.length; }
    get progress() { return clamp(1 - this.left / this.stage.total, 0, 1); }

    /* ---- crowd ---- */
    rebuild() {
      const F = this.foes, H = this.head, N = this.next; H.fill(-1);
      for (let i = 0; i < F.length; i++) { const e = F[i], c = cellOf(e.y) * COLS + cellOf(e.x); N[i] = H[c]; H[c] = i; }
    }
    /* Living monsters touching a circle. The returned array is reused by the next call. */
    around(x, y, r) {
      const out = this.near, F = this.foes, N = this.next, H = this.head; out.length = 0;
      const pad = r + 52, x0 = cellOf(x - pad), x1 = cellOf(x + pad), y0 = cellOf(y - pad), y1 = cellOf(y + pad);
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) for (let i = H[cy * COLS + cx]; i >= 0; i = N[i]) { const e = F[i]; if (!e || e.dead || e.air > 0) continue; const dx = e.x - x, dy = e.y - y, m = r + e.r; if (dx * dx + dy * dy < m * m) out.push(e); }
      return out;
    }
    blast(x, y, r, dmg, knock, src) {
      const list = this.around(x, y, r).slice(), cap = r > 200 ? 45 : (CAP[src] || 99) + ((this.spells[src] || 1) >> 1);
      if (list.length > cap) { for (let i = 0; i < cap; i++) { const j = i + this.rng.int(list.length - i), q = list[i]; list[i] = list[j]; list[j] = q; } list.length = cap; }
      for (const e of list) this.hurtFoe(e, dmg, x, y, knock || 0, src);
      if (this.boss && this.boss.segs && !list.includes(this.boss) && !(this.boss.air > 0) && this.boss.segs.some((s) => { const dx = s.x - x, dy = s.y - y; return dx * dx + dy * dy < (r + 24) * (r + 24); })) this.hurtFoe(this.boss, dmg, x, y, 0, src);
      return list.length;
    }
    hurtFoe(e, dmg, x, y, knock, src) {
      if (e.dead) return; if (this.fate.auto && !HAND[src]) dmg *= this.fate.auto; if (e.type === 'boss') { dmg *= this.shell(e, src); if (e.dead) return; }
      const weak = e.mode === 'dizzy'; if (weak) dmg *= 1.6;
      e.hp -= dmg * this.power; e.flash = 1; e.sore = 0.9;
      // For the picture alone: which way it was struck, and the figure to show
      if (e.jolt < 0.4) { const dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; e.jolt = 1; e.hx = dx / d; e.hy = dy / d; }
      const H = this.hits; if (H.n < 192) { const i = H.n++ * 4; H.a[i] = e.x; H.a[i + 1] = e.y - e.r * 2; H.a[i + 2] = dmg * this.power; H.a[i + 3] = weak && e.r > 20 ? 1 : 0; }
      if ((src === 'wheel' || src === 'sparkler') && this.t - this.bitten > 0.045) { this.bitten = this.t; this.ev('bite', { x: e.x, y: e.y - e.r, v: Math.round(dmg * this.power) }); }
      if (e.r < 20 && e.stun < 0.12) e.stun = 0.12;
      if (e.hp <= 0) { this.kill(e, x, y, src); return; } if (e.type === 'boss' && !e.raged && e.hp < e.top * 0.55) this.rage(e);
      if (knock && e.r < 40) { const dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1, k = knock * (e.r > 20 ? 0.35 : 1); e.kx = dx / d * k; e.ky = dy / d * k; }
    }
    kill(e, x, y, src) {
      const T = FOES[e.type]; e.dead = true; this.kills++; this.combo++; this.comboT = 1.6; this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.score += Math.round(T.score * (1 + e.lv * 0.1) * (1 + Math.min(4, this.combo / 250)));
      if (src === 'ult') this.ultKills++; else if (this.ultT <= 0) this.charge = Math.min(this.chargeMax, this.charge + (T.xp > 5 ? 5 : 1));
      const dx = e.x - x, dy = e.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      this.ev('kill', { x: e.x, y: e.y, type: e.type, tier: e.tier, hue: T.hue, r: e.r, dx: dx / d, dy: dy / d, n: this.combo, src });
      if (e.type === 'boss') { this.bossDown(e); return; } this.fallenNew(e);
      if (e.elite) for (let i = 0; i < 4; i++) this.drop('coin', e.x + (i - 1.5) * 16, e.y + 10, T.xp);   // a string of coins
      // Most coins go straight to her; some fall, so there is a reason to move
      if (T.xp > 5) { this.drop('coin', e.x, e.y, T.xp); if (e.type === 'giant') { for (let i = 0; i < 6; i++) this.drop('coin', e.x + (this.rng() - 0.5) * 90, e.y + (this.rng() - 0.5) * 90, 12); this.drop('peach', e.x, e.y, 40); } else if (this.rng() < 0.3) this.drop('peach', e.x + 12, e.y, 14); } else if (this.rng() < 0.25) this.drop('coin', e.x, e.y, T.xp * 3 * (1 + 0.12 * (e.lv - 1))); else this.gain(T.xp * 0.25 * (1 + 0.12 * (e.lv - 1)));
      if (this.rng() < 1 / 170) this.drop('peach', e.x, e.y, 12);
    }
    drop(kind, x, y, v) {
      if (kind === 'coin' && this.picks.length > 170) { const q = this.picks[this.rng.int(this.picks.length)]; if (q.kind === 'coin') { q.v += v; return; } }
      if (kind === 'peach' && this.fate.barren) return; if (kind === 'coin' && this.fate.coin) v *= this.fate.coin;
      this.picks.push({ kind, x: clamp(x, -HALF, HALF), y: clamp(y, -HALF, HALF), v, age: 0, pull: 0 });
    }

    /* ---- spells ---- */
    /* A monster near (x, y): the closest of a few random ones, so fire spreads over the crowd */
    pick(range, tries) {
      const F = this.foes, p = this.p; let best = null, bd = range * range;
      for (let i = 0; i < tries && F.length; i++) { const e = F[this.rng.int(F.length)]; if (e.dead || e.air > 0) continue; const dx = e.x - p.x, dy = e.y - p.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = e; } }
      return best;
    }
    closest(range) { let best = null, bd = 1e9; const p = this.p; for (const e of this.around(p.x, p.y, range)) { const dx = e.x - p.x, dy = e.y - p.y, d = dx * dx + dy * dy - e.r * e.r; if (d < bd) { bd = d; best = e; } } return best; }
    dense(range) { let best = null, bn = 0; for (let i = 0; i < 6; i++) { const e = this.pick(range, 6); if (!e) continue; const n = this.around(e.x, e.y, 60).length + (e.r > 20 ? 6 : 0); if (n > bn) { bn = n; best = e; } } return best; }
    cast(dt) {
      const p = this.p, S = this.spells; this.stepWheel(dt);
      for (const id in S) {
        const T = PN.SPELLS[id], k = S[id] - 1;
        if (id === 'sparkler') { this.orbit(T, k, dt); continue; }
        this.cd[id] = (this.cd[id] === undefined ? 0.3 : this.cd[id]) - dt; if (this.cd[id] > 0) continue;
        this.cd[id] = T.cd[k] * this.haste;
        const dmg = T.dmg[k], r = T.r[k] * this.wide, n = T.n ? T.n[k] : 1;
        if (id === 'rocket') for (let i = 0; i < n; i++) { const aim = i < 1 + n / 3 ? this.closest(320) || this.pick(460, 8) : this.pick(460, 5); if (!aim) { this.cd[id] = 0.15; break; } const a = Math.atan2(aim.y - p.y, aim.x - p.x) + this.rng.range(-0.9, 0.9); this.shots.push({ kind: 'rocket', x: p.x, y: p.y - 10, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, aim, t: -i * 0.035, life: 1.5, dmg, r }); } else if (id === 'bee') {
          const aim = this.closest(420) || this.pick(500, 10), a0 = aim ? Math.atan2(aim.y - p.y, aim.x - p.x) : Math.atan2(p.ay, p.ax);
          for (let i = 0; i < n; i++) { const a = a0 + (n > 24 ? i / n * TAU : (i / (n - 1) - 0.5) * (0.7 + n * 0.035)) + this.rng.range(-0.05, 0.05), s = this.rng.range(560, 700); this.shots.push({ kind: 'bee', x: p.x, y: p.y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: -this.rng() * 0.12, life: 0.62, dmg, r, pierce: 3 + (k >> 1), seen: [] }); }
          this.ev('bee', { x: p.x, y: p.y, a: a0, n });
        } else if (id === 'thunder') for (let i = 0; i < n; i++) this.bolt(this.pick(430, 4), T.links[k], r, dmg); else if (id === 'bomb') for (let i = 0; i < n; i++) { const e = this.dense(430); if (e) this.bombs.push({ x0: p.x, y0: p.y, x: e.x + e.vx * 0.5, y: e.y + e.vy * 0.5, t: -i * 0.09, dur: 0.6, r, dmg }); } else if (id === 'fountain') for (let i = 0; i < n; i++) { const e = this.dense(330); if (e) { this.fires.push({ x: e.x, y: e.y, r, dmg, t: 0, dur: 3.8, tick: 0 }); this.ev('fountain', { x: e.x, y: e.y, r }); } } else if (id === 'dragon') for (let i = 0; i < n; i++) this.dragon(i, n, r, dmg, 'dragon'); else if (id === 'gong') { this.blast(p.x, p.y, r, dmg, 330, 'gong'); this.ev('gong', { x: p.x, y: p.y, r, k }); if (this.pairs.storm) { const T2 = PN.SPELLS.thunder, q = this.spells.thunder - 1; for (let i = 0; i < 4; i++) this.after(0.08 + i * 0.07, () => this.bolt(this.pick(r * 1.9, 5), 4 + q, T2.r[q], T2.dmg[q] * 0.8)); } }
      }
    }
    /* The wheel she is born with: flame, lightning and light circling her. It grows with her level. */
    stepWheel(dt) {
      if (this.stage.wheel === false) return;
      const p = this.p, hot = this.heat, L = this.level, n = Math.min(12, 6 + ((L / 4) | 0)), r = (22 + Math.min(8, L * 0.4)) * this.wide; this.turn = (this.turn || 0) - dt * 4.1;
      const R = (90 + Math.min(38, L * 1.9)) * this.wide * (1 + 0.09 * Math.sin(this.t * 2.6)); this.wheel.length = n;
      for (let i = 0; i < n; i++) {
        const o = this.wheel[i] || (this.wheel[i] = { zap: 0.4 + i * 0.15 }), a = this.turn + i / n * TAU; o.kind = i % 3; o.a = a; o.R = R; o.x = p.x + Math.cos(a) * R; o.y = p.y + Math.sin(a) * R;
        if ((this.tick + i) % 6 === 0) this.blast(o.x, o.y, r, 11 * hot, 130 * hot, 'wheel');
        if (o.kind === 1 && (o.zap -= dt) <= 0) { const e = this.around(o.x, o.y, 95)[0]; if (e) { o.zap = 0.75 * this.haste; this.bolt(e, 2 + (L >> 3), 80, 16, o); } }
      }
    }
    orbit(T, k, dt) {
      const p = this.p, n = T.n[k], R = T.orbit[k] * this.wide, r = T.r[k] * this.wide; this.spin += dt * 3.1;
      this.orbs = this.orbs || []; this.orbs.length = n;
      for (let i = 0; i < n; i++) { const a = this.spin + i / n * TAU, o = this.orbs[i] || (this.orbs[i] = {}); o.x = p.x + Math.cos(a) * R; o.y = p.y + Math.sin(a) * R; o.a = a; if ((this.tick + i) % 7 === 0) this.blast(o.x, o.y, r, T.dmg[k], 120, 'sparkler'); }
    }
    bolt(from, links, r, dmg, src) {
      if (!from) return; const pts = [{ x: from.x, y: from.y }], hit = new Set([from]); let e = from;
      for (let i = 0; i < links; i++) {
        this.hurtFoe(e, dmg, e.x, e.y - 1, 0, 'thunder'); let best = null, bd = 1e9;
        for (const q of this.around(e.x, e.y, r)) { if (hit.has(q)) continue; const dx = q.x - e.x, dy = q.y - e.y, d = Math.abs(dx * dx + dy * dy - r * r * 0.45); if (d < bd) { bd = d; best = q; } }
        if (!best) break; hit.add(best); pts.push({ x: best.x, y: best.y }); e = best;
      }
      this.ev('bolt', { pts, from: src && { x: src.x, y: src.y } });
    }
    dragon(i, n, r, dmg, src) {
      const a = this.rng() * TAU, p = this.p, D = 430;
      this.dragons.push({ cx: p.x, cy: p.y, a: a + i / n * Math.PI, D, t: 0, dur: 2.5, r, dmg, src, wave: this.rng() < 0.5 ? 1 : -1, x: p.x + Math.cos(a) * D, y: p.y + Math.sin(a) * D, tail: [], tick: 0 });
      this.ev('dragon', { x: p.x, y: p.y, src });
    }
    stepSpells(dt) {
      const p = this.p, born = [];
      for (const s of this.shots) {
        s.t += dt; if (s.t < 0) { s.x = p.x; s.y = p.y - 10; continue; }
        if (s.kind === 'rocket') {
          if (!s.aim || s.aim.dead) { s.aim = null; const c = this.around(s.x, s.y, 90)[0]; if (c) s.aim = c; }
          if (s.aim) { const dx = s.aim.x - s.x, dy = s.aim.y - s.y, d = Math.sqrt(dx * dx + dy * dy) || 1, sp = 300 + s.t * 420, k = Math.min(1, dt * (4 + s.t * 14)); s.vx += (dx / d * sp - s.vx) * k; s.vy += (dy / d * sp - s.vy) * k; if (d < s.aim.r + 9) s.out = true; }
          s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > s.life) s.out = true;
          if (s.out) { this.blast(s.x, s.y, s.r, s.dmg, 60, 'rocket'); this.ev('boom', { x: s.x, y: s.y, r: s.r, kind: 'rocket' }); if (this.pairs.arrows && (this.volley = (this.volley || 0) + 1) % 2) born.push(s); }
        } else {
          s.x += s.vx * dt; s.y += s.vy * dt;
          if ((this.tick & 1) === 0) for (const e of this.around(s.x, s.y, s.r)) { if (s.seen.includes(e)) continue; s.seen.push(e); this.hurtFoe(e, s.dmg, s.x - s.vx, s.y - s.vy, 90, 'bee'); if (--s.pierce <= 0) { s.out = true; break; } }
          if (s.t > s.life || s.out) { s.out = true; this.ev('fizz', { x: s.x, y: s.y }); }
        }
      }
      this.shots = this.shots.filter((s) => !s.out); for (const s of born) { const q = this.spells.bee - 1, a0 = this.rng() * TAU, T = PN.SPELLS.bee; for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * TAU; this.shots.push({ kind: 'bee', x: s.x, y: s.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, t: 0, life: 0.36, dmg: T.dmg[q] * 0.7, r: T.r[q], pierce: 3, seen: [] }); } }
      for (const b of this.bombs) if ((b.t += dt) >= b.dur) { b.out = true; this.blast(b.x, b.y, b.r, b.dmg, 150, 'bomb'); this.ev('boom', { x: b.x, y: b.y, r: b.r, kind: 'bomb' }); if (this.pairs.garden) { const q = this.spells.fountain - 1; this.fires.push({ x: b.x, y: b.y, r: b.r * 0.72, dmg: PN.SPELLS.fountain.dmg[q] * 0.8, t: 0, dur: 2.4, tick: 0.1 }); } }
      this.bombs = this.bombs.filter((b) => !b.out);
      for (const f of this.fires) { f.t += dt; if ((f.tick -= dt) <= 0) { f.tick = 0.25; this.blast(f.x, f.y, f.r, f.dmg, 0, 'fountain'); } }
      this.fires = this.fires.filter((f) => f.t < f.dur);
      for (const d of this.dragons) {
        if (d.coil) { this.stepCoil(d, dt); continue; }
        // It swims right across the yard, weaving, and drags its body after it
        d.t += dt; const u = d.t / d.dur * 2 - 1, w = Math.sin(d.t * 5.2) * 130 * d.wave, c = Math.cos(d.a), s = Math.sin(d.a);
        d.x = d.cx - c * u * d.D * 1.25 - s * w; d.y = d.cy - s * u * d.D * 1.25 + c * w; d.tail.unshift({ x: d.x, y: d.y }); if (d.tail.length > 46) d.tail.pop();
        if ((d.tick -= dt) <= 0) { d.tick = 0.11; this.blast(d.x, d.y, d.r, d.dmg, 130, d.src); const m = d.tail[22]; if (m) this.blast(m.x, m.y, d.r * 0.75, d.dmg * 0.5, 0, d.src); }
      }
      this.dragons = this.dragons.filter((d) => d.t < d.dur);
    }

    /* ---- the two moves the player calls ---- */
    get canString() { return this.state === 'play' && this.stringCd <= 0 && this.str.pts.length >= MIN_STRING; }
    get canUlt() { return this.state === 'play' && this.charge >= this.chargeMax && this.ultT <= 0; }
    /* Lights the string she has been trailing. Loops go off whole. */
    string() {
      if (!this.canString) return false;
      const s = this.str, n = s.pts.length; this.burns.push({ pts: s.pts, loops: s.loops, n, fuses: [{ i: n - 1, d: -1, acc: 0 }], t: 0, base: (34 + this.level * 1.2) * (1 + 0.15 * (this.mastery - 1)) });
      this.str = new PN.String(this.maxString()); this.stringCd = this.stringCdMax = STRING_CD * this.haste * (this.fate.string || 1); this.slowT = Math.max(this.slowT, 1.3);
      this.blast(this.p.x, this.p.y, 95, 12, 420, 'string'); this.ev('ignite', { x: this.p.x, y: this.p.y, n }); return true;
    }
    stepBurn(b, dt) {
      b.t += dt; const speed = 80 * Math.min(2, 1 + b.t * 0.7) * Math.max(1, b.n / 80);
      for (const f of b.fuses.slice()) { f.acc += speed * dt; while (f.acc >= 1 && !f.out) { f.acc--; this.pop(b, f); } }
      b.fuses = b.fuses.filter((f) => !f.out); b.done = !b.fuses.length;
    }
    pop(b, f) {
      const i = f.i, c = b.pts[i]; if (!c || c.popped) { f.out = true; return; }
      c.popped = true; f.i += f.d; f.x = c.x; f.y = c.y;
      const k = b.n - 1 - i, r = PN.String.radius(k) * 1.12 * this.wide; this.blast(c.x, c.y, r, b.base * 0.55, 70, 'string'); this.ev('crack', { x: c.x, y: c.y, r, k });
      for (const l of b.loops) if (!l.done && (l.a === i || l.b === i)) { l.done = true; const o = l.a === i ? l.b : l.a; b.fuses.push({ i: o, d: 1, acc: 0 }, { i: o - 1, d: -1, acc: 0 }); this.hearth(l, b.base); }
      if (i === 0) { const R = (62 + b.n * 1.3) * this.wide; this.blast(c.x, c.y, R, b.base * 3, 200, 'string'); this.ev('boom', { x: c.x, y: c.y, r: R, kind: 'tail', n: b.n }); }
    }
    hearth(l, base) {
      let cx = 0, cy = 0; for (const q of l.poly) { cx += q.x; cy += q.y; } cx /= l.poly.length; cy /= l.poly.length;
      const before = this.kills; let R = 0; for (const q of l.poly) R = Math.max(R, Math.hypot(q.x - cx, q.y - cy)); R = Math.min(R, 190);   // the blast rounds the loop out, up to a limit
      for (const e of this.around(cx, cy, R + 24).slice()) if (PN.inside(l.poly, e.x, e.y) || Math.hypot(e.x - cx, e.y - cy) < R + 24) { this.hurtFoe(e, base * 6, cx, cy, 100, 'string'); if (e.segs && !e.dead && e.mode === 'roam') this.dizzy(e, 1.6); }
      const n = this.kills - before; this.bestLoop = Math.max(this.bestLoop, n); this.ev('hearth', { x: cx, y: cy, poly: l.poly, r: Math.sqrt(PN.area(l.poly) / Math.PI), n, reach: 0 });
    }
    /* Wind and fire: she shoots forward, untouchable, and the ground burns behind her */
    get canDash() { return this.state === 'play' && this.dashCd <= 0 && this.dashT <= 0; }
    dash() {
      if (!this.canDash) return false;
      const p = this.p, i = this.input, l = Math.hypot(i.x, i.y); if (l > 0.08) { p.ax = i.x / l; p.ay = i.y / l; }
      this.dashT = DASH_TIME; this.dashCd = this.dashCdMax = DASH_CD * this.haste * this.meta.dash; this.dashN = 0; p.inv = Math.max(p.inv, DASH_TIME + 0.35); this.ev('dash', { x: p.x, y: p.y, ax: p.ax, ay: p.ay }); return true;
    }
    stepDash(dt) {
      const p = this.p, m = this.mastery, v = 1250 * (1 + 0.04 * m); this.dashT -= dt; p.vx = p.ax * v; p.vy = p.ay * v;
      if (this.dashN++ % 3 === 0) { this.blast(p.x, p.y, 58 * this.wide, 30 * (1 + 0.35 * (m - 1)), 260, 'dash'); this.fires.push({ x: p.x, y: p.y, r: (40 + m * 2) * this.wide, dmg: 6 + m * 3, t: 0, dur: 1.5, tick: 0.1, low: true }); this.ev('streak', { x: p.x, y: p.y, ax: p.ax, ay: p.ay }); }
      if (this.dashT <= 0) { p.vx = p.ax * this.speed; p.vy = p.ay * this.speed; const r = (92 + m * 6) * this.wide; this.blast(p.x, p.y, r, 40 * (1 + 0.35 * (m - 1)), 340, 'dash'); this.ev('dashend', { x: p.x, y: p.y, r }); }
    }
    /* The whirl drags in everything around the thickest crowd nearby, then bursts */
    get canVortex() { return this.state === 'play' && this.vortexCd <= 0 && !this.whirl; }
    vortex() {
      if (!this.canVortex) return false;
      const e = this.dense(330), p = this.p, x = e ? e.x : p.x + p.ax * 150, y = e ? e.y : p.y + p.ay * 150, m = this.mastery;
      this.whirl = { x: clamp(x, -HALF + 60, HALF - 60), y: clamp(y, -HALF + 60, HALF - 60), t: 0, dur: VORTEX_TIME, r: (215 + m * 12) * this.wide, tick: 0.1, m, n0: this.kills }; this.vortexCd = this.vortexCdMax = VORTEX_CD * this.haste; this.ev('vortex', { x, y, r: this.whirl.r }); return true;
    }
    stepVortex(dt) {
      const w = this.whirl; if (!w) return; w.t += dt; const u = w.t / w.dur, grip = Math.min(1, u * 4);
      for (const e of this.around(w.x, w.y, w.r)) {
        if (e.r > 40) continue; const dx = w.x - e.x, dy = w.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1, q = 1 - Math.min(1, d / (w.r + 20)), s = (110 + 330 * q) * grip * (e.r > 20 ? 0.45 : 1), pull = d < 26 ? 0 : 1;
        e.x += (dx / d * pull - dy / d * 0.95) * s * dt; e.y += (dy / d * pull + dx / d * 0.95) * s * dt; e.stun = Math.max(e.stun, 0.1);
      }
      if ((w.tick -= dt) <= 0) { w.tick = 0.14; this.blast(w.x, w.y, w.r * 0.5, 9 * (1 + 0.35 * (w.m - 1)), 0, 'vortex'); }
      if (w.t >= w.dur) { this.whirl = null; const r = w.r * 0.8, m = this.kills; this.blast(w.x, w.y, Math.min(199, r), 95 * (1 + 0.35 * (w.m - 1)), 460, 'collapse'); this.ev('collapse', { x: w.x, y: w.y, r, n: this.kills - m }); this.bestWhirl = Math.max(this.bestWhirl, this.kills - w.n0); }
    }
    /* Ten thousand crackers greet the spring */
    ultimate() {
      if (!this.canUlt) return false;
      this.charge = 0; this.ults++; this.ultT = ULT_TIME; this.ultKills = 0; this.ultTick = 0.35; this.p.inv = ULT_TIME + 0.6; this.slowT = ULT_TIME;
      this.blast(this.p.x, this.p.y, 150, 40, 500, 'ult'); for (let i = 0; i < 2; i++) this.dragon(i, 2, 58 * this.wide, 45, 'ult');
      this.ev('ult', { x: this.p.x, y: this.p.y }); return true;
    }
    stepUlt(dt) {
      if (this.ultT <= 0) return;
      this.ultT -= dt; this.ultTick -= dt; const V = this.view, p = this.p;
      while (this.ultTick <= 0) {
        this.ultTick += 0.065; const u = 1 - this.ultT / ULT_TIME; let x = clamp(p.x + this.rng.range(-1, 1) * V.w, -HALF, HALF), y = clamp(p.y + this.rng.range(-1, 1) * V.h, -HALF, HALF);
        const e = this.rng() < 0.7 && this.pick(Math.max(V.w, V.h), 3); if (e) { x = e.x; y = e.y; }
        const r = (54 + u * 22) * this.wide; this.after(0.24, () => { this.blast(x, y, r, 42 * (1 + 0.15 * (this.mastery - 1)), 160, 'ult'); this.ev('boom', { x, y, r, kind: 'ult' }); }); this.ev('fall', { x, y });
      }
      if (this.ultT <= 0) this.after(0.4, () => { this.blast(this.p.x, this.p.y, 250, 90, 420, 'ult'); this.bestUlt = Math.max(this.bestUlt, this.ultKills); this.ev('ultend', { x: this.p.x, y: this.p.y, n: this.ultKills }); });
    }
    after(s, fn) { this.later.push({ t: s, fn }); }

    /* ---- her beast ---- it keeps to her heels and fights on its own */
    stepPet(dt) {
      const g = this.pet, p = this.p; if (!g) return; const m = (1 + 0.13 * (g.lv - 1)) * this.meta.petPower, k = g.form, fly = g.id === 'phoenix';
      g.t += dt; g.cd -= dt; g.guard -= dt;
      if (g.mode === 'leap') {
        const u = Math.min(1, g.t / 0.36); g.x = PN.lerp(g.x0, g.x1, u); g.y = PN.lerp(g.y0, g.y1, u); g.z = Math.sin(u * Math.PI) * 74; g.moving = 1;
        if (u >= 1) { const r = (74 + g.lv * 3 + k * 14) * this.wide; this.blast(g.x, g.y, r, 74 * m, 260, 'pet'); this.ev('pounce', { x: g.x, y: g.y, r, k }); g.z = 0; g.mode = 'heel'; if (--g.left > 0) this.leap(g); else g.cd = 2.5 * this.haste; } return;
      }
      if (g.mode === 'swoop') {
        const u = Math.min(1, g.t / g.dur); g.x = PN.lerp(g.x0, g.x1, u); g.y = PN.lerp(g.y0, g.y1, u); g.z = 46 - Math.sin(u * Math.PI) * 36; g.moving = 1;
        if ((g.tick -= dt) <= 0) { g.tick = 0.07; this.blast(g.x, g.y, (40 + k * 8) * this.wide, 17 * m, 90, 'pet'); this.fires.push({ x: g.x, y: g.y, r: (30 + k * 7) * this.wide, dmg: 5 * m, t: 0, dur: 1.3 + k * 0.5, tick: 0.15, low: true }); this.ev('feather', { x: g.x, y: g.y, k }); }
        if (u >= 1) { g.mode = 'heel'; g.cd = (2.4 - k * 0.3) * this.haste; } return;
      }
      // Walk back to her side, faster the further away
      const tx = p.x - p.face * 50, ty = p.y + 12, dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy) || 1, s = d < 10 ? 0 : Math.min(620, d * 4.2), q = Math.min(1, dt * 9);
      if (d > 700) { g.x = tx; g.y = ty; } g.vx += (dx / d * s - g.vx) * q; g.vy += (dy / d * s - g.vy) * q; g.x += g.vx * dt; g.y += g.vy * dt; g.moving = Math.min(1, Math.hypot(g.vx, g.vy) / 120); if (Math.abs(g.vx) > 14) g.face = Math.sign(g.vx); g.z += ((fly ? 46 + Math.sin(this.t * 4) * 5 : 0) - g.z) * q;
      if (g.id === 'qilin' && (g.balm -= dt) <= 0 && p.hp < p.max) { g.balm = 12 - k * 2; const n = Math.round(5 + g.lv); p.hp = Math.min(p.max, p.hp + n); this.ev('heal', { x: p.x, y: p.y, n }); }
      if (g.cd > 0) return;
      if (g.id === 'lion') { g.left = 1 + k; this.leap(g); } else if (fly) {
        const e = this.dense(320); if (!e) { g.cd = 0.3; return; } const a = Math.atan2(e.y - g.y, e.x - g.x), D = Math.hypot(e.x - g.x, e.y - g.y) + 130; Object.assign(g, { mode: 'swoop', t: 0, tick: 0, x0: g.x, y0: g.y, x1: clamp(g.x + Math.cos(a) * D, -HALF, HALF), y1: clamp(g.y + Math.sin(a) * D, -HALF, HALF), dur: Math.max(0.35, D / 640), face: Math.cos(a) < 0 ? -1 : 1 });
      } else if (g.id === 'tortoise') { const r = Math.min(198, (128 + g.lv * 4 + k * 12) * this.wide); this.blast(g.x, g.y, r, 30 * m, 150, 'quake'); for (const e of this.around(g.x, g.y, r)) if (e.r < 40) e.stun = Math.max(e.stun, 0.7 + k * 0.3); this.ev('quake', { x: g.x, y: g.y, r, k }); g.cd = 3.6 * this.haste; } else { for (let i = 0; i <= k; i++) { const e = this.pick(360, 6); if (e) this.bolt(e, 5 + g.lv, 115, 60 * m, { x: g.x + g.face * 14, y: g.y - 40 }); } this.ev('horn', { x: g.x, y: g.y, k }); g.cd = 1.5 * this.haste; }
    }
    leap(g) { const e = this.dense(300); if (!e) { g.cd = 0.4; g.left = 0; return; } Object.assign(g, { mode: 'leap', t: 0, x0: g.x, y0: g.y, x1: e.x, y1: e.y, face: e.x < g.x ? -1 : 1 }); }

    /* ---- things in the yard ---- */
    stepRelics(dt) {
      const p = this.p;
      for (const q of this.relics) {
        if (q.cd > 0) { if ((q.cd -= dt) <= 0) this.ev('relicready', { x: q.x, y: q.y, kind: q.kind }); continue; }
        if (Math.abs(p.x - q.x) > 36 || Math.abs(p.y - q.y) > 32) continue;
        q.cd = PN.RELICS[q.kind].cd; const x = q.x, y = q.y, lv = 1 + this.level * 0.03; this.ev('relic', { x, y, kind: q.kind });
        if (q.kind === 'drum') for (let i = 0; i < 3; i++) this.after(i * 0.42, () => { const r = 190 + i * 70; for (const e of this.around(x, y, r)) if (e.r < 40) e.stun = Math.max(e.stun, 1.5); this.blast(x, y, r, 46 * lv, 420, 'relic'); this.ev('beat', { x, y, r, i }); });
        else if (q.kind === 'stall') for (let i = 0; i < 26; i++) this.after(0.15 + i * 0.1, () => { const a = this.rng() * TAU, d = 60 + this.rng() * 250, e = this.rng() < 0.6 && this.pick(330, 4), bx = e ? e.x : x + Math.cos(a) * d, by = e ? e.y : y + Math.sin(a) * d, r = 62 * this.wide; this.ev('fall', { x: bx, y: by }); this.after(0.24, () => { this.blast(bx, by, r, 44 * lv, 130, 'bomb'); this.ev('boom', { x: bx, y: by, r, kind: 'ult' }); }); });
        else if (q.kind === 'bowl') { this.purse += 6; this.blast(x, y, 190, 80 * lv, 380, 'relic'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = 50 + this.rng() * 110; this.drop('coin', x + Math.cos(a) * d, y + Math.sin(a) * d, 6 + this.level * 1.5); } } else { p.hp = Math.min(p.max, p.hp + 18); this.ev('heal', { x: p.x, y: p.y, n: 18 }); for (let i = 0; i < 7; i++) this.after(0.3 + i * 0.16, () => { const e = this.dense(400); if (!e) return; const r = 66 * this.wide; this.blast(e.x, e.y, r, 30 * lv, 0, 'bomb'); this.fires.push({ x: e.x, y: e.y, r, dmg: 13 * lv, t: 0, dur: 3.4, tick: 0.2 }); this.ev('boom', { x: e.x, y: e.y, r, kind: 'bomb' }); }); }
      }
    }

    /* ---- arrivals ---- */
    spawn(type, x, y, o) {
      const T = FOES[type], lv = Math.max(1, this.foeLevel + (this.fate.lv || 0) + (o && o.elite ? SQUAD_LV : 0) - (this.rng() < 0.4 ? 1 : 0)), hp = T.hp * PN.foeHp(lv), a = this.rng() * TAU, d = Math.sqrt(this.rng()) * 230;
      const e = { type, lv, tier: Math.min(3, ((lv - 1) / 4) | 0), x: clamp(x, -HALF, HALF), y: clamp(y, -HALF, HALF), vx: 0, vy: 0, kx: 0, ky: 0, ox: Math.cos(a) * d, oy: Math.sin(a) * d, r: T.r, hp, top: hp, speed: T.speed * this.rng.range(1, 1.45) * (1 + lv * 0.012), flash: 0, jolt: 0, hx: 0, hy: 0, sore: 0, age: 0, stun: 0, mode: 'chase', bold: T.r > 40 || type === 'fat', stand: 150 + Math.sqrt(this.rng()) * 400, side: this.rng() < 0.5 ? 1 : -1, mt: this.rng() * 3, face: 1, hop: this.rng() * 6, air: 0, dead: false, elite: false, ax: 0, ay: 0, hurry: 0, siege: 0, beat: 1.5, drip: 0, spent: false };   // every beast has the same fields, which keeps the big loop fast
      if (o) Object.assign(e, o); this.foes.push(e); this.sent++; if (T.r > 40) this.ev('spawn', { type, x: e.x, y: e.y }); else if (type !== 'little' && !(this.met || (this.met = {}))[type]) { this.met[type] = true; this.ev('spawn', { type, x: e.x, y: e.y }); }
      return e;
    }
    edge() {
      const w = this.view.w + 40, h = this.view.h + 40, p = this.p;
      for (let i = 0; i < 8; i++) { const side = this.rng.int(4), u = this.rng.range(-1, 1), x = p.x + (side < 2 ? (side ? w : -w) : u * w) + this.rng.range(-20, 20), y = p.y + (side < 2 ? u * h : (side > 2 ? h : -h)) + this.rng.range(-20, 20); if (Math.abs(x) < HALF && Math.abs(y) < HALF) return [x, y]; }
      // The camera sees that whole side of the yard: climb over a far wall
      for (;;) { const s = this.rng.int(4), u = this.rng.range(-HALF, HALF), x = s < 2 ? (s ? HALF : -HALF) : u, y = s < 2 ? u : (s > 2 ? HALF : -HALF); if (Math.hypot(x - p.x, y - p.y) > 330) return [x, y]; }
    }
    step2(table) { const u = this.progress; let v = table[0][1]; for (const q of table) if (u >= q[0]) v = q[1]; return v; }
    direct(dt) {
      const S = this.stage, u = this.progress;
      const lv = 1 + Math.floor(u * (S.top - 1) + 1e-6) + (this.round - 1) * 7; if (lv > this.foeLevel) { this.foeLevel = lv; this.ev('foelevel', { n: lv }); }
      let want = S.alive[0][1]; for (let i = 1; i < S.alive.length; i++) { const a = S.alive[i - 1], b = S.alive[i]; if (u >= a[0]) want = PN.lerp(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]), 0, 1)); }
      want = Math.min(want, S.alive[0][1] + (this.t + (this.round - 1) * 60) * 22);   // the yard fills up over the first half minute
      const room = Math.min(want - this.foes.length, S.total - this.sent); this.pour = Math.min(room, (this.pour || 0) + dt * 170);
      if (this.pour >= 1 && this.pour >= Math.min(6, room)) {
        const mix = this.step2(this.mix); let sum = 0; for (const k in mix) sum += mix[k];
        // They come in clumps through one gap at a time, which keeps the crowd lumpy
        while (this.pour >= 1) { const [x, y] = this.edge(), n = Math.min(this.pour, 5 + this.rng.int(9)); for (let i = 0; i < n; i++) { let r = this.rng() * sum, type = 'little'; for (const k in mix) { r -= mix[k]; if (r <= 0) { type = k; break; } } this.spawn(type, x + this.rng.range(-45, 45), y + this.rng.range(-45, 45)); } this.pour -= n; }
      }
      // Hand out courage: nearest of a few samples first
      if (this.tick % 6 === 0) { let bold = 0; for (const e of this.foes) if (e.bold) bold++; const quota = this.quota; for (let i = 0; i < 14 && bold < quota; i++) { const e = this.pick(620, 5); if (e && !e.bold) { e.bold = true; bold++; } } }
      if (this.giantT > 0) { if ((this.giantT -= dt) <= 0) { this.giants++; for (let i = 0; i < (this.fate.giants || 1); i++) this.spawn('giant', ...this.edge()); this.ev('giant', {}); } } else if (this.giants < S.giants.length && u >= S.giants[this.giants]) { this.giantT = GIANT_WARN; this.ev('giantwarn', {}); }
      if (S.events && this.marks < S.events.length && u >= S.events[this.marks][0]) this.landmark(S.events[this.marks++][1]);
      this.stepSurprise(dt); if (this.lane && (this.lane.t -= dt) <= 0) this.lane = null;
      if (!this.bossWarned && u >= BOSS_WARN) { this.bossWarned = true; this.ev('bosswarn', {}); }
      if (!this.bossSent && u > BOSS_AT) this.callBoss();
      if (!this.boss && this.bossSent && this.left <= 0) this.win();
    }
    /* rain: coins well outside her reach, to draw her out. squad: the stage's toughest kind walks in from the
       four corners, counted like any other arrival. relics: everything in the yard is ready at once. */
    landmark(kind) {
      const p = this.p; this.ev('landmark', { kind });
      if (kind === 'rain') for (let i = 0; i <= RAIN_COINS; i++) {
        let x, y, n = 0; do { const a = this.rng() * TAU, d = this.rng.range(300, 500); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; } while ((Math.abs(x) > HALF - 20 || Math.abs(y) > HALF - 20) && ++n < 40);
        this.picks.push({ kind: i < RAIN_COINS ? 'coin' : 'peach', x: clamp(x, -HALF, HALF), y: clamp(y, -HALF, HALF), v: i < RAIN_COINS ? 6 + this.level * 1.5 : 25, age: 0, pull: 0 });
      } else if (kind === 'squad') {
        const type = Object.keys(this.stage.mix[this.stage.mix.length - 1][1]).pop();
        for (let c = 0; c < 4; c++) { let x = (c & 1 ? 1 : -1) * (HALF - 60), y = (c & 2 ? 1 : -1) * (HALF - 60); if (Math.hypot(x - p.x, y - p.y) < 330) [x, y] = this.edge(); for (let i = 0; i < SQUAD; i++) this.spawn(type, x + this.rng.range(-60, 60), y + this.rng.range(-60, 60), { elite: true, bold: true }); }
      } else if (kind === 'relics') for (const q of this.relics) { q.cd = 0; this.ev('relicready', { x: q.x, y: q.y, kind: q.kind }); }
    }
    get quota() { return Math.round((34 + this.foeLevel * 9 + Math.min(this.t, 90) * 0.25) * (this.stage.push || 1) * (this.fate.push || 1) * (this.boss ? 0.7 : 1)); }
    callBoss() {
      const [x, y] = this.edge(), hp = FOES.boss.hp * this.stage.boss * (1 + (this.round - 1) * 0.9); this.bossSent = true;
      const e = this.boss = this.spawn('boss', x, y, { hp, top: hp, mode: 'roam', mt: 3, turn: 0, segs: [] }); for (let i = 0; i < 7; i++) e.segs.push({ x, y }); this.ev('boss', {});
    }
    bossDown(e) { this.boss = null; this.ev('bossdown', { x: e.x, y: e.y, segs: e.segs }); this.drop('peach', e.x, e.y, 50); for (let i = 0; i < 8; i++) this.drop('coin', e.x + this.rng.range(-80, 80), e.y + this.rng.range(-80, 80), 20); }
    win() {
      if (this.stage.endless) { this.round++; this.sent = this.foes.length; this.bossSent = this.bossWarned = false; this.giants = this.giantT = this.marks = 0; if (this.stage.surprises) this.fillBag(); if (this.stage.goal) this.setGoal(this.nextGoal()); this.p.hp = Math.min(this.p.max, this.p.hp + 40); this.ev('round', { n: this.round }); } else { this.state = 'won'; this.ev('won', {}); }
    }

    /* ---- monsters ---- */
    dizzy(e, s) { e.mode = 'dizzy'; e.mt = s; e.vx = e.vy = 0; this.ev('dizzy', { x: e.x, y: e.y }); }
    think(e, dt) {
      const p = this.p; let dx = p.x - e.x, dy = p.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1, sp = e.speed; e.mt -= dt; if (e.hurry > 0) { e.hurry -= dt; sp *= 1.65; } if (e.siege > 0) { e.siege -= dt; sp = 46; } if ((e.type === 'thief' || e.type === 'drum' || e.mode === 'march') && this.thinkNew(e, dt)) return;
      const L = e.r < 20 ? this.lured(e) : null;
      // Far away each heads for its own spot around her, so they close in from every side
      // and only so many dare to attack at a time; the rest crowd around and shuffle.
      if (L) { dx = L.x - e.x; dy = L.y - e.y; d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < 24) sp = 0; } else if (this.left <= 120) sp *= 1.7;
      else if (!e.bold) { if (d < e.stand) { const q = dx; dx = -dy * e.side; dy = q * e.side; sp *= d < e.stand - 45 ? 0.5 : 0.22; if (d < e.stand - 45) { dx -= q * 0.9; dy -= (p.y - e.y) * 0.9; } } else if (d > e.stand + 60) { dx += e.ox; dy += e.oy; } d = Math.sqrt(dx * dx + dy * dy) || 1; }
      if (e.type === 'bull') {
        if (e.mode === 'chase' && d < 260 && e.mt < 0 && this.t > this.bullAt) { this.bullAt = this.t + 0.9; e.mode = 'aim'; e.mt = 0.8; e.ax = (p.x - e.x) / d; e.ay = (p.y - e.y) / d; } else if (e.mode === 'aim') { sp = 0; if (e.mt < 0) { e.mode = 'rush'; e.mt = 0.7; } } else if (e.mode === 'rush') { dx = e.ax; dy = e.ay; d = 1; sp = 430; if (e.mt < 0) { e.mode = 'chase'; e.mt = 3 + this.rng() * 2; } }
      } else if (e.type === 'water') { if (d < 230) { sp *= 0.15; if (e.mt < 0) { e.mt = 4 + this.rng() * 2; if (this.blobs.length < 7) { this.blobs.push({ x: e.x, y: e.y, vx: (p.x - e.x) / d * 135, vy: (p.y - e.y) / d * 135, t: 0, hit: FOES.water.hit * PN.foeHit(e.lv) }); this.ev('spit', { x: e.x, y: e.y }); } } } }
      const k = e.mode === 'rush' ? 1 : Math.min(1, dt * 5); e.vx += (dx / d * sp - e.vx) * k; e.vy += (dy / d * sp - e.vy) * k; if (e.vx > 6) e.face = 1; else if (e.vx < -6) e.face = -1;
    }
    stepFoes(dt, slow) {
      const F = this.foes, N = this.next, H = this.head, odd = this.tick & 1, p = this.p, m = dt * slow, fall = Math.exp(-dt * 7);
      for (let i = 0; i < F.length; i++) {
        const e = F[i]; if (e.dead) continue; e.age += dt; if (e.flash > 0) e.flash -= dt * 7; if (e.jolt > 0) e.jolt -= dt * 4.2; if (e.sore > 0) e.sore -= dt;
        if (e.type === 'boss') { this.stepBoss(e, m); continue; }
        if (e.stun > 0) { e.stun -= dt; e.vx = e.vy = 0; } else if ((i & 1) === odd) this.think(e, m * 2);
        if ((i & 1) === odd) {
          // Shoulder room: push apart from neighbours in this cell and the four around the nearest corner
          const gx = (e.x - ORG) / CELL, gy = (e.y - ORG) / CELL, ix = gx | 0, iy = gy | 0, sx = gx - ix > 0.5 ? 1 : -1, sy = gy - iy > 0.5 ? 1 : -1; let px = 0, py = 0;
          for (let q = 0; q < 4; q++) { const cx = ix + (q & 1 ? sx : 0), cy = iy + (q & 2 ? sy : 0); if (cx < 0 || cy < 0 || cx >= COLS || cy >= COLS) continue; let guard = 0; for (let j = H[cy * COLS + cx]; j >= 0 && guard < 22; j = N[j], guard++) { if (j === i) continue; const o = F[j]; if (!o || o.dead) continue; const dx = e.x - o.x, dy = e.y - o.y, w = (e.r + o.r) * 0.92, d2 = dx * dx + dy * dy; if (d2 < w * w && d2 > 0.001) { const d = Math.sqrt(d2), s = (w - d) / d * (o.r > e.r * 1.4 ? 0.6 : o.r * 1.4 < e.r ? 0.05 : 0.42); px += dx * s; py += dy * s; } } }
          e.x += PN.clamp(px, -5, 5); e.y += PN.clamp(py, -5, 5);
        }
        if (e.kx || e.ky) { e.kx *= fall; e.ky *= fall; if (Math.abs(e.kx) + Math.abs(e.ky) < 3) e.kx = e.ky = 0; }
        e.x = clamp(e.x + e.vx * m + e.kx * dt, -HALF, HALF); e.y = clamp(e.y + e.vy * m + e.ky * dt, -HALF, HALF); e.hop += m * (3 + e.speed * 0.07);
      }
      if (p.inv <= 0 && this.state === 'play') for (const e of this.around(p.x, p.y, 7)) if (e.age > 0.4 && !(e.stun > 0) && e.mode !== 'dizzy') { this.hurt(FOES[e.type].hit * PN.foeHit(e.lv), e.type); break; }
    }
    stepBoss(e, dt) {
      const p = this.p, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; let vx = 0, vy = 0, k = 3; e.mt -= dt;
      if (e.mode === 'roam') {
        const s = Math.sin(e.age * 1.7) * 0.7, c = Math.cos(s), n = Math.sin(s); vx = (dx * c - dy * n) / d * e.speed; vy = (dx * n + dy * c) / d * e.speed;
        if (e.mt < 0) { const M = this.stage.moves, m = e.trick && e.turn % 2 === 0 ? e.trick : M[(e.trick ? e.turn >> 1 : e.turn) % M.length]; e.turn++; e.shot = 0; e.spin = this.rng() * TAU; e.mode = m === 'charge' ? 'aim' : m; e.ax = dx / d; e.ay = dy / d; e.mt = { charge: 0.95, roar: 0.9, slam: 1.25, ring: 2, spiral: 4.1, douse: 1.1 }[m]; this.ev(m === 'charge' ? 'aim' : m, { x: e.x, y: e.y, boss: true }); if (m === 'slam') { e.tx = p.x + p.vx * 0.45; e.ty = p.y + p.vy * 0.45; e.sx = e.x; e.sy = e.y; } }
      } else if (e.mode === 'aim') { if (e.mt < 0) { e.mode = 'rush'; e.mt = 0.95; this.ev('rush', { x: e.x, y: e.y }); } } else if (e.mode === 'rush') { vx = e.ax * 620; vy = e.ay * 620; k = 14; if ((Math.abs(e.x) >= HALF - 2 || Math.abs(e.y) >= HALF - 2) && e.mt < 0.8) { this.ev('wall', { x: e.x, y: e.y }); this.dizzy(e, 3.2); } else if (e.mt < 0) this.dizzy(e, 1.9); } else if (e.mode === 'roar') { if (e.mt < 0) { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; this.spawn('quick', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, { stun: 0.6 }); } this.sent -= 26; this.dizzy(e, 1.4); } } else if (e.mode === 'slam') {
        const u = clamp(1 - e.mt / 1.25, 0, 1); e.air = Math.sin(u * Math.PI); e.x = PN.lerp(e.sx, clamp(e.tx, -HALF, HALF), u); e.y = PN.lerp(e.sy, clamp(e.ty, -HALF, HALF), u);
        if (e.mt < 0) { e.air = 0; this.ev('land', { x: e.x, y: e.y, r: 130 }); if (Math.hypot(p.x - e.x, p.y - e.y) < 130) this.hurt(FOES.boss.hit); this.dizzy(e, 2.2); }
      } else if (e.mode === 'ring' || e.mode === 'spiral' || e.mode === 'douse') this.stepTrick(e, dt); else if (e.mode === 'dizzy' && e.mt < 0) { e.mode = 'roam'; e.mt = e.raged ? 1.7 : 2.6; } if (e.armour && (e.armourT -= dt) <= 0) { e.armour = 0; this.ev('shellbreak', { x: e.x, y: e.y }); }
      e.vx += (vx - e.vx) * Math.min(1, dt * k); e.vy += (vy - e.vy) * Math.min(1, dt * k); if (Math.abs(e.vx) > 8) e.face = Math.sign(e.vx); else if (e.mode === 'aim') e.face = Math.sign(e.ax) || 1;
      e.x = clamp(e.x + e.vx * dt, -HALF, HALF); e.y = clamp(e.y + e.vy * dt, -HALF, HALF);
      let q = e; for (const s of e.segs) { const sx = s.x - q.x, sy = s.y - q.y, sd = Math.hypot(sx, sy) || 1, g = q === e ? 46 : 34; if (sd > g) { s.x = q.x + sx / sd * g; s.y = q.y + sy / sd * g; } q = s; }
    }

    /* ---- the girl ---- */
    hurt(n, by) {
      const p = this.p; if (p.inv > 0 || this.state !== 'play') return;
      const g = this.pet;
      if (g && g.id === 'tortoise' && g.guard <= 0) { g.guard = 15 - g.lv * 0.7; p.inv = 0.9; this.ev('block', { x: p.x, y: p.y }); this.blast(p.x, p.y, 130, 20 + g.lv * 6, 460, 'quake'); return; }
      p.hp -= n; p.inv = this.surrounded ? HURT_INV_CROWD : HURT_INV; this.ev('hurt', { x: p.x, y: p.y, n, by, hp: p.hp }); this.fumble();
      for (const e of this.around(p.x, p.y, this.surrounded ? SHOVE_R_CROWD : SHOVE_R)) if (e.r < 40) { const dx = e.x - p.x, dy = e.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; e.kx = dx / d * 330; e.ky = dy / d * 330; e.stun = Math.max(e.stun, 0.35); }
      if (p.hp <= 0) { p.hp = 0; this.state = 'lost'; this.ev('lost', { x: p.x, y: p.y }); }
    }
    stepPlayer(dt) {
      const p = this.p, i = this.input, l = Math.hypot(i.x, i.y), on = l > 0.08, n = l || 1, sp = on ? this.speed * Math.max(0.5, Math.min(1, l)) : 0, k = Math.min(1, dt * 26);
      if (this.dashT > 0) this.stepDash(dt); else { p.vx += (i.x / n * sp - p.vx) * k; p.vy += (i.y / n * sp - p.vy) * k; } p.x = clamp(p.x + p.vx * dt, -HALF + 12, HALF - 12); p.y = clamp(p.y + p.vy * dt, -HALF + 12, HALF - 12);
      if (Math.abs(p.vx) > 12) p.face = Math.sign(p.vx); if (on && this.dashT <= 0) { p.ax = i.x / n; p.ay = i.y / n; } p.moving = Math.hypot(p.vx, p.vy) / this.speed; p.inv = Math.max(0, p.inv - dt); if (p.hp < p.max && !this.surrounded && !this.fate.barren) p.hp = Math.min(p.max, p.hp + dt * (0.5 + 0.35 * this.pass('charm')));
      for (const q of this.str.lay(p.x, p.y, () => false)) this.ev('loop', { x: p.x, y: p.y, loop: q }); for (const q of this.str.loops) q.age += dt;
    }
    /* How hot her wheel burns: it fades slowly while she stands surrounded and is back at once when she runs */
    get heat() { return Math.max(WHEEL_MIN, 1 - this.crowdLong * WHEEL_FADE); }
    stepCrowd(dt) {
      const p = this.p;
      if (this.surrounded) { this.crowdLong += dt; this.freeT = p.moving >= RUNNING ? this.freeT + dt : 0; if (this.freeT >= CROWD_FREE) { this.surrounded = false; this.crowdT = this.crowdLong = 0; this.ev('surrounded', { on: false }); } }
      if ((this.crowdTick -= dt) > 0) return; this.crowdTick += CROWD_EVERY; this.crowd = this.around(p.x, p.y, CROWD_R + (this.wheel.length ? this.wheel[0].R : 0)).length;
      this.crowdT = this.crowd >= CROWD_N && p.moving < STILL ? this.crowdT + CROWD_EVERY : 0;
      if (!this.surrounded && this.crowdT > CROWD_TIME) { this.surrounded = true; this.freeT = 0; this.ev('surrounded', { on: true }); }
    }
    get reach() { const m = this.p.moving; return REACH * (1 + 0.35 * this.pass('luck')) * (m >= RUNNING ? REACH_RUN : m < STILL ? REACH_STILL : 1); }
    stepPicks(dt) {
      const p = this.p, R = this.reach, full = p.hp > p.max * PEACH_HP, all = this.state === 'won'; let n = 0;
      for (const c of this.picks) {
        c.age += dt; const dx = p.x - c.x, dy = p.y - c.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (c.pull || all || (d < R && c.age > 0.25 && !(full && c.kind === 'peach'))) { c.pull += dt; const s = Math.min(d, (200 + c.pull * 1000) * dt); c.x += dx / d * s; c.y += dy / d * s; if (d < 18) { if (c.kind === 'coin') { this.coins++; this.ev('coin', { x: c.x, y: c.y }); this.gain(c.v); } else { p.hp = Math.min(p.max, p.hp + c.v); this.ev('heal', { x: p.x, y: p.y, n: c.v }); } continue; } }
        if (c.age < 40) this.picks[n++] = c;
      }
      this.picks.length = n;
    }
    gain(v) { if (this.state !== 'play') return; this.xp += v * (1 + 0.12 * this.pass('luck')); while (this.xp >= this.need()) { this.xp -= this.need(); this.level++; this.ev('levelup', { x: this.p.x, y: this.p.y, n: this.level }); this.offer(); if (this.mastery > this.mastered) { this.mastered = this.mastery; this.ev('mastery', { n: this.mastered }); } } }
    /* The four moves the player calls grow every six levels */
    get mastery() { return Math.min(6, 1 + ((this.level / 6) | 0)); }
    /* Everything a level could still bring */
    get pool() { return Object.keys(PN.SPELLS).filter((k) => (this.spells[k] || 0) < PN.SPELL_MAX).concat(Object.keys(PN.PASSIVES).filter((k) => this.pass(k) < PN.PASSIVES[k])); }
    /* Three slips to choose from, the automatic choice first. With two sets already waiting, it just happens. */
    offer() {
      if (this.offers.length >= OFFER_MAX) { this.improve(); return; }
      const id = this.plan(); if (!id) { this.rest(); return; }
      const o = { options: [id], auto: 0, t: OFFER_TIME }; this.fill(o); this.offers.push(o); this.ev('offer', { options: o.options });
    }
    fill(o) { const rest = this.pool.filter((k) => !o.options.includes(k)); while (o.options.length < OFFER_N && rest.length) o.options.push(rest.splice(this.rng.int(rest.length), 1)[0]); }
    /* Takes slip i of the set on show. False when there is no such slip. */
    choose(i) {
      const o = this.offers[0], id = o && o.options[i]; if (!id || this.state !== 'play') return false;
      this.offers.shift(); this.take(id); return true;
    }
    /* A set still waiting may hold something that has just reached its last rank */
    recheck() {
      for (const q of this.offers) {
        const open = this.pool, spare = open.filter((k) => !q.options.includes(k)), first = q.options[q.auto]; if (q.options.every((k) => open.includes(k))) continue;
        // Swapped in place, so the slip under her finger never moves
        q.options = q.options.map((k) => (open.includes(k) ? k : spare.length ? spare.splice(this.rng.int(spare.length), 1)[0] : null)); if (q.options[q.auto] !== first) { const n = this.plan(), i = q.options.indexOf(n); if (n) { if (i >= 0) q.options[i] = q.options[q.auto]; q.options[q.auto] = n; } } q.options = q.options.filter(Boolean);
      }
      while (this.offers.length && !this.offers[0].options.length) { this.offers.shift(); this.rest(); }
    }
    rest() { this.p.hp = Math.min(this.p.max, this.p.hp + 25); }
    stepOffers(dt) { const o = this.offers[0]; if (o && (o.t -= dt) <= 0) this.choose(o.auto); }
    improve() { const id = this.plan(); if (id) this.take(id); else this.rest(); return id; }
    /* One level, one upgrade, chosen for her: a new spell while she knows few, then the spells she
       has already put the most into, with a passive every third time. A charm comes early if she is hurt. */
    plan() {
      const n = this.taken = (this.taken || 0) + 1, open = Object.keys(this.spells).filter((k) => this.spells[k] < PN.SPELL_MAX), fresh = this.order.find((k) => !this.spells[k]), known = Object.keys(this.spells).length;
      const free = Object.keys(PN.PASSIVES).filter((k) => this.pass(k) < PN.PASSIVES[k]); let id;
      if (this.p.hp < this.p.max * 0.45 && free.includes('charm') && n - (this.charmed || -9) > 2) { id = 'charm'; this.charmed = n; } else if (n % 3 === 0 && free.length) id = this.rng() < 0.6 ? ['power', 'haste', 'wide'].find((k) => free.includes(k) && this.pass(k) <= n / 9) || free[this.rng.int(free.length)] : free[this.rng.int(free.length)];
      else if (fresh && known < 3 + n / 4) id = fresh; else if (open.length) { open.sort((a, b) => this.spells[b] - this.spells[a]); id = this.rng() < 0.55 ? open[0] : open[this.rng.int(open.length)]; } else id = fresh || free[0];
      return id || null;
    }
    take(id) {
      const spell = !!PN.SPELLS[id];
      if (spell) { this.spells[id] = (this.spells[id] || 0) + 1; this.cd[id] = 0.2; if (this.spells[id] === PN.SPELL_MAX) this.ev('awaken', { x: this.p.x, y: this.p.y, id }); } else { this.passives[id] = this.pass(id) + 1; if (id === 'charm') { this.p.max += 22; this.p.hp = Math.min(this.p.max, this.p.hp + 45); } if (id === 'long') this.str.max = this.maxString(); }
      this.ev('learn', { id, k: spell ? this.spells[id] : this.passives[id], spell }); if (spell) this.match(); this.recheck();
    }

    step(dt) {
      this.t += dt; this.tick++; const live = this.state === 'play';
      if (live) { this.stepPlayer(dt); this.direct(dt); this.stepOffers(dt); } else { this.p.vx *= 0.9; this.p.vy *= 0.9; this.p.moving *= 0.9; }
      this.rebuild();
      if (live) { this.stepCrowd(dt); this.cast(dt); } this.stepSpells(dt); this.stepVortex(dt); this.stepUlt(dt); if (live) { this.stepPet(dt); this.stepRelics(dt); this.stepGoal(dt); } for (const b of this.burns) this.stepBurn(b, dt); this.burns = this.burns.filter((b) => !b.done);
      const due = []; for (const l of this.later) if ((l.t -= dt) <= 0) { l.out = true; due.push(l); } if (due.length) { this.later = this.later.filter((l) => !l.out); for (const l of due) l.fn(); }
      this.slowT = Math.max(0, this.slowT - dt); this.stringCd = Math.max(0, this.stringCd - dt); this.dashCd = Math.max(0, this.dashCd - dt); this.vortexCd = Math.max(0, this.vortexCd - dt); if ((this.comboT -= dt) <= 0 && this.combo) this.combo = 0;
      if (this.state !== 'lost') this.stepFoes(dt, this.slowT > 0 ? 0.35 : 1);
      for (const b of this.blobs) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - this.p.x, b.y - this.p.y) < 17) { b.out = true; this.hurt(b.hit); } if (b.t > 3.2) b.out = true; } this.blobs = this.blobs.filter((b) => !b.out);
      this.stepPicks(dt);
      let n = 0; const F = this.foes; for (let i = 0; i < F.length; i++) if (!F[i].dead) F[n++] = F[i]; if (n !== F.length) { F.length = n; this.rebuild(); }
    }
    seals() { const S = this.stage; return [this.state === 'won', this.bestUlt >= S.goalUlt, this.bestLoop >= S.goalLoop].concat(S.goal && !S.endless ? [!!(this.goal && this.goal.done)] : []); }
  };
})();
