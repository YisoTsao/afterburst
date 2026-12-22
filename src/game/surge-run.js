/* A V2.1 run: three levels, a module between them, and what is written to the save. */
(function () {
  'use strict';
  const AB = globalThis.AB, C = AB.SURGE, mix = (seed, n) => (Math.imul(seed ^ 0x9E3779B9, 2654435761) + Math.imul(n + 1, 40503)) >>> 0;
  const settings = () => ({ disc: 'fit', opening: 24, oneHit: false, loop: false, lowFx: false });
  const board = () => ({ run: 0, cleared: 0, runs: 0, practice: {} });

  /* All V2.1 data sits under save.data.surge; the original game's save is never touched. */
  AB.surgeSave = {
    get data() { const d = AB.save.data; if (!d.surge) d.surge = {}; const s = d.surge; if (!s.boards) s.boards = {}; s.set = Object.assign(settings(), s.set); if (s.run === undefined) s.run = null; return s; },
    get board() { const b = this.data.boards; return b[C.rule] || (b[C.rule] = board()); },     // one leaderboard per rule version
    get set() { return this.data.set; }
  };

  AB.SurgeRun = class {
    constructor(seed, from) { Object.assign(this, { seed: seed >>> 0, i: 0, modules: [], results: [], practice: false }, from); }
    static practice(levelIndex, seed, modules) { return new AB.SurgeRun(seed, { i: levelIndex, modules: (modules || []).slice(), practice: true }); }
    static saved() { const r = AB.surgeSave.data.run; return r && r.rule === C.rule ? new AB.SurgeRun(r.seed, { i: r.i, modules: r.modules.slice(), results: r.results.slice(), won: !!r.won }) : null; }
    get level() { return C.levels[this.i]; }
    get score() { return this.results.reduce((n, r) => n + r.score, 0); }
    get last() { return this.i >= C.levels.length - 1; }
    /* A run starts each level from its own seed; practice uses exactly the seed it was given. */
    levelSeed() { return this.practice ? this.seed : mix(this.seed, this.i); }
    start(scale) {
      const o = AB.surgeSave.set; if (!this.practice) this.store();
      return new AB.SurgeSim(this.level.id, { seed: this.levelSeed(), modules: this.modules, scale, opening: o.opening, oneHit: o.oneHit, loop: o.loop });
    }
    draft() {
      const pool = C.modules.filter((m) => !this.modules.includes(m.id) && !(m.not && this.modules.includes(m.not))), r = AB.makeRng(mix(this.seed, 100 + this.i));
      for (let i = pool.length - 1; i > 0; i--) { const j = r.int(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      return pool.slice(0, 3);
    }
    /* Returns what the result screen shows. The run ends on a loss or after the last level. */
    finish(S) {
      const won = S.state === 'won', b = AB.surgeSave.board, id = this.level.id, st = S.stats, out = { won, practice: this.practice, best: false };
      if (this.practice) { if (won && S.score > (b.practice[id] || 0)) { out.best = !!b.practice[id]; b.practice[id] = S.score; } }
      else {
        this.results.push({ id, won, score: S.score, combo: st.bestCombo, sweep: st.bestSweep, closure: +st.closure.toFixed(1), time: +S.endedAt.toFixed(1) });
        if (won) b.cleared = Math.max(b.cleared, this.i + 1);
        out.over = !won || this.last; out.total = this.score;
        if (out.over) { b.runs++; if (this.score > b.run) { out.best = b.run > 0; b.run = this.score; } AB.surgeSave.data.run = null; }
        else { this.won = true; this.store(); }        // leaving before the draft must not lose the level
      }
      AB.save.write(); return out;
    }
    take(id) { this.modules.push(id); }
    next() { this.i++; this.won = false; this.store(); }
    store() { AB.surgeSave.data.run = { rule: C.rule, seed: this.seed, i: this.i, modules: this.modules, results: this.results, won: !!this.won }; AB.save.write(); }
  };
})();
