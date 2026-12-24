/* Bots play every stage. node tests/balance.js [runs] [stage id] */
const PN = require('./load.js'), runs = +process.argv[2] || 6, only = process.argv[3];
for (const st of PN.STAGES) {
  if (only && st.id !== only) continue;
  for (const k of [0.2, 0.55, 0.9]) {
    const a = [];
    for (let i = 0; i < runs; i++) {
      const S = new PN.Sim(st, { seed: 100 + i * 7 }), b = new PN.Bot(S, k, i + 1); let bossAt = 0, peak = 0;
      while (S.state === 'play' && S.t < (st.endless ? 900 : 420)) { b.step(1 / 60); S.step(1 / 60); peak = Math.max(peak, S.foes.length); if (S.boss && !bossAt) bossAt = S.t; S.events.length = 0; }
      a.push({ won: S.state === 'won', t: S.t, boss: bossAt ? S.t - bossAt : 0, kill: S.bestKill, loop: S.bestLoop, hurt: S.hurts, lv: S.level, peak, score: S.score, round: S.round });
    }
    const m = (f) => (a.reduce((s, x) => s + f(x), 0) / a.length).toFixed(1);
    console.log(st.id, 'skill', k, 'win', a.filter((x) => x.won).length + '/' + runs, 'time', m((x) => x.t), 'boss', m((x) => x.boss), 'best string', m((x) => x.kill), 'best loop', m((x) => x.loop), 'hurt', m((x) => x.hurt), 'level', m((x) => x.lv), 'peak', m((x) => x.peak), 'score', m((x) => x.score), st.endless ? 'round ' + m((x) => x.round) : '');
  }
}
