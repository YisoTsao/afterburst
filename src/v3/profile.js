/* What outlives a run in V3: coins, unlocks, talents, masks, settings. Kept apart from the classic game's save, which is
   never written here. A V2 profile is read once, copied first, and whatever V3 has no place for is kept under `legacy`.
   A profile that can't be read is set aside, never overwritten. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, KEY = 'pilipanian.v3.profile', V2 = 'pilipanian.v2.profile', V1 = 'pilipanian.save.v2', SCHEMA = 3, KEEP = 60;
  const fresh = () => ({ schemaVersion: SCHEMA, who: 'girl', coins: 0, counters: { kills: 0, elites: 0, dashes: 0, wave: 0, king: 0, rings: 0, runs: 0 }, unlocks: [], talents: {}, tree: 1, refund: 0, masks: { worn: 'red' }, cleared: {}, map: 'temple', lastWeapon: null, best: 0, bestCatch: 0, endless: 0, taught: false, settledRunIds: [], legacy: {}, movedV2: false,
    settings: { music: 0.7, sfx: 0.8, calm: false, numbers: true, vfx: 'auto', auto: false, onehand: false } });
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
  PN.profile3 = {
    data: fresh(), store: null, KEY,
    load(store) {
      try { this.store = store || globalThis.localStorage; } catch (e) { this.store = null; } this.data = fresh(); this.frozen = false; if (!this.store) return this.data; let raw = null;
      try {
        const old = this.store.getItem(V1); if (old && !this.store.getItem(V1 + '.before-v3')) this.store.setItem(V1 + '.before-v3', old); raw = this.store.getItem(KEY); if (raw) this.data = this.migrate(JSON.parse(raw));
      } catch (e) {
        this.data = fresh(); if (raw) { try { this.store.setItem(KEY + '.unread', raw); } catch (e2) { this.frozen = true; } }   // no room to set it aside: play on, write nothing
      }
      if (!this.data.movedV2 && !this.frozen) this.fromV2(); return this.data;
    },
    migrate(o) {
      if (!o || typeof o !== 'object' || o.schemaVersion !== SCHEMA) throw new Error('unknown profile'); const f = fresh(), whole = (v) => Math.max(0, num(v));
      f.coins = whole(o.coins); for (const k in f.counters) f.counters[k] = whole(o.counters && o.counters[k]); for (const k of ['best', 'bestCatch', 'endless']) f[k] = whole(o[k]); f.taught = !!o.taught; f.movedV2 = !!o.movedV2; f.unlocks = Array.isArray(o.unlocks) ? o.unlocks.filter((k) => D.WEAPONS[k]) : []; if (o.tree === 1) { f.talents = PN.tree3.sound(o.talents); f.refund = whole(o.refund); } else this.payBack(o.talents, f);
      for (const k in D.MAPS) if (o.cleared && o.cleared[k]) f.cleared[k] = whole(o.cleared[k]) || 1; f.map = D.MAPS[o.map] ? o.map : 'temple'; f.masks.worn = o.masks && D.MASKS[o.masks.worn] ? o.masks.worn : 'red'; f.who = D.HEROES[o.who] ? o.who : 'girl'; f.lastWeapon = D.WEAPONS[o.lastWeapon] && !D.WEAPONS[o.lastWeapon].sub && !D.WEAPONS[o.lastWeapon].hero ? o.lastWeapon : null; f.settledRunIds = Array.isArray(o.settledRunIds) ? o.settledRunIds.slice(-KEEP) : []; if (o.legacy && typeof o.legacy === 'object') f.legacy = o.legacy;
      for (const k in f.settings) if (o.settings && typeof o.settings[k] === typeof f.settings[k]) f.settings[k] = o.settings[k]; return f;
    },
    /* The talents from before the tree are gone; what they cost comes back as coins, and `refund` is kept until it has been said once */
    payBack(from, f) { const T = PN.tree3; for (const k in from || {}) { const v = Math.floor(num(from[k])); if (v <= 0) continue; if (T.OLD.includes(k)) { const n = T.OLD_COST.slice(0, v).reduce((a, b) => a + b, 0); f.coins += n; f.refund += n; } else (f.legacy.talents = f.legacy.talents || {})[k] = v; } },
    /* Once only: the mark and the coins are written together, so trying again can't pay twice. The V2 profile itself stays as it was. */
    fromV2() {
      const d = this.data; let raw = null, o = null; try { raw = this.store.getItem(V2); if (raw) { if (!this.store.getItem(V2 + '.before-v3')) this.store.setItem(V2 + '.before-v3', raw); o = JSON.parse(raw); } } catch (e) { return; }
      d.movedV2 = true; if (o && typeof o === 'object') { d.coins += Math.max(0, num(o.coins)); for (const k in o.counters || {}) if (k in d.counters) d.counters[k] = Math.max(d.counters[k], num(o.counters[k])); else (d.legacy.counters = d.legacy.counters || {})[k] = o.counters[k]; this.payBack(o.talents, d); d.legacy.v2 = { best: num(o.best), lastWeapon: o.lastWeapon || null, settled: Array.isArray(o.settled) ? o.settled.slice(-40) : [] }; if (o.settings) for (const k of ['music', 'sfx', 'calm', 'numbers', 'vfx']) if (typeof o.settings[k] === typeof d.settings[k]) d.settings[k] = o.settings[k]; }
      this.write();
    },
    write() { if (!this.store || this.frozen) return; try { this.store.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* memory only */ } },
    open(id) { const n = D.WEAPONS[id].need; return !n || this.data.unlocks.includes(id) || this.data.counters[n[0]] >= n[1]; },
    /* A street or a mask opens when the one before it has been cleared */
    mapOpen(id) { const n = D.MAPS[id].need; return !n || !!this.data.cleared[n]; },
    maskOpen(id) { const n = D.MASKS[id].need; return !n || !!this.data.cleared[n]; },
    get endlessOpen() { return Object.keys(this.data.cleared).length > 0; },
    /* ---- talents ---- the rules are PN.tree3's; here they meet the purse */
    level(id) { return this.data.talents[id] || 0; },
    barred(id) { return PN.tree3.barred(this.data.talents, id, this.data.coins); },
    /* How many could be bought right now, by the character about to play */
    ripe(who) { const L = PN.tree3.limbs(who); return Object.keys(D.TALENTS).filter((k) => (!D.TALENTS[k].limb || L.includes(D.TALENTS[k].limb)) && !this.barred(k)).length; },
    /* Every tap is checked on its own, so a burst of taps can never spend what is not there */
    buy(id) { if (!D.TALENTS[id] || this.barred(id)) return false; this.data.coins -= D.TALENTS[id].cost[this.level(id)]; this.data.talents[id] = this.level(id) + 1; this.write(); return true; },
    /* The two big ones of a limb cost the same: changing one for the other is free */
    trade(id) { const T = D.TALENTS[id]; if (!T || this.barred(id) !== 'other') return false; delete this.data.talents[T.not]; this.data.talents[id] = 1; this.write(); return true; },
    /* Everything taken down, every coin back */
    regrow() { const n = PN.tree3.spent(this.data.talents); if (!n) return 0; this.data.coins += n; this.data.talents = {}; this.write(); return n; },

    /* Pays a night out once. The same night can never be paid twice, however often this is called.
       receipt: what it came to, for the result page. */
    settle(S) {
      const d = this.data; if (d.settledRunIds.includes(S.runId)) return false; d.settledRunIds.push(S.runId); d.settledRunIds = d.settledRunIds.slice(-KEEP); const names = () => ({ w: Object.keys(D.WEAPONS).filter((k) => this.open(k)), m: Object.keys(D.MAPS).filter((k) => this.mapOpen(k)), k: Object.keys(D.MASKS).filter((k) => this.maskOpen(k)), e: this.endlessOpen }), was = names(), c = d.counters;
      const won = S.phase === 'won', first = S.kings > (S.king ? 1 : 0) && !c.king, r = this.receipt = { coins: Math.floor(S.coins), clear: won ? D.REWARD.clear : 0, king: first ? D.REWARD.king : 0 }; r.sum = r.coins + r.clear + r.king; r.had = d.coins;
      d.coins += r.sum; c.runs++; c.kills += S.kills; c.elites += S.elites; c.dashes += S.dashes; c.rings += S.rings; c.king += S.kings - (S.king ? 1 : 0); c.wave = Math.max(c.wave, S.waves); if (won) d.cleared[S.map] = (d.cleared[S.map] || 0) + 1; r.record = S.score > d.best && d.best > 0; d.best = Math.max(d.best, S.score); d.bestCatch = Math.max(d.bestCatch, S.bestCatch); if (S.mode === 'endless') d.endless = Math.max(d.endless, S.wave);
      d.unlocks = Object.keys(D.WEAPONS).filter((k) => D.WEAPONS[k].need && this.open(k)); const now = names(); r.opened = now.w.filter((k) => !was.w.includes(k)); r.maps = now.m.filter((k) => !was.m.includes(k)); r.masks = now.k.filter((k) => !was.k.includes(k)); r.endless = now.e && !was.e; this.write(); return true;
    }
  };
})();
