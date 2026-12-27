/* The V2 page: choosing, readouts, cards, pause and result. It only shows what the rules say and
   reports taps; it never changes a number itself. All text is live text over empty painted frames. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D2, art = (n) => `art/v2/${n}.webp`, $ = (s) => document.querySelector('#v2 ' + s), num = (n) => Math.round(n).toLocaleString('en-US');
  const { circ, ell, poly, line, curve, rr } = PN.draw, { CREAM, INK, RED, DEEP, GOLD, AMBER } = PN.INK, han = (c, s, x, y, z, f) => { c.fillStyle = f; c.font = `900 ${z}px "GoRound TC",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  /* The passives the paintings don't show, cut from the same paper */
  const DRAW = {
    wealth(c) { const one = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-22, -12); c.quadraticCurveTo(0, -2, 22, -12); c.quadraticCurveTo(20, 8, 10, 8); c.lineTo(-10, 8); c.quadraticCurveTo(-20, 8, -22, -12); c.fill(); ell(c, 0, -8, 10, 8, '#ffe27a'); curve(c, [-14, 2, 0, 6, 14, 2], 2, AMBER); c.restore(); }; one(-11, 14, 0.8); one(13, 14, 0.8); one(0, -6, 1); },
    knot(c) { c.strokeStyle = RED; c.lineWidth = 5; c.lineJoin = 'round'; for (const r of [0, 1]) { c.save(); c.translate(0, -6); c.rotate(Math.PI / 4 + r * Math.PI / 2); for (const o of [-8, 0, 8]) { c.beginPath(); c.roundRect(-14, o - 3, 28, 6, 3); c.stroke(); } c.restore(); } circ(c, 0, -6, 5, GOLD); for (const x of [-4, 0, 4]) line(c, [[x, 14], [x * 1.6, 28]], 3, x ? RED : GOLD); },
    glass(c) { rr(c, -17, -27, 34, 7, 3, GOLD); rr(c, -17, 20, 34, 7, 3, GOLD); poly(c, [[-13, -20], [13, -20], [2, 0], [13, 20], [-13, 20], [-2, 0]], '#d9f1f4'); poly(c, [[-8, -12], [8, -12], [0, 0]], AMBER); poly(c, [[-11, 19], [11, 19], [0, 8]], AMBER); line(c, [[0, 0], [0, 10]], 2, AMBER); },
    seal(c) { rr(c, -18, -2, 36, 26, 4, RED); rr(c, -14, 2, 28, 18, 2, DEEP); han(c, '破', 0, 11.5, 16, GOLD); rr(c, -11, -8, 22, 8, 2, GOLD); circ(c, 0, -16, 10, GOLD); circ(c, -4, -18, 2, INK); circ(c, 4, -18, 2, INK); curve(c, [-4, -13, 0, -10, 4, -13], 2, INK); },
    bell(c) { c.fillStyle = GOLD; c.beginPath(); c.moveTo(-10, -20); c.quadraticCurveTo(0, -27, 10, -20); c.quadraticCurveTo(16, 4, 21, 18); c.lineTo(-21, 18); c.quadraticCurveTo(-16, 4, -10, -20); c.fill(); circ(c, 0, -26, 4, AMBER); line(c, [[-19, 13], [19, 13]], 4, AMBER); line(c, [[-13, -8], [13, -8]], 3, AMBER); han(c, '金', 0, 3, 15, DEEP); circ(c, 0, 22, 4.5, RED); },
    cat(c) { poly(c, [[-18, -12], [-15, -27], [-4, -19]], '#fff6e8'); poly(c, [[18, -12], [15, -27], [4, -19]], '#fff6e8'); poly(c, [[-14, -15], [-13, -22], [-8, -18]], '#ff94a8'); ell(c, 0, 14, 17, 15, '#fff6e8'); circ(c, 0, -8, 18, '#fff6e8'); line(c, [[17, 8], [23, -8]], 9, '#fff6e8'); circ(c, 24, -11, 6, '#fff6e8'); for (const s of [-1, 1]) { curve(c, [s * 4, -9, s * 8, -14, s * 12, -9], 2.4, INK); line(c, [[s * 12, -3], [s * 20, -4]], 1.4, INK); } ell(c, 0, -5, 2.6, 1.8, '#ff6f7d'); curve(c, [-4, -2, 0, 2, 4, -2], 1.8, INK); rr(c, -13, 5, 26, 5, 2, RED); circ(c, 0, 10, 4, GOLD); han(c, '福', 0, 21, 10, RED); },
    pouch(c) { c.fillStyle = RED; c.beginPath(); c.moveTo(-9, -10); c.quadraticCurveTo(-28, 4, -20, 20); c.quadraticCurveTo(0, 30, 20, 20); c.quadraticCurveTo(28, 4, 9, -10); c.closePath(); c.fill(); poly(c, [[-9, -11], [9, -11], [14, -25], [5, -20], [0, -27], [-5, -20], [-14, -25]], DEEP); rr(c, -11, -13, 22, 5, 2, GOLD); circ(c, 0, 9, 9, GOLD); circ(c, 0, 9, 6.4, '#fff6e8'); c.fillStyle = INK; c.beginPath(); c.arc(0, 9, 6.4, -1.57, 1.57); c.fill(); circ(c, 0, 5.8, 3.2, INK); circ(c, 0, 12.2, 3.2, '#fff6e8'); circ(c, 0, 5.8, 1.1, '#fff6e8'); circ(c, 0, 12.2, 1.1, INK); },
    envelope(c) { c.save(); c.rotate(-0.12); rr(c, -17, -26, 34, 52, 3, RED); c.fillStyle = DEEP; c.beginPath(); c.moveTo(-17, -26); c.lineTo(17, -26); c.lineTo(17, -16); c.quadraticCurveTo(0, -4, -17, -16); c.fill(); circ(c, 0, -10, 6, GOLD); han(c, '福', 0, 9, 19, GOLD); c.restore(); },
    energy(c) { c.fillStyle = RED; c.beginPath(); c.moveTo(-22, -10); c.quadraticCurveTo(-29, 8, -19, 20); c.lineTo(19, 20); c.quadraticCurveTo(29, 8, 22, -10); c.fill(); ell(c, 0, -10, 23, 10, '#ffe6b8'); ell(c, 0, -10, 6, 2.8, RED); for (let i = -3; i <= 3; i++) circ(c, i * 6.6, 1 + (9 - i * i) * 0.3, 1.8, GOLD); line(c, [[-14, -26], [0, -12]], 3.4, CREAM); line(c, [[18, -26], [6, -13]], 3.4, CREAM); }
  }, made = {};
  const PIC = { wheel: 'wheel', peach: 'peach', luck: 'fortune', heal: 'peach', coin: 'w_coin' };
  const icon = (id) => (D.WEAPONS[id] && id !== 'coin' ? art(D.WEAPONS[id].pic || 'w_' + id) : PIC[id] ? art(PIC[id]) : made[id] || (made[id] = PN.cutout([-32, -34, 64, 68], 3, 2.2, DRAW[id]).toDataURL()));
  const medal = (id, dim) => `<span class="medal${dim ? ' dim' : ''}"><img src="${icon(id)}" alt=""></span>`;
  /* What a passive adds up to at a level, as the player would say it */
  const sum = (id, lv) => { const T = D.PASSIVES[id], v = T.each * lv; return (T.minus ? '−' : '+') + (T.unit === '%' ? Math.round(v * 100) + '%' : v + T.unit); };

  const U = PN.ui2 = {
    build(root) {
      root.innerHTML = `
<div class="field"><canvas id="v2c"></canvas>
  <div class="hud"><div class="roof"></div><div class="plate"><div class="l"><b class="lv"></b><div class="life"><i></i><span></span></div></div><div class="m"><div><span>剩餘</span><b class="left"></b></div><small class="wave"></small></div><div class="r"><b class="score"></b><button class="hold" aria-label="暫停"><svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg></button></div></div><ul class="arms"></ul></div>
  <div class="note" role="status"></div><div class="tip" role="status"></div><div class="xpbar"><i></i></div><div class="count" hidden></div>
</div>
<div class="pad" aria-hidden="true"><i></i></div>
<div class="moves">${[['dash', '衝刺', '空白'], ['cannon', '放炮', 'J'], ['vortex', '漩渦', 'K'], ['ult', '大招', 'L']].map(([k, n, key]) => `<button class="move ${k}" data-move="${k}"><img src="${art('b_' + k)}" alt=""><b>${n}</b><i></i><em></em><kbd>${key}</kbd></button>`).join('')}</div>
<section class="scr choose" hidden><div class="col"><div class="scene"><img class="bg" src="${art('stage')}" alt=""><h1>選擇本命法寶</h1><button class="old" data-act="old">玩原版</button><div class="purse"><img src="${art('cash')}" alt="銅錢"><b></b></div><canvas class="demo"></canvas></div><div class="grid"></div><p class="say"></p><button class="go" data-act="go"><span>出發</span></button></div></section>
<section class="scr up" hidden><div class="col"><h2 class="crown"><span>升級！</span></h2><div class="cards"></div><button class="again" data-act="again"><span>重抽</span><b></b></button></div></section>
<section class="scr pause" hidden><div class="col"><h2 class="crown"><span>暫停</span></h2><div class="sheet"><ul class="build"></ul><p class="facts"></p><div class="sets"></div></div><button class="go" data-act="resume"><span>繼續</span></button><div class="pair"><button class="flat" data-act="retry">重來</button><button class="flat" data-act="swap">更換法寶</button></div></div></section>
<section class="scr end" hidden><div class="col"><h2 class="crown"><span></span></h2><div class="sheet"><p class="word"></p><dl></dl></div><button class="go" data-act="retry"><span>再戰</span></button><div class="pair"><button class="flat" data-act="swap">更換法寶</button></div></div></section>`;
    },
    show(name) { for (const n of ['choose', 'up', 'pause', 'end']) $('.' + n + '.scr').hidden = n !== name; document.getElementById('v2').dataset.on = name || 'play'; },

    /* ---- choosing ---- */
    choose(P, id) {
      this.show('choose'); $('.purse b').textContent = num(P.data.coins);
      $('.grid').innerHTML = Object.keys(D.WEAPONS).map((k) => { const W = D.WEAPONS[k], open = P.open(k), on = k === id; return `<button class="item${on ? ' on' : ''}${open ? '' : ' shut'}" data-pick="${k}" aria-pressed="${on}"><img src="${art(W.pic || 'w_' + k)}" alt=""><b>${W.tag}</b>${open ? '' : `<img class="lock" src="${art('lock')}" alt="未解鎖">`}${on && open ? `<img class="tick" src="${art('tick')}" alt="已選">` : ''}</button>`; }).join('');
      const W = D.WEAPONS[id], open = P.open(id), n = W.need; let say = W.lines[0];
      if (!open) say += n && !P.met(id) ? `　<em>${n[2]}解鎖${n[1] > 1 ? `（${num(Math.min(n[1], P.data.counters[n[0]]))}/${n[1]}）` : ''}</em>` : '　<em>條件已達成，下一版開放</em>';
      $('.say').innerHTML = `<b>${W.name}</b>${say}`; const go = $('.choose .go'); go.disabled = !open; go.firstElementChild.textContent = open ? '出發' : '尚未解鎖';
    },

    /* ---- readouts ---- written only when they change */
    put(k, el, v) { if (this.was[k] !== v) { this.was[k] = v; el.textContent = v; } }, was: {},
    fresh() { this.was = {}; this.tipT = this.noteT = 0; $('.tip').classList.remove('on'); $('.note').classList.remove('on'); $('.arms').innerHTML = ''; this.els = null; },
    hud(S, dt) {
      const E = this.els || (this.els = { lv: $('.lv'), life: $('.life i'), hp: $('.life span'), left: $('.left'), wave: $('.wave'), score: $('.score'), xp: $('.xpbar i'), arms: $('.arms'), tip: $('.tip'), note: $('.note'), mv: Object.fromEntries(['dash', 'cannon', 'vortex', 'ult'].map((k) => { const b = $('.move.' + k); return [k, { b, em: b.querySelector('em') }]; })) }), p = S.p;
      this.put('lv', E.lv, 'Lv ' + S.level); this.put('hp', E.hp, `${Math.ceil(p.hp)}/${p.max}`); this.put('left', E.left, num(S.left)); this.put('wave', E.wave, `第 ${S.wave} 波`); this.put('score', E.score, num(S.score));
      const w = Math.round(p.hp / p.max * 100), x = Math.min(100, Math.round(S.xp / D.need(S.level) * 200) / 2); if (this.was.w !== w) { this.was.w = w; E.life.style.width = w + '%'; E.life.classList.toggle('low', w < 35); } if (this.was.x !== x) { this.was.x = x; E.xp.style.width = x + '%'; }
      const key = S.weapons.map((q) => q.id + q.lv).join(); if (this.was.arms !== key) { this.was.arms = key; E.arms.innerHTML = S.weapons.map((q) => `<li><img src="${icon(q.id === 'coin' ? 'w' : q.id)}" alt="${D.WEAPONS[q.id].name}"><b>${q.lv}</b></li>`).join(''); }
      for (const k in E.mv) { const m = E.mv[k], full = k === 'ult' ? D.ULT.cost : D[k.toUpperCase()].cd, left = k === 'ult' ? full - S.energy : S.cd[k], v = Math.round((1 - left / full) * 60) / 60; if (this.was[k] !== v) { this.was[k] = v; m.b.style.setProperty('--v', v); m.b.classList.toggle('ready', left <= 0); } this.put(k + 'n', m.em, left <= 0 ? '' : k === 'ult' ? Math.floor(S.energy) + '%' : left > 0.95 ? String(Math.ceil(left)) : left.toFixed(1)); }
      if (this.tipT > 0 && (this.tipT -= dt) <= 0) E.tip.classList.remove('on'); if (this.noteT > 0 && (this.noteT -= dt) <= 0) E.note.classList.remove('on');
    },
    tip(s, sec) { const e = $('.tip'); e.textContent = s; e.classList.add('on'); this.tipT = sec || 4; },
    note(s) { const e = $('.note'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.noteT = 1.6; },

    /* ---- cards ---- */
    cards(S) {
      const o = S.offer; this.show('up'); $('.up .cards').innerHTML = o.cards.map((c, i) => {
        let name, lv = '', text; if (c.kind === 'main' || c.kind === 'sub') { const W = D.WEAPONS[c.id]; name = W.name; text = W.lines[c.lv - 1]; lv = c.lv > 1 ? `Lv.${c.lv - 1}<i>→</i>Lv.${c.lv}` : '新副武器'; } else if (c.kind === 'passive') { const T = D.PASSIVES[c.id]; name = T.name; lv = c.lv > 1 ? `Lv.${c.lv - 1}<i>→</i>Lv.${c.lv}` : '新被動'; text = `${T.text} ${c.lv > 1 ? sum(c.id, c.lv - 1) + ' → ' : ''}<u>${sum(c.id, c.lv)}</u>`; } else { const F = D.FILL[c.id]; name = F.name; text = F.text; }
        return `<div class="card" style="--i:${i}"><button class="take" data-card="${i}">${medal(c.id)}<span class="txt"><strong>${name}</strong><small>${lv}</small><hr><span>${text}</span></span></button>${S.canBan(c) ? `<button class="ban" data-ban="${i}" aria-label="封印${name}，剩 ${S.bans} 次">封印<b>${S.bans}</b></button>` : ''}</div>`;
      }).join(''); const a = $('.again'); a.disabled = S.again <= 0; a.querySelector('b').textContent = S.again; this.readyAt = performance.now() + 260;   // a thumb still steering must not pick a card
    },

    /* ---- pause ---- */
    paused(S, P, run) {
      this.show('pause'); const s = P.data.settings, row = (id, name, lv, max, text) => `<li>${medal(id)}<div><b>${name}</b><small>${lv}/${max}</small><span>${text}</span></div></li>`;
      $('.build').innerHTML = S.weapons.map((w) => row(w.id, D.WEAPONS[w.id].name, (w.main ? '' : '副 ') + w.lv, 5, D.WEAPONS[w.id].lines[w.lv - 1])).join('') + Object.keys(S.passives).map((k) => row(k, D.PASSIVES[k].name, S.passives[k], D.PASSIVE_MAX, `${D.PASSIVES[k].text} <u>${sum(k, S.passives[k])}</u>`)).join('');
      $('.facts').textContent = `擊倒 ${num(S.kills)}　銅錢 ${num(S.coins)}　衝刺 3 秒　放炮 6 秒　漩渦 12 秒`;
      const pick = (act, name, val) => `<button class="setopt" data-set="${act}"><span>${name}</span><b>${val}</b></button>`, vol = (v) => (v <= 0 ? '關' : v < 0.5 ? '小' : '大');
      $('.sets').innerHTML = pick('music', '音樂', vol(s.music)) + pick('sfx', '音效', vol(s.sfx)) + pick('calm', '減少動態', s.calm ? '開' : '關') + pick('numbers', '傷害數字', s.numbers ? '開' : '關') + pick('vfx', '特效', { auto: '自動', high: '高', low: '低' }[s.vfx]); void run;
    },
    count(n) { const e = $('.count'); e.hidden = !n; e.textContent = n || ''; },

    /* ---- result ---- */
    result(S, P, best) {
      this.show('end'); const won = S.phase === 'won', e = $('.end'); e.classList.toggle('lost', !won); e.querySelector('.crown span').textContent = won ? '新年快樂' : '再接再厲'; e.querySelector('.word').textContent = won ? '三千隻年獸全部趕跑了' : `撐到第 ${S.wave} 波，還剩 ${num(S.left)} 隻`; const m = Math.floor(S.t / 60), sec = String(Math.floor(S.t % 60)).padStart(2, '0');
      e.querySelector('dl').innerHTML = [['分數', num(S.score) + (best ? '<mark>新紀錄</mark>' : '')], ['獲得銅錢', '+' + num(S.coins)], ['擊倒', num(S.kills)], ['最長連殺', num(S.bestStreak)], ['等級', S.level], ['時間', `${m}:${sec}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    }
  };

  /* ---- the little stage: she holds the weapon and shows its attack, two seconds at a time ---- */
  PN.Demo2 = class {
    constructor(cv, img) { this.c = cv; this.x = cv.getContext('2d'); this.t = 0; this.img = img; this.pics = {}; for (const n of ['girl', 'phoenix', ...Object.keys(D.WEAPONS).map((k) => D.WEAPONS[k].pic || 'w_' + k)]) { const i = new Image(); i.src = art(n); this.pics[n] = i; } }
    spr(n, x, y, w, rot, al) { const [X, Y, W, H] = PN.ART.at[n], c = this.x; c.save(); c.globalAlpha = al === undefined ? 1 : Math.max(0, al); c.translate(x, y); c.rotate(rot || 0); c.drawImage(this.img, X, Y, W, H, -w / 2, -w * H / W / 2, w, w * H / W); c.restore(); }
    pic(n, x, y, w, rot) { const i = this.pics[n]; if (!i.complete || !i.naturalWidth) return; const c = this.x, h = w * i.naturalHeight / i.naturalWidth; c.save(); c.translate(x, y); c.rotate(rot || 0); c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); }
    from(sheet, s, x, y, w, rot, al) { const c = this.x, W = (s.u1 - s.u0) * 1024, H = (s.v1 - s.v0) * 1024; c.save(); c.globalAlpha = al === undefined ? 1 : Math.max(0, al); c.translate(x, y); c.rotate(rot || 0); c.drawImage(sheet, s.u0 * 1024, s.v0 * 1024, W, H, -w / 2, -w * H / W / 2, w, w * H / W); c.restore(); }
    step(dt, id, view, k, dpr) {
      const cv = this.c, w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } this.t += dt; const x = this.x, t = this.t, u = (t % 2) / 2, W = D.WEAPONS[id]; x.setTransform(w / 420, 0, 0, w / 420, 0, 0); x.clearRect(0, 0, 420, 420 * h / w); const gx = 170, gy = 158, foes = [[352, 108], [372, 158], [350, 206]], S = view.S, sh = view.sheet;
      const shot = W.ready && id !== 'fire', hitAt = id === 'charm' ? 0.42 : 0.5; if (shot) foes.forEach(([a, b], i) => { const far = (1 - Math.min(1, u / hitAt)) * 46; if (u < hitAt) this.spr('nian' + (i & 1), a + far - 30, b, 40, Math.sin(t * 9 + i) * 0.08); else if (u < hitAt + 0.09) this.spr('nian' + (i & 1), a - 30, b + 6, 48, 0, 1 - (u - hitAt) / 0.09); });
      if (id === 'fire') { [[60, 90], [300, 236], [330, 80]].forEach(([a, b], i) => this.spr('nian' + (i & 1), a, b, 38, Math.sin(t * 9 + i) * 0.08, 1 - Math.max(0, Math.sin(t * Math.PI + i * 2)) * 0.9)); }
      this.pic('girl', gx, gy + Math.abs(Math.sin(t * 3)) * -3, 150, Math.sin(t * 1.5) * 0.02); this.pic('phoenix', gx + 118, 44 + Math.sin(t * 2) * 5, 118, Math.sin(t * 3) * 0.05); this.pic(W.pic || 'w_' + id, gx + 88, gy + 14 + Math.sin(t * 3) * 2, 62, 0.12 + Math.sin(t * 2.4) * 0.06);
      if (id === 'fire') for (let i = 0; i < 3; i++) { const a = t * Math.PI + i * 2.094; this.spr('fire' + i, gx + Math.cos(a) * 128, gy + Math.sin(a) * 96, 48); }
      if (id === 'charm' && u > 0.16 && u < hitAt) { const q = (u - 0.16) / (hitAt - 0.16); foes.forEach(([a, b]) => { const an = Math.atan2(b - gy, a - 30 - gx - 80), X = PN.lerp(gx + 90, a - 30, q), Y = PN.lerp(gy, b, q); this.from(sh, S.charm, X, Y, 44, an); }); }
      if (id === 'cracker') { const q = Math.min(1, Math.max(0, (u - 0.14) / (hitAt - 0.14))); if (q > 0 && q < 1) this.spr('string', PN.lerp(gx + 90, 330, q), PN.lerp(gy, 160, q) - Math.sin(q * Math.PI) * 80, 62, t * 9); if (u > hitAt && u < hitAt + 0.17) { const z = (u - hitAt) / 0.17; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; this.from(sh, S.ray, 330 + Math.cos(a) * (62 + z * 30), 160 + Math.sin(a) * (62 + z * 30), 36, a, 1 - z); } this.from(sh, S.puff, 330, 160, 90 + Math.min(1, z * 3) * 60, 0, z < 0.6 ? 1 : (1 - z) / 0.4); } }
    }
  };
})();
