/* What a newcomer has after days of V3: coins, what they bought, how far the levels went, and how much of it came from coming back.
   node tests/v3career.js [careers] [nights a day] [days] [bot skill]
   Each career is one save, played from nothing: the weapon of its number, today's stick on the first night of each day once there is one,
   always the next of the fifteen levels, and the cheapest step of practice, star or beast bought as soon as it can be.
   "daily" is what sticks and gifts paid, "left" is what there still is to buy. */
'use strict';
const { Worker, isMainThread, parentPort } = require('node:worker_threads'), os = require('node:os');
const [, , careers = 6, nights = 4, days = 7, skill = 0.55] = process.argv, SHOW = [1, 2, 3, 5, 7, 10, 14, 21].filter((n) => n <= +days);
if (isMainThread) {
  const got = []; let next = 0, live = 0; const med = (a) => { a = a.slice().sort((x, y) => x - y); return a[a.length >> 1]; };
  const report = () => {
    console.log(`${careers} careers, ${nights} nights a day, bot ${skill}. medians`); console.log('after day  earned  daily  share  purse  practice  stars  beasts     left  cleared nights  level  book');
    for (const n of SHOW) { const R = got.map((g) => g.log[n]), v = (k) => med(R.map((r) => r[k])); console.log(String(n).padStart(9), String(v('earned')).padStart(7), String(v('daily')).padStart(6), (Math.round(v('daily') / v('earned') * 100) + '%').padStart(6), String(v('purse')).padStart(6), String(v('drill')).padStart(9), String(v('stars')).padStart(6), String(v('pets')).padStart(7), String(v('left')).padStart(8), String(v('won')).padStart(15), String(v('level')).padStart(6), (v('book') + '%').padStart(5)); }
    const dry = got.map((g) => g.dry); console.log(`most nights running with nothing new, before everything is bought: ${Math.max(...dry)} (median ${med(dry)})`);
    console.log(`most that coming back paid on one day: ${Math.max(...got.map((g) => g.most))} coins; a night pays ${med(got.map((g) => g.night))} (median, daily left out)`);
  };
  for (let i = 0; i < Math.min(+careers, os.cpus().length); i++) { const w = new Worker(__filename, { argv: process.argv.slice(2) }); live++; const give = () => { if (next < +careers) w.postMessage(next++); else { w.terminate(); if (!--live) report(); } }; w.on('message', (r) => { got.push(r); give(); }); w.on('error', (e) => { throw e; }); give(); }
} else {
  const PN = require('./v3load.js'), D = PN.D3;
  parentPort.on('message', (id) => {
    const mem = {}, P = PN.profile3; P.load({ getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }); const main = D.FIRST_THREE[id % 3], out = { log: {}, most: 0, dry: 0 }, each = [], own = ['fire', 'charm', 'cracker', 'coin', 'sword']; let quiet = 0; let daily = 0, won = 0, night = 0;
    const add = (c, from) => c.slice(from || 0).reduce((a, b) => a + b, 0), left = () => add(D.DRILL.map((s) => s.cost), P.data.drill) + D.STARRED.reduce((n, k) => n + add(D.STAR.cost, P.star(k)), 0) + Object.keys(D.PETS).reduce((n, k) => n + add(D.PET.cost, k === 'lion' ? Math.max(1, P.petLv(k)) : P.petLv(k)), 0);
    for (let day = 1; day <= +days; day++) {
      const date = PN.today3(new Date(2027, 0, day + id, 12)); let today = 0; const G = P.visit(date); if (G && G.coins) today += G.coins;
      for (let i = 0; i < +nights; i++) {
        night++; const L = P.nextLevel || { map: Object.keys(D.MAPS)[night % 3], tier: P.tierBest(Object.keys(D.MAPS)[night % 3]) }, map = L.map, owned = Object.keys(D.WEAPONS).filter((k) => !D.WEAPONS[k].hero && P.open(k)), fate = i === 0 && night > 1 ? PN.fateOf(date) : null, S = new PN.Sim3({ seed: 1000 * id + night * 13, main, map, mask: 'red', owned, room: P.room, stars: P.data.stars, drill: P.data.drill, pet: P.petNow, noLamps: !P.has('lamps'), ease: P.easy, novice: P.novice(map, 'std'), tier: L.tier, fate, fateDate: date }), B = new PN.Bot3(S, +skill, night + id); let n = 0;
        while (S.phase !== 'won' && S.phase !== 'lost' && S.t < 600 && n++ < 80000) { B.step(); S.step(); S.events.length = 0; }
        P.settle(S, date); const r = P.receipt; today += r.fate; each.push(r.sum - r.fate); won += S.phase === 'won' ? 1 : 0; let fresh = r.opened.length + r.pets.length + r.levels.length + r.maps.length + r.masks.length;
        for (;;) { const c = P.data.coins, buy = []; if (P.has('drill') && P.drillCost) buy.push([P.drillCost, () => P.train()]); if (P.has('stars')) for (const k of D.STARRED) if (P.open(k) && P.starCost(k)) buy.push([P.starCost(k) + (own.includes(k) ? 0 : 400), () => P.addStar(k)]); for (const k in D.PETS) if (P.petOpen(k) && P.petCost(k)) buy.push([P.petCost(k), () => P.feed(k)]); buy.sort((a, b) => a[0] - b[0]); if (!buy.length || buy[0][0] > c + 400 || !buy[0][1]()) break; fresh++; }
        quiet = fresh ? 0 : quiet + 1; if (left()) out.dry = Math.max(out.dry, quiet);
      }
      daily += today; out.most = Math.max(out.most, today); const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), at = P.nextLevel; out.log[day] = { earned: daily + each.reduce((a, b) => a + b, 0), daily, purse: P.data.coins, drill: P.data.drill, stars: sum(P.data.stars), pets: sum(P.data.pets), left: left(), won, level: at ? at.n : 16, book: P.bookShare() };
    }
    each.sort((a, b) => a - b); out.night = each[each.length >> 1]; parentPort.postMessage(out);
  });
}
