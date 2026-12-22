/* Entry point: input, the fixed-step loop, and moving between screens. */
(function () {
  'use strict';
  const AB = globalThis.AB, $ = (id) => document.getElementById(id), STEP = 1 / 60;
  AB.save.load(); AB.lang = AB.pickLang();
  const oldR = new AB.Renderer($('game')), newR = new AB.SurgeRenderer($('game')), app = AB.surgeApp, ui = AB.ui, audio = AB.audio, hud = AB.hud;
  let R = AB.renderer = newR, S, mode = 'title', acc = 0, last = performance.now(), ema = 16, endT = 0, pid = null, touch = false, warm = 0;

  app.init(newR);

  /* ---- flow ---- */
  /* Two games share the canvas: V2.1 (app) and the original campaign. */
  function use(r) { if (R === r) return; R.stone = R.layer = R.bloomA = R.bloomB = R.vig = null; R = AB.renderer = r; R.resize(); }
  function go(name) {
    if (!app.on || app.mode !== 'demo') { use(newR); app.demo(); }
    mode = name; ui.show(name); pid = null; audio.hold(false);
    if (name === 'surge') AB.surgeUI.hub(AB.SurgeRun.saved());
  }
  app.onplay = () => { use(newR); mode = 'surge-play'; pid = null; };
  function play(id) {
    const L = id === 'endless' ? AB.ENDLESS : AB.LEVELS[AB.levelIndex(id)];
    ui.select(id); audio.start(); app.on = false; document.body.classList.remove('surging'); use(oldR);
    S = AB.sim = new AB.Sim(L, { seed: app.seed(), forge: AB.save.data.forge });
    R.fx.clear(); R.fx.blaze = 0; hud.reset(); acc = 0; endT = 0;
    audio.root = AB.CHAPTERS[L.ch - 1].root; audio.boss = false;
    mode = 'play'; ui.show('play');
    if (L.tutorial) hud.hint(AB.t('tut0')); else { hud.banner(AB.t('l' + id), L.boss ? '' : AB.t(L.endless ? 'bendless' : 'b' + id), 3.2); if (L.teach) hud.hint(AB.t('teach_' + L.teach), 11); }
  }
  function finish() {
    const won = S.state === 'won', L = S.level, d = AB.save.data;
    let dust = Math.round(S.score / 2500) + (won ? 20 : 4), best = false;
    if (L.endless) { best = S.score > d.endlessBest; d.endlessBest = Math.max(d.endlessBest, S.score); d.endlessFloor = Math.max(d.endlessFloor, S.floor); dust = Math.min(400, dust); }
    else if (won) {
      const old = d.levels[L.id] || { stars: [false, false, false], best: 0 }, st = S.stars();
      dust += st.filter((x, i) => x && !old.stars[i]).length * 30;
      best = old.best > 0 && S.score > old.best;
      d.levels[L.id] = { stars: old.stars.map((x, i) => x || st[i]), best: Math.max(old.best, S.score) };
    }
    d.dust += dust; AB.save.write();
    mode = 'result'; ui.result(S, { dust, best });
  }
  function pause() { if (app.on) { if (app.pause()) { pid = null; ui.show('pause'); } return; } if (mode === 'play' && S.state === 'play') { mode = 'pause'; ui.show('pause'); audio.hold(false); if (S.cur.down) S.pointer('up', S.cur.rx, S.cur.ry); pid = null; } }
  function resume() { if (app.on) { app.unpause(); ui.show('surge-play'); return; } mode = 'play'; ui.show('play'); }
  function takeCard(id) { if (mode !== 'draft') return; S.takeUpgrade(id); audio.seq([660, 880, 1320], 0.06, 'triangle', 0.16); resume(); }

  /* ---- pointer ---- */
  const cv = $('game');
  const surging = () => app.on && app.mode === 'play';
  const send = (type, e) => { const [x, y] = R.toWorld(e.clientX, e.clientY); S.pointer(type, x, y, 0, touch ? -46 / R.scale : 0); };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); audio.start();
    if (!(mode === 'play' || surging()) || pid !== null) return;      // a second finger never takes over
    pid = e.pointerId; touch = e.pointerType === 'touch';
    try { cv.setPointerCapture(pid); } catch (err) { /* synthetic events */ }
    if (surging()) app.down(e); else send('down', e);
  });
  addEventListener('pointermove', (e) => { if (surging()) { if (pid === null ? e.pointerType === 'mouse' : pid === e.pointerId) app.send('move', e); return; } if (mode === 'play' && (pid === null ? e.pointerType !== 'touch' : pid === e.pointerId)) send('move', e); });
  const up = (e) => { if (pid !== e.pointerId) return; pid = null; if (mode === 'play') send('up', e); };
  addEventListener('pointerup', (e) => { if (!surging()) return up(e); if (pid === e.pointerId) { pid = null; app.send('up', e); } });
  addEventListener('pointercancel', (e) => { if (!surging()) return up(e); if (pid === e.pointerId) { pid = null; app.cancel(); } });      // the system took the finger: no finisher
  addEventListener('blur', () => { if (surging()) { pid = null; app.cancel(); } });
  addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---- buttons ---- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    audio.start(); if (!b.dataset.up) audio.ui(b.classList.contains('main'));
    const d = b.dataset;
    if (d.go) go(d.go);
    else if (d.id) { if (ui.selected === d.id) play(d.id); else { ui.select(d.id); document.querySelectorAll('.lvl').forEach((n) => n.classList.toggle('sel', n === b)); ui.brief(); } }
    else if (d.buy) ui.buy(d.buy);
    else if (d.up) takeCard(d.up);
    else if (d.mod) app.takeModule(d.mod);
    else if (d.practice) app.practice(+d.practice);
    else if (d.surge) { if (d.surge === 'hub') go('surge'); else app.act(d.surge); }
    else if (d.sset) surgeSetting(d.sset, b);
    else if (d.res) { if (d.res === 'map') go('map'); else play(d.res === 'next' ? AB.LEVELS[AB.levelIndex(S.level.id) + 1].id : S.level.id); }
    else if (d.act) setting(d.act, b);
    else ({
      playBtn: () => { if (AB.SurgeRun.saved()) app.resume(); else app.newRun(); }, menuBtn: () => go('surge'),
      oldBtn: () => play(AB.save.cleared('1-1') ? ui.nextLevel() || 'endless' : '1-1'),
      mapBtn: () => { ui.select(ui.nextLevel() || '3-4'); go('map'); }, forgeBtn: () => go('forge'), codexBtn: () => go('codex'), setBtn: () => go('settings'),
      goBtn: () => play(ui.selected), endlessBtn: () => { ui.select('endless'); document.querySelectorAll('.lvl').forEach((n) => n.classList.remove('sel')); ui.brief(); },
      pauseBtn: pause, resumeBtn: resume, retryBtn: () => { if (app.on) app.act('restart'); else play(S.level.id); }, quitBtn: () => go(app.on ? 'surge' : 'map')
    }[b.id] || (() => {}))();
  });
  function setting(act, b) {
    const s = AB.save.data.settings;
    if (act === 'flash') { s.reduceFlash = !s.reduceFlash; b.textContent = AB.t(s.reduceFlash ? 'on' : 'off'); }
    else if (act === 'vibrate') { s.vibrate = s.vibrate === false; b.textContent = AB.t(s.vibrate ? 'on' : 'off'); }
    else if (act === 'mute') { audio.muted = !audio.muted; audio.apply(); b.textContent = AB.t(audio.muted ? 'on' : 'off'); }
    else if (act === 'lang') { AB.lang = s.lang = AB.lang === 'zh' ? 'en' : 'zh'; ui.statics(); ui.settings(); }
    else if (act === 'reset') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = AB.t('resetAsk'); return; } AB.save.reset(); ui.settings(); }
    AB.save.write();
  }
  function surgeSetting(k, b) {
    const s = AB.surgeSave.set;
    if (k === 'disc') { s.disc = s.disc === 'fit' ? 'original' : 'fit'; newR.resize(); } else if (k === 'opening') s.opening = s.opening === 24 ? 48 : 24; else s[k] = !s[k];
    b.textContent = k === 'disc' ? AB.t('s_disc_' + s.disc) : k === 'opening' ? s.opening : AB.t(s[k] ? 'on' : 'off'); AB.save.write();
  }
  document.addEventListener('input', (e) => { const k = e.target.dataset.vol; if (!k) return; AB.save.data.settings[k] = +e.target.value; e.target.style.setProperty('--v', e.target.value * 100 + '%'); audio.start(); audio.apply(); AB.save.write(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'p') { if (app.on && app.mode === 'play') pause(); else if (app.on && app.mode === 'pause') resume(); else if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (['surge', 'map', 'forge', 'codex', 'settings'].includes(mode)) go('title'); }
    else if (e.key === 'm') { audio.muted = !audio.muted; audio.apply(); }
    else if ((mode === 'draft' || app.on && app.mode === 'draft') && /[1-4]/.test(e.key)) { const c = document.querySelectorAll('.card')[e.key - 1]; if (c) c.click(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); audio.suspend(document.hidden); last = performance.now(); });

  /* ---- loop ---- */
  function drain() {
    for (const e of S.events) {
      R.fx.handle(e, S);
      audio.handle(e, S); hud.handle(e, S);
      if (e.t === 'spawn') AB.save.data.seen[e.type] = true;
      else if (e.t === 'boss') audio.boss = true;
      else if (e.t === 'floor') audio.root = AB.CHAPTERS[(e.n - 1) % 3].root;
      else if (e.t === 'won' || e.t === 'lost') { audio.boss = false; audio.hold(false); }
      if ((e.t === 'hurt' || e.t === 'break') && navigator.vibrate && AB.save.data.settings.vibrate !== false) navigator.vibrate(e.t === 'hurt' ? 60 : 25);
    }
    S.events.length = 0;
  }
  function frame(now) {
    const raw = now - last; last = now;
    if (app.on) app.tick(now, Math.min(0.1, raw / 1000)); else tick(Math.min(0.05, raw / 1000));
    // Shed decoration on slow machines: bloom and sparks first, then resolution
    ema += (Math.min(80, raw) - ema) * 0.05;
    if (++warm > 90) { const q = ema > 30 ? Math.max(0.3, R.quality - 0.15) : ema < 18.5 ? Math.min(1, R.quality + 0.05) : R.quality; warm = 45; if (q !== R.quality) { const cut = (q < 0.6) !== (R.quality < 0.6); R.quality = q; if (cut && q < 0.6) { R.resize(); console.info('AFTERBURST: lower glow resolution', { quality: +q.toFixed(2), frameMs: +ema.toFixed(1), drawMs: +(newR.perf.draw).toFixed(1), simMs: +(newR.perf.sim).toFixed(2) }); } } }
    requestAnimationFrame(frame);
  }
  function tick(dt) {
    const running = mode === 'play' || mode === 'result';
    if (running) {
      acc += dt;
      while (acc >= STEP) { acc -= STEP; S.step(STEP); }
      drain();
    }
    if (mode === 'play') {
      hud.update(S, dt); audio.hold(S.cur.down && S.state === 'play', S.held);
      if (S.draftDue && !S.cur.down && S.state === 'play') { mode = 'draft'; ui.draftWith(S.draftCards()); audio.seq([660, 880, 1320], 0.09, 'triangle', 0.14); }
      if (S.state !== 'play' && (endT += dt) > (S.state === 'won' ? 2 : 1.3)) finish();
    }
    audio.intensity = mode === 'play' && S.state === 'play' ? Math.min(1, 0.5 + S.win.onCount / S.win.total * 0.25 + (S.mult - 1) * 0.04 + (audio.boss ? 0.2 : 0)) : 0.22;
    audio.tick();
    const wide = !R.tall, o = {};
    if (mode === 'result') Object.assign(o, wide ? { ox: -R.W * 0.17, zoom: 0.94 } : { oy: -R.H * 0.22 });
    R.draw(S, running ? dt : 0, o);
  }
  AB.debug = { play, go, tick, app, get mode() { return app.on ? app.mode : mode; }, get perf() { return newR.perf; } };

  addEventListener('resize', () => { if (R === newR) { if (app.resized()) pid = null; } else R.resize(); });
  R.resize(); ui.statics(); go('title');
  // Canvas text needs the fonts loaded before it is drawn
  if (document.fonts) Promise.all(['900 40px "AB Serif TC"', '700 40px "AB Gotisch"'].map((f) => document.fonts.load(f, '爆A'))).then(() => ui.statics(), () => {});
  requestAnimationFrame(frame);
})();
