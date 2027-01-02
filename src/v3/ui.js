/* The V3 page: choosing, readouts, cards, pause and result; the practice hall is in hall.js. It shows what the rules say and reports taps;
   it never changes a number of the rules itself. Every word is live text. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, tx = PN.t3, $ = (s) => document.querySelector('#v3 ' + s), num = (n) => Math.round(n).toLocaleString('en-US'), clock = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const icon = (id) => PN.icon3(id), medal = (id, cls) => `<span class="medal${cls ? ' ' + cls : ''}"><img src="${icon(id)}" alt=""></span>`;
  /* What a passive or a talent adds up to at a level, as a player would say it */
  const sum = (T, n) => { const v = T.each * n; return (n && T.minus ? '−' : '+') + (T.unit === '%' ? Math.round(v * 100) + '%' : +v.toFixed(1) + T.unit); };
  const MOVES = [['ult', 'E'], ['dash', 'space']];
  /* The moves that need nobody, by the names of whoever is playing */
  const OK = '✓';
  /* What the cards of luck show */
  const LUCKY = { swift: 'dash', broad: 'fan', pair: 'two', rise: 'star', feast: 'envelope', table: 'wealth' };
  const byThemselves = (who) => ['cannon', 'vortex'].map((k) => ((D.HEROES[who].moves || {})[k] || D.ACTIVE[k]).name);
  /* What the two keys are called for whoever is playing: [key, name, keyboard, picture] */
  const moves = (who) => MOVES.map(([k, key]) => { const m = (D.HEROES[who].moves || {})[k]; return [k, m ? m.name : D.ACTIVE[k].name, tx(key), m ? m.icon : k]; });
  const WHO = (k) => (k === 'quake' ? D.NAMES.king : D.NAMES[k] || tx('someBeast'));
  /* A word that stays on the page is marked with its key, and put in by words() whenever the language changes */
  const T = (k) => `<span data-w="${k}"></span>`, yes = (v) => tx(v ? 'on' : 'off');

  const U = PN.ui3 = {
    build(root) {
      root.innerHTML = `
<canvas id="v3c"></canvas>
<div class="hud">
  <div class="bar"><div class="l"><b class="lv"></b><div class="life"><i></i><span></span></div></div>
    <div class="m"><div class="when"><span><small class="what"></small><b class="clock"></b></span><small class="next"></small></div><div class="lampset" hidden><i></i><i></i><i></i><b></b></div><div class="kingbar" hidden><b data-w="kingIn"></b><div><i></i></div></div></div>
    <div class="r"><span class="wave"></span><dl class="tally"><div><dt data-w="felled"></dt><dd class="felled"></dd></div><div><dt data-w="score"></dt><dd class="score"></dd></div></dl><button class="hold" data-l="pause"><svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg></button></div></div>
  <div class="xpbar"><i></i></div><div class="rise" aria-hidden="true"></div>
</div>
<div class="ringin" hidden><b></b><span></span></div>
<div class="boxpop" role="status"></div><div class="note" role="status"></div><div class="tip" role="status"></div><ul class="badges" role="status"></ul><div class="count" hidden></div>
<div class="pad" aria-hidden="true"><i></i></div><ul class="casts" role="group" data-l="spellsNow"></ul>
<div class="moves">${MOVES.map(([k]) => `<button class="move ${k}" data-move="${k}"><img src="${icon(k)}" alt=""><i></i><em></em><b></b><kbd></kbd></button>`).join('')}</div>

<section class="scr choose" hidden><div class="top"><h1>劈哩啪年<em data-w="brand"></em><small data-w="tagline"></small></h1><p class="brandname"></p><nav><button class="chip purse" data-act="talents"><img src="${icon('cash')}" alt=""><span><b></b><span data-w="talents"></span></span><i class="ripe"></i></button><button class="chip" data-act="book"><img src="${icon('luck')}" alt=""><span data-w="book"></span></button><button class="chip" data-act="code"><img src="${icon('crit')}" alt=""><span data-w="code"></span></button><button class="chip" data-act="options"><img src="${icon('glass')}" alt=""><span data-w="settings"></span></button><button class="chip day-btn" hidden><img src="${icon('envelope')}" alt=""><span data-w="fateChip"></span></button></nav><p class="saveless" role="alert" hidden><span></span><button class="flat" data-act="resave" data-w="saveAgain"></button></p><div class="today" hidden></div><p class="toast" role="status"></p></div>
  <div class="deck"><div class="heroes" role="group" data-l="heroes"></div><div class="levels" role="group" data-l="streets"></div><button class="level" data-sheet="levels"></button><h2></h2><div class="arms" role="group"></div><div class="spells3" role="group" data-l="spellsNow"></div><div class="masks" role="group" data-l="masks"></div><p class="novice" hidden></p><div class="out"><p class="say"></p><button class="go" data-act="go">${T('go')}</button></div></div></section>
<section class="scr up" hidden><div class="col"><h2><span></span></h2><p class="lead"></p><div class="cards"></div><div class="foot"><button class="flat again" data-act="again">${T('again')}<b></b></button><label class="auto"><button class="flat" data-set="auto"></button></label></div></div></section>
<section class="scr fuse" hidden><div class="col"><h2>${T('fuse')}</h2><div class="pairup"></div><div class="made"></div><button class="go" data-act="fuse">${T('fuseYes')}</button><button class="flat" data-act="later" data-w="fuseLater"></button></div></section>
<section class="scr trade" hidden><div class="col"><h2>${T('trade')}</h2><p class="lead"></p><div class="give"></div><button class="flat" data-act="untrade" data-w="cancel"></button></div></section>
<section class="scr pause" hidden><div class="col sheet"><h2>${T('pause')}</h2><div class="body"><div class="gear"><ul class="build"></ul><button class="recipe"></button><p class="facts"></p><p class="sums"></p></div><div class="side"><dl class="keys"></dl><div class="sets"></div></div></div><button class="go" data-act="resume">${T('resume')}</button><div class="foot"><button class="flat" data-act="settle" data-w="settle"></button><button class="flat" data-act="ask-retry" data-w="retry"></button><button class="flat" data-act="ask-menu" data-w="menu"></button></div></div></section>
<section class="scr options" hidden><div class="col sheet"><h2>${T('settings')}</h2><div class="body"><dl class="keys"></dl><div class="sets"></div></div><button class="go" data-act="close">${T('done')}</button></div></section>
<section class="scr end" hidden><div class="col sheet"><h2><span></span></h2><p class="word"></p><div class="body"><div><p class="why"></p><dl class="facts2"></dl></div><div><h3 data-w="shares"></h3><ul class="shares"></ul><p class="link-kills"></p><div class="goals"></div><p class="nextup"></p></div></div><div class="news"></div><button class="go on3"></button><div class="foot"><button class="flat again3" data-act="retry" data-w="playAgain"></button><button class="flat" data-act="menu" data-w="otherLevel"></button><button class="flat" data-act="talents">${T('talents')}<i class="ripe"></i></button><button class="flat" data-act="copy"></button></div></div></section>
<section class="scr talents" hidden><div class="col sheet"><div class="court"><button class="flat" data-act="back" data-w="back"></button><h2>${T('room')}</h2><b class="coins"></b></div><div class="tabs" role="tablist"></div><p class="repaid" role="status" hidden></p><div class="hall"></div></div></section>
<section class="scr leave" hidden><div class="col sheet"><h2><span></span></h2><p class="lead"></p><div class="foot"><button class="go" data-act="leave">${T('leaveYes')}</button><button class="flat" data-act="stay" data-w="leaveStay"></button></div></div></section>
<section class="scr boon" hidden><div class="col"><h2>${T('boon')}</h2><p class="lead" data-w="boonLead"></p><div class="cards"></div><button class="flat skip" data-act="noboon" data-w="boonSkip"></button></div></section>
<section class="scr book" hidden><div class="col sheet"><div class="court"><button class="flat" data-act="back" data-w="back"></button><h2>${T('book')}</h2><b class="share"></b></div><div class="spread"><div class="leaves"></div><div class="tale" role="status"></div></div></div></section>
<section class="scr code" hidden><div class="col sheet"><h2>${T('code')}</h2><p class="lead" data-w="codeLead"></p><input type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="80" data-l="codePlace"><button class="flat paste-code" data-w="paste"></button><p class="shows" role="status"></p><div class="foot"><button class="go" data-act="accept">${T('codeGo')}</button><button class="flat" data-act="back" data-w="back"></button></div></div></section>`; this.words();
    },
    /* Everything that is written once. Called again when the language changes; the page that shows is then drawn anew. */
    words() { for (const e of document.querySelectorAll('#v3 [data-w]')) e.textContent = tx(e.dataset.w); for (const e of document.querySelectorAll('#v3 [data-l]')) e.setAttribute('aria-label', tx(e.dataset.l)); document.getElementById('v3').lang = document.documentElement.lang = PN.lang === 'en' ? 'en' : 'zh-Hant'; document.title = tx('title'); this.dress(this.who); this.was = {}; for (const c of ['.tip', '.note']) $(c).classList.remove('on'); $('.badges').innerHTML = ''; },
    PAGES: ['choose', 'up', 'fuse', 'trade', 'pause', 'options', 'end', 'talents', 'leave', 'boon', 'book', 'code'],
    show(name) { for (const n of this.PAGES) $('.' + n + '.scr').hidden = n !== name; document.getElementById('v3').dataset.on = name || 'play'; },
    readyAt: 0, lock(ms) { this.readyAt = performance.now() + (ms || 260); },   // a thumb still steering must not pick a card

    /* The two buttons, named and drawn for whoever is playing */
    who: 'girl', dress(who) { this.who = who; for (const [k, n, key, pic] of moves(who)) { const b = $('.move.' + k); b.setAttribute('aria-label', n); b.querySelector('img').src = icon(pic); b.querySelector('b').textContent = n; b.querySelector('kbd').textContent = key; } },

    /* ---- choosing ---- */
    /* q: what is chosen. at: the weapon under the mouse, which shows itself on the stage but is not chosen until it is pressed.
       peek: a weapon that is still closed; it says how to open it and changes nothing else. */
    choose(P, q, at, peek) {
      this.show('choose'); const H = D.HEROES[q.who], E = q.mode === 'endless', first = !P.data.counters.runs, S3 = PN.w3('scenes'), scene = PN.scene3(q.map, E ? 0 : q.tier).id;
      $('.purse b').textContent = num(P.data.coins); this.ripe('.purse', P.ripe(q.who)); $('.purse').disabled = !P.has('drill');
      $('.heroes').innerHTML = Object.keys(D.HEROES).map((k) => `<button class="hero3${k === q.who ? ' on' : ''}" data-who="${k}" aria-pressed="${k === q.who}"><img src="${icon(D.HEROES[k].pic)}" alt=""><span><b>${D.HEROES[k].name}</b><small>${D.HEROES[k].tag}</small></span></button>`).join('');
      $('.levels').innerHTML = this.streets(P, q) + this.five(P, q, q.map); $('.levels').classList.toggle('first', first);
      $('.level').innerHTML = `<i>${E ? '∞' : q.tier < D.STAGES ? PN.levelNo(q.map, q.tier) : '+' + (q.tier - D.STAGES + 1)}</i><span><b>${E ? tx('endless') : q.tier < D.STAGES ? S3[scene].name : tx('string_n', { n: q.tier - D.STAGES + 1 })}</b><small>${D.MAPS[q.map].name}</small></span><u>${tx('levelPick')}</u>`; $('.level').disabled = first;
      // Hers: the two weapons one can set out with. His: one weapon, so the tiles are his moves, and a tap shows one on the stage
      $('.deck h2').textContent = tx(H.show ? 'pickMove' : 'pickArm'); const A = $('.arms'); A.classList.toggle('moves4', !!H.show);
      A.innerHTML = H.show ? Object.keys(H.show).map((k) => `<button class="arm${k === q.show ? ' on' : ''}" data-show="${k}" aria-pressed="${k === q.show}"><img src="${icon(k)}" alt=""><b>${H.show[k][0]}</b></button>`).join('') : D.STARTERS.map((k) => { const W = D.WEAPONS[k], on = k === q.pick; return `<button class="arm${on ? ' on' : ''}${P.star(k) >= 5 ? ' shine' : ''}" data-pick="${k}" aria-pressed="${on}"><img src="${icon(k)}" alt=""><span><b>${W.name}</b><small>${W.lines[0]}</small></span>${this.stars(P.star(k))}</button>`; }).join('');
      const school = PN.schoolOf(q.who, q.pick), B = PN.w3('spells'), grand = PN.w3('grand')[school], tile = (id, pic, tag) => `<button class="rune3${q.spell === id ? ' on' : ''}" data-spell="${id}" aria-pressed="${q.spell === id}" aria-label="${(B[id] || grand)[0]}"><img src="${icon(pic)}" alt=""><i>${tag}</i></button>`;
      $('.spells3').innerHTML = `<b>${PN.w3('schools')[school]}</b>${D.SPELLS[school].map((T) => tile(T.id, T.id, tx('spellAt', { n: T.lv }))).join('')}${tile('grand', PN.grandIcon(school), tx('spellUlt'))}`;
      $('.masks').innerHTML = Object.keys(D.MASKS).map((k) => { const M = D.MASKS[k], open = P.maskOpen(k), on = k === q.mask; return `<button class="mask3${on ? ' on' : ''}${open ? '' : ' shut'}" data-mask="${k}" aria-pressed="${on}"><img src="${icon('mask_' + k)}" alt=""><span><b>${M.name}</b><small>${open ? M.text : tx('afterMap', { n: D.MAPS[M.need].name })}</small></span></button>`; }).join('');
      const what = q.spell ? `<span class="move3"><b>${(B[q.spell] || grand)[0]}</b>${(B[q.spell] || grand)[1]}</span>` : H.show ? `<span class="move3"><b>${H.show[q.show][0]}</b>${H.show[q.show][1]}</span>` : '', place = E ? `<b>${tx('endless')}</b>${tx('endlessText')}` : `<b>${q.tier < D.STAGES ? S3[scene].name : tx('string_n', { n: q.tier - D.STAGES + 1 })}</b>${S3[scene].text}`;
      $('.say').innerHTML = `${what}<span class="place3">${place}</span>${E ? '' : `<span class="foes3">${this.levelText(q.tier)}</span>`}`;
      const soft = P.easy && !E; $('.novice').hidden = !soft && !P.novice(q.map, q.mode); $('.novice').textContent = soft ? tx('ease') : tx('novice', { n: D.NOVICE.waves });
      $('.choose').classList.remove('show-day'); $('.day-btn').hidden = !P.has('fate'); $('.day-btn').onclick = () => $('.choose').classList.toggle('show-day');
      $('.brandname').textContent = P.data.title ? PN.w3('titles')[P.data.title] : ''; this.today(P, PN.today3());
    },
    /* The three streets as tabs, with a bead for each level done */
    streets(P, q) { return `<div class="maps">${Object.keys(D.MAPS).map((k) => { const M = D.MAPS[k], open = P.mapOpen(k), done = Math.min(D.STAGES, P.data.tiers[k] || 0); return `<button class="street3${k === q.map ? ' on' : ''}${open ? '' : ' shut'}" data-map="${k}" aria-pressed="${k === q.map}"><b>${M.name}</b><small>${open ? `<span class="steps">${Array.from({ length: D.STAGES }, (_, i) => `<i${i < done ? ' class="on"' : ''}></i>`).join('')}</span>` : tx('afterMap', { n: D.MAPS[M.need].name })}</small></button>`; }).join('')}</div>`; },
    /* The five levels of a street, then its strings of firecrackers and the night without end */
    five(P, q, map) {
      let most = D.STAGES; while (most + 1 < D.TIERS.length && P.tierOpen(map, most + 1)) most++; const S3 = PN.w3('scenes'), here = map === q.map, std = q.mode !== 'endless', strings = P.tierOpen(map, D.STAGES);
      const one = (i) => { const open = P.tierOpen(map, i), done = P.tierDone(map, i), on = here && std && (q.tier === i || (i === most && q.tier >= D.STAGES)); return `<button class="lv3${on ? ' on' : ''}${open ? '' : ' shut'}${done ? ' done' : ''}" data-lv="${map}:${i}" aria-pressed="${on}"><i>${i < D.STAGES ? PN.levelNo(map, i) : '+' + (i - D.STAGES + 1)}</i><b>${i < D.STAGES ? S3[D.SCENES[map][i].id].name : tx('string_n', { n: i - D.STAGES + 1 })}</b></button>`; };
      return `<div class="five3">${[0, 1, 2, 3, 4].map(one).join('')}${strings ? one(most) : ''}${P.endlessOpen ? `<button class="lv3 endless3${here && !std ? ' on' : ''}" data-lv="${map}:endless" aria-pressed="${here && !std}"><i>∞</i><b>${tx('endless')}</b></button>` : ''}</div>`;
    },
    /* All fifteen on one sheet, for a page too small to hold them */
    sheet(P, q) { return `<div class="head"><b>${tx('levelSheet')}</b><button class="flat shut3" aria-label="${tx('back')}">×</button></div>${Object.keys(D.MAPS).map((k) => `<h3>${D.MAPS[k].name}<small>${P.mapOpen(k) ? D.MAPS[k].tag : tx('afterMap', { n: D.MAPS[D.MAPS[k].need].name })}</small></h3>${this.five(P, q, k)}`).join('')}<p class="told" role="status" hidden></p>`; },

    /* The level's number and what it is like */
    levelName: (map, tier) => (tier < D.STAGES ? tx('level_s', { n: PN.levelNo(map, tier), s: PN.w3('scenes')[PN.scene3(map, tier).id].name }) : tx('string_n', { n: tier - D.STAGES + 1 })),
    levelText: (tier) => tx('levelText', { t: PN.w3('tiers')[D.TIERS[tier].id].text, h: +(D.TIERS[tier].mod.foeHp || 1).toFixed(2), c: D.TIERS[tier].mod.coin || 1 }),
    /* What a closed level is waiting for */
    hush(P, map, i) { this.tell(i < 0 ? `<b>${tx('endless')}</b>${tx('endlessText')}<br>${tx('endlessNeed')}` : `<b>${this.levelName(map, i)}</b>${this.levelText(i)}<br>${i < D.STAGES ? tx('tierFirst', { s: i, n: i * Object.keys(D.MAPS).length }) : i === D.STAGES ? tx('stringFirst') : tx('stringNext', { m: D.MAPS[map].name, n: i - D.STAGES })}`); },
    /* Said on the page, and on the sheet of levels too while that one covers it */
    tell(html) { $('.say').innerHTML = html; const e = document.querySelector('#v3 .picksheet[open] .told'); if (e) { e.hidden = false; e.innerHTML = html; } },
    /* What a closed street or mask is waiting for */
    shut(id) { const T = D.MAPS[id] || D.MASKS[id]; this.tell(`<b>${T.name}</b>${T.text}<br>${tx('afterMap', { n: D.MAPS[T.need].name })}`); },

    /* ---- readouts ---- written only when they change */
    was: {}, put(k, el, v) { if (this.was[k] !== v) { this.was[k] = v; el.textContent = v; } }, set(k, v, f) { if (this.was[k] !== v) { this.was[k] = v; f(v); } },
    fresh() { this.was = {}; this.tipT = this.noteT = 0; for (const c of ['.tip', '.note']) $(c).classList.remove('on'); $('.badges').innerHTML = ''; $('.boxpop').innerHTML = ''; $('.boxpop').classList.remove('on'); this.count(0); this.els = null; },
    /* What her beast has done for her tonight, in one line, when it has */
    petDid(S) { const q = S.pet, c = q && S.petDid[{ lion: 'chest', phoenix: 'rise', tortoise: 'block', qilin: 'mark' }[q.id]]; return c ? `<li class="did"><img src="${icon('pet_' + q.id)}" alt=""><b>${PN.fill3(D.PETS[q.id].did, { n: D.PETS[q.id].name, c })}</b></li>` : ''; },
    hud(S, dt) {
      const E = this.els || (this.els = { lv: $('.lv'), life: $('.life i'), hp: $('.life span'), clock: $('.clock'), what: $('.what'), next: $('.next'), wave: $('.wave'), score: $('.score'), felled: $('.felled'), xp: $('.xpbar i'), xpb: $('.xpbar'), king: $('.kingbar'), kingI: $('.kingbar i'), lamps: $('.lampset'), dots: [...document.querySelectorAll('#v3 .lampset i')], lampT: $('.lampset b'), ring: $('.ringin'), ringN: $('.ringin b'), ringT: $('.ringin span'), bar: $('.bar'), tip: $('.tip'), note: $('.note'), mv: Object.fromEntries(MOVES.map(([k]) => { const b = $('.move.' + k); return [k, { b, em: b.querySelector('em') }]; })) }), p = S.p, endless = S.mode === 'endless';
      this.put('lv', E.lv, tx('lv', { n: S.level })); this.put('hp', E.hp, `${Math.ceil(p.hp)}/${p.max}`); this.put('score', E.score, num(S.score)); this.put('felled', E.felled, num(S.kills)); this.put('wave', E.wave, endless ? tx('wave', { n: S.wave }) : tx('waveOf', { n: Math.min(7, S.wave) }));
      this.put('clock', E.clock, endless || S.wave >= 7 ? clock(S.t - 0.999) : clock(6 * D.WAVE_T - S.t)); this.put('what', E.what, tx(endless || S.wave >= 7 ? 'lasted' : 'kingIn')); this.put('next', E.next, this.ahead(S));
      const kw = S.king ? Math.max(1, Math.ceil(S.king.hp / S.king.max * 200) / 2) : 0; this.set('kw', kw, () => { E.king.hidden = !kw; E.kingI.style.width = kw + '%'; E.king.classList.toggle('half', kw <= 50); E.bar.classList.toggle('kingly', !!kw); });
      const g = S.lampSet, on = !!g && g.status === 'open', left = S.lampLeft; this.set('ls', on ? g.pts.map((q) => +q.lit).join('') : '', (v) => { E.lamps.hidden = !v; if (v) E.dots.forEach((d, i) => d.classList.toggle('lit', v.split('').sort().reverse()[i] === '1')); }); this.put('lt', E.lampT, on ? tx('bonusLeft', { n: Math.ceil(left) }) : ''); this.set('lh', on && left >= 0 && left <= D.LAMP.last, (v) => E.lamps.classList.toggle('hot', v));
      /* Two lamps burn: how many beasts stand in the ring this moment, and how long is left to close it */
      const inn = S.ringNow; this.set('ri', inn, () => { E.ring.hidden = inn < 0; E.ring.classList.toggle('some', inn > 0); }); if (inn >= 0) { this.put('rn', E.ringN, tx('ringIn', { n: inn })); this.put('rt', E.ringT, tx('sec', { n: Math.ceil(left) })); this.set('rh', left >= 0 && left <= D.LAMP.last, (v) => E.ring.classList.toggle('hot', v)); }
      this.set('w', Math.round(p.hp / p.max * 100), (w) => { E.life.style.width = w + '%'; E.life.classList.toggle('low', w < 35); }); this.set('x', Math.min(100, Math.round(S.xp / D.need(S.level) * 200) / 2), (x) => { E.xp.style.width = x + '%'; }); this.set('ate', S.ate, () => { if (this.was.fed !== 1) { this.was.fed = 1; E.xpb.classList.remove('fed'); void E.xpb.offsetWidth; E.xpb.classList.add('fed'); this.fedT = 0.16; } }); if (this.fedT > 0 && (this.fedT -= dt) <= 0) this.was.fed = 0;
      for (const k in E.mv) { const m = E.mv[k], ult = k === 'ult', full = ult ? S.ultCost : S.dashWait, gone = ult ? full - S.energy : S.spareDash ? 0 : S.cd[k], twice = ult ? S.energy >= full * 2 - 0.01 : S.spareDash > 0 && S.cd.dash <= 0; this.set(k + '2', twice, (v) => m.b.classList.toggle('twice', v)); const v = Math.round(Math.max(0, 1 - gone / full) * 60) / 60; this.set(k, v, () => { m.b.style.setProperty('--v', v); m.b.classList.toggle('ready', gone <= 0.001); }); this.put(k + 'n', m.em, gone <= 0.001 ? '' : ult ? Math.floor(S.energy / full * 100) + '%' : gone > 0.95 ? String(Math.ceil(gone)) : gone.toFixed(1)); }
      this.casting(S); this.fade(dt);
    },
    /* Her spells: how long each still waits, or the level that brings it. And the ultimate wears her school's sign. */
    casting(S) {
      const L = this.cast3 || (this.cast3 = $('.casts')), B = S.spellbook; this.set('school', S.school + PN.lang, () => { L.innerHTML = B.map((T) => `<li title="${PN.w3('spells')[T.id][0]}"><img src="${icon(T.id)}" alt="${PN.w3('spells')[T.id][0]}"><em>${T.lv}</em></li>`).join(''); $('.move.ult img').src = icon(PN.grandIcon(S.school)); });
      B.forEach((T, i) => { const on = i < S.learned, v = on ? Math.round(Math.max(0, 1 - S.spellCd[T.id] / S.spellWait(T)) * 30) / 30 : 0; this.set('sp' + i, on ? v : -1, () => { const e = L.children[i]; e.classList.toggle('shut', !on); e.style.setProperty('--v', v); }); this.set('sn' + i, S.casts[T.id] || 0, (n) => { if (!n) return; const e = L.children[i]; e.classList.remove('went'); void e.offsetWidth; e.classList.add('went'); }); });
      this.set('grade', S.ultStage, (n) => { $('.move.ult').dataset.stage = n; });
    },
    fade(dt) { if (this.tipT > 0 && (this.tipT -= dt) <= 0) $('.tip').classList.remove('on'); if (this.noteT > 0 && (this.noteT -= dt) <= 0) $('.note').classList.remove('on'); },
    /* What is coming, and when */
    ahead(S) {
      if (S.king) return ''; if (S.giant) return tx('comes', { n: WHO(S.giant.kind) }); const W = S.wave, T = D.WAVE_T, at = (w) => (w <= 7 ? D.WAVES[w - 1] : D.WAVES[(w - 8) % 6]), king = (w) => w === 7 || (w > 7 && (w - 7) % D.ENDLESS.king === 0);
      for (let i = 0; i < 9; i++) { const w = W + i, P = at(w), here = i === 0; if (king(w) && !here) return S.mode === 'endless' ? tx('aheadAt', { n: D.NAMES.king, t: clock(i * T - S.waveT) }) : ''; if (P.giant && !(here && S.gave)) return tx('aheadAt', { n: WHO(S.giantOf(P.giant)), t: clock(i * T + T / 2 - S.waveT) }); } return '';
    },
    /* A new level, the instant it is reached: one short flash of the whole street. Left out where motion is turned down. */
    rise(calm) { if (calm) return; const e = $('.rise'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
    tip(s, sec) { const e = $('.tip'); e.textContent = s; e.classList.add('on'); this.tipT = sec || 4; },
    note(s) { const e = $('.note'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.noteT = 1.5; },
    /* What she just took, for one second. The same thing twice in a row becomes one line. */
    badge(id, text) { const L = $('.badges'), old = L.querySelector(`[data-id="${id}"]`), li = old || document.createElement('li'); li.dataset.id = id; li.innerHTML = `<img src="${icon(id)}" alt="">${text}`; L.append(li); clearTimeout(li.gone); li.gone = setTimeout(() => li.remove(), 1000); while (L.children.length > 3) L.firstChild.remove(); },
    /* What came out of a chest, over the street for a moment. It stops nothing. */
    boxes(e) {
      const one = (g) => `<span class="${g.kind}"><img src="${icon(g.kind === 'active' ? ((D.HEROES[this.who].moves || {})[g.id] || { icon: g.id }).icon : g.id)}" alt=""><b>${g.kind === 'evolve' ? tx('chestEvo', { n: (D.WEAPONS[g.id].fuse || [PN.w3('helperNames')[g.id]])[0] }) : g.kind === 'fill' ? tx('chestCash', { n: g.n }) : tx('chestGot', { n: (D.WEAPONS[g.id] || D.PASSIVES[g.id] || (D.HEROES[this.who].moves || {})[g.id] || D.ACTIVE[g.id]).name, a: g.was, b: g.lv })}</b></span>`;
      const b = $('.boxpop'); b.innerHTML = `<img class="box" src="${icon(e.big ? 'chestbig' : 'chest')}" alt="${tx(e.big ? 'chestBig' : 'chest')}">${e.got.map(one).join('')}`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(this.boxT); this.boxT = setTimeout(() => b.classList.remove('on'), e.big ? 2600 : 1900);
    },
    count(n) { const e = $('.count'); e.hidden = !n; e.textContent = n || ''; },

    /* ---- cards ---- */
    card(attr, i, id, tag, cls, name, lv, text, extra) { return `<div class="card ${cls}" style="--i:${i}"><button class="take" ${attr}><kbd>${i + 1}</kbd><em>${tag}</em>${medal(id)}<strong>${name}</strong><small>${lv}</small><span>${text}</span></button>${extra || ''}</div>`; },
    head(title, lead, foot) { this.show('up'); $('.up h2 span').textContent = title; $('.up .lead').textContent = lead || ''; $('.up .foot').hidden = !foot; this.lock(); },
    cards(S, P) {
      const o = S.offer, main = D.WEAPONS[S.main.id]; this.head(o.gold?tx('prize'):o.start?tx('startCard'):tx('levelUp', { n: o.level }), !o.gold && !o.start && o.level <= 4 && D.STEP > 1 ? tx('twoEach', { n: D.STEP }) : '', !o.gold);
      $('.up .cards').innerHTML = o.cards.map((c, i) => {
        if(c.kind==='evolution'){
          const w=D.WEAPONS[c.id],name=w.fuse?.[0]||PN.w3('helperNames')[c.id],q=PN.recipe3(c.id);
          return this.card('data-card="'+i+'"',i,c.id,tx('evolveNow'),'gold evo',name,tx('evolvesFrom',{n:w.name}),(w.fuse?.[1]||PN.w3('helperSays')[c.id])+`<small class="pairs"><img src="${icon(c.id)}" alt="">＋<img src="${icon(q)}" alt="">${D.PASSIVES[q].name}</small>`);
        }
        if(c.kind==='blue'||c.kind==='gold'){
          const [name,detail]=PN.w3('luck')[c.id],w=S.has(c.id);
          return this.card(`data-card="${i}"`,i,w?c.id:LUCKY[c.id],c.kind==='gold'?'◆ ◆':'◇',c.kind,w?D.WEAPONS[c.id].name:name,w?name+(w.lv<5?' '+tx('from',{a:w.lv,b:w.lv+1}):''):'',detail);
        }
        const step = c.was ? tx('from', { a: c.was, b: c.lv }) : `<i class="new">${tx('isNew')}</i>`, G = PN.gains3(S, c), nums = G.length ? `<span class="nums">${G.map((q) => `<span>${PN.w3('gains')[q.k]} ${q.from === null ? '' : q.from + ' → '}<u>${q.to}</u></span>`).join('')}</span>` : ''; let tag, cls = c.kind, name, lv = step, text; const pair = S.weapons.find((w) => !w.fused && PN.recipe3(w.id) === c.id), need = !!pair && !c.was;
        if (c.kind === 'main' || c.kind === 'sub') { const W = D.WEAPONS[c.id]; name = W.name; text = W.lines.slice(c.was, c.lv).filter((t) => !nums || !t.includes('→')).join(tx('join')) + nums + `<small class="pairs">${tx('pairWith')}<img src="${icon(PN.recipe3(c.id))}" alt="">${D.PASSIVES[PN.recipe3(c.id)].name}${S.passives[PN.recipe3(c.id)] ? ' ✓' : ''}</small>`; tag = tx('arm'); } else if (c.kind === 'passive' || c.kind === 'swap') { const T = D.PASSIVES[c.id]; name = T.name; tag = tx(need ? 'material' : 'passive'); if (need) cls += ' need'; if (c.kind === 'swap') lv = tx('swapFor'); const q = G[0]; text = `${T.text} ${q ? `${q.from}${T.unit === '%' ? '' : T.unit} → <u>${q.to}${/%$/.test(q.to) ? '' : T.unit === '%' ? '' : T.unit}</u>` : `<u>${sum(T, c.lv)}</u>`}${pair ? `<small class="pairs">${tx('material')}<img src="${icon(pair.id)}" alt="">${D.WEAPONS[pair.id].name}</small>` : ''}`; } else { const F = D.FILL[c.id]; name = F.name; text = F.text; tag = tx('supply'); lv = ''; }
        return this.card(`data-card="${i}"`, i, c.id, tag, cls, name, lv, text, S.canBan(c) ? `<button class="ban" data-ban="${i}" aria-label="${tx('banLabel', { n: name, b: S.bans })}">${tx('ban', { n: S.bans })}</button>` : '');
      }).join(''); const a = $('.again'); a.disabled = S.again <= 0; a.querySelector('b').textContent = S.again; $('.up .foot [data-set=auto]').textContent = tx('auto', { v: yes(P.data.settings.auto) });
    },
    fork(S) { const W = D.WEAPONS[S.main.id]; this.head(tx('evolve'), tx('evolveLead', { n: W.name })); $('.up .cards').innerHTML = ['A', 'B'].map((k, i) => this.card(`data-fork="${k}"`, i, S.main.id, tx('evolveTag'), 'main', W.branch[k][0], W.name, W.branch[k][1])).join(''); },
    fusion(S) {
      this.show('fuse'); const W = D.WEAPONS[S.main.id], T = D.PASSIVES[W.recipe], half = (id, name, lv) => `<div>${medal(id)}<b>${name}</b><small>${lv}</small></div>`; $('.pairup').innerHTML = half(S.main.id, W.branch[S.main.branch][0], `${W.name} Lv 5`) + '<i>＋</i>' + half(W.recipe, T.name, `Lv ${S.passives[W.recipe]}`);
      $('.made').innerHTML = `<strong>${W.fuse[0]}</strong><span>${W.fuse[1]}</span><small>${tx('fuseKeeps', { b: W.branch[S.main.branch][0], w: S.level >= S.wakeAt ? tx('wakeNow') : tx('wakeAt', { n: S.wakeAt }), u: W.wake[0] })}</small>`; this.lock();
    },
    trade(S) { this.show('trade'); const id = D.WEAPONS[S.main.id].recipe, T = D.PASSIVES[id]; $('.trade .lead').textContent = tx('tradeLead', { n: T.name, l: D.STEP, t: T.text, v: sum(T, D.STEP) }); $('.give').innerHTML = Object.keys(S.passives).map((k) => `<button data-give="${k}">${medal(k)}<span><b>${D.PASSIVES[k].name} Lv ${S.passives[k]}</b><small>${tx('tradeLose', { t: D.PASSIVES[k].text, v: sum(D.PASSIVES[k], S.passives[k]) })}</small></span></button>`).join(''); this.lock(); },

    /* ---- pause and settings ---- */
    sets(box, P) {
      const s = P.data.settings, vol = (v) => tx(v <= 0 ? 'off' : v < 0.5 ? 'small' : 'big'), one = (k, name, v) => `<button class="setopt" data-set="${k}"><span>${name}</span><b>${v}</b></button>`;
      const heading = k => '<strong>' + tx(k) + '</strong>';
      const toggle = k => one(k, tx(k), yes(s[k]));
      $(box + ' .sets').innerHTML =
        heading('inputGroup') + one('auto', tx('autoName'), yes(s.auto)) + toggle('leftHand') +
        heading('audioGroup') + one('music', tx('music'), vol(s.music)) + one('sfx', tx('sfx'), vol(s.sfx)) +
        heading('visualGroup') + one('lang', tx('lang'), tx('langName')) + one('vfx', tx('vfx'), tx('vfx_' + (s.vfx || 'auto'))) +
        toggle('numbers') + toggle('calm') + toggle('shake');
      const touch = document.getElementById('v3').classList.contains('touch'), [, [, dash]] = moves(this.who), [a, v] = byThemselves(this.who); $(box + ' .keys').innerHTML = (touch ? [['k_move', 't_move'], [dash, 't_tap'], ['k_ult', 't_tap']] : [['k_move', 'p_move'], [dash, 'p_dash'], ['k_ult', 'p_ult'], ['k_pause', 'Esc']]).map(([a, b]) => `<div><dt>${tx(a)}</dt><dd>${tx(b)}</dd></div>`).join('') + `<p>${tx('autoMoves', { a, b: v })}</p>`;
    },
    options(P) { this.show('options'); this.sets('.options', P); },
    paused(S, P) {
      this.show('pause'); this.sets('.pause', P); const row = (id, name, lv, text) => `<li>${medal(id)}<div><b>${name}</b><small>${lv}</small><span>${text}</span></div></li>`;
      $('.build').innerHTML = S.weapons.map((w) => { const W = D.WEAPONS[w.id], best = w.fused ? W.fuse : w.branch ? W.branch[w.branch] : null; return row(w.id, best ? best[0] : W.name, tx('build', { k: '', n: w.lv }).trim(), best ? best[1] : W.lines[w.lv - 1]+(w.fused?'':` · ${tx('pairWith')} ${D.PASSIVES[PN.recipe3(w.id)].name}${S.passives[PN.recipe3(w.id)]?' ✓':''}`)); }).join('') + Object.keys(S.passives).map((k) => row(k, D.PASSIVES[k].name, `Lv ${S.passives[k]}/${D.PASSIVE_MAX}`, `${D.PASSIVES[k].text} <u>${sum(D.PASSIVES[k], S.passives[k])}</u>`)).join('');
      $('.build').innerHTML += S.spellbook.map((T, i) => row(T.id, PN.w3('spells')[T.id][0], i < S.learned ? tx('spellsNow') : tx('spellAt', { n: T.lv }), PN.w3('spells')[T.id][1])).join('');
      $('.pause .facts').textContent = tx('facts', { k: num(S.kills), c: num(S.coins), m: ['cannon', 'vortex', 'dash', 'ult'].map((k) => `${((D.HEROES[S.who].moves || {})[k] || D.ACTIVE[k]).name} Lv ${S.active[k]}`).join(tx('comma')) });
      const from = PN.w3('health'), parts = PN.health3(S); $('.pause .sums').innerHTML = `<b>${tx('lifeIs', { n: S.p.max })}</b>${parts.length > 1 ? tx('eq') + parts.map((q, i) => (q.by ? `${from[q.k]} ×${+q.by.toFixed(2)}` : `${i && q.n > 0 ? '+' : ''}${from[q.k]} ${q.n}`)).join(' ') : ''}<br><b>${tx('magnetIs', { n: Math.round(S.magnet) })}</b>${S.passives.cat ? tx('eq') + `${from.base} ${D.GEM.r} +${D.PASSIVES.cat.name} ${S.pass('cat')}` : ''}`;
      const m = S.main, W = D.WEAPONS[m.id], T = D.PASSIVES[W.recipe], b = $('.pause .recipe'); b.disabled = !S.canFuse; b.dataset.act = 'openfuse'; b.innerHTML = m.awake ? tx('awakeIs', { n: W.wake[0] }) : m.fused ? tx('awakeIn', { l: S.wakeAt, n: W.wake[0] }) : S.canFuse ? `<b>${tx('canFuse', { n: W.fuse[0] })}</b>` : tx('needs', { n: W.fuse[0], t: [m.branch ? '' : tx('needEvolve', { n: W.name, l: S.evolveAt }), S.passives[W.recipe] ? '' : T.name].filter(Boolean).join(tx('comma')) }); this.lock();
    },
    /* Going home, or starting over, in the middle of a night: what it pays is said before it happens */
    leaving(S, why) { this.show('leave'); $('.leave h2 span').textContent = tx(why === 'retry' ? 'leaveRetry' : 'leaveAsk'); $('.leave .lead').textContent = tx('leaveText', { t: clock(S.t), k: num(S.kills), c: num(S.purse) }); this.lock(); },

    /* ---- result ---- */
    /* foe: somebody's challenge that this night answered */
    result(S, P, foe) {
      this.ripe('.end', P.ripe(S.who)); const R = P.receipt, B = R.best, won = S.phase === 'won', out = S.phase === 'settled', left = S.phase === 'left', e = $('.end'), small = (s) => `<small>${s}</small>`; this.show('end'); e.classList.toggle('lost', S.phase === 'lost'); $('.end h2 span').textContent = tx(won ? 'won' : out ? 'settled' : left ? 'left' : 'lost');
      const more = this.extras(S); $('.end .word').innerHTML = (won ? tx('wonWord', { m: D.MAPS[S.map].name }) : S.mode === 'endless' ? tx('endlessWord', { n: S.wave }) : tx('lostWord', { m: D.MAPS[S.map].name, n: S.wave, t: clock(S.t) })) + (more ? small(more) : '');
      const [who, what] = S.phase === 'lost' ? this.why(S) : foe ? ['', ''] : won && S.t < D.KING.late ? [tx('neat'), tx('neatText')] : ['', '']; $('.end .why').innerHTML = (foe ? `<b class="duel">${S.score > foe.score ? tx('codeWon', { a: num(foe.score), b: num(S.score) }) : tx('codeLost', { d: num(foe.score - S.score + 1), a: num(foe.score), b: num(S.score) })}</b>` : '') + (who ? `<b>${who}</b>` : '') + what;
      /* A best beaten is marked; one that is not says by how much. up: more is better */
      const best = (now, was, up, f) => (!now ? '' : !was || (up ? now > was : now < was) ? (was ? `<mark>${tx('newBest')}</mark>` + small(tx('bestIs', { n: f(was) })) : `<mark>${tx('newBest')}</mark>`) : now === was ? small(tx('bestIs', { n: f(was) })) : small(tx('toBest', { n: f(was), d: f(Math.abs(was - now)) })));
      const pay = [R.clear ? tx('clearPay', { n: R.clear }) : '', R.king ? tx('kingPay', { n: R.king }) : '', R.fate ? tx('fateCame', { n: R.fate }) : ''].filter(Boolean);
      $('.end .facts2').innerHTML = [[tx('coins'), `+${num(R.sum)}${small((pay.length ? tx('including', { t: pay.join(tx('comma')) }) + '<br>' : '') + tx('wallet', { a: num(R.had), b: num(P.data.coins) }))}`], [tx('score'), num(S.score) + best(S.score, B.score, true, num)], [tx(won ? 'fastest' : 'survived'), clock(S.t) + (won ? best(Math.round(S.t * 10) / 10, B.fast, false, clock) : S.mode === 'endless' ? best(S.wave, B.endless, true, (n) => tx('wave', { n })) : '')], [tx('chestsN'), S.opened ? tx('boxes', { n: S.opened }) : '0'], [tx('evoN'), tx('pieces', { n: S.weapons.filter((w) => w.fused).length })], S.lampId && [tx('mostRing'), S.bestCatch ? tx('beasts', { n: num(S.bestCatch) }) + best(S.bestCatch, B.catch, true, num) : tx('noRing')], [tx('streakBest'), num(S.bestStreak) + best(S.bestStreak, B.streak, true, num)], [tx('killsN'), num(S.kills)]].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      $('.link-kills').textContent = S.linkKills ? tx('linkKills', { n:S.linkKills }) : '';
      const all = Object.values(S.dealt).reduce((a, b) => a + b, 0) || 1; $('.shares').innerHTML = Object.keys(S.dealt).sort((a, b) => S.dealt[b] - S.dealt[a]).slice(0, 3).map((k) => { const v = Math.round(S.dealt[k] / all * 100); return `<li><img src="${icon(k === 'pet' ? 'pet_' + S.pet.id : k)}" alt=""><b>${D.WEAPONS[k] ? D.WEAPONS[k].name : (D.HEROES[S.who].by || {})[k] || (PN.w3('spells')[k] || [])[0] || tx('by_' + k)}</b><i style="--v:${v}%"></i><span>${v}%</span></li>`; }).join('') + this.petDid(S);
      const ids = S.who === 'girl' ? D.STARTERS : [D.HEROES[S.who].main], m = S.main, nx = m.fused ? ids[(ids.indexOf(m.id) + 1) % ids.length] : m.id, W = D.WEAPONS[nx]; $('.nextup').hidden = !!(R.opened.length || R.pets.length); $('.nextup').innerHTML = `<b>${tx('nextTry')}</b>${tx('nextTryText', { w: W.name, p: D.PASSIVES[W.recipe].name, f: W.fuse[0] })}`; this.goals(P, S); const go = won && S.mode !== 'endless' && PN.levelAfter(P, S.map, S.tier), B3 = $('.end .on3'); $('.end .again3').hidden = !go; B3.dataset.act = go ? 'onward' : 'retry'; B3.innerHTML = `<span>${go ? tx('onward', { n: this.levelName(go.map, go.tier) }) : tx('playAgain')}</span>`; $('.end .foot [data-act=talents]').hidden = !P.has('drill'); $('.end [data-act=copy]').textContent = tx('codeCopy');
      this.news(P, R); this.lock(900);   // nobody hammering a key at the end of a night starts another by accident
    }
  };
})();
