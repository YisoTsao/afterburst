'use strict';
/* The climb to the first giant: a tide without steps, a present before it, and giants each harder than the one before */
const test = require('node:test'), assert = require('node:assert'), PN = require('./v3load.js'), D = PN.D3;
const night = (o) => { const S = new PN.Sim3(Object.assign({ seed: 6, noLamps: true }, o)); S.safe = S.calm = true; return S; }, to = (S, t, f) => { while (S.t < t) { S.step(); if (f) for (const e of S.events) f(e, S); S.events.length = 0; } };

test('the tide climbs without a step between two waves, and stands at its number in the middle of each', () => {
  const S = night(); let was = S.tide(D.CROWD.least), jump = 0; for (let w = 1; w < 7; w++) { S.wave = w; for (let t = 0; t <= D.WAVE_T; t += 0.25) { S.waveT = t; const n = S.tide(D.CROWD.least); jump = Math.max(jump, Math.abs(n - was)); was = n; if (t === D.WAVE_T / 2) assert.equal(n, D.CROWD.least[w - 1]); } }
  assert.ok(jump < 1.01, 'largest step in a quarter second ' + jump); S.wave = 7; S.waveT = 1; assert.equal(S.tide(D.CROWD.least), D.CROWD.least[6]);
});
test('in the fifteen seconds before the first giant the street fills evenly', () => {
  const T = night(); T.stepWeapons = () => {}; const n = []; for (let t = 45; t <= 60; t += 3) { to(T, t); n.push(T.tide(D.CROWD.least)); } for (let i = 1; i < n.length; i++) assert.ok(n[i] > n[i - 1] && n[i] - n[i - 1] < 10, n.join(' '));
});
test('one chest falls beside her before the first giant, and something she holds is stronger when it comes', () => {
  for (const seed of [6, 7, 8]) {
    const S = night({ seed }); S.noToys = true; let gift = 0, giant = 0, more = 0; S.kill = ((k) => function (e, by) { e.chest = false; return k.call(this, e, by); })(S.kill);   // no chest but the present
    const sum = () => S.weapons.reduce((a, w) => a + w.lv, 0) + Object.values(S.passives).reduce((a, b) => a + b, 0); const before = sum(); to(S, 62, (e) => { if (e.t === 'gift') gift = S.t; if (e.t === 'giant') { giant = S.t; more = sum(); } });
    assert.ok(Math.abs(giant - gift - D.GIFT.before) < 0.1, `${gift} ${giant}`); assert.equal(more, before + D.STEP * D.GIFT.n); to(S, 200, (e) => { if (e.t === 'gift') gift = -1; }); assert.ok(gift > 0, 'only once');
  }
});
test('each giant is harder than the one before, and the first walks slower', () => {
  const [a, b, c] = ['lion', 'drum', 'wind'].map((k) => D.GIANTS[k]); assert.ok(a.hp < b.hp && b.hp < c.hp && a.pace < b.pace && b.pace < c.pace);
  const gone = (k) => { const S = new PN.Sim3({ seed: 3, empty: true }); S.safe = S.calm = true; S.stepWeapons = () => {}; const e = S.callGiant(k); e.x = 300; e.y = S.p.y; e.wait = 99; const x = e.x; for (let i = 0; i < 60; i++) S.step(); return x - e.x; };
  assert.ok(Math.abs(gone('lion') / gone('drum') - a.pace / b.pace) < 0.02);
});
test('a crowd comes on as a front: nobody stalls, and no square holds half the street', () => {
  const S = night({ seed: 9 }); S.noToys = true; S.stepWeapons = () => {}; S.stepHands = () => {}; S.p.y = D.YARD.h - 5; to(S, 20); const a = new Map(S.foes.filter((e) => Math.hypot(e.x - S.p.x, e.y - S.p.y) > 170).map((e) => [e.id, Math.hypot(e.x - S.p.x, e.y - S.p.y)])); assert.ok(a.size > 10); to(S, 22);
  for (const e of S.foes) if (a.has(e.id)) assert.ok(a.get(e.id) - Math.hypot(e.x - S.p.x, e.y - S.p.y) > D.FOES[e.type].speed * 2 * 0.6, 'stalled');
  const m = new Map(); for (const e of S.foes) { const k = Math.round(e.x / 40) + ',' + Math.round(e.y / 40); m.set(k, (m.get(k) || 0) + 1); } assert.ok(Math.max(...m.values()) < 26, 'fullest ' + Math.max(...m.values()));
});
test('every beast has one name, and the lines about it take it from there', () => {
for (const lang of ['zh', 'en']) { const W = PN.STR3[lang]; for (const k of ['nian', 'quick', 'elite', 'lion', 'drum', 'wind', 'king']) assert.ok(W.names[k], lang + k); assert.equal(new Set(Object.values(W.names)).size, Object.keys(W.names).length, 'no two share one'); assert.ok(W.ui.tip_lion.includes('{n}') && W.ui.flee.includes('{n}') && W.ui.comes.includes('{n}')); }
});
