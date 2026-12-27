/* What outlives a night in V2: coins, unlocks, records, settings. Kept apart from the original game's save,
   which is copied once before V2 writes anything. A profile that can't be read is set aside, never overwritten. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D2, KEY = 'pilipanian.v2.profile', V1 = 'pilipanian.save.v2', SCHEMA = 1;
  const fresh = () => ({ schemaVersion: SCHEMA, coins: 0, counters: { kills: 0, elites: 0, dashes: 0, wave: 0, king: 0 }, talents: {}, lastWeapon: null, best: 0, taught: false, settled: [], reports: [], settings: { music: 0.7, sfx: 0.8, calm: false, numbers: true, vfx: 'auto' } });
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
  PN.profile2 = {
    data: fresh(), store: null, KEY,
    load(store) {
      try { this.store = store || globalThis.localStorage; } catch (e) { this.store = null; } this.data = fresh(); this.frozen = false; if (!this.store) return this.data; let raw = null;
      try { const old = this.store.getItem(V1); if (old && !this.store.getItem(V1 + '.before-v2')) this.store.setItem(V1 + '.before-v2', old); raw = this.store.getItem(KEY); if (raw) this.data = this.migrate(JSON.parse(raw)); } catch (e) {
        this.data = fresh(); if (raw) { try { this.store.setItem(KEY + '.unread', raw); } catch (e2) { this.frozen = true; } }   // no room to set it aside: play on, write nothing
      }
      return this.data;
    },
    migrate(o) {
      if (!o || typeof o !== 'object' || !(o.schemaVersion >= 1) || o.schemaVersion > SCHEMA) throw new Error('unknown profile'); const f = fresh();
      f.coins = Math.max(0, num(o.coins)); for (const k in f.counters) f.counters[k] = num(o.counters && o.counters[k]); f.best = num(o.best); f.taught = !!o.taught; f.talents = o.talents || {}; f.lastWeapon = D.WEAPONS[o.lastWeapon] ? o.lastWeapon : null; f.settled = Array.isArray(o.settled) ? o.settled.slice(-40) : []; f.reports = Array.isArray(o.reports) ? o.reports.slice(-40) : []; Object.assign(f.settings, o.settings); return f;
    },
    write() { if (!this.store || this.frozen) return; try { this.store.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* memory only */ } },
    met(id) { const n = D.WEAPONS[id].need; return !n || this.data.counters[n[0]] >= n[1]; },
    open(id) { return !!D.WEAPONS[id].ready && this.met(id); },
    /* Pays a night out once. The same night can never be paid twice, however often this is called. */
    settle(S) {
      const d = this.data; if (d.settled.includes(S.runId)) return false; d.settled.push(S.runId); d.settled = d.settled.slice(-40);
      const c = d.counters; d.coins += Math.floor(S.coins); c.kills += S.kills; c.elites += S.elites; c.dashes += S.dashes; c.wave = Math.max(c.wave, S.waves); d.best = Math.max(d.best, S.score);
      d.reports.push({ at: Date.now(), seed: S.seed, main: S.main.id, won: S.phase === 'won', wave: S.wave, t: Math.round(S.t), firstUp: +S.firstUp.toFixed(1), level: S.level, kpm: Math.round(S.kills / Math.max(1, S.t) * 60), slow: S.firstUp === 0 || S.firstUp > 30 }); d.reports = d.reports.slice(-40); this.write(); return true;
    }
  };
})();
