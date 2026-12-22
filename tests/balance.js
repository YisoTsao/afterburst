/* Bot-played balance table: node tests/balance.js [runs] [level id prefix]. A guide for tuning, not a substitute for people. */
const AB = require('./load.js');
const runs = +(process.argv[2] || 8), DT = 1 / 60;
const play = (level, skill, seed) => {
  const S = new AB.Sim(level, { seed }), bot = new AB.Bot(S, skill, seed * 31 + 1), pick = AB.makeRng(seed);
  while (S.state === 'play' && S.time < (level.endless ? 180 : 240)) {
    bot.step(DT); S.step(DT); S.events.length = 0;
    if (S.draftDue && !S.cur.down) S.takeUpgrade(pick.pick(S.draftCards()).id);
  }
  return S;
};
const avg = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
console.log('level  skill  win%  time  hits  tuned  chain  score  breaks dawns');
const only = process.argv[3] || '';
for (const level of [...AB.LEVELS, AB.ENDLESS].filter((l) => l.id.startsWith(only))) for (const skill of [0.2, 0.6, 1]) {
  const rs = Array.from({ length: runs }, (_, i) => play(level, skill, i + 1));
  console.log(level.id.padEnd(7), skill, String(Math.round(100 * avg(rs.map((s) => (s.state === 'won' ? 1 : 0))))).padStart(6),
    avg(rs.map((s) => s.time)).toFixed(0).padStart(6), avg(rs.map((s) => s.stats.hits)).toFixed(1).padStart(5), avg(rs.map((s) => s.win.lockedCount)).toFixed(0).padStart(5),
    avg(rs.map((s) => s.bestChain)).toFixed(1).padStart(6), avg(rs.map((s) => s.score)).toFixed(0).padStart(8), avg(rs.map((s) => s.stats.breaks)).toFixed(1).padStart(6), avg(rs.map((s) => s.stats.dawns)).toFixed(1).padStart(5), level.endless ? 'floor ' + avg(rs.map((s) => s.floor)).toFixed(1) : '');
}
