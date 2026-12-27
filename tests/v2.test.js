/* node --test tests/v2.test.js: the rules, profile and decoration of V2, and a fixed-seed baseline of the original */
const test = require('node:test'), assert = require('node:assert'), PN = require('./v2load.js'), D = PN.D2;
const yard = (main, o) => { const S = new PN.Sim2(Object.assign({ seed: 3, main, empty: true }, o)); S.calm = true; return S; };
const run = (S, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) S.step(); };
const still = (S, x, y, o) => { const e = S.spawn('nian', S.p.x + x, S.p.y + y, Object.assign({ still: true, hp: 1e5, max: 1e5 }, o)); S.rebuild(); return e; };
const levelTo = (S, n) => { S.level = n - 1; S.xp = D.need(S.level); S.calm = false; S.step(); assert.equal(S.phase, 'levelup'); };
const READY = ['fire', 'charm', 'cracker'];

/* ---- P0 ---- */
function minute(main, fx, sec = 60) { const S = new PN.Sim2({ seed: 777, main }), B = new PN.Bot2(S, 0.7, 5); while (S.t < sec && S.phase !== 'lost') { if (S.phase === 'levelup') S.choose(0); B.step(); S.step(); if (fx) { for (const e of S.events) fx.handle(e, S); fx.crowd = S.alive; fx.step(1 / 60); } S.events.length = 0; } return S.digest(); }
test('P0: the same seed and input for 60 seconds match with effects high, low and off', () => {
  for (const id of READY) { const high = new PN.Fx2(), low = new PN.Fx2(); low.drop = 4; low.calm = true; low.numbers = false; const a = minute(id, high), b = minute(id, low), c = minute(id, null); assert.deepEqual(a, b); assert.deepEqual(a, c); assert.ok(a.kills > 100, a.kills); }
});
test('P0: decoration never passes its caps and is all gone when things go quiet', () => {
  const f = new PN.Fx2(); [[50, 100], [200, 75], [500, 50], [900, 30], [1200, 15]].forEach(([n, cap]) => { f.crowd = n; for (let i = 0; i < 300; i++) { f.handle({ t: 'burst', x: i, y: 0, r: 40 }); f.handle({ t: 'kill', x: i * 70, y: 0, type: 'elite' }); f.handle({ t: 'hit', x: i * 70, y: 0, n: 5 }); } f.step(1 / 60); assert.ok(f.bits.length <= cap, `${n}: ${f.bits.length}`); assert.ok(f.blasts.length <= 3); assert.ok(f.nums.length <= 12); });
  for (let i = 0; i < 90; i++) f.step(1 / 60); assert.equal(f.live, 0);
});
test('P0: damage numbers within one square and a fifth of a second add up', () => { const f = new PN.Fx2(); f.handle({ t: 'hit', x: 10, y: 10, n: 5 }); f.handle({ t: 'hit', x: 40, y: 30, n: 7 }); assert.equal(f.nums.length, 1); assert.equal(f.nums[0].n, 12); });
test('P0: slow frames thin the decoration, steady ones bring it back', () => { const f = new PN.Fx2(); for (let i = 0; i < 5; i++) f.pace(30, 0.5); assert.equal(f.drop, 1); for (let i = 0; i < 11; i++) f.pace(60, 0.5); assert.equal(f.drop, 0); });
test('P0: a warning strikes exactly the ground it marks, once', () => {
  const hit = (h, x, y) => { const S = yard('charm'), was = S.p.hp; S.warn(Object.assign({ wait: 0.8, dmg: 20 }, h, { x: S.p.x - x, y: S.p.y - y })); run(S, 0.7); assert.equal(S.p.hp, was); run(S, 3); return S.p.hp < was; };
  const lane = { kind: 'lane', a: 0, len: 300, w: 36 }, circle = { kind: 'circle', r: 60 }; assert.equal(hit(lane, 150, 17), true); assert.equal(hit(lane, 150, 19), false); assert.equal(hit(lane, 301, 0), false); assert.equal(hit(circle, 59, 0), true); assert.equal(hit(circle, 61, 0), false);
});

/* ---- P1 ---- */
test('P1: the first attack is the chosen weapon, and only fire has a ring', () => {
  const want = { fire: 'fire', charm: 'charm', cracker: 'cracker' };
  for (const id of READY) { const S = new PN.Sim2({ seed: 11, main: id }); while (!Object.keys(S.dealt).length && S.t < 30) S.step(); assert.deepEqual(Object.keys(S.dealt), [want[id]]); assert.equal(S.weapons.length, 1); assert.equal(S.weapons[0].orbs.length, id === 'fire' ? 3 : 0); }
});
test('P1: while the night stands still, no cooldown, beast or clock moves', () => {
  for (const id of READY) { const S = new PN.Sim2({ seed: 5, main: id }), B = new PN.Bot2(S, 0.7, 2); while (S.phase === 'play') { B.step(); S.step(); } assert.equal(S.phase, 'levelup'); const a = JSON.stringify([S.digest(), S.foes.map((e) => [e.x, e.y])]); run(S, 10); assert.equal(JSON.stringify([S.digest(), S.foes.map((e) => [e.x, e.y])]), a); }
});
test('P1: a spent card cannot be taken twice', () => { const S = yard('fire'); levelTo(S, 2); const t = S.offer.id; assert.equal(S.choose(0, t), true); const w = JSON.stringify([S.weapons.map((q) => q.lv), S.passives]); assert.equal(S.choose(0, t), false); assert.equal(S.choose(1, t), false); assert.equal(JSON.stringify([S.weapons.map((q) => q.lv), S.passives]), w); });
test('P1: cards are three, never alike; early ones hold the main weapon, level 5 a helper', () => {
  for (let seed = 1; seed < 60; seed++) for (const id of READY) { const S = yard(id, { seed }); levelTo(S, 2 + seed % 3); const c = S.offer.cards; assert.equal(c.length, 3); assert.equal(new Set(c.map((q) => q.id)).size, 3); assert.ok(c.some((q) => q.kind === 'main')); const T = yard(id, { seed }); levelTo(T, 5); assert.ok(T.offer.cards.some((q) => q.kind === 'sub' && q.lv === 1)); }
});
test('P1: three redraws and two bans; the main weapon and its pair cannot be banned', () => {
  const S = yard('charm'); levelTo(S, 2); for (let i = 0; i < 3; i++) assert.equal(S.redraw(S.offer.id), true); assert.equal(S.redraw(S.offer.id), false);
  let bans = 0; for (let k = 0; k < 9 && bans < 2; k++) { const i = S.offer.cards.findIndex((c) => S.canBan(c)), c = S.offer.cards[i], keep = S.offer.cards.filter((q) => q !== c).map((q) => q.id); assert.equal(S.ban(i, S.offer.id), true); bans++; assert.ok(!S.offer.cards.some((q) => q.id === c.id)); assert.ok(keep.every((q) => S.offer.cards.some((r) => r.id === q))); }
  assert.equal(S.canBan({ kind: 'passive', id: 'luck' }), false); assert.equal(S.canBan({ kind: 'main', id: 'charm' }), false);
});
test('P1: no more than two helpers and five passives, and nothing past its top level', () => {
  for (let seed = 1; seed < 12; seed++) { const S = yard('cracker', { seed }); S.calm = false; for (let n = 0; n < 60; n++) { S.phase = 'play'; S.levelUp(); assert.equal(S.offer.cards.length, 3); S.choose(n % 3, S.offer.id); if (S.phase === 'levelup') S.phase = 'play'; } assert.ok(S.subs <= 2); assert.ok(Object.keys(S.passives).length <= D.PASSIVE_SLOTS); assert.ok(S.weapons.every((w) => w.lv <= 5)); assert.ok(Object.values(S.passives).every((v) => v <= D.PASSIVE_MAX)); }
});
test('P1: a fire spirit hits the same beast at most once in its pause', () => { const S = yard('fire'); const e = still(S, D.FIRE.R, 0); let hits = 0, last = -9; for (let i = 0; i < 600; i++) { S.events.length = 0; S.step(); if (S.events.some((q) => q.t === 'hit')) { assert.ok(S.t - last > D.FIRE.again - 0.02); last = S.t; hits++; } } assert.ok(hits > 3); void e; });
test('P1: a charm counts each beast once and stops after what it can pierce', () => { const S = yard('charm'); S.main.cd = 99; S.shoot('charm', S.p.x, S.p.y, 0, D.CHARM.speed, D.CHARM.life, 10, 1, 5, 'charm'); const a = [60, 90, 120].map((x) => still(S, x, 0)); run(S, 1); assert.deepEqual(a.map((e) => e.hp < 1e5), [true, true, false]); });
test('P1: a string of crackers lands where the crowd was, and its ring is its reach', () => { const S = yard('cracker'); const near = still(S, 120, 0), far = still(S, 0, -170); for (let i = 0; i < 6; i++) still(S, 115 + i, 4); while (!S.bombs.length) S.step(); const b = S.bombs[0], out = still(S, b.x - S.p.x + b.r + 9, b.y - S.p.y); run(S, 1); assert.ok(near.hp < 1e5); assert.equal(far.hp, 1e5); assert.equal(out.hp, 1e5); });

/* ---- the four moves and the end of a night ---- */
test('a move costs nothing unless it goes off', () => { const S = yard('fire'); assert.equal(S.cannon(), false); assert.equal(S.vortex(), false); S.energy = 100; assert.equal(S.ult(), false); assert.deepEqual([S.cd.cannon, S.cd.vortex, S.energy], [0, 0, 100]); still(S, 60, 0); assert.equal(S.cannon(), true); assert.equal(S.cannon(), false); assert.equal(S.ult(), true); assert.equal(S.energy, 0); });
test('a dash cannot be hurt while it lasts, and stays in the yard', () => { const S = yard('charm'); S.p.x = D.YARD.w - 10; S.input.x = 1; assert.equal(S.dash(), true); assert.equal(S.hurt(50), false); run(S, 0.5); assert.ok(S.p.x <= D.YARD.w); });
test('after a hit she is safe for a moment', () => { const S = yard('charm'); assert.equal(S.hurt(8), true); assert.equal(S.hurt(8), false); run(S, 0.7); assert.equal(S.hurt(8), true); });
test('losing comes before winning on the same step', () => { const S = new PN.Sim2({ seed: 1, main: 'fire' }); S.kills = D.TOTAL; S.p.hp = 0; S.step(); assert.equal(S.phase, 'lost'); });
test('the waves hold 3,000 and beasts come from outside the picture', () => { assert.equal(D.WAVES.reduce((s, w) => s + w.n, 0), 3000); const S = new PN.Sim2({ seed: 9, main: 'charm' }); let seen = 0; S.calm = S.safe = true; for (let i = 0; i < 60 * 60; i++) { const m = S.ids; S.step(); for (const e of S.foes) if (e.id > m && !e.dead && e.type && D.FOES[e.type]) { seen++; assert.ok(Math.hypot(e.x - S.p.x, e.y - S.p.y) > 170); assert.ok(Math.abs(e.x - S.cx) > 194 || Math.abs(e.y - S.cy) > 349); } S.events.length = 0; } assert.ok(seen > 100); });
test('ten nights in a row leave nothing behind', () => { for (let i = 0; i < 10; i++) { const S = new PN.Sim2({ seed: i, main: 'charm' }); assert.deepEqual([S.foes.length, S.shots.length, S.kills, S.t, S.coins, S.level], [0, 0, 0, 0, 0, 1]); const B = new PN.Bot2(S, 0.7, i); for (let k = 0; k < 1500; k++) { if (S.phase === 'levelup') S.choose(0); B.step(); S.step(); S.events.length = 0; } S.p.hp = 0; S.phase = 'play'; S.step(); assert.equal(S.phase, 'lost'); assert.ok(S.spare.shots.length < 60); } });

/* ---- profile ---- */
const box = (o) => { const m = new Map(Object.entries(o || {})); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const P = PN.profile2, V1 = 'pilipanian.save.v2';
test('a night is paid once, and a loss keeps its coins', () => { const b = box(); P.load(b); const S = new PN.Sim2({ seed: 1, main: 'fire', runId: 'a' }); S.coins = 40; S.kills = 200; S.end('lost'); assert.equal(P.settle(S), true); assert.equal(P.settle(S), false); assert.equal(P.data.coins, 40); P.load(b); assert.equal(P.data.coins, 40); assert.equal(P.settle(S), false); assert.equal(P.data.counters.kills, 200); });
test("the original's save is copied once and never touched", () => { const b = box({ [V1]: 'old' }); P.load(b); P.write(); assert.equal(b.m.get(V1), 'old'); assert.equal(b.m.get(V1 + '.before-v2'), 'old'); b.m.set(V1, 'newer'); P.load(b); assert.equal(b.m.get(V1 + '.before-v2'), 'old'); });
test('a profile that cannot be read is set aside, not lost', () => { for (const bad of ['{oops', '{"schemaVersion":99}', 'null']) { const b = box({ [P.KEY]: bad }); P.load(b); assert.equal(P.data.coins, 0); assert.equal(b.m.get(P.KEY + '.unread'), bad); } });
test('three weapons are open from the start, five are locked', () => { P.load(box()); assert.deepEqual(Object.keys(D.WEAPONS).filter((k) => P.open(k)), READY); });
