/* The four beasts: each has a job of its own, one more thing at level 3 and another at 5, and a part in the ultimate. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3;
const night = (id, lv, o) => new PN.Sim3(Object.assign({ seed: 5, main: 'fire', map: 'temple', empty: true, pet: id ? { id, lv } : null }, o)), IDS = ['lion', 'phoenix', 'tortoise', 'qilin'];
const go = (S, sec) => { for (let i = 0; i < sec * 60; i++) S.step(); }, seen = (S, t) => S.events.filter((e) => e.t === t).length, far = (S, type, x, y, o) => { const e = S.spawn(type, x, y, Object.assign({ hp: 1e6, max: 1e6, still: true }, o)); S.rebuild(); return e; };

test('every list has a value for each of the five levels, and no level is weaker than the one before', () => {
  for (const id of IDS) { const T = D.PETS[id], down = ['every', 'full', 'grow'], walk = (o, path) => { for (const k in o) { const v = o[k]; if (Array.isArray(v)) { assert.equal(v.length, 5, path + k); for (let i = 1; i < 5; i++) assert.ok(down.includes(k) ? v[i] <= v[i - 1] : v[i] >= v[i - 1], `${path}${k} ${i + 1}`); } else if (v && typeof v === 'object') walk(v, path + k + '.'); } }; walk(Object.fromEntries(Object.keys(T).map((k) => [k, T[k]])), id + '.'); }
});
test('the words hung on a beast never cover its numbers, in either language', () => {
  for (const lang of ['zh', 'en']) { PN.lang = lang; for (const id of IDS) { const T = D.PETS[id]; for (const k of ['name', 'say', 'num', 'three', 'five', 'ult', 'did']) assert.equal(typeof T[k], 'string', lang + id + k); assert.equal(typeof T.join, 'object'); } } PN.lang = 'zh';
});
test('without a beast nothing of it happens', () => { const S = night(null); far(S, 'nian', 60, 60); S.energy = 200; S.ult(); go(S, 2); assert.equal(S.events.filter((e) => /^pet/.test(e.t)).length, 0); assert.equal(S.omened({ id: 1 }), 1); S.p.hp = 1; S.p.inv = 0; S.hurt(50, 'nian'); assert.equal(S.p.hp, 0); });

test('lion: full of coins it brings up a chest, a big one at level 5, and pays a little more for each bag', () => {
  for (const [lv, big] of [[1, false], [5, true]]) { const S = night('lion', lv), T = D.PETS.lion, n = T.full[lv - 1]; for (let i = 0; i < n; i++) S.bags.push({ x: S.pet.x, y: S.pet.y + 60, t: 1, n: 10 }); S.p.x += 90; go(S, 0.05); const c0 = S.coins; go(S, 1); assert.equal(seen(S, 'petchest'), 1); assert.equal(S.events.find((e) => e.t === 'chestfall').big, big); assert.ok(S.coins + c0 >= n * 10); assert.equal(S.petDid.chest, 1); }
});
test('lion: goes for the beast that carries a chest first, and jumps once, twice, three times', () => {
  const S = night('lion', 1); for (let i = 0; i < 8; i++) far(S, 'nian', S.p.x - 120 + i * 3, S.p.y); const e = far(S, 'elite', S.p.x + 150, S.p.y, { chest: true }); S.spots.at = -1; S.pet.cd = 0; S.step(); assert.equal(Math.round(S.pet.tx), Math.round(e.x));
  for (const [lv, n] of [[1, 1], [2, 1], [3, 2], [5, 3]]) { const S = night('lion', lv); for (const x of [-120, 0, 120]) for (let i = 0; i < 5; i++) far(S, 'nian', S.p.x + x + i, S.p.y - 90); S.pet.cd = 0; S.spots.at = -1; go(S, 1.3); assert.equal(seen(S, 'petland'), n, 'level ' + lv); }
});
test('phoenix: lifts her up once, twice at level 5, before the practice does', () => {
  for (const [lv, n] of [[1, 1], [4, 1], [5, 2]]) { const S = night('phoenix', lv, { drill: 12 }); for (let i = 0; i < n; i++) { S.p.inv = 0; S.hurt(1e4, 'nian'); assert.equal(S.p.hp, Math.round(S.p.max * D.PETS.phoenix.rise[lv - 1])); assert.ok(!S.stood); } S.p.inv = 0; S.hurt(1e4, 'nian'); assert.ok(S.stood && S.p.hp > 0); S.p.inv = 0; S.hurt(1e4, 'nian'); assert.equal(S.p.hp, 0); assert.equal(S.petDid.rise, n); }
});
test('phoenix: what stands on its burning ground is hurt, and from level 3 it dives', () => {
  for (const [lv, dives] of [[2, false], [3, true]]) { const S = night('phoenix', lv), e = far(S, 'nian', S.p.x + 120, S.p.y); go(S, 9); assert.ok(S.ash.length > 0); assert.ok(e.hp < e.max); assert.equal(seen(S, 'petdive') > 0, dives); assert.ok(!S.pet.dive || S.pet.dive.kind === 'bird'); }
});
test('tortoise: as many shells as its level says, each takes one blow whole and grows back', () => {
  for (const [lv, n] of [[1, 1], [3, 2], [5, 3]]) { const S = night('tortoise', lv), T = D.PETS.tortoise; go(S, 0.1); for (let i = 0; i < n; i++) { S.shellT = 0; S.step(); } S.shellT = 99; assert.equal(S.shell, n); const hp = S.p.hp; for (let i = 0; i < n; i++) { S.p.inv = 0; S.hurt(30, 'nian'); } assert.equal(S.p.hp, hp); assert.equal(S.shell, 0); S.p.inv = 0; S.hurt(30, 'nian'); assert.equal(S.p.hp, hp - 30); S.shellT = Math.min(S.shellT, T.grow[lv - 1]); go(S, T.grow[lv - 1] + 0.1); assert.ok(S.shell >= 1); }
});
test('qilin: what it has marked is hurt more by everything, and the king comes first', () => {
  const S = night('qilin', 5); S.rng = () => 0.99; const e = far(S, 'elite', S.p.x + 60, S.p.y), o = far(S, 'elite', S.p.x - 900, S.p.y); S.mark(e, D.PETS.qilin); S.hurtFoe(e, 100, false, 'fire'); S.hurtFoe(o, 100, false, 'fire'); assert.equal(e.max - e.hp, Math.round(100 * (1 + D.PETS.qilin.omen[4]))); assert.equal(o.max - o.hp, 100);
  const Q = night('qilin', 1); far(Q, 'elite', Q.p.x + 30, Q.p.y); const g = far(Q, 'giant', Q.p.x + 120, Q.p.y, { kind: 'lion', wait: 99, age: 0 }); assert.equal(Q.prey(400)[0], g); Q.omens.set(g.id, Q.t - 1); assert.equal(Q.omened(g), 1, 'a mark runs out');
});
test('each does its part in the ultimate of either hero', () => {
  for (const who of ['girl', 'smith']) for (const id of IDS) { const S = night(id, 5, { who, main: who === 'smith' ? 'hammer' : 'fire' }); for (let i = 0; i < 12; i++) far(S, 'nian', S.p.x + 60 + i * 2, S.p.y + i); S.energy = 200; assert.ok(S.ult(), who + id); go(S, 0.7); assert.equal(seen(S, 'petjoin'), 1); assert.ok(seen(S, { lion: 'petland', phoenix: 'petash', tortoise: 'petdome', qilin: 'petsky' }[id]) > 0, who + id); }
  const S = night('tortoise', 1); far(S, 'nian', S.p.x + 60, S.p.y); S.energy = 200; S.ult(); const hp = S.p.hp; for (let i = 0; i < 20; i++) { S.p.inv = 0; S.hurt(20, 'nian'); } assert.equal(S.p.hp, hp); assert.equal(S.shell, 1, 'nothing breaks under the dome');
});
test('the same seed gives the same night with each of them', () => {
  for (const id of IDS) { const run = () => { const S = night(id, 5, { empty: false, seed: 31 }), B = new PN.Bot3(S, 0.7, 3); for (let i = 0; i < 60 * 40 && !['won', 'lost'].includes(S.phase); i++) { B.step(); S.step(); S.events.length = 0; } return JSON.stringify(S.digest()); }; assert.equal(run(), run(), id); }
});
