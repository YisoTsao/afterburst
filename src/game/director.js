/* Reads a level's phrases and brings foes in as readable formations, each announced at the rim. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  const COL = { r: 0, g: 1, b: 2 };
  const WARN = 1.5, PACE = [1.25, 1.75, 2.1];

  AB.Director = class {
    constructor(S) {
      this.S = S; this.i = 0; this.lap = 0; this.wave = 0; this.t = 0;
      this.queue = []; this.rest = S.level.tutorial ? 0.5 : 1.6; this.lastA = S.rng() * TAU; this.boss = null;
      this.warns = [];
    }
    pause(t) { this.queue = []; this.warns = []; this.rest = t; }
    put(type, x, y, color, elite) {
      const S = this.S, f = AB.FOES[type], r = S.rng;
      const grow = 1 + (S.level.ch - 1) * 0.24 + this.lap * 0.1 + (S.floor - 1) * 0.4;
      const hp = Math.round(f.hp * (f.boss || f.hp === 1 ? 1 : grow) * (elite ? 4 : 1));
      const e = { type, x, y, vx: 0, vy: 0, hp, maxHp: hp, r: f.r * (elite ? 1.4 : 1), speed: f.speed * (elite ? 0.8 : 1) * (f.boss ? 1.15 : PACE[S.level.ch - 1] * (1 + (S.floor - 1) * 0.22)) * Math.min(2.1, 0.84 + 0.16 * grow),
        color, elite: !!elite, a: Math.atan2(-y, -x), flash: 0, sayCd: 0, ringCd: 0, seed: r() * 10, age: 0, dead: false, eat: 0, pane: null, surge: 0,
        enter: Math.hypot(x, y) > AB.RIM ? 1 : 0, rot: 0, t1: 4, t2: 6 };
      if (type === 'prism') e.plates = [0, TAU / 3, TAU * 2 / 3];
      if (type === 'eclipse') { e.clasps = [{ a: 0, hp: 150, max: 150, flash: 0 }, { a: Math.PI, hp: 150, max: 150, flash: 0 }]; e.t2 = 12; }
      S.foes.push(e);
      S.emit('spawn', { type });
      return e;
    }
    spawn(type, a, r, color, elite) { return this.put(type, Math.cos(a) * r, Math.sin(a) * r, color, elite); }

    begin(phrase) {
      const S = this.S, r = S.rng;
      this.wave++; this.t = 0;
      S.emit('wave', { n: this.wave });
      let base = this.lastA + r.range(1.4, 4.9);
      this.lastA = base;
      phrase.forEach(([type, n, form, col, delay, elite], gi) => {
        const a = base + (gi ? r.range(1.6, 4.6) : 0);
        const more = AB.FOES[type].hp >= 9 || elite ? Math.floor((this.lap + S.floor - 1) / 2) : Math.round(n * (0.7 + this.lap * 0.2 + (S.level.ch - 1) * 0.16 + (S.floor - 1) * 0.4));
        this.queue.push({ t: (delay || 0) + WARN, warned: false, type, n: n + more, form, a, color: col === '*' ? -1 : COL[col], elite });
      });
    }
    release(g) {
      const S = this.S, n = g.n, R = AB.SPAWN_R;
      for (let i = 0; i < n; i++) {
        const c = g.color < 0 ? i % 3 : g.type === 'husk' && S.rng() < 0.3 ? S.rng.int(3) : g.color, k = i - (n - 1) / 2;
        let a = g.a, r = R;
        if (g.form === 'arc') { const per = 5, row = Math.floor(i / per), cnt = Math.min(per, n - row * per); a += (i % per - (cnt - 1) / 2) * 0.23 + (row % 2) * 0.1; r += row * 70; }
        else if (g.form === 'ring') a += i / n * TAU;
        else if (g.form === 'pincer') a += (i % 2 ? Math.PI : 0) + (Math.floor(i / 2) - (n - 1) / 4) * 0.15;
        else if (g.form === 'column') { a += Math.sin(i * 1.3) * 0.05; r += i * 40; }
        else if (g.form === 'line') { const x = Math.cos(a) * r - Math.sin(a) * k * 36, y = Math.sin(a) * r + Math.cos(a) * k * 36; this.put(g.type, x, y, c, g.elite); continue; }
        else { a += S.rng.range(-0.2, 0.2); r += S.rng.range(0, 90); }
        this.spawn(g.type, a, r, c, g.elite);
      }
    }
    step(w, dt) {
      const S = this.S, L = S.level;
      if (S.tut && S.tut.step < 4) return;
      this.t += dt;
      for (const g of this.queue) {
        g.t -= w;
        if (!g.warned && g.t <= WARN) {
          g.warned = true;
          const span = g.form === 'ring' ? Math.PI : g.form === 'pincer' ? 0.2 + g.n * 0.035 : g.form === 'column' ? 0.1 : g.form === 'line' ? 0.24 : 0.12 + g.n * 0.07;
          this.warns.push({ a: g.a, span, t: WARN + 0.6, color: g.color < 0 ? 3 : g.color });
          if (g.form === 'pincer') this.warns.push({ a: g.a + Math.PI, span, t: WARN + 0.6, color: g.color < 0 ? 3 : g.color });
          S.emit('warn', { a: g.a });
        }
        if (g.t <= 0) this.release(g);
      }
      this.queue = this.queue.filter((g) => g.t > 0);
      for (const q of this.warns) q.t -= w;
      this.warns = this.warns.filter((q) => q.t > 0);

      const small = S.foes.reduce((n, e) => n + (e.dead || AB.FOES[e.type].boss ? 0 : 1), 0);
      if (!this.queue.length && (small <= 5 + S.level.ch * 3 || this.t > 11 - S.level.ch * 1.5) && small < 70) {
        this.rest -= dt;
        if (this.rest > 0) return;
        this.rest = this.boss ? 5 : 1.1;
        if (L.boss && !this.boss && this.wave >= L.bossAt) {
          this.boss = this.spawn(L.boss, S.rng() * TAU, AB.SPAWN_R, 3);
          this.boss.color = L.boss === 'queen' ? 1 : L.boss === 'prism' ? 2 : 0;
          S.emit('boss', { type: L.boss });
          this.rest = 6;
          return;
        }
        this.begin(L.endless && this.wave > 2 ? S.rng.pick(L.phrases) : L.phrases[this.i]);
        if (++this.i >= L.phrases.length) { this.i = L.loop; this.lap++; }
      }
    }
    bossProgress() {
      const b = this.boss;
      const clasp = b.clasps ? b.clasps.reduce((n, c) => n + Math.max(0, c.hp), 0) : 0, claspMax = b.clasps ? b.clasps.reduce((n, c) => n + c.max, 0) : 0;
      return 1 - (Math.max(0, b.hp) + clasp) / (b.maxHp + claspMax);
    }
  };
})();
