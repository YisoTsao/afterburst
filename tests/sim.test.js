/* node --test tests/sim.test.js */
const test = require('node:test'), assert = require('node:assert'), PN = require('./load.js');
/* An empty yard that never fills by itself */
const quiet = { id: 't', wheel: false, total: 1e6, top: 5, boss: 1, acts: [['charge']], alive: [[0, 0], [1, 0]], giants: [], mix: [[0, { little: 1 }]], goalUlt: 5, goalLoop: 3 };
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
  const S = make({}, { seed: 9 }); S.spells = { rocket: 1 }; S.gain(300); run(S, 13); const got = seen(S, 'learn'); assert.ok(S.level > 3); assert.equal(got.length, S.level - 1);
  for (let i = 0; i < 90; i++) S.improve(); for (const id in PN.SPELLS) assert.equal(S.spells[id], PN.SPELL_MAX, id); for (const id in PN.PASSIVES) assert.equal(S.pass(id), PN.PASSIVES[id], id); assert.equal(S.improve(), null);
});
/* Picks of a level: three slips, no pause */
test('a level offers three different slips; choosing one takes it', () => {
  const S = make(); S.spells = { rocket: 1 }; S.gain(S.need()); assert.equal(S.offers.length, 1); assert.equal(seen(S, 'offer').length, 1); assert.equal(seen(S, 'learn').length, 0);
  const o = S.offers[0].options.slice(); assert.equal(o.length, 3); assert.equal(new Set(o).size, 3); assert.equal(S.choose(3), false); assert.equal(S.choose(-1), false); const was = S.spells[o[2]] || S.pass(o[2]);
  assert.equal(S.choose(2), true); assert.equal(S.spells[o[2]] || S.pass(o[2]), was + 1); assert.equal(seen(S, 'learn')[0].id, o[2]); assert.equal(S.offers.length, 0); assert.equal(S.choose(0), false);
});
test('a slip left alone for six seconds takes what the old automatic rule would have, while play goes on', () => {
  for (let seed = 1; seed < 30; seed++) {
    const [a, b] = [0, 1].map(() => { const S = make({}, { seed }); S.spells = { rocket: 2, bee: 1 }; if (seed % 3 === 0) S.p.hp = 30; return S; }); const id = b.improve();
    a.gain(a.need()); assert.equal(a.offers[0].options[a.offers[0].auto], id); if (seed % 3 === 0) assert.equal(id, 'charm'); const x = a.p.x; run(a, 5.9, 1, 0); assert.ok(a.p.x > x + 400); assert.equal(seen(a, 'learn').length, 0); run(a, 0.2); assert.deepEqual(seen(a, 'learn').map((e) => e.id), [id]);
  }
});
test('at most two sets wait; further levels choose for themselves, and free gifts never ask', () => {
  const S = make(); S.spells = { rocket: 1 }; for (let i = 0; i < 5; i++) S.gain(S.need() - S.xp); assert.equal(S.level, 6); assert.equal(S.offers.length, 2); assert.equal(seen(S, 'offer').length, 2); assert.equal(seen(S, 'learn').length, 3); run(S, 6.1); assert.equal(S.offers.length, 1); run(S, 6.1); assert.equal(S.offers.length, 0); assert.equal(seen(S, 'learn').length, 5);
  const g = new PN.Sim(Object.assign({}, quiet, { gift: 4 }), { seed: 3 }); assert.equal(g.offers.length, 0); assert.equal(seen(g, 'offer').length, 0); assert.equal(seen(g, 'learn').length, 4);
});
test('no slip ever offers what is already full; with nothing left a level heals instead', () => {
  const S = make(); for (const id in PN.SPELLS) S.spells[id] = PN.SPELL_MAX; for (const id in PN.PASSIVES) S.passives[id] = PN.PASSIVES[id]; S.p.hp = 40; S.gain(S.need()); assert.equal(S.offers.length, 0); assert.equal(S.p.hp, 65);
  S.passives.power--; S.p.hp = 40; S.gain(S.need() * 2.3); assert.ok(S.offers.length >= 1); assert.deepEqual(S.offers[0].options, ['power']); S.choose(0); assert.equal(S.offers.length, 0); assert.equal(S.pass('power'), PN.PASSIVES.power); assert.ok(S.p.hp > 40);
  for (let seed = 1; seed < 40; seed++) { const q = make({}, { seed }); q.spells = { rocket: 1 }; for (let i = 0; i < 60; i++) { q.gain(q.need()); q.choose(i % 3) || q.choose(0); for (const id in q.spells) assert.ok(q.spells[id] <= PN.SPELL_MAX, id); for (const id in q.passives) assert.ok(q.passives[id] <= PN.PASSIVES[id], id); for (const o of q.offers) assert.equal(new Set(o.options).size, o.options.length); } }
});
/* Standing still, and running */
const ringed = () => { const S = make(); S.p.inv = 1e9; for (let i = 0; i < 36; i++) still(S, 'little', S.p.x + Math.cos(i) * 60, S.p.y + Math.sin(i) * 60); return S; };
test('standing still in a crowd gets her surrounded; half a second of running ends it', () => {
  const S = ringed(); run(S, 1.9, 0, 0); assert.equal(S.surrounded, false); run(S, 0.7, 0, 0); assert.equal(S.surrounded, true); assert.deepEqual(seen(S, 'surrounded').map((e) => e.on), [true]);
  run(S, 0.3, 1, 0); assert.equal(S.surrounded, true); run(S, 0.4, 1, 0); assert.equal(S.surrounded, false); assert.deepEqual(seen(S, 'surrounded').map((e) => e.on), [true, false]); assert.equal(S.heat, 1);
  const R = ringed(); for (let i = 0; i < 40; i++) run(R, 0.1, i % 2 ? 1 : -1, 0); assert.equal(R.surrounded, false); const E = make(); run(E, 5, 0, 0); assert.equal(E.surrounded, false);
});
test('while surrounded nothing regrows, safety is shorter, the shove is smaller and the wheel burns down', () => {
  const S = ringed(); S.p.hp = 50; run(S, 3, 0, 0); assert.ok(S.surrounded); const hp = S.p.hp; run(S, 2, 0, 0); assert.equal(S.p.hp, hp); assert.ok(S.heat < 1); S.take('charm'); assert.equal(S.p.hp, hp + 45);
  const far = still(S, 'little', S.p.x + 88, S.p.y); S.rebuild(); S.p.inv = 0; S.hurt(5); assert.equal(S.p.inv, 0.45); assert.equal(far.kx, 0);
  const F = make(), near = still(F, 'little', F.p.x + 88, F.p.y); F.rebuild(); F.p.hp = 50; F.hurt(5); assert.equal(F.p.inv, 0.65); assert.ok(near.kx > 0); run(F, 2, 0, 0); assert.ok(F.p.hp > 45);
});
test('running pulls coins from further away than standing', () => {
  const S = make(); run(S, 1, 0, 0); const still = S.reach; run(S, 1, 1, 0); const fast = S.reach; assert.ok(Math.abs(still - 48) < 1e-9 && Math.abs(fast - 120) < 1e-9, `${still} ${fast}`);
  const got = (x) => { const q = make(); run(q, 0.5, x, 0); q.drop('coin', q.p.x, q.p.y + 100, 1); q.picks[0].age = 1; run(q, 0.1, x, 0); return q.picks.length === 0 || q.picks[0].pull > 0; }; assert.equal(got(0), false); assert.equal(got(1), true);
});
test('a peach waits on the ground until she needs it', () => {
  const S = make(); S.drop('peach', 20, 0, 12); run(S, 2, 0, 0); assert.equal(S.picks.length, 1); S.p.hp = 86; run(S, 0.5, 0, 0); assert.equal(S.picks.length, 1); S.p.hp = 80; run(S, 1, 0, 0); assert.equal(S.picks.length, 0); assert.ok(S.p.hp > 91);
  S.drop('coin', 20, 0, 1); run(S, 1, 0, 0); assert.equal(S.coins, 1); assert.equal(S.purse, 0);
});
/* Landmarks */
const night = (id, end) => { const S = new PN.Sim(PN.stage(id), { seed: 8 }), b = new PN.Bot(S, 0.8, 2), log = []; let left = S.left; while (S.state === 'play' && S.t < 400 && !end(S)) { S.p.hp = S.p.max; b.step(1 / 60); const roar = S.boss && S.boss.mode === 'roar'; S.step(1 / 60); if (!roar && S.round === 1) assert.ok(S.left <= left, `${S.t} ${left} ${S.left}`); left = S.left; for (const e of S.events) log.push(Object.assign({ at: S.t, u: S.progress, round: S.round, sent: S.sent, n: S.foes.length }, e)); S.events.length = 0; } return { S, log }; };
test('each landmark comes exactly once, warnings come before what they warn of, and the count never climbs', () => {
  const { S, log } = night('s1', () => false), at = (t) => log.filter((e) => e.t === t); assert.equal(S.state, 'won'); assert.deepEqual(at('landmark').map((e) => e.kind), ['rain', 'squad', 'relics']); [0.25, 0.5, 0.75].forEach((u, i) => assert.ok(Math.abs(at('landmark')[i].u - u) < 0.03));
  assert.equal(at('giantwarn').length, 1); assert.equal(at('giant').length, 1); assert.ok(Math.abs(at('giant')[0].at - at('giantwarn')[0].at - 3) < 0.05); assert.equal(at('bosswarn').length, 1); assert.equal(at('boss').length, 1); assert.ok(at('bosswarn')[0].at < at('boss')[0].at); assert.equal(S.kills, S.stage.total);
});
test('rain lies out of reach, the squad counts as arrivals, and the yard is ready again', () => {
  const S = make({ relic: ['drum'], events: [], mix: [[0, { little: 1 }], [0.3, { little: 1, fat: 0.01 }]] }); S.landmark('rain'); assert.equal(S.picks.filter((c) => c.kind === 'coin').length, 24); assert.equal(S.picks.filter((c) => c.kind === 'peach').length, 1); for (const c of S.picks) { const d = Math.hypot(c.x, c.y); assert.ok(d > 299 && d < 501, d); }
  const left = S.left, sent = S.sent; S.foeLevel = 5; S.landmark('squad'); assert.equal(S.foes.length, 40); assert.equal(S.sent, sent + 40); assert.equal(S.left, left); for (const e of S.foes) assert.ok(e.type === 'fat' && e.lv >= 6 && e.lv <= 7); S.rebuild(); S.hurtFoe(S.foes[0], 1e9, 0, 0, 0, 'rocket'); assert.ok(S.picks.length >= 29);
  for (const q of S.relics) q.cd = 20; S.landmark('relics'); assert.ok(S.relics.every((q) => q.cd === 0)); assert.equal(seen(S, 'relicready').length, 2);
});
test('an endless night brings its landmarks again every round', () => { const { log } = night('sky', (S) => S.round > 2 || S.t > 390); for (const r of [1, 2]) assert.deepEqual(log.filter((e) => e.t === 'landmark' && e.round === r).map((e) => e.kind), ['rain', 'squad', 'relics'], 'round ' + r); });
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
test('a boss roar keeps the count honest and the stage intact', () => { const st = Object.assign({}, quiet, { acts: [['roar']] }), S = new PN.Sim(st, { seed: 3 }); S.spells = {}; S.callBoss(); S.p.inv = 1e9; const left = S.left; run(S, 6); assert.equal(S.stage, st); assert.ok(S.foes.length > 20); assert.ok(S.left <= left + 60); });
test('a boss in mid-air cannot be hit', () => { const S = make(); S.callBoss(); S.boss.air = 0.5; S.rebuild(); const hp = S.boss.hp; S.blast(S.boss.x, S.boss.y, 50, 5, 0, 'bomb'); assert.equal(S.boss.hp, hp); });
test('the same seed plays the same night', () => { const go = () => { const S = new PN.Sim(PN.stage('s1'), { seed: 12 }), b = new PN.Bot(S, 0.7, 4); run(S, 0); for (let i = 0; i < 1200; i++) { b.step(1 / 60); S.step(1 / 60); } return [S.kills, S.score, S.p.x.toFixed(4)]; }; assert.deepEqual(go(), go()); });
test('every word exists in both languages', () => {
  const zh = PN.STR.zh, en = PN.STR.en; assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
  for (const [o, ks] of [[PN.TRACKS, ['t_', 'td_']], [PN.PETS, ['p_', 'pd_']], [PN.OUTFITS, ['o_', 'od_']], [PN.RELICS, ['r_', 'new_r_']]]) for (const id in o) for (const k of ks) assert.ok(zh[k + id], k + id);
  for (const id in PN.PASSIVES) assert.ok(zh['v_' + id], id); for (const id in PN.SPELLS) if (PN.SPELLS[id].n) assert.ok(zh['n_' + id], id); for (const k in PN.GOALS) for (const q of ['g_', 'gb_', 'seal_']) assert.ok(zh[q + k], k); for (const k of PN.SURPRISES) for (const q of ['u_', 'ub_']) assert.ok(zh[q + k], k); for (const k in PN.PAIRS) for (const q of ['c_', 'c1_', 'c2_', 'cd_']) assert.ok(zh[q + k], k); for (const k in PN.FATES) for (const q of ['f_', 'fu_', 'fd_']) assert.ok(zh[q + k], k); for (const s of PN.STAGES) for (const q of ['rage_', 'rageb_']) assert.ok(zh[q + s.trick], s.id); for (const e of PN.STAGES[0].events) for (const k of ['m_', 'mb_']) assert.ok(zh[k + e[1]], e[1]);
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

/* ---- what each night asks for ---- */
const go = (S, q, sec) => { S.p.x = q[0]; S.p.y = q[1]; run(S, sec || 0.05); };
test('the chair walks only beside her, and pays out at the fourth stop', () => {
  const S = make({ goal: 'escort' }), g = S.goal, x = g.x, y = g.y; S.p.x = x + 500; S.p.y = y; run(S, 3); assert.equal(g.x, x); assert.equal(g.y, y);
  for (let i = 0; i < 6000 && !g.done; i++) { S.p.x = g.x; S.p.y = g.y - 40; S.step(1 / 60); } assert.ok(g.done); assert.equal(seen(S, 'goaldone').length, 1); assert.ok(S.purse >= 40);
});
test('four fires must burn together, and each goes out when left alone', () => {
  const S = make({ goal: 'lamps' }), g = S.goal; for (const q of g.lamps) go(S, [q.x, q.y]); assert.equal(g.lit, 4); S.p.x = 0; S.p.y = 0; run(S, 40); assert.equal(g.lit, 0); assert.ok(g.n > 15 && !g.done, g.n); assert.equal(seen(S, 'lampout').length, 4);
  for (let i = 0; i < 40 && !g.done; i++) for (const q of g.lamps) go(S, [q.x, q.y], 0.5); assert.ok(g.done);
});
test('ingots go to the altar, five at most, and a blow shakes one loose', () => {
  const S = make({ goal: 'gold' }), g = S.goal; for (let i = 0; i < 400 && g.carry < 5; i++) go(S, [g.items[0].x, g.items[0].y], 0.6); assert.equal(g.carry, 5); assert.ok(S.burden < 1); S.p.inv = 0; S.hurt(5); assert.equal(g.carry, 4); go(S, [0, 0]); assert.equal(g.n, 4); assert.equal(g.carry, 0);
});
test('a lantern figure drawn to its end clears what stands inside', () => { const S = make({ goal: 'figure' }), g = S.goal; field(S, 120, 200); S.p.inv = 1e9; for (const q of PN.FIGURES[0]) go(S, q); assert.equal(g.n, 1); assert.ok(seen(S, 'figure')[0].n > 60); });
test('a night with a task has four seals, and the task is never needed to win', () => { const S = make({ goal: 'gold' }); assert.equal(S.seals().length, 4); assert.equal(S.seals()[3], false); assert.equal(make().seals().length, 3); });
test('each fortune stick gives one thing and takes another', () => {
  const at = (fate) => make({}, { fate }), P = make(); assert.ok(at('wind').speed > P.speed && at('wind').p.max < P.p.max); assert.ok(at('dark').chargeMax < P.chargeMax); assert.ok(still(at('pupil'), 'giant', 0, 0).lv > still(P, 'giant', 0, 0).lv); for (const id in PN.FATES) assert.equal(at(id).fateId, id); assert.equal(new Set(PN.drawFates(Math.random)).size, 3);
});
test('two spells of rank three make their couplet once', () => { for (const id in PN.PAIRS) { const S = make(), [a, b] = PN.PAIRS[id]; S.spells = { [a]: 3, [b]: 2 }; S.match(); assert.ok(!S.paired(id)); S.spells[b] = 3; S.match(); S.match(); assert.ok(S.paired(id)); assert.equal(seen(S, 'pair').length, 1); field(S, 200, 260); run(S, 9); assert.ok(S.kills > 5, id); } });
test('one keg sets off the next', () => { const S = make(); for (let i = 0; i < 6; i++) still(S, 'bang', 300 + i * 50, 300); S.hurtFoe(S.foes[0], 1e6, 0, 0, 0, 'bomb'); run(S, 3); assert.equal(S.kills, 6); assert.equal(S.bestChain, 6); });
test('the golden shell shrugs off spells and cracks at the third blow of her own', () => {
  const S = make({ trick: 'gold', acts: [['charge'], ['charge']] }); S.callBoss(); const e = S.boss; S.hurtFoe(e, e.top * 9, 0, 0, 0, 'bomb'); assert.equal(e.armour, 3); e.guard = 0; const hp = e.hp; S.hurtFoe(e, 100, 0, 0, 0, 'bomb'); assert.ok(hp - e.hp < 20); for (let i = 0; i < 3; i++) { S.p.inv = 1e9; S.hurtFoe(e, 1, 0, 0, 0, 'string'); run(S, 0.8); } assert.equal(e.armour, 0); assert.equal(seen(S, 'shellbreak').length, 1);
});
test('every surprise runs its course, and the count of the night still adds up', () => {
  for (const k of PN.SURPRISES) { const S = make({ total: 4000 }); S.p.inv = 1e9; S.surprise(k); run(S, 12); assert.equal(S.sent - S.kills, S.foes.filter((e) => !e.dead).length, k); if (k === 'fever') assert.ok(S.fever <= 0); else assert.ok(S.sent > 0, k); }
});
/* The great Nian in three acts */
const duel = (moves, act) => { const S = make({ acts: [moves, moves, moves] }); S.callBoss(); const e = S.boss; e.x = S.p.x + 260; e.y = S.p.y; for (const q of e.segs) { q.x = e.x; q.y = e.y; } e.act = act || 1; e.mt = 0; S.p.max = S.p.hp = 1e6; return S; };
test('no blow skips an act: each one stops at its mark, cannot be hurt while it changes, and only the last ends it', () => {
  const S = make({ acts: [['charge'], ['ring'], ['rain']], trick: 'ring' }); S.callBoss(); const e = S.boss; S.p.inv = 1e9;
  for (const [i, at] of PN.BOSS.at.entries()) { S.hurtFoe(e, 1e9, 0, 0, 0, 'ult'); assert.equal(e.hp, e.top * at); assert.equal(e.act, i + 2); S.hurtFoe(e, 1e9, 0, 0, 0, 'ult'); assert.equal(e.hp, e.top * at); run(S, PN.BOSS.shift + 0.1); }
  assert.deepEqual(seen(S, 'rage').map((q) => q.kind), ['ring', 'last']); S.hurtFoe(e, 1e9, 0, 0, 0, 'ult'); assert.equal(S.boss, null); assert.equal(S.zones.length + S.blobs.length, 0);
});
test('out of breath it takes about four times as much as on its feet', () => { const hit = (mode) => { const S = make({ acts: [['charge']] }); S.callBoss(); const e = S.boss, hp = e.hp; e.mode = mode; S.hurtFoe(e, 10, 0, 0, 0, 'bomb'); return hp - e.hp; }; const k = hit('dizzy') / hit('roam'); assert.ok(k > 3.5 && k < 5, k); });
test('every move of every night runs its course and leaves the boss open; each has a name on screen', () => {
  const all = new Set(); for (const id in PN.ACTS) for (const act of PN.ACTS[id]) for (const m of act) all.add(m); assert.ok(all.size > 10);
  for (const m of all) for (const act of [1, 3]) { const S = duel([m], act); S.boss.chain = 0; S.p.inv = 1e9; let open = false; for (let i = 0; i < 60 * 14 && !open; i++) { S.step(1 / 60); open = S.boss.mode === 'dizzy'; assert.ok(Number.isFinite(S.boss.x + S.p.x)); } assert.ok(open, m + ' act ' + act); assert.ok(PN.STR.zh['mv_' + m.split(':')[0]], m); }
  for (const s of PN.STAGES) assert.equal(new PN.Sim(s, { seed: 1 }).acts.length, 3, s.id);
});
test('every mark on the ground is seen for a second before it hurts, and stepping off it is enough', () => {
  for (const stay of [true, false]) { const S = make(); S.callBoss(); const e = S.boss; e.x = 600; e.mode = 'dizzy'; e.mt = 1e9; S.zones.push({ k: 'disc', x: 0, y: 0, r: 72, t: 0, dur: 1.05 }, { k: 'lane', x: -300, y: 0, ax: 1, ay: 0, L: 640, w: 66, t: 0, dur: 1.1 }); run(S, 0.95, 0, stay ? 0 : 1); assert.equal(S.p.hp, 100); run(S, 0.3, 0, stay ? 0 : 1); assert.equal(S.p.hp < 100, stay); assert.equal(S.zones.length, 0); }
});
test('the running ring is safe in its two gaps and can be dashed through', () => {
  const go = (gap, dash) => { const S = make(); S.callBoss(); const e = S.boss; e.x = -260; e.y = 0; e.mode = 'dizzy'; e.mt = 1e9; S.shock(e); S.zones[0].gap = gap; S.p.ax = -1; for (let i = 0; i < 90; i++) { if (dash && S.zones[0] && S.zones[0].R > 200) { S.input.x = -1; S.dash(); } S.step(1 / 60); if (dash && S.dashT <= 0 && S.p.x < -60) break; } return S.p.hp; };
  assert.equal(go(0), 100); assert.equal(go(Math.PI), 100); assert.ok(go(Math.PI / 2) < 100); assert.equal(go(Math.PI / 2, true), 100);
});
test('leading a charge into the wall ends the whole string of them', () => { const S = duel(['charge:3'], 3), e = S.boss; S.p.x = 700; S.p.y = 0; e.x = 420; e.y = 0; S.p.inv = 1e9; run(S, 2.2); assert.equal(seen(S, 'wall').length, 1); assert.equal(e.mode, 'dizzy'); });
