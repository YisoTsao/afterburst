const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const AB = require('./load.js');
const DT = 1 / 60, level = (id) => AB.LEVELS.find((l) => l.id === id);
const run = (S, sec, each) => { for (let i = 0; i < sec * 60; i++) { if (each) each(S, i); S.step(DT); } };

test('every pane contains its own centre, for all three designs', () => {
  for (const d of ['petal', 'facet', 'swirl']) { const w = new AB.Rosette(d); for (const p of w.panes) assert.equal(w.paneAt(p.cx, p.cy), p, `${d} pane ${p.id}`); }
});
test('matching colour locks a pane; moths cannot darken it', () => {
  const w = new AB.Rosette('petal'), a = w.panes[0], b = w.panes[1];
  assert.equal(w.light(a, a.target, 1), 'locked'); assert.equal(w.darken(a), false);
  assert.equal(w.light(b, (b.target + 1) % 3, 1), 'lit'); assert.equal(w.darken(b), true); assert.equal(w.onCount, 1);
});
test('gather then flick throws the weapon of the majority colour', () => {
  const S = new AB.Sim(level('1-2'), { seed: 1 });
  S.photons = []; S.cores = []; S.burst(-150, 0, 50, 2, 0, 20, 9);
  S.pointer('down', -150, 0); run(S, 1);
  assert.ok(S.held > 30); assert.equal(S.weapon, 'blue');
  for (let i = 1; i <= 6; i++) { S.pointer('move', -150 + i * 15, 0); S.step(DT); }
  S.events.length = 0; S.pointer('up', -50, 0);
  const f = S.events.find((e) => e.t === 'fling');
  assert.equal(f.weapon, 'blue'); assert.ok(Math.abs(f.dir) < 0.1); assert.equal(S.held, 0);
});
test('stopping briefly before letting go still counts as a flick; a slow release does not', () => {
  for (const [wait, want] of [[8, 'red'], [40, 'weak']]) {
    const S = new AB.Sim(level('1-2'), { seed: 1 }); S.photons = []; S.cores = []; S.burst(-150, 0, 50, 0, 0, 20, 9);
    S.pointer('down', -150, 0); run(S, 1);
    for (let i = 1; i <= 6; i++) { S.pointer('move', -150 + i * 18, 0); S.step(DT); }
    run(S, wait / 60); S.events.length = 0; S.pointer('up', -42, 0); assert.equal(S.events.find((e) => e.t === 'fling').weapon, want);
  }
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
  const S = new AB.Sim(level('1-2'), { seed: 1 }); for (const p of S.win.panes) S.win.light(p, p.target, 3); S.step(DT); assert.equal(S.state, 'won'); assert.deepEqual(S.stars(), [true, true, true]);
  const T = new AB.Sim(level('1-2'), { seed: 1 }); for (let i = 0; i < 3; i++) { T.invuln = 0; T.hitReactor(T.dir.put('husk', 0, 0, 0)); } assert.equal(T.state, 'lost');
});
test('a boss that reaches the reactor stays in play, so the level can always end', () => {
  for (const id of ['1-4', '2-4', '3-4']) {
    const S = new AB.Sim(level(id), { seed: 1 }); S.dir.boss = S.dir.spawn(level(id).boss, 0, 60, 0); S.hitReactor(S.dir.boss);
    assert.equal(S.dir.boss.dead, false); assert.equal(S.armor, 3); S.kill(S.dir.boss, 0); assert.equal(S.state, 'won');
  }
});
test('the tutorial can be finished with its three gestures', () => {
  const S = new AB.Sim(level('1-1'), { seed: 3 }); run(S, 1);
  S.pointer('down', -170, -40); S.pointer('up', -170, -40); assert.equal(S.tut.step, 1);
  run(S, 0.4); S.pointer('down', -170, -40); run(S, 2); assert.equal(S.tut.step, 2);
  for (let i = 1; i < 6; i++) { S.pointer('move', -170 + i * 20, -40); S.step(DT); } S.pointer('up', -50, -40); assert.equal(S.tut.step, 3);
  run(S, 20); assert.equal(S.tut, null);
});
test('both languages define every key the game asks for', () => {
  globalThis.location = { search: '' };
  require('vm').runInThisContext(fs.readFileSync(path.join(__dirname, '../src/data/strings.js'), 'utf8'));
  assert.deepEqual(Object.keys(AB.STR.zh).sort(), Object.keys(AB.STR.en).sort());
  const need = [...AB.LEVELS.flatMap((l) => ['l' + l.id, 'b' + l.id, ...(l.teach ? ['teach_' + l.teach] : [])]), ...AB.UPGRADES.flatMap((u) => ['u_' + u.id, 'd_' + u.id]), ...AB.FORGE.flatMap((f) => ['f_' + f.id, 'fd_' + f.id]), ...AB.CODEX_ORDER.flatMap((k) => ['n_' + k, 'x_' + k])];
  for (const k of need) assert.ok(AB.STR.zh[k], k);
});
