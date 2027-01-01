/* 阿鐵's rules, without a page: node --test tests/smith.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3;
const night = (o) => { const S = new PN.Sim3(Object.assign({ seed: 5, who: 'smith', empty: true }, o)); S.calm = S.safe = true; S.got = []; return S; };
const run = (S, sec) => { for (let i = 0; i < sec * 60; i++) { S.step(); S.got.push(...S.events); S.events.length = 0; } return S; };
const of = (S, t) => S.got.filter((e) => e.t === t), beast = (S, dx, dy) => S.spawn('nian', S.p.x + dx, S.p.y + dy, { hp: 1e6, max: 1e6 });

test('the girl is who plays when nobody is named, and nothing of his reaches her', () => {
  const S = new PN.Sim3({ seed: 5, main: 'fire', empty: true }); assert.equal(S.who, 'girl'); assert.equal(S.main.id, 'fire'); S.safe = S.calm = true; S.got = []; for (let i = 0; i < 9; i++) beast(S, 60, i * 8 - 32); S.energy = 100; run(S, 0.2); assert.ok(S.cannon()); S.ult(); run(S, 3);
  for (const t of ['pour', 'bloom', 'swing', 'slam', 'splash', 'iron']) assert.equal(of(S, t).length, 0, t);
});
test('he swings, swings, then slams, and the slam leaves molten iron', () => {
  const S = night(); beast(S, 40, 0); run(S, 3.2); const beats = S.got.filter((e) => e.t === 'swing' || e.t === 'slam').map((e) => e.t); assert.deepEqual(beats.slice(0, 4), ['swing', 'swing', 'slam', 'swing']); assert.ok(of(S, 'pour').length >= 1); assert.ok(S.dealt.hammer > 0);
});
test('a slam on molten iron bursts it; from level 3 the burst runs from pool to pool', () => {
  const far = (lv) => { const S = night(); S.main.lv = lv; for (let i = 0; i < 6; i++) S.pour(S.p.x + 50 + i * 60, S.p.y); beast(S, 45, 0); run(S, 3); return Math.max(0, ...of(S, 'bloom').map((e) => e.x - S.p.x)); };
  const one = far(1), all = far(3); assert.ok(one > 0 && one < 200, `level 1 reached ${one}`); assert.ok(all >= 330, `level 3 reached ${all}`);
});
test('his four keys do his own moves', () => {
  const S = night(); for (let i = 0; i < 8; i++) beast(S, 70, i * 9 - 32); run(S, 0.1); assert.ok(S.cannon(0)); assert.equal(of(run(S, 0.1), 'splash').length, 1); assert.ok(S.pools.length >= 5); assert.ok(S.cd.cannon > 5);
  assert.ok(S.vortex({ x: 70, y: 0 })); run(S, 0.8); assert.equal(of(S, 'clang').length, 1); assert.ok(S.dealt.anvil > 0); S.input.x = 1; assert.ok(S.dash()); run(S, 0.6); S.input.x = 0; assert.equal(of(S, 'charge').length, 1); S.energy = 100; assert.ok(S.ult()); run(S, 0.5); assert.equal(of(S, 'iron').length, 1); assert.ok(S.dealt.ult > 0); for (const t of ['cannon', 'vortex', 'dash']) assert.equal(of(S, t).length, 0, t);
});
test('awake, the great blow raises seven trees of iron', () => { const S = night(); Object.assign(S.main, { lv: 5, branch: 'A', fused: true, awake: true }); beast(S, 50, 0); S.energy = 100; assert.ok(S.ult()); run(S, 3); assert.equal(of(S, 'tree').length, 7); });
test('his limb of the tree is his alone, and each talent does what it says', () => {
  const all = {}; for (const k of PN.tree3.of('smith')) all[k] = PN.tree3.max(k); assert.deepEqual(PN.tree3.carried(all, 'girl'), {}); assert.equal(Object.keys(PN.tree3.carried(all, 'smith')).length, 7); assert.ok(!PN.tree3.limbs('girl').includes('smith') && !PN.tree3.limbs('smith').includes('girl'));
  const A = night({ talents: { coal: 3, steel: 3, tempo: 2, daze: 2 } }), B = night(); assert.ok(A.pour(A.p.x, A.p.y).life > B.pour(B.p.x, B.p.y).life + 2); assert.ok(A.cannonWait < B.cannonWait);
  for (const S of [A, B]) { beast(S, 40, 0); run(S, 3); } assert.ok(of(A, 'slam')[0].r > of(B, 'slam')[0].r * 1.1);
  const E = night({ talents: { encore: 1 } }); beast(E, 40, 0); run(E, 2.4); assert.equal(of(E, 'slam').length, 2, 'the ground shakes twice'); assert.ok(of(E, 'bloom').length >= 1);
  const W = night({ talents: { steps: 1 } }); W.input.x = 1; run(W, 3); assert.equal(of(W, 'pour').length, 2);
});
test('practice works for him too', () => {
  const S = night({ drill: 12 }); assert.equal(S.weapons.length, 2); beast(S, 70, 0); run(S, 0.1); assert.ok(S.cannon(0)); run(S, 0.5); assert.equal(of(S, 'splash').length, 2); S.input.x = 1; assert.ok(S.dash()); run(S, 0.3); assert.ok(S.dash(), 'twice in a row'); run(S, 0.3); assert.equal(S.dash(), false);
});
test('each of them is only offered helpers of their own', () => {
  for (const who of ['girl', 'smith']) for (let seed = 1; seed < 25; seed++) { const S = new PN.Sim3({ seed, who, main: 'fire' }); S.safe = true; S.xp = 500; for (let i = 0; i < 900 && S.phase === 'play'; i++) S.step(); assert.equal(S.phase, 'levelup'); for (const c of S.offer.cards) if (c.kind === 'sub' || c.kind === 'main') assert.equal(D.WEAPONS[c.id].hero || 'girl', who, c.id); }
});
test('the same seed gives the same night', () => { const go = () => { const S = new PN.Sim3({ seed: 11, who: 'smith' }), b = new PN.Bot3(S, 0.6, 2); for (let i = 0; i < 3600; i++) { while (S.phase !== 'play' && S.autoPick && S.autoPick()); b.step(); S.step(); S.events.length = 0; } return [S.kills, S.score, S.p.x, S.p.y, S.blooms]; }; const a = go(); assert.deepEqual(a, go()); assert.ok(a[4] > 0); });
