/* The original game's entry: input, the fixed-step loop, and moving between screens.
   Nothing here runs until src/v3/app.js hands over; while V3 is up, this side stays asleep. */
globalThis.PN.bootOld = function () {
  'use strict';
  const PN = globalThis.PN; if (PN.wakeOld) { PN.wakeOld(); return; }
  const awake = (f) => (e) => { if (PN.live !== 3) f(e); }, addEventListener = (n, f, o) => globalThis.addEventListener(n, awake(f), o), listen = (n, f, o) => globalThis.document.addEventListener(n, awake(f), o);
  let ticking = false; PN.wakeOld = () => { PN.lang = PN.pickLang(); ui.statics(); if (told !== PN.lang) { told = PN.lang; if (R) R.rebuild(); } ui.show(mode); last = performance.now(); audio.boss = false; if (!ticking && !/[?&]still/.test(location.search)) { ticking = true; requestAnimationFrame(frame); } };
  const $ = (id) => document.getElementById(id), STEP = 1 / 60, ui = PN.ui, audio = PN.audio, cv = $('game');
  PN.save.load(); PN.lang = PN.pickLang(); let told = PN.lang; ui.statics();
  let R, S, bot = null, mode = 'title', acc = 0, last = 0, ema = 16, warm = 0, endT = 0, showT = 0, keyboard = false, tips = {};
  const keys = new Set(), ptr = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, mouse = { on: false, go: false, x: 0, y: 0 };

  /* ---- flow ---- */
  const dress = (boss) => { const d = PN.save.data; R.dress({ boss: boss || 0, outfit: d.outfit, pet: d.pet, form: PN.petForm(d.pets[d.pet] || 0) }); };
  function attract() {
    const st = PN.STAGES.filter((s) => !s.endless && PN.save.unlocked(s.id)).pop(); dress();
    S = PN.sim = new PN.Sim(Object.assign({}, st, { total: 1e9, alive: [[0, 620], [1, 620]], mix: [[0, { little: 1, quick: 0.12, fat: 0.01 }]], giants: [], push: 0.3, relic: [], goal: null, surprises: false }), { seed: (Math.random() * 1e6) | 0, meta: PN.meta(PN.save.data) });
    S.spells = { rocket: 3, sparkler: 3, bomb: 2, dragon: 2, thunder: 2 }; S.p.max = S.p.hp = 1e6; for (const e of S.foes) e.tier = (Math.random() * 4) | 0; bot = new PN.Bot(S, 0.85, 3); R.setLook(st.look); R.fx.clear(); audio.boss = false;
  }
  function go(name) { if (!bot) attract(); mode = name; ui.show(name); release(); }
  /* Before a night: three fortune sticks, once the first night has been won. Again after a night draws anew; restarting keeps the one she has. */
  let night = 's1', fate = null;
  function visit(id) { night = id; if (!PN.save.cleared('s1')) { play(id); return; } ui.fates = PN.drawFates(Math.random); ui.fateFor = id; go('fate'); }
  function play(id, stick) {
    const st = PN.stage(id); night = id; fate = stick || null; audio.start(); dress(st.endless ? 0 : st.look);
    S = PN.sim = new PN.Sim(st, { seed: (Math.random() * 1e9) | 0, meta: PN.meta(PN.save.data), fate }); S.view = R.view(); bot = null; tips = {}; acc = endT = 0; R.setLook(st.look); R.fx.clear(); R.cam.x = 0; R.cam.y = 60; audio.boss = false; ui.reset(); ui.ticks(st); mode = 'play'; ui.show('play'); keys.clear(); mouse.on = false; document.body.classList.remove('fever'); release();
    ui.banner(PN.t(id), fate ? PN.t('f_' + fate) : PN.t('horde', { n: st.total.toLocaleString('en-US') }), 2.4);
  }
  function finish() {
    const d = PN.save.data, st = S.stage; let best = false, fresh = 0;
    if (st.endless) { best = S.score > d.endlessBest && d.endlessBest > 0; d.endlessBest = Math.max(d.endlessBest, S.score); d.endlessTime = Math.max(d.endlessTime, Math.round(S.t)); } else if (S.state === 'won') { const o = d.stages[st.id] || { seals: [], best: 0 }, n = S.seals(); best = o.best > 0 && S.score > o.best; fresh = n.filter((x, i) => x && !o.seals[i]).length; d.stages[st.id] = { seals: n.map((x, i) => x || !!o.seals[i]), best: Math.max(o.best, S.score) }; }
    const money = PN.earn(S, fresh), pets = PN.save.adopt(); d.money += money; PN.save.write(); mode = 'result'; ui.result(S, { best, money, pets });
  }
  function pause() { if (mode !== 'play' || S.state !== 'play') return; release(); mode = 'pause'; ui.show('pause'); }
  function resume() { mode = 'play'; ui.show('play'); last = performance.now(); }

  /* ---- input: the last device used steers. Touch drags, the mouse only points, keys work at once ---- */
  const REACH = 46, stick = $('stick'), knob = $('knob');
  const home = { x: 0, y: 0 };
  function release() { ptr.id = null; stick.classList.remove('on'); stick.style.transform = knob.style.transform = ''; if (S && !bot) { S.input.x = S.input.y = 0; } }
  /* Of two opposite keys, the one pressed last wins, so quick turns never stall */
  const axis = (plus, minus) => { let v = 0; for (const k of keys) if (plus.includes(k)) v = 1; else if (minus.includes(k)) v = -1; return v; };
  function steer() {
    if (!S || bot) return; let x = 0, y = 0;
    if (ptr.id !== null) {
      x = (ptr.x - ptr.ox) / REACH; y = (ptr.y - ptr.oy) / REACH; let d = Math.hypot(x, y);
      if (d > 1) { ptr.ox = ptr.x - x / d * REACH; ptr.oy = ptr.y - y / d * REACH; x /= d; y /= d; d = 1; }
      stick.style.transform = `translate(${ptr.ox - home.x}px, ${ptr.oy - home.y}px)`; knob.style.transform = `translate(${x * REACH}px, ${y * REACH}px)`; if (d < 0.14) x = y = 0; else { x /= d; y /= d; }
    } else if (keys.size) { x = axis(['ArrowRight', 'KeyD'], ['ArrowLeft', 'KeyA']); y = axis(['ArrowDown', 'KeyS'], ['ArrowUp', 'KeyW']); } else if (mouse.on) {
      const [px, py] = R.toScreen(S.p.x, S.p.y - 14), dx = mouse.x - px, dy = mouse.y - py, d = Math.hypot(dx, dy);
      mouse.go = d > (mouse.go ? 14 : 28); if (mouse.go) { const k = Math.min(1, 0.35 + d / 90) / d; x = dx * k; y = dy * k; }
    }
    S.input.x = x || 0; S.input.y = y || 0;   // NaN until the first frame has placed the camera
  }
  const MOVES = { string: 'string', dash: 'dash', vortex: 'vortex', ult: 'ultimate' };
  function cast(kind) { if (mode !== 'play') return; if (S[MOVES[kind]]()) { tips[kind] = true; if (navigator.vibrate) navigator.vibrate(kind === 'ult' ? 90 : 35); } }
  const slip = (i) => { if (mode === 'play' && ui.slipReady() && S.choose(i)) { tips.g = true; if (navigator.vibrate) navigator.vibrate(20); } };
  $('slips').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-slip]'); if (!b || e.button > 0) return; e.preventDefault(); touching(e); audio.start(); slip(+b.dataset.slip); });
  for (const [id, kind] of [['midBtn', 'string'], ['dashBtn', 'dash'], ['whirlBtn', 'vortex'], ['ultBtn', 'ult']]) $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); touching(e); audio.start(); cast(kind); });
  // The pad and big buttons show on touch screens, or as soon as a finger touches any screen
  const touching = (e) => { if (e.pointerType !== 'mouse') document.body.classList.add('touch'); };
  if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
  addEventListener('pointerdown', touching, true);
  // Mouse: point to run, left button lights the string, right button calls the ultimate.
  // While one button is held, pressing another arrives as a pointermove.
  const click = (e) => { if (e.button === 0) cast('string'); else if (e.button === 2) cast('ult'); };
  const point = (e) => { if (Math.abs(e.clientX - mouse.x) + Math.abs(e.clientY - mouse.y) > 2) { mouse.x = e.clientX; mouse.y = e.clientY; if (mode === 'play' && !keys.size) { mouse.on = true; keyboard = false; } } };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); audio.start(); if (mode !== 'play') return; keyboard = false;
    if (e.pointerType === 'mouse') { point(e); click(e); return; }
    // The pad jumps to wherever the thumb lands. On the pad itself its centre stays put.
    // A new finger always takes over, so a lost touch can never leave her stuck
    mouse.on = false; stick.style.transform = ''; const box = stick.getBoundingClientRect(); home.x = box.left + box.width / 2; home.y = box.top + box.height / 2; stick.classList.add('on'); ptr.id = e.pointerId; ptr.x = ptr.ox = e.clientX; ptr.y = ptr.oy = e.clientY; if (Math.hypot(ptr.x - home.x, ptr.y - home.y) < 66) { ptr.ox = home.x; ptr.oy = home.y; } try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
  });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { point(e); if (e.button >= 0 && e.target === cv) click(e); } else if (e.pointerId === ptr.id) { ptr.x = e.clientX; ptr.y = e.clientY; } });
  addEventListener('pointerup', (e) => { if (e.pointerId === ptr.id) release(); });
  addEventListener('pointercancel', (e) => { if (e.pointerId === ptr.id) release(); });
  addEventListener('contextmenu', (e) => e.preventDefault());
  /* No zooming. iOS ignores user-scalable=no, and two quick taps can zoom even where touch-action
     forbids it, so the taps themselves are stopped. A stopped tap sends no click, so it is sent here.
     If the page is zoomed anyway, pinching stays free so the player can get back out. */
  const zoomed = () => !!window.visualViewport && visualViewport.scale > 1.02, hard = { passive: false, capture: true };
  let tapAt = -1e9, from = null;
  const isInput = (e) => e.target.closest && e.target.closest('input');
  listen('touchstart', (e) => { from = e.touches[0]; if (zoomed() || isInput(e)) return; if (e.cancelable && ((mode === 'play' && !e.target.closest('#pauseBtn')) || e.touches.length > 1)) e.preventDefault(); }, hard);
  listen('touchmove', (e) => { if (!zoomed() && e.cancelable && (mode === 'play' || e.touches.length > 1)) e.preventDefault(); }, hard);
  listen('touchend', (e) => {
    const quick = e.timeStamp - tapAt < 500; tapAt = e.timeStamp; if (!quick || !e.cancelable || isInput(e)) return; e.preventDefault();
    const b = e.target.closest && e.target.closest('button'), t = e.changedTouches[0]; if (b && from && Math.hypot(t.clientX - from.clientX, t.clientY - from.clientY) < 14 && !b.classList.contains('cast') && b.contains(document.elementFromPoint(t.clientX, t.clientY))) b.click();
  }, hard);
  for (const n of ['gesturestart', 'gesturechange']) listen(n, (e) => { if (!zoomed()) e.preventDefault(); }, hard);
  listen('dblclick', (e) => e.preventDefault(), hard);
  // Writing the viewport again makes iOS drop back to full size
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (!zoomed()) return; const m = document.querySelector('meta[name=viewport]'), v = m.content; m.content = v.replace('maximum-scale=1', 'maximum-scale=1.001'); setTimeout(() => { m.content = v; }, 60); });
  addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !document.hasFocus()) pause(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (['calendar', 'help', 'settings', 'shop', 'fate'].includes(mode)) go('title'); return; }
    if (e.code === 'KeyM' && !e.repeat) { audio.muted = !audio.muted; audio.apply(); return; }
    if (mode !== 'play') { const m = $(mode) && $(mode).querySelector('.main'); if (m && e.code === 'Enter' && document.activeElement === document.body) m.click(); return; }
    if (/^(Arrow|Key[WASD])/.test(e.code)) { if (!keys.has(e.code) || !e.repeat) { keys.delete(e.code); keys.add(e.code); } keyboard = true; mouse.on = false; e.preventDefault(); audio.start(); }
    // 1, 2 and 3 only ever pick a slip, so a late press never fires a move by accident
    const pick = /^(?:Digit|Numpad)([123])$/.exec(e.code); if (pick) { e.preventDefault(); if (!e.repeat) { keyboard = true; slip(pick[1] - 1); } return; }
    const move = { Space: 'string', ShiftLeft: 'dash', ShiftRight: 'dash', KeyQ: 'vortex', KeyE: 'ult', Enter: 'ult', Digit4: 'ult' }[e.code];
    if (move && !e.repeat) { e.preventDefault(); keyboard = true; cast(move); }
  });
  addEventListener('keyup', (e) => keys.delete(e.code));

  /* ---- buttons ---- */
  listen('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || b.classList.contains('cast') || b.dataset.slip) return; const d = b.dataset; audio.start(); audio.ui(b.classList.contains('main') || !!d.play);
    if (d.tab) { ui.tab = d.tab; ui.draw_shop(); } else if (d.buy) { const [kind, id] = d.buy.split(':'); if (PN.buy(PN.save.data, kind, id)) { PN.save.write(); if (kind === 'track' || kind === 'pet') audio.handle({ t: 'levelup' }); else audio.handle({ t: 'mastery' }); if (bot) { S.pet = null; attract(); } ui.bought = id; ui.draw_shop(); } } else if (d.go) go(d.go); else if (d.fate) play(night, d.fate); else if (b.id === 'fateSkip') play(night); else if (d.play) visit(d.play); else if (d.act) setting(d.act, b);
    else if (d.res) { if (d.res === 'days') go('calendar'); else if (d.res === 'shop') { attract(); go('shop'); } else visit(d.res === 'next' ? PN.STAGES[PN.STAGES.indexOf(S.stage) + 1].id : S.stage.id); } else if (b.id === 'startBtn' || b.id === 'shopPlay') visit((PN.STAGES.find((s) => !s.endless && !PN.save.cleared(s.id)) || PN.stage('sky')).id);
    else if (b.id === 'pauseBtn') pause(); else if (b.id === 'resumeBtn') resume(); else if (b.id === 'retryBtn') play(S.stage.id, fate); else if (b.id === 'quitBtn') { attract(); go('calendar'); }
  });
  const VFX = ['auto', 'low', 'mid', 'high'];
  function setting(act, b) {
    const s = PN.save.data.settings;
    if (act === 'flash') { s.reduceFlash = R.fx.calm = !s.reduceFlash; ui.calm(); b.textContent = PN.t(s.reduceFlash ? 'on' : 'off'); } else if (act === 'vfx') { s.vfx = VFX[(VFX.indexOf(s.vfx || 'auto') + 1) % 4]; quality(); b.textContent = PN.t('vfx_' + s.vfx); } else if (act === 'lang') { s.lang = PN.lang === 'zh' ? 'en' : 'zh'; PN.setLang(s.lang); told = PN.lang; ui.statics(); ui.draw_settings(); R.rebuild(); } else if (act === 'reset') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = PN.t('resetAsk'); return; } PN.save.reset(); attract(); ui.statics(); ui.draw_settings(); }
    PN.save.write();
  }
  listen('input', (e) => { const k = e.target.dataset.vol; if (!k) return; PN.save.data.settings[k] = +e.target.value; audio.start(); audio.apply(); PN.save.write(); });
  listen('visibilitychange', () => { if (document.hidden) pause(); audio.suspend(document.hidden); last = performance.now(); });

  /* ---- loop ---- */
  function drain() {
    for (const e of S.events) {
      R.fx.handle(e, S); if (bot) continue; audio.handle(e, S);
      if (e.t === 'spawn' && e.type !== 'boss') { ui.hint(PN.t('new_' + e.type), 5); if (e.type === 'giant') ui.banner(PN.t('giantCome'), '', 1.8, 'small'); } else if (e.t === 'foelevel' && e.n > 1 && !S.boss && e.n % 2) ui.banner(PN.t('foeUp', { n: e.n }), '', 1.5, 'small');
      else if (e.t === 'boss') { ui.banner(PN.t('come', { n: PN.t(ui.bossName(S)) }), '', 2.2, 'boss', true); ui.hint(PN.t('new_boss'), 6); } else if (news(e)) continue; else if (e.t === 'giantwarn') ui.banner(PN.t('giantWarn'), PN.t('giantWarnSub'), 2.6, 'small', true); else if (e.t === 'bosswarn') ui.banner(PN.t('bossWarn'), PN.t('bossWarnSub'), 2.8, 'small', true); else if (e.t === 'landmark') ui.banner(PN.t('m_' + e.kind), PN.t('mb_' + e.kind), 2.4, 'small', true); else if (e.t === 'coin') ui.coin(...R.toScreen(e.x, e.y)); else if (e.t === 'round') ui.banner(PN.t('roundN', { n: e.n }), '', 2); else if (e.t === 'ultend') ui.banner(PN.t('ultN', { n: e.n }), '', 1.8, 'boss');
      else if (e.t === 'hearth' && e.n > 7) ui.banner(PN.t('loopN', { n: e.n }), '', 1.5, 'boss'); else if (e.t === 'won') ui.banner(PN.t('won'), '', 4.5, 'boss', true);
      if (navigator.vibrate && e.t === 'hurt') navigator.vibrate(50); if (e.t === 'hurt') ui.hurt(); if (e.t === 'learn') ui.learn(S, e); else if (e.t === 'mastery') ui.mastery(e.n); else if (e.t === 'relic') ui.banner(PN.t('r_' + e.kind), '', 1.4, 'small'); else if (e.t === 'collapse' && e.n > 7) ui.banner(PN.t('whirlN', { n: e.n }), '', 1.2, 'small');
    }
    S.events.length = 0;
  }
  /* What the task, the surprises and the boss have to say. True when it was theirs. */
  function news(e) {
    const small = (a, b, sec) => ui.banner(PN.t(a), b ? PN.t(b) : '', sec || 2.4, 'small', true);
    switch (e.t) {
      case 'surprise': small('u_' + e.kind, 'ub_' + e.kind, 2.8); document.body.classList.toggle('fever', e.kind === 'fever'); return true;
      case 'feverend': document.body.classList.remove('fever'); return true;
      case 'pair': ui.duo(e.id); if (navigator.vibrate) navigator.vibrate(60); return true;
      case 'goaldone': ui.banner(PN.t('goalDone'), PN.t('goalGift'), 3, 'boss', true); return true;
      case 'chairdown': small('chairDown', 'chairDownB'); return true;
      case 'lampout': if (S.t > 5) ui.hint(PN.t('lampOut'), 3); return true;
      case 'grace': small('graceN', '', 1.4); return true;
      case 'offering': if (e.n > 2) ui.banner(PN.t('offerN', { n: e.n }), '', 1.4, 'small'); return true;
      case 'figure': if (e.n) ui.banner(PN.t('figureN', { n: e.n }), '', 1.8, 'boss'); return true;
      case 'fumble': ui.hint(PN.t('fumble'), 3); return true;
      case 'pickup': if (e.n === 5) ui.hint(PN.t('goldFull'), 4); return true;
      case 'caught': small('caught', 'caughtB', 2); return true;
      case 'thieftired': return true;
      case 'rage': small('rage_' + e.kind, 'rageb_' + e.kind, 3); return true;
      case 'shellbreak': small('shellOff', '', 1.8); return true;
      case 'boom': if (e.kind === 'bang' && e.n >= 4 && e.n % 4 === 0) ui.banner(PN.t('chainN', { n: e.n }), '', 1.1, 'small'); return false;
    }
    return false;
  }
  /* First-game tips: each shows once, when it becomes useful */
  function teach() {
    const key = keyboard || !document.body.classList.contains('touch') ? 'k' : '', say = (k, id, sec) => { tips[k] = true; ui.hint(PN.t(id), sec); };
    if (S.state !== 'play') return; const met = PN.save.data.met;
    // Tonight's task, a few seconds in; every round of an endless night brings another
    if (S.goal && !S.goal.done && tips.goal !== S.goal && S.t > 3.2 && S.goal.t > 2.5) { tips.goal = S.goal; ui.banner(PN.t('g_' + S.goal.kind), PN.t('gb_' + S.goal.kind), 4.5, 'small task', true); }
    // The first time in each yard, say what the glowing thing does
    for (const q of S.relics) if (q.cd <= 0 && !met[q.kind] && S.t > 9 && (PN.save.data.taught || S.t > 40)) { met[q.kind] = 1; PN.save.write(); ui.hint(PN.t('new_r_' + q.kind), 7); return; }
    if (PN.save.data.taught) return;
    if (!tips.a && S.t > 0.4) say('a', 'teach0' + key, 6); else if (!tips.g && S.offers.length && S.t > 3) say('g', 'teach6' + key, 6); else if (!tips.b && S.t > 7 && S.canString && S.str.pts.length > 40) say('b', 'teach1' + key, 12); else if (!tips.c && tips.string && S.stringCd < 3) say('c', 'teach2', 7); else if (!tips.e && S.t > 24 && S.canDash) say('e', 'teach4' + key, 7); else if (!tips.f && S.t > 34 && S.canVortex) say('f', 'teach5' + key, 8); else if (!tips.d && S.canUlt) { say('d', 'teach3' + key, 12); } else if (tips.ult && tips.string) { PN.save.data.taught = true; PN.save.write(); }
  }
  function tick(dt) {
    const fx = R.fx, live = mode === 'play' || mode === 'result' || bot; let sdt = dt;
    if (live) {
      if (fx.stop > 0) { fx.stop -= dt; sdt = dt * 0.12; }
      S.view = R.view(); steer(); acc += sdt;
      while (acc >= STEP) { acc -= STEP; if (bot) { S.level = 6; S.foeLevel = 1 + (S.tick * 7) % 14; bot.step(STEP); } S.step(STEP); }
      fx.tally(S); drain(); fx.burn(S, sdt); fx.step(sdt);
    }
    fx.camera(mode === 'pause' ? 0 : dt);
    if (mode === 'shop') ui.preview(dt);
    if (mode === 'play') {
      ui.hud(S, dt); teach(); if (S.surrounded) { const [x, y] = R.toScreen(S.p.x, S.p.y + 34); $('crowd').style.transform = `translate(${x}px, ${y}px) translateX(-50%)`; }
      if (S.state !== 'play') { if ((endT += dt) > (S.state === 'won' ? 4.2 : 1.5)) finish(); }
    }
    if ((S.state === 'won' || mode === 'title') && (showT -= dt) < 0) { showT = bot ? 0.55 : 0.1; const v = R.view(); fx.show(R.cx, R.cy + v.h * 0.35, v.w * 0.9, v.h * 0.7, bot ? 0 : 0.8); }
    audio.calm = mode !== 'play'; audio.heat = mode === 'play' ? Math.min(1, 0.25 + S.foes.length / 1600 + (S.boss || S.whirl || S.ultT > 0 ? 0.4 : 0)) : 0.1; audio.tick();
    const wide = R.W > R.H * 1.05, o = { demo: !!bot || mode === 'result', dim: mode === 'pause' ? 0.8 : bot && mode !== 'title' ? 1 : 0 };
    if (mode === 'title') Object.assign(o, wide ? { ox: -R.view().w * 0.1, oy: -R.view().h * 0.52 } : { oy: R.view().h * 0.12 }); if (mode === 'result') Object.assign(o, wide ? { ox: R.view().w * 0.36 } : {});
    R.draw(S, live ? sdt : 0, o);
  }
  /* Effect quality. Left on auto it starts from what the device looks like, thins out inside a grade first, then
     drops a grade; it climbs back only once, so it never flickers between two. The rules never change. */
  const GRADE = ['low', 'mid', 'high'], auto = { at: 2, spare: 1, falls: 0, good: 0 };
  function quality() { const v = PN.save.data.settings.vfx, fixed = GRADE.includes(v); R.level(fixed ? v : GRADE[auto.at], fixed ? 1 : auto.spare); }
  function adapt() {
    if (GRADE.includes(PN.save.data.settings.vfx)) return; const was = auto.at * 10 + auto.spare;
    if (ema > 24) { auto.good = 0; auto.spare -= 0.25; if (auto.spare < 0) { if (auto.at) { auto.at--; auto.falls++; auto.spare = 1; ema = 18; } else auto.spare = 0; } }
    else if (ema < 18.5) { if (auto.spare < 1) auto.spare = Math.min(1, auto.spare + 0.05); else if (auto.at < 2 && auto.falls < 2 && ++auto.good > 20) { auto.good = 0; auto.at++; auto.spare = 0.4; } }
    if (was !== auto.at * 10 + auto.spare) quality();
  }
  function frame(now) {
    if (PN.live === 3) { ticking = false; return; }
    const raw = now - last; last = now; const dt = Math.min(0.05, raw / 1000), bench = PN.debug; if (bench.before) bench.before(dt); tick(dt); if (bench.after) bench.after(performance.now() - now); ema += (Math.min(80, raw) - ema) * 0.05; if (++warm > 60) { warm = 0; adapt(); }
    requestAnimationFrame(frame);
  }

  // Lettering is painted into the sprite sheet, so the fonts must be ready first
  const fonts = document.fonts ? Promise.race([Promise.all(['900 40px "GoRound TC"', '700 20px "GoRound TC"'].map((f) => document.fonts.load(f, '年A1'))), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();
  fonts.catch(() => {}).then(() => {
    try { R = PN.view = new PN.Renderer(cv); } catch (e) { $('nogl').hidden = false; $('title').hidden = true; console.error(e); return; }
    R.fx.calm = PN.save.data.settings.reduceFlash; R.fx.onShell = () => { if (!bot) audio.shell(); }; if (matchMedia('(pointer:coarse)').matches) auto.at = 1; quality(); R.resize(); addEventListener('resize', () => R.resize());
    PN.debug = { play, go, tick, finish, quality, get mode() { return mode; }, get sim() { return S; } };
    attract(); go('title');
    if (/[?&#]vfx\b/.test(location.search + location.hash)) { const n = document.createElement('script'); n.src = 'src/dev/preview.js'; document.body.append(n); } document.body.classList.add('ready'); last = performance.now(); $('newBtn').addEventListener('click', () => PN.goNew()); if (!ticking && !/[?&]still/.test(location.search)) { ticking = true; requestAnimationFrame(frame); }
  });
};
