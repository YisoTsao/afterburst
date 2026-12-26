/* node --test tests/fx.test.js — effects stay inside their budgets and never touch the rules */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), PN = require('./load.js');
const src = (f) => path.join(__dirname, '../src', f);
for (const f of ['render/atlas.js', 'render/blasts.js', 'render/fx.js']) require(src(f));
const night = (o) => { const S = new PN.Sim(Object.assign({}, PN.STAGES[0], o), { seed: 9 }); for (const id in PN.SPELLS) S.spells[id] = 6; S.hurt = () => {}; return S; };
const POOLS = ['P', 'B', 'L', 'arts', 'waves', 'nums', 'shells', 'falls', 'words', 'ghosts', 'bodies', 'hearths', 'embers', 'bolts'];
const frame = (fx, S, dt) => { S.step(dt); fx.tally(S); for (const e of S.events) fx.handle(e, S); S.events.length = 0; fx.burn(S, dt); fx.step(dt); fx.camera(dt); };

test('no grade ever goes over its budget, with every spell at rank 6 and all four moves going off', () => {
  for (const g of Object.keys(PN.GRADES)) {
    const fx = new PN.Fx(), S = night(), bot = new PN.Bot(S, 1, 3); fx.level(g, 1);
    for (let i = 0; i < 60 * 25; i++) { if (i % 300 === 0) { S.charge = S.chargeMax; S.ultimate(); S.vortexCd = S.dashCd = 0; S.vortex(); S.dash(); } bot.step(1 / 60); frame(fx, S, 1 / 60); for (const k of POOLS) assert.ok(fx[k].n <= fx[k].max && fx[k].a.length <= 2800, `${g} ${k} ${fx[k].n}`); assert.ok(fx.stamps.length <= 60 + 1500); fx.stamps.length = 0; }
    assert.ok(fx.P.n > 20, g); assert.ok(Number.isFinite(fx.sx + fx.sy + fx.zoom), g);
  }
});
test('the picture never changes the rules', () => {
  const run = (show) => { const S = night(), fx = new PN.Fx(); for (let i = 0; i < 900; i++) { S.input.x = Math.sin(i / 40); S.input.y = Math.cos(i / 40); if (show) frame(fx, S, 1 / 60); else { S.step(1 / 60); S.events.length = 0; } } return [S.kills, S.score, S.foes.length, S.p.x, S.p.y].join(); };
  assert.equal(run(true), run(false));
});
test('hits in one place add up into one figure', () => {
  const fx = new PN.Fx(), S = night(); S.hits.n = 0; const put = (x, v) => { const o = S.hits.n++ * 4; S.hits.a[o] = x; S.hits.a[o + 1] = 0; S.hits.a[o + 2] = v; S.hits.a[o + 3] = 0; };
  for (let i = 0; i < 50; i++) put(i, 10); fx.tally(S); assert.equal(fx.nums.n, 1); assert.equal(fx.nums.a[0].v, 500); assert.equal(S.hits.n, 0);
});
test('ordinary hits never freeze the picture; a boss going down does', () => {
  const fx = new PN.Fx(), S = night(); for (let i = 0; i < 200; i++) { fx.handle({ t: 'boom', kind: 'rocket', x: 0, y: 0, r: 50 }, S); fx.handle({ t: 'crack', x: 0, y: 0, r: 60, k: i }, S); } assert.equal(fx.stop, 0); assert.ok(fx.trauma < 0.3, fx.trauma);
  fx.handle({ t: 'bossdown', x: 0, y: 0, segs: [] }, S); assert.ok(fx.stop > 0.2); assert.ok(fx.trauma > 0.9);
});
test('every blast is cut from a shape that exists, and no two weapons share a recipe', () => {
  const sheet = fs.readFileSync(src('render/vfxsheet.js'), 'utf8'), looks = new Set();
  for (const id in PN.BLASTS) { const q = PN.BLASTS[id]; for (const c of [...(q.star ? q.star[0] : []), ...(q.ring ? q.ring[0] : [])]) assert.ok(sheet.includes(c.replace(/\d$/, '')), `${id}: ${c}`); const k = JSON.stringify([q.star && q.star[0], q.ring && q.ring[0], q.fire && q.fire[0], q.tint]); assert.ok(!looks.has(k), id); looks.add(k); }
});
