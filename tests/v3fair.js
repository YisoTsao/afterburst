/* Is the road as hard for 小梅 as for 小龍? Every way of setting out plays the same nights: same seeds, same levels, same growth.
   node tests/v3fair.js [seeds] [levels 1-5] [bot skills] [weapons]      node tests/v3fair.js 4 1,2,3,4,5 0.35,0.55 fire,charm,spear
   A "level" here is one of the five of a street; each seed is played on all three streets.
   GROW=walk (default): what somebody has who plays this far (D.BALANCE.road). GROW=none: nothing bought. ROOT=<folder>: play another checkout. OUT=<file>: one line of JSON a night.
   SET='{"hero":{"boy":{"hurt":1.1}}}' lays numbers over D.BALANCE, to try them out.
   won: nights won. bled: share of her whole health lost a minute (healing not counted). low: the least health while it lasted. king: seconds to fell him. fell: in which wave the lost ones ended.
   Nights that differ by chance swing a lot: with 72 on a side, a gap under 15 points may be luck. */
'use strict';
const { Worker, isMainThread, parentPort } = require('node:worker_threads'), os = require('node:os'), path = require('node:path'), fs = require('node:fs');
const [, , seeds = 2, tiers = '1,2,3,4,5', skills = '0.35,0.55', mains = 'fire,charm,spear'] = process.argv, MAPS = ['temple', 'market', 'river'];
if (isMainThread) {
  const jobs = [], got = []; for (const k of skills.split(',')) for (const t of tiers.split(',')) for (let i = 0; i < +seeds; i++) for (const map of MAPS) for (const main of mains.split(',')) jobs.push({ k: +k, t: t - 1, i, map, main });
  const mean = (R, k) => (R.length ? R.reduce((n, r) => n + r[k], 0) / R.length : NaN), f = (v, n = 0) => (isNaN(v) ? '-' : v.toFixed(n));
  const line = (name, R) => { const L = R.filter((r) => !r.won), K = R.filter((r) => r.king), by = {}; for (const r of L) by[r.by] = (by[r.by] || 0) + 1; console.log(name.padEnd(22), String(R.length).padStart(4), (f(mean(R, 'won') * 100) + '%').padStart(5), (f(mean(R, 'bled') * 100) + '%').padStart(5), (f(mean(R, 'low') * 100) + '%').padStart(5), f(mean(R, 'kpm')).padStart(6), f(mean(R, 'level'), 1).padStart(6), f(mean(K, 'king')).padStart(5), '  ' + L.map((r) => r.wave).sort().join(''), Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => k + n).join(' ')); };
  const report = () => {
    if (process.env.OUT) fs.writeFileSync(process.env.OUT, got.map((r) => JSON.stringify(r)).join('\n') + '\n');
    console.log('                     nights  won  bled   low  kills  level  king  fell');
    for (const k of skills.split(',')) { for (const t of tiers.split(',')) for (const m of mains.split(',')) line(`bot ${k} level ${t} ${m}`, got.filter((r) => r.k === +k && r.t === t - 1 && r.main === m)); }
    console.log('all together'); for (const k of skills.split(',')) for (const m of mains.split(',')) line(`bot ${k} ${m}`, got.filter((r) => r.k === +k && r.main === m));
  };
  let next = 0, live = 0; for (let i = 0; i < Math.min(jobs.length, os.cpus().length); i++) { const w = new Worker(__filename); live++; const give = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.terminate(); if (!--live) report(); } }; w.on('message', (r) => { got.push(r); give(); }); w.on('error', (e) => { throw e; }); give(); }
} else {
  const PN = require(path.join(process.env.ROOT ? path.resolve(process.env.ROOT) : path.join(__dirname, '..'), 'tests/v3load.js')), D = PN.D3, sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const lay = (to, from) => { for (const k in from) if (from[k] && typeof from[k] === 'object' && !Array.isArray(from[k])) lay(to[k] = to[k] || {}, from[k]); else to[k] = from[k]; }; if (process.env.SET) lay(D.BALANCE = D.BALANCE || {}, JSON.parse(process.env.SET)); if (process.env.RAW) new Function('D', 'PN', process.env.RAW)(D, PN);
  /* What is bought by the time somebody gets to each of the five: steps of practice, stars, coins put into the hero's own limb, the beast's level */
  const ROAD = (D.BALANCE && D.BALANCE.road) || { drill: [0, 5, 8, 10, 12], stars: [0, 1, 2, 3, 4], limb: [0, 0, 800, 1700, 2600], pet: [0, 0, 0, 1, 3], room: [3, 4, 5, 5, 5] };
  const limb = (who, purse) => { const have = {}, X = PN.tree3, L = X.limbs(who), ids = Object.keys(D.TALENTS).filter((k) => L.includes(D.TALENTS[k].limb)); for (let go = true; go;) { go = false; for (const id of ids) if (!X.barred(have, id, purse)) { purse -= D.TALENTS[id].cost[have[id] || 0]; have[id] = (have[id] || 0) + 1; go = true; break; } } return have; };
  parentPort.on('message', (j) => {
    const who = j.main === 'spear' ? 'boy' : 'girl', bare = process.env.GROW === 'none', at = (k) => (bare ? 0 : ROAD[k][j.t]), S = new PN.Sim3({ seed: 300 + j.i * 37 + j.t * 5 + j.map.length, main: j.main, who, map: j.map, tier: j.t, drill: at('drill'), stars: Object.fromEntries(D.STARRED.map((k) => [k, at('stars')])), talents: limb(who, at('limb')), pet: at('pet') ? { id: 'lion', lv: at('pet') } : null, room: ROAD.room[j.t], noLamps: !j.t, owned: j.t ? null : ['fire', 'charm', 'cracker', 'coin', 'spear'], novice: !j.t && j.map === 'temple' }), B = new PN.Bot3(S, j.k, 11 + j.i, true); let n = 0, low = 1, came = 0, king = 0;
    while (S.t < 700 && S.phase !== 'won' && S.phase !== 'lost' && n++ < 90000) { B.step(); S.step(); S.events.length = 0; low = Math.min(low, S.p.hp / S.p.max); if (S.king && !came) came = S.t; if (S.kingDown && !king) king = S.t - came; }
    parentPort.postMessage({ ...j, won: S.phase === 'won' ? 1 : 0, end: S.t, bled: sum(S.took) / S.p.max / S.t * 60, low, kpm: S.kills / S.t * 60, level: S.level, king, wave: S.wave, by: S.killer || '', took: S.took, dealt: S.dealt });
  });
}
