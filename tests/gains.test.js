/* What a card says it changes is what it changes. And where full health comes from. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3, { PASSIVES, WEAPONS } = D;
D.pace(5); D.climb(2);
const yard = (o) => { const S = new PN.Sim3(Object.assign({ seed: 5, empty: true }, o)); S.calm = S.safe = true; return S; }, of = (S, c) => Object.fromEntries(PN.gains3(S, c).map((q) => [q.k, [q.from, q.to]]));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test('a weapon going up: before and after, only what changes', () => {
  const S = yard({ main: 'fire' }); assert.deepEqual(of(S, { kind: 'main', id: 'fire', was: 1, lv: 3 }), { dmg: [13, 20], n: [2, 3], size: [74, 82] });
  assert.deepEqual(of(S, { kind: 'sub', id: 'charm', was: 1, lv: 3 }), { n: [1, 3], pierce: [0, 2] }); S.passives.pouch = 2; assert.deepEqual(of(S, { kind: 'sub', id: 'charm', was: 1, lv: 3 }).n, [3, 5], 'what she carries is counted in');
});
test('a new weapon shows what it starts with, three things at most, and no "before"', () => { for (const id in WEAPONS) { const S = yard({ who: WEAPONS[id].hero || 'girl' }), G = PN.gains3(S, { kind: 'sub', id, was: 0, lv: 2 }); assert.ok(G.length >= 2 && G.length <= 3, id); assert.ok(G.every((q) => q.from === null && q.to), id); } });
test('a passive: the numbers on the card are the ones she has after taking it, and asking changes nothing', () => {
  const read = { peach: (S) => S.p.max, wheel: (S) => Math.round(S.speed), cat: (S) => S.magnet, luck: (S) => Math.round(S.crit * 100) + '%', knot: (S) => Math.round(S.wide * 100) + '%', glass: (S) => Math.round(S.wait * 100) + '%' };
  for (const id in PASSIVES) for (const was of [0, 1]) { const S = yard(); if (was) S.raise(id, was); const before = JSON.stringify([S.passives, S.p]), G = PN.gains3(S, { kind: 'passive', id, was, lv: was + 2 }); assert.equal(G.length, 1, id); assert.notEqual(G[0].from, G[0].to); assert.equal(JSON.stringify([S.passives, S.p]), before, id); if (read[id]) { assert.equal(read[id](S), G[0].from, id); S.raise(id, was + 2); assert.equal(read[id](S), G[0].to, id); } }
});
test('both languages have a word for every number and every source of health', () => { for (const l of ['zh', 'en']) { const g = PN.STR3[l].gains, h = PN.STR3[l].health; for (const who of ['girl', 'smith']) for (const id in WEAPONS) if ((WEAPONS[id].hero || 'girl') === who) for (let lv = 1; lv < 6; lv++) for (const q of PN.gains3(yard({ who }), { kind: 'sub', id, was: lv - 1, lv })) assert.ok(g[q.k], l + q.k); for (const k of ['base', 'drill', 'mask', 'fate', 'boon', 'peach', 'carp']) assert.ok(h[k], l + k); } });
test('full health can be traced: 94 is the 75 she has times the blessing of the ox', () => {
  const S = yard({ boon: 'ox' }); assert.equal(D.PLAYER.hp, 75); assert.equal(D.BOONS.ox.up.hp, 1.25); assert.equal(S.p.max, 94); assert.equal(S.p.hp, 94); assert.deepEqual(PN.health3(S), [{ k: 'base', n: 75 }, { k: 'boon', by: 1.25 }]);
});
test('full health always adds up, whatever she brings', () => {
  for (const who of ['girl', 'smith']) for (const mask in D.MASKS) for (const fate of [null, 'pine', 'hawk', 'ember']) for (const boon of [null, 'ox', 'rabbit']) for (const drill of [0, 2, 12]) for (const peach of [0, 3]) {
    const S = yard({ who, mask, fate, boon, drill }); if (peach) S.raise('peach', peach); S.p.max += 4; let n = 0, by = 1, more = 0; for (const q of PN.health3(S)) if (q.by) by *= q.by; else if (q.k === 'peach' || q.k === 'carp') more += q.n; else n += q.n; assert.equal(Math.round(n * by) + more, S.p.max, [who, mask, fate, boon, drill].join());
  }
});
