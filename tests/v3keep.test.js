/* What brings a player back: a first night that can be won, a stick a day, days counted, volumes, blessings, the book, challenge codes, and a save that is never lost in silence. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3, P = PN.profile3;
const box = (o = {}) => ({ o, getItem: (k) => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); } });
const sim = (o = {}) => new PN.Sim3(Object.assign({ seed: 5, main: 'fire', map: 'temple', mask: 'red' }, o));
const over = (o = {}, phase = 'lost') => { const S = sim(o); S.phase = phase; S.wave = S.waves = o.wave || 7; S.kills = 100; S.coins = 200; S.t = 290; S.kingDown = phase === 'won'; return S; };

test('B1: standing still is felt after some seconds, waiting by the last lamp is not, and moving lets go', () => {
  const S = sim(); S.safe = true; const wait = (s) => { for (let n = 0; n < s * 60; n++) { S.stepStood(1 / 60); } }; wait(D.REST.grace - 0.5); assert.equal(S.pressed, 0); wait(D.REST.grow + 1); assert.ok(S.pressed > 0.99);
  S.p.x += D.REST.r + 1; S.stepStood(1 / 60); assert.equal(S.pressed, 0); assert.ok(S.events.some((e) => e.t === 'loose'));
});
test('B2: the first night halves what hurts for two waves, and only on the first street until it is cleared', () => {
  const hit = (novice, wave) => { const S = sim({ novice }); S.wave = wave; const h = S.p.hp; S.p.inv = 0; S.hurt(20, 'nian', 'touch'); return h - S.p.hp; }; assert.equal(hit(true, 1), hit(false, 1) * D.NOVICE.hurt); assert.equal(hit(true, D.NOVICE.waves + 1), hit(false, 1));
  P.load(box()); assert.equal(P.novice('temple', 'std'), true); assert.equal(P.novice('temple', 'endless'), false); assert.equal(P.novice('market', 'std'), false); P.settle(over({}, 'won'), '2027-01-01'); assert.equal(P.novice('temple', 'std'), false);
});
test('C2: what felled her is remembered', () => { const S = sim(); S.p.hp = 1; S.p.inv = 0; S.hurt(50, 'king', 'claws'); S.step(); assert.equal(S.phase, 'lost'); assert.equal(S.fall.by, 'king'); assert.equal(S.fall.how, 'claws'); });
test('C3: bests are kept, and the receipt still knows the old ones', () => {
  P.load(box()); const a = over({ seed: 1 }, 'won'); a.bestCatch = 30; a.bestStreak = 90; P.settle(a, '2027-01-01'); const b = over({ seed: 2 }, 'won'); b.t = 280; b.bestCatch = 20; b.bestStreak = 95; P.settle(b, '2027-01-01');
  assert.equal(P.receipt.best.catch, 30); assert.equal(P.data.bestCatch, 30); assert.equal(P.data.topStreak, 95); assert.equal(P.data.fast.temple, 280); assert.equal(P.receipt.best.fast, 290);
});
test('C1: there is always something nearly done, and it matches the counters', () => {
  const s = box(); P.load(s); for (let i = 0; i < 4; i++) { P.settle(over({ seed: i }), '2027-01-01'); const G = P.goals('girl', P.receipt.before); assert.ok(G.length >= 1 && G.length <= 2); for (const g of G) if (g.kind === 'arm') { const n = D.WEAPONS[g.id].need; assert.equal(g.a, Math.min(n[1], P.data.counters[n[0]])); assert.equal(g.was, Math.min(n[1], P.receipt.before.counters[n[0]])); } }
  Object.assign(P.data.counters, { kills: 9e5, elites: 999, dashes: 999, king: 9, wave: 9 }); for (const m in D.MAPS) { P.data.cleared[m] = 1; P.data.tiers[m] = 3; } assert.ok(P.goals('girl').length >= 1);
});
test('D1: one stick for a date, all of them come round, none twice running, and each gives and asks', () => {
  assert.ok(Object.keys(D.FATES).length >= 12); const seen = new Set(); let last = ''; for (let i = 0; i < 40; i++) { const d = PN.today3(new Date(2027, 1, 1 + i, 12)), f = PN.fateOf(d); assert.equal(f, PN.fateOf(d)); assert.notEqual(f, last); last = f; seen.add(f); } assert.equal(seen.size, Object.keys(D.FATES).length);
  for (const k in D.FATES) { const m = PN.mods3({ fate: k }); assert.ok(Object.keys(D.FATES[k].good).length && Object.keys(D.FATES[k].bad).length); assert.ok(Object.keys(m).some((q) => m[q] !== D.MODS[q])); }
});
test('D1: a stick pays once, on its own day, and costs nothing when it does not come true', () => {
  P.load(box()); const day = '2027-02-03', o = (seed, date) => ({ seed, fate: 'pine', fateDate: date }); P.settle(over(o(1, day)), day); assert.equal(P.receipt.fate, 0); assert.equal(P.data.coins, 200); P.settle(over(o(2, day), 'won'), day); assert.equal(P.receipt.fate, D.FATE.pay); P.settle(over(o(3, day), 'won'), day); assert.equal(P.receipt.fate, 0);
  P.settle(over(o(4, day), 'won'), '2027-02-04'); assert.equal(P.receipt.fate, 0); const W = over({ seed: 5, fate: 'ember', fateDate: '2027-02-05', wave: 6 }); P.settle(W, '2027-02-05'); assert.equal(P.receipt.fate, D.FATE.pay);
});
test('D2: days add up across gaps, a day counts once, and the gifts come once', () => {
  const s = box(); P.load(s); assert.equal(P.visit('2027-01-01'), null); assert.equal(P.visit('2027-01-01'), null); assert.equal(P.data.days, 1); P.load(s); P.visit('2027-01-09'); assert.equal(P.data.days, 2); const G = P.visit('2027-05-20'); assert.equal(G.day, 3); assert.equal(P.data.coins, G.coins); assert.equal(P.visit('2027-05-20'), null); P.load(s); assert.equal(P.data.days, 3);
  for (let i = 1; i <= 27; i++) P.visit('x' + i); assert.equal(P.data.days, 30); assert.deepEqual(P.data.gifts, [3, 7, 14, 30]); assert.ok(P.data.titles.includes('watch') && P.data.titles.includes('reunion'));
});
test('D3: no day pays more for coming back than a night of play', () => { const most = D.FATE.pay * Math.max(...D.TIERS.map((t) => t.pay || 1)); assert.ok(most <= 500); for (const g of D.DAYS) assert.ok((g.coins || 0) + D.FATE.pay <= 600); });
test('D4: a challenge code says the same thing back, and nonsense says nothing', () => {
  const o = { map: 'market', who: 'girl', main: 'charm', mask: 'blue', mode: 'std', tier: 2, fate: 'hawk', boon: 'ox', seed: 4000000001, score: 123456 }, c = PN.makeCode3(o); assert.deepEqual(PN.readCode3(c), o); assert.deepEqual(PN.readCode3(' ' + c.toLowerCase().replace(/-/g, ' ') + '\n'), o); assert.ok(c.length < 40);
  for (const bad of ['', 'abc', null, undefined, 'NIAN-', 'NIAN-ZZZZZ-ZZZZZ-ZZ', '😀', c.slice(0, -1), c + 'A', 'x'.repeat(9999)]) assert.equal(PN.readCode3(bad), null, String(bad)); let got = 0; for (let i = 5; i < c.length; i++) if (c[i] !== '-') { const t = c.slice(0, i) + (c[i] === '7' ? '8' : '7') + c.slice(i + 1); if (PN.readCode3(t)) got++; } assert.equal(got, 0);
  assert.deepEqual(PN.readCode3(PN.makeCode3({ map: 'temple', who: 'smith', main: 'hammer', mask: 'red', mode: 'endless', tier: 0, fate: '', boon: '', seed: 0, score: 0 })).who, 'smith');
});
test('E1: the book starts dark, lights up after a night, and an old save is read for what it proves', () => {
  P.load(box()); assert.equal(P.bookShare(), 0); const S = over(); S.met = { nian: 1, elite: 1 }; P.settle(S); const on = P.book().filter((e) => e.on).map((e) => e.id); for (const k of ['nian', 'elite', 'fire', 'temple', 'red']) assert.ok(on.includes(k), k); assert.ok(!on.includes('king'));
  P.load(box({ [P.KEY]: JSON.stringify({ schemaVersion: 3, coins: 5, counters: { kills: 900, elites: 4, wave: 7, king: 1, runs: 6 }, cleared: { temple: 2 }, tree: 1, movedV2: true, lastWeapon: 'charm' }) })); const old = P.book().filter((e) => e.on).map((e) => e.id); for (const k of ['nian', 'king', 'wind', 'temple', 'charm']) assert.ok(old.includes(k), k); assert.equal(P.tierOpen('temple', 1), true); assert.equal(P.tierOpen('temple', 2), false);
});
test('E2: a volume opens when the one before is cleared, per street, and is kept', () => {
  const s = box(); P.load(s); assert.equal(P.tierOpen('temple', 1), false); P.settle(over({ seed: 1 }), 'd'); assert.equal(P.tierOpen('temple', 1), false); P.settle(over({ seed: 2 }, 'won'), 'd'); assert.equal(P.tierOpen('temple', 1), true); assert.equal(P.tierOpen('market', 1), false); P.settle(over({ seed: 3, tier: 1 }, 'won'), 'd'); P.settle(over({ seed: 4, tier: 2 }, 'won'), 'd'); assert.ok(P.data.titles.includes('temple')); P.load(s); assert.equal(P.data.tiers.temple, 3); assert.equal(P.tierBest('temple'), 2);
  const a = PN.mods3({ tier: 0 }), b = PN.mods3({ tier: 1 }), c = PN.mods3({ tier: 2 }); for (const k of ['herd', 'foeSpeed', 'foeHp', 'elite', 'king', 'coin']) assert.ok(a[k] < b[k] && b[k] < c[k], k);
});
test('E3: three different blessings for a seed, each with a price, and they multiply with the stick', () => {
  assert.ok(Object.keys(D.BOONS).length >= 9); for (let s = 0; s < 50; s++) { const b = PN.boonsOf(s); assert.equal(new Set(b).size, 3); assert.deepEqual(b, PN.boonsOf(s)); } for (const k in D.BOONS) assert.ok(Object.keys(D.BOONS[k].up).length && Object.keys(D.BOONS[k].down).length);
  assert.ok(Math.abs(PN.mods3({ fate: 'pine', boon: 'ox' }).hp - 1.3 * 1.25) < 1e-9); assert.equal(sim({ fate: 'pine', boon: 'ox' }).p.max, Math.round(sim().p.max * 1.3 * 1.25));
});
test('E4: mastery comes with nights or beasts and changes no number', () => { P.load(box()); assert.equal(P.master('fire'), 0); P.data.arms.fire = { runs: 3, kills: 0 }; assert.equal(P.master('fire'), 1); P.data.arms.fire = { runs: 1, kills: 150000 }; assert.equal(P.master('fire'), 3); });
test('F1: a V2 profile moves over once, and a V3 save without the new fields keeps everything it had', () => {
  const s = box({ 'pilipanian.v2.profile': JSON.stringify({ coins: 321, counters: { kills: 700, dashes: 25 }, talents: {}, settings: { music: 0.1, calm: true } }) }); P.load(s); assert.equal(P.data.coins, 321); assert.equal(P.open('sword'), true); assert.equal(P.data.settings.music, 0.1); assert.equal(P.data.movedV2, true); P.load(s); assert.equal(P.data.coins, 321); assert.ok(s.o['pilipanian.v2.profile.before-v3']);
  const old = { schemaVersion: 3, who: 'smith', coins: 77, counters: { kills: 10, elites: 1, dashes: 3, wave: 2, king: 0, rings: 4, runs: 2 }, unlocks: ['coin'], talents: { root: 1 }, tree: 1, masks: { worn: 'red' }, cleared: {}, map: 'temple', best: 99, movedV2: true, settings: { music: 0.2, sfx: 0.3, calm: true, numbers: false, vfx: 'low', auto: true, onehand: true } }; P.load(box({ [P.KEY]: JSON.stringify(old) })); const d = P.data;
  assert.equal(d.coins, 77); assert.deepEqual(d.unlocks, ['coin']); assert.deepEqual(d.settings, { ...old.settings, leftHand: false, shake: true }); assert.equal(d.who, 'smith'); assert.equal(d.days, 0); assert.deepEqual(d.gifts, []); assert.deepEqual(d.tiers, {}); assert.equal(d.title, ''); assert.equal(P.trouble, '');
});
test('F1: when nothing can be kept it says so, plays on, and a retry keeps what was earned', () => {
  const wall = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } }; P.load(wall); assert.equal(P.trouble, 'blocked'); P.settle(over(), 'd'); assert.equal(P.data.coins, 200); assert.equal(P.retry(wall), false); assert.equal(P.data.coins, 200);
  const s = box({ [P.KEY]: JSON.stringify({ schemaVersion: 3, coins: 1000, counters: { runs: 3, kills: 50 }, tree: 1, movedV2: true, seen: {} }) }); assert.equal(P.retry(s), true); assert.equal(P.trouble, ''); assert.equal(P.data.coins, 1200); assert.equal(P.data.counters.kills, 150); assert.equal(JSON.parse(s.o[P.KEY]).coins, 1200);
  let full = true; const q = box(), set = q.setItem; q.setItem = (k, v) => { if (full) throw new Error('quota'); set(k, v); }; P.load(q); P.settle(over({ seed: 9 }), 'd'); assert.equal(P.trouble, 'blocked'); full = false; assert.equal(P.retry(q), true); assert.equal(P.trouble, ''); assert.equal(JSON.parse(q.o[P.KEY]).coins, 200);
  const b = box({ [P.KEY]: '{broken' }); P.load(b); assert.equal(P.trouble, 'unread'); assert.equal(b.o[P.KEY + '.unread'], '{broken');
});
