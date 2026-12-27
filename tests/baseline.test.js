/* The original game on a fixed seed. V2 must not change it: if these numbers move, the original's rules did. */
const test = require('node:test'), assert = require('node:assert'), PN = require('./load.js');
const play = () => { const S = new PN.Sim(PN.stage('s1'), { seed: 20260101 }), B = new PN.Bot(S, 0.85, 3); for (let i = 0; i < 3600 && S.state === 'play'; i++) { B.step(1 / 60); S.step(1 / 60); S.events.length = 0; } return [S.kills, Math.round(S.p.hp * 100) / 100, S.score, S.foes.length, S.level, +S.p.x.toFixed(3), +S.p.y.toFixed(3)]; };
test('60 seconds of the first night, seed 20260101, play out as they always have', () => { const a = play(); assert.deepEqual(a, play()); assert.deepEqual(a, GOLD); });
const GOLD = [5607, 100, 320105, 984, 19, 283.242, 38.801];
