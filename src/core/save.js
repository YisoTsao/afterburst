/* Progress and settings in localStorage. Falls back to memory when storage is blocked. */
(function () {
  'use strict';
  const PN = globalThis.PN, KEY = 'pilipanian.save.v1';
  const fresh = () => ({
    v: 1,
    stages: {},          // id -> { seals: [bool, bool, bool], best }
    endlessBest: 0, endlessTime: 0,
    taught: false,
    settings: { music: 0.7, sfx: 0.8, reduceFlash: false, lang: null }
  });
  PN.save = {
    data: fresh(),
    load() {
      try {
        const raw = JSON.parse(globalThis.localStorage.getItem(KEY));
        if (raw && raw.v === 1) { const b = fresh(); this.data = Object.assign(b, raw, { settings: Object.assign(b.settings, raw.settings) }); }
      } catch (e) { /* first run, private mode or damaged data */ }
      return this.data;
    },
    write() { try { globalThis.localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* memory only */ } },
    reset() { const keep = this.data.settings; this.data = fresh(); this.data.settings = keep; this.write(); },
    cleared(id) { return !!this.data.stages[id]; },
    unlocked(id) {
      const i = PN.STAGES.findIndex((s) => s.id === id);
      return i === 0 || (id === 'sky' ? this.cleared('s1') : this.cleared(PN.STAGES[i - 1].id));
    }
  };
})();
