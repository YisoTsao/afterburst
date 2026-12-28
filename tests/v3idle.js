/* What standing still costs in V3, against what a bot gets for moving. Street, weapon and seeds are the same for all.
   node tests/v3idle.js [seeds] [weapons, by comma] [street] [player: both|new|old] [folder of another copy of the game, to compare]
   new: a first night, with whatever help a beginner gets. old: the same night for somebody who has cleared the street.
   TIER, FATE, BOON (see src/v3/keep.js) add what those add. Runs on every core. */
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads'), os = require('node:os'), path = require('node:path');
const [, , runs = 12, ids = 'fire', map = 'temple', who = 'old', root = path.join(__dirname, '..')] = process.argv;
const DRIVES = [['stand still', 0], ['stand still, all moves', -1], ['bot 0.1', 0.1], ['bot 0.35', 0.35], ['bot 0.55', 0.55], ['bot 0.9', 0.9]].filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').some((k) => n.includes(k)));
if (isMainThread) {
  const jobs = [], got = []; for (const fresh of who === 'both' ? [true, false] : [who === 'new']) for (const id of ids.split(',')) for (const [name, k] of DRIVES) for (let i = 0; i < +runs; i++) jobs.push({ fresh, id, name, k, seed: 101 + i * 7, bot: 11 + i });
  const med = (a) => { a = a.slice().sort((x, y) => x - y); return a.length % 2 ? a[a.length >> 1] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; }, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const report = () => {
    console.log(`${root}  ${map}  ${runs} seeds each`); console.log('player weapon   drive                    won  seconds  kills  level  lowest hp  first level  first ring  rings  coins   (medians; first level, rings and coins are means)');
    const seen = new Set(); for (const j of jobs) { const key = [j.fresh, j.id, j.name].join(); if (seen.has(key)) continue; seen.add(key); const R = got.filter((r) => r.key === key), v = (k) => med(R.map((r) => r[k])), m = (k) => mean(R.map((r) => r[k]));
      console.log((j.fresh ? 'new' : 'old').padEnd(6), j.id.padEnd(8), j.name.padEnd(23), `${R.filter((r) => r.won).length}/${R.length}`.padStart(5), v('t').toFixed(0).padStart(7), String(v('kills')).padStart(7), String(v('level')).padStart(5), (v('low').toFixed(0) + '%').padStart(9), m('first').toFixed(1).padStart(11), v('ring').toFixed(0).padStart(11), m('rings').toFixed(1).padStart(8), m('coins').toFixed(0).padStart(6)); }
  };
  let next = 0, live = 0; const n = Math.min(jobs.length, os.cpus().length); for (let i = 0; i < n; i++) { const w = new Worker(__filename, { argv: process.argv.slice(2), workerData: {} }); live++; const give = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.terminate(); if (!--live) report(); } }; w.on('message', (r) => { got.push(r); give(); }); w.on('error', (e) => { throw e; }); give(); }
} else {
  const PN = require(path.join(path.resolve(root), 'tests', 'v3load.js')), D = PN.D3;
  parentPort.on('message', (j) => {
    const E = process.env, o = { seed: j.seed, main: j.id, who: (D.WEAPONS[j.id] || {}).hero || 'girl', map, novice: j.fresh, tier: +(E.TIER || 0), fate: E.FATE || null, boon: E.BOON || null }, S = new PN.Sim3(o), B = j.k > 0 ? new PN.Bot3(S, j.k, j.bot) : null; let low = 1, ring = 999, n = 0;
    while (S.t < 600 && S.phase !== 'won' && S.phase !== 'lost' && n++ < 80000) {
      if (S.phase !== 'play' && !B) { if (S.phase === 'levelup') S.autoPick(); else if (S.phase === 'branch') S.evolve('A', S.offer.id); else if (S.phase === 'fusion') S.fuse(true, S.offer.id); else if (S.phase === 'prize') S.prize(S.offer.keys[0], S.offer.id); else if (S.phase === 'swap') S.swap(Object.keys(S.passives)[0], S.offer.id); continue; }
      if (B) B.step(); else if (j.k < 0) { S.cannon(); S.vortex(); S.ult(); } S.step(); S.events.length = 0; low = Math.min(low, Math.max(0, S.p.hp) / S.p.max); if (S.rings && ring > 998) ring = S.t;
    }
    parentPort.postMessage({ key: [j.fresh, j.id, j.name].join(), won: S.phase === 'won', t: S.t, kills: S.kills, level: S.level, low: low * 100, first: S.firstUp, ring, rings: S.rings, coins: S.coins });
  });
}
