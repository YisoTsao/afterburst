/* The boy's rules, without a page: node --test tests/boy.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3;
const night = (o) => { const S = new PN.Sim3(Object.assign({ seed: 5, who: 'boy', empty: true }, o)); S.calm = S.safe = true; S.got = []; return S; };
const run = (S, sec) => { for (let i = 0; i < sec * 60; i++) { S.step(); S.got.push(...S.events); S.events.length = 0; } return S; };
const of = (S, t) => S.got.filter((e) => e.t === t), beast = (S, dx, dy, hp) => S.spawn('nian', S.p.x + dx, S.p.y + dy, { hp: hp || 1e6, max: hp || 1e6 });

test('there are two heroes, one girl and one boy, both open from the first night', () => { assert.deepEqual(Object.keys(D.HEROES), ['girl', 'boy']); assert.ok(PN.profile3.heroOpen('boy')); });
test('the girl is who plays when nobody is named, and nothing of his reaches her', () => {
  const S = new PN.Sim3({ seed: 5, main: 'fire', empty: true }); assert.equal(S.who, 'girl'); assert.equal(S.main.id, 'fire'); S.safe = S.calm = true; S.got = []; for (let i = 0; i < 9; i++) beast(S, 60, i * 8 - 32); S.energy = 100; run(S, 0.2); assert.ok(S.cannon()); S.ult(); run(S, 3);
  for (const t of ['brand', 'bloom', 'thrust', 'whirl', 'pearl', 'dragons']) assert.equal(of(S, t).length, 0, t);
});
test('he thrusts, thrusts, then sweeps all the way round, and the sweep sets the seals off', () => {
  const S = night(); beast(S, 40, 0); run(S, 3.4); const beats = S.got.filter((e) => e.t === 'thrust' || e.t === 'whirl').map((e) => e.t); assert.deepEqual(beats.slice(0, 4), ['thrust', 'thrust', 'whirl', 'thrust']); assert.ok(of(S, 'brand').length >= 1); assert.ok(of(S, 'bloom').length >= 1); assert.ok(S.dealt.spear > 0 && S.dealt.mark > 0);
});
test('a sealed crowd goes up like a string, and a seal that has faded does nothing', () => {
  const S = night(), n = 24; for (let i = 0; i < n; i++) S.brand(beast(S, 60 + i * 24, 0, 5)); S.hurtFoe(S.foes[0], 99, true, 'spear'); run(S, 4); assert.ok(Math.max(...of(S, 'bloom').map((e) => e.x - S.p.x)) > 400); assert.ok(S.bestRun >= 8); assert.equal(of(S, 'chainrun').length, 1);
  const L = night(); L.brand(beast(L, 400, 0)); for (let i = 0; i < (D.MARK.life + 0.2) * 60; i++) { L.foes[0].x = L.p.x + 400; L.step(); } L.got = []; L.hurtFoe(L.foes[0], 1e9, true, 'spear'); run(L, 1); assert.equal(of(L, 'bloom').length, 0);
});
test('no more bursts in one step than the rules allow, whatever the crowd', () => {
  const S = night(); for (let i = 0; i < 120; i++) S.brand(beast(S, Math.cos(i) * 60, Math.sin(i) * 60)); for (const e of S.foes) S.pop(e, 0); const q = S.seals.length; S.step(); assert.equal(q - S.seals.length, D.MARK.most);
});
test('his four keys do his own moves', () => {
  const S = night(); for (let i = 0; i < 8; i++) beast(S, 70, i * 9 - 32); run(S, 0.1); assert.ok(S.cannon(0)); run(S, 1.2); assert.equal(of(S, 'pearl').length, 1); assert.ok(S.dealt.pearl > 0); assert.ok(of(S, 'brand').length >= 5); assert.ok(S.cd.cannon > 4);
  assert.ok(S.vortex({ x: 70, y: 0 })); run(S, 0.8); assert.equal(of(S, 'clang').length, 1); assert.ok(S.dealt.pillar > 0); S.input.x = 1; assert.ok(S.dash()); run(S, 0.6); S.input.x = 0; assert.equal(of(S, 'cloudstep').length, 1); S.energy = 100; assert.ok(S.ult()); run(S, 0.5); assert.equal(of(S, 'dragons').length, 1); assert.ok(S.dealt.ult > 0); for (const t of ['cannon', 'vortex', 'dash']) assert.equal(of(S, t).length, 0, t);
});
test('awake, nine dragons come down', () => { const S = night(); Object.assign(S.main, { lv: 5, branch: 'A', fused: true, awake: true }); beast(S, 50, 0); S.energy = 100; assert.ok(S.ult()); run(S, 3); assert.equal(of(S, 'fall').length, 9); });
test('his limb of the tree is his alone, and each talent does what it says', () => {
  const X = PN.tree3, all = {}; for (const k of X.of('boy')) all[k] = X.max(k); assert.deepEqual(X.carried(all, 'girl'), {}); assert.equal(Object.keys(X.carried(all, 'boy')).length, 7); assert.ok(!X.limbs('girl').includes('boy') && !X.limbs('boy').includes('girl'));
  const A = night({ talents: { coal: 3, steel: 3, tempo: 2, daze: 2 } }), B = night(); assert.ok(A.cannonWait < B.cannonWait); for (const S of [A, B]) { beast(S, 40, 0); run(S, 3); } assert.ok(of(A, 'whirl')[0].r > of(B, 'whirl')[0].r * 1.1); assert.ok(of(A, 'bloom')[0].r > of(B, 'bloom')[0].r * 1.1);
  const E = night({ talents: { encore: 1 } }); beast(E, 40, 0); run(E, 2.4); assert.equal(of(E, 'whirl').length, 2, 'he turns twice');
  const W = night({ talents: { steps: 1 } }); for (let i = 1; i < 8; i++) beast(W, i * 40, 0); W.input.x = 1; run(W, 3); assert.ok(of(W, 'inkstep').length >= 2); assert.ok(of(W, 'brand').length >= 3);
});
test('practice works for him too', () => {
  const S = night({ drill: 12 }); assert.equal(S.weapons.length, 2); beast(S, 70, 0); run(S, 0.1); assert.ok(S.cannon(0)); run(S, 0.5); assert.equal(of(S, 'pearl').length, 2); S.input.x = 1; assert.ok(S.dash()); run(S, 0.3); assert.ok(S.dash(), 'twice in a row'); run(S, 0.3); assert.equal(S.dash(), false);
});
test('the shared weapons reach both, and nobody is offered what belongs to the other', () => {
  for (const who of ['girl', 'boy']) { const met = new Set(); for (let seed = 1; seed < 60; seed++) { const S = new PN.Sim3({ seed, who, main: 'fire' }); S.safe = true; S.xp = 500; for (let i = 0; i < 900 && S.phase === 'play'; i++) S.step(); assert.equal(S.phase, 'levelup'); for (const c of S.offer.cards) if (D.WEAPONS[c.id] && c.id !== S.main.id) { met.add(c.id); assert.ok(D.mayHold(who, c.id), who + ' ' + c.id); } } assert.ok(met.size >= 6, who + ' met only ' + [...met]); }
});
test('the same seed gives the same night', () => { const go = () => { const S = new PN.Sim3({ seed: 11, who: 'boy' }), b = new PN.Bot3(S, 0.6, 2); for (let i = 0; i < 3600; i++) { while (S.phase !== 'play' && S.autoPick && S.autoPick()); b.step(); S.step(); S.events.length = 0; } return [S.kills, S.score, S.p.x, S.p.y, S.sealed]; }; const a = go(); assert.deepEqual(a, go()); assert.ok(a[4] > 0); });
