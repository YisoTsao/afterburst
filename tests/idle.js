/* What standing still costs, against what a bot gets for moving. s1, no training.
   node tests/idle.js [stage id]   Medians over five fixed seeds. */
const PN = require('./load.js'), st = PN.stage(process.argv[2] || 's1'), SEEDS = [1, 7, 42, 100, 2026];
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const night = (seed, drive) => {
  const S = new PN.Sim(st, { seed }), go = drive(S, seed); let low = 100;
  while (S.state === 'play' && S.t < 600) { go(1 / 60); S.step(1 / 60); S.events.length = 0; low = Math.min(low, S.p.hp / S.p.max * 100); }
  return { won: S.state === 'won', t: S.t, kills: S.kills, lv: S.level, low };
};
const show = (name, drive) => {
  const a = SEEDS.map((s) => night(s, drive));
  console.log(name.padEnd(22), 'win', a.filter((x) => x.won).length + '/' + a.length, 'time', med(a.map((x) => x.t)).toFixed(0), 'kills', med(a.map((x) => x.kills)), 'level', med(a.map((x) => x.lv)), 'lowest hp', med(a.map((x) => x.low)).toFixed(0) + '%');
  console.log('   each seed:', a.map((x) => `${x.won ? 'won' : 'lost'} ${x.t.toFixed(0)}s ${x.kills} Lv${x.lv} ${x.low.toFixed(0)}%`).join(' | '));
};
show('still, no moves', () => () => {});
show('still, every move', (S) => () => { S.string(); S.dash(); S.vortex(); S.ultimate(); });
for (const k of [0.2, 0.55, 0.9]) show('bot ' + k, (S, seed) => { const b = new PN.Bot(S, k, seed + 1); return (dt) => b.step(dt); });
