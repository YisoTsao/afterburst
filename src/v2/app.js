/* V2's entry: the switch between V2 and the original, screens, input, and the fixed-step loop. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D2, P = PN.profile2, U = PN.ui2, audio = PN.audio, root = document.getElementById('v2'), STEP = PN.STEP2, $ = (s) => root.querySelector(s), DEV = /[?&#]dev\b/.test(location.search + location.hash);
  let V = null, S = null, demo = null, mode = 'choose', pick = 'fire', acc = 0, last = 0, raf = 0, wait = 0, endT = 0, count = 0, dpr = 1, img = null, seedNext = 0, frames = [], tips = {}, bot = null, K = 1;

  /* ---- layout ---- the picture keeps 390 across; wide screens get it centred at 390 by 700 */
  function layout() {
    const W = root.clientWidth, H = root.clientHeight; if (!W || !H) return; const w = Math.min(W, Math.round(H * 390 / 700)), touch = root.classList.contains('touch'), css = root.style; dpr = Math.min(window.devicePixelRatio || 1, P.data.settings.vfx === 'low' ? 1.5 : 3);
    css.setProperty('--w', w + 'px'); css.setProperty('--u', w / 760 + 'px'); css.setProperty('--c', Math.min(w / 760, H / 1352) + 'px'); css.setProperty('--side', (touch && w < 300 ? Math.max(0, 12) : (W - w) / 2) + 'px'); root.classList.toggle('apart', (W - w) / 2 > 130); root.classList.toggle('tight', w <= 345 && !(touch && w < 300));
    release(); K = w / 390; if (V) V.resize(w, H, dpr);
  }

  /* ---- flow ---- */
  function choosing(id) { mode = 'choose'; S = null; bot = null; pick = id || P.data.lastWeapon || 'fire'; U.choose(P, pick); release(); root.classList.remove('low'); }
  function start(id) {
    if (!P.open(id)) return; P.data.lastWeapon = pick = id; P.write(); const seed = seedNext || (Math.random() * 1e9) | 0; S = new PN.Sim2({ seed, main: id, runId: Date.now().toString(36) + '-' + seed.toString(36) }); PN.sim2 = S; V.fx.clear(); V.fx.calm = P.data.settings.calm; V.fx.numbers = P.data.settings.numbers; acc = endT = count = 0; tips = {}; frames.length = 0; U.fresh(); U.count(0); play(); audio.boss = false; last = performance.now();
  }
  function play() { mode = 'play'; U.show(null); release(); }
  function pause() { if (mode !== 'play' || !S || S.phase !== 'play') return; count = 0; U.count(0); mode = 'pause'; release(); U.paused(S, P); }
  function resume() { if (mode !== 'pause') return; play(); count = 3; U.count(3); }
  function finish() { mode = 'end'; const best = S.score > P.data.best && P.data.best > 0; P.settle(S); U.result(S, P, best); release(); }

  /* ---- hands ---- each finger keeps the job it started with */
  const REACH = 40, CANCEL = 120, keys = new Set(), stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, mouse = { on: false, go: false, x: 0, y: 0 }, hand = { id: null, kind: '', el: null, x0: 0, y0: 0, dx: 0, dy: 0 }; let pad, knob;
  function release() { stick.id = null; if (hand.el) hand.el.classList.remove('held', 'off'); hand.id = null; hand.el = null; keys.clear(); mouse.on = false; if (S) S.input.x = S.input.y = 0; if (pad) pad.style.transform = knob.style.transform = ''; }
  const axis = (plus, minus) => { let v = 0; for (const k of keys) if (plus.includes(k)) v = 1; else if (minus.includes(k)) v = -1; return v; };
  function steer() {
    let x = 0, y = 0;
    if (stick.id !== null) { x = (stick.x - stick.ox) / REACH; y = (stick.y - stick.oy) / REACH; let d = Math.hypot(x, y); if (d > 1) { stick.ox = stick.x - x / d * REACH; stick.oy = stick.y - y / d * REACH; x /= d; y /= d; d = 1; } pad.style.transform = `translate(${stick.ox - stick.hx}px,${stick.oy - stick.hy}px)`; knob.style.transform = `translate(${x * 32}px,${y * 32}px)`; if (d < 0.14) x = y = 0; } else if (keys.size) { x = axis(['ArrowRight', 'KeyD'], ['ArrowLeft', 'KeyA']); y = axis(['ArrowDown', 'KeyS'], ['ArrowUp', 'KeyW']); } else if (mouse.on && V.cx !== undefined) { const r = V.c.getBoundingClientRect(), [px, py] = V.screen(S.p.x, S.p.y), dx = mouse.x - r.left - px, dy = mouse.y - r.top - py, d = Math.hypot(dx, dy); mouse.go = d > (mouse.go ? 9 : 20); if (mouse.go) { x = dx / d; y = dy / d; } }
    S.input.x = x; S.input.y = y;
  }
  const aimed = () => { const far = Math.hypot(hand.dx, hand.dy); return { kind: hand.kind, far, off: far > CANCEL, a: Math.atan2(hand.dy, hand.dx), x: hand.dx / 80 * D.VORTEX.range, y: hand.dy / 80 * D.VORTEX.range }; };
  function cast(kind, m) {
    if (mode !== 'play' || count > 0) return; const drag = m && m.far > 16; let v; if (drag && kind === 'vortex') { const d = Math.hypot(m.x, m.y), k = Math.min(1, D.VORTEX.range / d); v = { x: m.x * k, y: m.y * k }; }
    const was = S.can(kind), ok = kind === 'cannon' ? S.cannon(drag ? m.a : null) : kind === 'vortex' ? S.vortex(v) : S[kind](); if (ok) { tips[kind] = 1; if (navigator.vibrate) navigator.vibrate(kind === 'ult' ? 60 : 20); } else if (was) U.tip('附近沒有年獸，招式保留', 1.4);
  }
  function touching(e) { if (e.pointerType !== 'mouse' && !root.classList.contains('touch')) { root.classList.add('touch'); layout(); } }
  function bind() {
    pad = $('.pad'); knob = $('.pad i'); const cv = V.c;
    root.addEventListener('pointerdown', (e) => { touching(e); audio.start(); }, true);
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (mode !== 'play') return; if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = !keys.size; if (e.button === 0) cast('cannon'); else if (e.button === 2) cast('ult'); return; }
      if (stick.id !== null) return; pad.style.transform = ''; const b = pad.getBoundingClientRect(); stick.hx = b.left + b.width / 2; stick.hy = b.top + b.height / 2; stick.id = e.pointerId; stick.x = stick.ox = e.clientX; stick.y = stick.oy = e.clientY; if (Math.hypot(e.clientX - stick.hx, e.clientY - stick.hy) < 58) { stick.ox = stick.hx; stick.oy = stick.hy; } try { cv.setPointerCapture(e.pointerId); } catch (err) { /* made by a test */ }
    });
    for (const b of root.querySelectorAll('.move')) b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (mode !== 'play' || (e.pointerType === 'mouse' && e.button)) return; const kind = b.dataset.move; if (kind === 'dash' || kind === 'ult') { cast(kind); return; } if (hand.id !== null || !S.can(kind)) return; const r = b.getBoundingClientRect(); hand.id = e.pointerId; hand.kind = kind; hand.el = b; hand.x0 = r.left + r.width / 2; hand.y0 = r.top + r.height / 2; hand.sx = e.clientX; hand.sy = e.clientY; hand.dx = hand.dy = 0; b.classList.add('held'); try { b.setPointerCapture(e.pointerId); } catch (err) { /* made by a test */ }
    });
    addEventListener('pointermove', (e) => {
      if (PN.live !== 2) return; if (e.pointerId === hand.id) { const far = Math.hypot(e.clientX - hand.x0, e.clientY - hand.y0); hand.dx = e.clientX - hand.sx; hand.dy = e.clientY - hand.sy; if (far > CANCEL) { hand.dx = e.clientX - hand.x0; hand.dy = e.clientY - hand.y0; } hand.el.classList.toggle('off', aimed().off); } else if (e.pointerId === stick.id) { stick.x = e.clientX; stick.y = e.clientY; } else if (e.pointerType === 'mouse' && mode === 'play') { if (Math.abs(e.clientX - mouse.x) + Math.abs(e.clientY - mouse.y) > 2) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = !keys.size && e.target === cv; } if (e.button === 2 && e.target === cv) cast('ult'); else if (e.button === 0 && e.target === cv) cast('cannon'); }
    });
    addEventListener('pointerup', (e) => { if (e.pointerId === hand.id) { const m = aimed(), k = hand.kind; hand.el.classList.remove('held', 'off'); hand.id = null; hand.el = null; if (!m.off) cast(k, m); } if (e.pointerId === stick.id) letGo(); });
    addEventListener('pointercancel', (e) => { if (e.pointerId === hand.id) { hand.el.classList.remove('held', 'off'); hand.id = null; hand.el = null; } if (e.pointerId === stick.id) letGo(); });
    const letGo = () => { stick.id = null; pad.style.transform = knob.style.transform = ''; };
    // A finger the browser lost track of must never keep her running
    addEventListener('touchend', (e) => { if (PN.live === 2 && !e.touches.length && stick.id !== null) letGo(); });
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    // No zoom: iOS ignores the viewport's word, so the gestures themselves are stopped inside the game
    for (const n of ['touchstart', 'touchmove']) root.addEventListener(n, (e) => { if (e.cancelable && (e.touches.length > 1 || e.target === cv || (e.target.closest && e.target.closest('.move')))) e.preventDefault(); }, { passive: false }); let tapped = 0;
    root.addEventListener('touchend', (e) => { const quick = e.timeStamp - tapped < 350; tapped = e.timeStamp; if (!quick || !e.cancelable) return; const b = e.target.closest && e.target.closest('button:not(.move)'); if (b || !e.target.closest('.dev')) { e.preventDefault(); if (b) b.click(); } }, { passive: false });
    root.addEventListener('click', click); addEventListener('keydown', keydown); addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('resize', () => { if (PN.live === 2) layout(); });
    addEventListener('blur', () => { if (PN.live === 2 && !document.hasFocus()) pause(); }); document.addEventListener('visibilitychange', () => { if (PN.live !== 2) return; if (document.hidden) pause(); audio.suspend(document.hidden); last = performance.now(); });
  }
  function keydown(e) {
    if (PN.live !== 2 || /INPUT|SELECT/.test(e.target.tagName)) return; const c = e.code; if (/^(Arrow|Space)/.test(c)) e.preventDefault();
    if (mode === 'play') { if (c === 'Escape' || c === 'KeyP') { pause(); return; } if (/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(c)) { if (!e.repeat || !keys.has(c)) { keys.delete(c); keys.add(c); } mouse.on = false; audio.start(); return; } const m = { Space: 'dash', KeyJ: 'cannon', KeyK: 'vortex', KeyL: 'ult' }[c]; if (m && !e.repeat) cast(m); return; }
    if (e.repeat) return; const n = /^(?:Digit|Numpad)([1-3])$/.exec(c); if (mode === 'up') { if (n) take(+n[1] - 1); else if (c === 'KeyR') again(); return; } if (mode === 'pause' && c === 'Escape') { resume(); return; } if ((c === 'Enter' || c === 'Space') && document.activeElement === document.body) { const b = root.querySelector('.scr:not([hidden]) .go'); if (b && !b.disabled) b.click(); }
  }
  let token = 0;
  function take(i) { if (mode !== 'up' || performance.now() < U.readyAt || !S.choose(i, token)) return; audio.ui(true); after(); }
  function again() { if (mode === 'up' && S.redraw(token)) { audio.ui(); offer(); } }
  function offer() { mode = 'up'; token = S.offer.id; release(); U.cards(S); }
  function after() { if (S.phase === 'levelup') offer(); else { play(); last = performance.now(); } }
  function click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled || b.dataset.move) return; const d = b.dataset;
    if (d.pick) { audio.ui(); pick = d.pick; U.choose(P, pick); demo.t = 0; } else if (d.card) take(+d.card); else if (d.ban) { if (mode === 'up' && performance.now() >= U.readyAt && S.ban(+d.ban, token)) { audio.ui(); offer(); } } else if (d.set) setting(d.set); else if (b.classList.contains('hold')) pause(); else if (d.act === 'go') { audio.ui(true); start(pick); } else if (d.act === 'again') again(); else if (d.act === 'resume') resume(); else if (d.act === 'retry') { leave(); start(S.main.id); } else if (d.act === 'swap') { leave(); choosing(S.main.id); } else if (d.act === 'old') PN.goOld();
  }
  /* Walking out of a night still pays what it earned */
  function leave() { if (S && S.phase !== 'won' && S.phase !== 'lost') { S.end('left'); P.settle(S); } }
  function setting(k) { const s = P.data.settings; if (k === 'music' || k === 'sfx') s[k] = s[k] <= 0 ? 0.35 : s[k] < 0.5 ? 0.8 : 0; else if (k === 'vfx') { s.vfx = { auto: 'high', high: 'low', low: 'auto' }[s.vfx] || 'auto'; quality(); } else s[k] = !s[k]; V.fx.calm = s.calm; V.fx.numbers = s.numbers; P.write(); audio.apply(); U.paused(S, P); }
  function quality() { const v = P.data.settings.vfx; V.fx.drop = v === 'low' ? 3 : 0; V.fx.good = V.fx.bad = 0; layout(); }

  /* ---- what is heard and said ---- */
  function drain() {
    for (const e of S.events) {
      V.fx.handle(e, S); switch (e.t) {
        case 'kill': audio.handle({ t: 'kill', n: S.streak, type: e.type === 'elite' ? 'fat' : 'little' }); break; case 'burst': audio.handle({ t: 'boom', kind: 'rocket' }); break; case 'charm': audio.tone(1500, 0.05, 'triangle', 0.022, 700); break; case 'cannon': audio.handle({ t: 'dashend' }); break; case 'ult': audio.handle({ t: 'collapse' }); break; case 'hurt': audio.handle(e); if (navigator.vibrate) navigator.vibrate(40); if (!tips.hurt && !P.data.taught) { tips.hurt = 1; U.tip(root.classList.contains('touch') ? '被圍住就按「衝刺」脫身' : '被圍住就按空白鍵衝刺脫身', 4); } break;
        case 'wave': if (e.n > 1) { U.note(`第 ${e.n} 波`); audio.handle({ t: 'foelevel', n: e.n }); } break; case 'warn': audio.handle({ t: 'aim' }); if (!tips.warn) { tips.warn = 1; U.tip('紅色虛線會受傷，用衝刺躲開', 4); } break; case 'dash': case 'vortex': case 'coin': case 'won': case 'lost': audio.handle(e); break; case 'levelup': audio.handle(e); break;
      }
    } S.events.length = 0;
  }
  function tick(dt, now) {
    if (mode === 'choose') { audio.calm = true; audio.heat = 0.1; audio.tick(); demo.step(dt, pick, V, K, dpr); return; }
    let run = 0; if (mode === 'play') {
      if (count > 0) { const n = Math.ceil(count); count -= dt; const m = Math.ceil(Math.max(0, count)); if (m !== n) U.count(m); steer(); } else {
        if (!tips.move && S.t > 0.3) { tips.move = 1; if (!P.data.taught) U.tip(root.classList.contains('touch') ? '拖曳移動，法寶自動攻擊' : '滑鼠指哪跑哪，或按 WASD；法寶自動攻擊', 5); } if (tips.move && S.t > 40 && !P.data.taught) { P.data.taught = true; P.write(); }
        steer(); acc += dt; let n = 0; while (acc >= STEP && S.phase === 'play' && n < 6) { acc -= STEP; n++; if (bot) bot.step(); S.step(); } if (acc > STEP * 6) acc = 0; run = dt; drain();   // a slow machine slows down; it never jumps
      }
      U.hud(S, dt); if (S.phase === 'levelup') offer(); else if (S.phase !== 'play' && (endT += dt) > 1.1) finish();
    }
    V.fx.step(run || (mode === 'play' ? dt : 0)); V.draw(S, run, hand.id !== null ? aimed() : null); audio.calm = mode !== 'play'; audio.heat = mode === 'play' ? Math.min(1, 0.25 + S.foes.length / 700) : 0.1; audio.tick(); void now;
  }
  function frame(now) {
    raf = 0; if (PN.live !== 2) return; raf = requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(0.1, Math.max(0, real)); last = now; const t0 = performance.now(); tick(dt, now); const cost = performance.now() - t0;
    if (real < 0.5 && mode === 'play') { frames.push(real * 1000); if (frames.length > 600) frames.shift(); if (P.data.settings.vfx === 'auto') { K2.t += dt; K2.n++; if (K2.t >= 0.5) { V.fx.pace(K2.n / K2.t, K2.t); K2.fps = K2.n / K2.t; K2.t = K2.n = 0; } } } if (DEV) report(cost);
  }
  const K2 = { t: 0, n: 0, fps: 60 };

  /* ---- the workshop ---- only with #dev in the address */
  let panel = null, seenAt = 0;
  function workshop() {
    panel = document.createElement('div'); panel.className = 'dev'; const B = (n, f) => { const b = document.createElement('button'); b.textContent = n; b.onclick = (e) => { e.stopPropagation(); f(); }; panel.append(b); return b; }, seed = document.createElement('input'); seed.placeholder = 'seed'; seed.onchange = () => { seedNext = +seed.value | 0; }; panel.append(seed);
    for (const id in D.WEAPONS) if (D.WEAPONS[id].ready) B(D.WEAPONS[id].tag, () => { leave(); start(id); }); for (let i = 2; i <= 7; i++) B('波' + i, () => { if (S) { S.wave = i - 1; S.waves = i - 1; for (const e of S.foes) e.dead = true; S.kills = D.WAVES.slice(0, i - 1).reduce((s, w) => s + w.n, 0); S.nextWave(); } });
    B('升級', () => { if (S) S.xp += D.need(S.level); }); for (const n of [100, 300, 600, 1000, 1200]) B('+' + n, () => { if (S) stress(n); }); B('不死', () => { if (S) S.safe = !S.safe; }); B('不升級', () => { if (S) S.calm = !S.calm; }); B('碰撞框', () => { V.boxes = !V.boxes; }); B('特效', () => { V.fx.drop = V.fx.drop ? 0 : 4; }); B('預警', () => { if (S) for (const a of [-0.4, 0, 0.4]) S.warn({ kind: 'lane', x: S.p.x, y: S.p.y - 180, a: Math.PI / 2 + a, len: 420, w: 36, wait: 1, dmg: 20 }); }); B('拍地', () => { if (S) S.warn({ kind: 'circle', x: S.p.x, y: S.p.y, r: 95, wait: 1.2, dmg: 25 }); }); B('滿氣', () => { if (S) S.energy = 100; }); B('機器人', () => { bot = bot ? null : new PN.Bot2(S, 0.9, 3); }); B('報表', () => { panel.out.textContent = P.data.reports.slice(-8).map((r) => `${r.main} ${r.won ? '勝' : '負'}W${r.wave} ${r.t}s 首升${r.firstUp} Lv${r.level} ${r.kpm}/分`).join('\n'); seenAt = performance.now() + 6000; });
    panel.out = document.createElement('pre'); panel.append(panel.out); root.append(panel);
  }
  /* n beasts that stay on the screen, for measuring */
  function stress(n) { S.free = true; const r = PN.makeRng(n); for (let i = 0; i < n; i++) S.spawn(i % 20 ? 'nian' : 'elite', S.cx + (r() - 0.5) * 380, S.cy + (r() - 0.5) * 680, { hp: 1e9, max: 1e9 }); }
  const stats = () => { const f = frames.slice(-600).sort((a, b) => a - b); return { fps: f.length ? 1000 / (f.reduce((a, b) => a + b, 0) / f.length) : 0, p95: f[Math.floor(f.length * 0.95)] || 0 }; };
  function report(cost) { if (performance.now() - seenAt < 300) return; seenAt = performance.now(); const q = stats(); panel.out.textContent = S ? `fps ${q.fps.toFixed(0)} p95 ${q.p95.toFixed(1)}ms js ${cost.toFixed(1)}\n怪 ${S.foes.length} 見 ${V.shown} 批 ${V.gl.calls} 片 ${V.gl.quads}\n降檔 ${V.fx.drop} 裝飾 ${V.fx.live}/${V.fx.cap}\nseed ${S.seed}\nt ${S.t.toFixed(1)} hp ${S.p.hp} 氣 ${S.energy.toFixed(0)}` : ''; }

  /* ---- the switch ---- V2 opens by default. The original stays whole, one tap away, and remembers the choice. */
  const remember = (v) => { try { localStorage.setItem('pilipanian.edition', v); } catch (e) { /* not kept */ } };
  PN.goOld = () => { if (S && mode !== 'choose') leave(); PN.live = 1; remember('1'); document.body.classList.remove('v2'); audio.levels = null; audio.apply(); if (PN.bootOld) PN.bootOld(); };
  PN.goNew = () => { PN.live = 2; remember('2'); document.body.classList.add('v2'); audio.levels = P.data.settings; audio.apply(); begin(); };
  let began = false;
  function begin() {
    if (began) { if (V) { layout(); choosing(); last = performance.now(); if (!raf && !PN.still) raf = requestAnimationFrame(frame); } return; } began = true; P.load(); audio.levels = P.data.settings; U.build(root); if (matchMedia('(pointer:coarse)').matches) root.classList.add('touch'); img = new Image(); img.src = PN.ART.src;
    const fonts = document.fonts ? Promise.race([Promise.all(['700 20px "V2 Kai"', '900 20px "GoRound TC"'].map((f) => document.fonts.load(f, '符年1'))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
    Promise.all([img.decode(), fonts]).then(() => { V = new PN.View2($('#v2c'), img); demo = new PN.Demo2($('.demo'), img); layout(); bind(); quality(); if (DEV) workshop(); choosing(); PN.debug2 = { start, tick, layout, stress, stats, choosing, pause, get S() { return S; }, get V() { return V; }, get mode() { return mode; }, get pick() { return pick; }, get dpr() { return dpr; }, frames, bot: (k) => { bot = k ? new PN.Bot2(S, k, 3) : null; } }; document.body.classList.add('ready2'); last = performance.now(); if (/[?&]still/.test(location.search)) PN.still = true; else raf = requestAnimationFrame(frame); }).catch((e) => { console.error(e); PN.goOld(); });
  }
  let want = null; try { want = localStorage.getItem('pilipanian.edition'); } catch (e) { /* not kept */ } const q = location.search + location.hash; if (/[?&#]v1\b/.test(q) || /[?&#]vfx\b/.test(q)) want = '1'; else if (/[?&#]v2\b/.test(q) || DEV) want = '2';
  if (want === '1') { PN.live = 1; if (PN.bootOld) PN.bootOld(); } else PN.goNew(); addEventListener('hashchange', () => { if (/v1\b/.test(location.hash) && PN.live === 2) PN.goOld(); else if (/v2\b/.test(location.hash) && PN.live === 1) PN.goNew(); });
})();
