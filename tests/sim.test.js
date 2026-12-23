const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const AB = require('./load.js');
const DT = 1 / 60, level = (id) => AB.LEVELS.find((l) => l.id === id);
const run = (S, sec, each) => { for (let i = 0; i < sec * 60; i++) { if (each) each(S, i); S.step(DT); } };

test('every pane contains its own centre, for all three designs', () => {
  for (const d of ['petal', 'facet', 'swirl']) { const w = new AB.Rosette(d); for (const p of w.panes) assert.equal(w.paneAt(p.cx, p.cy), p, `${d} pane ${p.id}`); }
});
const quiet = (id, seed) => { const S = new AB.Sim(level(id), { seed: seed || 1, skipTutorial: true }); S.photons = []; S.cores = []; S.coreT = S.streamT = S.trickleT = S.eventT = 1e9; S.dir.step = S.addCoreRandom = () => {}; return S; };
const foe = (S, type, x, y, c) => { const e = S.dir.put(type, x, y, c); e.speed = 0; return e; };
test('the first charge lights a pane, the next gilds it; moths cannot darken gold', () => {
  const w = new AB.Rosette('petal'), a = w.panes[0], b = w.panes[1];
  assert.equal(w.light(a, 1), 'lit'); assert.equal(w.light(a, 1.3), 'locked'); assert.equal(w.darken(a), false);
  w.light(b, 1); assert.equal(w.darken(b), true); assert.equal(w.onCount, 1);
});
test('one kill runs through a whole line of foes, and the chain pays when it burns out', () => {
  const S = quiet('1-2'), row = Array.from({ length: 8 }, (_, i) => foe(S, 'husk', -280 + i * 80, 200, 0));
  S.kill(row[0]); run(S, 2.5);
  const paid = S.events.find((e) => e.t === 'settle');
  assert.equal(S.stats.kills, 8); assert.equal(S.bestChain, 8); assert.equal(paid.n, 8); assert.equal(paid.pts, 25 * 64);
});
test('a gap wider than the burst stops the chain', () => {
  const S = quiet('1-2'), a = foe(S, 'husk', -200, 200, 0); foe(S, 'husk', 0, 200, 0); S.kill(a); run(S, 1); assert.equal(S.stats.kills, 1);
});
test('each colour bursts in its own shape', () => {
  const at = (c) => { const S = quiet('1-2'); for (const [x, y] of [[0, 180], [80, 180], [160, 180], [240, 180], [0, 260]]) foe(S, 'husk', x, y, 0); return S.reach({ x: -80, y: 180, color: c, power: 1 }, (e) => !e.dead); };
  assert.deepEqual([at(0).shape, at(0).hits.length], ['round', 1]);
  assert.deepEqual([at(1).shape, at(1).hits.length], ['fork', 2]);
  assert.deepEqual([at(2).shape, at(2).hits.length], ['beam', 3]);
});
test('the preview matches what the release does to a still crowd', () => {
  const S = quiet('1-2'); for (let i = 0; i < 6; i++) foe(S, 'husk', -40 + i * 62, 210, 0);
  S.burst(-240, 150, 70, 0, 0, 10, 9); S.pointer('down', -240, 150); run(S, 0.9);
  assert.equal(S.plan().n, 6); S.pointer('up', -240, 150); run(S, 3); assert.equal(S.stats.kills, 6);
});
test('letting go without a flick still throws at the nearest group', () => {
  const S = quiet('1-2'); foe(S, 'husk', 100, 200, 0); foe(S, 'husk', -300, -100, 0); S.burst(-60, 200, 50, 2, 0, 10, 9);
  S.pointer('down', -60, 200); run(S, 0.8); S.events.length = 0; S.pointer('up', -60, 200);
  const f = S.events.find((e) => e.t === 'fling'); assert.equal(f.weapon, 'blue'); assert.ok(Math.abs(f.dir) < 0.1); assert.equal(S.held, 0);
});
test('a flick overrides the automatic aim', () => {
  const S = quiet('1-2'); foe(S, 'husk', 100, 200, 0); foe(S, 'husk', -300, 200, 0); S.burst(-60, 200, 50, 2, 0, 10, 9); S.pointer('down', -60, 200); run(S, 0.8);
  for (let i = 1; i <= 6; i++) { S.pointer('move', -60 - i * 12, 200); S.step(DT); }
  S.events.length = 0; S.pointer('up', -132, 200); assert.ok(Math.abs(Math.abs(S.events.find((e) => e.t === 'fling').dir) - Math.PI) < 0.1);
});
test('Daybreak sweeps every foe in the window, with or without light in hand', () => {
  const S = quiet('1-2'); for (let i = 0; i < 10; i++) foe(S, 'husk', Math.cos(i * 0.628) * 260, Math.sin(i * 0.628) * 260, i % 3);
  S.dawnM = 1; S.pointer('down', 0, -200); S.pointer('up', 0, -200); assert.equal(S.dawnM, 1, 'a tap keeps it'); S.pointer('down', 0, -200); run(S, 0.4); S.pointer('up', 0, -200); run(S, 3); assert.equal(S.stats.kills, 10); assert.equal(S.stats.dawns, 1);
});
test('mirror guards turn light from the front, but not explosions', () => {
  const S = quiet('2-3'), e = foe(S, 'mirror', 200, 0, 0); e.a = Math.PI; const hp = e.hp;
  assert.equal(S.damage(e, 2, 0, 0, { x: 150, y: 0, vx: 500, vy: 0, color: 0 }), false); assert.equal(e.hp, hp);
  S.explode({ x: 150, y: 0, color: 0, power: 1, link: 1 }); assert.ok(e.hp < hp);
});
test('touching a foe while gathering breaks half the ring', () => {
  const S = new AB.Sim(level('1-2'), { seed: 2 });
  S.photons = []; S.cores = []; S.burst(-150, 0, 60, 0, 0, 20, 9); S.pointer('down', -150, 0); run(S, 1);
  const before = S.held; S.dir.put('husk', -150, 5, 0); S.step(DT);
  assert.equal(S.stats.breaks, 1); assert.ok(S.held <= before * 0.55);
});
test('held count always matches held photons', () => {
  const S = new AB.Sim(level('3-3'), { seed: 4 }), bot = new AB.Bot(S, 0.6, 9); S.immortal = true;
  run(S, 40, (s) => { bot.step(DT); s.events.length = 0; if (s.draftDue && !s.cur.down) s.takeUpgrade(s.draftCards()[0].id);
    const h = s.photons.filter((p) => p.state === 'held'); assert.equal(h.length, s.held); assert.equal(s.colors.reduce((a, b) => a + b), s.held); });
});
test('lighting the whole window wins; three hits lose', () => {
  const S = new AB.Sim(level('1-2'), { seed: 1 }); for (const p of S.win.panes) S.win.light(p, 3); S.bestChain = 12; S.step(DT); assert.equal(S.state, 'won'); assert.deepEqual(S.stars(), [true, true, true]);
  const T = new AB.Sim(level('1-2'), { seed: 1 }); for (let i = 0; i < 3; i++) { T.invuln = 0; T.hitReactor(T.dir.put('husk', 0, 0, 0)); } assert.equal(T.state, 'lost');
});
test('a boss that reaches the reactor stays in play, so the level can always end', () => {
  for (const id of ['1-4', '2-4', '3-4']) {
    const S = new AB.Sim(level(id), { seed: 1 }); S.dir.boss = S.dir.spawn(level(id).boss, 0, 60, 0); S.hitReactor(S.dir.boss);
    assert.equal(S.dir.boss.dead, false); assert.equal(S.armor, 3); S.kill(S.dir.boss, 0); assert.equal(S.state, 'won');
  }
});
test('the tutorial can be finished with tap, hold, release', () => {
  const S = new AB.Sim(level('1-1'), { seed: 3 }); run(S, 1);
  S.pointer('down', -170, -40); run(S, 0.15); S.pointer('up', -170, -40); assert.equal(S.tut.step, 1, 'a tap must not skip the hold lesson');
  run(S, 0.4); S.pointer('down', -170, -40); run(S, 2); assert.equal(S.tut.step, 2);
  S.pointer('up', -170, -40); assert.equal(S.tut.step, 3);
  run(S, 20); assert.equal(S.tut, null);
});
test('both languages define every key the game asks for', () => {
  globalThis.location = { search: '' };
  require('vm').runInThisContext(fs.readFileSync(path.join(__dirname, '../src/data/strings.js'), 'utf8'));
  assert.deepEqual(Object.keys(AB.STR.zh).sort(), Object.keys(AB.STR.en).sort());
  const need = [...AB.LEVELS.flatMap((l) => ['l' + l.id, 'b' + l.id, ...(l.teach ? ['teach_' + l.teach] : [])]), ...AB.UPGRADES.flatMap((u) => ['u_' + u.id, 'd_' + u.id]), ...AB.FORGE.flatMap((f) => ['f_' + f.id, 'fd_' + f.id]), ...AB.CODEX_ORDER.flatMap((k) => ['n_' + k, 'x_' + k])];
  for (const k of need) assert.ok(AB.STR.zh[k], k);
});

test('a fast flick throws harder than a slow drag-release, which still works', () => {
  const setup = () => { const S = quiet('1-2'); foe(S, 'bulwark', 180, 200, 2); S.burst(-60, 200, 50, 2, 0, 10, 9); S.pointer('down', -60, 200); run(S, 0.8); S.events.length = 0; return S; };
  const slow = setup(); slow.pointer('up', -60, 200);
  const slowF = slow.events.find((e) => e.t === 'fling');
  const fast = setup();
  for (let i = 1; i <= 6; i++) { fast.pointer('move', -60 + i * 22, 200); fast.step(DT); }
  fast.pointer('up', 72, 200);
  const fastF = fast.events.find((e) => e.t === 'fling');
  assert.equal(slowF.boost, 0); assert.ok(fastF.boost > 0.5, `boost ${fastF.boost}`);
  const dmg = (S) => Math.max(...S.photons.filter((p) => p.state === 'proj').map((p) => p.dmg));
  assert.ok(dmg(fast) > dmg(slow) * 1.1);
});

test('chain milestones fire once at 5, 10 and 15', () => {
  const S = quiet('1-2');
  for (let i = 0; i < 16; i++) S.addChain(1);
  assert.deepEqual(S.events.filter((e) => e.t === 'milestone').map((e) => e.n), [5, 10, 15]);
});

test('holding over empty glass says so, and tutorial light waits', () => {
  const S = quiet('1-2'); S.pointer('down', 0, -260); run(S, 0.6);
  assert.equal(S.emptyHold, true);
  assert.equal(S.events.filter((e) => e.t === 'empty').length, 1);
  const T = new AB.Sim(level('1-1'), { seed: 3 }); run(T, 0.5);
  T.pointer('down', -170, -40); run(T, 0.15); T.pointer('up', -170, -40);
  assert.equal(T.tut.step, 1);
  run(T, 4);   // dawdle: the lesson light must still be there to gather
  assert.ok(T.photons.some((p) => p.state === 'free'));
  T.pointer('down', -170, -40); run(T, 2); assert.equal(T.tut.step, 2);
});
