/* The simulation. No DOM, no canvas, no audio: feed it input, read `events`.
   World units: origin at the reactor, window radius 322. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  const PHOTON_CAP = 1100, SPAWN_R = 480;
  const CHAIN_GRACE = 1.15, FUSE = 0.085, FOCUS = 2.4;   // seconds
  AB.CHAIN_GRACE = CHAIN_GRACE;   // HUD countdown reads the same grace the chain uses
  AB.SPAWN_R = SPAWN_R;
  AB.RIM = 366;                    // foes can be hit once they cross the stone frame, so a burst always has glass under it

  AB.blastPower = (e) => (e.type === 'needle' ? 0.75 : AB.FOES[e.type].boss ? 2 : e.elite ? 1.7 : e.type === 'bulwark' ? 1.55 : e.type === 'mirror' ? 1.2 : 1);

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
      this.photons = []; this.foes = []; this.cores = []; this.booms = [];
      this.armorMax = 5;
      this.armor = this.armor0 = (level.boss ? 4 : 3) + (forge.wick || 0);  // boss fights are long: one petal of grace
      this.invuln = 0;
      this.score = 0; this.chain = 0; this.bestChain = 0; this.chainT = 0;
      this.blasts = []; this.waves = [];
      this.dawnM = 0;                // 0..1, full = the next release is a Daybreak
      this.aim = null; this.aimT = 0;
      this.held = 0; this.colors = [0, 0, 0];
      this.cur = { x: 0, y: -160, down: false, seen: false };
      this.hist = [];
      this.vel = { x: 0, y: 0, speed: 0 };
      this.holdT = 0; this.breakCd = 0; this.emptyHold = false; this.emptySaid = false;
      this.scale = 1; this.stop = 0;
      this.draftsTaken = 0; this.draftDue = false;
      this.killsForEmber = 0; this.turretT = 3;
      this.eventT = level.endless || level.ch > 1 ? 32 : 1e9; this.lastEvent = '';
      this.stats = { kills: 0, flings: 0, hits: 0, breaks: 0, dawns: 0 };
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
    get lightGain() { return 1 + (this.forge.kiln || 0) * 0.12; }
    get mult() { return Math.min(8, 1 + Math.floor(this.chain / 4)); }
    /* Flick strength 0..1: a slow drag-release is the baseline, a fast flick is the skill ceiling. */
    get flickBoost() { return AB.clamp((this.vel.speed - 320) / 900, 0, 1); }
    get dawnReady() { return this.dawnM >= 1; }
    get focus() { return FOCUS + this.up.slow * 1.1; }           // how long gathering keeps the world slow
    /* Longer reactions burn brighter: a lone kill half-lights a pane, the seventh in a chain lights it outright. */
    blastLight(link) { return Math.min(1.7, 0.3 + link * 0.1); }
    blastDamage(link) { return 5 + Math.min(12, link * 0.35); }
    get weapon() {
      const n = this.held, c = this.colors;
      if (!n) return 'none';
      if (c[0] >= c[1] && c[0] >= c[2]) return 'red';
      return c[1] >= c[2] ? 'green' : 'blue';
    }
    pickColor() { return this.rng.int(3); }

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
      this.addCore(pane.cx, pane.cy, this.rng() < 0.65 ? pane.target : this.rng.int(3));
    }

    /* ---- scoring and glass ---- */
    addChain(n) {
      const before = this.chain;
      this.chain += n; this.chainT = CHAIN_GRACE;
      this.bestChain = Math.max(this.bestChain, this.chain);
      this.emit('chain', { n: this.chain });
      for (const m of [5, 10, 15]) if (before < m && this.chain >= m) this.emit('milestone', { n: m, tier: m / 5 });
    }
    /* A reaction pays when it burns out: twice as long is worth four times as much. */
    settle() {
      const n = this.chain, pts = n >= 3 ? 25 * n * n : 0;
      this.score += pts; this.chain = 0; this.chainT = 0;
      this.emit('settle', { n, pts });
    }
    addScore(base, x, y, show) {
      const pts = Math.round(base * this.mult);
      this.score += pts;
      if (show) this.emit('points', { x, y, n: pts, big: base >= 1000 });
    }
    lightPane(pane, amount) {
      if (!pane || this.tut && this.tut.step < 2) return;
      const res = this.win.light(pane, amount * this.lightGain);
      if (!res) return;
      this.addScore(res === 'locked' ? 300 : 150, pane.cx, pane.cy, false);
      this.emit('pane', { pane, locked: res === 'locked' });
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
      const k = AB.FOES[e.type].boss ? 0 : e.type === 'bulwark' ? 0.08 : 0.32;
      e.vx += kx * k; e.vy += ky * k;
      if (e.hp <= 0) this.kill(e);
      return true;
    }
    ricochet(p, e) {
      const a = Math.atan2(p.y - e.y, p.x - e.x) + this.rng.range(-0.4, 0.4);
      p.state = 'free'; p.vx = Math.cos(a) * 260; p.vy = Math.sin(a) * 260; p.life = 3;
    }
    /* A fallen foe is a lit fuse: it bursts a moment later in the colour of its heart. */
    kill(e) {
      if (e.dead) return;
      const f = AB.FOES[e.type];
      e.dead = true;
      this.stats.kills++;
      this.addChain(1);
      this.addScore(f.score * (e.elite ? 3 : 1), e.x, e.y - e.r, f.score >= 300 || e.elite);
      this.emit('kill', { x: e.x, y: e.y, r: e.r, type: e.type, color: e.color, elite: e.elite });
      this.blasts.push({ x: e.x, y: e.y, color: e.color, power: AB.blastPower(e), link: this.chain, t: FUSE, drops: e.elite ? f.drops * 2 : f.drops });
      if (e.elite) this.addCore(e.x, e.y, e.color);
      if (this.up.ember && !f.boss && ++this.killsForEmber >= 20 - this.up.ember * 6) {
        this.killsForEmber = 0;
        const d = Math.hypot(e.x, e.y) || 1, k = Math.min(1, 290 / d);
        this.addCore(e.x * k, e.y * k, e.color);
      }
      if (f.boss) this.bossDown(e);
    }
    explode(b) {
      const at = this.reach(b, (e) => !e.dead && !(e.enter > 0)), dmg = this.blastDamage(b.link) * (b.core ? 1.6 : 1) * (b.echo ? 0.7 : 1);
      if (b.drops) this.burst(b.x, b.y, b.drops, b.color, 50, 260, 6);
      const own = this.win.paneAt(b.x, b.y), lit = new Set([own]);
      const glow = b.core ? 1.2 : this.blastLight(b.link) * (b.echo ? 0.4 : 1);
      this.lightPane(own, glow);
      const spill = (pane, n) => { if (pane && !lit.has(pane)) { lit.add(pane); this.lightPane(pane, n * glow); } };
      if (at.shape === 'round') { for (const p of this.win.panes) if (Math.hypot(p.cx - b.x, p.cy - b.y) < at.R * 0.92) spill(p, b.core ? 0.9 : 0.4); }
      else if (at.shape === 'beam') { for (const a of at.dirs) for (let d = 40; d < at.L; d += 30) spill(this.win.paneAt(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d), 0.3); }
      else for (const e of at.hits) spill(this.win.paneAt(e.x, e.y), 0.4);
      this.emit('blast', { x: b.x, y: b.y, color: b.color, link: b.link, power: b.power, core: !!b.core, echo: !!b.echo, shape: at.shape, R: at.R, L: at.L, dirs: at.dirs, to: at.hits.map((e) => [e.x, e.y]) });
      for (const e of at.hits) {
        const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) || 1;
        this.blastHit(e, dmg, dx / d * 190, dy / d * 190, b.color);
      }
      for (const c of this.cores) if (!c.dead && Math.hypot(c.x - b.x, c.y - b.y) < (at.R || 70) + c.r && !this.booms.some((q) => q.c === c)) this.booms.push({ c, t: 0.12 });
      if (!b.echo) {
        this.dawnM = Math.min(1, this.dawnM + 1 / (46 - this.up.dawn * 9));
        if (this.up.echo && this.rng() < 0.3 * this.up.echo) this.blasts.push(Object.assign({}, b, { t: 0.38, echo: true, drops: 0, core: false }));
      }
      this.stop = Math.max(this.stop, b.core ? 0.05 : 0.016);
    }
    blastHit(e, dmg, kx, ky, color) {
      if (e.dead) return;
      const boss = AB.FOES[e.type].boss;
      if (boss) dmg *= 2.4;
      if (e.clasps && e.clasps.some((c) => c.hp > 0)) { AB.hurtClasp(this, e, e.clasps.find((c) => c.hp > 0), dmg, color); return; }
      this.damage(e, dmg, kx, ky, { color, homing: true });
    }
    /* What one burst touches. The preview while gathering uses this same function, so the lines never lie about shape. */
    reach(b, alive) {
      const out = { hits: [], shape: 'round', R: 0, L: 0, dirs: [] };
      const near = (n, max) => {
        const l = [];
        for (const e of this.foes) if (alive(e)) { const d = Math.hypot(e.x - b.x, e.y - b.y) - e.r * 0.5; if (d < max) l.push([d, e]); }
        return l.sort((p, q) => p[0] - q[0]).slice(0, n).map((q) => q[1]);
      };
      if (b.core || b.color === 0 || b.color === 3) {
        out.R = b.core ? 138 : 90 * b.power * (1 + this.up.blast * 0.2);
        out.hits = near(99, out.R);
      } else if (b.color === 1) {
        out.shape = 'fork'; out.hits = near(2 + this.up.fork + (b.power > 1.2 ? 2 : 0), 215 * Math.min(1.3, b.power));
      } else {
        out.shape = 'beam'; out.L = 265 * Math.min(1.4, b.power);
        const first = near(1, out.L)[0], a = first ? Math.atan2(first.y - b.y, first.x - b.x) : Math.atan2(b.y, b.x);
        out.dirs = [a];
        if (this.up.beam) out.dirs.push(a + Math.PI);
        if (this.up.beam > 1) out.dirs.push(a + Math.PI / 2, a - Math.PI / 2);
        for (const e of this.foes) if (alive(e)) {
          const dx = e.x - b.x, dy = e.y - b.y;
          if (out.dirs.some((q) => { const u = dx * Math.cos(q) + dy * Math.sin(q); return u > 0 && u < out.L + e.r && Math.abs(dy * Math.cos(q) - dx * Math.sin(q)) < 17 * b.power + e.r * 0.7; })) out.hits.push(e);
        }
      }
      return out;
    }
    /* Where a release would go right now, and which foes the reaction would run through. */
    plan() {
      const C = this.cur, w = this.weapon, live = this.foes.filter((e) => !e.dead && !(e.enter > 0));
      let best = null, bd = 1e9;
      const flick = this.vel.speed > 320, va = Math.atan2(this.vel.y, this.vel.x);
      for (const e of live) {
        const dx = e.x - C.x, dy = e.y - C.y;
        let d = Math.hypot(dx, dy) - (this.aim && this.aim.target === e ? 45 : 0);
        if (flick) { const off = Math.abs(AB.wrapAngle(Math.atan2(dy, dx) - va)); if (off > 0.55) continue; d *= 0.5 + off; }
        if (d < bd) { bd = d; best = e; }
      }
      let goal = best;
      if (!goal && !flick) for (const c of this.cores) if (!c.dead) { const d = Math.hypot(c.x - C.x, c.y - C.y); if (d < bd) { bd = d; goal = c; } }
      const dir = goal ? Math.atan2(goal.y - C.y, goal.x - C.x) : flick ? va : Math.atan2(C.y, C.x);
      const A = { target: best, dir, links: [], n: 0, tough: 0 };
      if (!best || w === 'none') return A;
      // First hits of the thrown ring, nearest first, as many as this much light can bring down
      const cone = { red: 0.55, green: Math.PI, blue: 0.07 }[w], far = { red: 400, green: 300, blue: 640 }[w];
      const first = live.map((e) => [Math.hypot(e.x - C.x, e.y - C.y), e]).filter(([d, e]) => {
        const off = Math.abs(AB.wrapAngle(Math.atan2(e.y - C.y, e.x - C.x) - dir));
        return d < far && (w === 'blue' ? off < 1.5 && Math.abs(Math.sin(off)) * d < e.r + 14 : off < cone);
      }).sort((p, q) => p[0] - q[0]);
      let budget = this.held * { red: 0.35, green: 0.25, blue: 1.6 }[w] * (1 + this.flickBoost * 0.3), hit = new Set(), queue = [];
      for (const [, e] of first) { if (budget < e.hp) break; budget -= e.hp; hit.add(e); queue.push(e); A.links.push({ a: null, b: e, c: w === 'red' ? 0 : w === 'green' ? 1 : 2 }); }
      while (queue.length) {
        const e = queue.shift(), node = { x: e.x, y: e.y, color: e.color, power: AB.blastPower(e) };
        A.n++;
        for (const o of this.reach(node, (q) => !hit.has(q) && !q.dead && !(q.enter > 0)).hits) {
          A.links.push({ a: e, b: o, c: e.color });
          hit.add(o);
          if (o.hp <= this.blastDamage(A.n)) queue.push(o); else A.tough++;
        }
      }
      return A;
    }
    /* Daybreak: one wave from the hand to the edge of the window. Everything it passes joins the chain. */
    daybreak() {
      this.dawnM = 0; this.stats.dawns++; this.invuln = Math.max(this.invuln, 1.6);
      this.waves.push({ x: this.cur.x, y: this.cur.y, r: 0, hit: new Set() });
      this.stop = 0.12;
      this.emit('dawn', { x: this.cur.x, y: this.cur.y });
    }
    stepBlasts(dt) {
      for (const v of this.waves) {
        v.r += dt * 560;
        for (const e of this.foes) if (!e.dead && !(e.enter > 0) && !v.hit.has(e) && Math.hypot(e.x - v.x, e.y - v.y) < v.r) { v.hit.add(e); this.blastHit(e, AB.FOES[e.type].boss ? 60 : 40, 0, 0, 3); }
        for (const p of this.win.panes) if (!v.hit.has(p) && Math.hypot(p.cx - v.x, p.cy - v.y) < v.r) { v.hit.add(p); p.glow = 1; this.lightPane(p, 0.55); }
      }
      this.waves = this.waves.filter((v) => v.r < 700);
      if (this.blasts.length) {
        const due = [];
        for (const b of this.blasts) if ((b.t -= dt) <= 0) due.push(b);
        this.blasts = this.blasts.filter((b) => b.t > 0);
        for (const b of due) this.explode(b);
      }
      if (this.chain && !this.blasts.length && !this.waves.length && (this.chainT -= dt) <= 0) this.settle();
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
      this.addChain(1);
      this.addScore(250, c.x, c.y - 30, true);
      this.explode({ x: c.x, y: c.y, color: c.color, power: 1.5, link: this.chain, core: true, drops: 64 });
      if (this.tut && this.tut.step === 0) this.tutStep(1);
    }
    launch(p, weapon, dir, from, boost) {
      const r = this.rng, b = boost || 0;
      let a, v;
      p.state = 'proj'; p.homing = false; p.target = null; p.hit = null; p.bounced = false; p.stream = false;
      if (weapon === 'red') { a = dir + r.range(-0.5, 0.5); v = r.range(560, 800); p.dmg = 1.2; p.pierce = 0; p.pt = 0.6; }
      else if (weapon === 'green') { a = dir + r.range(-0.85, 0.85); v = r.range(470, 620); p.dmg = 0.75; p.pierce = 0; p.pt = 0.8; p.homing = true; p.re = r() * 0.1; }
      else { a = dir + r.range(-0.045, 0.045); v = r.range(860, 1080); p.dmg = 1.6; p.pierce = 4; p.pt = 0.75; }
      v *= 1 + b * 0.35; p.dmg *= 1 + b * 0.3; if (b > 0.66) p.pierce += 1;
      p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
      if (from) { p.x = from.x + Math.cos(p.a) * from.r * 0.55; p.y = from.y + Math.sin(p.a) * from.r * 0.55; }
    }
    /* Letting go always works: the ring flies at the group nearest the hand, or the way you flicked. */
    fling() {
      const n = this.held, C = this.cur;
      if (this.dawnReady && this.holdT > 0.25) this.daybreak();     // a quick tap never wastes it
      if (!n) return;
      if (this.tut && (this.tut.step < 2 || this.holdT < 0.3)) {      // still learning to hold: let the light drift instead of firing it
        for (const p of this.photons) if (p.state === 'held') this.dropHeld(p, 70);
        this.aim = null; return;
      }
      const A = this.plan(), weapon = this.weapon, from = { x: C.x, y: C.y, r: this.orbitR }, boost = this.flickBoost;
      this.stats.flings++;
      for (const p of this.photons) if (p.state === 'held') this.launch(p, weapon, A.dir, from, boost);
      this.held = 0; this.colors = [0, 0, 0]; this.aim = null;
      this.emit('fling', { x: C.x, y: C.y, weapon, dir: A.dir, n, r: from.r, plan: A.n, boost });
      if (this.tut && this.tut.step === 2 && A.n) this.tutStep(3);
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
      if (n === 2) for (let i = 0; i < 9; i++) {
        const e = this.dir.spawn('husk', 0.1 + (i % 3 - 1) * 0.36, 172 + Math.floor(i / 3) * 58, i % 3 === 1 ? 2 : i % 2);
        e.speed = 8;
      }
      if (n >= 3) { this.coreT = 1; }
      this.emit('tut', { step: n });
    }
    updateTutorial(dt) {
      const T = this.tut;
      T.t += dt;
      if (T.step === 1 && this.held >= 24 && this.holdT > 0.6) this.tutStep(2);
      if (T.step === 1 || T.step === 2) {
        // Tutorial light waits for the player: free photons do not expire mid-lesson
        for (const p of this.photons) if (p.state === 'free') p.life = Math.max(p.life, 2);
        const loose = this.photons.length;
        if (loose < 24 && !this.cores.length) this.addCore(-170, -40, 0, 1e9);
      }
      if (T.step === 3 && !this.foes.some((e) => !e.dead)) this.tutStep(4);
      else if (T.step === 3 && T.t > 9) this.tutStep(4);
      if (T.step === 4 && T.t > 7) { this.tut = null; this.emit('tut', { step: 5 }); }
    }

    /* ---- input ---- */
    pointer(type, x, y, ox, oy) {
      const C = this.cur;
      C.seen = true; C.rx = x; C.ry = y; C.ox = ox || 0; C.oy = oy || 0;
      if (type === 'down') {
        C.down = true; C.x = x; C.y = y; this.emptyHold = false; this.emptySaid = false;
        this.hist = [[x, y]];
        this.holdT = 0; this.aimT = 0; this.aim = null;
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
    /* ---- one fixed step (1/60 s of real time) ---- */
    step(dt) {
      const C = this.cur, r = this.rng, playing = this.state === 'play';
      // Gathering slows the world, but only for a breath; a running chain slows it too, so you can watch it travel
      const calmHand = playing && C.down && this.holdT < this.focus, burning = playing && this.chain >= 3 && (this.blasts.length || this.waves.length);
      this.scale += ((calmHand ? 0.46 : 1) * (burning ? 0.5 : 1) - this.scale) * Math.min(1, dt * (calmHand || burning ? 9 : 3));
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
      }
      for (const p of this.win.panes) p.glow = Math.max(0, p.glow - dt * 1.3);
      if (!playing) { AB.stepPhotons(this, w, s); return; }

      if (C.down) {
        this.holdT += dt;
        if ((this.aimT -= dt) <= 0) { this.aimT = 0.08; this.aim = this.plan(); }
        // Holding over empty glass must say so at once, not after a wasted drag
        this.emptyHold = this.holdT > 0.4 && !this.held && !this.photons.some((p) => p.state === 'sucked');
        if (this.emptyHold && !this.emptySaid) { this.emptySaid = true; this.emit('empty', { x: C.x, y: C.y }); }
      } else this.emptyHold = false;
      this.stepBlasts(dt);
      if (this.state !== 'play') return;
      if (this.tut) this.updateTutorial(dt);
      const calm = this.tut && this.tut.step < 3;
      if (!calm) {
        // Dead window after a clear: bring the next photon stream in early so hands can pre-gather
        if (!this.dir.queue.length && this.foes.length < 3 && this.streamT > 1.2) this.streamT = 1.2;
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
          this.coreT = this.level.coreEvery * r.range(0.85, 1.2) * (this.win.total - this.win.onCount <= 5 ? 0.5 : 1);   // help with the last few panes
          if (live < 4) this.addCoreRandom();
        }
        this.dir.step(w, dt);
        this.randomEvents(dt);
      }
      for (const m of this.mirrors) {
        m.orbit += w * 0.12; m.a += w * m.spin;
        m.x = Math.cos(m.orbit) * 200; m.y = Math.sin(m.orbit) * 200;
      }
      if (this.night) this.stepNight(dt);
      for (const b of this.booms) { b.t -= dt; if (b.t <= 0) this.detonate(b.c); }
      this.booms = this.booms.filter((b) => b.t > 0);
      for (const c of this.cores) { c.life -= dt; c.age += dt; }
      this.cores = this.cores.filter((c) => !c.dead && c.life > 0);
      if (this.up.turret) {
        this.turretT -= w;
        if (this.turretT <= 0 && this.foes.length) {
          this.turretT = 3.4 - this.up.turret * 0.7;
          const on = this.win.panes.filter((p) => p.on);
          for (let i = 0; i < 5 && on.length; i++) {
            const q = on.splice(r.int(on.length), 1)[0], a = r() * TAU;
            const p = this.photon(q.cx, q.cy, 0, 0, q.color, 'proj', 6);
            if (p) { this.launch(p, 'green', a); p.dmg = 1; q.glow = Math.max(q.glow, 0.5); }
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
      const kind = this.rng.pick(['storm', 'swarm'].filter((k) => k !== this.lastEvent));
      this.lastEvent = kind;
      if (kind === 'storm') {
        const c = this.pickColor();
        for (let i = 0; i < 110; i++) this.photon(this.rng.range(-330, 330), -330 - this.rng() * 160, this.rng.range(-40, 40), this.rng.range(110, 230), c, 'free', 7);
        this.emit('event', { kind, color: c });
      } else {
        const color = this.pickColor(), a = this.rng() * TAU;
        for (let i = 0; i < 26; i++) this.dir.spawn('husk', a + i / 26 * TAU, SPAWN_R + (i % 2) * 46, this.rng() < 0.5 ? color : this.rng.int(3));
        this.emit('event', { kind, color });
      }
    }

    /* ---- results ---- */
    stars() {
      const [kind, n] = this.level.star;
      const third = kind === 'tuned' ? this.win.lockedCount >= n : kind === 'combo' ? this.bestChain >= n : this.up.armor === 0 && this.stats.hits === 0;
      return [this.state === 'won', this.state === 'won' && this.stats.hits <= 1, this.state === 'won' && third];
    }
  };
})();
