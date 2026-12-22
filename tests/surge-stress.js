/* Browser stress run: 32 foes, 80 photons, 800 debris. Needs Playwright.
   node tests/surge-stress.js [seconds] [width] [height] [pixel ratio] [low]   Prints P50/P95 frame gap, draw time and JS heap. */
const { chromium } = require('playwright'), path = require('path');
const [sec = 90, w = 390, h = 844, dpr = 2, low = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })).newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?seed=9');
  const out = await p.evaluate(async ([sec, low]) => {
    AB.surgeSave.set.lowFx = !!low; AB.surgeApp.practice(2, 9); const S = AB.surgeApp.S, R = AB.renderer; S.k.coreR = -1; S.spawner.step = () => {}; S.input('down', S.now, 0, -200);
    const step = S.step.bind(S); let i = 0;
    S.step = () => { i++; while (S.foes.length < 32) { const a = Math.random() * 7; S.addFoe({ type: ['moth', 'invader', 'shell'][i % 3], x: Math.cos(a) * 280, y: Math.sin(a) * 280 }); } while (S.photons.length < 80) { const a = Math.random() * 7, r = 90 + Math.random() * 200, x = Math.cos(a) * r, y = Math.sin(a) * r; S.addPhoton({ x, y, tx: x, ty: y, env: true }); } S.input('move', S.now + 8, Math.cos(i / 9) * 230, Math.sin(i / 7) * 230); step(); S.state = 'play'; S.win.onCount = Math.min(S.win.onCount, 29); };
    const gaps = [], draws = [], heap = []; let last = performance.now(); const end = last + sec * 1000, draw = R.draw.bind(R);
    R.draw = (...a) => { for (let k = 0; k < 20; k++) R.burst(0, -150, 60, 1, 60, 500, true); const t = performance.now(); draw(...a); draws.push(performance.now() - t); };
    await new Promise((done) => { const f = (t) => { gaps.push(t - last); last = t; if (gaps.length % 60 === 0 && performance.memory) heap.push(performance.memory.usedJSHeapSize / 1048576); t < end ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
    const q = (a, k) => +a.slice().sort((x, y) => x - y)[Math.floor(a.length * k)].toFixed(1);
    return { frames: gaps.length, frameP50: q(gaps, 0.5), frameP95: q(gaps, 0.95), drawP50: q(draws, 0.5), drawP95: q(draws, 0.95), simMs: +R.perf.sim.toFixed(2), quality: +R.quality.toFixed(2), heapMB: [Math.round(heap[0]), Math.round(Math.max(...heap)), Math.round(heap[heap.length - 1])] };
  }, [+sec, low]);
  console.log(`${w}x${h}@${dpr} ${low || 'normal'} ${sec}s`, JSON.stringify(out)); await b.close();
})();
