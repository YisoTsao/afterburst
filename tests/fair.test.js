/* The balance sheet and what 小梅 does by her own hand. How hard the nights really are is measured by tests/v3fair.js; here only the rules. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3, B = D.BALANCE;
const yard = (o) => { const S = new PN.Sim3(Object.assign({ seed: 5, main: 'fire', empty: true }, o)); S.calm = S.safe = true; S.stepWeapons = () => {}; return S; }, run = (S, t) => { for (let i = 0; i < t * 60; i++) S.step(); };
const beast = (S, x, y, hp = 900, type = 'nian') => S.spawn(type, S.p.x + x, S.p.y + y, { hp, max: hp, still: true });

test('the sheet names heroes and quantities that exist, and each hero gets only their own', () => {
  for (const who in B.hero) { assert.ok(D.HEROES[who]); for (const k in B.hero[who]) { assert.ok(k in D.MODS, k); assert.ok(B.hero[who][k] >= 0.8 && B.hero[who][k] <= 1.25, 'a hero is set right by more than a quarter: change what they do instead'); } }
  for (const who in D.HEROES) { const m = PN.mods3({ who }), plain = PN.mods3({}); for (const k in D.MODS) assert.ok(Math.abs(m[k] - plain[k] * (B.hero[who][k] || 1)) < 1e-9, who + k); }
  for (const k in B.road) assert.equal(B.road[k].length, D.STAGES, k);
});
test('both heroes have a limb of the same shape at the same price', () => {
  const X = PN.tree3, list = (l) => X.of(l).map((k) => { const t = D.TALENTS[k]; return [t.row, t.x, t.cost, !!t.not]; }); assert.deepEqual(list('girl'), list('boy')); assert.deepEqual(X.limbs('girl'), ['girl']); assert.deepEqual(X.limbs('boy'), ['boy']);
  for (const k of X.of('girl')) assert.ok(!X.OLD.includes(k) && !(k in X.GONE), k + ' is a name of the old tree: an old save would be paid for it and keep it');
});
test('taking one limb down leaves the other', () => {
  const P = PN.profile3, m = new Map(); P.load({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) }); P.data.coins = 1000; assert.ok(P.buy('petal') && P.buy('coal')); const c = P.data.coins; assert.equal(P.regrow('girl'), 60); assert.equal(P.data.coins, c + 60); assert.deepEqual(P.data.talents, { coal: 1 }); P.load(P.store); assert.deepEqual(P.data.talents, { coal: 1 });
  assert.deepEqual(P.ripeTabs(), [], 'nothing calls before the shelf has opened'); P.data.unlocks.push('forms'); assert.deepEqual(P.ripeTabs(), ['forms']);
});
test('she lands with a bang: strikes, pushes back, and leaves the far ones alone', () => {
  const S = yard(), near = beast(S, 95, 40), far = beast(S, 95, 140); near.still = false; S.input.x = 1; S.rebuild(); assert.ok(S.dash()); S.input.x = 0; run(S, 0.3); assert.ok(near.hp < 900); assert.ok(S.dealt.dash > 0); assert.ok(near.ky > 0 || near.y > S.p.y + 40); assert.equal(far.hp, 900);
  const Q = yard({ who: 'boy', main: 'spear' }); beast(Q, 95, 40); Q.input.x = 1; Q.dash(); run(Q, 0.3); assert.ok(!Q.dealt.dash, 'his is another');
});
test('her whirl goes off at its end and stuns all but the strong', () => {
  const S = yard(), a = beast(S, 40, 0), g = beast(S, 20, 30, 900, 'elite'); S.rebuild(); assert.ok(S.vortex({ x: 1, y: 0 })); run(S, D.VORTEX.time - 0.1); assert.equal(a.hp, 900); run(S, 0.2); assert.ok(a.hp <= 900 - B.whirl.dmg && g.hp <= 900 - B.whirl.dmg); assert.equal(a.slowBy, 0); assert.ok(!g.slow);
});
test('the sparkler reaches those her ring does not, and nobody when nobody is there', () => {
  const S = new PN.Sim3({ seed: 5, main: 'fire', empty: true }); S.calm = S.safe = true; run(S, 1); assert.equal(S.shots.length, 0); const e = beast(S, 200, 0); run(S, 1.5); assert.ok(e.hp < 900);
});
test('每個法術再放一次, and little fireworks as she walks', () => {
  const S = new PN.Sim3({ seed: 5, main: 'fire', empty: true, noSpells: false, talents: { petal: 3, sleeve: 3, powder: 3, chant: 2, hush: 2, double: 1 } }); S.calm = S.safe = true; S.level = 3; beast(S, 100, 0, 1e6); run(S, 3); assert.equal(S.casts.s_tree, 2);
  const Q = yard({ talents: { sparks: 1 } }); Q.stepWeapons = (dt) => Q.stepGirl(dt); const e = beast(Q, 100, 20, 1e6); Q.input.x = 1; run(Q, 1.3); assert.ok(e.hp === 1e6 || Q.dealt.dash > 0); run(Q, 0.1); assert.ok(Q.events.some((q) => q.t === 'burst'));
  const T = new PN.Sim3({ seed: 5, main: 'charm', empty: true, noSpells: false }); T.bagua = { t: 0, tk: 0, r: 9, dmg: 99, life: 4, tick: 1, slow: 1 }; T.s_bagua(D.SPELLS.thunder[1], 0.6, 1, {}); assert.equal(T.bagua.dmg, 99, 'the weaker circle makes the first one last, and does not take its place'); assert.ok(T.bagua.life > 4);
});
