/* The V3 page: choosing, readouts, cards, pause, talents and result. It shows what the rules say and reports taps;
   it never changes a number of the rules itself. Every word is live text. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, tx = PN.t3, $ = (s) => document.querySelector('#v3 ' + s), num = (n) => Math.round(n).toLocaleString('en-US'), clock = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const icon = (id) => PN.icon3(id), medal = (id, cls) => `<span class="medal${cls ? ' ' + cls : ''}"><img src="${icon(id)}" alt=""></span>`;
  /* What a passive or a talent adds up to at a level, as a player would say it */
  const sum = (T, n) => { const v = T.each * n; return (n && T.minus ? '−' : '+') + (T.unit === '%' ? Math.round(v * 100) + '%' : +v.toFixed(1) + T.unit); };
  const MOVES = [['cannon', 'space'], ['ult', 'E'], ['vortex', 'Q'], ['dash', 'Shift']];
  /* What the four keys are called for whoever is playing: [key, name, keyboard, picture] */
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
    <div class="r"><span class="wave"></span><b class="score"></b><button class="hold" data-l="pause"><svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg></button></div></div>
  <div class="xpbar"><i></i></div>
</div>
<div class="ringin" hidden><b></b><span></span></div>
<div class="note" role="status"></div><div class="tip" role="status"></div><ul class="badges" role="status"></ul><div class="count" hidden></div>
<div class="pad" aria-hidden="true"><i></i></div>
<div class="moves">${MOVES.map(([k]) => `<button class="move ${k}" data-move="${k}"><img src="${icon(k)}" alt=""><i></i><em></em><b></b><kbd></kbd></button>`).join('')}</div>

<section class="scr choose" hidden><div class="top"><h1>劈哩啪年<em data-w="brand"></em><small data-w="tagline"></small></h1><p class="brandname"></p><nav><button class="chip purse" data-act="talents"><img src="${icon('cash')}" alt=""><b></b>${T('talents')}<i class="ripe"></i></button><button class="chip" data-act="book" data-w="book"></button><button class="chip" data-act="code" data-w="code"></button><button class="chip" data-act="options" data-w="settings"></button></nav><p class="saveless" role="alert" hidden><span></span><button class="flat" data-act="resave" data-w="saveAgain"></button></p><button class="chip day-btn" data-w="fateToday" hidden></button><div class="today" hidden></div></div>
  <div class="deck"><div class="rows"><div class="row heroes" role="group" data-l="heroes"></div><div class="row maps" role="group" data-l="streets"></div><div class="row masks" role="group" data-l="masks"></div></div><h2></h2><div class="arms"></div><div class="pickers"><button class="pill" data-sheet="maps"></button><button class="pill" data-sheet="modes"></button></div><p class="novice" hidden></p><div class="modes" role="group"></div><div class="out"><p class="say"></p><button class="go" data-act="go">${T('go')}</button></div></div></section>
<section class="scr up" hidden><div class="col"><h2><span></span></h2><p class="lead"></p><button class="hint" data-set="auto" hidden></button><div class="cards"></div><div class="foot"><button class="flat again" data-act="again">${T('again')}<b></b></button><label class="auto"><button class="flat" data-set="auto"></button></label></div></div></section>
<section class="scr fuse" hidden><div class="col"><h2>${T('fuse')}</h2><div class="pairup"></div><div class="made"></div><button class="go" data-act="fuse">${T('fuseYes')}</button><button class="flat" data-act="later" data-w="fuseLater"></button></div></section>
<section class="scr trade" hidden><div class="col"><h2>${T('trade')}</h2><p class="lead"></p><div class="give"></div><button class="flat" data-act="untrade" data-w="cancel"></button></div></section>
<section class="scr pause" hidden><div class="col sheet"><h2>${T('pause')}</h2><div class="body"><div class="gear"><ul class="build"></ul><button class="recipe"></button><p class="facts"></p></div><div class="side"><dl class="keys"></dl><div class="sets"></div></div></div><button class="go" data-act="resume">${T('resume')}</button><div class="foot"><button class="flat" data-act="settle" data-w="settle"></button><button class="flat" data-act="ask-retry" data-w="retry"></button><button class="flat" data-act="ask-menu" data-w="menu"></button></div></div></section>
<section class="scr options" hidden><div class="col sheet"><h2>${T('settings')}</h2><div class="body"><dl class="keys"></dl><div class="sets"></div></div><button class="go" data-act="close">${T('done')}</button></div></section>
<section class="scr end" hidden><div class="col sheet"><h2><span></span></h2><p class="word"></p><div class="body"><div><p class="why"></p><dl class="facts2"></dl></div><div><h3 data-w="shares"></h3><ul class="shares"></ul><p class="link-kills"></p><div class="goals"></div><p class="nextup"></p></div></div><p class="news"></p><button class="go" data-act="retry">${T('playAgain')}</button><div class="foot"><button class="flat other-arm" data-act="other-arm" data-w="otherArm"></button><button class="flat other-hero" data-act="other-hero" data-w="otherHero"></button><button class="flat" data-act="talents">${T('talents')}<i class="ripe"></i></button><button class="flat" data-act="copy"></button></div></div></section>
<section class="scr talents" hidden><div class="col sheet"><div class="court"><button class="flat" data-act="back" data-w="back"></button><h2>${T('talents')}</h2><b class="coins"></b></div><div class="limbs" role="tablist"></div><div class="grove"><div class="tree"></div><div class="about" role="status"></div></div></div></section>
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

    /* The four buttons, named and drawn for whoever is playing */
    who: 'girl', dress(who) { this.who = who; for (const [k, n, key, pic] of moves(who)) { const b = $('.move.' + k); b.setAttribute('aria-label', n); b.querySelector('img').src = icon(pic); b.querySelector('b').textContent = n; b.querySelector('kbd').textContent = key; } },

    /* ---- choosing ---- */
    /* q: what is chosen. at: the weapon under the mouse, which shows itself on the stage but is not chosen until it is pressed.
       peek: a weapon that is still closed; it says how to open it and changes nothing else. */
    choose(P, q, at, peek) {
      this.show('choose'); $('.purse b').textContent = num(P.data.coins); this.ripe('.purse', P.ripe(q.who)); const pill = (kind, id, T, open, on, need) => `<button class="pill${on ? ' on' : ''}${open ? '' : ' shut'}" data-${kind}="${id}" aria-pressed="${on}">${kind === 'mask' ? `<img src="${icon('mask_' + id)}" alt="">` : ''}<span><b>${T.name}</b><small>${open ? T.tag || T.text : need}</small></span></button>`;
      const H = D.HEROES[q.who]; $('.heroes').innerHTML = Object.keys(D.HEROES).map((k) => `<button class="pill${k === q.who ? ' on' : ''}" data-who="${k}" aria-pressed="${k === q.who}"><img src="${icon(D.HEROES[k].pic)}" alt=""><span><b>${D.HEROES[k].name}</b><small>${D.HEROES[k].tag}</small></span></button>`).join('');
      $('.maps').innerHTML = Object.keys(D.MAPS).map((k) => pill('map', k, D.MAPS[k], P.mapOpen(k), k === q.map, D.MAPS[k].need && tx('afterMap', { n: D.MAPS[D.MAPS[k].need].name }))).join('');
      $('.masks').innerHTML = Object.keys(D.MASKS).map((k) => pill('mask', k, D.MASKS[k], P.maskOpen(k), k === q.mask, D.MASKS[k].need && tx('afterMap', { n: D.MAPS[D.MASKS[k].need].name }))).join('');
      const first = !P.data.counters.runs, keys = first ? D.FIRST_THREE : Object.keys(D.WEAPONS).filter((k) => !D.WEAPONS[k].sub && !D.WEAPONS[k].hero);
      $('.deck h2').textContent = tx(H.show ? 'pickMove' : 'pickArm'); $('.arms').classList.toggle('five', !!H.show); $('.arms').classList.toggle('three', first && !H.show); $('.arms').innerHTML = keys.map((k) => { const W = D.WEAPONS[k], open = P.open(k), on = k === q.pick; return `<button class="arm${on ? ' on' : ''}${open ? '' : ' shut'}${k === peek ? ' peek' : ''} star${P.master(k)}" data-pick="${k}" aria-pressed="${on}"><img src="${icon(k)}" alt="">${this.stars(P.master(k))}<b>${W.name}</b></button>`; }).join('');
      const see = peek || at || q.pick, W = D.WEAPONS[see], n = W.need, more = `<span class="more"><br><b>${D.MAPS[q.map].name}</b>${D.MAPS[q.map].text}<br><b>${D.MASKS[q.mask].name}</b>${D.MASKS[q.mask].text}</span>`, tier = D.TIERS[q.tier], how = `<span class="how"><br>${q.mode === 'endless' ? tx('endlessText') : q.tier ? `${PN.w3('tiers')[tier.id].text} (×${tier.mod.coin})` : tx('stdText', { n: D.MINUTES, t: clock(6 * D.WAVE_T) })}</span>`;
      $('.say').innerHTML = (P.open(see) ? `<b>${W.name}</b>${tx('recipeIs', { t: W.lines[0], n: D.PASSIVES[W.recipe].name })}` : `<b>${W.name}</b>${tx('unlockBy', { t: W.need3 })}${n[1] > 1 ? tx('progress', { a: num(Math.min(n[1], P.data.counters[n[0]])), b: num(n[1]) }) : ''}<br>${tx('stillUsing', { n: D.WEAPONS[q.pick].name })}`) + how + more + PN.linkText(see);
      /* He has one weapon, so his tiles are his moves: tap one and he does it on the stage */
      if (H.show) { $('.arms').innerHTML = Object.keys(H.show).map((k) => `<button class="arm${k === q.show ? ' on' : ''}" data-show="${k}" aria-pressed="${k === q.show}"><img src="${icon(k)}" alt=""><b>${H.show[k][0]}</b></button>`).join(''); $('.say').innerHTML = `<b>${H.show[q.show][0]}</b>${H.show[q.show][1]}` + more + PN.linkText("hammer"); }
      // How loud: three volumes of the street, then the night without end. The first night offers only itself.
      const words = PN.w3('tiers'), one = (attr, on, open, name, text) => `<button class="pill${on ? ' on' : ''}${open ? '' : ' shut'}" ${attr} aria-pressed="${on}"><span><b>${name}</b><small>${text}</small></span></button>`; $('.modes').hidden = first; $('.novice').hidden = !P.novice(q.map, q.mode); $('.novice').textContent = tx('novice', { n: D.NOVICE.waves });
      $('.modes').innerHTML = D.TIERS.map((T, i) => one(`data-tier="${i}"`, q.mode !== 'endless' && q.tier === i, P.tierOpen(q.map, i), words[T.id].name, i ? tx('tierCoin', { n: T.mod.coin }) : tx('kingIn') + ' ' + clock(6 * D.WAVE_T))).join('') + one('data-mode="endless"', q.mode === 'endless', P.endlessOpen, tx('endless'), P.data.endless ? tx('wave', { n: P.data.endless }) : P.endlessOpen ? tx('endlessNew') : tx('endlessShort'));
      $('[data-sheet=maps]').textContent=D.MAPS[q.map].name;
      $('[data-sheet=modes]').textContent=q.mode==='endless'?tx('endless'):words[D.TIERS[q.tier].id].name;
      $('.choose').classList.remove('show-day');
      $('.day-btn').hidden=!P.data.counters.runs;
      $('.day-btn').onclick=()=>$('.choose').classList.toggle('show-day');
      $('.brandname').textContent = P.data.title ? PN.w3('titles')[P.data.title] : ''; this.today(P, PN.today3());
    },

    /* What a closed volume of the street is waiting for */
    hush(P, map, i) { const w = PN.w3('tiers'), T = D.TIERS[i]; $('.say').innerHTML = i < 0 ? `<b>${tx('endless')}</b>${tx('endlessText')}<br>${tx('endlessNeed')}` : `<b>${w[T.id].name}</b>${w[T.id].text}${tx('comma')}${tx('tierCoin', { n: T.mod.coin })}<br>${tx('tierNeed', { n: D.MAPS[map].name, t: w[D.TIERS[i - 1].id].name })}`; },
    /* What a closed street or mask is waiting for */
    shut(id) { const T = D.MAPS[id] || D.MASKS[id]; $('.say').innerHTML = `<b>${T.name}</b>${T.text}<br>${tx('afterMap', { n: D.MAPS[T.need].name })}`; },

    /* ---- readouts ---- written only when they change */
    was: {}, put(k, el, v) { if (this.was[k] !== v) { this.was[k] = v; el.textContent = v; } }, set(k, v, f) { if (this.was[k] !== v) { this.was[k] = v; f(v); } },
    fresh() { this.was = {}; this.tipT = this.noteT = 0; for (const c of ['.tip', '.note']) $(c).classList.remove('on'); $('.badges').innerHTML = ''; this.count(0); this.els = null; },
    hud(S, dt) {
      const E = this.els || (this.els = { lv: $('.lv'), life: $('.life i'), hp: $('.life span'), clock: $('.clock'), what: $('.what'), next: $('.next'), wave: $('.wave'), score: $('.score'), xp: $('.xpbar i'), king: $('.kingbar'), kingI: $('.kingbar i'), lamps: $('.lampset'), dots: [...document.querySelectorAll('#v3 .lampset i')], lampT: $('.lampset b'), ring: $('.ringin'), ringN: $('.ringin b'), ringT: $('.ringin span'), bar: $('.bar'), tip: $('.tip'), note: $('.note'), mv: Object.fromEntries(MOVES.map(([k]) => { const b = $('.move.' + k); return [k, { b, em: b.querySelector('em') }]; })) }), p = S.p, endless = S.mode === 'endless';
      this.put('lv', E.lv, tx('lv', { n: S.level })); this.put('hp', E.hp, `${Math.ceil(p.hp)}/${p.max}`); this.put('score', E.score, num(S.score)); this.put('wave', E.wave, endless ? tx('wave', { n: S.wave }) : tx('waveOf', { n: Math.min(7, S.wave) }));
      this.put('clock', E.clock, endless || S.wave >= 7 ? clock(S.t - 0.999) : clock(6 * D.WAVE_T - S.t)); this.put('what', E.what, tx(endless || S.wave >= 7 ? 'lasted' : 'kingIn')); this.put('next', E.next, this.ahead(S));
      const kw = S.king ? Math.max(1, Math.ceil(S.king.hp / S.king.max * 200) / 2) : 0; this.set('kw', kw, () => { E.king.hidden = !kw; E.kingI.style.width = kw + '%'; E.king.classList.toggle('half', kw <= 50); E.bar.classList.toggle('kingly', !!kw); });
      const g = S.lampSet, on = !!g && g.status === 'open', left = S.lampLeft; this.set('ls', on ? g.pts.map((q) => +q.lit).join('') : '', (v) => { E.lamps.hidden = !v; if (v) E.dots.forEach((d, i) => d.classList.toggle('lit', v.split('').sort().reverse()[i] === '1')); }); this.put('lt', E.lampT, on && left >= 0 ? tx('sec', { n: Math.ceil(left) }) : ''); this.set('lh', on && left >= 0 && left <= D.LAMP.last, (v) => E.lamps.classList.toggle('hot', v));
      /* Two lamps burn: how many beasts stand in the ring this moment, and how long is left to close it */
      const inn = S.ringNow; this.set('ri', inn, () => { E.ring.hidden = inn < 0; E.ring.classList.toggle('some', inn > 0); }); if (inn >= 0) { this.put('rn', E.ringN, tx('ringIn', { n: inn })); this.put('rt', E.ringT, left >= 0 ? tx('sec', { n: Math.ceil(left) }) : tx('noRush')); this.set('rh', left >= 0 && left <= D.LAMP.last, (v) => E.ring.classList.toggle('hot', v)); }
      this.set('w', Math.round(p.hp / p.max * 100), (w) => { E.life.style.width = w + '%'; E.life.classList.toggle('low', w < 35); }); this.set('x', Math.min(100, Math.round(S.xp / D.need(S.level) * 200) / 2), (x) => { E.xp.style.width = x + '%'; });
      for (const k in E.mv) { const m = E.mv[k], ult = k === 'ult', full = ult ? S.ultCost : k === 'dash' ? S.dashWait : k === 'cannon' ? S.cannonWait : S.vortexWait, gone = ult ? full - S.energy : S.cd[k], v = Math.round(Math.max(0, 1 - gone / full) * 60) / 60; this.set(k, v, () => { m.b.style.setProperty('--v', v); m.b.classList.toggle('ready', gone <= 0.001); }); this.put(k + 'n', m.em, gone <= 0.001 ? '' : ult ? Math.floor(S.energy / full * 100) + '%' : gone > 0.95 ? String(Math.ceil(gone)) : gone.toFixed(1)); }
      this.fade(dt);
    },
    fade(dt) { if (this.tipT > 0 && (this.tipT -= dt) <= 0) $('.tip').classList.remove('on'); if (this.noteT > 0 && (this.noteT -= dt) <= 0) $('.note').classList.remove('on'); },
    /* What is coming, and when */
    ahead(S) {
      if (S.king) return ''; if (S.giant) return tx('comes', { n: WHO(S.giant.kind) }); const W = S.wave, T = D.WAVE_T, at = (w) => (w <= 7 ? D.WAVES[w - 1] : D.WAVES[(w - 8) % 6]), king = (w) => w === 7 || (w > 7 && (w - 7) % D.ENDLESS.king === 0);
      for (let i = 0; i < 9; i++) { const w = W + i, P = at(w), here = i === 0; if (king(w) && !here) return S.mode === 'endless' ? tx('aheadAt', { n: D.NAMES.king, t: clock(i * T - S.waveT) }) : ''; if (P.giant && !(here && S.gave)) return tx('aheadAt', { n: WHO(P.giant), t: clock(i * T + T / 2 - S.waveT) }); } return '';
    },
    tip(s, sec) { const e = $('.tip'); e.textContent = s; e.classList.add('on'); this.tipT = sec || 4; },
    note(s) { const e = $('.note'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.noteT = 1.5; },
    /* What she just took, for one second. The same thing twice in a row becomes one line. */
    badge(id, text) { const L = $('.badges'), old = L.querySelector(`[data-id="${id}"]`), li = old || document.createElement('li'); li.dataset.id = id; li.innerHTML = `<img src="${icon(id)}" alt="">${text}`; L.append(li); clearTimeout(li.gone); li.gone = setTimeout(() => li.remove(), 1000); while (L.children.length > 3) L.firstChild.remove(); },
    count(n) { const e = $('.count'); e.hidden = !n; e.textContent = n || ''; },

    /* ---- cards ---- */
    card(attr, i, id, tag, cls, name, lv, text, extra) { return `<div class="card ${cls}" style="--i:${i}"><button class="take" ${attr}><kbd>${i + 1}</kbd><em>${tag}</em>${medal(id)}<strong>${name}</strong><small>${lv}</small><span>${text}</span></button>${extra || ''}</div>`; },
    head(title, lead, foot) { this.show('up'); $('.up h2 span').textContent = title; $('.up .lead').textContent = lead || ''; $('.up .foot').hidden = !foot; $('.hint').hidden = true; this.lock(); },
    cards(S, P) {
      const o = S.offer, main = D.WEAPONS[S.main.id]; this.head(o.gold?tx('prize'):tx('levelUp', { n: o.level }), '', !o.gold);
      $('.up .cards').innerHTML = o.cards.map((c, i) => {
        if(c.kind==='evolution'){
          const w=D.WEAPONS[c.id],name=w.fuse?.[0]||PN.w3('helperNames')[c.id];
          return this.card('data-card="'+i+'"',i,c.id,tx('evolve'),'gold',name,w.name,D.PASSIVES[PN.recipe3(c.id)].name);
        }
        if(c.kind==='blue'||c.kind==='gold'){
          const [name,detail]=PN.w3('luck')[c.id],w=S.has(c.id);
          return this.card(`data-card="${i}"`,i,w?c.id:S.main.id,c.kind==='gold'?'◆ ◆':'◇',c.kind,w?D.WEAPONS[c.id].name:name,w?name+(w.lv<5?' +1':''):'',detail);
        }
        const step = c.was ? tx('from', { a: c.was, b: c.lv }) : c.lv > 1 ? tx('newAt', { n: c.lv }) : tx('new'); let tag, cls = c.kind, name, lv = step, text; const need = c.id === main.recipe && !S.main.fused;
        if (c.kind === 'main' || c.kind === 'sub') { const W = D.WEAPONS[c.id]; name = W.name; text = W.lines.slice(c.was, c.lv).join(tx('join')) + PN.linkText(c.id)+(c.kind==='sub' && c.lv>=3?'<small>'+tx('material')+' · '+D.PASSIVES[PN.recipe3(c.id)].name+'</small>':''); tag = tx(c.kind === 'main' ? 'main' : 'sub'); } else if (c.kind === 'passive' || c.kind === 'swap') { const T = D.PASSIVES[c.id]; name = T.name; tag = tx(need ? 'material' : 'passive'); if (need) cls += ' need'; if (c.kind === 'swap') lv = tx('swapFor'); text = `${T.text} ${c.was ? sum(T, c.was) + ' → ' : ''}<u>${sum(T, c.lv)}</u>`; } else { const F = D.FILL[c.id]; name = F.name; text = F.text; tag = tx('supply'); lv = ''; }
        return this.card(`data-card="${i}"`, i, c.id, tag, cls, name, lv, text, S.canBan(c) ? `<button class="ban" data-ban="${i}" aria-label="${tx('banLabel', { n: name, b: S.bans })}">${tx('ban', { n: S.bans })}</button>` : '');
      }).join(''); const a = $('.again'); a.disabled = S.again <= 0; a.querySelector('b').textContent = S.again; $('.up .foot [data-set=auto]').textContent = tx('auto', { v: yes(P.data.settings.auto) }); const hint = $('.hint'); hint.hidden = P.data.counters.runs > 1 || o.level > 3 || P.data.settings.auto; hint.textContent = tx('tipAuto');
    },
    fork(S) { const W = D.WEAPONS[S.main.id]; this.head(tx('evolve'), tx('evolveLead', { n: W.name })); $('.up .cards').innerHTML = ['A', 'B'].map((k, i) => this.card(`data-fork="${k}"`, i, S.main.id, tx('evolveTag'), 'main', W.branch[k][0], W.name, W.branch[k][1])).join(''); },
    prize(S) { this.head(tx('prize'), tx('prizeLead')); $('.up .cards').innerHTML = S.offer.keys.map((k, i) => { const T = D.ACTIVE[k], lv = S.active[k], base = { dash: D.DASH.len, vortex: D.VORTEX.r, cannon: D.CANNON.dmg, ult: D.ULT.cost }[k], M = (D.HEROES[S.who].moves || {})[k] || { name: T.name, text: T.text, icon: k }; return this.card(`data-prize="${k}"`, i, M.icon, tx('move'), 'sub', M.name, tx('from', { a: lv, b: lv + 1 }), `${M.text} ${base + (lv - 1) * T.each} → <u>${base + lv * T.each}</u>`); }).join(''); },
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
        heading('audioGroup') + one('music', tx('music'), vol(s.music)) + one('sfx', tx('sfx'), vol(s.sfx)) +
        heading('visualGroup') + one('lang', tx('lang'), tx('langName')) + one('vfx', tx('vfx'), tx('vfx_' + (s.vfx || 'auto'))) +
        toggle('numbers') + toggle('calm') + toggle('shake') +
        heading('inputGroup') + one('auto', tx('autoName'), yes(s.auto)) + toggle('onehand') + toggle('leftHand');
      const touch = document.getElementById('v3').classList.contains('touch'), [[, fire], , [, vortex], [, dash]] = moves(this.who); $(box + ' .keys').innerHTML = (touch ? [['k_move', 't_move'], [fire, 't_fire'], [vortex, 't_vortex'], [dash, 't_tap'], ['k_ult', 't_tap'], ['k_cancel', 't_cancel']] : [['k_move', 'p_move'], [fire, 'p_fire'], [vortex, 'Q'], ['k_ult', 'p_ult'], [dash, 'Shift'], ['k_pause', 'Esc']]).map(([a, b]) => `<div><dt>${tx(a)}</dt><dd>${tx(b)}</dd></div>`).join('');
    },
    options(P) { this.show('options'); this.sets('.options', P); },
    paused(S, P) {
      this.show('pause'); this.sets('.pause', P); const row = (id, name, lv, text) => `<li>${medal(id)}<div><b>${name}</b><small>${lv}</small><span>${text}</span></div></li>`;
      $('.build').innerHTML = S.weapons.map((w) => { const W = D.WEAPONS[w.id], best = w.fused ? W.fuse : w.branch ? W.branch[w.branch] : null; return row(w.id, best ? best[0] : W.name, tx('build', { k: tx(w.main ? 'main' : 'sub'), n: w.lv }), best ? best[1] : W.lines[w.lv - 1]+(!w.main&&w.lv>=3?' · '+D.PASSIVES[PN.recipe3(w.id)].name:'')); }).join('') + Object.keys(S.passives).map((k) => row(k, D.PASSIVES[k].name, `Lv ${S.passives[k]}/${D.PASSIVE_MAX}`, `${D.PASSIVES[k].text} <u>${sum(D.PASSIVES[k], S.passives[k])}</u>`)).join('');
      $('.pause .facts').textContent = tx('facts', { k: num(S.kills), c: num(S.coins), m: moves(S.who).map(([k, n]) => `${n} Lv ${S.active[k]}`).join(tx('comma')) });
      const m = S.main, W = D.WEAPONS[m.id], T = D.PASSIVES[W.recipe], b = $('.pause .recipe'); b.disabled = !S.canFuse; b.dataset.act = 'openfuse'; b.innerHTML = m.awake ? tx('awakeIs', { n: W.wake[0] }) : m.fused ? tx('awakeIn', { l: S.wakeAt, n: W.wake[0] }) : S.canFuse ? `<b>${tx('canFuse', { n: W.fuse[0] })}</b>` : tx('needs', { n: W.fuse[0], t: [m.branch ? '' : tx('needEvolve', { n: W.name, l: S.evolveAt }), S.passives[W.recipe] ? '' : T.name].filter(Boolean).join(tx('comma')) }); this.lock();
    },
    /* Going home, or starting over, in the middle of a night: what it pays is said before it happens */
    leaving(S, why) { this.show('leave'); $('.leave h2 span').textContent = tx(why === 'retry' ? 'leaveRetry' : 'leaveAsk'); $('.leave .lead').textContent = tx('leaveText', { t: clock(S.t), k: num(S.kills), c: num(S.purse) }); this.lock(); },

    /* ---- talents ---- a tree with lanterns on it. Tapping one says what it does; the button under it lights it. */
    tree: { on: 'root', limb: null },
    /* The little number that says something can be bought */
    ripe(box, n) { const e = $(box + ' .ripe'); e.hidden = !n; e.textContent = n; },
    lean(limb, P, who) { this.tree.limb = limb; const on = D.TALENTS[this.tree.on]; if (on && on.limb !== limb) this.tree.on = PN.tree3.of(limb).find((k) => !P.barred(k)) || PN.tree3.of(limb)[0]; this.talents(P, who); },
    /* lit: the one just bought, which gets to shine */
    talents(P, who, lit) {
      const T = D.TALENTS, X = PN.tree3, have = P.data.talents, W = this.tree, limbs = X.limbs(who), first = $('.talents').hidden; if (first && T[W.on].limb && !limbs.includes(T[W.on].limb)) W.on = 'root'; if (!limbs.includes(W.limb)) W.limb = T[W.on].limb || limbs[0]; if (T[W.on].limb) W.limb = T[W.on].limb;
      if (first) this.show('talents'); $('.court .coins').innerHTML = `<img src="${icon('cash')}" alt="${tx('coins')}">${num(P.data.coins)}`; const row = (r) => 100 - (r + 0.5) * 25, full = (k) => X.level(have, k) >= X.max(k);
      const node = (k) => { const t = T[k], lv = X.level(have, k), why = P.barred(k), big = !!t.not; return `<button class="node ${why || 'ripe'}${lv ? ' lit' : ''}${big ? ' big' : ''}${W.on === k ? ' on' : ''}${lit === k ? ' new' : ''}" data-node="${k}" style="left:${(t.x === undefined ? 0.5 : t.x) * 100}%;top:${t.row < 0 ? 50 : row(t.row)}%" aria-pressed="${W.on === k}" aria-label="${tx('nodeLabel', { n: t.name, a: lv, b: X.max(k) })}"><span class="disc"><img src="${icon(k)}" alt=""></span><b>${t.name}</b>${big ? '' : `<small>${lv}/${X.max(k)}</small>`}</button>`; };
      const twig = (x0, y0, x1, y1, on) => `<path class="${on ? 'on' : ''}" d="M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}"/>`, svg = (cls, s) => `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
      // The branches: bark first, and over it a glow where both ends are lit
      const wood = limbs.map((l) => { const ids = X.of(l), low = ids.find((k) => T[k].row === 0); return `<div class="limb${W.limb === l ? ' on' : ''}" style="--k:${D.LIMBS[l].color}">${svg('twigs', twig(50, 100, T[low].x * 100, row(0), full('root') && have[low]) + ids.flatMap((k) => (T[k].from || []).map((f) => twig(T[f].x * 100, row(T[f].row), T[k].x * 100, row(T[k].row), full(f) && have[k]))).join(''))}<h3>${D.LIMBS[l].name}</h3>${ids.map(node).join('')}</div>`; }).join('');
      const n = limbs.length; $('.tree').style.setProperty('--n', n); $('.tree').innerHTML = `<div class="crown">${wood}</div><div class="stem">${svg('twigs wide', limbs.map((l, j) => twig(50, 60, (j + 0.5) / n * 100, 0, full('root') && X.of(l).some((k) => have[k]))).join('') + '<path class="trunk" d="M50 50V100"/>')}${svg('twigs one', twig(50, 60, 50, 0, full('root') && X.of(W.limb).some((k) => have[k])) + '<path class="trunk" d="M50 50V100"/>')}${node('root')}</div>`;
      $('.limbs').innerHTML = limbs.map((l) => { const c = X.of(l).filter((k) => !P.barred(k)).length; return `<button role="tab" class="${W.limb === l ? 'on' : ''}" style="--k:${D.LIMBS[l].color}" aria-selected="${W.limb === l}" data-limb="${l}">${D.LIMBS[l].name}${c ? `<i class="ripe">${c}</i>` : ''}</button>`; }).join('');
      const t = T[W.on], lv = X.level(have, W.on), why = P.barred(W.on), price = t.cost[lv], back = X.spent(have), at = (v) => (v ? sum(t, v) : tx('none')), from = X.parents(W.on).map((k) => T[k].name).join(tx('or'));
      const his = (D.HEROES[who].tree || {})[W.on], what = (t.say && his) || t.say || `${his || t.text} ${lv ? at(lv) : ''}${why === 'max' ? '' : `${lv ? ' → ' : ''}<u>${at(lv + 1)}</u>`}`, note = why === 'shut' ? tx('needFull', { n: from }) : why === 'other' ? tx('pairOnly', { n: T[t.not].name }) : why === 'poor' ? tx('short', { n: num(price - P.data.coins) }) : '';
      const act = why === 'max' ? `<button class="go" disabled><span>${tx('isMax')}</span></button>` : why === 'other' ? `<button class="go" data-trade="${W.on}"><span>${tx('swapIt')}</span></button>` : `<button class="go" data-buy="${W.on}"${why ? ' disabled' : ''}><span>${tx('light', { n: num(price) })}</span></button>`;
      $('.about').style.setProperty('--k', t.limb ? D.LIMBS[t.limb].color : '#ffc23d'); $('.about').innerHTML = `<div class="who">${medal(W.on)}<div><strong>${t.name}</strong><small>${t.limb ? D.LIMBS[t.limb].name + (t.not ? tx('big1') : '') : tx('limbRoot')}　${lv}/${X.max(W.on)}</small></div></div><p>${what}</p><p class="bar2">${note}</p>${act}<button class="flat" data-act="regrow"${back ? '' : ' disabled'}>${back ? tx('regrowBack', { n: num(back) }) : tx('regrow')}</button>`;
      if (P.data.refund) { $('.about .bar2').textContent = tx('refund', { n: num(P.data.refund) }); P.data.refund = 0; P.write(); }
    },

    /* ---- result ---- */
    /* foe: somebody's challenge that this night answered */
    result(S, P, foe) {
      this.ripe('.end', P.ripe(S.who)); const R = P.receipt, B = R.best, won = S.phase === 'won', out = S.phase === 'settled', left = S.phase === 'left', e = $('.end'), small = (s) => `<small>${s}</small>`; this.show('end'); e.classList.toggle('lost', S.phase === 'lost'); $('.end h2 span').textContent = tx(won ? 'won' : out ? 'settled' : left ? 'left' : 'lost');
      const more = this.extras(S); $('.end .word').innerHTML = (won ? tx('wonWord', { m: D.MAPS[S.map].name }) : S.mode === 'endless' ? tx('endlessWord', { n: S.wave }) : tx('lostWord', { m: D.MAPS[S.map].name, n: S.wave, t: clock(S.t) })) + (more ? small(more) : '');
      const [who, what] = S.phase === 'lost' ? this.why(S) : foe ? ['', ''] : won && S.t < D.KING.late ? [tx('neat'), tx('neatText')] : ['', '']; $('.end .why').innerHTML = (foe ? `<b class="duel">${S.score > foe.score ? tx('codeWon', { a: num(foe.score), b: num(S.score) }) : tx('codeLost', { d: num(foe.score - S.score + 1), a: num(foe.score), b: num(S.score) })}</b>` : '') + (who ? `<b>${who}</b>` : '') + what;
      /* A best beaten is marked; one that is not says by how much. up: more is better */
      const best = (now, was, up, f) => (!now ? '' : !was || (up ? now > was : now < was) ? (was ? `<mark>${tx('newBest')}</mark>` + small(tx('bestIs', { n: f(was) })) : `<mark>${tx('newBest')}</mark>`) : now === was ? small(tx('bestIs', { n: f(was) })) : small(tx('toBest', { n: f(was), d: f(Math.abs(was - now)) })));
      const pay = [R.clear ? tx('clearPay', { n: R.clear }) : '', R.king ? tx('kingPay', { n: R.king }) : '', R.fate ? tx('fateCame', { n: R.fate }) : ''].filter(Boolean);
      $('.end .facts2').innerHTML = [[tx('coins'), `+${num(R.sum)}${small((pay.length ? tx('including', { t: pay.join(tx('comma')) }) + '<br>' : '') + tx('wallet', { a: num(R.had), b: num(P.data.coins) }))}`], [tx('score'), num(S.score) + best(S.score, B.score, true, num)], [tx(won ? 'fastest' : 'survived'), clock(S.t) + (won ? best(Math.round(S.t * 10) / 10, B.fast, false, clock) : S.mode === 'endless' ? best(S.wave, B.endless, true, (n) => tx('wave', { n })) : '')], [tx('mostRing'), S.bestCatch ? tx('beasts', { n: num(S.bestCatch) }) + best(S.bestCatch, B.catch, true, num) : tx('noRing')], [tx('streakBest'), num(S.bestStreak) + best(S.bestStreak, B.streak, true, num)], [tx('killsN'), num(S.kills)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      $('.link-kills').textContent = tx('linkKills', { n:S.linkKills });
      const all = Object.values(S.dealt).reduce((a, b) => a + b, 0) || 1; $('.shares').innerHTML = Object.keys(S.dealt).sort((a, b) => S.dealt[b] - S.dealt[a]).slice(0, 3).map((k) => { const v = Math.round(S.dealt[k] / all * 100); return `<li><img src="${icon(k)}" alt=""><b>${D.WEAPONS[k] ? D.WEAPONS[k].name : (D.HEROES[S.who].by || {})[k] || tx('by_' + k)}</b><i style="--v:${v}%"></i><span>${v}%</span></li>`; }).join('');
      const ids = Object.keys(D.WEAPONS).filter((k) => !D.WEAPONS[k].sub && (D.WEAPONS[k].hero || 'girl') === S.who && P.open(k)), m = S.main, nx = m.fused ? ids[(ids.indexOf(m.id) + 1) % ids.length] : m.id, W = D.WEAPONS[nx]; $('.nextup').innerHTML = `<b>${tx('nextTry')}</b>${tx('nextTryText', { w: W.name, p: D.PASSIVES[W.recipe].name, f: W.fuse[0] })}`; this.goals(P, S); $('.end .other-arm').hidden = S.who !== 'girl'; $('.end [data-act=copy]').textContent = tx('codeCopy');
      const N = [R.opened.length ? tx('o_arms', { t: R.opened.map((k) => D.WEAPONS[k].name).join(tx('comma')) }) : '', R.maps.length ? tx('o_maps', { t: R.maps.map((k) => D.MAPS[k].name).join(tx('comma')) }) : '', R.masks.length ? tx('o_masks', { t: R.masks.map((k) => D.MASKS[k].name).join(tx('comma')) }) : '', R.endless ? tx('endless') : '', R.title ? tx('giftTitle', { n: PN.w3('titles')[R.title] }) : '', R.star ? tx('star', { n: D.WEAPONS[S.main.id].name, s: '★'.repeat(R.star) }) : ''].filter(Boolean); $('.news').textContent = N.length ? tx('opened', { t: N.join(tx('comma')) }) : ''; this.lock(900);   // nobody hammering a key at the end of a night starts another by accident
    }
  };
})();
