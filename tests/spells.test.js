/* The spells and the three stages of the ultimates */
const { test } = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3;
const night = (main, lv = 1, o = {}) => { const S = new PN.Sim3({ seed: 5, who: main === 'spear' ? 'boy' : 'girl', main, empty: true, noSpells: false, ...o }); S.safe = true; S.level = lv; return S; };
const crowd = (S, n, r0, r1, hp = 5000) => { const L = []; for (let i = 0; i < n; i++) { const a = i * 2.4, d = r0 + (r1 - r0) * i / n; L.push(S.spawn('nian', S.p.x + Math.cos(a) * d, S.p.y + Math.sin(a) * d, { hp, max: hp })); } return L; };
const run = (S, s) => { const all = []; for (let i = 0; i < s * 60; i++) { S.step(); if (S.phase !== 'play') S.phase = 'play'; all.push(...S.events); S.events.length = 0; } return all; };
const of = (E, t) => E.filter((e) => e.type === t || e.t === t);

test('each school has three spells of its own, and every one has words in both languages', () => {
  const ids = Object.values(D.SPELLS).flat().map((T) => T.id); assert.equal(new Set(ids).size, 9); for (const L of Object.values(D.SPELLS)) assert.deepEqual(L.map((T) => T.lv), [3, 6, 9]);
  for (const id of ids) assert.equal(PN.w3('spells')[id].length, 2); assert.equal(night('fire').school, 'fire'); assert.equal(night('charm').school, 'thunder'); assert.equal(night('spear').school, 'loong');
});
test('a spell is learned at its level and then goes off by itself', () => {
  for (const main of D.SCHOOLS) { const S = night(main, 2); crowd(S, 40, 50, 200); assert.equal(of(run(S, 2), 'spell').length, 0); S.level = 3; const E = run(S, 2); assert.equal(of(E, 'learn').length, 1, main); assert.equal(of(E, 'spell')[0].id, S.spellbook[0].id); S.level = 9; run(S, 20); for (const T of S.spellbook) { assert.ok(S.casts[T.id] >= 1, T.id); assert.ok(S.dealt[T.id] > 0, T.id + ' hurts nobody'); } }
});
test('with nobody near a spell waits, and is not lost', () => { const S = night('fire', 3); assert.equal(of(run(S, 3), 'spell').length, 0); crowd(S, 10, 60, 120); assert.ok(of(run(S, 0.5), 'spell').length >= 1); });
test('the switch for tests keeps them quiet', () => { const S = night('charm', 9, { noSpells: true }); crowd(S, 20, 50, 150); const E = run(S, 4); assert.equal(of(E, 'spell').length + of(E, 'learn').length, 0); });
test('the ultimate grows at level 6 and 14, and is at its third stage once wakened', () => { const S = night('fire'); assert.deepEqual([1, 5, 6, 13, 14].map((l) => { S.level = l; return S.ultStage; }), [1, 1, 2, 2, 3]); S.level = 1; S.main.awake = true; assert.equal(S.ultStage, 3); });
test('each stage reaches more beasts and hurts more, and the first already passes the old reach of 150', () => {
  for (const main of D.SCHOOLS) {
    const got = [1, 6, 14].map((lv) => { const S = night(main, lv, { noSpells: true }), L = crowd(S, 90, 30, 420); S.charge = S.energy = D.ULT.cost; S.main.cd = 99; const before = S.dealt.ult || 0; assert.ok(S.grand(), main); run(S, 3.5); return [(S.dealt.ult || 0) - before, L.length]; }).map((q) => q[0]);
    assert.ok(got[0] > 0 && got[1] > got[0] * 1.2 && got[2] > got[1] * 1.2, main + ' ' + got.map(Math.round));
    const S = night(main, 1, { noSpells: true }), far = crowd(S, 24, 165, 225); S.grand(); run(S, 2); assert.ok(far.filter((e) => e.hp < 5000 || e.dead).length >= 6, main + ' does not reach past 165');
  }
});
test('an ultimate with nobody in reach keeps its energy', () => { for (const main of D.SCHOOLS) assert.equal(night(main).grand(), false); });
test('the same seed casts the same', () => { const play = () => { const S = night('fire', 9); crowd(S, 40, 50, 250); return JSON.stringify(run(S, 8).filter((e) => /^spell/.test(e.type || e.t))); }; const a = play(); assert.ok(a.length > 100); assert.equal(a, play()); });
