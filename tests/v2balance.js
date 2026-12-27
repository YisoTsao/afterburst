/* node tests/v2balance.js [nights] [weapon]: bots of three skills play the whole yard.
   RATES=4,6,8,10,12,15,16 HP=3 replays the spec's first test values */
const PN = require('./v2load.js'), D = PN.D2, N = +process.argv[2] || 4, only = process.argv[3];
for (const id of only ? [only] : ['fire', 'charm', 'cracker']) for (const k of [0.4, 0.7, 1]) {
  const rows = []; if (process.env.RATES) process.env.RATES.split(',').forEach((v, i) => { D.WAVES[i].rate = +v; }); if (process.env.HP) D.HP_UP = +process.env.HP; let ms = 0, steps = 0;
  for (let s = 1; s <= N; s++) { const S = new PN.Sim2({ seed: s * 101, main: id }), b = new PN.Bot2(S, k, s), T0 = process.hrtime.bigint(); let peak = 0, low = 1; const at = []; while (S.phase !== 'won' && S.phase !== 'lost' && S.t < 1500) { b.step(); S.step(); steps++; S.events.length = 0; peak = Math.max(peak, S.foes.length); low = Math.min(low, S.p.hp / S.p.max); at[S.wave] = at[S.wave] || Math.round(S.t); } ms += Number(process.hrtime.bigint() - T0) / 1e6; rows.push({ S, low, peak, at }); }
  const f = (g) => rows.map(g).join(' '); console.log(`${id} skill ${k}: ${rows.filter((r) => r.S.phase === 'won').length}/${N} won | wave ${f((r) => r.S.wave)} | time ${f((r) => Math.round(r.S.t))} | level ${f((r) => r.S.level)} | up ${f((r) => r.S.firstUp.toFixed(0))} | lowest hp ${f((r) => Math.round(r.low * 100))} | peak ${f((r) => r.peak)} | wave starts ${rows[0].at.slice(1)} | ${(ms / steps).toFixed(3)} ms/step`);
}
