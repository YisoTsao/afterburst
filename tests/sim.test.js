/* node --test tests/sim.test.js */
const test = require('node:test'), assert = require('node:assert'), PN = require('./load.js');
const quiet = { id: 't', time: 1e9, boss: 50, moves: ['charge'], props: [], flow: [], set: [], goalKill: 5, goalLoop: 3 };
const make = (o, s) => new PN.Sim(Object.assign({}, quiet, o), Object.assign({ seed: 3 }, s));
const run = (S, sec, x, y) => { for (let i = 0; i < sec * 60; i++) { if (x !== undefined) { S.input.x = x; S.input.y = y; } S.step(1 / 60); } };
const seen = (S, t) => S.events.filter((e) => e.t === t);
const still = (S, type, x, y) => S.spawn(type, x, y, { stun: 99 });

test('running lays a string that stops growing at its limit', () => {
  const S = make(); run(S, 1, 1, 0); const n = S.str.pts.length; assert.ok(n > 10 && n < 20);
  run(S, 4, -1, 0); run(S, 4, 1, 0); assert.equal(S.str.pts.length, S.maxString()); assert.ok(S.str.full);
});
test('a short string cannot be lit, and stays', () => { const S = make(); run(S, 0.2, 1, 0); const n = S.str.pts.length; assert.equal(S.ignite(), false); assert.equal(S.str.pts.length, n); });
test('fire runs from the feet to the tail and ends with a boom there', () => {
  const S = make(); run(S, 2, 1, 0); const tail = S.str.pts[0]; S.events = []; S.ignite(); run(S, 1.5, 0, 0);
  const c = seen(S, 'crack'); assert.ok(c[0].x > c[c.length - 1].x); assert.ok(c[c.length - 1].r > c[0].r);
  const b = seen(S, 'boom').find((e) => e.kind === 'tail'); assert.equal(b.x, tail.x); assert.equal(S.burns.length, 0);
});
test('monsters along the string are caught; those far away are not', () => {
  const S = make(); run(S, 2, 1, 0); still(S, 'little', 200, 80); const far = still(S, 'little', 200, 400); S.ignite(); run(S, 1.5, 0, 0);
  assert.equal(S.kills, 1); assert.ok(S.foes.includes(far));
});
test('a crossed string makes a loop that catches what crackers alone cannot reach', () => {
  const S = make({}, {}); S.ranks.long = 3; S.str.max = S.maxString(); S.p.x = S.p.y = 0; S.str.pts = [];
  run(S, 1, 1, 0); run(S, 1, 0, 1); run(S, 1, -1, 0); run(S, 1.15, 0, -1); assert.equal(S.str.loops.length, 1);
  const f = still(S, 'fat', S.p.x + 115, 115); S.preview(); assert.ok(f.hot); S.ignite(); run(S, 1.5, 0, 0);
  assert.equal(S.bestLoop, 1); assert.equal(S.kills, 1);
});
test('the count shown before lighting matches what gets caught', () => {
  const S = make(); run(S, 3, 1, 0); for (let i = 0; i < 9; i++) still(S, 'little', 60 + i * 60, 60 + (i % 3) * 50); S.preview(); const n = S.count; assert.ok(n > 2); S.ignite(); run(S, 2, 0, 0); assert.equal(S.kills, n);
});
test('wet crackers stop the fire', () => { const S = make(); run(S, 2, 1, 0); const n = S.str.pts.length; S.str.pts[n >> 1].wet = true; S.events = []; S.ignite(); run(S, 1.5, 0, 0); assert.equal(seen(S, 'fizzle').length, 1); assert.ok(seen(S, 'crack').length < n); assert.ok(!seen(S, 'boom').length); });
test('a thief shortens the tail and swells', () => { const S = make(); run(S, 2, 1, 0); const n = S.str.pts.length; const e = S.spawn('thief', S.str.pts[0].x, S.str.pts[0].y); run(S, 0.5, 0, 0); assert.ok(S.str.pts.length < n && e.ate > 2); });
test('longer strings score more than the same catch in pieces', () => { const S = make(), v = (n) => { const a = S.score; S.settle({ n, x: 0, y: 0 }); return S.score - a; }; assert.ok(v(20) > 2 * v(10)); });
test('a string of twenty gives a heart back', () => { const S = make(); S.p.hp = 1; S.settle({ n: 20, x: 0, y: 0 }); assert.equal(S.p.hp, 2); });
test('touching a monster costs one heart, then a moment of safety; three ends the run', () => { const S = make(); for (const hp of [2, 1, 0]) { S.spawn('little', S.p.x, S.p.y); run(S, 0.7, 0, 0); assert.equal(S.p.hp, hp); S.foes = []; run(S, 1.5, 0, 0); } assert.equal(S.state, 'lost'); });
test('props go off once, then restock', () => { const S = make({ props: ['barrel'] }); const q = S.props[0]; S.trigger(q, { n: 0 }); assert.ok(q.cd > 0); run(S, 14); assert.ok(q.cd <= 0); });
test('beating the boss wins the stage and clears the yard', () => { const S = make(); still(S, 'little', 300, 300); S.callBoss(); S.hit(S.boss, 999, { n: 0 }, 'x', 0, 0); assert.equal(S.state, 'won'); run(S, 2); assert.equal(S.foes.length, 0); });
test('endless goes to the next round instead', () => { const S = make({ endless: true }); S.callBoss(); S.hit(S.boss, 999, { n: 0 }, 'x', 0, 0); assert.equal(S.state, 'play'); assert.equal(S.round, 2); });
test('a slam that is still in the air cannot be hit', () => { const S = make(); S.callBoss(); S.boss.air = 0.5; const hp = S.boss.hp; S.blast(S.boss.x, S.boss.y, 50, 5, { n: 0 }, 'x'); assert.equal(S.boss.hp, hp); });
test('the lessons finish and only then does the clock start', () => { const S = new PN.Sim(PN.stage('s1'), { seed: 2, teach: true }), b = new PN.Bot(S, 0.9, 1); while (S.tut && S.t < 60) { b.step(1 / 60); S.step(1 / 60); } assert.equal(S.tut, null); assert.ok(S.clock < 0.1); });
test('the same seed and input replay exactly', () => { const go = () => { const S = new PN.Sim(PN.stage('s2'), { seed: 9 }), b = new PN.Bot(S, 0.7, 4); for (let i = 0; i < 2400; i++) { b.step(1 / 60); S.step(1 / 60); } return [S.score, S.kills, S.p.x]; }; assert.deepEqual(go(), go()); });
test('every upgrade and string exists in both languages', () => { const { zh, en } = PN.STR; assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort()); for (const u of PN.UPGRADES) assert.ok(zh['u_' + u.id] && zh['d_' + u.id]); });
