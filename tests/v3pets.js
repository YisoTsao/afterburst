/* Is a beast worth bringing, and does each do its own job? The same nights with none and with each, on all three streets, with both heroes.
   node tests/v3pets.js [seeds] [tier 1-5] [levels] [bot skill]     node tests/v3pets.js 2 5 1,3,5
   lost: health lost a minute. king: seconds to fell the king. pet: its share of all damage. did: chests, times it lifted her, blows its shells took, strong ones marked. */
'use strict';
const { Worker, isMainThread, parentPort } = require('node:worker_threads'), os = require('node:os');
const [, , seeds = 1, tier = 5, levels = '1,3,5', skill = 0.55] = process.argv, IDS = ['lion', 'phoenix', 'tortoise', 'qilin'];
if (isMainThread) {
  const arms = [['', 0], ...IDS.flatMap((p) => levels.split(',').map((l) => [p, +l]))], jobs = [], got = []; let next = 0, live = 0;
  for (let i = 0; i < +seeds; i++) for (const a of arms) for (const map of ['temple', 'market', 'river']) for (const who of ['girl', 'smith']) jobs.push({ pet: a[0], lv: a[1], map, who, i });
  const report = () => { console.log(`level ${tier} of each street, bot ${skill}`); console.log('beast       nights   won  lost  king  coins  chests  pet  did'); for (const [p, l] of arms) { const R = got.filter((r) => r.pet === p && r.lv === l), m = (k, L) => (L || R).reduce((n, r) => n + r[k], 0) / ((L || R).length || 1), K = R.filter((r) => r.king); console.log((p ? p + ' ' + l : 'none').padEnd(11), String(R.length).padStart(6), (Math.round(m('won') * 100) + '%').padStart(5), m('lost').toFixed(0).padStart(5), (K.length ? m('king', K).toFixed(0) : '-').padStart(5), m('coins').toFixed(0).padStart(6), m('opened').toFixed(1).padStart(7), (Math.round(m('share') * 100) + '%').padStart(4), m('did').toFixed(1).padStart(5)); } };
  for (let i = 0; i < Math.min(jobs.length, os.cpus().length); i++) { const w = new Worker(__filename, { argv: process.argv.slice(2) }); live++; const give = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.terminate(); if (!--live) report(); } }; w.on('message', (r) => { got.push(r); give(); }); w.on('error', (e) => { throw e; }); give(); }
} else {
  const PN = require('./v3load.js'), D = PN.D3, DRILL = [0, 5, 8, 10, 12], STARS = [0, 1, 3, 4, 5], MAIN = ['fire', 'charm', 'cracker', 'sword', 'coin', 'dragon', 'lantern', 'fan'], MAPS = ['temple', 'market', 'river'], sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  parentPort.on('message', (j) => {
    const t = +tier - 1, S = new PN.Sim3({ seed: 500 + j.i * 31 + j.map.length * 7, main: j.who === 'smith' ? 'hammer' : MAIN[(j.i * 3 + MAPS.indexOf(j.map)) % 8], who: j.who, map: j.map, tier: t, drill: DRILL[t], stars: Object.fromEntries(D.STARRED.map((k) => [k, STARS[t]])), pet: j.pet ? { id: j.pet, lv: j.lv } : null, talents: {} }), B = new PN.Bot3(S, +skill, 11 + j.i, true); let n = 0, came = 0, king = 0;
    while (S.t < 600 && S.phase !== 'won' && S.phase !== 'lost' && n++ < 90000) { B.step(); S.step(); S.events.length = 0; if (S.king && !came) came = S.t; if (S.kingDown && !king) king = S.t - came; }
    parentPort.postMessage({ ...j, won: S.phase === 'won' ? 1 : 0, lost: sum(S.took) / S.t * 60, king, coins: S.coins, opened: S.opened, share: (S.dealt.pet || 0) / (sum(S.dealt) || 1), did: sum(S.petDid) });
  });
}
