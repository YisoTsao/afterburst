/* The twelve nights of the 2026-12-30 review, again and again the same: two heroes, going after the lamps or not, seeds 100, 107
   and 114, Temple Yard, skill 0.6, a first-time player's night, no talents. Nothing is skipped, healed or made safe.
   node tests/v3first.js [file for one line of JSON per night] [another checkout to play instead of this one]
   The bot counts the beasts in the ring by itself; it does not read the number the page shows. So this tells whether the rules
   changed, not whether people understand the ring.
   READ=3 makes the bot do what the number is for: touch the third lamp as soon as that many are inside. That is a guess about
   people, not a measurement of them. */
const { fork } = require('node:child_process'), { writeFileSync } = require('node:fs'), { join, resolve } = require('node:path');
const NIGHTS = []; for (const who of ['girl', 'smith']) for (const lamps of [true, false]) for (const seed of [100, 107, 114]) NIGHTS.push({ who, lamps, seed });
function night(PN, { who, lamps, seed }) {
  const S = new PN.Sim3({ seed, who, main: who === 'smith' ? 'hammer' : 'fire', map: 'temple', novice: true, tutor: true }), B = new PN.Bot3(S, 0.6, seed + 11, lamps), rings = [], read = +process.env.READ; if (read) B.lure = (g, q) => { let n = 0; for (const e of S.foes) if (!e.dead && PN.within3(g.pts, e.x, e.y)) n++; if (n >= read || (S.lampLeft >= 0 && S.lampLeft < 2)) return q; const dx = S.p.x - q.x, dy = S.p.y - q.y, d = Math.hypot(dx, dy) || 1; return { x: q.x + dx / d * 58, y: q.y + dy / d * 58 }; }; let peak = 0;
  while (S.phase !== 'won' && S.phase !== 'lost' && S.t < 900) { B.step(); S.step(); for (const e of S.events) if (e.t === 'lampdone') rings.push([+S.t.toFixed(2), e.n]); S.events.length = 0; peak = Math.max(peak, S.foes.length); }
  return { who, lamps, seed, won: S.phase === 'won', time: +S.t.toFixed(1), firstUp: +S.firstUp.toFixed(2), first: rings[0] || null, second: rings[1] || null, rings: S.rings, caught: S.caught, hurt: Object.values(S.took).reduce((a, b) => a + b, 0), coins: S.coins, peak };
}
if (process.send) process.on('message', ({ root, job }) => { process.send(night(require(join(root, 'tests/v3load.js')), job)); });
else {
  const [, , out, root = join(__dirname, '..')] = process.argv, R = Array(NIGHTS.length); let next = 0, done = 0; const mean = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : '-');
  const give = (w) => { if (next >= NIGHTS.length) { w.disconnect(); return; } w.i = next++; w.send({ root: resolve(root), job: NIGHTS[w.i] }); };
  for (let k = 0; k < 4; k++) { const w = fork(__filename); w.on('exit', (c) => { if (c) { console.error('a night broke down'); process.exit(1); } }); w.on('message', (r) => { R[w.i] = r; give(w); if (++done === NIGHTS.length) end(); }); give(w); }
  function end() {
    if (out) writeFileSync(out, R.map((r) => JSON.stringify(r)).join('\n') + '\n'); console.log('hero   lamps  won  firstUp  firstRing  first catches        second catches       rings  caught  hurt   coins');
    for (let i = 0; i < R.length; i += 3) { const G = R.slice(i, i + 3), had = G.filter((r) => r.first), by = (k) => G.map((r) => (r[k] ? `${r[k][1]}@${r[k][0].toFixed(0)}` : '-')).join(' '); console.log(G[0].who.padEnd(7) + (G[0].lamps ? 'yes' : 'no').padEnd(7) + (G.filter((r) => r.won).length + '/3').padEnd(5) + mean(G.map((r) => r.firstUp)).padEnd(9) + (mean(had.map((r) => r.first[0])) + (had.length < 3 ? ` (${had.length}/3)` : '')).padEnd(11) + by('first').padEnd(21) + by('second').padEnd(21) + mean(G.map((r) => r.rings)).padEnd(7) + mean(G.map((r) => r.caught)).padEnd(8) + mean(G.map((r) => r.hurt)).padEnd(7) + mean(G.map((r) => r.coins))); }
  }
}
