/* Slips of experience: what falls, what it is worth, how it comes to her, and that none of it is ever lost. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3, T = D.GEM;
D.pace(5); D.climb(2);
const yard = (o) => { const S = new PN.Sim3(Object.assign({ seed: 5, empty: true }, o)); S.calm = S.safe = true; S.stepWeapons = () => {}; return S; };
const run = (S, sec) => { for (let i = 0; i < sec * 60; i++) S.step(); }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`), lies = (S) => S.gems.reduce((n, g) => n + g.v, 0);
const fell = (S, type, x, y, part = 1) => { const e = S.spawn(type, x, y, { part }); S.kill(e, 'fire'); return S.gems[S.gems.length - 1]; };

test('every beast leaves a slip worth what it was worth before, small, and a strong one a large one', () => {
  const S = yard(); for (const [type, size] of [['nian', 0], ['quick', 0], ['elite', 2], ['giant', 2]]) { const g = fell(S, type, 400, 0); near(g.v, D.FOES[type].xp * D.GAIN); assert.equal(g.size, type === 'nian' || type === 'quick' ? (g.v >= T.sizes[0] ? 1 : 0) : size, type); }
  assert.equal(fell(S, 'nian', 400, 0, 0.3).size, 0); assert.equal(fell(S, 'elite', 400, 0, 0.3).size, 2, 'an elite that shares its worth still leaves a large one'); assert.equal(S.xp, 0, 'nothing counts before it is picked up'); near(lies(S), S.fellXp);
});
test('the magnet: outside it a slip stays for good, inside it flies to her and counts once', () => {
  const S = yard(), p = S.p, out = fell(S, 'nian', p.x + T.r + T.hop + 5, p.y), into = fell(S, 'nian', p.x - T.r + T.hop + 5, p.y), v = into.v; run(S, 3); assert.ok(S.gems.includes(out) && !S.gems.includes(into)); near(S.xp, v); assert.equal(S.ate, 1);
  run(S, 120); assert.ok(S.gems.includes(out), 'two minutes later it still lies there'); p.x += 60; run(S, 2); assert.equal(S.gems.length, 0); near(S.xp, S.fellXp); near(S.gotXp, S.fellXp);
});
test('the lucky cat widens the magnet, for slips and coins alike', () => { const S = yard(), was = S.magnet, coins = S.reach; S.passives.cat = 2; near(S.magnet, was + 2 * D.PASSIVES.cat.each); near(S.reach, coins + 2 * D.PASSIVES.cat.each); });
test('a full street folds slips together and loses nothing', () => {
  const S = yard(), r = PN.makeRng(3); S.p.x = S.p.y = 0; for (let i = 0; i < 3000; i++) { const a = r() * 6.283, d = 200 + r() * 380; fell(S, i % 40 ? 'nian' : 'elite', Math.cos(a) * d, Math.sin(a) * d, i % 3 ? 0.1 : 0.5); S.foes.length = 0; assert.ok(S.gems.length <= T.most); } near(lies(S), S.fellXp, 1e-6); assert.ok(S.gems.some((g) => g.size === 2)); assert.ok(S.gems.length > T.most * 0.9);
});
test('a new level draws in everything on the screen and leaves what lies farther off', () => {
  const S = yard(), p = S.p, a = fell(S, 'nian', p.x + 300, p.y), b = fell(S, 'nian', p.x + S.view.w + 200, p.y); S.calm = false; S.xp = D.need(1); S.step(); assert.equal(S.phase, 'levelup'); assert.equal(a.fly, true); assert.equal(b.fly, false); S.choose(S.offer.cards.findIndex((c) => c.kind === 'main'), S.offer.id); S.calm = true; run(S, 2); assert.ok(!S.gems.includes(a) && S.gems.includes(b));
});
test('a run of slips counts up, and a pause ends it', () => { const S = yard(), p = S.p; for (let i = 0; i < 5; i++) fell(S, 'nian', p.x + 50, p.y); S.events.length = 0; run(S, 1); assert.deepEqual(S.events.filter((e) => e.t === 'gem').map((e) => e.n), [1, 2, 3, 4, 5]); S.events.length = 0; fell(S, 'nian', p.x + 50, p.y); run(S, 1); assert.equal(S.events.find((e) => e.t === 'gem').n, 1); });
test('no slip ever lies where she cannot go', () => { for (const map of ['market', 'river']) { const S = yard({ map }); for (const q of S.street.solids) { const g = fell(S, 'nian', q.x, q.y); assert.ok(S.street.free(g.x, g.y, 7), map); } const g = fell(S, 'nian', 2000, -2000); assert.ok(Math.abs(g.x) <= D.YARD.w && Math.abs(g.y) <= D.YARD.h); } });
test('the ring of lamps and a bag of luck send their experience to her at once', () => { const S = yard(); S.dropGem(300, 0, 30, 2, true); assert.equal(S.gems[0].fly, true); run(S, 2); near(S.xp, 30); });
test('the same seed and the same hands still give the same night', () => { const one = () => { const S = new PN.Sim3({ seed: 77 }), B = new PN.Bot3(S, 0.6, 3); for (let i = 0; i < 60 * 50 && S.phase !== 'lost'; i++) { B.step(); S.step(); S.events.length = 0; } return [S.digest(), S.gems.length, S.ate, S.gotXp]; }; assert.deepEqual(one(), one()); });
