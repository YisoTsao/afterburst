/* The V3 page: choosing, readouts, cards, pause, talents and result. It shows what the rules say and reports taps;
   it never changes a number of the rules itself. Every word is live text. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, $ = (s) => document.querySelector('#v3 ' + s), num = (n) => Math.round(n).toLocaleString('en-US'), clock = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const icon = (id) => PN.icon3(id), medal = (id, cls) => `<span class="medal${cls ? ' ' + cls : ''}"><img src="${icon(id)}" alt=""></span>`;
  /* What a passive or a talent adds up to at a level, as a player would say it */
  const sum = (T, n) => { const v = T.each * n; return (n && T.minus ? '−' : '+') + (T.unit === '%' ? Math.round(v * 100) + '%' : +v.toFixed(1) + T.unit); };
  const MOVES = [['cannon', '放炮', '空白'], ['ult', '大招', 'E'], ['vortex', '漩渦', 'Q'], ['dash', '衝刺', 'Shift']];
  /* What the four keys are called for whoever is playing: [key, name, keyboard, picture] */
  const moves = (who) => MOVES.map(([k, n, key]) => { const m = (D.HEROES[who].moves || {})[k]; return [k, m ? m.name : n, key, m ? m.icon : k]; });
  const BY = { cannon: '放炮', ult: '大招', lamp: '燈陣', bloom: '滿地紅', again: '歲歲平安', trail: '踏火而行' }, WHO = (k) => (k === 'quake' ? '年獸王' : D.NAMES[k] || '年獸');
  /* How each one gets her, for the page that says why a run ended */
  const LESSON = { nian: '被一般年獸圍住時，先衝刺離開，再繞一圈把牠們帶進燈陣', quick: '綠色快獸跑得快，等牠貼近再用漩渦吸住', elite: '精英年獸血厚，用放炮推開或圈進燈陣', lion: '石獅會沿紅色長條直衝，往旁邊走就能躲開', drum: '鼓獸的紅環有綠色缺口，從缺口走進中心最安全', wind: '風獸連丟三個紅圈，一直走不要停', king: '年獸王衝撞前先拉好第二盞燈，牠撞到燈繩會暈二秒' };

  const U = PN.ui3 = {
    build(root) {
      root.innerHTML = `
<canvas id="v3c"></canvas>
<div class="hud">
  <div class="bar"><div class="l"><b class="lv"></b><div class="life"><i></i><span></span></div></div>
    <div class="m"><div class="when"><b class="clock"></b><small class="next"></small></div><div class="lampset" hidden><i></i><i></i><i></i><b></b></div><div class="kingbar" hidden><b>年獸王</b><div><i></i></div></div></div>
    <div class="r"><span class="wave"></span><b class="score"></b><button class="hold" aria-label="暫停"><svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg></button></div></div>
  <div class="xpbar"><i></i></div>
</div>
<div class="note" role="status"></div><div class="tip" role="status"></div><ul class="badges" role="status"></ul><div class="count" hidden></div>
<div class="pad" aria-hidden="true"><i></i></div>
<div class="moves">${MOVES.map(([k, n, key]) => `<button class="move ${k}" data-move="${k}" aria-label="${n}"><img src="${icon(k)}" alt=""><i></i><em></em><b>${n}</b><kbd>${key}</kbd></button>`).join('')}</div>

<section class="scr choose" hidden><div class="top"><h1>劈哩啪年<small>牽燈引獸，圍陣放炮</small></h1><nav><button class="chip purse" data-act="talents"><img src="${icon('cash')}" alt="銅錢"><b></b>天賦<i class="ripe"></i></button><button class="chip" data-act="options">設定</button><button class="chip" data-act="classic">經典局</button></nav></div>
  <div class="deck"><div class="rows"><div class="row heroes" role="group" aria-label="角色"></div><div class="row maps" role="group" aria-label="街道"></div><div class="row masks" role="group" aria-label="面具"></div></div><h2>選擇本命法寶</h2><div class="arms"></div><p class="say"></p><div class="out"><div class="modes"></div><button class="go" data-act="go"><span>出發</span></button></div></div></section>
<section class="scr up" hidden><div class="col"><h2><span></span></h2><p class="lead"></p><div class="cards"></div><div class="foot"><button class="flat again" data-act="again">重抽<b></b></button><label class="auto"><button class="flat" data-set="auto"></button></label></div></div></section>
<section class="scr fuse" hidden><div class="col"><h2><span>法寶融合</span></h2><div class="pairup"></div><div class="made"></div><button class="go" data-act="fuse"><span>確認融合</span></button><button class="flat" data-act="later">稍後再說</button></div></section>
<section class="scr trade" hidden><div class="col"><h2><span>替換被動</span></h2><p class="lead"></p><div class="give"></div><button class="flat" data-act="untrade">取消</button></div></section>
<section class="scr pause" hidden><div class="col sheet"><h2><span>暫停</span></h2><div class="body"><div class="gear"><ul class="build"></ul><button class="recipe"></button><p class="facts"></p></div><div class="side"><dl class="keys"></dl><div class="sets"></div></div></div><button class="go" data-act="resume"><span>繼續</span></button><div class="foot"><button class="flat" data-act="settle" hidden>結算離場</button><button class="flat" data-act="retry">重來</button><button class="flat" data-act="menu">主選單</button></div></div></section>
<section class="scr options" hidden><div class="col sheet"><h2><span>設定</span></h2><div class="body"><dl class="keys"></dl><div class="sets"></div></div><button class="go" data-act="close"><span>完成</span></button></div></section>
<section class="scr end" hidden><div class="col sheet"><h2><span></span></h2><p class="word"></p><div class="body"><div><p class="why"></p><dl class="facts2"></dl></div><div><h3>傷害來源</h3><ul class="shares"></ul><p class="nextup"></p></div></div><p class="news"></p><button class="go" data-act="retry"><span>再玩一次</span></button><div class="foot"><button class="flat" data-act="menu">更換法寶</button><button class="flat" data-act="talents">天賦<i class="ripe"></i></button></div></div></section>
<section class="scr talents" hidden><div class="col sheet"><div class="court"><button class="flat" data-act="back">返回</button><h2><span>天賦</span></h2><b class="coins"></b></div><div class="limbs" role="tablist"></div><div class="grove"><div class="tree"></div><div class="about" role="status"></div></div></div></section>`;
    },
    PAGES: ['choose', 'up', 'fuse', 'trade', 'pause', 'options', 'end', 'talents'],
    show(name) { for (const n of this.PAGES) $('.' + n + '.scr').hidden = n !== name; document.getElementById('v3').dataset.on = name || 'play'; },
    readyAt: 0, lock() { this.readyAt = performance.now() + 260; },   // a thumb still steering must not pick a card

    /* The four buttons, named and drawn for whoever is playing */
    who: 'girl', dress(who) { this.who = who; for (const [k, n, , pic] of moves(who)) { const b = $('.move.' + k); b.setAttribute('aria-label', n); b.querySelector('img').src = icon(pic); b.querySelector('b').textContent = n; } },

    /* ---- choosing ---- */
    choose(P, q) {
      this.show('choose'); $('.purse b').textContent = num(P.data.coins); this.ripe('.purse', P.ripe(q.who)); const pill = (kind, id, T, open, on, need) => `<button class="pill${on ? ' on' : ''}${open ? '' : ' shut'}" data-${kind}="${id}" aria-pressed="${on}">${kind === 'mask' ? `<img src="${icon('mask_' + id)}" alt="">` : ''}<span><b>${T.name}</b><small>${open ? T.tag || T.text : need}</small></span></button>`;
      const H = D.HEROES[q.who]; $('.heroes').innerHTML = Object.keys(D.HEROES).map((k) => `<button class="pill${k === q.who ? ' on' : ''}" data-who="${k}" aria-pressed="${k === q.who}"><img src="${icon(D.HEROES[k].pic)}" alt=""><span><b>${D.HEROES[k].name}</b><small>${D.HEROES[k].tag}</small></span></button>`).join('');
      $('.maps').innerHTML = Object.keys(D.MAPS).map((k) => pill('map', k, D.MAPS[k], P.mapOpen(k), k === q.map, D.MAPS[k].need && `通過${D.MAPS[D.MAPS[k].need].name}後開放`)).join('');
      $('.masks').innerHTML = Object.keys(D.MASKS).map((k) => pill('mask', k, D.MASKS[k], P.maskOpen(k), k === q.mask, D.MASKS[k].need && `通過${D.MAPS[D.MASKS[k].need].name}後開放`)).join('');
      const first = !P.data.counters.runs, keys = first ? D.FIRST_THREE : Object.keys(D.WEAPONS).filter((k) => !D.WEAPONS[k].sub && !D.WEAPONS[k].hero);
      $('.deck h2').textContent = H.show ? '點招式看示範' : '選擇本命法寶'; $('.arms').classList.toggle('five', !!H.show); $('.arms').classList.toggle('three', first && !H.show); $('.arms').innerHTML = keys.map((k) => { const W = D.WEAPONS[k], open = P.open(k), on = k === q.pick; return `<button class="arm${on ? ' on' : ''}${open ? '' : ' shut'}" data-pick="${k}" aria-pressed="${on}"><img src="${icon(k)}" alt=""><b>${W.name}</b></button>`; }).join('');
      const W = D.WEAPONS[q.pick], n = W.need, open = P.open(q.pick); const more = `<span class="more"><br><b>${D.MAPS[q.map].name}</b>${D.MAPS[q.map].text}<br><b>${D.MASKS[q.mask].name}</b>${D.MASKS[q.mask].text}</span>`; $('.say').innerHTML = (open ? `<b>${W.name}</b>${W.lines[0]}。融合配方：${D.PASSIVES[W.recipe].name}` : `<b>${W.name}</b>${n[2]}後解鎖${n[1] > 1 ? `（${num(Math.min(n[1], P.data.counters[n[0]]))}／${num(n[1])}）` : ''}`) + more;
      /* He has one weapon, so his tiles are his moves: tap one and he does it on the stage */
      if (H.show) { $('.arms').innerHTML = Object.keys(H.show).map((k) => `<button class="arm${k === q.show ? ' on' : ''}" data-show="${k}" aria-pressed="${k === q.show}"><img src="${icon(k)}" alt=""><b>${H.show[k][0]}</b></button>`).join(''); $('.say').innerHTML = `<b>${H.show[q.show][0]}</b>${H.show[q.show][1]}` + more; }
      const go = $('.choose .go'); go.disabled = !open && !H.show; go.firstElementChild.textContent = open || H.show ? '出發' : '尚未解鎖';
      $('.modes').innerHTML = [['std', '標準', `${D.MINUTES} 分鐘，打倒年獸王`], ['endless', '無盡', P.endlessOpen ? '沒有盡頭，隨時結算' : '通過任一條街後開放']].map(([k, a, b]) => `<button class="pill${q.mode === k ? ' on' : ''}${k === 'endless' && !P.endlessOpen ? ' shut' : ''}" data-mode="${k}" aria-pressed="${q.mode === k}"><span><b>${a}</b><small>${b}</small></span></button>`).join('');
    },

    /* What a closed street or mask is waiting for */
    shut(id) { const T = D.MAPS[id] || D.MASKS[id]; $('.say').innerHTML = `<b>${T.name}</b>${T.text}<br>通過${D.MAPS[T.need].name}後開放`; },

    /* ---- readouts ---- written only when they change */
    was: {}, put(k, el, v) { if (this.was[k] !== v) { this.was[k] = v; el.textContent = v; } }, set(k, v, f) { if (this.was[k] !== v) { this.was[k] = v; f(v); } },
    fresh() { this.was = {}; this.tipT = this.noteT = 0; for (const c of ['.tip', '.note']) $(c).classList.remove('on'); $('.badges').innerHTML = ''; this.count(0); this.els = null; },
    hud(S, dt) {
      const E = this.els || (this.els = { lv: $('.lv'), life: $('.life i'), hp: $('.life span'), clock: $('.clock'), next: $('.next'), wave: $('.wave'), score: $('.score'), xp: $('.xpbar i'), king: $('.kingbar'), kingI: $('.kingbar i'), lamps: $('.lampset'), dots: [...document.querySelectorAll('#v3 .lampset i')], lampT: $('.lampset b'), bar: $('.bar'), tip: $('.tip'), note: $('.note'), mv: Object.fromEntries(MOVES.map(([k]) => { const b = $('.move.' + k); return [k, { b, em: b.querySelector('em') }]; })) }), p = S.p, endless = S.mode === 'endless';
      this.put('lv', E.lv, 'Lv ' + S.level); this.put('hp', E.hp, `${Math.ceil(p.hp)}/${p.max}`); this.put('score', E.score, num(S.score)); this.put('wave', E.wave, endless ? `第 ${S.wave} 波` : `第 ${Math.min(7, S.wave)}/7 波`);
      this.put('clock', E.clock, endless || S.wave >= 7 ? clock(S.t - 0.999) : clock(6 * D.WAVE_T - S.t)); this.put('next', E.next, this.ahead(S));
      const kw = S.king ? Math.max(1, Math.ceil(S.king.hp / S.king.max * 200) / 2) : 0; this.set('kw', kw, () => { E.king.hidden = !kw; E.kingI.style.width = kw + '%'; E.king.classList.toggle('half', kw <= 50); E.bar.classList.toggle('kingly', !!kw); });
      const g = S.lampSet, on = !!g && g.status === 'open', left = S.lampLeft; this.set('ls', on ? g.pts.map((q) => +q.lit).join('') : '', (v) => { E.lamps.hidden = !v; if (v) E.dots.forEach((d, i) => d.classList.toggle('lit', v.split('').sort().reverse()[i] === '1')); }); this.put('lt', E.lampT, on && left >= 0 ? Math.ceil(left) + ' 秒' : ''); this.set('lh', on && left >= 0 && left <= D.LAMP.last, (v) => E.lamps.classList.toggle('hot', v));
      this.set('w', Math.round(p.hp / p.max * 100), (w) => { E.life.style.width = w + '%'; E.life.classList.toggle('low', w < 35); }); this.set('x', Math.min(100, Math.round(S.xp / D.need(S.level) * 200) / 2), (x) => { E.xp.style.width = x + '%'; });
      for (const k in E.mv) { const m = E.mv[k], ult = k === 'ult', full = ult ? S.ultCost : k === 'dash' ? S.dashWait : k === 'cannon' ? S.cannonWait : S.vortexWait, gone = ult ? full - S.energy : S.cd[k], v = Math.round(Math.max(0, 1 - gone / full) * 60) / 60; this.set(k, v, () => { m.b.style.setProperty('--v', v); m.b.classList.toggle('ready', gone <= 0.001); }); this.put(k + 'n', m.em, gone <= 0.001 ? '' : ult ? Math.floor(S.energy / full * 100) + '%' : gone > 0.95 ? String(Math.ceil(gone)) : gone.toFixed(1)); }
      this.fade(dt);
    },
    fade(dt) { if (this.tipT > 0 && (this.tipT -= dt) <= 0) $('.tip').classList.remove('on'); if (this.noteT > 0 && (this.noteT -= dt) <= 0) $('.note').classList.remove('on'); },
    /* What is coming, and when */
    ahead(S) {
      if (S.king) return ''; if (S.giant) return `${WHO(S.giant.kind)}來了`; const W = S.wave, T = D.WAVE_T, at = (w) => (w <= 7 ? D.WAVES[w - 1] : D.WAVES[(w - 8) % 6]), king = (w) => w === 7 || (w > 7 && (w - 7) % D.ENDLESS.king === 0);
      for (let i = 0; i < 9; i++) { const w = W + i, P = at(w), here = i === 0; if (king(w) && !here) return S.mode === 'endless' ? `年獸王 ${clock(i * T - S.waveT)}` : '後年獸王登場'; if (P.giant && !(here && S.gave)) return `${WHO(P.giant)} ${clock(i * T + T / 2 - S.waveT)}`; } return '';
    },
    tip(s, sec) { const e = $('.tip'); e.textContent = s; e.classList.add('on'); this.tipT = sec || 4; },
    note(s) { const e = $('.note'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.noteT = 1.5; },
    /* What she just took, for one second. The same thing twice in a row becomes one line. */
    badge(id, text) { const L = $('.badges'), old = L.querySelector(`[data-id="${id}"]`), li = old || document.createElement('li'); li.dataset.id = id; li.innerHTML = `<img src="${icon(id)}" alt="">${text}`; L.append(li); clearTimeout(li.gone); li.gone = setTimeout(() => li.remove(), 1000); while (L.children.length > 3) L.firstChild.remove(); },
    count(n) { const e = $('.count'); e.hidden = !n; e.textContent = n || ''; },

    /* ---- cards ---- */
    card(attr, i, id, tag, cls, name, lv, text, extra) { return `<div class="card ${cls}" style="--i:${i}"><button class="take" ${attr}><kbd>${i + 1}</kbd><em>${tag}</em>${medal(id)}<strong>${name}</strong><small>${lv}</small><span>${text}</span></button>${extra || ''}</div>`; },
    head(title, lead, foot) { this.show('up'); $('.up h2 span').textContent = title; $('.up .lead').textContent = lead || ''; $('.up .foot').hidden = !foot; this.lock(); },
    cards(S, P) {
      const o = S.offer, main = D.WEAPONS[S.main.id]; this.head(`升到 ${o.level} 級`, '', true);
      $('.up .cards').innerHTML = o.cards.map((c, i) => {
        const step = c.was ? `Lv ${c.was} → ${c.lv}` : c.lv > 1 ? `新的 Lv ${c.lv}` : '新的'; let tag, cls = c.kind, name, lv = step, text; const need = c.id === main.recipe && !S.main.fused;
        if (c.kind === 'main' || c.kind === 'sub') { const W = D.WEAPONS[c.id]; name = W.name; text = W.lines.slice(c.was, c.lv).join('；'); tag = c.kind === 'main' ? '本命' : '副武器'; } else if (c.kind === 'passive' || c.kind === 'swap') { const T = D.PASSIVES[c.id]; name = T.name; tag = need ? '融合材料' : '被動'; if (need) cls += ' need'; if (c.kind === 'swap') lv = '用一個被動來換'; text = `${T.text} ${c.was ? sum(T, c.was) + ' → ' : ''}<u>${sum(T, c.lv)}</u>`; } else { const F = D.FILL[c.id]; name = F.name; text = F.text; tag = '補給'; lv = ''; }
        return this.card(`data-card="${i}"`, i, c.id, tag, cls, name, lv, text, S.canBan(c) ? `<button class="ban" data-ban="${i}" aria-label="封印${name}，還能封印 ${S.bans} 次">封印 ${S.bans}</button>` : '');
      }).join(''); const a = $('.again'); a.disabled = S.again <= 0; a.querySelector('b').textContent = S.again; $('.up [data-set=auto]').textContent = '自動升級：' + (P.data.settings.auto ? '開' : '關');
    },
    fork(S) { const W = D.WEAPONS[S.main.id]; this.head('法寶進化', `${W.name}滿級了，選一條路，這一局不能再改`); $('.up .cards').innerHTML = ['A', 'B'].map((k, i) => this.card(`data-fork="${k}"`, i, S.main.id, '進化', 'main', W.branch[k][0], W.name, W.branch[k][1])).join(''); },
    prize(S) { this.head('巨獸戰利品', '選一個招式強化'); $('.up .cards').innerHTML = S.offer.keys.map((k, i) => { const T = D.ACTIVE[k], lv = S.active[k], base = { dash: D.DASH.len, vortex: D.VORTEX.r, cannon: D.CANNON.dmg, ult: D.ULT.cost }[k], M = (D.HEROES[S.who].moves || {})[k] || { name: T.name, text: T.text, icon: k }; return this.card(`data-prize="${k}"`, i, M.icon, '招式', 'sub', M.name, `Lv ${lv} → ${lv + 1}`, `${M.text} ${base + (lv - 1) * T.each} → <u>${base + lv * T.each}</u>`); }).join(''); },
    fusion(S) {
      this.show('fuse'); const W = D.WEAPONS[S.main.id], T = D.PASSIVES[W.recipe], half = (id, name, lv) => `<div>${medal(id)}<b>${name}</b><small>${lv}</small></div>`; $('.pairup').innerHTML = half(S.main.id, W.branch[S.main.branch][0], `${W.name} Lv 5`) + '<i>＋</i>' + half(W.recipe, T.name, `Lv ${S.passives[W.recipe]}`);
      $('.made').innerHTML = `<strong>${W.fuse[0]}</strong><span>${W.fuse[1]}</span><small>被動和「${W.branch[S.main.branch][0]}」都保留。${S.level >= S.wakeAt ? '融合後立刻覺醒' : `升到 ${S.wakeAt} 級再覺醒`}，大招變成「${W.wake[0]}」</small>`; this.lock();
    },
    trade(S) { this.show('trade'); const id = D.WEAPONS[S.main.id].recipe, T = D.PASSIVES[id]; $('.trade .lead').textContent = `換成 ${T.name} Lv ${D.STEP}（${T.text} ${sum(T, D.STEP)}）。選一個要放棄的被動`; $('.give').innerHTML = Object.keys(S.passives).map((k) => `<button data-give="${k}">${medal(k)}<span><b>${D.PASSIVES[k].name} Lv ${S.passives[k]}</b><small>會失去 ${D.PASSIVES[k].text} ${sum(D.PASSIVES[k], S.passives[k])}</small></span></button>`).join(''); this.lock(); },

    /* ---- pause and settings ---- */
    sets(box, P) {
      const s = P.data.settings, vol = (v) => (v <= 0 ? '關' : v < 0.5 ? '小' : '大'), one = (k, name, v) => `<button class="setopt" data-set="${k}"><span>${name}</span><b>${v}</b></button>`, yes = (v) => (v ? '開' : '關');
      $(box + ' .sets').innerHTML = one('music', '音樂', vol(s.music)) + one('sfx', '音效', vol(s.sfx)) + one('calm', '減少動態', yes(s.calm)) + one('numbers', '傷害數字', yes(s.numbers)) + one('auto', '自動升級', yes(s.auto)) + one('onehand', '單手模式', yes(s.onehand)) + one('vfx', '特效', { auto: '自動', high: '高', low: '低' }[s.vfx]);
      const touch = document.getElementById('v3').classList.contains('touch'), [[, fire], , [, vortex], [, dash]] = moves(this.who); $(box + ' .keys').innerHTML = (touch ? [['移動', '拖曳左邊'], [fire, '按一下自動瞄準，拖曳可瞄準'], [vortex, '按一下或拖曳'], [dash, '按一下'], ['大招', '按一下'], ['取消', '拖離按鈕很遠再放開']] : [['移動', 'WASD／方向鍵，或滑鼠'], [fire, '左鍵瞄準，空白鍵自動'], [vortex, 'Q'], ['大招', 'E 或右鍵'], [dash, 'Shift'], ['暫停', 'Esc']]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    },
    options(P) { this.show('options'); this.sets('.options', P); },
    paused(S, P) {
      this.show('pause'); this.sets('.pause', P); const row = (id, name, lv, text) => `<li>${medal(id)}<div><b>${name}</b><small>${lv}</small><span>${text}</span></div></li>`;
      $('.build').innerHTML = S.weapons.map((w) => { const W = D.WEAPONS[w.id], best = w.fused ? W.fuse : w.branch ? W.branch[w.branch] : null; return row(w.id, best ? best[0] : W.name, `${w.main ? '本命' : '副武器'} Lv ${w.lv}/5`, best ? best[1] : W.lines[w.lv - 1]); }).join('') + Object.keys(S.passives).map((k) => row(k, D.PASSIVES[k].name, `Lv ${S.passives[k]}/${D.PASSIVE_MAX}`, `${D.PASSIVES[k].text} <u>${sum(D.PASSIVES[k], S.passives[k])}</u>`)).join('');
      $('.pause .facts').textContent = `擊倒 ${num(S.kills)}　銅錢 ${num(S.coins)}　招式：` + moves(S.who).map(([k, n]) => `${n} Lv ${S.active[k]}`).join('、');
      const m = S.main, W = D.WEAPONS[m.id], T = D.PASSIVES[W.recipe], b = $('.pause .recipe'); b.disabled = !S.canFuse; b.dataset.act = 'openfuse'; b.innerHTML = m.awake ? `大招已覺醒「${W.wake[0]}」` : m.fused ? `升到 ${S.wakeAt} 級覺醒「${W.wake[0]}」` : S.canFuse ? `<b>可以融合「${W.fuse[0]}」，按這裡</b>` : `配方「${W.fuse[0]}」還缺：${[m.branch ? '' : `${W.name}進化（滿級且角色 ${S.evolveAt} 級）`, S.passives[W.recipe] ? '' : T.name].filter(Boolean).join('、')}`;
      const st = $('.pause [data-act=settle]'); st.hidden = !(S.mode === 'endless' && S.kings); this.lock();
    },

    /* ---- talents ---- a tree with lanterns on it. Tapping one says what it does; the button under it lights it. */
    tree: { on: 'root', limb: null },
    /* The little number that says something can be bought */
    ripe(box, n) { const e = $(box + ' .ripe'); e.hidden = !n; e.textContent = n; },
    lean(limb, P, who) { this.tree.limb = limb; const on = D.TALENTS[this.tree.on]; if (on && on.limb !== limb) this.tree.on = PN.tree3.of(limb).find((k) => !P.barred(k)) || PN.tree3.of(limb)[0]; this.talents(P, who); },
    /* lit: the one just bought, which gets to shine */
    talents(P, who, lit) {
      const T = D.TALENTS, X = PN.tree3, have = P.data.talents, W = this.tree, limbs = X.limbs(who), first = $('.talents').hidden; if (first && T[W.on].limb && !limbs.includes(T[W.on].limb)) W.on = 'root'; if (!limbs.includes(W.limb)) W.limb = T[W.on].limb || limbs[0]; if (T[W.on].limb) W.limb = T[W.on].limb;
      if (first) this.show('talents'); $('.court .coins').innerHTML = `<img src="${icon('cash')}" alt="銅錢">${num(P.data.coins)}`; const row = (r) => 100 - (r + 0.5) * 25, full = (k) => X.level(have, k) >= X.max(k);
      const node = (k) => { const t = T[k], lv = X.level(have, k), why = P.barred(k), big = !!t.not; return `<button class="node ${why || 'ripe'}${lv ? ' lit' : ''}${big ? ' big' : ''}${W.on === k ? ' on' : ''}${lit === k ? ' new' : ''}" data-node="${k}" style="left:${(t.x === undefined ? 0.5 : t.x) * 100}%;top:${t.row < 0 ? 50 : row(t.row)}%" aria-pressed="${W.on === k}" aria-label="${t.name}，${lv}／${X.max(k)}"><span class="disc"><img src="${icon(k)}" alt=""></span><b>${t.name}</b>${big ? '' : `<small>${lv}/${X.max(k)}</small>`}</button>`; };
      const twig = (x0, y0, x1, y1, on) => `<path class="${on ? 'on' : ''}" d="M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}"/>`, svg = (cls, s) => `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
      // The branches: bark first, and over it a glow where both ends are lit
      const wood = limbs.map((l) => { const ids = X.of(l), low = ids.find((k) => T[k].row === 0); return `<div class="limb${W.limb === l ? ' on' : ''}" style="--k:${D.LIMBS[l].color}">${svg('twigs', twig(50, 100, T[low].x * 100, row(0), full('root') && have[low]) + ids.flatMap((k) => (T[k].from || []).map((f) => twig(T[f].x * 100, row(T[f].row), T[k].x * 100, row(T[k].row), full(f) && have[k]))).join(''))}<h3>${D.LIMBS[l].name}</h3>${ids.map(node).join('')}</div>`; }).join('');
      const n = limbs.length; $('.tree').style.setProperty('--n', n); $('.tree').innerHTML = `<div class="crown">${wood}</div><div class="stem">${svg('twigs wide', limbs.map((l, j) => twig(50, 60, (j + 0.5) / n * 100, 0, full('root') && X.of(l).some((k) => have[k]))).join('') + '<path class="trunk" d="M50 50V100"/>')}${svg('twigs one', twig(50, 60, 50, 0, full('root') && X.of(W.limb).some((k) => have[k])) + '<path class="trunk" d="M50 50V100"/>')}${node('root')}</div>`;
      $('.limbs').innerHTML = limbs.map((l) => { const c = X.of(l).filter((k) => !P.barred(k)).length; return `<button role="tab" class="${W.limb === l ? 'on' : ''}" style="--k:${D.LIMBS[l].color}" aria-selected="${W.limb === l}" data-limb="${l}">${D.LIMBS[l].name}${c ? `<i class="ripe">${c}</i>` : ''}</button>`; }).join('');
      const t = T[W.on], lv = X.level(have, W.on), why = P.barred(W.on), price = t.cost[lv], back = X.spent(have), at = (v) => (v ? sum(t, v) : '無'), from = X.parents(W.on).map((k) => T[k].name).join('或');
      const his = (D.HEROES[who].tree || {})[W.on], what = (t.say && his) || t.say || `${his || t.text} ${lv ? at(lv) : ''}${why === 'max' ? '' : `${lv ? ' → ' : ''}<u>${at(lv + 1)}</u>`}`, note = why === 'shut' ? `先把「${from}」點滿` : why === 'other' ? `和「${T[t.not].name}」只能掛一個，可以免費換` : why === 'poor' ? `還差 ${num(price - P.data.coins)} 銅錢` : '';
      const act = why === 'max' ? '<button class="go" disabled><span>已點滿</span></button>' : why === 'other' ? `<button class="go" data-trade="${W.on}"><span>換成這個</span></button>` : `<button class="go" data-buy="${W.on}"${why ? ' disabled' : ''}><span>點亮 ${num(price)}</span></button>`;
      $('.about').style.setProperty('--k', t.limb ? D.LIMBS[t.limb].color : '#ffc23d'); $('.about').innerHTML = `<div class="who">${medal(W.on)}<div><strong>${t.name}</strong><small>${t.limb ? D.LIMBS[t.limb].name + (t.not ? '　絕學' : '') : '樹根'}　${lv}/${X.max(W.on)}</small></div></div><p>${what}</p><p class="bar2">${note}</p>${act}<button class="flat" data-act="regrow"${back ? '' : ' disabled'}>全部重點${back ? `，退回 ${num(back)}` : ''}</button>`;
      if (P.data.refund) { $('.about .bar2').textContent = `天賦換成新的樹了，之前花的 ${num(P.data.refund)} 銅錢已全數退回`; P.data.refund = 0; P.write(); }
    },

    /* ---- result ---- */
    result(S, P) {
      this.ripe('.end', P.ripe(S.who));
      const R = P.receipt, won = S.phase === 'won', out = S.phase === 'settled', left = S.phase === 'left', e = $('.end'); this.show('end'); e.classList.toggle('lost', S.phase === 'lost'); $('.end h2 span').textContent = won ? '新年快樂' : out ? '收工回家' : '再接再厲';
      $('.end .word').textContent = won ? `${D.MAPS[S.map].name}的年獸王倒下了` : S.mode === 'endless' ? `無盡模式撐到第 ${S.wave} 波` : `在${D.MAPS[S.map].name}撐到第 ${S.wave} 波，${clock(S.t)}`; const by = S.killer; $('.end .why').innerHTML = S.phase === 'lost' && by ? `<b>倒在${WHO(by)}手下</b>${(D.HEROES[S.who].lesson || {})[by] || LESSON[by] || ''}` : won && S.t < D.KING.late ? '<b>漂亮收尾</b>下次換一條街或換一件法寶試試' : ''; void left;
      $('.end .facts2').innerHTML = [['分數', num(S.score) + (R.record ? '<mark>新紀錄</mark>' : '')], ['燈陣最多一次圈住', S.bestCatch ? num(S.bestCatch) + ' 隻' : '還沒圈成功'], ['完成燈陣', num(S.rings) + ' 次'], ['擊倒／最長連殺', `${num(S.kills)}／${num(S.bestStreak)}`], ['等級', S.level], ['銅錢', '+' + num(R.sum) + (R.clear || R.king ? `<small>含${[R.clear ? '過關 ' + R.clear : '', R.king ? '首勝年獸王 ' + R.king : ''].filter(Boolean).join('、')}</small>` : '')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      const all = Object.values(S.dealt).reduce((a, b) => a + b, 0) || 1; $('.shares').innerHTML = Object.keys(S.dealt).sort((a, b) => S.dealt[b] - S.dealt[a]).slice(0, 3).map((k) => { const v = Math.round(S.dealt[k] / all * 100); return `<li><img src="${icon(k)}" alt=""><b>${D.WEAPONS[k] ? D.WEAPONS[k].name : (D.HEROES[S.who].by || {})[k] || BY[k] || k}</b><i style="--v:${v}%"></i><span>${v}%</span></li>`; }).join('');
      const ids = Object.keys(D.WEAPONS).filter((k) => !D.WEAPONS[k].sub && (D.WEAPONS[k].hero || 'girl') === S.who && P.open(k)), m = S.main, nx = m.fused ? ids[(ids.indexOf(m.id) + 1) % ids.length] : m.id, W = D.WEAPONS[nx]; $('.nextup').innerHTML = `<b>下次試試</b>${W.name}滿級進化，加上${D.PASSIVES[W.recipe].name}，融合成「${W.fuse[0]}」`;
      const N = [R.opened.length ? '法寶：' + R.opened.map((k) => D.WEAPONS[k].name).join('、') : '', R.maps.length ? '街道：' + R.maps.map((k) => D.MAPS[k].name).join('、') : '', R.masks.length ? '面具：' + R.masks.map((k) => D.MASKS[k].name).join('、') : '', R.endless ? '無盡模式' : ''].filter(Boolean); $('.news').textContent = N.length ? '新開放　' + N.join('　') : ''; this.lock();
    }
  };
})();
