/* Bots play V3 and report. node tests/v3balance.js [runs] [weapons] [skill] [map] [lamps: both|on|off] [herd sizes, as 2,3,4,...]
   MIN=3 sets the length of a night; GROW=0 to 1 is how much of practice, stars and the lion is bought; TIER=0 to 4 the level of the street */
const PN = require('./v3load.js'), D = PN.D3, [, , runs = 6, ids = 'all', skill = 0.8, map = 'temple', lamps = 'both', rate = ''] = process.argv;
const list = ids === 'all' ? Object.keys(D.WEAPONS).filter((k) => !D.WEAPONS[k].sub) : ids.split(','); if (process.env.MIN) D.pace(+process.env.MIN); const G = +process.env.GROW || 0, five = Math.round(G * 5), have = { drill: Math.round(G * 12), stars: Object.fromEntries(D.STARRED.map((k) => [k, five])), pet: five ? { id: 'lion', lv: five } : null, tier: +process.env.TIER || 0 }; if (process.env.HP) D.HP_UP = +process.env.HP; if (rate) rate.split(',').forEach((v, i) => { D.WAVES[i].herd = +v; });
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f = (v, n = 0) => (isNaN(v) ? '-' : v.toFixed(n));
console.log('weapon lamps win% died(s) end(s) firstUp evolve(s) level peak rings caught/ring dmgTaken coins topShare');
for (const id of list) for (const on of lamps === 'both' ? [true, false] : [lamps === 'on']) {
  const R = []; for (let i = 0; i < +runs; i++) {
    const S = new PN.Sim3({ seed: 100 + i * 7, main: id, map, ...have }), B = new PN.Bot3(S, +skill, 11 + i, on); let peak = 0, n = 0; while (S.t < 900 && S.phase !== 'won' && S.phase !== 'lost' && n++ < 200000) { B.step(); S.step(); S.events.length = 0; if (S.tick % 30 === 0) peak = Math.max(peak, S.foes.length); }
    const sum = Object.values(S.dealt).reduce((a, b) => a + b, 0), top = Object.entries(S.dealt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + Math.round(v / sum * 100)).join('/'); R.push({ S, peak, top });
  }
  const won = R.filter((r) => r.S.phase === 'won'), lost = R.filter((r) => r.S.phase === 'lost');
  console.log(id.padEnd(8), on ? 'on ' : 'off', f(won.length / R.length * 100).padStart(4), f(mean(lost.map((r) => r.S.t))).padStart(5), f(mean(won.map((r) => r.S.t))).padStart(5), f(mean(R.map((r) => r.S.firstUp)), 1).padStart(6), f(mean(R.filter((r) => r.S.evolvedAt).map((r) => r.S.evolvedAt))).padStart(5), f(mean(R.map((r) => r.S.level)), 1).padStart(5), f(Math.max(...R.map((r) => r.peak))).padStart(4), f(mean(R.map((r) => r.S.rings)), 1).padStart(5), f(mean(R.map((r) => r.S.caught / (r.S.rings || 1))), 1).padStart(5), f(mean(R.map((r) => Object.values(r.S.took).reduce((a, b) => a + b, 0)))).padStart(5), f(mean(R.map((r) => r.S.coins))).padStart(5), R[0].top);
}
