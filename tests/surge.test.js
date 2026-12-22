/* V2.1 acceptance rows from section 8 that can be checked without a phone. node --test tests/surge.test.js */
const test = require('node:test'), assert = require('node:assert/strict');
const AB = require('./load.js'), C = AB.SURGE, R = AB.R_WINDOW, T = C.tune, HZ = 60;

/* An empty 1-3 arena: no spawns, no photons, so each case controls everything. */
const arena = (opts, id) => { const S = new AB.SurgeSim(id || '1-3', Object.assign({ seed: 7 }, opts)); S.spawner.warns = []; S.spawner.step = () => {}; S.refill = () => {}; S.photons = []; S.foes = []; S.events = []; return S; };
const pane = (S, ring, n) => S.win.panes[S.win.start[ring] + n - 1];          // E02 = pane(S, 2, 2), M03 = pane(S, 1, 3)
const foe = (S, type, x, y, still) => { const e = S.addFoe({ type, x, y }); if (still !== false) e.pace = 0; return e; };
const at = (S, type, p) => foe(S, type, p.cx, p.cy);
const steps = (S, n) => { for (let i = 0; i < n; i++) S.step(); };
/* Moves the finger along points, one sample per step. */
const drag = (S, pts, up) => { S.input('down', S.now + 1, pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { S.input('move', S.now + 8, p[0], p[1]); S.step(); } if (up) { const l = pts[pts.length - 1]; S.input('up', S.now + 8, l[0], l[1]); S.step(); } };
const count = (S, t) => S.events.filter((e) => e.t === t).length;

test('連滑: ten seconds without lifting keeps hurting; a moth dies at zero energy', () => {
  const S = arena(); S.energy = 0; const hits = [];
  S.input('down', S.now + 1, 0, -200);
  for (let i = 0; i < 600; i++) {
    if (i % 60 === 0) foe(S, 'moth', 60, -200);
    S.input('move', S.now + 8, 100 * Math.sin(i / 8), -200); S.photons = []; S.step(); if (S.events.some((e) => e.t === 'kill')) hits.push(i); S.events.length = 0;
  }
  assert.equal(S.stats.strokes, 1); assert.equal(S.energy, 0); assert.equal(S.stats.kills, 10); assert.ok(hits[hits.length - 1] > 540);
});
test('防掛機: holding still for 3 s never attacks, and jitter below the threshold never fires', () => {
  const S = arena(); const e = foe(S, 'invader', 0, -200);
  S.input('down', S.now + 1, 0, -200); steps(S, 180); assert.equal(S.stats.sweeps, 0); assert.equal(e.hp, 100);
  for (let i = 0; i < 180; i++) { S.input('move', S.now + 8, (i % 2 ? 1 : -1) * S.px, -200); S.step(); }
  S.input('up', S.now + 8, 0, -200); S.step();
  assert.equal(S.stats.sweeps, 0); assert.equal(S.stats.beams, 0); assert.equal(e.hp, 100); assert.equal(S.energy, 30);
});
test('resting 120 ms clears distance below the threshold', () => {
  const S = arena(); S.input('down', S.now + 1, 0, -200);
  for (let i = 1; i <= 4; i++) { S.input('move', S.now + 8, i * 6 * S.px, -200); S.step(); steps(S, 12); } assert.equal(S.stats.sweeps, 0);
  S.input('move', S.now + 8, 33 * S.px, -200); S.step(); assert.equal(S.stats.sweeps, 1);
});
test('快速滑動: one sampling interval across three moths hits each exactly once', () => {
  const S = arena(), m = [-120, 0, 120].map((x) => foe(S, 'shell', x, -180));
  S.input('down', S.now + 1, -200, -180); S.step(); S.input('move', S.now + 8, 200, -180); S.step();
  assert.equal(S.stats.sweeps, 1); assert.deepEqual(m.map((e) => e.hp), [120, 120, 120]);
});
test('a foe moving across the path during the step is still hit', () => {
  const S = arena(), e = foe(S, 'invader', 0, -230, false); const walk = S.walk; S.walk = (o) => { o.y = o === e ? -130 : o.y; o.dx = 0; o.dy = 1; };
  S.input('down', S.now + 1, -60, -180); S.input('move', S.now + 16, 60, -180); S.step(); S.walk = walk; assert.equal(e.hp, 40);
});
test('sweeps are at least 100 ms apart and a foe is hurt at most every 200 ms', () => {
  const S = arena(), e = foe(S, 'shell', 0, -200); e.hp = 1e6; const sw = [], hit = [];
  S.input('down', S.now + 1, -30, -200); for (let i = 0; i < 120; i++) { S.input('move', S.now + 8, i % 2 ? -30 : 30, -200); S.step(); for (const v of S.events) { if (v.t === 'sweep') sw.push(S.tick); if (v.t === 'hit') hit.push(S.tick); } S.events.length = 0; }
  assert.ok(sw.length >= 19 && sw.every((t, i) => !i || t - sw[i - 1] >= 6)); assert.ok(hit.length >= 9 && hit.every((t, i) => !i || t - hit[i - 1] >= 12));
});
test('能量: the worked example gives 36, then a 108 finisher; the next stroke still attacks', () => {
  const S = arena(), a = pane(S, 2, 1), b = pane(S, 2, 2); S.turnOn(a); S.turnOn(b);
  const ring = 280, ang = (d) => [Math.cos((d - 90) * Math.PI / 180) * ring, Math.sin((d - 90) * Math.PI / 180) * ring];
  S.input('down', S.now + 1, ...ang(-12)); let i = 0;        // from pane 12, through 1 and 2, into 3
  while (S.stats.sweeps < 10) { i++; S.input('move', S.now + 8, ...ang(-12 + i * 1.5)); S.step(); }
  assert.equal(S.energy, 24);
  const here = S.cur; for (let n = 0; n < 6; n++) S.addPhoton({ x: here.x, y: here.y, tx: here.x, ty: here.y, env: true });
  S.step(); assert.equal(S.energy, 36);
  S.input('up', S.now + 8, here.x, here.y); S.step();
  const beam = S.events.find((e) => e.t === 'beam'); assert.equal(beam.dmg, 108); assert.equal(S.energy, 0);
  const m = foe(S, 'moth', 0, -150); drag(S, [[-40, -150], [0, -150], [40, -150]]); assert.ok(m.dead);
});
test('full energy finisher does 184 and goes through a 180 hp shell; at most three foes', () => {
  const S = arena(), e = [-60, 0, 60, 120].map((x) => foe(S, 'shell', x, -200)); drag(S, [[-200, -200], [-180, -200], [-160, -200]]); S.energy = 130;
  S.input('up', S.now + 8, -160, -200); S.step(); assert.equal(S.events.find((v) => v.t === 'beam').dmg, 184); assert.deepEqual(e.map((x) => x.dead), [true, true, true, false]);
});
test('taps, cancels and low energy never fire and never cost finisher energy', () => {
  let S = arena(); S.input('down', S.now + 1, 0, -200); S.input('up', S.now + 5, 0, -200); S.step(); assert.equal(S.stats.beams, 0); assert.equal(S.energy, 30);
  S = arena(); drag(S, [[0, -200], [40, -200], [80, -200]]); const e = S.energy; S.input('cancel', S.now + 8); S.step(); assert.equal(S.stats.beams, 0); assert.equal(S.energy, e); assert.equal(S.stroke, null);
  S = arena(); S.energy = 12; drag(S, [[0, -200], [40, -200], [80, -200]], true); assert.equal(S.stats.beams, 0); assert.equal(S.energy, 11);
});
test('a geometry change cancels the stroke but keeps energy', () => {
  const S = arena(); drag(S, [[0, -200], [40, -200], [80, -200]]); S.input('geo', S.now + 1, 0.7); S.step(); assert.equal(S.stroke, null); assert.equal(S.energy, 29); assert.equal(S.stats.beams, 0); assert.equal(S.scale, 0.7);
});
test('lit panes refund 2, once per 3 s each, at most 4 a second, never for staying', () => {
  const S = arena(); for (let i = 1; i <= 12; i++) S.turnOn(pane(S, 2, i));
  const P = (i) => { const a = i / 60 * 2 * Math.PI; return [Math.cos(a) * 280, Math.sin(a) * 280]; }; S.input('down', S.now + 1, ...P(0)); let gain = 0;
  for (let i = 1; i <= 60; i++) { S.input('move', S.now + 8, ...P(i)); S.step(); } gain = count(S, 'gain'); assert.equal(gain, 2);
  steps(S, 120); assert.equal(count(S, 'gain'), gain);
});
test('接力: the worked example lights three panes and drops six photons', () => {
  const S = arena(); S.turnOn(pane(S, 2, 2)); S.turnOn(pane(S, 2, 3)); const lit = S.win.onCount, e4 = pane(S, 2, 4);
  for (const p of [e4, pane(S, 1, 2), pane(S, 1, 3)]) at(S, 'moth', p);
  drag(S, [[e4.cx - 5, e4.cy - 20], [e4.cx - 5, e4.cy], [e4.cx - 5, e4.cy + 10]]);
  assert.equal(S.win.onCount - lit, 3); assert.ok(pane(S, 1, 2).on && pane(S, 1, 3).on); assert.equal(S.stats.drops, 6); assert.equal(S.stats.relayKills, 2); assert.equal(S.stats.relays, 1); assert.equal(S.stats.bestSweep, 3);
});
test('relay runs across the zero angle, and waits 450 ms even after lifting', () => {
  const S = arena(); S.turnOn(pane(S, 2, 12)); S.turnOn(pane(S, 2, 11)); const e1 = pane(S, 2, 1); at(S, 'moth', e1); at(S, 'moth', pane(S, 1, 12)); at(S, 'moth', pane(S, 1, 11));
  drag(S, [[e1.cx, e1.cy - 14], [e1.cx, e1.cy], [e1.cx, e1.cy + 8]], true); assert.equal(S.stats.relayKills, 2);
  const e = foe(S, 'shell', e1.cx, e1.cy); e.hp = 1e6; drag(S, [[e1.cx, e1.cy - 14], [e1.cx, e1.cy], [e1.cx, e1.cy + 8]], true); assert.equal(S.stats.relays, 1); assert.ok(e.hp < 1e6);
});
test('閉環: three rings in a chain discharge three times, each once, and the result comes once', () => {
  const S = arena(); for (const p of S.win.panes) if (p.idx || !(p.ring >= 0)) S.turnOn(p);
  const [o, m, i] = [2, 1, 0].map((r) => pane(S, r, 1)); at(S, 'moth', o); at(S, 'moth', m); at(S, 'moth', i);
  S.relayAt = S.tick;        // keep the relay out of it: closures alone must carry the chain
  drag(S, [[o.cx, o.cy - 14], [o.cx, o.cy], [o.cx, o.cy + 8]]); steps(S, 30);
  assert.deepEqual(S.events.filter((e) => e.t === 'ring').map((e) => e.ring), [2, 1, 0]); assert.equal(S.state, 'won'); assert.equal(count(S, 'won'), 1);
});
test('closure knocks survivors outward, and losing beats winning on the same step', () => {
  const S = arena(); for (const p of S.win.panes) if (p !== pane(S, 2, 1)) S.turnOn(p); S.ringDone[0] = S.ringDone[1] = true; S.armor = 1; const o = pane(S, 2, 1); at(S, 'moth', o);
  const far = foe(S, 'shell', 0, 200); foe(S, 'moth', 0, 40); S.relayAt = S.tick; S.input('down', S.now + 1, o.cx, o.cy - 24); S.input('move', S.now + 8, o.cx, o.cy); S.step();
  assert.ok(Math.abs(far.y - (200 + T.ringKnock * R)) < 0.01); assert.equal(far.hp, 100); assert.ok(S.win.done); assert.equal(S.state, 'lost'); steps(S, 10); assert.equal(count(S, 'won') + count(S, 'lost'), 1);
});
test('容量: the 81st photon merges and keeps its energy', () => {
  const S = arena(); for (let i = 0; i < 80; i++) S.addPhoton({ x: i, y: 200, tx: i, ty: 200, env: true, life: 30 }); S.addPhoton({ x: 5, y: 200, tx: 5, ty: 200, env: false });
  assert.equal(S.photons.length, 80); assert.equal(S.photons.reduce((n, p) => n + p.energy, 0), 162); const d = S.photons.find((p) => p.double); assert.equal(d.energy, 4); assert.ok(d.life >= 240);
});
test('opening light: 24 photons in 4 arcs on two radii, spaced, clear of reactor and foes', () => {
  for (const scale of [324 / 644, 387 / 644]) for (const n of [24, 48]) { const S = new AB.SurgeSim('1-3', { seed: 3, scale, opening: n }), P = S.photons; assert.equal(P.length, n);
    assert.equal(new Set(P.map((p) => Math.hypot(p.x, p.y).toFixed(3))).size, 2); assert.ok(P.every((p) => Math.hypot(p.x, p.y) > AB.R_HUB + 20));
    let m = 1e9; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) m = Math.min(m, Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y)); assert.ok(m * scale >= 9, `gap ${m * scale}`); assert.ok(P.every((p) => S.clearOf(p.x, p.y, 0))); }
});
test('收尾: the last dark pane pulls in an outer foe the same way every time, and it lingers there', () => {
  const go = () => { const S = arena(); delete S.spawner.step; const sp = S.spawner; sp.rowAt = () => ({ until: 90, cap: 1, rate: 2, photons: [0, 0], form: 'arc', mix: { moth: 1 } });
    const p = pane(S, 0, 4); for (const q of S.win.panes) if (q !== p) S.turnOn(q); S.ringDone = [false, true, true]; const e = foe(S, 'moth', -290, 60, false), log = []; let inside = 0;
    for (let i = 0; i < 60 * 12 && S.foes.includes(e); i++) { const x = e.x, y = e.y; S.step(); assert.ok(Math.hypot(e.x - x, e.y - y) < 2, 'never teleports'); if (S.paneOf(e.x, e.y) === p) inside++; log.push(e.x.toFixed(3)); } return { log, inside, guided: S.events.filter((v) => v.t === 'guide').length }; };
  const a = go(), b = go(); assert.ok(a.guided >= 1); assert.ok(a.inside >= 75, `stayed ${a.inside} ticks`); assert.deepEqual(a.log, b.log);
});
test('with nobody to redirect, the next spawn is sent to the last dark pane', () => {
  const S = arena(); delete S.spawner.step; const p = pane(S, 0, 2); for (const q of S.win.panes) if (q !== p) S.turnOn(q); S.ringDone = [false, true, true]; let crossed = 0;
  for (let i = 0; i < 60 * 14; i++) { S.step(); S.armor = 3; if (S.foes.some((e) => S.paneOf(e.x, e.y) === p)) crossed++; } assert.ok(crossed > 75);
});
test('幀率: the same timestamped input drawn at 30, 60 and 120 Hz gives the same damage and energy', () => {
  const run = (fps) => { const S = new AB.SurgeSim('1-3', { seed: 11 }); let acc = 0, i = 0; const r = AB.makeRng(4), input = []; for (let t = 5; t < 20000; t += 8.3) { const a = t / 260, l = 170 + 110 * Math.sin(t / 700), n = Math.floor(t / 1500), w = t - n * 1500; input.push([w < 8.3 ? 'down' : w > 1400 ? 'up' : 'move', t, Math.cos(a) * l + r() * 6, Math.sin(a) * l]); }
    for (let f = 1; f <= fps * 20; f++) { const now = f * 1000 / fps; while (i < input.length && input[i][1] <= now) S.input(...input[i++]); acc += 1 / fps; while (acc >= 1 / HZ - 1e-9) { acc -= 1 / HZ; S.step(); S.events.length = 0; } } return JSON.stringify([S.tick, S.energy, S.score, S.stats, S.foes.map((e) => [e.x, e.y, e.hp])]); };
  const a = run(60); assert.equal(run(120), a); assert.equal(run(30), a);
});
test('a recorded attempt replays to the same score', () => {
  const S = new AB.SurgeSim('1-3', { seed: 21, modules: ['magnet'] }), B = new AB.SurgeBot(S, 0.8, 2); while (S.state === 'play' && S.time < 60) { B.step(1 / 60); S.step(); S.events.length = 0; }
  const Q = AB.SurgeSim.replay(JSON.parse(JSON.stringify(S.record()))); assert.equal(Q.score, S.score); assert.deepEqual(Q.stats, S.stats); assert.equal(Q.state, S.state);
});
test('leaving the disc slides along the rim; coming back does not draw a line across', () => {
  const S = arena(), e = foe(S, 'shell', 0, 0); e.x = 0; e.y = -120; e.px = 0; e.py = -120;
  drag(S, [[-200, 0], [-300, 0], [-400, 0]]); assert.ok(Math.hypot(S.cur.x, S.cur.y) <= R + 1e-6); assert.equal(S.stats.edge, 1);
  S.input('move', S.now + 8, 400, -120); S.step(); S.input('move', S.now + 8, 250, -120); S.step(); steps(S, 8); assert.equal(e.hp, 180);
  assert.ok(S.stroke); assert.equal(S.stats.strokes, 1);
});
test('wave table: caps, one swift at a time, 70 % aimed at dark panes, no spawns while the reactor is crowded', () => {
  const S = new AB.SurgeSim('1-3', { seed: 5 }); S.k.coreR = -1; let swift = 0; for (let i = 0; i < 90 * HZ; i++) { S.step(); S.events.length = 0; for (const e of S.foes) if (Math.hypot(e.x, e.y) < 120) e.dead = true; swift = Math.max(swift, S.foes.filter((e) => e.type === 'swift').length); const row = S.spawner.rowAt(S.time); if (S.time % 15 > 14) assert.ok(S.spawner.active <= Math.max(row.cap, 32)); } assert.ok(swift <= 1);
  const Q = arena(); for (let i = 0; i < 4; i++) foe(Q, 'moth', 90, i * 5); delete Q.spawner.step; Q.k.coreR = -1; steps(Q, 120); assert.equal(Q.spawner.active, 4);
  const W = arena(); for (const p of W.win.panes) if (p.idx * (p.ring ? 1 : 2) >= 4) W.turnOn(p); let dark = 0; const row = { form: 'arc', mix: { moth: 1 } }; W.spawner.i = 0; for (let i = 0; i < 1000; i++) if (W.spawner.laneDark(W.spawner.unit(row).a)) dark++; assert.ok(dark > 700, `dark ${dark}`);
});
test('swift warns 0.7 s at 0.45R, then dashes; one hit cancels it', () => {
  const S = arena(), e = foe(S, 'swift', 0, -T.warnTime - 0.46 * R, false); let t = 0; while (e.mode !== 2 && t++ < 300) S.step(); const y = e.y; S.step(); assert.ok(Math.abs(e.y - y - 0.32 * R / 60) < 0.01);
  drag(S, [[e.x - 20, e.y], [e.x + 20, e.y + 2]]); assert.equal(e.mode, 0); const z = e.y; S.step(); assert.ok(e.y - z < 0.13 * R / 60);
});
test('life: three hits, 0.8 s protection; the one-hit option loses at once', () => {
  let S = arena(); foe(S, 'moth', 0, -30); foe(S, 'moth', 0, 30); S.step(); assert.equal(S.armor, 2); steps(S, 49); foe(S, 'moth', 0, 30); S.step(); assert.equal(S.armor, 1);
  S = arena({ oneHit: true }); foe(S, 'moth', 0, -30); S.step(); assert.equal(S.state, 'lost');
});
test('score: combo multiplies kills only, every five kills, up to 5x; a reactor hit resets it', () => {
  const S = arena(), atk = S.attack(), n = []; for (const p of S.win.panes) p.on = true; for (let i = 0; i < 30; i++) { const e = foe(S, 'moth', 0, -200), was = S.score; S.damage(e, 60, atk, 'sweep'); n.push(S.score - was); } assert.deepEqual([n[0], n[4], n[5], n[10], n[29]], [100, 100, 200, 300, 500]);
  foe(S, 'moth', 0, -30); S.step(); assert.equal(S.mult, 1);
});
test('modules change exactly what they say', () => {
  const k = (m) => AB.surgeTune([m]); assert.equal(k('longwave').relayMax, 6); assert.equal(k('hammer').relayDamage, 100); assert.equal(k('magnet').envLife, 6);
  assert.ok(Math.abs(arena({ modules: ['magnet'] }).pickupRadius / arena().pickupRadius - 1.4) < 1e-9);
  assert.equal(arena({ modules: ['focus'] }).beamDamage(130), 244); assert.equal(arena({ modules: ['reflux'] }).beamDamage(130), 147);
  const S = arena({ modules: ['reflux'] }); drag(S, [[0, -200], [40, -200]]); S.energy = 50; S.input('up', S.now + 8, 60, -200); S.step(); assert.equal(S.energy, 12);
});
test('closed loop is off by default; switched on it spends 40 and hurts what it encloses, once', () => {
  for (const loop of [false, true]) { const S = arena({ loop }), e = foe(S, 'invader', 0, -180), c = []; S.energy = 100; for (let i = 0; i <= 24; i++) { const a = i / 24 * 2 * Math.PI; c.push([Math.cos(a) * 130, -180 + Math.sin(a) * 130]); } drag(S, c.map((p) => S.onDisc(...p))); assert.equal(S.stats.loops, loop ? 1 : 0); assert.equal(e.hp, loop ? 40 : 100); }
});
test('run: three levels, seeded drafts of three, exclusive modules, practice kept apart, old save untouched', () => {
  AB.save.data.levels = { '1-1': { stars: [true, false, false], best: 5 } }; const a = new AB.SurgeRun(99), b = new AB.SurgeRun(99);
  assert.deepEqual(a.draft().map((m) => m.id), b.draft().map((m) => m.id)); assert.equal(a.draft().length, 3);
  a.take('longwave'); for (let s = 0; s < 60; s++) { const r = new AB.SurgeRun(s, { modules: ['longwave'] }); assert.ok(r.draft().every((m) => m.id !== 'hammer' && m.id !== 'longwave')); }
  const win = (r, score) => { const S = r.start(0.5); S.state = 'won'; S.endedAt = 10; S.score = score; return r.finish(S); };
  assert.equal(win(a, 1000).over, false); a.next(); assert.equal(AB.SurgeRun.saved().i, 1); assert.deepEqual(AB.SurgeRun.saved().modules, ['longwave']); win(a, 2000); a.next(); const end = win(a, 3000); assert.ok(end.over); assert.equal(end.total, 6000); assert.equal(AB.SurgeRun.saved(), null);
  win(AB.SurgeRun.practice(2, 5), 9999); const board = AB.surgeSave.board; assert.equal(board.run, 6000); assert.equal(board.practice['1-3'], 9999); assert.equal(AB.save.data.levels['1-1'].best, 5);
});
test('1-1 starts with 12 lit panes and no finished ring', () => { const S = new AB.SurgeSim('1-1', { seed: 1 }); assert.equal(S.win.onCount, 12); S.closures(S.attack()); assert.deepEqual(S.ringDone, [false, false, false]); });
test('stress: 32 foes and 80 photons for 90 s stay under 2 ms a step', () => {
  const S = arena(); S.k.coreR = -1; const r = AB.makeRng(2); let worst = 0, sum = 0; S.input('down', S.now + 1, 0, -200);
  for (let i = 0; i < 90 * HZ; i++) { while (S.foes.length < 32) { const a = r() * 7; foe(S, 'moth', Math.cos(a) * 280, Math.sin(a) * 280, false); } while (S.photons.length < 80) { const x = r.range(-200, 200), y = r.range(-200, 200); S.addPhoton({ x, y, tx: x, ty: y, env: true }); } S.state = 'play'; S.input('move', S.now + 8, Math.cos(i / 9) * 230, Math.sin(i / 7) * 230); const t = process.hrtime.bigint(); S.step(); const ms = Number(process.hrtime.bigint() - t) / 1e6; sum += ms; worst = Math.max(worst, ms); S.events.length = 0; S.foes = S.foes.filter((e) => Math.hypot(e.x, e.y) > 60); }
  assert.ok(sum / 5400 < 2, `mean ${sum / 5400} ms, worst ${worst}`);
});
