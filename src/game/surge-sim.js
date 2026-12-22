/* V2.1「光子狂潮」 simulation: one continuous stroke sweeps foes, gathers photons, relays along lit panes and fires on release.
   No DOM, fixed 60 Hz, seeded. Input is queued with timestamps, so drawing speed cannot change the outcome.
   Step order: input, movement, swept hits, deaths and lighting, relay and closure, energy, release, core hits, win or lose. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU, C = AB.SURGE, R = AB.R_WINDOW, HZ = 60, MS = 1000 / HZ, CELL = 80;
  const ticks = (s) => Math.round(s * HZ);
  const q1 = (v) => Math.round(v * 10) / 10;

  /* Distance from the origin to segment a-b, and where along it (0..1) the closest point lies. */
  function near0(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? AB.clamp(-(ax * dx + ay * dy) / l, 0, 1) : 0;
    return [Math.hypot(ax + dx * u, ay + dy * u), u];
  }
  /* Uniform grid, rebuilt each step: a stroke only looks at the cells it touches. */
  class Grid {
    fill(list) { this.m = new Map(); for (const o of list) { const k = this.key(o.x, o.y), b = this.m.get(k); if (b) b.push(o); else this.m.set(k, [o]); } return this; }
    key(x, y) { return (Math.floor(x / CELL) + 32) * 64 + Math.floor(y / CELL) + 32; }
    near(x0, y0, x1, y1, pad) {
      const out = [], a = Math.floor((Math.min(x0, x1) - pad) / CELL), b = Math.floor((Math.max(x0, x1) + pad) / CELL), c = Math.floor((Math.min(y0, y1) - pad) / CELL), d = Math.floor((Math.max(y0, y1) + pad) / CELL);
      for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const l = this.m.get((i + 32) * 64 + j + 32); if (l) out.push(...l); }
      return out;
    }
  }

  AB.SurgeSim = class {
    /* opts: seed, modules, scale (CSS px per world unit), opening (24 or 48), oneHit, loop */
    constructor(levelId, opts) {
      const o = this.opts = Object.assign({ seed: 1, modules: [], scale: 0.545, opening: 24, oneHit: false, loop: false }, opts);
      this.surge = true; this.rule = C.rule;
      const L = C.levels.find((l) => l.id === levelId);
      this.level = Object.assign({ ch: 1 }, L);
      this.rng = AB.makeRng(o.seed); this.k = AB.surgeTune(o.modules, L.tune); this.modules = o.modules.slice();
      this.win = new AB.Rosette('petal');
      for (const p of this.win.panes) { p.visited = -1; p.gainAt = -1e9; }
      this.ringSize = this.win.d.rings; this.ringDone = this.ringSize.map(() => false);
      this.tick = 0; this.state = 'play'; this.events = []; this.log = []; this.queue = []; this.ids = 0; this.attacks = 0; this.strokes = 0;
      this.foes = []; this.photons = []; this.mirrors = []; this.cores = []; this.night = null; this.tut = null;
      this.armor = this.armor0 = o.oneHit ? 1 : this.k.life; this.hurtUntil = -1;
      this.energy = this.k.energyStart; this.gains = []; this.relayAt = this.loopAt = -1e9;
      this.score = 0; this.combo = 0; this.mult = 1; this.lastKill = -1e9;
      this.cur = { x: 0, y: 0, down: false, seen: false }; this.stroke = null; this.trail = [];
      this.stats = { sweeps: 0, hits: 0, kills: 0, picks: 0, drops: 0, bestCombo: 0, bestSweep: 0, closure: 0, closures: 0, beams: 0, beamHits: 0, relays: 0, relayKills: 0, fullTicks: 0, leaks: 0, strokes: 0, taps: 0, edge: 0, downTicks: 0, travel: 0, merged: 0, guided: 0, loops: 0 };
      this.setScale(o.scale); this.log.push([0, 'geo', o.scale, 0]);
      (L.prelit || []).forEach((list, ring) => list.forEach((i) => this.turnOn(this.win.panes[this.win.start[ring] + i])));
      this.spawner = new AB.SurgeSpawner(this); this.dir = { warns: this.spawner.warns };
      this.openPhotons(o.opening);
    }
    get time() { return this.tick / HZ; }
    get now() { return this.tick * MS; }
    get invuln() { return Math.max(0, (this.hurtUntil - this.tick) / HZ); }
    emit(t, d) { this.events.push(Object.assign({ t }, d)); }
    setScale(s) { this.scale = s; this.px = 1 / s; }
    get sweepRadius() { const k = this.k; return Math.max(k.sweepMinPx * this.px, k.sweepR * R) * (1 + (k.sweepGrow - 1) * this.energy / k.energyMax); }
    get pickupRadius() { const k = this.k; return Math.max(k.pickupMinPx * this.px, k.pickupR * R) * k.pickupMul; }
    beamDamage(e) { const k = this.k; return Math.floor((k.beamBase + Math.floor(e * k.beamPerEnergy) + k.beamAdd) * k.beamMul); }
    get armed() { return !!(this.stroke && this.stroke.sweeps && this.energy >= this.k.beamMin); }

    /* ---- panes ---- */
    /* The scalloped rim leaves slivers outside the outer panes; inside the disc they belong to the pane they touch. */
    paneOf(x, y) {
      const r = Math.hypot(x, y); if (r > R) return null;
      const p = this.win.paneAt(x, y); if (p || r < AB.R_HUB) return p;
      const ring = this.ringSize.length - 1, n = this.ringSize[ring], s = ((Math.atan2(y, x) + Math.PI / 2) / TAU % 1 + 1) % 1;
      return this.win.panes[this.win.start[ring] + Math.min(n - 1, Math.floor(s * n))];
    }
    spans(p, a) { const n = this.ringSize[p.ring], s = ((a + Math.PI / 2) / TAU % 1 + 1) % 1 * n; return Math.floor(s) === p.idx; }
    overlap(a, b) { const n = this.ringSize[a.ring], m = this.ringSize[b.ring]; return a.idx * m < (b.idx + 1) * n && b.idx * n < (a.idx + 1) * m; }
    ringOf(e) { const p = this.paneOf(e.x, e.y); return p ? p.ring : 0; }
    turnOn(p) { p.on = true; p.lit = 1; p.color = p.target; this.win.onCount++; }
    lightPane(p, atk) {
      if (p.on) return;
      this.turnOn(p); p.glow = 1; this.score += this.k.paneScore; atk.lit++; atk.fresh.add(p);
      this.emit('pane', { pane: p });
    }

    /* ---- foes ---- */
    addFoe(u) {
      const F = C.foes[u.type], e = { id: ++this.ids, type: u.type, x: u.x, y: u.y, px: u.x, py: u.y, r: F.r * R, hp: F.hp, maxHp: F.hp, phi: u.phi || 0, pace: u.pace || 1, goal: u.goal || null, stay: 0, mode: 0, modeT: 0,
        a: Math.atan2(-u.y, -u.x), flash: 0, hitAt: -1e9, dead: false, color: this.ids % 3 };
      this.foes.push(e); this.emit('spawn', { type: e.type }); return e;
    }
    /* Moves o one slice of time. Also used to look ahead, so it only touches position, stay and goal. */
    walk(o, dt) {
      const F = C.foes[o.type], k = this.k, d = Math.hypot(o.x, o.y) || 1;
      let v = (o.mode === 2 ? F.dash.speed : F.speed * o.pace) * R, dx = -o.x / d, dy = -o.y / d;
      if (o.mode === 1) v *= 0.25;
      if (o.goal) {
        if (o.goal.on) o.goal = null;
        else if (o.stay > 0 || this.paneOf(o.x, o.y) === o.goal) {
          const t = o.goal; o.stay += dt; v *= k.guideSlow;
          const l = Math.hypot(t.cx - o.x, t.cy - o.y); if (l > 2) { dx = (t.cx - o.x) / l; dy = (t.cy - o.y) / l; } else v = 0;
          if (o.stay >= k.guideStay) o.goal = null;
        } else { const l = Math.hypot(o.goal.cx - o.x, o.goal.cy - o.y) || 1; dx = (o.goal.cx - o.x) / l; dy = (o.goal.cy - o.y) / l; }
      } else if (o.phi && d > k.crowdR * R) { const c = Math.cos(o.phi), s = Math.sin(o.phi), tx = -o.y / d, ty = o.x / d; dx = dx * c + tx * s; dy = dy * c + ty * s; }
      o.x += dx * v * dt; o.y += dy * v * dt; o.dx = dx; o.dy = dy;
    }
    moveFoes() {
      for (const e of this.foes) {
        const F = C.foes[e.type];
        e.px = e.x; e.py = e.y; e.flash = Math.max(0, e.flash - 0.12);
        if (F.dash && !e.dashed) {
          if (e.mode === 0 && Math.hypot(e.x, e.y) <= F.dash.at * R) { e.mode = 1; e.modeT = ticks(F.dash.warn); this.emit('dash', { x: e.x, y: e.y }); }
          else if (e.mode === 1 && --e.modeT <= 0) e.mode = 2;
        }
        this.walk(e, 1 / HZ); e.a = Math.atan2(e.dy, e.dx);
        const p = this.paneOf(e.x, e.y); if (p) p.visited = this.tick;
      }
    }
    damage(e, n, atk, src) {
      if (e.dead) return;
      e.hp -= n; e.flash = 1;
      if (e.mode) { e.mode = 0; e.dashed = true; }        // any hit cancels this dash
      this.emit('hit', { x: e.x, y: e.y, n, src });
      if (e.hp <= 0) this.kill(e, atk, src);
    }
    kill(e, atk, src) {
      const F = C.foes[e.type], k = this.k, st = this.stats;
      e.dead = true; e.pane = this.paneOf(e.x, e.y);
      this.combo = this.tick - this.lastKill <= ticks(k.comboGap) ? this.combo + 1 : 1; this.lastKill = this.tick;
      this.mult = Math.min(k.comboMax, 1 + Math.floor((this.combo - 1) / k.comboStep));
      const pts = F.score * this.mult; this.score += pts;
      st.kills++; st.bestCombo = Math.max(st.bestCombo, this.combo); if (src === 'relay') st.relayKills++;
      this.emit('kill', { x: e.x, y: e.y, r: e.r, type: e.type, color: e.color, n: pts, mult: this.mult });
      for (let i = 0; i < F.drops; i++) {
        const a = this.rng() * TAU, d = this.rng.range(k.dropSpread[0], k.dropSpread[1]) * R;
        let tx = e.x + Math.cos(a) * d, ty = e.y + Math.sin(a) * d; const l = Math.hypot(tx, ty), c = AB.clamp(l, AB.R_HUB + 10, R - 8) / (l || 1);
        this.addPhoton({ x: e.x, y: e.y, tx: tx * c, ty: ty * c, env: false, delay: ticks(k.dropDelay) }); st.drops++;
      }
      if (e.pane) this.lightPane(e.pane, atk);
    }

    /* ---- photons ---- */
    addPhoton(o) {
      const k = this.k, life = ticks(o.env ? k.envLife : k.dropLife), energy = o.energy || k.photonEnergy;
      if (this.photons.length >= k.photonCap) {
        let best = null, bd = Infinity; for (const p of this.photons) { const d = Math.hypot(p.x - o.tx, p.y - o.ty); if (d < bd) { bd = d; best = p; } }
        best.energy += energy; best.double = true; best.life = Math.max(best.life, life); this.stats.merged++;
        this.emit('merge', { x: best.x, y: best.y }); return best;
      }
      const p = Object.assign({ id: ++this.ids, energy, life, delay: 0, double: false, taken: false, color: this.ids % 3 }, o);
      this.photons.push(p); return p;
    }
    clearOf(x, y, pad) { return this.foes.every((e) => Math.hypot(e.x - x, e.y - y) > e.r + pad) && this.spawner.warns.every((w) => Math.hypot(w.x - x, w.y - y) > C.foes[w.type].r * R + pad); }
    openPhotons(total) {
      const k = this.k, arcs = Math.round(total / k.openPerArc), base = this.rng() * TAU, gap = Math.max(k.openGapPx * this.px, 0.085 * R);
      for (let i = 0; i < arcs; i++) {
        const r = k.openRadii[i % k.openRadii.length] * R, a = base + i / arcs * TAU;
        for (let j = 0; j < k.openPerArc; j++) { const b = a + (j - (k.openPerArc - 1) / 2) * gap / r, x = Math.cos(b) * r, y = Math.sin(b) * r; this.addPhoton({ x, y, tx: x, ty: y, env: true }); }
      }
    }
    /* Once a second: top up to the stage floor, on the path of whatever arrives next and away from the finger. */
    refill() {
      const k = this.k, floor = this.spawner.rowAt(this.time).photons[0], n = Math.min(k.envBatch, floor - this.photons.length);
      if (n <= 0) return;
      const lanes = this.spawner.warns.map((w) => w.a).concat(this.foes.slice().sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y)).map((e) => Math.atan2(e.y, e.x)));
      const step = Math.max(k.openGapPx * this.px, 0.085 * R);
      for (let tryN = 0; tryN < 24; tryN++) {
        const a = (tryN < lanes.length ? lanes[tryN] : this.rng() * TAU) + (this.rng() - 0.5) * 0.3, r = this.rng.range(0.42, 0.82) * R, pts = [];
        for (let j = 0; j < n; j++) { const b = a + (j - (n - 1) / 2) * step / r; pts.push([Math.cos(b) * r, Math.sin(b) * r]); }
        if (this.cur.seen && pts.some((p) => Math.hypot(p[0] - this.cur.x, p[1] - this.cur.y) < k.envFingerGap * R)) continue;
        if (tryN < 18 && !pts.every((p) => this.clearOf(p[0], p[1], 4))) continue;
        for (const p of pts) this.addPhoton({ x: p[0], y: p[1], tx: p[0], ty: p[1], env: true }); return;
      }
    }
    agePhotons() {
      for (const p of this.photons) { p.life--; if (p.delay > 0) p.delay--; p.x += (p.tx - p.x) * 0.2; p.y += (p.ty - p.y) * 0.2; }
      this.photons = this.photons.filter((p) => p.life > 0);
      if (this.tick % ticks(this.k.envEvery) === 0) this.refill();
    }

    /* ---- input ---- */
    /* t is simulation time in ms. Samples that arrive late run in the next step. */
    input(type, t, x, y) {
      const last = this.log.length ? this.log[this.log.length - 1][0] : 0;
      const s = [Math.max(q1(t), last, q1(this.now) + 0.1), type, type === 'geo' ? x : q1(x || 0), q1(y || 0)];
      this.queue.push(s); this.log.push(s);
    }
    readInput() {
      const end = this.now, seg = this.seg = []; this.entered = []; this.up = false;
      while (this.queue.length && this.queue[0][0] <= end + 1e-6) {
        const [t, type, x, y] = this.queue.shift();
        if (type === 'geo') { if (Math.abs(x - this.scale) > 1e-6) { this.drop(); this.setScale(x); } continue; }
        if (type === 'cancel') { this.drop(); continue; }
        if (type === 'down') { if (!this.stroke && Math.hypot(x, y) <= R) this.begin(t, x, y); else if (!this.stroke) this.stats.taps++; continue; }
        const S = this.stroke; if (!S) { if (type === 'move') { const c = this.onDisc(x, y); this.cur.x = c[0]; this.cur.y = c[1]; } continue; }
        this.track(t, x, y);
        if (type === 'up') { this.up = true; S.upT = t; break; }       // anything after a lift belongs to the next step
      }
      return seg;
    }
    onDisc(x, y) { const l = Math.hypot(x, y); return l <= R ? [x, y] : [x / l * R, y / l * R]; }
    begin(t, x, y) {
      this.stroke = { id: ++this.strokes, sweeps: 0, rx: x, ry: y, x, y, t, path: [[t, x, y]], pane: this.paneOf(x, y), still: [x, y, t], dir: null, looped: false };
      this.pend = null; this.arm(x, y); this.trail = [[x, y, t]]; this.stats.strokes++;
      this.cur.x = x; this.cur.y = y; this.cur.down = this.cur.seen = true;
    }
    /* A new pending sweep starts at x, y. */
    arm(x, y) { this.pend = { len: 0, x, y, reach: 0, pts: [[x, y]], touched: new Map() }; }
    drop() { if (this.stroke && !this.stroke.sweeps) this.stats.taps++; this.stroke = null; this.pend = null; this.cur.down = false; }
    track(t, x, y) {
      const S = this.stroke, wasOut = Math.hypot(S.rx, S.ry) > R, out = Math.hypot(x, y) > R, c = this.onDisc(x, y);
      if (wasOut && !out) this.jump(...this.cross(x, y, S.rx, S.ry), t);        // back inside: start where the finger really came in
      else if (out && !wasOut) { this.stats.edge++; this.line(t, ...this.cross(S.rx, S.ry, x, y)); }
      if (out) {
        const a = Math.atan2(S.y, S.x), d = AB.wrapAngle(Math.atan2(c[1], c[0]) - a);
        if (Math.abs(d) > Math.PI / 3) this.jump(c[0], c[1], t);
        else { const n = Math.ceil(Math.abs(d) / 0.12); for (let i = 1; i <= n; i++) this.line(t, Math.cos(a + d * i / n) * R, Math.sin(a + d * i / n) * R); }
      } else this.line(t, c[0], c[1]);
      S.rx = x; S.ry = y;
    }
    /* Where the line from an inside point to an outside point meets the rim. */
    cross(ix, iy, ox, oy) { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (Math.hypot(ix + (ox - ix) * m, iy + (oy - iy) * m) <= R) a = m; else b = m; } return [ix + (ox - ix) * a, iy + (oy - iy) * a]; }
    jump(x, y, t) { const S = this.stroke; S.x = x; S.y = y; S.t = t; S.pane = this.paneOf(x, y); S.path = [[t, x, y]]; this.trail.push(null, [x, y, t]); if (this.pend.pts.length) this.pend.pts.push(null, [x, y]); }
    line(t, x, y) {
      const S = this.stroke, P = this.pend, d = Math.hypot(x - S.x, y - S.y);
      if (d < 1e-6) return;
      this.seg.push([S.x, S.y, x, y, S.t, t]);
      P.len += d; P.reach = Math.max(P.reach, Math.hypot(x - P.x, y - P.y)); P.pts.push([x, y]); this.stats.travel += d;
      const n = Math.ceil(d / 4);
      for (let i = 1; i <= n; i++) { const p = this.paneOf(S.x + (x - S.x) * i / n, S.y + (y - S.y) * i / n); if (p !== S.pane) { S.pane = p; if (p && p.on) this.entered.push(p); } }
      S.x = x; S.y = y; S.t = t; S.path.push([t, x, y]); if (S.path.length > 600) S.path.splice(0, 200); this.trail.push([x, y, t]);
      this.cur.x = x; this.cur.y = y;
      if (Math.hypot(x - S.still[0], y - S.still[1]) > this.k.jitterPx * this.px) S.still = [x, y, t];
    }

    /* ---- attacks ---- */
    attack() { return { id: ++this.attacks, stroke: this.stroke ? this.stroke.id : 0, lit: 0, fresh: new Set(), direct: [], hitPanes: [] }; }
    strike(atk, e, dmg, t, src) {
      this.damage(e, dmg, atk, src); atk.direct.push(e); this.stats.hits++;
      const p = e.dead ? e.pane : this.paneOf(e.x, e.y); if (p) atk.hitPanes.push([p, t]);
    }
    /* Closest approach between the new path and each foe, both moving during the step. */
    touch() {
      if (!this.seg.length) return;
      const T = this.pend.touched, t0 = this.now - MS, max = Math.max(this.k.sweepMinPx * this.px, this.k.sweepR * R) * this.k.sweepGrow + 30, g = this.grid;
      for (const [x0, y0, x1, y1, ta, tb] of this.seg) for (const e of g.near(x0, y0, x1, y1, max)) {
        const u = AB.clamp((ta - t0) / MS, 0, 1), v = AB.clamp((tb - t0) / MS, 0, 1), ax = AB.lerp(e.px, e.x, u), ay = AB.lerp(e.py, e.y, u), bx = AB.lerp(e.px, e.x, v), by = AB.lerp(e.py, e.y, v);
        const [d, w] = near0(x0 - ax, y0 - ay, x1 - bx, y1 - by), old = T.get(e);
        if (!old || d < old[0]) T.set(e, [d, AB.lerp(ta, tb, w)]);
      }
    }
    sweep() {
      const S = this.stroke, P = this.pend, k = this.k;
      if (!S || P.len < (S.sweeps ? k.sweepPx : k.startPx) * this.px || P.reach <= k.jitterPx * this.px) return null;
      if (S.sweepAt !== undefined && this.tick - S.sweepAt < ticks(k.sweepGap)) return null;
      const rad = this.sweepRadius, atk = this.attack();
      S.sweeps++; S.sweepAt = this.tick; this.stats.sweeps++;
      this.setEnergy(this.energy - k.sweepCost);
      const hit = [...P.touched].filter(([e, h]) => !e.dead && h[0] <= rad + e.r && this.tick - e.hitAt >= ticks(k.hitCooldown)).sort((a, b) => a[1][1] - b[1][1] || a[0].id - b[0].id);
      this.emit('sweep', { pts: P.pts, r: rad, hits: hit.length, id: atk.id });
      const dx = S.x - P.x, dy = S.y - P.y, l = Math.hypot(dx, dy); if (l > 1) S.dir = [dx / l, dy / l];
      for (const [e, h] of hit) { e.hitAt = this.tick; this.strike(atk, e, k.sweepDamage, h[1], 'sweep'); }
      this.arm(S.x, S.y);
      this.settle(atk); return atk;
    }
    /* After direct damage: at most one relay, then ring closures, then bookkeeping. */
    settle(atk) { this.relay(atk); this.closures(atk); this.stats.bestSweep = Math.max(this.stats.bestSweep, atk.lit); if (atk.lit > 1) this.emit('multi', { n: atk.lit }); }
    relay(atk) {
      const k = this.k; if (this.tick - this.relayAt < ticks(k.relayCooldown)) return;
      const c = atk.hitPanes.filter(([p]) => p.on).sort((a, b) => atk.fresh.has(b[0]) - atk.fresh.has(a[0]) || a[1] - b[1] || a[0].id - b[0].id)[0];
      if (!c) return;
      this.relayAt = this.tick; this.stats.relays++;
      const o = c[0], n = this.ringSize[o.ring], at = (i) => this.win.panes[this.win.start[o.ring] + ((o.idx + i) % n + n) % n], list = [o];
      let cw = true, ccw = true;
      for (let d = 1; d < n && list.length < k.relayMax && (cw || ccw); d++) {
        if (cw && (cw = at(d).on) && !list.includes(at(d))) list.push(at(d));
        if (ccw && list.length < k.relayMax && (ccw = at(-d).on) && !list.includes(at(-d))) list.push(at(-d));
      }
      const used = new Set(atk.direct), beams = [];
      list.forEach((p, i) => {      // pick every target before dealing damage, so one beam cannot free another's
        let best = null, bd = Infinity;
        for (const e of this.foes) {
          if (e.dead || used.has(e)) continue;
          const q = this.paneOf(e.x, e.y); if (!q || Math.abs(q.ring - p.ring) !== 1 || !this.overlap(p, q)) continue;
          const d = Math.hypot(e.x, e.y); if (d < bd) { bd = d; best = e; }
        }
        if (best) used.add(best); beams.push({ p, e: best, x: best ? best.x : 0, y: best ? best.y : 0, wait: i * k.lightStagger });
      });
      this.emit('relay', { beams: beams.map((b) => ({ x0: b.p.cx, y0: b.p.cy, hit: !!b.e, x1: b.x, y1: b.y, wait: b.wait, c: b.p.color })) });
      for (const b of beams) if (b.e) this.damage(b.e, k.relayDamage, atk, 'relay');
    }
    closures(atk) {
      const k = this.k;
      for (;;) {
        let ring = -1;
        for (let r = this.ringSize.length - 1; r >= 0 && ring < 0; r--) if (!this.ringDone[r] && this.win.panes.every((p) => p.ring !== r || p.on)) ring = r;
        if (ring < 0) return;
        this.ringDone[ring] = true; this.score += k.ringScore; this.stats.closures++; if (!this.stats.closure) this.stats.closure = this.time;
        for (const p of this.win.panes) if (p.ring === ring) p.locked = true;       // gilded: this ring is finished
        this.emit('ring', { ring, wait: (this.stats.closures - 1) * k.lightStagger });
        const list = this.foes.filter((e) => !e.dead && Math.abs(this.ringOf(e) - ring) <= 1);
        for (const e of list) this.damage(e, k.ringDamage, atk, 'ring');
        for (const e of list) if (!e.dead) { const d = Math.hypot(e.x, e.y) || 1, n = Math.min(R - e.r, d + k.ringKnock * R); e.x *= n / d; e.y *= n / d; e.px = e.x; e.py = e.y; }
      }
    }
    fire() {
      const S = this.stroke, k = this.k, E = this.energy;
      if (!S.sweeps || E < k.beamMin) return false;
      const from = S.path.find((p) => p[0] >= S.upT - k.beamWindow * 1000) || S.path[S.path.length - 1], dx = S.x - from[1], dy = S.y - from[2], l = Math.hypot(dx, dy);
      const dir = l >= k.jitterPx * this.px ? [dx / l, dy / l] : S.dir; if (!dir) return false;
      const b = S.x * dir[0] + S.y * dir[1], len = -b + Math.sqrt(Math.max(0, b * b - S.x * S.x - S.y * S.y + R * R)), half = k.beamHalf * R, dmg = this.beamDamage(E);
      const hit = [];
      for (const e of this.foes) { if (e.dead) continue; const x = e.x - S.x, y = e.y - S.y, along = x * dir[0] + y * dir[1], off = Math.abs(x * dir[1] - y * dir[0]); if (along > -e.r && along < len + e.r && off <= half + e.r) hit.push([e, along]); }
      hit.sort((a, c) => a[1] - c[1] || a[0].id - c[0].id); hit.length = Math.min(hit.length, k.beamPierce);
      this.setEnergy(Math.floor(E * k.beamKeep)); this.stats.beams++; this.stats.beamHits += hit.length;
      const atk = this.attack();
      this.emit('beam', { x0: S.x, y0: S.y, x1: S.x + dir[0] * len, y1: S.y + dir[1] * len, power: E / k.energyMax, dmg, hits: hit.length });
      for (const [e, d] of hit) this.strike(atk, e, dmg, d, 'beam');
      this.settle(atk); return true;
    }
    /* Optional: circling foes spends energy to hurt everything inside. */
    closedLoop() {
      const S = this.stroke, k = this.k; if (!this.opts.loop || !S || S.looped || !this.seg.length || this.energy < k.loopCost || this.tick - this.loopAt < ticks(k.loopCooldown)) return;
      const P = S.path.filter((p) => p[0] >= S.t - k.loopTime * 1000);
      for (let i = 0; i < P.length - 3; i++) {
        if (Math.hypot(P[i][1] - S.x, P[i][2] - S.y) >= k.loopGap * R) continue;
        const poly = P.slice(i); let area = 0; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length]; area += a[1] * b[2] - b[1] * a[2]; }
        if (Math.abs(area) / 2 < k.loopArea * Math.PI * R * R) return;
        S.looped = true; this.loopAt = this.tick; this.setEnergy(this.energy - k.loopCost); this.stats.loops++;
        const inside = (x, y) => { let c = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) if ((poly[a][2] > y) !== (poly[b][2] > y) && x < (poly[b][1] - poly[a][1]) * (y - poly[a][2]) / (poly[b][2] - poly[a][2]) + poly[a][1]) c = !c; return c; };
        const atk = this.attack(); this.emit('loop', { pts: poly.map((p) => [p[1], p[2]]) });
        for (const e of this.foes) if (!e.dead && inside(e.x, e.y)) this.damage(e, k.loopDamage, atk, 'loop');
        this.closures(atk); return;
      }
    }

    /* ---- energy ---- */
    setEnergy(v) { const m = this.k.energyMax, was = this.energy; this.energy = AB.clamp(v, 0, m); if (was < m && this.energy === m) this.emit('full', {}); }
    gainPanes() {
      const k = this.k; this.gains = this.gains.filter((g) => this.tick - g < HZ);
      for (const p of this.entered) {
        if (this.tick - p.gainAt < ticks(k.paneCooldown) || (this.gains.length + 1) * k.paneEnergy > k.paneEnergyPerSec) continue;
        p.gainAt = this.tick; this.gains.push(this.tick); this.setEnergy(this.energy + k.paneEnergy); this.emit('gain', { pane: p });
      }
    }
    pickup() {
      if (!this.stroke) return;
      const S = this.stroke, rad = this.pickupRadius, segs = this.seg.length ? this.seg : [[S.x, S.y, S.x, S.y]], g = new Grid().fill(this.photons);
      for (const s of segs) for (const p of g.near(s[0], s[1], s[2], s[3], rad)) {
        if (p.taken || p.delay > 0 || near0(s[0] - p.x, s[1] - p.y, s[2] - p.x, s[3] - p.y)[0] > rad) continue;
        p.taken = true; this.stats.picks++; this.setEnergy(this.energy + p.energy); this.emit('pick', { id: p.id, x: p.x, y: p.y, color: p.color, env: p.env });
      }
      this.photons = this.photons.filter((p) => !p.taken);
    }

    /* ---- one step ---- */
    step() {
      this.tick++;
      if (this.state !== 'play') return;
      this.readInput();
      this.trail = this.trail.filter((p, i, a) => (p ? p[2] >= this.now - C.fx.trail * 1000 - MS : i > 0 && a[i - 1] && a[i - 1][2] >= this.now - C.fx.trail * 1000 - MS));
      this.spawner.step(); this.dir.warns = this.spawner.warns;
      this.moveFoes(); this.agePhotons();
      if (this.stroke) {
        const S = this.stroke; this.stats.downTicks++;
        this.grid = new Grid().fill(this.foes); this.touch();
        this.sweep(); this.closedLoop(); this.gainPanes(); this.pickup();
        if (this.up) { if (!S.sweeps) this.stats.taps++; else this.fire(); this.stroke = null; this.pend = null; this.cur.down = false; }
        else if (this.now - S.still[2] >= this.k.stillClear * 1000 && this.pend.len) this.arm(S.x, S.y);        // resting clears a half-made sweep
      }
      if (this.energy >= this.k.energyMax) this.stats.fullTicks++;
      if (this.combo && this.tick - this.lastKill > ticks(this.k.comboGap)) { this.combo = 0; this.mult = 1; }
      this.coreHits();
      this.foes = this.foes.filter((e) => !e.dead);
      if (this.armor <= 0) this.end('lost'); else if (this.win.done) this.end('won');
    }
    coreHits() {
      const k = this.k;
      for (const e of this.foes) {
        if (e.dead || Math.hypot(e.x, e.y) > k.coreR * R + e.r * 0.4) continue;
        e.dead = true; this.stats.leaks++;
        if (this.tick < this.hurtUntil) { this.emit('blocked', { x: e.x, y: e.y }); continue; }
        this.armor--; this.hurtUntil = this.tick + ticks(k.invuln); this.combo = 0; this.mult = 1; this.lastKill = -1e9;
        this.emit('hurt', { x: e.x, y: e.y, left: this.armor });
      }
    }
    end(state) { this.state = state; this.endedAt = this.time; this.stroke = null; this.pend = null; this.cur.down = false; this.emit(state, {}); }

    /* Everything needed to play this attempt again, exactly. */
    record() { return { rule: this.rule, level: this.level.id, opts: this.opts, ticks: this.tick, input: this.log.slice(1), score: this.score, state: this.state }; }
    static replay(rec) {
      const S = new AB.SurgeSim(rec.level, rec.opts); for (const s of rec.input) { S.queue.push(s); S.log.push(s); }
      while (S.tick < rec.ticks) { S.step(); S.events.length = 0; } return S;
    }
  };
})();
