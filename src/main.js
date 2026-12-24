/* Entry point: input, the fixed-step loop, and moving between screens */
(function () {
  'use strict';
  const PN = globalThis.PN, $ = (id) => document.getElementById(id), STEP = 1 / 60, ui = PN.ui, audio = PN.audio, cv = $('game');
  PN.save.load(); PN.lang = PN.pickLang(); ui.statics();
  let R, S, bot = null, mode = 'title', acc = 0, last = 0, ema = 16, warm = 0, endT = 0, showT = 0, keyboard = false, met = {};
  const keys = new Set(), ptr = { id: null, touch: false, ox: 0, oy: 0, x: 0, y: 0 };

  /* ---- flow ---- */
  function attract() { const st = PN.STAGES[PN.save.cleared('s2') ? 2 : PN.save.cleared('s1') ? 1 : 0]; S = PN.sim = new PN.Sim(Object.assign({}, st, { time: 1e9, set: [[1, 'pack', 'little', 14], [9, 'ring', 'little', 18], [18, 'parade', 'little', 22]] }), { seed: (Math.random() * 1e6) | 0 }); S.p.max = S.p.hp = 99; S.ranks = { boom: 1, long: 1 }; bot = new PN.Bot(S, 0.85, 3); bot.home = 420; R.setLook(st.look); R.fx.clear(); audio.boss = false; }
  function go(name) { if (!bot) attract(); mode = name; ui.show(name); release(false); }
  function play(id) {
    const st = PN.stage(id); audio.start(); const teach = id === 's1' && !PN.save.data.taught;
    S = PN.sim = new PN.Sim(st, { seed: (Math.random() * 1e9) | 0, teach }); S.view = R.view(); bot = null; met = {}; acc = endT = 0; R.setLook(st.look); R.fx.clear(); R.cam.x = 0; R.cam.y = 60; audio.boss = false; ui.reset(); mode = 'play'; ui.show('play'); keys.clear(); release(false);
    if (!teach) ui.banner(PN.t(id), PN.t(id + 'b'), 2.4);
  }
  function finish() {
    const d = PN.save.data, st = S.stage; let best = false;
    if (st.endless) { best = S.score > d.endlessBest && d.endlessBest > 0; d.endlessBest = Math.max(d.endlessBest, S.score); d.endlessTime = Math.max(d.endlessTime, Math.round(S.t)); } else if (S.state === 'won') { const o = d.stages[st.id] || { seals: [false, false, false], best: 0 }, n = S.seals(); best = o.best > 0 && S.score > o.best; d.stages[st.id] = { seals: o.seals.map((x, i) => x || n[i]), best: Math.max(o.best, S.score) }; }
    PN.save.write(); mode = 'result'; ui.result(S, { best });
  }
  function pause() { if (mode !== 'play' || S.state !== 'play') return; release(false); mode = 'pause'; ui.show('pause'); }
  function resume() { mode = 'play'; ui.show('play'); last = performance.now(); }
  function take(id) { if (mode !== 'draft') return; S.take(id); ui.ranks(S.ranks); audio.ui(true); R.fx.ring(S.p.x, S.p.y, 120, [1, 0.8, 0.4], 0.5, 1.6); if (S.draftDue > 0) { const c = S.cards(); if (c.length) { ui.draft(S, c); return; } S.draftDue = 0; } resume(); }

  /* ---- input: hold to run, let go to light ---- */
  function release(light) { const was = ptr.id !== null; ptr.id = null; if (R) R.stick = null; if (S && !bot) { S.input.x = S.input.y = 0; if (light && was) S.ignite(); } }
  function steer() {
    if (!S || bot) return; let x = 0, y = 0;
    if (ptr.id !== null) {
      if (ptr.touch) { x = (ptr.x - ptr.ox) / 46; y = (ptr.y - ptr.oy) / 46; const d = Math.hypot(x, y); if (d > 1) { ptr.ox = ptr.x - x / d * 46; ptr.oy = ptr.y - y / d * 46; x /= d; y /= d; } R.stick = [ptr.ox, ptr.oy, x, y]; if (d < 0.16) x = y = 0; } else { const [px, py] = R.toScreen(S.p.x, S.p.y - 14); x = (ptr.x - px) / 60; y = (ptr.y - py) / 60; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } else if (d < 0.25) x = y = 0; }
    } else { const on = (...k) => k.some((q) => keys.has(q)); x = (on('ArrowRight', 'KeyD') ? 1 : 0) - (on('ArrowLeft', 'KeyA') ? 1 : 0); y = (on('ArrowDown', 'KeyS') ? 1 : 0) - (on('ArrowUp', 'KeyW') ? 1 : 0); }
    S.input.x = x; S.input.y = y;
  }
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.start(); if (mode !== 'play' || ptr.id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return; keyboard = false; ptr.id = e.pointerId; ptr.touch = e.pointerType !== 'mouse'; ptr.x = ptr.ox = e.clientX; ptr.y = ptr.oy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ } });
  addEventListener('pointermove', (e) => { if (e.pointerId === ptr.id) { ptr.x = e.clientX; ptr.y = e.clientY; } });
  addEventListener('pointerup', (e) => { if (e.pointerId === ptr.id) release(mode === 'play'); });
  addEventListener('pointercancel', (e) => { if (e.pointerId === ptr.id) release(false); });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !document.hasFocus()) pause(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (['calendar', 'help', 'settings'].includes(mode)) go('title'); return; }
    if (e.code === 'KeyM' && !e.repeat) { audio.muted = !audio.muted; audio.apply(); return; }
    if (mode === 'draft' && /^Digit[1-3]$/.test(e.code)) { const c = $('cards').children[+e.code[5] - 1]; if (c) c.click(); return; }
    if (mode !== 'play') { const m = $(mode) && $(mode).querySelector('.main'); if (m && e.code === 'Enter' && document.activeElement === document.body) m.click(); return; }
    if (/^(Arrow|Key[WASD])/.test(e.code)) { keys.add(e.code); keyboard = true; e.preventDefault(); audio.start(); }
    if (e.code === 'Space' && !e.repeat) { e.preventDefault(); keyboard = true; S.ignite(); }
  });
  addEventListener('keyup', (e) => keys.delete(e.code));

  /* ---- buttons ---- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; audio.start(); if (!d.up) audio.ui(b.classList.contains('main') || !!d.play);
    if (d.go) go(d.go); else if (d.play) play(d.play); else if (d.up) take(d.up); else if (d.act) setting(d.act, b);
    else if (d.res) { if (d.res === 'days') go('calendar'); else play(d.res === 'next' ? PN.STAGES[PN.STAGES.indexOf(S.stage) + 1].id : S.stage.id); } else if (b.id === 'startBtn') play((PN.STAGES.find((s) => !s.endless && !PN.save.cleared(s.id)) || PN.stage('sky')).id);
    else if (b.id === 'pauseBtn') pause(); else if (b.id === 'resumeBtn') resume(); else if (b.id === 'retryBtn') play(S.stage.id); else if (b.id === 'quitBtn') { attract(); go('calendar'); }
  });
  function setting(act, b) {
    const s = PN.save.data.settings;
    if (act === 'flash') { s.reduceFlash = R.fx.calm = !s.reduceFlash; b.textContent = PN.t(s.reduceFlash ? 'on' : 'off'); } else if (act === 'lang') { PN.lang = s.lang = PN.lang === 'zh' ? 'en' : 'zh'; ui.statics(); ui.draw_settings(); R.rebuild(); } else if (act === 'reset') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = PN.t('resetAsk'); return; } PN.save.reset(); ui.statics(); ui.draw_settings(); }
    PN.save.write();
  }
  document.addEventListener('input', (e) => { const k = e.target.dataset.vol; if (!k) return; PN.save.data.settings[k] = +e.target.value; audio.start(); audio.apply(); PN.save.write(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); audio.suspend(document.hidden); last = performance.now(); });

  /* ---- loop ---- */
  function drain() {
    for (const e of S.events) {
      R.fx.handle(e, S); if (bot) continue; audio.handle(e, S);
      if (e.t === 'teach') ui.hint(PN.t('teach' + e.step + (keyboard || (!matchMedia('(pointer:coarse)').matches && e.step === 0 && keyboard) ? (e.step < 2 ? 'k' : '') : '')), e.step === 3 ? 4 : 60);
      else if (e.t === 'taught') { PN.save.data.taught = true; PN.save.write(); } else if (e.t === 'formation' && !S.tut && S.clock > 1) ui.banner(PN.t('f_' + e.kind), '', 1.5, 'small');
      else if (e.t === 'spawn' && e.type !== 'little' && !met[e.type]) { met[e.type] = true; ui.hint(PN.t('new_' + e.type), 6); } else if (e.t === 'boss') ui.banner(PN.t('bossCome'), '', 2.2, 'boss'); else if (e.t === 'round') ui.banner(PN.t('roundN', { n: e.n }), '', 2);
      else if (e.t === 'won') ui.banner(PN.t('won'), '', 4.5, 'boss'); else if (e.t === 'heal') ui.hint(PN.t('heal'), 2.5);
      if (navigator.vibrate && (e.t === 'hurt' || e.t === 'hearth')) navigator.vibrate(e.t === 'hurt' ? 70 : 30);
    }
    S.events.length = 0;
  }
  function tick(dt) {
    const fx = R.fx, live = mode === 'play' || mode === 'result' || bot; let sdt = dt;
    if (live) {
      if (fx.stop > 0) { fx.stop -= dt; sdt = dt * 0.12; }
      S.view = R.view(); steer(); acc += sdt;
      while (acc >= STEP) { acc -= STEP; if (bot) { bot.step(STEP); if (S.clock > 26) { S.clock = 0; S.setIdx = 0; } } S.step(STEP); }
      drain(); fx.step(sdt);
    }
    if (mode === 'play') {
      ui.hud(S, dt);
      if (S.draftDue > 0 && !S.burns.length && !S.rockets.length && S.state === 'play' && !S.tut) { const c = S.cards(); if (c.length) { release(false); mode = 'draft'; ui.draft(S, c); audio.run([0, 2, 4, 7], 0.07, 4, 0.14); } else S.draftDue = 0; }
      if (S.state !== 'play') { if ((endT += dt) > (S.state === 'won' ? 4.2 : 1.5)) finish(); }
    }
    if ((S.state === 'won' || mode === 'title') && (showT -= dt) < 0) { showT = bot ? 0.55 : 0.1; const v = R.view(); fx.show(R.cx, R.cy + v.h * 0.35, v.w * 0.9, v.h * 0.7, bot ? 0 : 0.8); }
    audio.calm = mode !== 'play'; audio.heat = mode === 'play' ? Math.min(1, 0.25 + S.foes.length / 60 + (S.boss ? 0.4 : 0)) : 0.1; audio.tick();
    const wide = R.W > R.H * 1.05, o = { demo: !!bot || mode === 'draft' || mode === 'result', dim: mode === 'draft' || mode === 'pause' ? 0.8 : bot && mode !== 'title' ? 1 : 0 };
    if (mode === 'title') Object.assign(o, wide ? { ox: -R.view().w * 0.3 } : { oy: R.view().h * 0.12 }); if (mode === 'result') Object.assign(o, wide ? { ox: R.view().w * 0.36 } : {});
    R.draw(S, live ? sdt : 0, o);
  }
  function frame(now) {
    const raw = now - last; last = now; tick(Math.min(0.05, raw / 1000));
    // Slow machine: thin the decoration first, then the resolution. The rules never change.
    ema += (Math.min(80, raw) - ema) * 0.05;
    if (++warm > 60) { warm = 0; const q = ema > 24 ? Math.max(0.2, R.quality - 0.2) : ema < 18.5 ? Math.min(1, R.quality + 0.05) : R.quality; if (q !== R.quality) { const cut = q < 0.6 !== R.quality < 0.6 && q < R.quality; R.quality = R.fx.quality = q; if (cut) R.resize(); } }
    requestAnimationFrame(frame);
  }

  // Lettering is painted into the sprite sheet, so the fonts must be ready first
  const fonts = document.fonts ? Promise.race([Promise.all(['900 40px "GoRound TC"', '700 20px "GoRound TC"'].map((f) => document.fonts.load(f, '年A1'))), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();
  fonts.catch(() => {}).then(() => {
    try { R = PN.view = new PN.Renderer(cv); } catch (e) { $('nogl').hidden = false; $('title').hidden = true; console.error(e); return; }
    R.fx.calm = PN.save.data.settings.reduceFlash; R.fx.onShell = () => { if (!bot) audio.shell(); }; R.resize(); addEventListener('resize', () => R.resize());
    PN.debug = { play, go, tick, finish, get mode() { return mode; }, get sim() { return S; } };
    attract(); go('title'); document.body.classList.add('ready'); last = performance.now(); if (!/[?&]still/.test(location.search)) requestAnimationFrame(frame);
  });
})();
