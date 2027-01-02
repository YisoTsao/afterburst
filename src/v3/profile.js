/* What outlives a run in V3: coins, what has opened, practice, stars, beasts, masks, settings. Kept apart from the classic game's save, which is
   never written here. A V2 profile is read once, copied first, and whatever V3 has no place for is kept under `legacy`.
   A profile that can't be read is set aside, never overwritten. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, KEY = 'pilipanian.v3.profile', V2 = 'pilipanian.v2.profile', V1 = 'pilipanian.save.v2', SCHEMA = 3, KEEP = 60;
  const fresh = () => ({ schemaVersion: SCHEMA, who: 'girl', coins: 0, counters: { kills: 0, elites: 0, dashes: 0, wave: 0, king: 0, rings: 0, runs: 0, nights: 0, chests: 0 }, unlocks: [], talents: {}, tree: 1, refund: 0,
    /* plan: 2 since practice, stars and beasts took the place of the tree. counters.nights: nights played to their end, which is what opens things.
       unlocks: what stays open whatever the nights say. held: the loudest level of a street that was open before there were fifteen. row: nights lost in a row. */
    plan: 2, drill: 0, stars: {}, pets: {}, pet: '', held: {}, row: 0, ringed: false, masks: { worn: 'red' }, cleared: {}, map: 'temple', lastWeapon: null, best: 0, bestCatch: 0, endless: 0, taught: false,
    /* Added later; a save without them reads as if nothing had happened yet. fast: the quickest win on each street, in seconds. far: the furthest wave there.
       tiers: how many volumes of a street have been cleared. arms: nights and beasts for each weapon. dates: the days played, the last of them. */
    topStreak: 0, fast: {}, far: {}, tiers: {}, seen: {}, fused: {}, arms: {}, days: 0, dates: [], gifts: [], fateDays: [], titles: [], title: '', settledRunIds: [], legacy: {}, movedV2: false,
    settings: { music: 0.7, sfx: 0.8, calm: false, numbers: true, vfx: 'auto', auto: false, leftHand: false, shake: true } });
  /* The second hero was the smith 阿鐵 until 2027-01-02. What was bought for him is the boy's now, under the same names; what his hammer did counts for the spear. */
  const WAS = { smith: 'forms', hammer: 'spear', f_hammer: 'f_spear' };
  const GONE = ['hammer', 'chain', 'bellows', 'ladle'];
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
  /* How weapons opened before the nightly list, and how nights and beasts made a weapon's old three stars */
  const OLD_NEED = { coin: ['kills', 500], sword: ['dashes', 20], lantern: ['wave', 4], dragon: ['king', 1], fan: ['elites', 30] }, OLD_STARS = [[3, 15000], [10, 60000], [25, 150000]], OLD_TIERS = 3;
  PN.profile3 = {
    data: fresh(), store: null, KEY,
    /* What the player has to be told: '' when all is well, 'blocked' when nothing can be kept, 'unread' when an old save was set aside */
    trouble: '', met: false,
    load(store) {
      try { this.store = store || globalThis.localStorage; } catch (e) { this.store = null; } this.data = fresh(); this.frozen = false; this.trouble = ''; this.met = false; if (!this.store) { this.trouble = 'blocked'; return this.data; } let raw = null, read = false;
      try {
        const old = this.store.getItem(V1); if (old && !this.store.getItem(V1 + '.before-v3')) { try { this.store.setItem(V1 + '.before-v3', old); } catch (e) { this.trouble = 'blocked'; } } raw = this.store.getItem(KEY); read = true; if (raw) { const o = JSON.parse(raw); this.data = this.migrate(o); if (o.plan !== 2 && !this.store.getItem(KEY + '.before-plan2')) try { this.store.setItem(KEY + '.before-plan2', raw); } catch (e) { /* a copy for safety only */ } }
      } catch (e) {
        this.data = fresh(); if (!read) { this.store = null; this.trouble = 'blocked'; return this.data; } if (raw) { this.trouble = 'unread'; try { this.store.setItem(KEY + '.unread', raw); } catch (e2) { this.frozen = true; this.trouble = 'blocked'; } }   // no room to set it aside: play on, write nothing
      }
      this.met = true; if (!this.data.movedV2 && !this.frozen) this.fromV2(); return this.data;
    },
    migrate(o) {
      if (!o || typeof o !== 'object' || o.schemaVersion !== SCHEMA) throw new Error('unknown profile'); const f = fresh(), whole = (v) => Math.max(0, num(v));
      f.coins = whole(o.coins); for (const k in f.counters) f.counters[k] = whole(o.counters && o.counters[k]); for (const k of ['best', 'bestCatch', 'endless', 'topStreak', 'days']) f[k] = whole(o[k]); f.taught = !!o.taught; f.movedV2 = !!o.movedV2; f.unlocks = Array.isArray(o.unlocks) ? o.unlocks.map((k) => WAS[k] || k).filter((k) => D.OPENS.includes(k)) : []; if (o.tree === 1) { f.talents = PN.tree3.sound(o.talents); f.refund = whole(o.refund); } else this.payBack(o.talents, f);
      const words = (v, ok) => (Array.isArray(v) ? v.filter((q) => typeof q === 'string' && (!ok || ok(q))) : []), marks = (v) => { const q = {}; for (const k in v || {}) if (v[k]) q[k] = 1; return q; }; for (const k of ['fast', 'far', 'tiers']) for (const m in D.MAPS) if (o[k] && whole(o[k][m])) f[k][m] = whole(o[k][m]); const heir = (q) => { if (q.hammer) { q.spear = 1; for (const k of GONE) delete q[k]; } return q; }; f.seen = heir(marks(o.seen)); f.fused = heir(marks(o.fused)); if (o.arms && o.arms.hammer && !o.arms.spear) o.arms.spear = o.arms.hammer; f.dates = words(o.dates).slice(-KEEP); f.fateDays = words(o.fateDays).slice(-KEEP); f.gifts = Array.isArray(o.gifts) ? o.gifts.filter((n) => typeof n === 'number') : []; f.titles = words(o.titles, (k) => D.TITLES.includes(k)); f.title = f.titles.includes(o.title) ? o.title : '';
      for (const k in D.WEAPONS) if (o.arms && o.arms[k]) f.arms[k] = { runs: whole(o.arms[k].runs), kills: whole(o.arms[k].kills) };
      for (const k in D.MAPS) if (o.cleared && o.cleared[k]) f.cleared[k] = whole(o.cleared[k]) || 1; f.map = D.MAPS[o.map] ? o.map : 'temple'; f.masks.worn = o.masks && D.MASKS[o.masks.worn] ? o.masks.worn : 'red'; f.who = D.HEROES[o.who] ? o.who : WAS[o.who] ? 'boy' : 'girl'; f.lastWeapon = D.STARTERS.includes(o.lastWeapon) ? o.lastWeapon : null; f.settledRunIds = Array.isArray(o.settledRunIds) ? o.settledRunIds.slice(-KEEP) : []; if (o.legacy && typeof o.legacy === 'object') f.legacy = o.legacy;
      for (const k in f.settings) if (o.settings && typeof o.settings[k] === typeof f.settings[k]) f.settings[k] = o.settings[k]; if (!o.seen) this.infer(f);
      if (o.plan === 2) {
        const cap = (v, n) => Math.min(n, Math.floor(whole(v))); f.drill = cap(o.drill, D.DRILL.length); for (const k of D.STARRED) if (o.stars && cap(o.stars[k], 5)) f.stars[k] = cap(o.stars[k], 5); for (const k in D.PETS) if (o.pets && cap(o.pets[k], 5)) f.pets[k] = cap(o.pets[k], 5); f.pet = f.pets[o.pet] ? o.pet : ''; for (const k in D.MAPS) if (o.held && whole(o.held[k])) f.held[k] = cap(o.held[k], OLD_TIERS - 1); f.row = whole(o.row); f.ringed = !!o.ringed;
      } else this.carryOver(o, f);
      return f;
    },
    /* A save from the days of the tree. Everything that was open stays open, every coin spent on the tree comes back (only the smith
       keeps his limb), the three old levels of a street are the first three of the five, and a weapon's old stars count as the new ones. */
    carryOver(o, f) {
      const X = PN.tree3, was = o.talents || {}; if (o.tree === 1) for (const k in X.GONE) { const v = Math.min(X.GONE[k].length, Math.max(0, Math.floor(num(was[k])))), n = X.GONE[k].slice(0, v).reduce((a, b) => a + b, 0); f.coins += n; f.refund += n; }
      if (o.tree === 1) for (const k in D.TALENTS) { const v = Math.max(0, Math.min(X.max(k), Math.floor(num(was[k])))); for (let i = f.talents[k] || 0; i < v; i++) { f.coins += D.TALENTS[k].cost[i]; f.refund += D.TALENTS[k].cost[i]; } }   // his limb can't hang like this any more: its coins come back too
      const c = f.counters; c.nights = c.runs; if (c.runs || c.kills) this.keepOpen(f);
      for (const k in D.MAPS) if (f.tiers[k]) f.held[k] = Math.min(OLD_TIERS - 1, f.tiers[k]);
      for (const k of D.STARRED) { const a = f.arms[k]; if (!a) continue; const n = OLD_STARS.filter(([runs, kills]) => a.runs >= runs || a.kills >= kills).length; if (n) f.stars[k] = n; } if (Object.keys(f.stars).length && !f.unlocks.includes('stars')) f.unlocks.push('stars'); this.welcome(f);
    },
    /* Whoever has played before keeps every weapon the old rules gave, both heroes, the stick and the blessings */
    keepOpen(f) { for (const k of ['drill', 'lamps', 'bee', 'fate', 'boon', 'forms']) if (!f.unlocks.includes(k)) f.unlocks.push(k); for (const k in OLD_NEED) if (!f.unlocks.includes(k) && f.counters[OLD_NEED[k][0]] >= OLD_NEED[k][1]) f.unlocks.push(k); },
    /* The lion comes by itself, once, and walks along at once */
    welcome(f) { if (this.has('pet', f) && !f.pets.lion) { f.pets.lion = 1; if (!f.pet) f.pet = 'lion'; return true; } return false; },
    /* A save from before the book of beasts: what its counters prove it has met */
    infer(f) {
      const c = f.counters, S = f.seen, met = (k, yes) => { if (yes) S[k] = 1; }; met('nian', c.kills); met('elite', c.elites); met('lion', c.wave >= 3); met('quick', c.wave >= 3); met('drum', c.wave >= 5); met('wind', c.wave >= 6); met('king', c.king); if (c.runs) { met(f.map, 1); met(f.lastWeapon || 'fire', 1); } for (const k in f.cleared) { met(k, 1); f.tiers[k] = Math.max(1, f.tiers[k] || 0); f.far[k] = 7; }
    },
    /* The talents from before the tree are gone; what they cost comes back as coins, and `refund` is kept until it has been said once */
    payBack(from, f) { const T = PN.tree3; for (const k in from || {}) { const v = Math.floor(num(from[k])); if (v <= 0) continue; if (T.OLD.includes(k)) { const n = T.OLD_COST.slice(0, v).reduce((a, b) => a + b, 0); f.coins += n; f.refund += n; } else (f.legacy.talents = f.legacy.talents || {})[k] = v; } },
    /* Once only: the mark and the coins are written together, so trying again can't pay twice. The V2 profile itself stays as it was. */
    fromV2() {
      const d = this.data; let raw = null, o = null; try { raw = this.store.getItem(V2); if (raw) { if (!this.store.getItem(V2 + '.before-v3')) this.store.setItem(V2 + '.before-v3', raw); o = JSON.parse(raw); } } catch (e) { return; }
      d.movedV2 = true; if (o && typeof o === 'object') { d.coins += Math.max(0, num(o.coins)); for (const k in o.counters || {}) if (k in d.counters) d.counters[k] = Math.max(d.counters[k], num(o.counters[k])); else (d.legacy.counters = d.legacy.counters || {})[k] = o.counters[k]; this.payBack(o.talents, d); d.legacy.v2 = { best: num(o.best), lastWeapon: o.lastWeapon || null, settled: Array.isArray(o.settled) ? o.settled.slice(-40) : [] }; if (o.settings) for (const k of ['music', 'sfx', 'calm', 'numbers', 'vfx']) if (typeof o.settings[k] === typeof d.settings[k]) d.settings[k] = o.settings[k]; if (d.counters.kills) { d.counters.nights = Math.max(d.counters.nights, d.counters.runs); this.keepOpen(d); this.welcome(d); } }
      this.write();
    },
    write() { if (!this.store || this.frozen) { this.trouble = 'blocked'; return false; } try { this.store.setItem(KEY, JSON.stringify(this.data)); if (this.trouble === 'blocked') this.trouble = ''; return true; } catch (e) { this.trouble = 'blocked'; return false; } },
    /* The player asks to try the save again. If there was one all along that could not be reached, it is kept, and what was earned since is added to it. */
    retry(store) {
      if (this.met && !this.frozen) return this.write(); const mine = this.data; this.load(store); if (this.trouble === 'blocked') { this.data = mine; return false; } const d = this.data; if (!d.counters.runs && !d.coins) { this.data = mine; return this.write(); }
      d.coins += mine.coins + this.spent(mine); d.ringed = d.ringed || mine.ringed; for (const k of mine.unlocks) if (!d.unlocks.includes(k)) d.unlocks.push(k); for (const k of ['best', 'bestCatch', 'endless', 'topStreak', 'days']) d[k] = Math.max(d[k], mine[k]); for (const k of ['far', 'tiers']) for (const m in mine[k]) d[k][m] = Math.max(d[k][m] || 0, mine[k][m]); for (const k in d.counters) d.counters[k] = k === 'wave' ? Math.max(d.counters[k], mine.counters[k]) : d.counters[k] + mine.counters[k]; for (const k in mine.cleared) d.cleared[k] = (d.cleared[k] || 0) + mine.cleared[k]; for (const k in mine.seen) d.seen[k] = 1; d.settledRunIds = d.settledRunIds.concat(mine.settledRunIds).slice(-KEEP); d.taught = d.taught || mine.taught; return this.write();
    },
    /* ---- what has opened ---- by nights played, or because it was open before */
    has(id, d) { d = d || this.data; return d.counters.nights > D.OPENS.indexOf(id) || d.unlocks.includes(id); },
    /* How many more nights until something opens */
    wait(id) { return this.has(id) ? 0 : D.OPENS.indexOf(id) + 1 - this.data.counters.nights; },
    /* What the next night brings */
    get tomorrow() { return D.OPENS.find((k) => !this.has(k)) || ''; },
    open(id) { return !D.OPENS.includes(id) || this.has(id); },
    get room() { return D.HOLD.first + (this.has('slot4') ? 1 : 0) + (this.has('slot5') ? 1 : 0); },
    heroOpen(who) { return !!D.HEROES[who]; },   // both from the first night on (2027-01-02)
    /* A street or a mask opens when the one before it has been cleared */
    mapOpen(id) { const n = D.MAPS[id].need; return !n || !!this.data.cleared[n]; },
    maskOpen(id) { const n = D.MASKS[id].need; return !n || !!this.data.cleared[n]; },
    /* The first street is gentler until it has been cleared once */
    novice(map, mode) { return map === D.NOVICE.map && mode !== 'endless' && !this.data.cleared[map]; },
    get endlessOpen() { return Object.keys(this.data.cleared).length > 0; },
    /* ---- what coins buy ---- practice in order, five stars a weapon, five levels a beast. Every tap is checked on its own. */
    spent(d) { let n = PN.tree3.spent(d.talents); for (let i = 0; i < d.drill; i++) n += D.DRILL[i].cost; for (const k in d.stars) for (let i = 0; i < d.stars[k]; i++) n += D.STAR.cost[i]; for (const k in d.pets) for (let i = 0; i < d.pets[k]; i++) n += D.PET.cost[i]; return n; },
    pay(n) { if (this.data.coins < n) return false; this.data.coins -= n; return true; },
    get drillCost() { const s = D.DRILL[this.data.drill]; return s ? s.cost : 0; },
    train() { if (!this.has('drill') || !this.drillCost || !this.pay(this.drillCost)) return false; this.data.drill++; this.write(); return true; },
    star(id) { return this.data.stars[id] || 0; },
    starCost(id) { return D.STAR.cost[this.star(id)] || 0; },
    addStar(id) { if (!this.has('stars') || !D.STARRED.includes(id) || !this.open(id) || !this.starCost(id) || !this.pay(this.starCost(id))) return false; this.data.stars[id] = this.star(id) + 1; this.write(); return true; },
    petOpen(id) { const n = D.PETS[id].need; return this.data.pets[id] > 0 || (typeof n === 'number' ? this.levelDone(n) : this.has(n)); },
    petLv(id) { return this.data.pets[id] || 0; },
    petCost(id) { return D.PET.cost[this.petLv(id)] || 0; },
    feed(id) { if (!D.PETS[id] || !this.petOpen(id) || !this.petCost(id) || !this.pay(this.petCost(id))) return false; const d = this.data; d.pets[id] = this.petLv(id) + 1; if (d.pets[id] === 1) d.pet = id; this.write(); return true; },
    bring(id) { const d = this.data; d.pet = d.pet === id || !d.pets[id] ? '' : id; this.write(); },
    /* What walks along tonight, as the rules want it */
    get petNow() { const k = this.data.pet; return k && this.petLv(k) ? { id: k, lv: this.petLv(k) } : null; },

    /* ---- the heroes' limbs ---- the rules are PN.tree3's; here they meet the purse */
    level(id) { return this.data.talents[id] || 0; },
    barred(id) { return PN.tree3.barred(this.data.talents, id, this.data.coins); },
    /* Which shelves of the practice hall hold something she can pay for now */
    ripeTabs(who) { const c = this.data.coins, out = [], L = who ? PN.tree3.limbs(who) : Object.keys(D.LIMBS); if (this.has('drill') && this.drillCost && this.drillCost <= c) out.push('drill'); if (this.has('stars') && D.STARRED.some((k) => this.open(k) && this.starCost(k) && this.starCost(k) <= c)) out.push('stars'); if (Object.keys(D.PETS).some((k) => this.petOpen(k) && this.petCost(k) && this.petCost(k) <= c)) out.push('pets'); if (this.has('forms') && Object.keys(D.TALENTS).some((k) => L.includes(D.TALENTS[k].limb) && !this.barred(k))) out.push('forms'); return out; },
    ripe(who) { return this.ripeTabs(who).length; },
    /* Every tap is checked on its own, so a burst of taps can never spend what is not there */
    buy(id) { if (!D.TALENTS[id] || this.barred(id)) return false; this.data.coins -= D.TALENTS[id].cost[this.level(id)]; this.data.talents[id] = this.level(id) + 1; this.write(); return true; },
    /* The two big ones of a limb cost the same: changing one for the other is free */
    trade(id) { const T = D.TALENTS[id]; if (!T || this.barred(id) !== 'other') return false; delete this.data.talents[T.not]; this.data.talents[id] = 1; this.write(); return true; },
    /* Everything taken down, or all of one limb, and every coin back */
    regrow(limb) { const d = this.data, off = limb ? PN.tree3.only(d.talents, limb) : d.talents, n = PN.tree3.spent(off); if (!n) return 0; d.coins += n; d.talents = Object.fromEntries(Object.entries(d.talents).filter(([k]) => !(k in off))); this.write(); return n; },

    /* ---- days ---- only ever counted up. Being away costs nothing, and nothing is ever taken back. */
    visit(date) {
      const d = this.data; if (d.dates.includes(date)) return null; d.dates.push(date); d.dates = d.dates.slice(-KEEP); d.days++; const G = D.DAYS.find((g) => g.day === d.days && !d.gifts.includes(g.day)); if (G) { d.gifts.push(G.day); d.coins += G.coins || 0; if (G.title) this.honour(G.title); } this.write(); return G || null;
    },
    honour(id) { const d = this.data; if (d.titles.includes(id)) return false; d.titles.push(id); d.title = id; return true; },
    /* ---- levels ---- d.tiers: how many levels of a street are done. The next one opens when all three streets are through this one. */
    tierDone(map, n) { return (this.data.tiers[map] || 0) > n; },
    tierOpen(map, n) { const all = (k) => Object.keys(D.MAPS).every((m) => (this.data.tiers[m] || 0) >= k); if (n < 0 || n >= D.TIERS.length || !this.mapOpen(map)) return false; if (!n || this.tierDone(map, n) || n <= (this.data.held[map] || 0)) return true; return n < D.STAGES ? all(n) : all(D.STAGES) && (n === D.STAGES || this.tierDone(map, n - 1)); },
    /* The level of a street to offer: the first one not done, or the last that is open */
    tierBest(map) { let n = 0; while (n + 1 < D.TIERS.length && this.tierDone(map, n) && this.tierOpen(map, n + 1)) n++; return n; },
    levelDone(n) { const L = PN.levels3()[n - 1]; return !!L && this.tierDone(L.map, L.tier); },
    /* The next of the fifteen, or null */
    get nextLevel() { return PN.levels3().find((l) => !this.tierDone(l.map, l.tier) && this.tierOpen(l.map, l.tier)) || null; },
    /* Two lost in a row, and the next night goes easy on her */
    get easy() { return this.data.row >= D.EASE.after; },
    /* ---- the book ---- */
    book() {
      const d = this.data, S = d.seen, list = []; for (const k of ['nian', 'quick', 'elite', 'lion', 'drum', 'wind', 'king','jump','blow','clump']) list.push({ part: 'beasts', id: k, on: !!S[k] });
      for (const k in D.WEAPONS) { list.push({ part: 'arms', id: k, on: !!S[k] }); if (!D.WEAPONS[k].sub) list.push({ part: 'fused', id: k, on: !!d.fused[k] }); } for (const k in D.MASKS) list.push({ part: 'masks', id: k, on: this.maskOpen(k) && (!!D.MASKS[k].need || !!d.counters.runs) }); for (const k in D.MAPS) list.push({ part: 'maps', id: k, on: !!S[k] }); for (const k in D.PETS) list.push({ part: 'pets', id: k, on: !!d.pets[k] }); return list;
    },
    bookShare() { const b = this.book(); return Math.floor(b.filter((e) => e.on).length / b.length * 100); },
    /* What is nearly done, nearest first: how far it is, how far it was before the last night, and where to go for it */
    goals(who, was) {
      const d = this.data, out = [], add = (kind, id, a, b, a0) => out.push({ kind, id, a: Math.min(a, b), b, was: Math.min(a0 === undefined ? a : a0, b), k: Math.min(1, a / b) }), coins0 = was ? was.coins : undefined;
      // The next thing the nights bring, then the cheapest thing her coins could, then the next level
      const t = this.tomorrow, n = D.OPENS.indexOf(t) + 1; if (t) add('night', t, d.counters.nights, n, was ? was.counters.nights : undefined);
      const buy = []; if (this.has('drill') && this.drillCost) buy.push(['drill', d.drill, this.drillCost]); if (this.has('stars')) for (const k of D.STARRED) if (this.open(k) && this.starCost(k) && (d.arms[k] || k === d.lastWeapon)) buy.push(['star', k, this.starCost(k)]); for (const k in D.PETS) if (this.petOpen(k) && this.petCost(k)) buy.push(['pet', k, this.petCost(k)]); buy.sort((a, b) => a[2] - b[2]); if (buy[0]) add(buy[0][0], buy[0][1], d.coins, buy[0][2], coins0);
      const L = this.nextLevel; if (L) { const far = Math.min(7, d.far[L.map] || 0); if (!L.tier) add('level', L.n, far, 7.5, was ? was.far[L.map] || 0 : undefined); else add('level', L.n, L.n - 1, D.STAGES * 3); }
      const top = out.slice(0, 2); if (top.length < 2) { const n = this.bookShare(); if (n < 100) top.splice(1, 1, { kind: 'book', id: 'book', a: n, b: 100, was: n, k: n / 100 }); else top.splice(1, 1, { kind: 'endless', id: 'endless', a: d.endless, b: Math.max(10, Math.ceil((d.endless + 1) / 5) * 5), was: d.endless, k: 0.5 }); } return top;
    },

    /* Pays a night out once. The same night can never be paid twice, however often this is called. date: the day it ended.
       receipt: what it came to, for the result page. */
    settle(S, date) {
      const d = this.data; if (d.settledRunIds.includes(S.runId)) return false; d.settledRunIds.push(S.runId); d.settledRunIds = d.settledRunIds.slice(-KEEP); const names = () => ({ w: D.OPENS.filter((k) => this.has(k)), p: Object.keys(D.PETS).filter((k) => this.petOpen(k)), l: PN.levels3().filter((l) => this.tierOpen(l.map, l.tier)).map((l) => l.n), m: Object.keys(D.MAPS).filter((k) => this.mapOpen(k)), k: Object.keys(D.MASKS).filter((k) => this.maskOpen(k)), e: this.endlessOpen }), was = names(), c = d.counters, before = { counters: Object.assign({}, c), far: Object.assign({}, d.far), coins: d.coins };
      const won = S.phase === 'won', own = this.mapOpen(S.map), first = S.kings > (S.king ? 1 : 0) && !c.king, loud = D.TIERS[S.tier] || D.TIERS[0], r = this.receipt = { coins: Math.floor(S.coins), clear: won ? Math.round(D.REWARD.clear * (loud.mod.coin || 1)) : 0, king: first ? D.REWARD.king : 0, fate: 0, before, best: { fast: d.fast[S.map] || 0, streak: d.topStreak, catch: d.bestCatch, endless: d.endless, score: d.best } };
      // Today's stick: come true once a day, and only the one it was drawn for
      if (S.fate && date && S.fateDate === date && !d.fateDays.includes(date) && (D.FATES[S.fate].goal ? Math.max(S.waves, S.wave) >= D.FATES[S.fate].goal : won)) { d.fateDays.push(date); d.fateDays = d.fateDays.slice(-KEEP); r.fate = Math.round(D.FATE.pay * (loud.pay || 1)); }
      r.sum = r.coins + r.clear + r.king + r.fate; r.had = d.coins; d.coins += r.sum; c.runs++; if (S.phase !== 'left') c.nights++; c.chests += S.opened || 0; if (S.mode !== 'endless' && own && S.phase !== 'left') d.row = won ? 0 : d.row + 1; c.kills += S.kills; c.elites += S.elites; c.dashes += S.dashes; c.rings += S.rings; c.king += S.kings - (S.king ? 1 : 0); c.wave = Math.max(c.wave, S.waves); d.far[S.map] = Math.max(d.far[S.map] || 0, Math.min(7, S.wave));
      // Somebody else's challenge may be on a street that is still closed here: it pays, but it opens nothing
      if (won && own) { d.cleared[S.map] = (d.cleared[S.map] || 0) + 1; if (this.tierOpen(S.map, S.tier)) { d.tiers[S.map] = Math.max(d.tiers[S.map] || 0, S.tier + 1); if (S.tier === D.STAGES - 1 && this.honour(S.map)) r.title = S.map; } if (S.mode !== 'endless' && (!d.fast[S.map] || S.t < d.fast[S.map])) d.fast[S.map] = Math.round(S.t * 10) / 10; }
      r.record = S.score > d.best && d.best > 0; d.best = Math.max(d.best, S.score); d.bestCatch = Math.max(d.bestCatch, S.bestCatch); d.topStreak = Math.max(d.topStreak, S.bestStreak); if (S.mode === 'endless') d.endless = Math.max(d.endless, S.wave);
      for (const k in S.met) d.seen[k] = 1; d.seen[S.map] = 1; for (const w of S.weapons) d.seen[w.id] = 1; if (S.main.fused) d.fused[S.main.id] = 1; const a = d.arms[S.main.id] || (d.arms[S.main.id] = { runs: 0, kills: 0 }); a.runs++; a.kills += S.kills; for (const w of S.weapons) if (w.evolved && !D.WEAPONS[w.id].sub) d.fused[w.id] = 1; if (S.rings) d.ringed = true;
      this.welcome(d); const now = names(); r.opened = now.w.filter((k) => !was.w.includes(k)); r.pets = now.p.filter((k) => !was.p.includes(k) && typeof D.PETS[k].need === 'number'); r.levels = now.l.filter((n) => !was.l.includes(n)); r.string = won && own && S.tier >= D.STAGES - 1 && now.l.length === D.STAGES * 3 && this.tierOpen(S.map, S.tier + 1) && (d.tiers[S.map] === S.tier + 1) ? S.tier + 2 - D.STAGES : 0; r.maps = now.m.filter((k) => !was.m.includes(k)); r.masks = now.k.filter((k) => !was.k.includes(k)); r.endless = now.e && !was.e; this.write(); return true;
    }
  };
})();
