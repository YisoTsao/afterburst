/* node --test tests/sim.test.js */
const test = require('node:test'), assert = require('node:assert'), PN = require('./load.js');
/* An empty yard that never fills by itself */
const quiet = { id: 't', wheel: false, total: 1e6, top: 5, boss: 1, moves: ['charge'], alive: [[0, 0], [1, 0]], giants: [], mix: [[0, { little: 1 }]], goalUlt: 5, goalLoop: 3 };
const make = (o, s) => { const S = new PN.Sim(Object.assign({}, quiet, o), Object.assign({ seed: 3 }, s)); S.spells = {}; return S; };
const run = (S, sec, x, y) => { for (let i = 0; i < Math.round(sec * 60); i++) { if (x !== undefined) { S.input.x = x; S.input.y = y; } S.step(1 / 60); } };
const seen = (S, t) => S.events.filter((e) => e.t === t);
const still = (S, type, x, y, o) => S.spawn(type, x, y, Object.assign({ stun: 1e9 }, o));
const field = (S, n, r) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = 40 + (r - 40) * Math.sqrt(i / n); still(S, 'little', S.p.x + Math.cos(a) * d, S.p.y + Math.sin(a) * d); } };

test('every spell casts itself and kills, with no input at all', () => {
  for (const id in PN.SPELLS) { const S = make(); S.spells = { [id]: 3 }; field(S, 260, 260); run(S, 9); assert.ok(S.kills > 5, `${id} killed ${S.kills}`); }
});
test('every spell hits harder at rank 6 than at rank 1', () => {
  for (const id in PN.SPELLS) { const k = [1, 6].map((r) => { const S = make(); S.spells = { [id]: r }; field(S, 500, 400); run(S, 8); return S.kills; }); assert.ok(k[1] > k[0] * 1.5, `${id} ${k}`); }
});
test('nothing but the buttons sets off the four moves', () => { const S = make(); S.charge = S.chargeMax; run(S, 6, 1, 0); run(S, 6, -1, 0); assert.equal(seen(S, 'ignite').length + seen(S, 'ult').length + seen(S, 'dash').length + seen(S, 'vortex').length, 0); });
test('the string burns from her feet to the tail, then needs time to recharge', () => {
  const S = make(); run(S, 2, 1, 0); const tail = S.str.pts[0]; assert.equal(S.string(), true); run(S, 1.8, 0, 0);
  const c = seen(S, 'crack'); assert.ok(c[0].x > c[c.length - 1].x); assert.equal(seen(S, 'boom').find((e) => e.kind === 'tail').x, tail.x); assert.equal(S.burns.length, 0);
  run(S, 1, 1, 0); assert.equal(S.string(), false); run(S, 5, -1, 0); assert.equal(S.string(), true);
});
test('a loop goes off whole', () => {
  const S = make(); S.passives.long = 4; S.str.max = S.maxString(); run(S, 1, 1, 0); run(S, 1, 0, 1); run(S, 1, -1, 0); run(S, 1.15, 0, -1); assert.equal(S.str.loops.length, 1);
  for (let i = 0; i < 9; i++) still(S, 'little', S.p.x + 70 + (i % 3) * 26, 70 + ((i / 3) | 0) * 26); S.string(); run(S, 1.8, 0, 0); assert.ok(S.bestLoop >= 7, S.bestLoop);
});
test('kills charge the ultimate; it clears a crowd and she cannot be hurt while it lasts', () => {
  const S = make(); assert.equal(S.ultimate(), false); field(S, 900, 480); S.charge = S.chargeMax; assert.equal(S.ultimate(), true); S.hurt(50); assert.equal(S.p.hp, 100); run(S, 5); assert.ok(S.bestUlt > 120, S.bestUlt); assert.ok(S.bestUlt < 900);
  const b = make(); still(b, 'little', 30, 0); b.hurtFoe(b.foes[0], 1e6, 0, 0, 0, 'rocket'); assert.equal(b.charge, 1);
});
test('monsters get tougher as the night goes on', () => { const S = make(); const a = S.spawn('fat', 300, 0); S.foeLevel = 9; const b = S.spawn('fat', 300, 90); assert.ok(b.lv > a.lv && b.hp > a.hp * 3 && b.tier > a.tier); assert.ok(PN.foeHit(9) > PN.foeHit(1)); });
test('levels turn into upgrades by themselves, until all eight spells awaken', () => {
  const S = make({}, { seed: 9 }); S.spells = { rocket: 1 }; S.gain(300); const got = seen(S, 'learn'); assert.ok(S.level > 3); assert.equal(got.length, S.level - 1);
  for (let i = 0; i < 90; i++) S.improve(); for (const id in PN.SPELLS) assert.equal(S.spells[id], PN.SPELL_MAX, id); for (const id in PN.PASSIVES) assert.equal(S.pass(id), PN.PASSIVES[id], id); assert.equal(S.improve(), null);
});
test('the dash crosses a crowd unhurt, leaves fire and needs time to recharge', () => {
  const S = make(); for (let i = 0; i < 40; i++) S.spawn('little', 40 + i * 6, (i % 5) * 8 - 16, { age: 1 }); S.input.x = 1; const hp = S.p.hp; assert.ok(S.dash()); assert.ok(!S.dash()); run(S, 0.3, 1, 0); assert.ok(S.p.x > 230, S.p.x); assert.equal(S.p.hp, hp); assert.ok(S.kills > 10 && S.fires.length > 2); assert.ok(S.dashCd > 3); run(S, 5); assert.ok(S.canDash);
});
test('the whirl gathers a crowd, then bursts', () => {
  const S = make(); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 40 + i * 2.4; S.spawn('fat', 200 + Math.cos(a) * r, Math.sin(a) * r, { age: 1 }); } for (const e of S.foes) e.hp = e.max = 60; run(S, 1 / 60); const wide = () => { const w = S.whirl; return S.foes.reduce((n, e) => n + Math.hypot(e.x - w.x, e.y - w.y), 0) / S.foes.length; };
  assert.ok(S.vortex() || (S.vortexCd = 0, S.vortex())); const a = wide(); run(S, 1.6); assert.ok(wide() < a * 0.75, `${a} ${wide()}`); run(S, 1); assert.equal(seen(S, 'collapse').length, 1); assert.ok(S.kills > 20, S.kills); assert.ok(!S.canVortex);
});
test('the moves she calls grow every six levels', () => { const S = make(); assert.equal(S.mastery, 1); S.gain(5000); assert.ok(S.mastery > 1); assert.equal(seen(S, 'mastery').length > 0, true); });
test('contact hurts, then a moment of safety; no health ends the run', () => { const S = make(); S.spawn('little', 0, 0, { age: 1 }); run(S, 0.1); const hp = S.p.hp; assert.ok(hp < 100); run(S, 0.2); assert.ok(S.p.hp >= hp); S.p.inv = 0; S.hurt(999); assert.equal(S.state, 'lost'); });
test('over a thousand stand on screen in every stage', () => {
  for (const st of PN.STAGES) { const S = new PN.Sim(st, { seed: 5 }), b = new PN.Bot(S, 0.8, 2); let top = 0; while (S.t < 40) { S.p.hp = S.p.max; b.step(1 / 60); S.step(1 / 60); S.events.length = 0; if (S.tick % 30 === 0) { let n = 0; for (const e of S.foes) if (Math.abs(e.x - S.p.x) < 510 && Math.abs(e.y - S.p.y) < 510) n++; top = Math.max(top, n); } } assert.ok(top >= 1000, `${st.id} ${top}`); }
});
test('only so many dare to attack at once', () => { const S = new PN.Sim(PN.stage('s2'), { seed: 4 }); S.spells = {}; for (let i = 0; i < 1500; i++) { S.p.hp = 100; S.step(1 / 60); } const n = S.foes.filter((e) => e.bold).length; assert.ok(n <= S.quota + 30 && S.foes.length >= 1000, `${n} of ${S.foes.length}`); });
test('clearing the last monster after the boss wins; endless goes to the next round', () => {
  for (const endless of [false, true]) { const S = make({ total: 1, endless }); S.sent = 1; S.callBoss(); S.hurtFoe(S.boss, 1e9, 0, 0, 0, 'rocket'); run(S, 0.2); assert.equal(S.state, endless ? 'play' : 'won'); assert.equal(S.round, endless ? 2 : 1); }
});
test('a boss roar keeps the count honest and the stage intact', () => { const st = Object.assign({}, quiet, { moves: ['roar'] }), S = new PN.Sim(st, { seed: 3 }); S.spells = {}; S.callBoss(); S.p.inv = 1e9; const left = S.left; run(S, 6); assert.equal(S.stage, st); assert.ok(S.foes.length > 20); assert.ok(S.left <= left + 60); });
test('a boss in mid-air cannot be hit', () => { const S = make(); S.callBoss(); S.boss.air = 0.5; S.rebuild(); const hp = S.boss.hp; S.blast(S.boss.x, S.boss.y, 50, 5, 0, 'bomb'); assert.equal(S.boss.hp, hp); });
test('the same seed plays the same night', () => { const go = () => { const S = new PN.Sim(PN.stage('s1'), { seed: 12 }), b = new PN.Bot(S, 0.7, 4); run(S, 0); for (let i = 0; i < 1200; i++) { b.step(1 / 60); S.step(1 / 60); } return [S.kills, S.score, S.p.x.toFixed(4)]; }; assert.deepEqual(go(), go()); });
test('every word exists in both languages', () => {
  const zh = PN.STR.zh, en = PN.STR.en; assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
  for (const [o, ks] of [[PN.TRACKS, ['t_', 'td_']], [PN.PETS, ['p_', 'pd_']], [PN.OUTFITS, ['o_', 'od_']], [PN.RELICS, ['r_', 'new_r_']]]) for (const id in o) for (const k of ks) assert.ok(zh[k + id], k + id);
  for (const id in PN.SPELLS) for (const k of ['s_', 'd_', 'a_']) assert.ok(zh[k + id], k + id); for (const id in PN.PASSIVES) for (const k of ['s_', 'd_']) assert.ok(zh[k + id], k + id); for (const f in PN.FOES) if (f !== 'little') assert.ok(zh['new_' + f], f);
});
test('the wheel she starts with burns what it touches, shows it, and grows with her', () => {
  const S = make({ wheel: true }); field(S, 200, 160); run(S, 5); assert.ok(S.kills > 20, S.kills); assert.ok(seen(S, 'bite').length > 20); assert.equal(S.wheel.length, 6); assert.equal(new Set(S.wheel.map((o) => o.kind)).size, 3); S.level = 20; run(S, 0.1); assert.equal(S.wheel.length, 11);
});
test('touching any kind of monster costs health at once', () => { for (const k in PN.FOES) if (k !== 'boss') { const S = make(); S.spawn(k, 6, 0, { age: 1 }); run(S, 0.05); assert.ok(S.p.hp <= 93.1, k + S.p.hp); assert.equal(seen(S, 'hurt').length, 1); } });
test('each beast fights by itself, and a grown one hits harder', () => {
  for (const id in PN.PETS) { const n = [1, 10].map((lv) => { const S = make({}, { meta: { pet: { id, lv } } }); field(S, 260, 260); const all = () => S.foes.reduce((q, e) => q + e.hp, 0), was = all(); run(S, 9); return was - all(); }); assert.ok(n[0] > 800 && n[1] > n[0] * 1.5, `${id} ${n}`); }
});
test('the tortoise takes a hit for her, then has to rest', () => { const S = make({}, { meta: { pet: { id: 'tortoise', lv: 1 } } }); S.pet.guard = 0; const hp = S.p.hp; S.hurt(20); assert.equal(S.p.hp, hp); S.p.inv = 0; S.hurt(20); assert.equal(S.p.hp, hp - 20); });
test('things in the yard go off when stepped on, then rest', () => {
  for (const kind in PN.RELICS) { const S = make({ relic: [kind] }), q = S.relics[0]; assert.equal(S.relics.length, 2); S.p.x = q.x; S.p.y = q.y; run(S, 1); assert.equal(seen(S, 'relic').length, 0); S.p.x = 0; S.p.y = 0; run(S, 4); S.p.x = q.x; S.p.y = q.y; field(S, 200, 240); S.p.inv = 1e9; run(S, 4); assert.equal(seen(S, 'relic').length, 1, kind); assert.ok(S.kills > 10, `${kind} ${S.kills}`); assert.ok(q.cd > 10); }
});
test('lucky money buys training, beasts and clothes, and each one counts in the next night', () => {
  const d = { money: 100, tracks: {}, pets: { lion: 1 }, pet: 'lion', outfits: { red: true }, outfit: 'red' };
  assert.ok(PN.buy(d, 'track', 'hp')); assert.equal(d.money, 60); assert.ok(PN.buy(d, 'pet', 'lion')); assert.equal(d.pets.lion, 2); assert.ok(!PN.buy(d, 'track', 'dmg')); assert.ok(!PN.buy(d, 'pet', 'qilin')); assert.ok(!PN.buy(d, 'call', 'qilin'));
  d.money = 1e6; for (let i = 0; i < 20; i++) for (const id in PN.TRACKS) PN.buy(d, 'track', id); for (const id in PN.TRACKS) assert.equal(d.tracks[id], PN.TRACK_MAX);
  assert.ok(PN.buy(d, 'wear', 'wuxia')); const left = d.money; assert.ok(PN.buy(d, 'wear', 'red') && PN.buy(d, 'wear', 'wuxia')); assert.equal(d.money, left);
  const S = make({}, { meta: PN.meta(d) }), P = make(); assert.ok(S.p.max > P.p.max && S.power > P.power && S.haste < P.haste && S.speed > P.speed && S.chargeMax < P.chargeMax); assert.ok(PN.earn(Object.assign(S, { kills: 5000 })) > PN.earn(Object.assign(P, { kills: 5000 })));
});
test('clearing a stage brings its beast home, and old saves keep what they earned', () => {
  const store = {}, keep = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } } });
  store['pilipanian.save.v2'] = JSON.stringify({ v: 2, stages: { s1: { seals: [true, false, false], best: 5 }, s2: { seals: [true, false, false], best: 5 } }, settings: { music: 0.2 } });
  const d = PN.save.load(); assert.equal(d.money, 400); assert.equal(d.settings.music, 0.2); assert.deepEqual(Object.keys(d.pets).sort(), ['lion', 'phoenix', 'tortoise']); assert.ok(PN.save.unlocked('cai') && PN.save.unlocked('s3')); PN.save.write(); d.money = 5; PN.save.write(); assert.equal(PN.save.load().money, 5);
  d.stages.cai = { seals: [true, false, false], best: 1 }; Object.assign(PN.save.data, d); assert.deepEqual(PN.save.adopt(), ['qilin']); assert.deepEqual(PN.save.adopt(), []); PN.save.reset(); assert.equal(PN.save.data.money, 0); Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: keep });
});
