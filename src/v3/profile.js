/* What outlives a run in V3: coins, unlocks, talents, masks, settings. Kept apart from the classic game's save, which is
   never written here. A V2 profile is read once, copied first, and whatever V3 has no place for is kept under `legacy`.
   A profile that can't be read is set aside, never overwritten. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, KEY = 'pilipanian.v3.profile', V2 = 'pilipanian.v2.profile', V1 = 'pilipanian.save.v2', SCHEMA = 3, KEEP = 60;
  const fresh = () => ({ schemaVersion: SCHEMA, who: 'girl', coins: 0, counters: { kills: 0, elites: 0, dashes: 0, wave: 0, king: 0, rings: 0, runs: 0 }, unlocks: [], talents: {}, tree: 1, refund: 0, masks: { worn: 'red' }, cleared: {}, map: 'temple', lastWeapon: null, best: 0, bestCatch: 0, endless: 0, taught: false,
    /* Added later; a save without them reads as if nothing had happened yet. fast: the quickest win on each street, in seconds. far: the furthest wave there.
       tiers: how many volumes of a street have been cleared. arms: nights and beasts for each weapon. dates: the days played, the last of them. */
    topStreak: 0, fast: {}, far: {}, tiers: {}, seen: {}, fused: {}, arms: {}, days: 0, dates: [], gifts: [], fateDays: [], titles: [], title: '', settledRunIds: [], legacy: {}, movedV2: false,
    settings: { music: 0.7, sfx: 0.8, calm: false, numbers: true, vfx: 'auto', auto: false, onehand: false, leftHand: false, shake: true } });
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
  PN.profile3 = {
    data: fresh(), store: null, KEY,
    /* What the player has to be told: '' when all is well, 'blocked' when nothing can be kept, 'unread' when an old save was set aside */
    trouble: '', met: false,
    load(store) {
      try { this.store = store || globalThis.localStorage; } catch (e) { this.store = null; } this.data = fresh(); this.frozen = false; this.trouble = ''; this.met = false; if (!this.store) { this.trouble = 'blocked'; return this.data; } let raw = null, read = false;
      try {
        const old = this.store.getItem(V1); if (old && !this.store.getItem(V1 + '.before-v3')) { try { this.store.setItem(V1 + '.before-v3', old); } catch (e) { this.trouble = 'blocked'; } } raw = this.store.getItem(KEY); read = true; if (raw) this.data = this.migrate(JSON.parse(raw));
      } catch (e) {
        this.data = fresh(); if (!read) { this.store = null; this.trouble = 'blocked'; return this.data; } if (raw) { this.trouble = 'unread'; try { this.store.setItem(KEY + '.unread', raw); } catch (e2) { this.frozen = true; this.trouble = 'blocked'; } }   // no room to set it aside: play on, write nothing
      }
      this.met = true; if (!this.data.movedV2 && !this.frozen) this.fromV2(); return this.data;
    },
    migrate(o) {
      if (!o || typeof o !== 'object' || o.schemaVersion !== SCHEMA) throw new Error('unknown profile'); const f = fresh(), whole = (v) => Math.max(0, num(v));
      f.coins = whole(o.coins); for (const k in f.counters) f.counters[k] = whole(o.counters && o.counters[k]); for (const k of ['best', 'bestCatch', 'endless', 'topStreak', 'days']) f[k] = whole(o[k]); f.taught = !!o.taught; f.movedV2 = !!o.movedV2; f.unlocks = Array.isArray(o.unlocks) ? o.unlocks.filter((k) => D.WEAPONS[k]) : []; if (o.tree === 1) { f.talents = PN.tree3.sound(o.talents); f.refund = whole(o.refund); } else this.payBack(o.talents, f);
      const words = (v, ok) => (Array.isArray(v) ? v.filter((q) => typeof q === 'string' && (!ok || ok(q))) : []), marks = (v) => { const q = {}; for (const k in v || {}) if (v[k]) q[k] = 1; return q; }; for (const k of ['fast', 'far', 'tiers']) for (const m in D.MAPS) if (o[k] && whole(o[k][m])) f[k][m] = whole(o[k][m]); f.seen = marks(o.seen); f.fused = marks(o.fused); f.dates = words(o.dates).slice(-KEEP); f.fateDays = words(o.fateDays).slice(-KEEP); f.gifts = Array.isArray(o.gifts) ? o.gifts.filter((n) => typeof n === 'number') : []; f.titles = words(o.titles, (k) => D.TITLES.includes(k)); f.title = f.titles.includes(o.title) ? o.title : '';
      for (const k in D.WEAPONS) if (o.arms && o.arms[k]) f.arms[k] = { runs: whole(o.arms[k].runs), kills: whole(o.arms[k].kills) };
      for (const k in D.MAPS) if (o.cleared && o.cleared[k]) f.cleared[k] = whole(o.cleared[k]) || 1; f.map = D.MAPS[o.map] ? o.map : 'temple'; f.masks.worn = o.masks && D.MASKS[o.masks.worn] ? o.masks.worn : 'red'; f.who = D.HEROES[o.who] ? o.who : 'girl'; f.lastWeapon = D.WEAPONS[o.lastWeapon] && !D.WEAPONS[o.lastWeapon].sub && !D.WEAPONS[o.lastWeapon].hero ? o.lastWeapon : null; f.settledRunIds = Array.isArray(o.settledRunIds) ? o.settledRunIds.slice(-KEEP) : []; if (o.legacy && typeof o.legacy === 'object') f.legacy = o.legacy;
      for (const k in f.settings) if (o.settings && typeof o.settings[k] === typeof f.settings[k]) f.settings[k] = o.settings[k]; if (!o.seen) this.infer(f); return f;
    },
    /* A save from before the book of beasts: what its counters prove it has met */
    infer(f) {
      const c = f.counters, S = f.seen, met = (k, yes) => { if (yes) S[k] = 1; }; met('nian', c.kills); met('elite', c.elites); met('lion', c.wave >= 3); met('quick', c.wave >= 3); met('drum', c.wave >= 5); met('wind', c.wave >= 6); met('king', c.king); if (c.runs) { met(f.map, 1); met(f.lastWeapon || 'fire', 1); } for (const k in f.cleared) { met(k, 1); f.tiers[k] = Math.max(1, f.tiers[k] || 0); f.far[k] = 7; }
    },
    /* The talents from before the tree are gone; what they cost comes back as coins, and `refund` is kept until it has been said once */
    payBack(from, f) { const T = PN.tree3; for (const k in from || {}) { const v = Math.floor(num(from[k])); if (v <= 0) continue; if (T.OLD.includes(k)) { const n = T.OLD_COST.slice(0, v).reduce((a, b) => a + b, 0); f.coins += n; f.refund += n; } else (f.legacy.talents = f.legacy.talents || {})[k] = v; } },
    /* Once only: the mark and the coins are written together, so trying again can't pay twice. The V2 profile itself stays as it was. */
    fromV2() {
      const d = this.data; let raw = null, o = null; try { raw = this.store.getItem(V2); if (raw) { if (!this.store.getItem(V2 + '.before-v3')) this.store.setItem(V2 + '.before-v3', raw); o = JSON.parse(raw); } } catch (e) { return; }
      d.movedV2 = true; if (o && typeof o === 'object') { d.coins += Math.max(0, num(o.coins)); for (const k in o.counters || {}) if (k in d.counters) d.counters[k] = Math.max(d.counters[k], num(o.counters[k])); else (d.legacy.counters = d.legacy.counters || {})[k] = o.counters[k]; this.payBack(o.talents, d); d.legacy.v2 = { best: num(o.best), lastWeapon: o.lastWeapon || null, settled: Array.isArray(o.settled) ? o.settled.slice(-40) : [] }; if (o.settings) for (const k of ['music', 'sfx', 'calm', 'numbers', 'vfx']) if (typeof o.settings[k] === typeof d.settings[k]) d.settings[k] = o.settings[k]; }
      this.write();
    },
    write() { if (!this.store || this.frozen) { this.trouble = 'blocked'; return false; } try { this.store.setItem(KEY, JSON.stringify(this.data)); if (this.trouble === 'blocked') this.trouble = ''; return true; } catch (e) { this.trouble = 'blocked'; return false; } },
    /* The player asks to try the save again. If there was one all along that could not be reached, it is kept, and what was earned since is added to it. */
    retry(store) {
      if (this.met && !this.frozen) return this.write(); const mine = this.data; this.load(store); if (this.trouble === 'blocked') { this.data = mine; return false; } const d = this.data; if (!d.counters.runs && !d.coins) { this.data = mine; return this.write(); }
      d.coins += mine.coins + PN.tree3.spent(mine.talents); for (const k of ['best', 'bestCatch', 'endless', 'topStreak', 'days']) d[k] = Math.max(d[k], mine[k]); for (const k of ['far', 'tiers']) for (const m in mine[k]) d[k][m] = Math.max(d[k][m] || 0, mine[k][m]); for (const k in d.counters) d.counters[k] = k === 'wave' ? Math.max(d.counters[k], mine.counters[k]) : d.counters[k] + mine.counters[k]; for (const k in mine.cleared) d.cleared[k] = (d.cleared[k] || 0) + mine.cleared[k]; for (const k in mine.seen) d.seen[k] = 1; d.settledRunIds = d.settledRunIds.concat(mine.settledRunIds).slice(-KEEP); d.taught = d.taught || mine.taught; return this.write();
    },
    open(id) { const n = D.WEAPONS[id].need; return !n || this.data.unlocks.includes(id) || this.data.counters[n[0]] >= n[1]; },
    /* A street or a mask opens when the one before it has been cleared */
    mapOpen(id) { const n = D.MAPS[id].need; return !n || !!this.data.cleared[n]; },
    maskOpen(id) { const n = D.MASKS[id].need; return !n || !!this.data.cleared[n]; },
    /* The first street is gentler until it has been cleared once */
    novice(map, mode) { return map === D.NOVICE.map && mode !== 'endless' && !this.data.cleared[map]; },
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

    /* ---- days ---- only ever counted up. Being away costs nothing, and nothing is ever taken back. */
    visit(date) {
      const d = this.data; if (d.dates.includes(date)) return null; d.dates.push(date); d.dates = d.dates.slice(-KEEP); d.days++; const G = D.DAYS.find((g) => g.day === d.days && !d.gifts.includes(g.day)); if (G) { d.gifts.push(G.day); d.coins += G.coins || 0; if (G.title) this.honour(G.title); } this.write(); return G || null;
    },
    honour(id) { const d = this.data; if (d.titles.includes(id)) return false; d.titles.push(id); d.title = id; return true; },
    /* ---- volumes ---- how loud a street may be, and the loudest one cleared there */
    tierOpen(map, n) { return n <= Math.min(D.TIERS.length - 1, this.data.tiers[map] || 0); },
    tierBest(map) { return Math.max(0, (this.data.tiers[map] || 0) - 1); },
    /* ---- mastery ---- 0 to 3, by nights or by beasts, whichever comes first. It changes how she looks and nothing else. */
    master(id) { const a = this.data.arms[id]; if (!a) return 0; let n = 0; for (const [runs, kills] of D.MASTERY) if (a.runs >= runs || a.kills >= kills) n++; return n; },
    /* ---- the book ---- */
    book() {
      const d = this.data, S = d.seen, list = []; for (const k of ['nian', 'quick', 'elite', 'lion', 'drum', 'wind', 'king','jump','blow','clump']) list.push({ part: 'beasts', id: k, on: !!S[k] });
      for (const k in D.WEAPONS) { list.push({ part: 'arms', id: k, on: !!S[k] }); if (!D.WEAPONS[k].sub) list.push({ part: 'fused', id: k, on: !!d.fused[k] }); } for (const k in D.MASKS) list.push({ part: 'masks', id: k, on: this.maskOpen(k) && (!!D.MASKS[k].need || !!d.counters.runs) }); for (const k in D.MAPS) list.push({ part: 'maps', id: k, on: !!S[k] }); return list;
    },
    bookShare() { const b = this.book(); return Math.floor(b.filter((e) => e.on).length / b.length * 100); },
    /* What is nearly done, nearest first: how far it is, how far it was before the last night, and where to go for it */
    goals(who, was) {
      const d = this.data, c = d.counters, old = was || { counters: c, far: d.far }, out = [], add = (kind, id, a, b, a0) => out.push({ kind, id, a: Math.min(a, b), b, was: Math.min(a0 === undefined ? a : a0, b), k: Math.min(1, a / b) });
      for (const k in D.WEAPONS) { const n = D.WEAPONS[k].need; if (n && !this.open(k)) add('arm', k, c[n[0]], n[1], old.counters[n[0]]); }
      for (const k in D.MAPS) if (!this.mapOpen(k)) { const from = D.MAPS[k].need; if (this.mapOpen(from)) add('map', k, d.far[from] || 0, 7.5, old.far[from] || 0); }
      const X = PN.tree3, L = X.limbs(who), cost = (k) => D.TALENTS[k].cost[this.level(k)]; let best = null; for (const k in D.TALENTS) { const T = D.TALENTS[k]; if (T.limb && !L.includes(T.limb)) continue; const w = this.barred(k); if (w && w !== 'poor') continue; if (!best || cost(k) < cost(best)) best = k; } if (best) add('talent', best, d.coins, cost(best), was ? was.coins : undefined);
      for (const k in D.MAPS) if (d.cleared[k] && (d.tiers[k] || 0) < D.TIERS.length) { add('tier', k, d.tiers[k] || 1, D.TIERS.length); break; }
      out.sort((a, b) => b.k - a.k); const firm = out.filter((g) => g.kind === 'arm' || g.kind === 'map'), rest = out.filter((g) => !firm.includes(g)), top = [firm[0], rest[0], firm[1], rest[1]].filter(Boolean).slice(0, 2); if (!firm.length) { const n = this.bookShare(); if (n < 100) top.splice(1, 1, { kind: 'book', id: 'book', a: n, b: 100, was: n, k: n / 100 }); else top.splice(1, 1, { kind: 'endless', id: 'endless', a: d.endless, b: Math.max(10, Math.ceil((d.endless + 1) / 5) * 5), was: d.endless, k: 0.5 }); } return top;
    },

    /* Pays a night out once. The same night can never be paid twice, however often this is called. date: the day it ended.
       receipt: what it came to, for the result page. */
    settle(S, date) {
      const d = this.data; if (d.settledRunIds.includes(S.runId)) return false; d.settledRunIds.push(S.runId); d.settledRunIds = d.settledRunIds.slice(-KEEP); const names = () => ({ w: Object.keys(D.WEAPONS).filter((k) => this.open(k)), m: Object.keys(D.MAPS).filter((k) => this.mapOpen(k)), k: Object.keys(D.MASKS).filter((k) => this.maskOpen(k)), e: this.endlessOpen }), was = names(), c = d.counters, before = { counters: Object.assign({}, c), far: Object.assign({}, d.far), coins: d.coins };
      const won = S.phase === 'won', own = this.mapOpen(S.map), first = S.kings > (S.king ? 1 : 0) && !c.king, loud = D.TIERS[S.tier] || D.TIERS[0], r = this.receipt = { coins: Math.floor(S.coins), clear: won ? Math.round(D.REWARD.clear * (loud.mod.coin || 1)) : 0, king: first ? D.REWARD.king : 0, fate: 0, before, best: { fast: d.fast[S.map] || 0, streak: d.topStreak, catch: d.bestCatch, endless: d.endless, score: d.best } };
      // Today's stick: come true once a day, and only the one it was drawn for
      if (S.fate && date && S.fateDate === date && !d.fateDays.includes(date) && (D.FATES[S.fate].goal ? Math.max(S.waves, S.wave) >= D.FATES[S.fate].goal : won)) { d.fateDays.push(date); d.fateDays = d.fateDays.slice(-KEEP); r.fate = Math.round(D.FATE.pay * (loud.pay || 1)); }
      r.sum = r.coins + r.clear + r.king + r.fate; r.had = d.coins; d.coins += r.sum; c.runs++; c.kills += S.kills; c.elites += S.elites; c.dashes += S.dashes; c.rings += S.rings; c.king += S.kings - (S.king ? 1 : 0); c.wave = Math.max(c.wave, S.waves); d.far[S.map] = Math.max(d.far[S.map] || 0, Math.min(7, S.wave));
      // Somebody else's challenge may be on a street that is still closed here: it pays, but it opens nothing
      if (won && own) { d.cleared[S.map] = (d.cleared[S.map] || 0) + 1; if (this.tierOpen(S.map, S.tier)) { d.tiers[S.map] = Math.max(d.tiers[S.map] || 0, S.tier + 1); if (S.tier === D.TIERS.length - 1 && this.honour(S.map)) r.title = S.map; } if (S.mode !== 'endless' && (!d.fast[S.map] || S.t < d.fast[S.map])) d.fast[S.map] = Math.round(S.t * 10) / 10; }
      r.record = S.score > d.best && d.best > 0; d.best = Math.max(d.best, S.score); d.bestCatch = Math.max(d.bestCatch, S.bestCatch); d.topStreak = Math.max(d.topStreak, S.bestStreak); if (S.mode === 'endless') d.endless = Math.max(d.endless, S.wave);
      for (const k in S.met) d.seen[k] = 1; d.seen[S.map] = 1; for (const w of S.weapons) d.seen[w.id] = 1; if (S.main.fused) d.fused[S.main.id] = 1; const stars = this.master(S.main.id), a = d.arms[S.main.id] || (d.arms[S.main.id] = { runs: 0, kills: 0 }); a.runs++; a.kills += S.kills; r.star = this.master(S.main.id) > stars ? this.master(S.main.id) : 0;
      d.unlocks = Object.keys(D.WEAPONS).filter((k) => D.WEAPONS[k].need && this.open(k)); const now = names(); r.opened = now.w.filter((k) => !was.w.includes(k)); r.maps = now.m.filter((k) => !was.m.includes(k)); r.masks = now.k.filter((k) => !was.k.includes(k)); r.endless = now.e && !was.e; this.write(); return true;
    }
  };
})();
