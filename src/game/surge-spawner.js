/* V2.1 foe supply: wave table, formations, and guidance for the last dark panes. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU, C = AB.SURGE, R = AB.R_WINDOW, RAD = Math.PI / 180, HZ = 60;

  AB.SurgeSpawner = class {
    constructor(sim) {
      this.S = sim; this.warns = []; this.quota = 0; this.row = null; this.guide = null; this.guideNext = false;
      const n = sim.level.opening, c = sim.rng() * TAU, gap = C.forms.arc.gap * RAD;
      for (let i = 0; i < n; i++) this.warn({ type: 'moth', a: c + (i - (n - 1) / 2) * gap });
    }
    /* Row for the current time; after the table ends it repeats from loopFrom. */
    rowAt(t) {
      const W = this.S.level.waves, end = W[W.length - 1].until, from = this.S.level.loopFrom;
      if (t >= end) t = from + (t - end) % (end - from);
      return W.find((w) => t < w.until);
    }
    warn(u) {
      const F = C.foes[u.type], a = AB.wrapAngle(u.a), r = R * (1 - F.r) - 2;
      this.warns.push(Object.assign(u, { a, x: Math.cos(a) * r, y: Math.sin(a) * r, left: Math.round(this.S.k.warnTime * HZ) }));
      this.S.emit('warn', { a, type: u.type });
    }
    get active() { return this.S.foes.length + this.warns.length; }

    step() {
      const S = this.S, k = S.k;
      for (const w of this.warns) if (--w.left <= 0) S.addFoe(w);
      this.warns = this.warns.filter((w) => w.left > 0);
      const row = this.rowAt(S.time);
      if (row !== this.row) { this.row = row; this.i = 0; }      // living foes stay when the cap drops
      if (S.tick % Math.round(k.guideEvery * HZ) === 0) this.guidance();
      if (S.tick % Math.round(k.spawnEvery * HZ) !== 0) return;
      const room = row.cap - this.active;
      let near = 0; for (const e of S.foes) if (Math.hypot(e.x, e.y) < k.crowdR * R) near++;
      if (room <= 0 || near >= k.crowdN) { this.quota = 0; return; } // nothing is saved up while full
      this.quota += row.rate * k.spawnEvery;
      let n = Math.min(room, Math.floor(this.quota));
      this.quota -= Math.floor(this.quota);
      if (n > 0 && this.guideNext) { this.guideNext = false; n--; this.warn({ type: 'moth', a: Math.atan2(this.guide.cy, this.guide.cx), goal: this.guide }); }
      while (n-- > 0) this.warn(this.unit(row));
    }
    /* Formations are streams: consecutive units share a batch, and the batch size matches rate x interval. */
    unit(row) {
      const S = this.S, r = S.rng, F = C.forms[row.form], i = this.i++, b = F.n ? i % F.n : 0, u = { type: this.pick(row, i), pace: row.pace || 1 };
      if (b === 0) this.batch = F.n ? Math.floor(i / F.n) : 0;
      const spread = (b - ((F.n || 1) - 1) / 2) * (F.gap || 0) * RAD;
      switch (row.form) {
        case 'arc': case 'gap': if (b === 0) this.c = row.form === 'gap' ? this.darkAngle() : r() * TAU; u.a = this.c + spread; break;
        case 'sides': if (b === 0) this.c = (this.batch % 2 ? 0 : Math.PI) + (r() - 0.5) * 1.6; u.a = this.c + spread; break;
        case 'spiral': if (i === 0) this.c = r() * TAU; u.a = this.c + i * F.step * RAD; u.phi = F.phi * RAD; break;
        case 'lines': if (b === 0 && this.batch % 2 === 0) this.c = r() * TAU; u.a = this.c + spread; break;    // two batches, same arc, one behind the other
        case 'arcs': {      // four arcs around the disc with one side left clear to collect light
          if (b === 0 && this.batch % 4 === 0) this.c = r() * TAU;
          const usable = TAU - F.clear * RAD; u.a = this.c + F.clear * RAD / 2 + (this.batch % 4 + 0.5) * usable / 4 + spread; break;
        }
      }
      if (row.form !== 'arcs' && r() < S.k.darkAim) u.a = this.towardsDark(u.a);
      return u;
    }
    pick(row, i) {
      if (row.shellEvery) { if (i % row.shellEvery === 3) return 'shell'; }
      let sum = 0, type = 'moth'; for (const t in row.mix) sum += row.mix[t];
      let x = this.S.rng() * sum;
      for (const t in row.mix) { x -= row.mix[t]; if (x < 0) { type = t; break; } }
      const max = C.foes[type].max;
      if (max && this.S.foes.filter((e) => e.type === type).length + this.warns.filter((w) => w.type === type).length >= max) return 'moth';
      return type;
    }
    laneDark(a) { return this.S.win.panes.some((p) => !p.on && this.S.spans(p, a)); }
    towardsDark(a) {
      if (this.laneDark(a)) return a;
      for (let d = 1; d <= 36; d++) for (const s of [1, -1]) if (this.laneDark(a + s * d * 5 * RAD)) return a + s * (d * 5 + 3) * RAD;
      return a;
    }
    darkAngle() { const d = this.S.win.panes.filter((p) => !p.on), p = d.length ? this.S.rng.pick(d) : this.S.win.panes[0]; return Math.atan2(p.cy, p.cx); }

    /* Last three panes: make sure something is going to walk into the one that has waited longest. */
    guidance() {
      const S = this.S, k = S.k, dark = S.win.panes.filter((p) => !p.on);
      if (!dark.length || dark.length > k.guideAt) { this.guide = null; this.guideNext = false; return; }
      const p = this.guide = dark.reduce((a, b) => (b.visited < a.visited ? b : a));
      if (this.warns.some((w) => w.goal === p) || S.foes.some((e) => e.goal === p || this.willCross(e, p))) return;
      const want = Math.atan2(p.cy, p.cx);
      let best = null, bd = Math.PI / 2;
      for (const e of S.foes) {
        if (e.type !== 'moth' && e.type !== 'invader' || e.goal || Math.hypot(e.x, e.y) < R * 0.6) continue;
        const d = Math.abs(AB.wrapAngle(Math.atan2(e.y, e.x) - want)); if (d < bd) { bd = d; best = e; }
      }
      if (best) { best.goal = p; S.emit('guide', { pane: p, id: best.id }); }
      else { this.guideNext = true; S.emit('guide', { pane: p, id: -1 }); }
    }
    willCross(e, p) {
      const g = { x: e.x, y: e.y, type: e.type, phi: e.phi, pace: e.pace, goal: e.goal, stay: e.stay, mode: 0 };
      for (let t = 0; t < this.S.k.guideLook; t += 0.1) { if (this.S.paneOf(g.x, g.y) === p) return true; this.S.walk(g, 0.1); if (Math.hypot(g.x, g.y) < S0) return false; }
      return false;
    }
  };
  const S0 = C.tune.coreR * R;
})();
