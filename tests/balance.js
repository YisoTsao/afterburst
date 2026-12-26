/* Bots play a stage. node tests/balance.js [runs] [stage id] [skill] [auto]
   auto: the bot never touches the upgrade slips, so every one is chosen for it */
const PN = require('./load.js'), runs = +process.argv[2] || 3, only = process.argv[3], sk = process.argv[4], auto = process.argv[5] === 'auto';
for (const st of PN.STAGES) {
  if (only && st.id !== only) continue;
  for (const k of sk ? [+sk] : [0.2, 0.55, 0.9]) {
    const a = []; let cost = 0, steps = 0;
    for (let i = 0; i < runs; i++) {
      const S = new PN.Sim(st, { seed: 100 + i * 7, fate: process.env.FATE }), b = new PN.Bot(S, k, i + 1, !auto); let peak = 0, seen = 0, min = 100;
      const t0 = process.hrtime.bigint();
      while (S.state === 'play' && S.t < (st.endless ? 900 : 600)) { b.step(1 / 60); S.step(1 / 60); steps++; peak = Math.max(peak, S.foes.length); if (S.tick % 30 === 0) { let n = 0; for (const e of S.foes) if (Math.abs(e.x - S.p.x) < 510 && Math.abs(e.y - S.p.y) < 510) n++; seen = Math.max(seen, n); } min = Math.min(min, S.p.hp / S.p.max * 100); S.events.length = 0; }
      cost += Number(process.hrtime.bigint() - t0) / 1e6;
      a.push({ won: S.state === 'won', t: S.t, left: S.left, lv: S.level, flv: S.foeLevel, peak, seen, ult: S.bestUlt, loop: S.bestLoop, ults: S.ults, goal: S.goal ? S.goal.n / S.goal.need * 100 : 0, goals: S.goals || 0, chain: S.bestChain, pairs: Object.keys(S.pairs).length, min, round: S.round });
    }
    const m = (f) => (a.reduce((s, x) => s + f(x), 0) / a.length).toFixed(0);
    console.log(st.id, 'skill', k, 'win', a.filter((x) => x.won).length + '/' + runs, 'time', m((x) => x.t), 'left', m((x) => x.left), 'level', m((x) => x.lv), 'foe level', m((x) => x.flv), 'alive', m((x) => x.peak), 'on screen', m((x) => x.seen), 'ults', m((x) => x.ults), 'goal', m((x) => x.goal) + '%', 'done', m((x) => x.goals * 100) + '%', 'chain', m((x) => x.chain), 'couplets', a.map((x) => x.pairs).join(''), 'best ult', m((x) => x.ult), 'best loop', m((x) => x.loop), 'lowest hp', m((x) => x.min) + '%', 'round', m((x) => x.round), (cost / steps).toFixed(2) + 'ms/step');
  }
}
