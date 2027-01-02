/* The game's entry: screens, hands, and the fixed-step loop. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, P = PN.profile3, tx = PN.t3, U = PN.ui3, audio = PN.audio, root = document.getElementById('v3'), STEP = PN.STEP3, $ = (s) => root.querySelector(s), DEV = /[?&#]dev\b/.test(location.search + location.hash);
  let R = null, S = null, stage = null, mode = 'choose', acc = 0, last = 0, raf = 0, from = 'choose', endT = 0, count = 0, bot = null, seedNext = 0, tips = {}, frames = [], shown = null, sealTip = false;
  const q = { who: 'girl', show: 'spear', spell: '', pick: 'fire', map: 'temple', mask: 'red', mode: 'std', tier: null };
  /* special: today's stick, when the night is played for it. foe: somebody's challenge, played under its own conditions. */
  let special = '', foe = null, said4 = '';
  /* at: the weapon the mouse is over, shown on the stage and not chosen. peek: a closed one that was tapped, to read how it opens. */
  let at = null, peek = null;
  /* Everything that can hold the night still. It runs only when nothing does. */
  const holds = new Set(), hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); };

  /* ---- layout ---- the picture is drawn at the size it is shown; nothing is ever stretched */
  function layout() {
    const W = root.clientWidth, H = root.clientHeight; if (!W || !H) return; const tall = H > W; if(R && tall!==root.classList.contains('tall'))pause(); root.classList.toggle('tall', tall); root.classList.toggle('low', H < 540 && !tall); release(); if (R) { R.resize(); if (S) S.view = R.half(); if (stage) stage.S.view = R.half(); }
  }

  /* ---- the stage ---- behind the choosing page: the real rules and the real effects, two seconds of each weapon at a time */
  const weapon = () => D.HEROES[q.who].main || q.pick, seen = () => D.HEROES[q.who].main || at || q.pick;
  function show() {
    const s = new PN.Sim3({ seed: 7, who: q.who, main: seen(), map: q.map, tier: q.tier, mode: q.mode === 'endless' ? 'std' : q.mode, mask: q.mask, empty: true, view: R.half() }); s.safe = s.calm = true; s.wave = 2; s.main.lv = D.STARTERS.includes(seen()) ? 3 : 2; const o = s.street.map.start; s.p.x = o[0]; s.p.y = root.classList.contains('tall') ? -o[1] : o[1];   /* on an upright phone the page covers the lower half: from the upper side of the street the picture can move up far enough to show the hero above it */ stage = { S: s, t: 0, id: seen(), next: 0.5, turn: 0 }; if (q.who !== 'girl') s.main.lv = 3; if (q.spell) { s.level = 9; stage.next = 0.25; } fill(s, 46); R.start(s); shown = place();
  }
  const place = () => q.map + ' ' + (q.mode === 'endless' ? 0 : q.tier);
  function fill(s, n) { let have = s.alive; const p = s.p; for (let i = 0; have < n && i < 80; i++) { const a = s.rng() * 6.283, d = 105 + s.rng() * 95, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!s.street.free(x, y, 9)) continue; have++; s.spawn(s.rng() < 0.12 ? 'quick' : 'nian', x, y, { hp: 34, max: 34 }); } }
  /* The move that was tapped, over and over. Whatever bursts seals is given a few to burst first, or there would be nothing to see. */
  function act(s) {
    if (q.spell) { if (stage.t >= stage.next) { const big = q.spell === 'grand'; if (big) { s.main.awake = true; s.energy = 100; } if (big ? s.ult() : s.castSpell(q.spell)) stage.next = stage.t + (big ? 4.2 : q.spell === 's_bagua' ? 4.6 : 3); } return; }
    if (q.who === 'girl' || q.show === 'spear' || stage.t < stage.next) return; stage.next = stage.t + (q.show === 'dragons' ? 3.6 : 2.2); stage.turn++; const p = s.p; s.energy = 100; for (const k in s.cd) s.cd[k] = 0;
    const mark = (x, y, r) => { for (const e of s.around(x, y, r).slice()) s.brand(e); }; if (q.show === 'pearl') s.cannon(stage.turn * 2.2); else if (q.show === 'pillar') { const a = stage.turn * 2.2, x = Math.cos(a) * 85, y = Math.sin(a) * 85; mark(p.x + x, p.y + y, 70); s.vortex({ x, y }); } else if (q.show === 'cloudstep') { s.input.x = stage.turn % 2 ? 1 : -1; s.dash(); s.input.x = 0; } else { mark(p.x, p.y, 170); s.ult(); }
  }
  function perform(dt) { const s = stage.S; stage.t += dt; act(s); if (s.gems.length > 26) s.pullGems(); acc += dt; let n = 0; while (acc >= STEP && n++ < 4) { acc -= STEP; s.step(); fill(s, 46); for (const e of s.foes) if (!e.dead && Math.hypot(e.x - s.p.x, e.y - s.p.y) < 34) { e.kx += (e.x - s.p.x) * 1.4; e.ky += (e.y - s.p.y) * 1.4; } } if (acc > STEP * 4) acc = 0; R.play(s, dt); const [tx, ty] = spot(), z = 1.12, k = R.k * z; R.draw3(s, dt, { demo: true, ox: (R.W / 2 - tx) / k, oy: (R.H / 2 - ty) / k, zoom: z }); }
  /* The middle of what the paper deck leaves free */
  function spot() { const d = $('.deck').getBoundingClientRect(), t = $('.choose .top').getBoundingClientRect(); return !d.width ? [R.W / 2, R.H / 2] : root.classList.contains('tall') ? [R.W / 2, (t.bottom + d.top) / 2 + 14] : [d.left / 2, Math.max(R.H * 0.58, (t.bottom + R.H) / 2)]; }

  /* ---- flow ---- */
  function choosing() { mode = 'choose'; U.dress(q.who); S = null; bot = null; holds.clear(); if (!P.mapOpen(q.map)) q.map = 'temple'; if (!P.maskOpen(q.mask)) q.mask = 'red'; if (!P.heroOpen(q.who)) q.who = 'girl'; if (q.mode === 'endless' && !P.endlessOpen) q.mode = 'std'; const to = q.tier !== null && P.tierDone(q.map, q.tier) && PN.levelAfter(P, q.map, q.tier); if (to && !P.tierDone(to.map, to.tier)) { q.map = to.map; q.tier = to.tier; } else if (q.tier === null || !P.tierOpen(q.map, q.tier) || P.tierDone(q.map, q.tier)) q.tier = P.tierBest(q.map); special = ''; foe = null; greet(); at = peek = null; show(); U.choose(P, q); if (said4) { U.word(said4); said4 = ''; } release(); audio.boss = false; }
  /* The day counts once she is here. A gift that came with it is said in the same line, and nothing has to be closed. */
  function greet() { const G = P.visit(PN.today3()); if (G) { audio.handle({ t: 'levelup' }); said4 = tx('dayGift', { n: G.day, t: U.gift(G) }); } warn($('.choose .top')); }
  /* A save that can't be kept is said out loud, on the page she is on, with a way to try again */
  function warn(page) { const e = $('.saveless'); if (e.parentElement !== page) page.append(e); e.hidden = !P.trouble; if (P.trouble) e.firstElementChild.textContent = tx(P.trouble === 'unread' ? 'badSave' : 'noSave'); }
  /* A night starts with one tap, or two: the blessings can be passed over with one. Never before the first night, and never on somebody's challenge. */
  let drawn3 = null;
  function start(fate) {
    special = fate && !P.data.fateDays.includes(PN.today3()) ? fate : ''; const seed = seedNext || (Math.random() * 1e9) | 0; if (foe || !P.has('boon')) { launch(seed, foe ? foe.boon : null); return; } drawn3 = { seed, ids: PN.boonsOf(seed) }; mode = 'boon'; release(); if (!stage) show(); U.boons(drawn3.ids);
  }
  function blessed(id) { if (mode !== 'boon' || performance.now() < U.readyAt) return; audio.ui(true); launch(drawn3.seed, id); }
  function launch(seed, boon) {
    if (foe) { Object.assign(q, { who: foe.who, map: foe.map, mask: foe.mask, mode: foe.mode, tier: foe.tier }); if (!D.WEAPONS[foe.main].hero) q.pick = foe.main; seed = foe.seed; } else if (!D.STARTERS.includes(q.pick)) q.pick = 'fire';
    if (!P.open(weapon()) && !DEV && !foe) q.pick = 'fire'; const d = P.data, today = PN.today3(), fate = foe ? foe.fate : special; d.who = q.who; U.dress(q.who); if (D.STARTERS.includes(q.pick)) d.lastWeapon = q.pick; if (P.mapOpen(q.map)) d.map = q.map; if (P.maskOpen(q.mask)) d.masks.worn = q.mask; P.write();
    S = PN.sim3 = new PN.Sim3({ seed, who: q.who, main: weapon(), map: q.map, mask: q.mask, mode: q.mode, owned: Object.keys(D.WEAPONS).filter((k) => DEV || P.open(k)), talents: d.talents, room: P.room, stars: d.stars, drill: d.drill, pet: P.petNow, ease: !foe && q.mode !== 'endless' && P.easy, noLamps: !foe && !P.has('lamps'), view: R.half(), tutor: !d.ringed && !foe, novice: !foe && P.novice(q.map, q.mode), tier: q.mode === 'endless' ? 0 : q.tier, fate, fateDate: foe || !fate ? '' : today, boon, runId: Date.now().toString(36) + '-' + seed.toString(36) });
    audio.begin(); stage = null; S.flair = Math.ceil((S.main.stars || 0) / 2); R.start(S); tune(); acc = endT = count = 0; tips = {}; frames.length = 0; holds.clear(); U.fresh(); play(); audio.boss = false; last = performance.now(); U.note(D.MAPS[q.map].name); placeSaid = false;
  }
  function play() { mode = 'play'; U.show(null); release(); }
  function pause() { if (mode !== 'play' || !S || S.phase !== 'play') return; count = 0; U.count(0); mode = 'pause'; hold('player', true); release(); U.paused(S, P); }
  function resume() { if (mode !== 'pause') return; hold('player', false); play(); count = 3; U.count(3); last = performance.now(); }
  function finish() { mode = 'end'; P.settle(S, PN.today3()); if (S.t > 45 && !P.data.taught) { P.data.taught = true; P.write(); } U.result(S, P, foe); warn($('.end .sheet')); release(); }
  function talents() { if (mode !== 'choose' && mode !== 'end') return; from = mode; mode = 'talents'; U.talents(P, q.who); release(); }
  function back() { if (mode === 'code' || mode === 'book') { mode = 'choose'; U.choose(P, q, at, peek); } else if (mode === 'boon') choosing(); else if (mode === 'talents' || mode === 'options') { if (from === 'end') { mode = 'end'; U.result(S, P, foe); warn($('.end .sheet')); U.readyAt = 0; } else { mode = 'choose'; if (!stage) choosing(); else U.choose(P, q, at, peek); } } else if (mode === 'leave') { mode = 'pause'; U.paused(S, P); } }
  /* Leaving a night from its pause page: asked once, paid, and shown on the result page. Never silently. */
  let why = ''; function asks(w) { why = w; mode = 'leave'; U.leaving(S, w); }
  function cash() { if (!S || !['pause', 'leave'].includes(mode)) return; hold('player', false); if (!S.settle()) S.end('left'); heard(); if (why === 'retry') { leave(); why = ''; start(special); } else finish(); }
  /* However a night is walked out of, it still pays what it earned */
  function leave() { if (!S) return; if (!['won', 'lost', 'settled', 'left'].includes(S.phase)) S.end('left'); P.settle(S, PN.today3()); }

  /* ---- hands ---- each finger keeps the job it started with */
  const REACH = 42, keys = new Set(), stick = { id: null, ox: 0, oy: 0, x: 0, y: 0, hx: 0, hy: 0 }, mouse = { on: false, go: false, x: 0, y: 0, seen: false }; let pad, knob, stale = false;
  function release() { letGo(); if (keys.size) stale = true; keys.clear(); mouse.on = false; if (S) S.input.x = S.input.y = 0; }
  function letGo() { stick.id = null; if (pad) { pad.style.transform = knob.style.transform = ''; pad.classList.remove('on'); } }
  const axis = (plus, minus) => { let v = 0; for (const k of keys) if (plus.includes(k)) v = 1; else if (minus.includes(k)) v = -1; return v; };
  /* From her to the mouse, in the rules' units */
  const toward = () => { const r = R.c.getBoundingClientRect(), [px, py] = R.toScreen(S.p.x * PN.K3, S.p.y * PN.K3 - 14); return [mouse.x - r.left - px, mouse.y - r.top - py]; };
  function steer() {
    let x = 0, y = 0;
    if (stick.id !== null) { x = (stick.x - stick.ox) / REACH; y = (stick.y - stick.oy) / REACH; let d = Math.hypot(x, y); if (d > 1) { stick.ox = stick.x - x / d * REACH; stick.oy = stick.y - y / d * REACH; x /= d; y /= d; d = 1; } pad.style.transform = `translate(${stick.ox - stick.hx}px,${stick.oy - stick.hy}px)`; knob.style.transform = `translate(${x * 32}px,${y * 32}px)`; if (d < 0.14) x = y = 0; } else if (keys.size) { x = axis(['ArrowRight', 'KeyD'], ['ArrowLeft', 'KeyA']); y = axis(['ArrowDown', 'KeyS'], ['ArrowUp', 'KeyW']); } else if (mouse.on && R.cx !== undefined) { const [dx, dy] = toward(), d = Math.hypot(dx, dy); mouse.go = d > (mouse.go ? 14 : 28); if (mouse.go) { x = dx / d; y = dy / d; } }
    S.input.x = x || 0; S.input.y = y || 0;
  }
  const running = () => mode === 'play' && !holds.size && !(count > 0) && S.phase === 'play';
  function cast(kind) { if (!running()) return; const ok = S[kind](); if (ok) { tips[kind] = 1; buzz(kind === 'ult' ? 60 : 20); } }
  /* Said once, on her first nights: the great blow is ready, and what a chest on a back means */
  function hints() {
    if (P.data.counters.runs > 1) return; if (!tips.ult && !tips.saidUlt && S.can('ult')) { tips.saidUlt = 1; U.tip(tx('tipUlt', { k: KEYS() ? ' E ' : PN.lang === 'en' ? `"${$('.move.ult b').textContent}"` : `「${$('.move.ult b').textContent}」` }), 5); } else if (!tips.saidGem && S.t > 6 && S.gems.filter((g) => !g.fly).length > 7) { tips.saidGem = 1; U.tip(tx('tipGem'), 5); } else if (!tips.saidChest && S.foes.some((e) => e.chest && !e.dead && S.seen(e))) { tips.saidChest = 1; U.tip(tx('tipChest'), 5); }
  }
  const buzz = (n) => { if (navigator.vibrate && !P.data.settings.calm) navigator.vibrate(n); };
  function touching(e) { if (e.pointerType !== 'mouse' && !root.classList.contains('touch')) { root.classList.add('touch'); layout(); } }
  function bind() {
    let swipe;
    const menu=$('.choose'), sheet=document.createElement('dialog');
    sheet.className='picksheet';root.append(sheet);
menu.addEventListener('click', (e) => { if (!e.target.closest('[data-sheet]')) return; audio.ui(); sheet.innerHTML = U.sheet(P, q); sheet.showModal(); const on = sheet.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' }); });
    sheet.addEventListener('click', (e) => { const b = e.target.closest('button'); if (e.target === sheet || (b && (b.classList.contains('shut3') || !b.classList.contains('shut')))) sheet.close(); });
    // A swipe over the picture shows the other hero. Heard on the root: the page lets touches through to the picture
    root.addEventListener('touchstart',e=>{
      swipe=mode!=='choose'||e.touches.length>1||e.target.closest('button,.deck,dialog')?null:e.touches[0].clientX;
    },{passive:true});
    root.addEventListener('touchend',e=>{
      if(mode==='choose' && swipe!=null && Math.abs(e.changedTouches[0].clientX-swipe)>55) $('.heroes button:not(.on)')?.click();
      swipe=null;
    });
    $('.paste-code').onclick=async()=>{
      const input=$('.code input');
      try { input.value=(await navigator.clipboard.readText()).trim().slice(0,input.maxLength);U.codeLook(); }
      catch { input.focus();input.select(); }
    };

    pad = $('.pad'); knob = $('.pad i'); const cv = R.c, live = (f) => (e) => { if (PN.live === 3) f(e); }, on = (n, f, o) => addEventListener(n, live(f), o);
    root.addEventListener('pointerdown', (e) => { touching(e); audio.start(); }, true);
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (mode !== 'play') return; if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = !keys.size && !tips.keys; if (e.button === 0) cast('dash'); else if (e.button === 2) cast('ult'); return; }
      if (stick.id !== null) return; pad.style.transform = ''; const b = pad.getBoundingClientRect(); stick.hx = b.left + b.width / 2; stick.hy = b.top + b.height / 2; stick.id = e.pointerId; stick.x = stick.ox = e.clientX; stick.y = stick.oy = e.clientY; pad.classList.add('on'); if (Math.hypot(e.clientX - stick.hx, e.clientY - stick.hy) < 58) { stick.ox = stick.hx; stick.oy = stick.hy; } try { cv.setPointerCapture(e.pointerId); } catch (err) { /* made by a test */ }
    });
    for (const b of root.querySelectorAll('.move')) b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (mode !== 'play' || (e.pointerType === 'mouse' && e.button)) return; b.classList.add('held'); setTimeout(() => b.classList.remove('held'), 120); cast(b.dataset.move); });
    on('pointermove', (e) => {
      if (e.pointerId === stick.id) { stick.x = e.clientX; stick.y = e.clientY; } else if (e.pointerType === 'mouse' && mode === 'play') { if (Math.abs(e.clientX - mouse.x) + Math.abs(e.clientY - mouse.y) > 2) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = !keys.size && !tips.keys && e.target === cv; } }
    });
    on('pointerup', (e) => { if (e.pointerId === stick.id) letGo(); });
    on('pointercancel', (e) => { if (e.pointerId === stick.id) letGo(); });
    on('touchend', (e) => { if (!e.touches.length && stick.id !== null) letGo(); });   // a finger the browser lost track of must never keep her running
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    for (const n of ['touchstart', 'touchmove']) root.addEventListener(n, (e) => { if (e.cancelable && (e.touches.length > 1 || e.target === cv || (e.target.closest && e.target.closest('.move')))) e.preventDefault(); }, { passive: false }); let tapped = 0, down = null; root.addEventListener('touchstart', (e) => { down = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    root.addEventListener('touchend', (e) => { const o = e.changedTouches[0], swiped = !down || Math.hypot(o.clientX - down[0], o.clientY - down[1]) > 12; if (swiped) { tapped = 0; return; }   /* two flicks down a list are not two taps: they used to press, or buy, whatever lay under the finger */
      const quick = e.timeStamp - tapped < 350; tapped = e.timeStamp; if (!quick || !e.cancelable) return; const b = e.target.closest && e.target.closest('button:not(.move)'); if (b || !e.target.closest('.dev')) { e.preventDefault(); if (b) b.click(); } }, { passive: false });   // no zoom on a double tap
    root.addEventListener('click', click); $('.code input').addEventListener('input', () => U.codeLook()); $('.code input').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('.code .go').click(); else if (e.key === 'Escape') back(); }); root.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || mode !== 'choose') return; const b = e.target.closest('.arm:not(.shut)'); if (b && b.dataset.show && (q.spell || b.dataset.show !== q.show)) { q.show = b.dataset.show; q.spell = ''; look(); } else if (b && b.dataset.pick && b.dataset.pick !== (at || q.pick) && !q.spell) { at = b.dataset.pick; peek = null; look(); } else if (!b && at && at !== q.pick && !e.target.closest('.arms')) { at = null; look(); } });
    on('keydown', keydown); addEventListener('keyup', (e) => keys.delete(e.code)); on('resize', layout); on('blur', () => { if (!document.hasFocus()) { release(); pause(); } }); on('orientationchange', () => { release(); pause(); });
    document.addEventListener('visibilitychange', live(() => { hold('hidden', document.hidden); if (document.hidden) { release(); pause(); } audio.suspend(document.hidden); last = performance.now(); }));
  }
  function look() { U.choose(P, q, at, peek); show(); }
  function keydown(e) {
    if (/INPUT|SELECT/.test(e.target.tagName)) return; const c = e.code; if (mode === 'play' && /^(Arrow|Space)/.test(c)) e.preventDefault();
    if (mode === 'play') {
      if (c === 'Escape' || c === 'KeyP') { pause(); return; } if (e.repeat && stale) return; if (/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(c)) { if (!e.repeat || !keys.has(c)) { keys.delete(c); keys.add(c); } stale = false; tips.keys = 1; mouse.on = false; audio.start(); return; }   // a key still held from before a page must be let go first
      const m = { Space: 'dash', KeyE: 'ult', ShiftLeft: 'dash', ShiftRight: 'dash' }[c]; if (m && !e.repeat) { stale = false; cast(m); } return;
    }
    if (mode === 'boon') { const n = /^(?:Digit|Numpad)([1-3])$/.exec(c); if (!e.repeat && n) blessed(drawn3.ids[+n[1] - 1]); else if (!e.repeat && c === 'Enter' && document.activeElement === document.body) blessed(null); else if (c === 'Escape') back(); return; }
    if (e.repeat) return; const n = /^(?:Digit|Numpad)([1-5])$/.exec(c), first = () => root.querySelector('.scr:not([hidden]) .go');
    if (mode === 'up') { const b = n && root.querySelectorAll('.scr:not([hidden]) .take, .scr:not([hidden]) [data-give]')[+n[1] - 1]; if (b) b.click(); else if (c === 'KeyR') again(); else if (c === 'Enter' && document.activeElement === document.body && first()) first().click(); return; }
    if (c === 'Escape') { if (mode === 'pause') resume(); else back(); return; } if ((c === 'Enter' || (c === 'Space' && mode !== 'end' && mode !== 'leave')) && document.activeElement === document.body && performance.now() >= U.readyAt) { const b = first(); if (b && !b.disabled) b.click(); }
  }

  /* ---- pages the rules ask for ---- one at a time, the night waiting for as long as it takes */
  let token = 0; const PAGE = { levelup: 'cards', branch: 'fork', fusion: 'fusion', swap: 'trade' };
  function ask() { if (S.phase === 'levelup' && P.data.settings.auto && S.autoPick()) { heard(); if (PAGE[S.phase]) ask(); else if (mode !== 'play') play(); return; } mode = 'up'; token = S.offer.id; R.fx.words.n = 0; release(); U[PAGE[S.phase]](S, P); }
  function after() { heard(); if (PAGE[S.phase]) ask(); else { play(); last = performance.now(); } }
  const calmly = () => mode === 'up' && performance.now() >= U.readyAt;
  function again() { if (mode === 'up' && S.redraw(token)) { audio.ui(); ask(); } }
  function heard() { R.play(S, 0, said); }
  function click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled || b.dataset.move) return; const d = b.dataset, a = d.act;
    if (d.card) { if (calmly() && S.choose(+d.card, token)) { audio.ui(true); after(); } } else if (d.ban) { if (calmly() && S.ban(+d.ban, token)) { audio.ui(); ask(); } } else if (d.fork) { if (calmly() && S.evolve(d.fork, token)) { audio.ui(true); after(); } } else if (d.give) { if (calmly() && S.swap(d.give, token)) { audio.ui(true); after(); } }
    else if (d.who) { audio.ui(); q.who = d.who; q.spell = ''; at = peek = null; U.dress(q.who); look(); } else if (d.spell) { audio.ui(); q.spell = q.spell === d.spell ? '' : d.spell; at = peek = null; look(); } else if (d.show) { audio.ui(); q.show = d.show; q.spell = ''; look(); } else if (d.pick) { audio.ui(); q.spell = ''; at = null; if (P.open(d.pick)) { q.pick = d.pick; peek = null; look(); } else { peek = d.pick; U.choose(P, q, at, peek); } } else if (d.map) { if (!P.mapOpen(d.map)) U.shut(d.map); else { audio.ui(); q.map = d.map; q.tier = P.tierBest(q.map); if (q.mode === 'endless' && !P.endlessOpen) q.mode = 'std'; look(); } } else if (d.mask) { if (!P.maskOpen(d.mask)) U.shut(d.mask); else { audio.ui(); q.mask = d.mask; look(); } } else if (d.boon) blessed(d.boon); else if (d.leaf) { audio.ui(); U.leaf = d.leaf; U.book(P); } else if (d.title) { audio.ui(true); P.data.title = P.data.title === d.title ? '' : d.title; P.write(); U.book(P); } else if (d.lv) { const [map, n] = d.lv.split(':'); if (n === 'endless') { audio.ui(); q.map = map; q.mode = 'endless'; look(); } else if (!P.mapOpen(map)) U.shut(map); else if (!P.tierOpen(map, +n)) U.hush(P, map, +n); else { audio.ui(); q.map = map; q.mode = 'std'; q.tier = +n; look(); } } else if (d.tab) { audio.ui(); U.shelf.at = d.tab; U.talents(P, q.who); } else if (d.limb) { audio.ui(); U.shelf.limb = d.limb; U.shelf.node = ''; U.talents(P, q.who); } else if (d.node) { audio.ui(); U.shelf.node = d.node; U.talents(P, q.who); } else if (d.star) { audio.ui(); if (P.open(d.star)) { U.shelf.star = d.star; U.talents(P, q.who); } } else if (d.pet) { audio.ui(); U.shelf.pet = d.pet; U.talents(P, q.who); }
    else if (d.train) { if (mode === 'talents' && P.train()) { audio.handle({ t: 'levelup' }); U.talents(P, q.who, 'drill'); } } else if (d.addstar) { if (mode === 'talents' && P.addStar(d.addstar)) { audio.handle({ t: 'levelup' }); U.talents(P, q.who, d.addstar); } } else if (d.feed) { if (mode === 'talents' && P.feed(d.feed)) { audio.handle({ t: 'levelup' }); U.talents(P, q.who, d.feed); } } else if (d.bring) { if (mode === 'talents') { audio.ui(true); P.bring(P.data.pet === d.bring ? '' : d.bring); U.talents(P, q.who); } } else if (d.buy) { if (mode === 'talents' && P.buy(d.buy)) { audio.handle({ t: 'levelup' }); U.talents(P, q.who, d.buy); } } else if (d.trade) { if (mode === 'talents' && P.trade(d.trade)) { audio.handle({ t: 'levelup' }); U.talents(P, q.who, d.trade); } } else if (d.set) setting(d.set); else if (b.classList.contains('hold')) pause();
    else if (a === 'go') { audio.ui(true); start(); } else if (a === 'again') again(); else if (a === 'noboon') blessed(null); else if (a === 'fate') { audio.ui(true); start(PN.fateOf(PN.today3())); } else if (a === 'book') { audio.ui(); mode = 'book'; U.book(P); release(); } else if (a === 'code') { audio.ui(); mode = 'code'; U.codePage(); release(); } else if (a === 'accept') { const c = U.codeLook(); if (c) { audio.ui(true); foe = c; start(); } } else if (a === 'copy') copy(b); else if (a === 'resave') { if (P.trouble === 'unread') P.trouble = ''; else P.retry(); if (mode === 'end') warn(b.closest('.sheet')); else { greet(); U.choose(P, q, at, peek); if (!P.trouble) U.word(tx('saveOk')); } } else if (a === 'onward') { if (performance.now() < U.readyAt) return; const to = PN.levelAfter(P, S.map, S.tier); leave(); audio.ui(true); choosing(); if (to) { q.mode = 'std'; q.map = to.map; q.tier = to.tier; } start(); } else if (a === 'fuse' || a === 'later') { if (calmly() && S.fuse(a === 'fuse', token)) { audio.ui(true); after(); } } else if (a === 'untrade') { if (S.unswap(token)) { audio.ui(); ask(); } } else if (a === 'resume') resume(); else if (a === 'openfuse') { if (S.openFusion()) { hold('player', false); audio.ui(); ask(); } }
    else if (a === 'retry') { if (performance.now() < U.readyAt) return; leave(); start(special); } else if (a === 'menu') { if (performance.now() < U.readyAt) return; leave(); audio.ui(); choosing(); } else if (a === 'settle') { why = ''; cash(); } else if (a === 'ask-menu' || a === 'ask-retry') { audio.ui(); asks(a.slice(4)); } else if (a === 'leave') { if (performance.now() >= U.readyAt) { audio.ui(true); cash(); } } else if (a === 'stay') { audio.ui(); back(); } else if (a === 'talents') { audio.ui(); talents(); } else if (a === 'options') { audio.ui(); from = mode; mode = 'options'; U.options(P); } else if (a === 'back' || a === 'close') { audio.ui(); back(); } else if (a === 'regrow') { if (P.regrow(U.shelf.limb)) { audio.ui(true); U.talents(P, q.who); } }
  }
  /* The night just played, as a code to send to a friend */
  function copy(b) {
    const s = PN.makeCode3({ map: S.map, who: S.who, main: S.main.id, mask: S.mask, mode: S.mode, tier: S.tier, fate: S.fate || '', boon: S.boon || '', seed: S.seed, score: S.score }), done = () => { b.textContent = tx('codeCopied'); }, plain = () => { const i = document.createElement('textarea'); i.value = s; i.style.cssText = 'position:fixed;opacity:0'; root.append(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* shown instead */ } i.remove(); if (ok) done(); else b.textContent = s; };
    PN.lastCode = s; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(done, plain); else plain();
  }
  function setting(k) {
    const s = P.data.settings; if (k === 'lang') { PN.setLang(PN.lang === 'en' ? 'zh' : 'en'); relang(); return; } if (k === 'music' || k === 'sfx') s[k] = s[k] <= 0 ? 0.35 : s[k] < 0.5 ? 0.8 : 0; else if (k === 'vfx') s.vfx = { auto: 'high', high: 'low', low: 'auto' }[s.vfx] || 'auto'; else s[k] = !s[k]; P.write(); audio.apply(); tune(); if (mode === 'pause') U.paused(S, P); else if (mode === 'options') U.options(P); else if (mode === 'up' && k === 'auto') { if (s.auto) { ask(); last = performance.now(); } else U.cards(S, P); }
  }
  /* The other language, at once and wherever the player is: the page that shows, the readouts, and the lettering in the pictures. The night goes on. */
  let drawn = '';
  function relang() {
    U.words(); if (P.trouble) warn($('.saveless').parentElement); if (R && drawn !== PN.lang) { R.rebuild(); drawn = PN.lang; }
    if (mode === 'choose') U.choose(P, q, at, peek); else if (mode === 'talents') U.talents(P, q.who); else if (mode === 'options') U.options(P); else if (mode === 'pause') U.paused(S, P); else if (mode === 'up') U[PAGE[S.phase]](S, P); else if (mode === 'leave') U.leaving(S, why); else if (mode === 'end') U.result(S, P, foe); else if (mode === 'boon') U.boons(drawn3.ids); else if (mode === 'book') U.book(P); if (S) U.hud(S, 0);
  }
  /* How much decoration to draw. Three grades and what each leaves of the loose sparks; rules, lamps and danger marks never change. */
  const GRADES = [['low', 0.4], ['mid', 0.7], ['high', 1]], pace = { g: 2, t: 0, n: 0, bad: 0, good: 0 };
  function tune() { const s = P.data.settings; root.classList.toggle('left-hand', s.leftHand); R.fx.shake = s.shake && !s.calm; R.fx.calm = s.calm; R.fx.numbers = s.numbers; if (s.vfx !== 'auto') pace.g = s.vfx === 'low' ? 0 : 2; R.grade3(...GRADES[pace.g]); }
  function measure(dt) {
    if (P.data.settings.vfx !== 'auto') return; pace.t += dt; pace.n++; if (pace.t < 0.5) return; const f = pace.n / pace.t; pace.bad = f < 45 ? pace.bad + pace.t : 0; pace.good = f > 55 ? pace.good + pace.t : 0; pace.t = pace.n = 0; if (pace.bad >= 2 && pace.g > 0) { pace.g--; pace.bad = 0; tune(); } else if (pace.good >= 5 && pace.g < 2) { pace.g++; pace.good = 0; tune(); }
  }

  /* ---- what is heard and said ---- */
  let placeSaid = true;
  const KEYS = () => (root.classList.contains('touch') ? 0 : 1);
  /* Three woodblocks, each higher than the last */
  const block = (i) => { audio.tone(D.LINK.notes[i], 0.16, 'triangle', 0.3, D.LINK.notes[i] * 0.96); audio.noise(0.05, 0.3, 1800 + i * 500, 900, 'bandpass', 0, 0, 2); };
  function said(e) {
    audio.festival(e,S.main.id);
    if(e.t==="hit") audio.handle(e);
    const p = P.data, first = !p.taught; if (S.who !== 'girl') PN.heard3(e, S, audio, U); switch (e.t) {
      case 'kill': audio.handle({ t: 'kill', n: S.streak, type: e.type === 'elite' ? 'fat' : 'little' }); break; case 'burst': if (!e.small) audio.handle({ t: 'boom', kind: 'rocket' }); break; case 'charm': audio.handle(e); break; case 'coins': audio.tone(2100, 0.06, 'triangle', 0.03, 2600); break; case 'slash': if (!e.back) audio.tone(420, 0.07, 'triangle', 0.035, 180); break; case 'gust': audio.tone(300, 0.14, 'sine', 0.035, 620); break; case 'dragon': audio.tone(170, 0.2, 'sawtooth', 0.02, 330); break; case 'bees': audio.handle({ t: 'bee' }); break; case 'lamp': audio.tone(880, 0.18, 'sine', 0.03, 660); break;
      case 'newKin': U.note(D.NAMES[e.id]);break;
      case 'chestfall': audio.tone(660, 0.12, 'triangle', 0.1, 990); break;
      case 'chest': audio.handle({ t: e.big || e.got.some((g) => g.kind === 'evolve') ? 'awaken' : 'levelup' }); U.boxes(e); buzz(40); break;
      case 'ringcard': U.note(tx('ringCard', { n: PN.w3('luck')[e.id][0] })); break;
      case 'petland': case 'petwave': case 'petcast': case 'petbolt': case 'petshell': case 'petchest': case 'petrise': case 'petdive': case 'petsky': case 'petdome': case 'petjoin': PN.petSaid(e, S, audio, U, buzz); break;
      case 'toyHint': U.tip(PN.w3('toys')[e.type],3);break;
      case 'helper': {
        const el=document.createElement('button');el.className='fusion-pop';
        const w=D.WEAPONS[e.id];
        el.innerHTML='<img src="'+PN.icon3(e.id)+'"><img src="'+PN.icon3(PN.recipe3(e.id))+'"><b>'+(w.fuse?.[0]||PN.w3('helperNames')[e.id])+'</b>';
        el.onclick=()=>el.remove();root.append(el);setTimeout(()=>el.remove(),1200);
        if(!R.fx.calm)R.fx.halt(0.15,true);break;
      }
      case 'link': {
        const el = document.createElement('span'), [x,y] = R.toScreen(e.x * PN.K3, e.y * PN.K3);
        const prev=root.querySelectorAll('.link-pop');
        if(prev.length>=2)prev[0].remove();
        el.className='link-pop'; el.textContent=PN.w3('links')[e.id].name;
        el.style.left=Math.max(70,Math.min(R.W-70,x))+'px';
        el.style.top=Math.max(78,Math.min(R.H*0.65,y-28-(prev.length%2)*28))+'px';
        root.append(el); setTimeout(()=>el.remove(),900);
        audio.tone(784,0.18,'triangle',0.18,740); audio.noise(0.09,0.12,1900,800,'bandpass');
        break;
      }
      case 'lamplit': block(Math.min(2, e.n - 1)); if (e.n === 1 && S.tutor) U.tip(tx('tipTwo'), 5); if (e.n === 2 && S.tutor) U.tip(tx('tipThird'), 5); break; case 'lampclose': audio.tone(D.LINK.closeHz[e.grade - 1], 0.35, 'triangle', 0.32, 52); buzz(50); if (e.n) U.note(tx('caught', { n: e.n })); break; case 'again': audio.handle({ t: 'awaken' }); U.note(tx('againUp')); buzz(120); break; case 'lampslost': if (!e.quiet) audio.handle({ t: 'lampout' }); break; case 'lamps': if (!tips.lamps) { tips.lamps = 1; U.tip(tx(S.tutor ? 'tipLamps' : 'tipRing', { n: D.LAMP.many, h: D.LAMP.heal }), S.tutor ? 7 : 4); } U.note(tx('bonus')); audio.tone(660, 0.2, 'sine', 0.06, 880); break;
      case 'learn': U.badge(e.id, tx('learned', { n: PN.w3('spells')[e.id][0] })); U.note(tx('learned', { n: PN.w3('spells')[e.id][0] })); U.tip(PN.w3('spells')[e.id][1], 4); PN.spellSaid(e, S, audio); break; case 'spell': case 'spellhit': PN.spellSaid(e, S, audio); break;
      case 'streak': U.note(tx('streak', { n: e.n })); break;
      case 'pressed': audio.tone(196, 0.3, 'sawtooth', 0.05, 150); if (S.t - (tips.still || -99) > 25) { tips.still = S.t; U.tip(tx('tipStill'), 3); } break; case 'shield': audio.tone(1046, 0.2, 'sine', 0.05, 1568); break;
      case 'gift': U.tip(tx('tipGift'), 4); break;
      case 'gong': audio.handle({ t: 'collapse' }); audio.tone(196, 1.2, 'sine', 0.3, 190); audio.tone(523, 0.8, 'sine', 0.1, 515); break; case 'smash': audio.noise(0.14, 0.2, 2600, 700, 'bandpass'); audio.tone(e.look === 'balloon' ? 900 : 320, 0.08, 'triangle', 0.12, 160); break; case 'rack': audio.noise(0.3, 0.2, 800, 3600, 'bandpass'); break; case 'shell': audio.handle({ t: 'boom', kind: 'rocket' }); break; case 'lit': audio.noise(0.4, 0.2, 400, 1800, 'bandpass'); break; case 'surf': audio.noise(0.9, 0.34, 300, 1400, 'lowpass'); buzz(40); break;
      case 'rumble': audio.noise(1, 0.16, 120, 500, 'lowpass'); U.tip(tx('rumble_' + e.look), 2.6); break; case 'gale': audio.noise(1.6, 0.14, 400, 1200, 'bandpass'); U.tip(tx('gale'), 2.6); break;
      case 'giant': audio.handle({ t: 'giantwarn' }); U.note(D.NAMES[e.kind]); if (!tips[e.kind]) { tips[e.kind] = 1; U.tip(tx('tip_' + e.kind, { n: D.NAMES[e.kind] }), 5); } break; case 'flee': U.tip(tx('flee', { n: D.NAMES[e.kind] }), 2.4); break;
      case 'king': audio.handle({ t: 'boss' }); U.note(D.NAMES.king); U.tip(tx('tipKing'), 6); buzz(120); break; case 'kingdown': audio.handle({ t: 'bossdown' }); break; case 'warn': if (S.t - (tips.aim || -9) > 0.25) { tips.aim = S.t; if (e.by === 'king') audio.drum(0.6, 70); else audio.handle({ t: 'aim' }); } break; case 'strike': audio.handle({ t: 'land' }); break;
      case 'levelup': U.rise(R.fx.calm); audio.handle({ t: 'levelup' }); break; case 'evolve': audio.handle({ t: 'levelup' }); break; case 'gem': audio.slip(e.n, e.size); break; case 'awake': U.note(tx('awake')); U.tip(D.WEAPONS[e.id].wake[1], 4); audio.handle({ t: 'awaken' }); break; case 'fused': U.note(D.WEAPONS[e.id].fuse[0]); audio.handle({ t: 'awaken' }); break;
      case 'picked': { const W = D.WEAPONS[e.id]; if (e.kind === 'branch') U.note(W.branch[e.k][0]); else if (e.kind !== 'fill') U.badge(((D.HEROES[S.who].moves || {})[e.id] || { icon: e.id }).icon, `${(W || D.PASSIVES[e.id] || (D.HEROES[S.who].moves || {})[e.id] || D.ACTIVE[e.id]).name} Lv ${e.lv}`); break; }
      case 'cannon': audio.handle(e); break; case 'ult': audio.handle({ t: e.awake ? 'ult' : 'collapse' }); break;
      case 'hurt': audio.handle(e); buzz(40); if (!tips.hurt && first) { tips.hurt = 1; { const n = S.who === 'girl' ? D.ACTIVE.dash.name : D.HEROES[S.who].moves.dash.name; U.tip(tx(KEYS() ? 'tipOutKeys' : 'tipOutTouch', { n }), 4); } } break; case 'wave': if (e.n > 1) { if (e.n < 7 || S.mode === 'endless') U.note(tx('waveNote', { n: e.n, t: D.WAVES[Math.min(e.n, D.WAVES.length) - 1].name })); audio.handle({ t: 'foelevel', n: e.n }); } break; case 'dash': case 'vortex': case 'coin': case 'heal': case 'won': case 'lost': audio.handle(e); break; case 'settled': audio.handle({ t: 'won' }); break;
    }
  }
  function tick(dt) {
    if (mode === 'choose' || (stage && ['talents', 'options', 'boon', 'book', 'code'].includes(mode))) { audio.calm = true; audio.heat = 0.1; audio.tick(); perform(dt); return; }
    let run = 0; if (mode === 'play') {
      if (count > 0) { const n = Math.ceil(count); count -= dt; const m = Math.ceil(Math.max(0, count)); if (m !== n) U.count(m); steer(); } else if (!holds.size) {
        if (!tips.move && S.t > 0.2) { tips.move = 1; if (!P.data.taught) U.tip(tx(KEYS() ? 'tipMoveKeys' : 'tipMoveTouch'), 4.6); }
        if (S.who !== 'girl' && !sealTip && S.t > 7) { sealTip = true; U.tip(tx('tipSeal'), 5); }
        if (!placeSaid && S.t > 1.2) { placeSaid = true; const s = PN.w3('scenes')[S.scene.id]; U.note(s.name); if (P.data.taught) U.tip(s.text, 5); } if (!P.data.taught && !tips.place && S.t > 11) { tips.place = 1; U.tip(PN.w3('scenes')[S.scene.id].text, 5); }
        steer(); hints(); let slow = 1; if (R.fx.stop > 0) { R.fx.stop -= dt; slow = 0.12; } acc += dt * slow; let n = 0; while (acc >= STEP && S.phase === 'play' && n < 6) { acc -= STEP; n++; if (bot) bot.step(); S.step(); } if (acc > STEP * 6) acc = 0; run = dt; R.play(S, dt * slow, said, dt);   // a slow machine slows down; it never jumps
      }
      U.hud(S, dt); if (PAGE[S.phase]) ask(); else if (S.phase !== 'play') { run = dt; if (!holds.size && (endT += dt) > (S.phase === 'won' ? 2.6 : 1.5)) finish(); }
    }
    R.draw3(S, run,root.classList.contains('tall') ? {oy:R.H*0.08/R.k}:{}); audio.calm = mode !== 'play'; audio.heat = mode === 'play' ? Math.min(1, 0.25 + S.foes.length / 500) : 0.1; audio.tick(S.king ? (S.king.hp<=S.king.max/2?-2:-1) : (({market:2,river:3})[q.map]||1), audio.calm);
  }
  function frame(now) {
    raf = 0; if (PN.live !== 3) return; raf = requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(0.1, Math.max(0, real)); last = now; const t0 = performance.now(); tick(dt); const cost = performance.now() - t0; if (real < 0.5 && mode === 'play' && !holds.size) { frames.push(real * 1000); if (frames.length > 3600) frames.shift(); measure(real); } if (DEV) report(cost);
  }

  /* ---- the workshop ---- only with #dev in the address */
  let panel = null, seenAt = 0;
  function workshop() {
    panel = document.createElement('div'); panel.className = 'dev'; const B = (n, f) => { const b = document.createElement('button'); b.textContent = n; b.onclick = (e) => { e.stopPropagation(); f(); }; panel.append(b); }, seed = document.createElement('input'); seed.placeholder = 'seed'; seed.onchange = () => { seedNext = +seed.value | 0; }; panel.append(seed); const go = (f) => () => { if (S && mode === 'play') f(); };
    for (const id in D.WEAPONS) if (!D.WEAPONS[id].sub) B(D.WEAPONS[id].name, () => { leave(); q.who = D.WEAPONS[id].hero || 'girl'; if (q.who === 'girl') q.pick = id; start(); }); B('寶箱', go(() => S.dropChest({ x: S.p.x + 90, y: S.p.y }, false))); B('大寶箱', go(() => S.dropChest({ x: S.p.x + 90, y: S.p.y }, true))); B('三燈', go(() => { S.lampSet = null; S.lampNext = S.tick; S.noLamps = false; })); B('開全部', () => { P.data.counters.nights = Math.max(15, P.data.counters.nights); P.data.counters.runs = Math.max(1, P.data.counters.runs); P.write(); if (mode === 'choose') U.choose(P, q); }); for (let i = 2; i <= 7; i++) B('波' + i, go(() => jump(i))); for (const k of ['A', 'B']) B('全開' + k, go(() => full(k)));
    for (const k of ['lion', 'drum', 'wind']) B(D.NAMES[k], go(() => { if (!S.giant) S.callGiant(k); })); B('王', go(() => { if (!S.king && !S.kingDown) S.callKing(); })); B('王剩一', go(() => { if (S.king) S.king.hp = 1; })); B('升級', go(() => { S.xp += D.need(S.level); })); B('滿氣', go(() => { S.energy = 100; })); B('不死', go(() => { S.safe = !S.safe; })); B('不升級', go(() => { S.calm = !S.calm; })); for (const n of [100, 300, 600, 1000]) B('+' + n, go(() => stress(n))); B('機器人', go(() => { bot = bot ? null : new PN.Bot3(S, 0.9, 3); })); B('+1000 錢', () => { P.data.coins += 1000; P.write(); if (mode === 'choose') U.choose(P, q); }); B('全街', () => { for (const m in D.MAPS) P.data.cleared[m] = P.data.cleared[m] || 1; P.write(); if (mode === 'choose') U.choose(P, q); });
    panel.out = document.createElement('pre'); panel.append(panel.out); root.append(panel);
  }
  const jump = (i) => { for (const e of S.foes) if (e.type !== 'king') e.dead = true; S.giant = null; S.gifted = i > 2; S.hazards.length = 0; S.wave = i - 1; S.waves = i - 1; S.tick = (i - 1) * D.WAVE_T * 60; S.t = S.tick / 60; if (S.lampSet) S.lampSet = null; S.lampNext = S.tick + 120; S.nextWave(); }, full = (k) => { Object.assign(S.main, { lv: 5, branch: k, fused: true, awake: true }); S.passives[D.WEAPONS[S.main.id].recipe] = 1; for (const id of ['charm', 'cracker', 'coin', 'sword', 'lantern']) if (S.subs < S.slots && !S.has(id)) { S.gain(id).lv = 5; S.passives[PN.recipe3(id)] = 1; } S.level = Math.max(D.WAKE, S.level); S.xp = 0; S.energy = 100; };
  /* n beasts that stay on the screen and never fall, for measuring */
  function stress(n) { S.free = S.noSpells = true; S.safe = true; const r = PN.makeRng(n), v = S.view; for (let i = 0; i < n; i++) S.spawn(i % 20 ? 'nian' : 'elite', S.cx + (r() - 0.5) * v.w * 1.9, S.cy + (r() - 0.5) * v.h * 1.9, { hp: 1e9, max: 1e9 }); }
  const stats = () => { const f = frames.slice().sort((a, b) => a - b); return { n: f.length, fps: f.length ? 1000 / (f.reduce((a, b) => a + b, 0) / f.length) : 0, p95: f[Math.floor(f.length * 0.95)] || 0 }; };
  function report(cost) { if (performance.now() - seenAt < 300) return; seenAt = performance.now(); const v = stats(); panel.out.textContent = S ? `fps ${v.fps.toFixed(0)} p95 ${v.p95.toFixed(1)}ms js ${cost.toFixed(1)}\n怪 ${S.foes.length} 見 ${R.shown} 特效 ${GRADES[pace.g][0]}×${R.crowd}\nseed ${S.seed} t ${S.t.toFixed(1)} hp ${S.p.hp}` : ''; }

  /* ---- opening ---- the settings of the earlier game's save are still read for its language; nothing in that save is ever changed */
  function begin() {
    PN.live = 3; document.body.classList.add('v3'); PN.save.load(); PN.lang = PN.pickLang(); P.load(); const d = P.data; audio.levels = d.settings; Object.assign(q, { who: d.who, pick: D.STARTERS.includes(d.lastWeapon) ? d.lastWeapon : 'fire', map: d.map, mask: d.masks.worn }); U.build(root); drawn = PN.lang; if (matchMedia('(pointer:coarse)').matches) root.classList.add('touch');
    const fonts = document.fonts ? Promise.race([Promise.all(['700 20px "GoRound TC"', '900 20px "GoRound TC"'].map((f) => document.fonts.load(f, '劈年1敕'))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
    // The painted sheets are large: wait a while for them (the page says so, see index.html), else open with the art drawn by code and change clothes when they come
    const art = PN.unbake(); let late = false; Promise.all([fonts, Promise.race([art, new Promise((r) => setTimeout(r, 6000))])]).then(() => { late = !PN.baked;
      R = new PN.View3($('#v3c')); layout(); bind(); tune(); if (DEV) workshop(); choosing(); PN.debug3 = { q, start, relang, tick, layout, stress, stats, choosing, pause, talents, jump, full, frames, P, ask, get S() { return S; }, get R() { return R; }, get mode() { return mode; }, get stage() { return stage; }, bot: (k) => { bot = k ? new PN.Bot3(S, k, 3) : null; } }; document.body.classList.add('ready3'); last = performance.now(); if (/[?&]still/.test(location.search)) PN.still = true; else raf = requestAnimationFrame(frame);
      art.then(() => audio.fetchAhead());
      if (late) art.then((got) => { const dress = () => { if (mode === 'play') { setTimeout(dress, 400); return; } R.rebuild(); if (PN.live === 3) relang(); }; if (got) dress(); });
    }).catch((e) => { console.error(e); if (!/nogl/.test(e && e.message) && globalThis.bootFailed) { globalThis.bootFailed(); return; } const n = document.getElementById('nogl'); n.textContent = PN.t('nogl'); n.hidden = false; document.body.classList.add('failed'); document.body.classList.remove('v3'); });
  }
  begin();
})();
