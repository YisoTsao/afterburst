/* The same nights before and after a change: when she reaches levels 2, 5 and 10, how much of what falls is picked up, how long she
   lasts, and what becomes of the first giant. Temple Yard, no practice, the first three weapons in turn.
   node tests/v3gems.js [nights] [skills] [another checkout to compare with]
   Both play with the bot of this checkout, which walks to what lies on the ground where there is any. NEW=1: a first-time player's night. STOP=200: no night is played longer than that.
   `late` is how much later she reaches a level because it had to be picked up: against the same night with every beast's worth counted as it falls. */
'use strict';
const { Worker, isMainThread, parentPort } = require('node:worker_threads'), os = require('node:os'), path = require('node:path'), HERE = path.join(__dirname, '..');
const [, , runs = 12, skills = '0.5,0.9', other] = process.argv, LV = [2, 5, 10], STOP = +process.env.STOP || 480;
if (isMainThread) {
  const roots = other ? [path.resolve(other), HERE] : [HERE], jobs = [], got = []; for (const root of roots) for (const k of skills.split(',').map(Number)) for (let i = 0; i < +runs; i++) jobs.push({ root, k, i });
  const med = (a) => { a = a.slice().sort((x, y) => x - y); return a.length ? a.length % 2 ? a[a.length >> 1] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2 : NaN; }, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), f = (v, n = 0) => (isNaN(v) ? '-' : v.toFixed(n));
  const report = () => {
    for (const k of skills.split(',').map(Number)) {
      const at = (root) => got.filter((r) => r.root === root && r.k === k); for (const root of roots) { const R = at(root); console.log(`${root === HERE ? 'this ' : 'other'} skill ${k}  ${R.length} nights  won ${R.filter((r) => r.won).length}  lasted ${f(med(R.map((r) => r.t)))}s (least ${f(Math.min(...R.map((r) => r.t)))})  lv2/5/10 ${LV.map((l) => f(med(R.filter((r) => r.lv[l]).map((r) => r.lv[l])), 1)).join(' / ')}  level at 70s ${f(med(R.map((r) => r.at70)))}  kills at 60s ${f(med(R.map((r) => r.k60)))}  picked up ${f(mean(R.map((r) => r.rate)) * 100, 1)}% (least ${f(Math.min(...R.map((r) => r.rate)) * 100)}%)  late ${LV.map((l) => f((mean(R.filter((r) => r.lv[l] && r.late[l]).map((r) => r.lv[l] / r.late[l])) - 1) * 100, 1) + '%').join(' / ')}  first giant: lived through ${R.filter((r) => r.past).length}, felled it ${R.filter((r) => r.felled).length}, wave 4 ${R.filter((r) => r.wave4).length}  lowest hp 40-90s ${f(mean(R.map((r) => r.low)) * 100)}%  stops ${f(med(R.map((r) => r.stops)))}`); }
      if (other) console.log('      same seeds, this / other: ' + LV.map((l) => { const q = at(HERE).map((r) => { const o = at(roots[0]).find((z) => z.i === r.i); return r.lv[l] && o.lv[l] ? r.lv[l] / o.lv[l] : 0; }).filter(Boolean); return `lv${l} ${f((mean(q) - 1) * 100, 1)}% (${f((Math.min(...q) - 1) * 100)} to ${f((Math.max(...q) - 1) * 100)}, ${q.length} nights)`; }).join('  '));
    }
  };
  let n = 0, live = 0; for (let i = 0; i < Math.min(jobs.length, os.cpus().length); i++) { const w = new Worker(__filename); live++; const give = () => { if (n < jobs.length) w.postMessage(jobs[n++]); else { w.terminate(); if (!--live) report(); } }; w.on('message', (r) => { got.push(r); give(); }); w.on('error', (e) => { throw e; }); give(); }
} else {
  const play = ({ root, k, i }) => {
    for (const q of Object.keys(require.cache)) if (!q.startsWith(root + path.sep) || q.endsWith('bot.js')) delete require.cache[q];   // one checkout at a time
    if (globalThis.PN && play.root !== root) { delete globalThis.PN; for (const q of Object.keys(require.cache)) delete require.cache[q]; } play.root = root; const PN = require(path.join(root, 'tests/v3load.js')), D = PN.D3; require(path.join(HERE, 'src/v3/bot.js'));
    const S = new PN.Sim3({ seed: 500 + i * 13, main: D.FIRST_THREE[i % 3], map: 'temple', room: 3, owned: D.FIRST_THREE, novice: !!process.env.NEW, noLamps: !!process.env.NEW }), B = new PN.Bot3(S, k, 21 + i), r = { root, k, i, lv: {}, k60: 0, at70: 0, low: 1, past: false, felled: false, wave4: false, stops: 0, late: {} }; let n = 0, id = 0, sl = 1, sum = D.need(1), rest = 0;
    while (S.phase !== 'won' && S.phase !== 'lost' && S.t < STOP && n++ < 90000) { if (S.offer && S.offer.id !== id) { id = S.offer.id; r.stops++; } B.step(); S.step(); S.events.length = 0; if (S.gems && S.fellXp >= sum && S.t >= rest) { sl++; if (LV.includes(sl)) r.late[sl] = S.t; sum += D.need(sl); rest = S.t + D.BREATH; } for (const l of LV) if (!r.lv[l] && S.level >= l) r.lv[l] = S.t; if (!r.k60 && S.t >= 60) r.k60 = S.kills; if (!r.at70 && S.t >= 70) r.at70 = S.level; if (S.t > 40 && S.t < 90) r.low = Math.min(r.low, S.p.hp / S.p.max); if (S.t > 62 && !S.giant) { r.past = true; if (S.giants) r.felled = true; } if (S.wave >= 4) r.wave4 = true; }
    return Object.assign(r, { k60: r.k60 || S.kills, at70: r.at70 || S.level, t: S.t, won: S.phase === 'won', rate: S.fellXp ? S.gotXp / S.fellXp : 1 });
  };
  parentPort.on('message', (j) => parentPort.postMessage(play(j)));
}
