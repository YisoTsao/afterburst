/* The effects bench. Open index.html?vfx to try every effect on its own and read what it costs.
   Loaded only then; nobody playing ever downloads it. It uses the real rules and the real renderer
   on a night with no end, no damage to her, and exactly as many beasts as asked for. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.debug, zh = PN.lang === 'zh', L = (a, b) => (zh ? a : b), GRADES = ['low', 'mid', 'high'], NAMES = { low: L('低', 'Low'), mid: L('中', 'Medium'), high: L('高', 'High') };
  PN.save.write = () => {};   // nothing done here is kept
  let S, want = 100, auto = null, grade = 'high', still = false, look = 1;
  const wait = (sec, fn) => S.after(sec, fn), off = (a, d) => [S.p.x + Math.cos(a) * d, S.p.y + Math.sin(a) * d], far = () => off(-0.35, 210);
  const near = (n, x, y, spread) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * spread, e = S.spawn('little', Math.max(-730, Math.min(730, x + Math.cos(a) * d)), Math.max(-730, Math.min(730, y + Math.sin(a) * d))); if (e) e.age = 1; } S.rebuild(); };
  const boom = (kind, x, y, r, dmg) => { S.blast(x, y, r, dmg, 150, kind === 'rocket' ? 'rocket' : 'bomb'); S.ev('boom', { x, y, r, kind, n: 20 }); };
  const bare = () => { S.spells = {}; S.wheel.length = 0; };
  function boss() { if (!S.boss) { S.callBoss(); const [x, y] = off(-0.5, 260), b = S.boss; b.x = x; b.y = y; b.segs.forEach((s) => { s.x = x; s.y = y; }); } return S.boss; }

  const TESTS = [
    [L('一般命中', 'Plain hits'), () => { const [x, y] = far(); near(8, x, y, 60); for (let i = 0; i < 4; i++) wait(0.15 + i * 0.35, () => S.blast(x + 20, y, 80, 3, 60, 'rocket')); }],
    [L('重擊（暈眩弱點）', 'Critical hit'), () => { const [x, y] = far(), e = S.spawn('fat', x, y); if (!e) return; e.age = 1; e.hp = e.top = 1e5; S.rebuild(); for (let i = 0; i < 3; i++) wait(0.2 + i * 0.45, () => { e.mode = 'dizzy'; e.mt = 1; S.rebuild(); S.blast(e.x - 10, e.y, 40, 220, 0, 'bomb'); }); }],
    [L('普通爆炸', 'Explosion'), () => { const [x, y] = far(); near(25, x, y, 90); wait(0.2, () => boom('bomb', x, y, 72, 90)); }],
    [L('大型爆炸', 'Large explosion'), () => { const [x, y] = far(); near(70, x, y, 190); wait(0.2, () => { S.blast(x, y, 170, 400, 420, 'collapse'); S.ev('collapse', { x, y, r: 170, n: 70 }); }); }],
    [L('連鎖爆炸', 'Chain'), () => { for (let i = 0; i < 14; i++) { const [x, y] = off(-2.4 + i * 0.3, 190 + (i % 2) * 40); near(6, x, y, 40); wait(0.2 + i * 0.09, () => (i < 13 ? S.ev('crack', { x, y, r: 60, k: i }) : 0, i < 13 ? S.blast(x, y, 60, 90, 120, 'string') : boom('tail', x, y, 130, 400))); } }],
    [L('角色衝刺', 'Dash'), () => { const [x, y] = off(0, 160); near(40, x, y, 90); S.p.ax = 1; S.p.ay = 0; S.dashCd = 0; S.dash(); }],
    [L('漩渦', 'Vortex'), () => { near(160, ...far(), 240); S.vortexCd = 0; S.vortex(); }],
    [L('大招', 'Ultimate'), () => { near(300, S.p.x, S.p.y, 420); S.charge = S.chargeMax; S.ultimate(); }],
    [L('全技能同時', 'All skills'), () => { for (const id in PN.SPELLS) S.spells[id] = PN.SPELL_MAX; S.charge = S.chargeMax; S.ultimate(); S.vortexCd = S.dashCd = 0; S.vortex(); S.dash(); }],
    [L('Boss 預警', 'Boss warnings'), () => { const b = boss(), dx = S.p.x - b.x, dy = S.p.y - b.y, d = Math.hypot(dx, dy) || 1; b.mode = 'aim'; b.ax = dx / d; b.ay = dy / d; b.mt = b.aimT = 0.95; }],
    ...['slam:2', 'rain', 'cross', 'sweep', 'pull', 'ring:3', 'spiral:3'].map((m) => { const k = 'mv_' + m.split(':')[0]; return ['Boss ' + PN.t(k), () => { const b = boss(), [x, y] = off(-0.5, 240); S.zones.length = 0; b.x = x; b.y = y; b.act = 3; b.turn = 0; S.stage = Object.assign({}, S.stage, { acts: [[m], [m], [m]] }); S.begin(b); }]; }),
    [L('Boss 死亡', 'Boss death'), () => { const b = boss(); wait(0.4, () => { b.act = 3; b.guard = 0; if (S.boss) S.hurtFoe(b, b.hp * 9, S.p.x, S.p.y, 0, 'bomb'); }); }]
  ];

  const css = document.createElement('style'); css.textContent = `
    #lab { position: fixed; z-index: 9; left: 10px; top: 10px; width: 268px; max-height: calc(100vh - 20px); overflow-y: auto; padding: 10px 12px 12px; font-size: 13px; line-height: 1.35; color: var(--cream); background: rgba(42, 20, 32, .92); border: 2px solid var(--gold); border-radius: 8px; touch-action: pan-y !important; }
    #lab * { touch-action: manipulation !important; } #lab h3 { font-size: 13px; color: var(--gold); margin: 9px 0 4px; } #lab .g { display: flex; flex-wrap: wrap; gap: 5px; } #lab button { min-height: 32px; padding: 3px 9px; background: var(--red); border-radius: 6px; font-weight: 900; } #lab button.on { background: var(--gold); color: var(--ink); } #lab button:active { filter: brightness(1.4); }
    #lab dl { display: grid; grid-template-columns: 1fr auto; gap: 1px 8px; font-variant-numeric: tabular-nums; } #lab dd { text-align: right; font-weight: 900; } #lab canvas { width: 100%; height: 40px; background: rgba(0, 0, 0, .35); margin-top: 5px; display: block; }
    body.lab #hud, body.lab #pauseBtn { display: none !important; } @media (max-width: 700px) { #lab { width: auto; right: 10px; max-height: 42vh; } }`; document.head.append(css);
  const box = document.createElement('aside'); box.id = 'lab'; document.body.append(box); document.body.classList.add('lab');
  const group = (title, items, cls) => { const h = document.createElement('h3'), g = document.createElement('div'); h.textContent = title; g.className = 'g'; for (const [name, fn, id] of items) { const b = document.createElement('button'); b.textContent = name; if (id !== undefined) b.dataset[cls] = id; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); mark(); }); g.append(b); } box.append(h, g); };
  const stats = document.createElement('dl'), graph = document.createElement('canvas'); graph.width = 240; graph.height = 40; const ROWS = ['FPS', 'Frame Time', L('CPU 每格', 'CPU per frame'), 'Draw Calls', L('四邊形', 'Quads'), 'Active Particles', 'Active Enemies', 'Active Decals', 'Memory Usage'], cell = {};
  for (const k of ROWS) { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = '–'; stats.append(a, b); cell[k] = b; } box.append(stats, graph);
  group(L('單項測試（再按一次重播）', 'Single tests'), TESTS.map(([n, fn]) => [n, () => { auto = null; bare(); fn(); }]));
  group(L('壓力測試：怪物數量', 'Stress: beasts'), [100, 500, 1000, 3000].map((n) => [String(n), () => { want = n; for (const id in PN.SPELLS) S.spells[id] = 4; }, n]), 'n');
  group(L('特效品質', 'Effect quality'), GRADES.map((g) => [NAMES[g], () => { grade = g; PN.save.data.settings.vfx = g; D.quality(); }, g]), 'q');
  group(L('場景', 'Scene'), [[L('換場景', 'Next yard'), () => { look = (look + 1) % 4; start(); }], [L('清空怪物', 'Clear beasts'), () => { want = 0; S.foes.length = 0; S.boss = null; bare(); }], [L('站著不動', 'Stand still'), () => { still = !still; }, 'still'], [L('輪播全部', 'Play all'), () => { auto = { i: 0, t: 0 }; }, 'auto']], 's');
  const mark = () => box.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.n === String(want) || b.dataset.q === grade || (b.dataset.s === 'still' && still) || (b.dataset.s === 'auto' && !!auto)));

  function start() {
    D.play(PN.STAGES.filter((s) => !s.endless)[look % 4].id); S = PN.sim; S.stage = Object.assign({}, S.stage, { total: 1e9 }); S.foes.length = 0; S.gain = S.hurt = S.direct = () => {}; S.offers.length = 0; S.goal = S.bag = null; S.relics.length = 0; S.level = 12; S.rebuild();
  }
  /* One tick of the bench, before each frame of the game */
  let bot = null, was = null;
  function run(dt) {
    if (D.mode !== 'play') return; if (was !== S) { was = S; bot = new PN.Bot(S, 0.7, 2); }
    if (still) S.input.x = S.input.y = 0; else bot.step(dt);
    const lack = want - S.foes.length; if (lack > 0) near(Math.min(lack, 60 + (lack >> 2)), S.p.x, S.p.y, 620); else if (lack < -400 && !S.boss) S.foes.length = want;
    if (auto && (auto.t -= dt) < 0) { bare(); TESTS[auto.i++ % TESTS.length][1](); auto.t = 3.2; }
  }
  const times = []; let cpu = 0, frames = 0, since = performance.now(), prev = since;
  D.lab = { TESTS, set(n) { want = n; } };
  const x = graph.getContext('2d');
  (function watch(now) {
    requestAnimationFrame(watch); const d = now - prev; prev = now; if (d > 0) { times.push(d); if (times.length > 120) times.shift(); frames++; }
    if (now - since < 500) return; const R = PN.view, fx = R.fx, avg = times.reduce((a, b) => a + b, 0) / (times.length || 1), m = performance.memory;
    cell.FPS.textContent = (frames * 1000 / (now - since)).toFixed(0); cell['Frame Time'].textContent = avg.toFixed(1) + ' ms'; cell[ROWS[2]].textContent = (cpu / Math.max(1, frames)).toFixed(2) + ' ms'; cell['Draw Calls'].textContent = R.stats.calls; cell[ROWS[4]].textContent = R.stats.quads; cell['Active Particles'].textContent = `${fx.P.n} / ${fx.P.max}`; cell['Active Enemies'].textContent = S.foes.length;
    let paper = 0; for (const q of fx.litter) if (q.on) paper++; cell['Active Decals'].textContent = `${fx.embers.n + paper} + ${R.marks || 0}`; cell['Active Decals'].title = L('會動的紙屑與餘燼 + 已印進地面的痕跡', 'Loose paper and embers + marks pressed into the ground');
    cell['Memory Usage'].textContent = m ? (m.usedJSHeapSize / 1e6).toFixed(0) + ' MB' : L('瀏覽器不提供', 'not exposed'); frames = 0; cpu = 0; since = now;
    x.clearRect(0, 0, 240, 40); x.fillStyle = '#58c04a'; x.fillRect(0, 40 - 16.7, 240, 1); x.fillStyle = '#ffc23d'; times.forEach((v, i) => x.fillRect(i * 2, 40 - Math.min(40, v), 1.5, Math.min(40, v)));
  })(since);
  D.before = run; D.after = (ms) => { cpu += ms; };
  start(); PN.save.data.settings.vfx = grade; D.quality(); mark(); document.body.dataset.bench = 'on';
})();
