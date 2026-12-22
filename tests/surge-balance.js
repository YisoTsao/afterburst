/* Bot results for V2.1. node tests/surge-balance.js [runs] [level prefix]
   The bot is not a person: use this to compare settings, not to judge difficulty. */
const AB = require('./load.js');
const runs = +process.argv[2] || 12, only = process.argv[3] || '';
const play = (id, skill, seed, opts, bot) => {
  const S = new AB.SurgeSim(id, Object.assign({ seed }, opts)), B = new AB.SurgeBot(S, skill, seed + 9, bot); let peak = 0, phot = 0, n = 0;
  while (S.state === 'play' && S.time < 240) { B.step(1 / 60); S.step(); S.events.length = 0; peak = Math.max(peak, S.foes.length); phot += S.photons.length; n++; }
  return { S, peak, phot: phot / n };
};
const row = (name, id, skill, opts, bot) => {
  const a = Array.from({ length: runs }, (_, i) => play(id, skill, i * 71 + 3, opts, bot)), avg = (f) => a.reduce((x, r) => x + f(r), 0) / runs, S = (f) => avg((r) => f(r.S));
  console.log([name.padEnd(26), ('win ' + a.filter((r) => r.S.state === 'won').length + '/' + runs).padEnd(10), (S((s) => s.time).toFixed(0) + 's').padStart(5), 'dark ' + S((s) => 30 - s.win.onCount).toFixed(1), 'leaks ' + S((s) => s.stats.leaks).toFixed(1),
    'picks/min ' + S((s) => s.stats.picks / s.time * 60).toFixed(0), 'full ' + S((s) => s.stats.fullTicks / s.tick * 100).toFixed(0) + '%', 'relay kills ' + S((s) => s.stats.relayKills).toFixed(1), 'combo ' + S((s) => s.stats.bestCombo).toFixed(0), 'first ring ' + S((s) => s.stats.closure).toFixed(0) + 's', 'peak ' + avg((r) => r.peak).toFixed(0), 'photons ' + avg((r) => r.phot).toFixed(0), 'score ' + S((s) => s.score).toFixed(0)].join('  '));
};
for (const L of AB.SURGE.levels) if (L.id.startsWith(only)) { row(L.id + ' skilled', L.id, 0.9); row(L.id + ' casual', L.id, 0.35); row(L.id + ' rim only', L.id, 0.9, {}, { rim: true }); row(L.id + ' scribble', L.id, 0.5, {}, { scribble: true }); }
if (!only || only === '1-3') { row('1-3 opening 48', '1-3', 0.9, { opening: 48 }); for (const m of AB.SURGE.modules) row('1-3 ' + m.id, '1-3', 0.9, { modules: [m.id] }); }
