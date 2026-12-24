/* The rules. No DOM, canvas or sound here, so it runs in Node for tests and bots.
   Drive it with input (a direction, length 0..1), ignite(), and step(1/60); read state and events. */
(function () {
  'use strict';
  const PN = globalThis.PN, { clamp, TAU } = PN, GAP = PN.String.GAP;
  const HALF = PN.HALF = 740;             // the yard reaches this far from the middle
  const MIN_STRING = 7;                   // crackers needed before a string can be lit
  const FUSE = 70;                        // crackers burned per second, before it speeds up
  const PROP_CD = { barrel: 13, crate: 16, drum: 18 };

  PN.Sim = class {
    constructor(stage, opt) {
      opt = opt || {};
      this.stage = stage; this.rng = PN.makeRng(opt.seed || 1);
      this.t = 0; this.clock = 0; this.state = 'play'; this.round = 1;
      this.view = { w: 420, h: 420 };     // half size of what the camera shows; monsters enter from outside it
      this.p = { x: 0, y: 60, vx: 0, vy: 0, hp: stage.hearts || 3, max: stage.hearts || 3, inv: 0, face: 1, moving: 0 };
      this.input = { x: 0, y: 0 };
      this.ranks = {}; this.coinsGot = 0; this.level = 0; this.xp = 0; this.draftDue = 0;
      this.foes = []; this.burns = []; this.coins = []; this.rockets = []; this.puddles = []; this.blobs = []; this.later = []; this.vols = [];
      this.events = []; this.score = 0; this.kills = 0; this.bestKill = 0; this.bestLoop = 0; this.hurts = 0; this.id = 0;
      this.setIdx = 0; this.spawnAcc = 0; this.boss = null; this.scareT = 0; this.count = 0; this.previewT = 0;
      this.str = new PN.String(this.maxString());
      this.props = [];
      stage.props.forEach((type, i) => { const a = i / stage.props.length * TAU + 0.6, d = 330 + (i % 2) * 170; this.props.push({ type, x: Math.cos(a) * d, y: Math.sin(a) * d, cd: 0, hot: false }); });
      this.tut = opt.teach ? { step: 0, t: 0 } : null;
    }
    ev(t, o) { this.events.push(Object.assign({ t }, o)); }
    rank(id) { return this.ranks[id] || 0; }
    need() { return 10 + this.level * 9; }
    maxString() { return Math.round(58 * (1 + 0.22 * this.rank('long'))); }
    get speed() { return 232 * (1 + 0.09 * this.rank('fast')); }
    crackR(k) { return PN.String.radius(k) * (1 + 0.16 * this.rank('boom')); }
    tailR(n) { return (55 + n * 1.35) * (1 + 0.3 * this.rank('tail')); }
    get burning() { return this.burns.some((b) => b.n >= 16); }

    /* ---- input ---- */
    get canIgnite() { return this.state === 'play' && this.str.pts.length >= MIN_STRING; }
    ignite() {
      if (!this.canIgnite) return false;
      const s = this.str, n = s.pts.length, vol = { n: 0, loop: 0, score: 0, t: 0, x: this.p.x, y: this.p.y, open: true, len: n };
      this.vols.push(vol);
      this.burns.push({ pts: s.pts, loops: s.loops, n, fuses: [{ i: n - 1, d: -1, acc: 0 }], vol, t: 0, last: null });
      this.str = new PN.String(this.maxString());
      this.count = 0;
      // The match also shoves back whatever is breathing down your neck
      const R = 74;
      for (const e of this.foes) { const dx = e.x - this.p.x, dy = e.y - this.p.y, d = Math.hypot(dx, dy) || 1; if (d < R + e.r && e.type !== 'boss') { e.kx += dx / d * 260; e.ky += dy / d * 260; } }
      const sp = this.rank('spark');
      if (sp) { this.blast(this.p.x, this.p.y, 70 + sp * 32, 2, vol, 'spark'); this.ev('ring', { x: this.p.x, y: this.p.y, r: 70 + sp * 32, kind: 'spark' }); }
      this.ev('ignite', { x: this.p.x, y: this.p.y, n });
      return true;
    }

    /* ---- damage ---- */
    /* Everything touching a circle takes dmg. src keys the per-monster cooldown, so one cracker hits once. */
    blast(x, y, r, dmg, vol, src) {
      for (const e of this.foes) {
        if (e.dead || e.air > 0) continue;
        let hit = Math.hypot(e.x - x, e.y - y) < r + e.r;
        if (!hit && e.segs) hit = e.segs.some((s) => Math.hypot(s.x - x, s.y - y) < r + 26);
        if (hit) this.hit(e, dmg, vol, src, x, y);
      }
      for (const q of this.props) if (q.cd <= 0 && Math.hypot(q.x - x, q.y - y) < r + 20) this.trigger(q, vol);
    }
    hit(e, dmg, vol, src, x, y) {
      if (e.dead || (e.cool[src] || 0) > this.t) return;
      e.cool[src] = this.t + (src === 'crack' ? (e.segs ? 0.13 : 0.09) : 0.05);
      if (e.segs && e.mode === 'dizzy') dmg *= 2;
      e.hp -= dmg; e.flash = 1;
      if (e.type === 'boss') this.ev('bosshit', { x: e.x, y: e.y, dmg });
      if (e.hp <= 0) this.kill(e, vol, x, y); else if (!e.segs) { const d = Math.hypot(e.x - x, e.y - y) || 1; e.kx += (e.x - x) / d * 70; e.ky += (e.y - y) / d * 70; }
    }
    kill(e, vol, x, y) {
      const T = PN.FOES[e.type]; e.dead = true; this.kills++;
      vol.n++; vol.t = 0; vol.x = e.x; vol.y = e.y;
      const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || 1;
      this.ev('kill', { x: e.x, y: e.y, type: e.type, hue: T.hue, n: vol.n, r: e.r, dx: dx / d, dy: dy / d, ate: e.ate });
      this.score += T.score;
      if (e.type === 'boss') { this.bossDown(e); return; }
      const worth = T.coin + (vol.n >= 20 ? 2 : vol.n >= 8 ? 1 : 0) + Math.floor((e.ate || 0) / 6);
      this.drop(e.x, e.y, worth);
      const b = this.rank('bloom');
      if (b) this.after(0.11, () => { const r = 30 + b * 13; this.blast(e.x, e.y, r, 1, vol, 'bloom'); this.ev('ring', { x: e.x, y: e.y, r, kind: 'bloom', hue: T.hue }); });
      if (e.ate > 4) this.after(0.08, () => { const r = 40 + e.ate * 3; this.blast(e.x, e.y, r, 2, vol, 'full'); this.ev('boom', { x: e.x, y: e.y, r, kind: 'full' }); });
    }
    after(s, fn) { this.later.push({ t: s, fn }); }
    drop(x, y, worth) {
      const n = Math.min(5, worth);
      for (let i = 0; i < n; i++) {
        if (this.coins.length > 160) { this.coins[this.rng.int(this.coins.length)].v += worth / n; continue; }
        const a = this.rng() * TAU, s = this.rng.range(30, 110);
        this.coins.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, v: worth / n, age: 0, pull: 0 });
      }
    }

    /* ---- burning ---- */
    stepBurn(b, dt) {
      b.t += dt; b.vol.t = 0;
      const speed = FUSE * Math.min(2, 1 + b.t * 0.7) * Math.max(1, b.n / 90);
      for (const f of b.fuses.slice()) {
        f.acc += speed * dt;
        while (f.acc >= 1 && !f.out) { f.acc--; this.pop(b, f); }
      }
      b.fuses = b.fuses.filter((f) => !f.out);
      if (!b.fuses.length) { b.done = true; b.vol.open = false; }
    }
    pop(b, f) {
      const i = f.i, c = b.pts[i];
      if (!c || c.popped) { f.out = true; return; }
      if (c.wet) { f.out = true; this.ev('fizzle', { x: c.x, y: c.y }); return; }
      c.popped = true; f.i += f.d; f.x = c.x; f.y = c.y;
      const k = b.n - 1 - i, r = this.crackR(k);
      this.blast(c.x, c.y, r, 1, b.vol, 'crack');
      this.ev('crack', { x: c.x, y: c.y, r, k });
      const echo = this.rank('echo');
      if (echo && (echo > 1 || i % 2 === 0)) this.after(0.4, () => { this.blast(c.x, c.y, r, 1, b.vol, 'echo'); this.ev('crack', { x: c.x, y: c.y, r: r * 0.9, k, echo: true }); });
      const rk = this.rank('rocket');
      if (rk && k % [0, 13, 9, 6][rk] === 5) this.launch(c.x, c.y, b.vol);
      for (const l of b.loops) {
        if (l.done || (l.a !== i && l.b !== i)) continue;
        l.done = true;
        const o = l.a === i ? l.b : l.a;   // the fire jumps across the crossing and runs both ways
        b.fuses.push({ i: o, d: 1, acc: 0 }, { i: o - 1, d: -1, acc: 0 });
        this.hearth(l, b.vol);
      }
      if (i === 0) {
        const R = this.tailR(b.n);
        this.blast(c.x, c.y, R, 3, b.vol, 'tail');
        this.ev('boom', { x: c.x, y: c.y, r: R, kind: 'tail', n: b.n });
      }
    }
    /* A closed loop goes off all at once */
    hearth(l, vol) {
      const reach = [0, 45, 80, 120][this.rank('hearth')], before = vol.n;
      const near = (x, y, pad) => PN.inside(l.poly, x, y) || (pad > 0 && l.poly.some((q) => Math.hypot(q.x - x, q.y - y) < pad));
      let cx = 0, cy = 0; for (const q of l.poly) { cx += q.x; cy += q.y; } cx /= l.poly.length; cy /= l.poly.length;
      for (const e of this.foes) if (!e.dead && !(e.air > 0) && near(e.x, e.y, reach + (reach ? e.r : e.r * 0.5))) {
        this.hit(e, e.segs ? 12 : 6, vol, 'loop' + (this.id++ % 50), cx, cy);
        if (e.segs && !e.dead && e.mode === 'roam') this.dizzy(e, 1.2);
      }
      for (const q of this.props) if (q.cd <= 0 && near(q.x, q.y, reach + 12)) this.trigger(q, vol);
      const n = vol.n - before; vol.loop = Math.max(vol.loop, n);
      this.bestLoop = Math.max(this.bestLoop, n);
      this.ev('hearth', { x: cx, y: cy, poly: l.poly, r: Math.sqrt(PN.area(l.poly) / Math.PI), n, reach });
    }
    trigger(q, vol) {
      q.cd = PROP_CD[q.type];
      if (q.type === 'barrel') this.after(0.12, () => { this.blast(q.x, q.y, 155, 5, vol, 'barrel'); this.ev('boom', { x: q.x, y: q.y, r: 155, kind: 'barrel' }); });
      else if (q.type === 'crate') for (let i = 0; i < 12; i++) this.after(0.08 + i * 0.07, () => this.launch(q.x, q.y - 14, vol));
      else { this.after(0.05, () => { this.blast(q.x, q.y, 110, 2, vol, 'drum'); this.ev('boom', { x: q.x, y: q.y, r: 430, kind: 'drum' }); for (const e of this.foes) if (Math.hypot(e.x - q.x, e.y - q.y) < 430) e.stun = e.segs ? 1 : 2.8; }); }
      this.ev('prop', { x: q.x, y: q.y, type: q.type });
    }
    launch(x, y, vol) {
      const a = this.rng() * TAU;
      this.rockets.push({ x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, age: 0, vol, aim: null, wob: this.rng() * 6 });
      vol.t = 0; this.ev('rocket', { x, y });
    }
    stepRockets(dt) {
      for (const r of this.rockets) {
        r.age += dt; r.vol.t = Math.min(r.vol.t, 0.2);
        if (!r.aim || r.aim.dead) {
          let bd = 520; r.aim = null;
          for (const e of this.foes) { if (e.dead || e.air > 0) continue; const d = Math.hypot(e.x - r.x, e.y - r.y) * (e.claim > this.t ? 1.8 : 1); if (d < bd) { bd = d; r.aim = e; } }
          if (r.aim) r.aim.claim = this.t + 0.5;
        }
        const sp = 260 + r.age * 420;
        if (r.aim) {
          const dx = r.aim.x - r.x, dy = r.aim.y - r.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * (3 + r.age * 9));
          r.vx += (dx / d * sp - r.vx) * k; r.vy += (dy / d * sp - r.vy) * k;
          if (d < r.aim.r + 10) r.out = true;
        }
        r.x += r.vx * dt; r.y += r.vy * dt;
        if (r.age > (r.aim ? 1.6 : 0.6)) r.out = true;
        if (r.out) { this.blast(r.x, r.y, 38, 2, r.vol, 'rocket'); this.ev('boom', { x: r.x, y: r.y, r: 38, kind: 'rocket' }); }
      }
      this.rockets = this.rockets.filter((r) => !r.out);
    }
    settle(v) {
      this.bestKill = Math.max(this.bestKill, v.n);
      const pts = v.n * v.n * 10; this.score += pts;
      if (v.n >= 3) this.ev('settle', { n: v.n, x: v.x, y: v.y, pts, tier: PN.PRAISE.filter((q) => v.n >= q).length - 1 });
      // A big string earns a heart back
      if (v.n >= 20 && this.p.hp < this.p.max && this.state === 'play') { this.p.hp++; this.ev('heal', { x: this.p.x, y: this.p.y }); }
    }

    /* ---- spawning ---- */
    edge() {
      const w = this.view.w + 45, h = this.view.h + 45, p = this.p;
      for (let i = 0; i < 12; i++) {
        const side = this.rng.int(4), u = this.rng.range(-1, 1);
        const x = p.x + (side < 2 ? (side ? w : -w) : u * w), y = p.y + (side < 2 ? u * h : (side > 2 ? h : -h));
        if (Math.abs(x) < HALF - 10 && Math.abs(y) < HALF - 10) return [x, y];
      }
      // Cornered: use the far side of the yard
      return [p.x > 0 ? -HALF + 30 : HALF - 30, this.rng.range(-HALF + 40, HALF - 40)];
    }
    spawn(type, x, y, o) {
      const T = PN.FOES[type], tough = this.stage.endless ? this.round - 1 : 0;
      const e = Object.assign({ id: ++this.id, type, x: clamp(x, -HALF, HALF), y: clamp(y, -HALF, HALF), vx: 0, vy: 0, kx: 0, ky: 0, r: T.r, hp: T.hp + (type === 'fat' ? tough : 0), speed: T.speed * this.rng.range(0.88, 1.12) * (1 + tough * 0.05) * (this.stage.pace || 1), flash: 0, stun: 0, age: 0, cool: {}, mode: 'chase', mt: 0, face: 1, hop: this.rng() * 6, ate: 0, air: 0 }, o);
      this.foes.push(e); this.ev('spawn', { type, x: e.x, y: e.y });
      return e;
    }
    formation(kind, type, n) {
      const p = this.p;
      if (kind === 'ring') {
        const R = clamp(Math.min(this.view.w, this.view.h) * 0.95, 260, 360);
        for (let i = 0; i < n; i++) { const a = i / n * TAU; this.spawn(type, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, { stun: 1.1, poof: true }); }
      } else if (kind === 'pack') {
        const [x, y] = this.edge();
        for (let i = 0; i < n; i++) { const a = i * 2.4, d = 13 * Math.sqrt(i) * PN.FOES[type].r / 15; this.spawn(type, x + Math.cos(a) * d, y + Math.sin(a) * d); }
      } else {
        // A parade walks past in single file: lay a string along it
        const s = this.rng() < 0.5 ? 1 : -1, y = clamp(p.y + (this.rng() < 0.5 ? -120 : 120), -HALF + 90, HALF - 90), gap = PN.FOES[type].r * 2.1;
        const x0 = clamp(p.x - s * (this.view.w + 40), -HALF + 20, HALF - 20);
        for (let i = 0; i < n; i++) this.later.push({ t: i * gap / 105, fn: () => this.spawn(type, x0, y, { mode: 'parade', dir: s, mt: 7.5, speed: 105, lane: y }) });
      }
      this.ev('formation', { kind, type, n });
    }
    direct(dt) {
      const S = this.stage;
      if (this.tut) { this.teach(dt); return; }
      this.clock += dt;
      const flow = S.flow.filter((f) => f[0] <= this.clock).pop(), hard = 1 + (this.round - 1) * 0.28;
      if (flow && this.foes.length < 95) {
        this.spawnAcc += dt * flow[1] * hard * (this.boss ? 0.45 : 1);
        while (this.spawnAcc >= 1) {
          this.spawnAcc--;
          let sum = 0, pick = 'little'; for (const k in flow[2]) sum += flow[2][k];
          let r = this.rng() * sum; for (const k in flow[2]) { r -= flow[2][k]; if (r <= 0) { pick = k; break; } }
          if (pick === 'thief' && this.foes.filter((e) => e.type === 'thief').length > 2) pick = 'little';
          this.spawn(pick, ...this.edge());
        }
      }
      while (this.setIdx < S.set.length && S.set[this.setIdx][0] <= this.clock) { const s = S.set[this.setIdx++]; this.formation(s[1], s[2], Math.round(s[3] * (1 + (this.round - 1) * 0.2))); }
      if (!this.boss && this.clock >= S.time) this.callBoss();
    }
    callBoss() {
      const [x, y] = this.edge(), hp = this.stage.boss * (1 + (this.round - 1) * 0.55);
      const e = this.boss = this.spawn('boss', x, y, { hp, top: hp, mode: 'roam', mt: 3, turn: 0, segs: [] });
      for (let i = 0; i < 7; i++) e.segs.push({ x, y });
      e.path = [];
      this.ev('boss', {});
    }
    bossDown(e) {
      this.boss = null; this.later = []; this.ev('bossdown', { x: e.x, y: e.y, segs: e.segs });
      this.score += 500 * this.round;
      const vol = { n: 0, loop: 0, t: 0, x: 0, y: 0, open: false };
      this.foes.filter((q) => !q.dead).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).forEach((q, i) => this.after(0.2 + i * 0.03, () => { if (!q.dead) this.kill(q, vol, e.x, e.y); }));
      if (this.stage.endless) { this.round++; this.clock = 0; this.setIdx = 0; this.p.hp = Math.min(this.p.max, this.p.hp + 1); this.ev('round', { n: this.round }); this.drop(e.x, e.y, 30); } else { this.state = 'won'; this.ev('won', {}); }
    }

    /* The first stage opens with three small lessons; the clock waits for them */
    teach(dt) {
      const T = this.tut; T.t += dt;
      const say = (s) => { T.step = s; T.t = 0; this.ev('teach', { step: s }); };
      if (T.step === 0) { if (!T.said) { T.said = true; this.ev('teach', { step: 0 }); } if (this.str.pts.length > 26) { for (let i = 0; i < 7; i++) { const [x, y] = [this.str.pts[0].x + this.rng.range(-50, 50), this.str.pts[0].y + this.rng.range(-50, 50)]; this.spawn('little', x, y, { poof: true, stun: 0.5 }); } say(1); } }
      else if (T.step === 1) { if (this.kills >= 4) { this.after(1.2, () => this.formation('pack', 'little', 9)); say(2); T.loop = this.bestLoop; } else if (this.foes.length < 4) for (let i = 0; i < 4; i++) this.spawn('little', ...this.edge()); }
      else if (T.step === 2) { if (this.bestLoop >= 3 || T.t > 22) { this.ev('teach', { step: 3 }); this.tut = null; this.ev('taught', {}); } else if (T.t > 3 && this.foes.length < 5) this.formation('pack', 'little', 7); }
    }

    /* ---- monsters ---- */
    dizzy(e, s) { e.mode = 'dizzy'; e.mt = s; e.vx = e.vy = 0; this.ev('dizzy', { x: e.x, y: e.y }); }
    stepFoe(e, dt) {
      const p = this.p; e.age += dt; e.flash = Math.max(0, e.flash - dt * 6);
      e.kx *= Math.exp(-dt * 7); e.ky *= Math.exp(-dt * 7);
      let tx = p.x, ty = p.y, sp = e.speed;
      e.mt -= dt;
      if (e.stun > 0) { e.stun -= dt; sp = 0; } else if (e.type === 'boss') { this.stepBoss(e, dt); return; }
      else if (e.mode === 'parade') {
        tx = e.x + e.dir * 50; ty = e.lane;
        if (e.mt < 0 || Math.abs(e.x) > HALF - 30 && Math.sign(e.x) === e.dir) e.mode = 'chase';
      } else if (e.type === 'thief') {
        const s = this.str.pts;
        if (s.length > 10) {
          tx = s[0].x; ty = s[0].y;
          e.eating = Math.hypot(tx - e.x, ty - e.y) < 26;
          if (e.eating) { e.bite = (e.bite || 0) + dt * 11; while (e.bite >= 1 && s.length > 1) { e.bite--; this.str.trim(); e.ate++; e.r = 17 + Math.min(12, e.ate * 0.4); this.ev('nibble', { x: e.x, y: e.y }); } }
        } else { e.eating = false; sp *= 0.55; }
      } else if (e.type === 'bull') {
        const d = Math.hypot(tx - e.x, ty - e.y);
        if (e.mode === 'chase' && d < 270 && e.mt < 0) { e.mode = 'aim'; e.mt = 0.75; e.ax = (tx - e.x) / d; e.ay = (ty - e.y) / d; this.ev('aim', { x: e.x, y: e.y }); }
        else if (e.mode === 'aim') { sp = 0; if (e.mt < 0) { e.mode = 'rush'; e.mt = 0.62; } }
        else if (e.mode === 'rush') { tx = e.x + e.ax * 50; ty = e.y + e.ay * 50; sp = 520; if (e.mt < 0) { e.mode = 'tired'; e.mt = 1.3; } }
        else if (e.mode === 'tired') { sp = 0; if (e.mt < 0) { e.mode = 'chase'; e.mt = 1.2; } }
      } else if (e.type === 'water') {
        const d = Math.hypot(tx - e.x, ty - e.y);
        if (d < 190) { tx = e.x * 2 - tx; ty = e.y * 2 - ty; } else if (d < 260) sp *= 0.2;
        if (d < 380 && e.mt < 0) { e.mt = 4.2; const lead = 0.8, bx = p.x + p.vx * lead, by = p.y + p.vy * lead; this.blobs.push({ x0: e.x, y0: e.y, x: clamp(bx, -HALF, HALF), y: clamp(by, -HALF, HALF), t: 0, dur: 0.85 }); this.ev('spit', { x: e.x, y: e.y }); }
      }
      const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * (e.mode === 'rush' ? 30 : 6));
      e.vx += (dx / d * sp - e.vx) * k; e.vy += (dy / d * sp - e.vy) * k;
      if (Math.abs(e.vx) > 8) e.face = Math.sign(e.vx);
      e.hop += dt * Math.hypot(e.vx, e.vy) * 0.075;
      e.x = clamp(e.x + (e.vx + e.kx) * dt, -HALF, HALF); e.y = clamp(e.y + (e.vy + e.ky) * dt, -HALF, HALF);
    }
    stepBoss(e, dt) {
      const p = this.p, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      let vx = 0, vy = 0, k = 3;
      if (e.mode === 'roam') {
        const s = Math.sin(e.age * 1.7) * 0.7, c = Math.cos(s), n = Math.sin(s);
        vx = (dx * c - dy * n) / d * e.speed; vy = (dx * n + dy * c) / d * e.speed;
        if (e.mt < 0) {
          const m = this.stage.moves[e.turn++ % this.stage.moves.length];
          e.mode = m === 'charge' ? 'aim' : m; e.ax = dx / d; e.ay = dy / d;
          e.mt = { charge: 0.95, roar: 0.9, slam: 1.25 }[m]; this.ev(m === 'charge' ? 'aim' : m, { x: e.x, y: e.y, boss: true });
          if (m === 'slam') { e.tx = p.x + p.vx * 0.45; e.ty = p.y + p.vy * 0.45; e.sx = e.x; e.sy = e.y; }
        }
      } else if (e.mode === 'aim') { if (e.mt < 0) { e.mode = 'rush'; e.mt = 0.95; this.ev('rush', { x: e.x, y: e.y }); } }
      else if (e.mode === 'rush') { vx = e.ax * 640; vy = e.ay * 640; k = 14; const hitWall = Math.abs(e.x) >= HALF - 2 || Math.abs(e.y) >= HALF - 2; if (hitWall && e.mt < 0.8) { this.ev('wall', { x: e.x, y: e.y }); this.dizzy(e, 3.2); } else if (e.mt < 0) this.dizzy(e, 1.9); }
      else if (e.mode === 'roar') { if (e.mt < 0) { for (let i = 0; i < 8 + this.round * 2; i++) { const a = i / 10 * TAU; this.spawn('little', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, { poof: true, stun: 0.6 }); } this.dizzy(e, 1.4); } }
      else if (e.mode === 'slam') {
        const u = clamp(1 - e.mt / 1.25, 0, 1); e.air = Math.sin(u * Math.PI);
        e.x = PN.lerp(e.sx, clamp(e.tx, -HALF, HALF), u); e.y = PN.lerp(e.sy, clamp(e.ty, -HALF, HALF), u);
        if (e.mt < 0) { e.air = 0; this.ev('land', { x: e.x, y: e.y, r: 130 }); if (Math.hypot(p.x - e.x, p.y - e.y) < 130) this.hurt(e); this.dizzy(e, 2.2); }
      } else if (e.mode === 'dizzy' && e.mt < 0) { e.mode = 'roam'; e.mt = 2.6; }
      e.vx += (vx - e.vx) * Math.min(1, dt * k); e.vy += (vy - e.vy) * Math.min(1, dt * k);
      if (Math.abs(e.vx) > 8) e.face = Math.sign(e.vx); else if (e.mode === 'aim') e.face = Math.sign(e.ax) || 1;
      e.x = clamp(e.x + e.vx * dt, -HALF, HALF); e.y = clamp(e.y + e.vy * dt, -HALF, HALF);
      let q = e; for (const s of e.segs) { const sx = s.x - q.x, sy = s.y - q.y, sd = Math.hypot(sx, sy) || 1, g = q === e ? 46 : 34; if (sd > g) { s.x = q.x + sx / sd * g; s.y = q.y + sy / sd * g; } q = s; }
    }
    separate() {
      // Grid buckets keep a crowd from stacking on one spot
      const G = 44, map = new Map();
      for (const e of this.foes) { if (e.dead || e.type === 'boss') continue; const k = Math.floor(e.x / G) * 4096 + Math.floor(e.y / G); (map.get(k) || map.set(k, []).get(k)).push(e); }
      for (const [k, list] of map) for (const o of [0, 1, 4095, 4096, 4097]) {
        const other = map.get(k + o); if (!other) continue;
        for (let i = 0; i < list.length; i++) for (let j = o ? 0 : i + 1; j < other.length; j++) {
          const a = list[i], b = other[j]; let dx = b.x - a.x, dy = b.y - a.y; const m = (a.r + b.r) * 0.88, d2 = dx * dx + dy * dy;
          if (d2 >= m * m) continue;
          let d = Math.sqrt(d2); if (d < 0.01) { dx = 0.1 * ((a.id % 3) - 1) + 0.05; dy = 0.1; d = 0.12; }
          const push = (m - d) / d * 0.25; a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push;
        }
      }
    }

    /* ---- runner ---- */
    hurt(e) {
      const p = this.p;
      if (p.inv > 0 || this.state !== 'play') return;
      if (this.tut) { p.inv = 1; this.ev('bump', { x: p.x, y: p.y }); } else { p.hp--; this.hurts++; p.inv = 1.7; this.ev('hurt', { x: p.x, y: p.y, hp: p.hp }); }
      for (const q of this.foes) { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 170 && q.type !== 'boss') { q.kx += dx / d * 520 * (1 - d / 220); q.ky += dy / d * 520 * (1 - d / 220); q.stun = Math.max(q.stun, 0.5); } }
      if (p.hp <= 0) { this.state = 'lost'; this.ev('lost', { x: p.x, y: p.y }); }
    }
    stepPlayer(dt) {
      const p = this.p, i = this.input, m = Math.min(1, Math.hypot(i.x, i.y)), on = m > 0.08, n = Math.hypot(i.x, i.y) || 1;
      const sp = on ? this.speed * Math.max(0.55, m) : 0, k = Math.min(1, dt * 16);
      p.vx += (i.x / n * sp - p.vx) * k; p.vy += (i.y / n * sp - p.vy) * k;
      p.x = clamp(p.x + p.vx * dt, -HALF + 12, HALF - 12); p.y = clamp(p.y + p.vy * dt, -HALF + 12, HALF - 12);
      if (Math.abs(p.vx) > 12) p.face = Math.sign(p.vx);
      p.moving = Math.hypot(p.vx, p.vy) / this.speed; p.inv = Math.max(0, p.inv - dt);
      for (const l of this.str.lay(p.x, p.y, (x, y) => this.puddles.some((q) => Math.hypot(q.x - x, q.y - y) < q.r))) this.ev('loop', { x: p.x, y: p.y, loop: l });
      for (const l of this.str.loops) l.age += dt;
      for (const e of this.foes) if (!e.dead && !(e.stun > 0) && !(e.air > 0) && e.age > 0.35 && e.mode !== 'dizzy' && e.mode !== 'tired') {
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + 9) { this.hurt(e); break; }
      }
    }
    stepCoins(dt) {
      const p = this.p, R = 95 * (1 + 0.7 * this.rank('magnet')), all = this.state === 'won';
      for (const c of this.coins) {
        c.age += dt; c.vx *= Math.exp(-dt * 4); c.vy *= Math.exp(-dt * 4);
        const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
        if (c.age > 0.35 && (d < R || c.pull || all)) { c.pull += dt; const s = 180 + c.pull * 900; c.x += dx / d * Math.min(d, s * dt); c.y += dy / d * Math.min(d, s * dt); if (d < 20) { c.out = true; this.gain(c.v); } } else { c.x += c.vx * dt; c.y += c.vy * dt; }
        if (c.age > 22) c.out = true;
      }
      this.coins = this.coins.filter((c) => !c.out);
    }
    gain(v) {
      this.coinsGot += v; this.score += Math.round(v * 5); this.ev('coin', { v });
      if (this.state !== 'play') return;
      this.xp += v; while (this.xp >= this.need()) { this.xp -= this.need(); this.level++; this.draftDue++; }
    }
    cards() {
      const pool = PN.UPGRADES.filter((u) => this.rank(u.id) < u.max && !(u.id === 'charm' && this.p.hp === this.p.max && this.rng() < 0.6)), out = [];
      while (out.length < 3 && pool.length) out.push(pool.splice(this.rng.int(pool.length), 1)[0].id);
      return out;
    }
    take(id) {
      if (this.draftDue <= 0) return;
      this.draftDue--; this.ranks[id] = this.rank(id) + 1;
      if (id === 'charm') { this.p.max++; this.p.hp = Math.min(this.p.max, this.p.hp + 2); }
      this.str.max = this.maxString();
    }

    /* What would go off right now: marks monsters and props, and counts them */
    preview() {
      const P = this.str.pts, n = P.length; let c = 0;
      const start = P.length ? (() => { let i = n - 1; while (i >= 0 && !P[i].wet) i--; return i + 1; })() : 0;
      const reach = [0, 45, 80, 120][this.rank('hearth')];
      const live = this.str.loops.filter((l) => l.b >= start);
      const hot = (x, y, r) => {
        for (let i = n - 1; i >= start; i -= 2) { const q = P[i], R = this.crackR(n - 1 - i) + r, dx = q.x - x, dy = q.y - y; if (dx * dx + dy * dy < R * R) return true; }
        if (n && start === 0 && Math.hypot(P[0].x - x, P[0].y - y) < this.tailR(n) + r) return true;
        return live.some((l) => PN.inside(l.poly, x, y) || (reach && l.poly.some((q) => Math.hypot(q.x - x, q.y - y) < reach + r)));
      };
      const ok = n >= MIN_STRING;
      for (const e of this.foes) { e.hot = ok && hot(e.x, e.y, e.r) && !(e.air > 0); if (e.hot) c++; }
      for (const q of this.props) q.hot = ok && q.cd <= 0 && hot(q.x, q.y, 20);
      this.count = c; this.wetCut = start > 0 && n > 0;
    }

    /* ---- step ---- */
    step(dt) {
      this.t += dt;
      const over = this.state !== 'play';
      if (!over) { this.stepPlayer(dt); this.direct(dt); } else { this.p.vx *= 0.9; this.p.vy *= 0.9; this.p.moving *= 0.9; }
      for (const b of this.burns) this.stepBurn(b, dt);
      this.burns = this.burns.filter((b) => !b.done);
      // Monsters are afraid of firecrackers: they freeze up while a long string burns
      if (this.burning) this.scareT = 0.25 + 0.55 * this.rank('gong');
      this.scareT = Math.max(0, this.scareT - dt);
      const slow = this.scareT > 0 ? (this.rank('gong') ? 0.15 : 0.32) : 1;
      if (this.state !== 'lost') for (const e of this.foes) if (!e.dead) this.stepFoe(e, dt * slow);
      this.separate();
      this.stepRockets(dt);
      const due = []; for (const l of this.later) { l.t -= dt; if (l.t <= 0) { l.out = true; due.push(l); } }
      if (due.length) { this.later = this.later.filter((l) => !l.out); for (const l of due) l.fn(); }
      for (const q of this.props) if (q.cd > 0 && (q.cd -= dt) <= 0) this.ev('restock', { x: q.x, y: q.y });
      for (const b of this.blobs) if ((b.t += dt) >= b.dur) { b.out = true; this.puddles.push({ x: b.x, y: b.y, r: 52, t: 7 }); for (const c of this.str.pts) if (Math.hypot(c.x - b.x, c.y - b.y) < 52) c.wet = true; this.ev('splash', { x: b.x, y: b.y }); }
      this.blobs = this.blobs.filter((b) => !b.out);
      for (const q of this.puddles) q.t -= dt; this.puddles = this.puddles.filter((q) => q.t > 0);
      this.stepCoins(dt);
      for (const v of this.vols) if (!v.open && (v.t += dt) > 0.65) { v.out = true; this.settle(v); }
      this.vols = this.vols.filter((v) => !v.out);
      this.foes = this.foes.filter((e) => !e.dead);
      if ((this.previewT -= dt) <= 0 && !over) { this.previewT = 0.08; this.preview(); }
    }
    seals() { const S = this.stage; return [this.state === 'won', this.bestKill >= S.goalKill, this.bestLoop >= S.goalLoop]; }
  };
})();
