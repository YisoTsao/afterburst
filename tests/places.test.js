/* Fifteen levels, fifteen places: node --test tests/places.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3, all = Object.keys(D.SCENES).flatMap((m) => D.SCENES[m]);
const night = (id, o) => { const s = all.find((q) => q.id === id), S = new PN.Sim3(Object.assign({ seed: 5, map: s.map, tier: s.n, noLamps: true, empty: true }, o)); S.calm = S.safe = true; S.stepWeapons = () => {}; S.got = []; return S; };
const run = (S, sec) => { for (let i = 0; i < sec * 60; i++) { S.step(); S.got.push(...S.events); S.events.length = 0; } return S; }, of = (S, t) => S.got.filter((e) => e.t === t), stand = (S, o) => { S.p.x = o.x; S.p.y = o.y; };
const beast = (S, x, y, hp) => S.spawn('nian', x, y, { hp: hp || 1e6, max: hp || 1e6 });

test('five places on each street, no two alike', () => {
  assert.equal(all.length, 15); for (const m in D.MAPS) assert.equal(D.SCENES[m].length, D.STAGES); assert.equal(new Set(all.map((s) => s.id)).size, 15);
  const print = (s) => JSON.stringify([s.solids.map((b) => [b.x, b.y, b.w, b.h]), s.things, s.zones, s.beats]); assert.equal(new Set(all.map(print)).size, 15);
  for (const l of PN.levels3()) assert.equal(new PN.Sim3({ map: l.map, tier: l.tier, empty: true }).scene, D.SCENES[l.map][l.tier]);
});
test('each has something that answers to her or moves by itself, and a name and a line in both languages', () => {
  const was = PN.lang; for (const s of all) assert.ok(s.things.length + s.beats.length + s.zones.length > 0, s.id); for (const lang of ['zh', 'en']) { PN.lang = lang; const W = PN.w3('scenes'); for (const s of all) assert.ok(W[s.id] && W[s.id].name && W[s.id].text, lang + ' ' + s.id); assert.equal(new Set(all.map((s) => W[s.id].name)).size, 15); } PN.lang = was;
});
test('everywhere one can stand can be walked to, and so can everything to step on', () => {
  for (const s of all) {
    const S = new PN.Street3(s.map, s), far = S.spread(s.start[0], s.start[1]); assert.ok(S.free(s.start[0], s.start[1], 30), s.id + ' starts inside a wall');
    for (let y = -580; y <= 580; y += 20) for (let x = -880; x <= 880; x += 20) if (S.free(x, y, 24)) assert.ok(far[S.cell(x, y)] < 1e9, `${s.id}: ${x}, ${y} is shut in`);
    for (const o of s.things) assert.ok(S.free(o.x, o.y, 22) && far[S.cell(o.x, o.y)] < 1e9 && Math.hypot(o.x - s.start[0], o.y - s.start[1]) > 50, `${s.id}: ${o.kind} at ${o.x}, ${o.y}`);
    for (const b of s.beats) for (const [x, y] of b.at || []) assert.ok(S.free(x, y, 10), `${s.id}: mark at ${x}, ${y}`);
  }
});
test('lamp triangles checked beforehand are good on every level', () => { for (const s of all) { const S = new PN.Sim3({ map: s.map, tier: s.n, empty: true }); assert.ok(s.safe.length >= 5, s.id); for (const t of s.safe) { const P = t.map(([x, y]) => ({ x, y })); assert.ok(S.goodLamps(P, P[0]), s.id + JSON.stringify(t)); } } });
test('a jar breaks once, gives a little, and half of them stand again with the next wave', () => {
  const S = night('door'), o = S.things[0], xp = S.fellXp; stand(S, o); run(S, 0.1); assert.equal(o.on, false); assert.equal(of(S, 'smash').length, 1); assert.ok(Math.abs(S.fellXp - xp - D.PLACE.jar.xp) < 1e-6); run(S, 1); assert.equal(of(S, 'smash').length, 1); for (const q of S.things) q.on = false; S.nextWave(); const n = S.things.filter((q) => q.on).length; assert.ok(n >= 4 && n < S.things.length);
});
test('the gong has to be stood on; then everything around stands still', () => {
  const S = night('opera'), o = S.things[0], e = beast(S, o.x - 120, o.y); stand(S, o); run(S, 0.2); assert.equal(of(S, 'gong').length, 0); run(S, 0.5); assert.equal(of(S, 'gong').length, 1); assert.ok(e.hp < 1e6); const x = e.x; run(S, 1); assert.ok(Math.abs(e.x - x) < 1); run(S, 5); assert.equal(of(S, 'gong').length, 1, 'then it rests');
});
test('the rack sends its shells where they stand thickest', () => { const S = night('riddle'), o = S.things[0]; stand(S, o); for (let i = 0; i < 12; i++) beast(S, o.x + 150 + i, o.y + 20, 1); run(S, 2.5); assert.equal(of(S, 'shell').length, D.PLACE.rack.n); assert.ok(S.placeKills >= 10, 'only ' + S.placeKills); });
test('a fire burns what comes near for a while', () => { const S = night('ferry'), o = S.things[0], e = beast(S, o.x + 60, o.y); stand(S, o); run(S, 1.5); assert.ok(e.hp < 1e6 && o.lit > 0); run(S, D.PLACE.fire.life + 1); assert.ok(o.lit <= 0); });
test('what the place does by itself is marked first, hurts beasts more than her, and leaves the yard of the first night alone', () => {
  for (const id of ['blaze', 'rain', 'feast', 'dark', 'quay', 'altar']) {
    const S = night(id, { empty: false }); S.stepWaves = () => {}; S.safe = false; S.p.hp = S.p.max = 9999; let marked = 0, hurt = 0; for (let i = 0; i < 60 * 60; i++) { if (i % 30 === 0) { const a = i * 0.7; if (S.foes.length < 200) beast(S, S.p.x + Math.cos(a) * 90, S.p.y + Math.sin(a) * 60, 5); } S.step(); for (const e of S.events) { if (e.t === 'warn' && e.by === 'place') { marked++; assert.ok(e.h.wait >= 1.2, id); } if (e.t === 'hurt' && e.by === 'place') { hurt++; assert.ok(marked > 0); assert.ok(e.n <= 14); } } S.events.length = 0; S.p.inv = Math.max(0, S.p.inv); }
    assert.ok(marked >= 3, id + ' marked ' + marked);
  }
  assert.equal(D.SCENES.temple[0].beats.length, 0);
});
test('ice, puddles and reeds slow the beasts; the wind carries everybody, and nobody into a wall', () => {
  const S = night('snow'), z = S.ground3[0], a = beast(S, z.x, z.y), b = beast(S, 0, 180); run(S, 0.3); assert.ok(a.slow > 0 && a.slowBy < 1); assert.ok(!(b.slow > 0)); stand(S, z); assert.ok(S.footing3 > 1);
  const W = night('reeds', { empty: false }); W.stepWaves = () => {}; const at = []; for (let i = 0; i < 60 * 30; i++) { W.step(); if (W.gale) at.push(W.p.x); assert.ok(W.street.free(W.p.x, W.p.y, 8)); W.events.length = 0; } assert.ok(at.length > 100 && Math.abs(at[at.length - 1] - at[0]) > 10);
});
test('the same seed gives the same night on every level', () => { for (const s of all.filter((q) => q.n)) { const go = () => { const S = new PN.Sim3({ seed: 3, map: s.map, tier: s.n, main: 'fire' }), b = new PN.Bot3(S, 0.6, 2); for (let i = 0; i < 900; i++) { b.step(); S.step(); S.events.length = 0; } return [S.kills, S.p.x, S.p.y, S.placeKills, S.broken]; }; assert.deepEqual(go(), go(), s.id); } });
