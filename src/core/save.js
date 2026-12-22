/* Progress and settings in localStorage. Falls back to memory when storage is blocked. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  const KEY = 'afterburst.save.v2', OLD = 'afterburst.save.v1';
  const fresh = () => ({
    v: 1,
    levels: {},            // id -> { stars: [bool, bool, bool], best }
    endlessBest: 0, endlessFloor: 0,
    dust: 0,
    forge: {},             // permanent upgrade id -> rank
    seen: {},              // codex: foe type -> true
    settings: { music: 0.7, sfx: 0.8, reduceFlash: false, lang: null }
  });

  AB.save = {
    data: fresh(),
    load() {
      try {
        let raw = JSON.parse(globalThis.localStorage.getItem(KEY));
        if (!raw && (raw = JSON.parse(globalThis.localStorage.getItem(OLD)))) {
          // The chain rules score very differently: keep the progress, drop the old high scores
          for (const id in raw.levels) raw.levels[id].best = 0;
          raw.endlessBest = 0;
        }
        if (raw && raw.v === 1) {
          const base = fresh();
          this.data = Object.assign(base, raw, { settings: Object.assign(base.settings, raw.settings) });
        }
      } catch (e) { /* first run, private mode or damaged data: start fresh */ }
      return this.data;
    },
    write() {
      try { globalThis.localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* memory only */ }
    },
    reset() {
      const keep = this.data.settings;
      this.data = fresh();
      this.data.settings = keep;
      this.write();
    },
    stars(id) { const l = this.data.levels[id]; return l ? l.stars.filter(Boolean).length : 0; },
    cleared(id) { return !!this.data.levels[id]; },
    totalStars() { return Object.keys(this.data.levels).reduce((n, id) => n + this.stars(id), 0); },
    unlocked(index) { return index === 0 || this.cleared(AB.LEVELS[index - 1].id); },
    endlessUnlocked() { return this.cleared('1-4'); }
  };
})();
