/* The simulation. No DOM, no canvas, no audio: feed it input, read `events`.
   World units: origin at the reactor, window radius 322. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  const PHOTON_CAP = 1500, SPAWN_R = 480;
  AB.SPAWN_R = SPAWN_R;

  AB.Sim = class {
    constructor(level, opts) {
      opts = opts || {};
      this.level = level;
      this.rng = AB.makeRng(opts.seed || 1);
      const forge = opts.forge || {};
      this.forge = forge;
      this.up = {};
      for (const u of AB.UPGRADES) this.up[u.id] = 0;
      this.events = [];
      this.state = 'play';           // play | won | lost
      this.time = 0;
      this.floor = 1;
      this.newWindow(level.endless ? 'petal' : AB.CHAPTERS[level.ch - 1].design);
      this.photons = []; this.foes = []; this.cores = []; this.booms = []; this.echoes = [];
      this.armorMax = 5;
      this.armor = this.armor0 = (level.boss ? 4 : 3) + (forge.wick || 0);  // boss fights are long: one petal of grace
      this.invuln = 0;
      this.score = 0; this.chain = 0; this.bestChain = 0; this.mult = 1; this.bestMult = 1; this.comboT = 0;
      this.held = 0; this.colors = [0, 0, 0];
      this.cur = { x: 0, y: -160, down: false, seen: false };
      this.hist = [];
      this.vel = { x: 0, y: 0, speed: 0 };
      this.holdT = 0; this.leakT = 0; this.breakCd = 0;
      this.turn = 0; this.turnPath = 0; this.turnA = null; this.turnP = [0, 0];
      this.last = { t: -9, dir: 0 };
      this.scale = 1; this.stop = 0;
      this.draftsTaken = 0; this.draftDue = false;
      this.killsForEmber = 0; this.turretT = 3;
      this.eventT = level.endless || level.ch > 1 ? 32 : 1e9; this.lastEvent = ''; this.drought = 0; this.droughtColor = 0;
      this.stats = { kills: 0, grazes: 0, perfects: 0, flings: 0, hits: 0, specials: 0, breaks: 0 };
      this.coreT = 2.5; this.trickleT = 0; this.streamT = 1;
      this.mirrors = [];
      const nm = level.mirrors || 0;
      for (let i = 0; i < nm; i++) this.mirrors.push({ orbit: 0.6 + i * Math.PI, a: 0.5 + i * 1.6, spin: i ? -0.27 : 0.34, len: 140, x: 0, y: 0 });
      this.night = level.night ? { r: 420, phase: 0, t: 0 } : null;
      this.dir = new AB.Director(this);
      this.tut = level.tutorial && !opts.skipTutorial ? { step: 0, t: 0 } : null;
      if (this.tut) this.addCore(-170, -40, 0, 1e9);
      else for (let i = 0; i < 1 + (forge.spark || 0); i++) this.addCoreRandom();
      if (!this.tut) { this.addStream(); this.addStream(); }
    }

    emit(t, d) { this.events.push(Object.assign({ t }, d)); }
    newWindow(design) { this.win = new AB.Rosette(design, this.level.charge * (1 + (this.floor - 1) * 0.12)); }

    /* ---- derived stats ---- */
    get magnetR() { return 205 + this.up.magnet * 45 + (this.forge.lens || 0) * 14; }
    get capacity() { return 130 + this.up.capacity * 45 + (this.forge.frame || 0) * 12; }
    get orbitR() { return Math.min(92, 34 + Math.sqrt(this.held) * 4.2); }
    get comboWindow() { return 4.2; }
    get lightGain() { return 1 + (this.forge.kiln || 0) * 0.12; }
    get perfectPhase() { return (this.holdT % 1.7) / 1.7; }
    get perfectLo() { return 0.72 - this.up.perfect * 0.07; }
    get inPerfect() { const p = this.perfectPhase; return this.held >= 18 && p >= this.perfectLo && p <= 0.97; }
    get circle() { return Math.min(1, Math.abs(this.turn) / 5.24); }
    get weapon() {
      const n = this.held, c = this.colors;
      if (!n) return 'none';
      if (n >= 45 && c[0] / n > 0.2 && c[1] / n > 0.2 && c[2] / n > 0.2) return 'white';
      if (c[0] >= c[1] && c[0] >= c[2]) return 'red';
      return c[1] >= c[2] ? 'green' : 'blue';
    }
    pickColor() { return this.drought > 0 ? this.droughtColor : this.rng.int(3); }

    /* ---- spawning ---- */
    photon(x, y, vx, vy, color, state, life) {
      if (this.photons.length >= PHOTON_CAP) return null;
      const r = this.rng;
      const p = { x, y, vx, vy, color, state: state || 'free', life: life || 6, a: 0, off: r.range(-7, 11), follow: r.range(10, 17),
        spin: r.range(2.6, 4.2), dmg: 1, pierce: 0, homing: false, target: null, re: 0, pt: 0, dep: 0, stream: false, bounced: false, hit: null };
      this.photons.push(p);
      return p;
    }
    burst(x, y, n, color, v0, v1, life) {
      for (let i = 0; i < n; i++) {
        const a = this.rng() * TAU, v = this.rng.range(v0, v1);
        this.photon(x, y, Math.cos(a) * v, Math.sin(a) * v, color, 'free', life * this.rng.range(0.7, 1.3));
      }
    }
    addStream() {
      const r = this.rng, col = this.pickColor(), a = r() * TAU, dir = a + Math.PI / 2 + r.range(-0.35, 0.35);
      const d = r.range(90, 290), cx = Math.cos(a) * d, cy = Math.sin(a) * d, len = r.range(260, 420), v = r.range(70, 120);
      for (let i = 0; i < 34; i++) {
        const t = r() - 0.5, off = (r() + r() - 1) * 26;
        const p = this.photon(cx + Math.cos(dir) * len * t - Math.sin(dir) * off, cy + Math.sin(dir) * len * t + Math.cos(dir) * off,
          Math.cos(dir) * v, Math.sin(dir) * v, col, 'free', r.range(7, 11));
        if (p) p.stream = true;
      }
    }
    addCore(x, y, color, life) {
      const c = { x, y, color, r: 20, life: life || 16, age: 0, dead: false };
      this.cores.push(c);
      this.emit('core', { x, y, color });
      return c;
    }
    /* Cores favour dark glass, and usually carry the colour that glass wants. */
    addCoreRandom() {
      const dark = this.win.panes.filter((p) => !p.on);
      const pane = this.rng.pick(dark.length ? dark : this.win.panes);
      for (const c of this.cores) if (Math.hypot(c.x - pane.cx, c.y - pane.cy) < 60) return;
      this.addCore(pane.cx, pane.cy, this.drought > 0 ? this.droughtColor : this.rng() < 0.65 ? pane.target : this.rng.int(3));
    }

    /* ---- scoring and glass ---- */
    addChain(n) {
      this.chain += n;
      this.bestChain = Math.max(this.bestChain, this.chain);
      this.comboT = this.comboWindow;
      const m = Math.min(8, 1 + Math.floor(this.chain / 5));
      if (m > this.mult) { this.mult = m; this.bestMult = Math.max(this.bestMult, m); this.emit('mult', { n: m }); }
    }
    addScore(base, x, y, show) {
      const pts = Math.round(base * this.mult);
      this.score += pts;
      if (show) this.emit('points', { x, y, n: pts, big: base >= 1000 });
    }
    lightPane(pane, color, amount) {
      if (!pane || this.tut && this.tut.step < 2) return;
      const res = this.win.light(pane, color, amount * this.lightGain);
      if (!res) return;
      this.addScore(res === 'locked' ? 300 : 150, pane.cx, pane.cy, false);
      if (this.chain) this.comboT = Math.max(this.comboT, 2.5);
      this.emit('pane', { pane, locked: res === 'locked' });
    }
    lightArea(x, y, radius, color, amount) {
      for (const p of this.win.panes) if (Math.hypot(p.cx - x, p.cy - y) < radius) this.lightPane(p, color, amount);
    }

    /* ---- combat ---- */
    damage(e, dmg, kx, ky, src) {
      if (e.dead || e.enter > 0) return false;
      if (e.type === 'mirror' && src && !src.bounced && !src.homing) {
        const v = Math.hypot(src.vx, src.vy) || 1;
        if ((Math.cos(e.a) * src.vx + Math.sin(e.a) * src.vy) / v < -0.3) {
          e.flash = 0.5; this.ricochet(src, e);
          if (e.sayCd <= 0) { e.sayCd = 1.4; this.emit('immune', { x: e.x, y: e.y - e.r - 12 }); }
          return false;
        }
      }
      if (e.type === 'queen' && e.eat > 0) dmg *= 2;
      e.hp -= dmg; e.flash = 1;
      if (this.chain) this.comboT = Math.max(this.comboT, 1.6);
      const k = AB.FOES[e.type].boss ? 0 : e.type === 'bulwark' ? 0.08 : 0.32;
      e.vx += kx * k; e.vy += ky * k;
      if (e.hp <= 0) this.kill(e, src ? src.color : e.color);
      return true;
    }
    ricochet(p, e) {
      const a = Math.atan2(p.y - e.y, p.x - e.x) + this.rng.range(-0.4, 0.4);
      p.state = 'free'; p.vx = Math.cos(a) * 260; p.vy = Math.sin(a) * 260; p.life = 3;
    }
    kill(e, color) {
      if (e.dead) return;
      const f = AB.FOES[e.type];
      e.dead = true;
      this.stats.kills++;
      this.addChain(1);
      this.addScore(f.score * (e.elite ? 3 : 1), e.x, e.y - e.r, f.score >= 300 || e.elite || this.mult >= 3);
      this.burst(e.x, e.y, e.elite ? f.drops * 2 : f.drops, e.color, 50, 230, 6);
      this.emit('kill', { x: e.x, y: e.y, r: e.r, type: e.type, color: e.color, elite: e.elite });
      this.lightPane(this.win.paneAt(e.x, e.y), color, 0.55);
      if (this.up.spill) this.lightArea(e.x, e.y, 60 + this.up.spill * 35, color, 0.22 * this.up.spill);
      if (e.elite) this.addCore(e.x, e.y, e.color);
      if (this.up.ember && !f.boss && ++this.killsForEmber >= 13 - this.up.ember * 4) {
        this.killsForEmber = 0;
        const d = Math.hypot(e.x, e.y) || 1, k = Math.min(1, 290 / d);
        this.addCore(e.x * k, e.y * k, e.color);
      }
      if (f.boss) this.bossDown(e);
    }
    bossDown(e) {
      this.emit('bossdown', { x: e.x, y: e.y });
      for (const o of this.foes) if (!o.dead) { o.dead = true; this.emit('kill', { x: o.x, y: o.y, r: o.r, type: o.type, color: o.color }); }
      for (const p of this.win.panes) if (!p.on) { p.on = true; p.color = p.target; p.glow = 1; this.win.onCount++; }
      this.finish();
    }
    detonate(c) {
      if (c.dead) return;
      c.dead = true;
      this.addChain(2);
      this.addScore(250, c.x, c.y - 30, true);
      this.burst(c.x, c.y, 84, c.color, 70, 470, 6.5);
      this.lightArea(c.x, c.y, 92, c.color, 0.4);
      this.stop = Math.max(this.stop, 0.05);
      this.emit('boom', { x: c.x, y: c.y, color: c.color });
      for (const e of this.foes) {
        const d = Math.hypot(e.x - c.x, e.y - c.y);
        if (!e.dead && d < 125 + e.r) this.damage(e, 3, (e.x - c.x) * 3, (e.y - c.y) * 3, { color: c.color, homing: true });
      }
      for (const o of this.cores) if (!o.dead && Math.hypot(o.x - c.x, o.y - c.y) < 160) this.booms.push({ c: o, t: 0.12 });
      if (this.tut && this.tut.step === 0) this.tutStep(1);
    }
    launch(p, weapon, dir, mul, from) {
      const r = this.rng, u = this.up.pierce;
      let a, v;
      p.state = 'proj'; p.homing = false; p.target = null; p.hit = null; p.bounced = false; p.stream = false;
      if (weapon === 'halo') { a = p.a; v = r.range(560, 800); p.dmg = 2; p.pierce = 2 + u; p.pt = 0.75; }
      else if (weapon === 'white') { a = p.a; v = r.range(520, 760); p.color = 3; p.dmg = 2; p.pierce = 1 + u; p.pt = 0.75; }
      else if (weapon === 'weak') { a = p.a; v = r.range(280, 400); p.dmg = 1; p.pierce = u; p.pt = 0.6; }
      else if (weapon === 'red') { a = dir + r.range(-0.6, 0.6); v = r.range(520, 740); p.dmg = 1.2; p.pierce = u; p.pt = 0.7; }
      else if (weapon === 'green') { a = dir + r.range(-0.85, 0.85); v = r.range(430, 580); p.dmg = 0.9; p.pierce = u; p.pt = 1.4; p.homing = true; p.re = r() * 0.1; }
      else { a = dir + r.range(-0.07, 0.07); v = r.range(820, 1040); p.dmg = 1.6; p.pierce = 3 + u; p.pt = 0.75; }
      p.dmg *= mul;
      p.dep = r() * Math.min(0.55, p.pt);
      p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
      if (from) { p.x = from.x + Math.cos(p.a) * from.r * 0.55; p.y = from.y + Math.sin(p.a) * from.r * 0.55; }
    }
    fling() {
      const n = this.held;
      if (!n) return;
      const C = this.cur, v = this.vel, dir = Math.atan2(v.y, v.x);
      const halo = n >= 15 && this.circle >= 1 && this.turnPath > 170;
      const flick = v.speed > 170;
      const base = this.weapon;
      const weapon = halo ? 'halo' : base === 'white' ? 'white' : flick ? base : 'weak';
      const perfect = this.inPerfect, mul = perfect ? 1.5 : 1;
      const from = { x: C.x, y: C.y, r: this.orbitR };
      this.stats.flings++;
      for (const p of this.photons) if (p.state === 'held') this.launch(p, weapon, dir, mul, from);
      this.held = 0; this.colors = [0, 0, 0];
      if (perfect) { this.stats.perfects++; this.stop = Math.max(this.stop, 0.05); }
      if (halo || weapon === 'white') this.stats.specials++;
      this.emit('fling', { x: C.x, y: C.y, weapon, base, dir, n, perfect, r: from.r });
      if (this.up.echo && weapon !== 'weak') this.echoes.push({ t: 0.32, weapon, base, dir, mul, x: C.x, y: C.y, n: Math.round(n * (0.15 + 0.15 * this.up.echo)) });
      if (weapon !== 'weak' && weapon !== 'halo' && weapon !== 'white') {
        // Crossburst: two flings in clearly different directions within 1.2 s
        if (this.time - this.last.t < 1.2 && Math.abs(AB.wrapAngle(dir - this.last.dir)) > 0.85 && n >= 12) {
          const col = weapon === 'red' ? 0 : weapon === 'green' ? 1 : 2, m = Math.min(44, 18 + Math.round(n * 0.25));
          for (let i = 0; i < m; i++) {
            const arm = [dir, this.last.dir, dir + Math.PI, this.last.dir + Math.PI][i % 8 < 3 ? 0 : i % 8 < 6 ? 1 : i % 8 - 4];
            const p = this.photon(C.x, C.y, 0, 0, col, 'proj', 6);
            if (p) { this.launch(p, 'blue', arm, 1.2 * mul); }
          }
          this.addChain(2); this.stats.specials++;
          this.emit('cross', { x: C.x, y: C.y, a: dir, b: this.last.dir });
          this.last.t = -9;
        } else this.last = { t: this.time, dir };
      }
      if (this.tut && this.tut.step === 2 && weapon !== 'weak') this.tutStep(3);
    }
    breakRing(e) {
      this.breakCd = 1.3; this.stats.breaks++;
      let n = Math.ceil(this.held * 0.5);
      for (const p of this.photons) {
        if (n <= 0) break;
        if (p.state !== 'held') continue;
        this.dropHeld(p, 330); n--;
      }
      const dx = e.x - this.cur.x, dy = e.y - this.cur.y, d = Math.hypot(dx, dy) || 1;
      e.vx += dx / d * 300; e.vy += dy / d * 300;
      this.holdT = 0;
      this.emit('break', { x: this.cur.x, y: this.cur.y });
    }
    dropHeld(p, v) {
      p.state = 'free'; p.life = 2.6; p.vx = Math.cos(p.a) * v; p.vy = Math.sin(p.a) * v; p.cd = 0.5;
      this.held--; this.colors[p.color]--;
    }
    hitReactor(e) {
      const f = AB.FOES[e.type];
      if (f.boss) { const d = Math.hypot(e.x, e.y) || 1; e.x = e.x / d * 250; e.y = e.y / d * 250; }
      else { e.dead = true; this.emit('kill', { x: e.x, y: e.y, r: e.r, type: e.type, color: e.color, silent: true }); }
      if (this.invuln > 0 || this.state !== 'play' || this.immortal) return;
      this.armor--; this.invuln = 1.4; this.stats.hits++;
      this.emit('hurt', { left: this.armor });
      if (this.armor <= 0) { this.state = 'lost'; this.emit('lost'); }
    }
    finish() {
      if (this.level.endless) {
        this.floor++;
        this.addScore(2000 * this.floor, 0, -110, true);
        this.armor = Math.min(this.armorMax, this.armor + 1);
        this.emit('floor', { n: this.floor });
        for (const e of this.foes) if (!e.dead) { e.dead = true; this.emit('kill', { x: e.x, y: e.y, r: e.r, type: e.type, color: e.color }); }
        this.newWindow(['petal', 'facet', 'swirl'][(this.floor - 1) % 3]);
        this.draftsTaken = 0;
        this.dir.pause(3);
        return;
      }
      if (this.state !== 'play') return;
      this.state = 'won';
      for (const e of this.foes) if (!e.dead) { e.dead = true; this.emit('kill', { x: e.x, y: e.y, r: e.r, type: e.type, color: e.color }); }
      this.emit('won');
    }

    /* ---- drafts ---- */
    draftCards() {
      const pool = AB.UPGRADES.filter((u) => this.up[u.id] < u.max
        && !(u.needs === 'mirrors' && !this.mirrors.length) && !(u.needs === 'hurt' && this.armor >= this.armor0));
      const out = [], n = this.forge.choice ? 4 : 3;
      while (out.length < n && pool.length) out.push(pool.splice(this.rng.int(pool.length), 1)[0]);
      return out;
    }
    takeUpgrade(id) {
      this.up[id]++;
      this.draftDue = false; this.draftsTaken++;
      if (id === 'armor') this.armor = Math.min(this.armorMax, this.armor + 1);
      this.invuln = Math.max(this.invuln, 0.8);
    }

    /* ---- tutorial (level 1-1 only) ---- */
    tutStep(n) {
      this.tut.step = n; this.tut.t = 0;
      if (n === 2) for (let i = 0; i < 4; i++) {
        const e = this.dir.spawn('husk', 0.12 + (i - 1.5) * 0.17, 300, 1);
        e.speed = 7;
      }
      if (n >= 3) { this.coreT = 1; }
      this.emit('tut', { step: n });
    }
    updateTutorial(dt) {
      const T = this.tut;
      T.t += dt;
      if (T.step === 1 && this.held >= 24) this.tutStep(2);
      if (T.step === 1 || T.step === 2) {
        const loose = this.photons.length;
        if (loose < 24 && !this.cores.length) this.addCore(-170, -40, 0, 1e9);
      }
      if (T.step === 3 && !this.foes.some((e) => !e.dead)) this.tutStep(4);
      else if (T.step === 3 && T.t > 9) this.tutStep(4);
      if (T.step === 4 && T.t > 6) { this.tut = null; this.emit('tut', { step: 5 }); }
    }

    /* ---- input ---- */
    pointer(type, x, y, ox, oy) {
      const C = this.cur;
      C.seen = true; C.rx = x; C.ry = y; C.ox = ox || 0; C.oy = oy || 0;
      if (type === 'down') {
        C.down = true; C.x = x; C.y = y;
        this.hist = [[x, y]];
        this.holdT = 0; this.leakT = 0; this.turn = 0; this.turnPath = 0; this.turnA = null; this.turnP = [x, y];
        if (this.state !== 'play') return;
        for (const c of this.cores) if (!c.dead && Math.hypot(c.x - x, c.y - y) < c.r + 24) { this.detonate(c); break; }
        this.emit('hold');
      } else if (type === 'up' && C.down) {
        this.hist.push([x, y]); this.measure();
        // People often stop just before letting go: honour the flick from the last fifth of a second
        for (let back = 1, now = this.vel; back <= 11; back++) { this.measure(back); if (this.vel.speed <= Math.max(420, now.speed)) this.vel = now; else now = this.vel; }
        C.down = false;
        if (this.state === 'play') this.fling();
        this.emit('release');
      }
    }
    measure(back) {
      const h = this.hist, n = h.length - (back || 0), k = Math.min(n - 1, 7);
      if (k < 1) { this.vel = { x: 0, y: 0, speed: 0 }; return; }
      const t = k / 60, a = h[n - 1], b = h[n - 1 - k];
      const vx = (a[0] - b[0]) / t, vy = (a[1] - b[1]) / t;
      this.vel = { x: vx, y: vy, speed: Math.hypot(vx, vy) };
    }
    trackCircle() {
      const C = this.cur, dx = C.rx - this.turnP[0], dy = C.ry - this.turnP[1], d = Math.hypot(dx, dy);
      if (d < 8) return;
      const a = Math.atan2(dy, dx);
      if (this.turnA !== null) {
        const w = AB.wrapAngle(a - this.turnA);
        if (Math.sign(w) === Math.sign(this.turn) || Math.abs(this.turn) < 0.4) this.turn += w; else this.turn *= 0.8;
        this.turnPath += d;
      }
      this.turnA = a; this.turnP = [C.rx, C.ry];
    }

    /* ---- one fixed step (1/60 s of real time) ---- */
    step(dt) {
      const C = this.cur, r = this.rng, playing = this.state === 'play';
      const slow = [0.55, 0.42, 0.32][this.up.slow];
      this.scale += ((playing && C.down ? slow : 1) - this.scale) * Math.min(1, dt * 9);
      this.stop = Math.max(0, this.stop - dt);
      const w = dt * this.scale * (this.stop > 0 ? 0.12 : 1);     // world time
      const s = dt * (0.55 + 0.45 * this.scale);                  // suction time stays responsive
      this.time += dt;
      this.invuln = Math.max(0, this.invuln - dt);
      this.breakCd = Math.max(0, this.breakCd - dt);
      if (C.seen) {
        const k = Math.min(1, dt * 28);
        C.x += (C.rx + C.ox - C.x) * k; C.y += (C.ry + C.oy - C.y) * k;
        this.hist.push([C.rx, C.ry]);
        if (this.hist.length > 20) this.hist.shift();
        this.measure();
        if (C.down) this.trackCircle();
      }
      for (const p of this.win.panes) p.glow = Math.max(0, p.glow - dt * 1.3);
      if (!playing) { AB.stepPhotons(this, w, s); return; }

      if (C.down) {
        this.holdT += dt;
        if (this.holdT > 3.6 && this.held > 0) {          // held too long: the ring leaks
          this.leakT -= dt;
          if (this.leakT <= 0) {
            this.leakT = 0.1;
            const p = this.photons.find((q) => q.state === 'held');
            if (p) this.dropHeld(p, 240);
          }
        }
      }
      if (this.tut) this.updateTutorial(dt);
      const calm = this.tut && this.tut.step < 3;
      if (!calm) {
        this.streamT -= dt;
        if (this.streamT <= 0) { this.streamT = r.range(4, 6); this.addStream(); }
        this.trickleT -= dt;
        if (this.trickleT <= 0) {
          this.trickleT = 0.45;
          const a = r() * TAU, d = r.range(90, 330);
          const p = this.photon(Math.cos(a) * d, Math.sin(a) * d, -Math.sin(a) * 45, Math.cos(a) * 45, this.pickColor(), 'free', 8);
          if (p) p.stream = true;
        }
        this.coreT -= dt;
        const live = this.cores.length;
        const loose = this.photons.length;
        if (this.coreT <= 0 || (!live && loose < 40)) {
          this.coreT = this.level.coreEvery * r.range(0.85, 1.2);
          if (live < 4) this.addCoreRandom();
        }
        this.dir.step(w, dt);
        this.randomEvents(dt);
      }
      this.drought = Math.max(0, this.drought - dt);
      for (const m of this.mirrors) {
        m.orbit += w * 0.12; m.a += w * m.spin;
        m.x = Math.cos(m.orbit) * 200; m.y = Math.sin(m.orbit) * 200;
      }
      if (this.night) this.stepNight(dt);
      if (this.chain) {
        this.comboT -= dt;
        if (this.comboT <= 0) { if (this.mult > 2) this.emit('combolost'); this.chain = 0; this.mult = 1; this.comboT = 0; }
      }
      for (const b of this.booms) { b.t -= dt; if (b.t <= 0) this.detonate(b.c); }
      this.booms = this.booms.filter((b) => b.t > 0);
      for (const c of this.cores) { c.life -= dt; c.age += dt; }
      this.cores = this.cores.filter((c) => !c.dead && c.life > 0);
      for (const e of this.echoes) {
        e.t -= dt;
        if (e.t > 0) continue;
        const col = { red: 0, green: 1, blue: 2, white: 3 }[e.base];
        for (let i = 0; i < e.n; i++) {
          const p = this.photon(e.x, e.y, 0, 0, col, 'proj', 6);
          if (p) { p.a = r() * TAU; this.launch(p, e.weapon, e.dir, e.mul); p.color = col; }
        }
        this.emit('echo', { x: e.x, y: e.y, color: col });
      }
      this.echoes = this.echoes.filter((e) => e.t > 0);
      if (this.up.turret) {
        this.turretT -= w;
        if (this.turretT <= 0 && this.foes.length) {
          this.turretT = 3.4 - this.up.turret * 0.7;
          const on = this.win.panes.filter((p) => p.on);
          for (let i = 0; i < 5 && on.length; i++) {
            const q = on.splice(r.int(on.length), 1)[0], a = r() * TAU;
            const p = this.photon(q.cx, q.cy, 0, 0, q.color, 'proj', 6);
            if (p) { this.launch(p, 'green', a, 1); p.dmg = 1; p.dep = 9; q.glow = Math.max(q.glow, 0.5); }
          }
        }
      }
      AB.stepFoes(this, w, dt);
      AB.stepPhotons(this, w, s);
      this.foes = this.foes.filter((e) => !e.dead);

      if (this.win.done && !this.level.boss) this.finish();
      const D = this.level.drafts, frac = this.level.boss && this.dir.boss ? this.dir.bossProgress() : this.win.onCount / this.win.total;
      if (this.state === 'play' && !this.draftDue && this.draftsTaken < D.length && frac >= D[this.draftsTaken]) this.draftDue = true;
    }
    stepNight(dt) {
      const N = this.night;
      N.t += dt;
      const c = N.t % 24, closing = c > 9 && c < 19;
      if (closing && N.phase === 0) { N.phase = 1; this.emit('night', { on: true }); }
      if (!closing && N.phase === 1) { N.phase = 0; this.emit('night', { on: false }); }
      N.warn = c > 6.5 && c <= 9;
      N.r += ((closing ? 205 : 420) - N.r) * Math.min(1, dt * 0.6);
    }
    randomEvents(dt) {
      this.eventT -= dt;
      if (this.eventT > 0) return;
      this.eventT = this.rng.range(30, 38);
      const kind = this.rng.pick(['storm', 'drought', 'pulse'].filter((k) => k !== this.lastEvent));
      this.lastEvent = kind;
      if (kind === 'storm') {
        const c = this.pickColor();
        for (let i = 0; i < 110; i++) this.photon(this.rng.range(-330, 330), -330 - this.rng() * 160, this.rng.range(-40, 40), this.rng.range(110, 230), c, 'free', 7);
        this.emit('event', { kind, color: c });
      } else if (kind === 'drought') {
        this.droughtColor = this.rng.int(3); this.drought = 14;
        this.emit('event', { kind, color: this.droughtColor });
      } else {
        for (let i = 0; i < 90; i++) {
          const p = this.photon(0, 0, 0, 0, 3, 'proj', 5);
          if (p) { p.a = i / 90 * TAU; this.launch(p, 'white', 0, 1); }
        }
        this.emit('event', { kind, color: 3 });
      }
    }

    /* ---- results ---- */
    stars() {
      const [kind, n] = this.level.star;
      const third = kind === 'tuned' ? this.win.lockedCount >= n : kind === 'combo' ? this.bestMult >= n : this.up.armor === 0 && this.stats.hits === 0;
      return [this.state === 'won', this.state === 'won' && this.stats.hits <= 1, this.state === 'won' && third];
    }
  };
})();
