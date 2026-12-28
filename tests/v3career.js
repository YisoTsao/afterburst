/* What a newcomer has after days of V3: coins, talents, which weapons are open, and how much of it came from coming back.
   node tests/v3career.js [careers] [nights a day] [days] [bot skill]
   Each career is one save, played from nothing: the weapon of its number, today's stick on the first night of each day once there is one,
   the cheapest talent bought as soon as it can be. The volume stays on standard. "daily" is what sticks and gifts paid. */
'use strict';
const { Worker, isMainThread, parentPort } = require('node:worker_threads'), os = require('node:os');
const [, , careers = 6, nights = 4, days = 7, skill = 0.55] = process.argv, SHOW = [1, 3, 7].filter((n) => n <= +days);
if (isMainThread) {
  const got = []; let next = 0, live = 0; const med = (a) => { a = a.slice().sort((x, y) => x - y); return a[a.length >> 1]; };
  const report = () => {
    console.log(`${careers} careers, ${nights} nights a day, bot ${skill}. medians`); console.log('after day  earned  daily  share  purse  talents bought  cleared nights  open streets  book');
    for (const n of SHOW) { const R = got.map((g) => g.log[n]), v = (k) => med(R.map((r) => r[k])); console.log(String(n).padStart(9), String(v('earned')).padStart(7), String(v('daily')).padStart(6), (Math.round(v('daily') / v('earned') * 100) + '%').padStart(6), String(v('purse')).padStart(6), String(v('talents')).padStart(15), String(v('won')).padStart(15), String(v('maps')).padStart(13), (v('book') + '%').padStart(5)); }
    const all = {}; for (const g of got) for (const k in g.opened) (all[k] = all[k] || []).push(g.opened[k]); console.log('weapon opened after night (all careers): ' + Object.keys(all).map((k) => `${k} ${all[k].sort((a, b) => a - b).join('/')}`).join('   '));
    console.log(`most that coming back paid on one day: ${Math.max(...got.map((g) => g.most))} coins; a night pays ${med(got.map((g) => g.night))} (median, daily left out)`);
  };
  for (let i = 0; i < Math.min(+careers, os.cpus().length); i++) { const w = new Worker(__filename, { argv: process.argv.slice(2) }); live++; const give = () => { if (next < +careers) w.postMessage(next++); else { w.terminate(); if (!--live) report(); } }; w.on('message', (r) => { got.push(r); give(); }); w.on('error', (e) => { throw e; }); give(); }
} else {
  const PN = require('./v3load.js'), D = PN.D3;
  parentPort.on('message', (id) => {
    const mem = {}, P = PN.profile3; P.load({ getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }); const main = D.FIRST_THREE[id % 3], out = { opened: {}, log: {}, most: 0 }, each = []; let earned = 0, daily = 0, won = 0, night = 0;
    for (let day = 1; day <= +days; day++) {
      const date = PN.today3(new Date(2027, 0, day + id, 12)); let today = 0; const G = P.visit(date); if (G && G.coins) today += G.coins;
      for (let i = 0; i < +nights; i++) {
        night++; const map = ['river', 'market', 'temple'].find((m) => P.mapOpen(m) && !P.data.cleared[m]) || Object.keys(D.MAPS)[night % 3], fate = i === 0 && night > 1 ? PN.fateOf(date) : null, S = new PN.Sim3({ seed: 1000 * id + night * 13, main, map, mask: 'red', talents: P.data.talents, novice: P.novice(map, 'std'), tier: 0, fate, fateDate: date }), B = new PN.Bot3(S, +skill, night + id); let n = 0;
        while (S.phase !== 'won' && S.phase !== 'lost' && S.t < 600 && n++ < 80000) { B.step(); S.step(); S.events.length = 0; }
        P.settle(S, date); const r = P.receipt; today += r.fate; each.push(r.sum - r.fate); won += S.phase === 'won' ? 1 : 0; for (const k of r.opened) out.opened[k] = night;
        for (;;) { const k = Object.keys(D.TALENTS).filter((q) => (!D.TALENTS[q].limb || PN.tree3.limbs('girl').includes(D.TALENTS[q].limb)) && !P.barred(q)).sort((a, b) => D.TALENTS[a].cost[P.level(a)] - D.TALENTS[b].cost[P.level(b)])[0]; if (!k || !P.buy(k)) break; }
      }
      daily += today; out.most = Math.max(out.most, today); const T = P.data.talents; out.log[day] = { earned: daily + each.reduce((a, b) => a + b, 0), daily, purse: P.data.coins, talents: Object.values(T).reduce((a, b) => a + b, 0), won, maps: Object.keys(D.MAPS).filter((m) => P.mapOpen(m)).length, book: P.bookShare() };
    }
    each.sort((a, b) => a - b); out.night = each[each.length >> 1]; parentPort.postMessage(out);
  });
}
