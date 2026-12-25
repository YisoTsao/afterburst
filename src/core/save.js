/* Progress and settings in localStorage. Falls back to memory when storage is blocked. */
(function () {
  'use strict';
  const PN = globalThis.PN, KEY = 'pilipanian.save.v2', OLD = 'pilipanian.save.v1';
  const fresh = () => ({
    v: 2,
    stages: {},          // id -> { seals: [bool, bool, bool], best }
    endlessBest: 0, endlessTime: 0,
    taught: false, met: {},
    money: 0, tracks: {}, pets: { lion: 1 }, pet: 'lion', outfits: { red: true }, outfit: 'red',   // see data/growth.js
    settings: { music: 0.7, sfx: 0.8, reduceFlash: false, lang: null }
  });
  PN.save = {
    data: fresh(),
    load() {
      try {
        const raw = JSON.parse(globalThis.localStorage.getItem(KEY));
        if (raw && raw.v === 2) { const b = fresh(); this.data = Object.assign(b, raw, { settings: Object.assign(b.settings, raw.settings) });
          // Stages cleared before there was lucky money still count
          if (raw.money === undefined) { this.data.money = 200 * Object.keys(raw.stages || {}).length; if (raw.stages && raw.stages.s2) this.data.open = { s3: true }; }
          this.adopt();
        } else {
          // The first version had other rules, so only its settings carry over
          const old = JSON.parse(globalThis.localStorage.getItem(OLD)); if (old && old.settings) Object.assign(this.data.settings, old.settings);
        }
      } catch (e) { /* first run, private mode or damaged data */ }
      return this.data;
    },
    write() { try { globalThis.localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* memory only */ } },
    reset() { const keep = this.data.settings; this.data = fresh(); this.data.settings = keep; this.write(); },
    /* Beasts come home with the first clear of their stage. Returns the new ones. */
    adopt() { const d = this.data, got = []; for (const id in PN.PETS) if (!d.pets[id] && (!PN.PETS[id].need || this.cleared(PN.PETS[id].need))) { d.pets[id] = 1; got.push(id); } return got; },
    cleared(id) { return !!this.data.stages[id]; },
    unlocked(id) {
      const i = PN.STAGES.findIndex((s) => s.id === id);
      return i === 0 || this.cleared(id) || !!(this.data.open && this.data.open[id]) || (id === 'sky' ? this.cleared('s1') : this.cleared(PN.STAGES[i - 1].id));
    }
  };
})();
