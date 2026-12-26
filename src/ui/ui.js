/* Menus, calendar, upgrade slips, results and the in-game readouts */
(function () {
  'use strict';
  const PN = globalThis.PN, $ = (id) => document.getElementById(id), t = (k, p) => PN.t(k, p), num = (n) => Math.round(n).toLocaleString('en-US');
  const ICON = {
    hp: 'M12 21C5 15 3 12 3 8.500 3 5.500 5.200 4 7.500 4 9.500 4 11 5 12 7c1-2 2.500-3 4.500-3C18.800 4 21 5.500 21 8.500c0 3.500-2 6.500-9 12.500z', dmg: 'M12 2l2.4 6L20 5l-2.6 5.6L23 13l-6 1.6L18 21l-6-4-6 4 1-6.4L1 13l5.6-2.4L4 5l5.6 3z', quick: 'M12 4a9 9 0 100 18 9 9 0 000-18zM12 8v5l4 2M9 1h6', purse: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9 9h6v6H9z',
    dash: 'M3 8h7M2 12h6M3 16h7M12 5l7 7-7 7M16 5l5 7-5 7', vortex: 'M12 12c0-2 3-2 3 0 0 4-7 4-7-1 0-6 11-6 11 2 0 8-15 8-15-2C4 3 15 1 20 6', 
    bee: 'M3 12h9M8 9l4 3-4 3M4 5l10 3M11 5l3 3-4 2M4 19l10-3M11 19l3-3-4-2M18 12h3M18 6l3-1M18 18l3 1', thunder: 'M13 2L5 14h6l-2 8 9-13h-6z', bomb: 'M10 9a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM14 10l3-4M17 6c1-2 3-2 4-1M20 9l1 1M16 2l0 1', haste: 'M12 4a9 9 0 100 18 9 9 0 000-18zM12 8v5l4 2M9 1h6', wide: 'M12 9a3 3 0 100 6 3 3 0 000-6zM3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5',
    long: 'M4 18c5 0 4-12 9-12 4 0 3 8 7 8M4 15v6M9 9l5 2M11 4l5 3M16 11l5-1', feet: 'M4 17h11l5-3-6-3-3-5-4 2v5H4zM2 9h4M1 13h4', power: 'M12 2l2.4 6L20 5l-2.6 5.6L23 13l-6 1.6L18 21l-6-4-6 4 1-6.4L1 13l5.6-2.4L4 5l5.6 3z', dragon: 'M12 3a9 9 0 109 9M12 7a5 5 0 105 5M12 11v2M18 3l3 3M21 3l-3 3',
    rocket: 'M12 2c4 4 4 9 3 13H9C8 11 8 6 12 2zM9 12l-4 4 4 1M15 12l4 4-4 1M12 17v5', string: 'M6 5h4v14H6zM14 5h4v14h-4zM8 5V2M16 5V2M3 9v6M21 9v6', fountain: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19', ult: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8c3 3 3 7 0 8-3-1-3-5 0-8zM12 1v1M1 12h1M22 12h1M12 22v1',
    sparkler: 'M4 20L14 10M16 8V3M16 8h5M16 8l4-4M16 8l-4-4M16 8l4 4', gong: 'M12 5a8 8 0 100 16 8 8 0 000-16zM12 10a3 3 0 100 6 3 3 0 000-6zM5 2l3 4M19 2l-3 4', luck: 'M5 3v9a7 7 0 0014 0V3h-5v9a2 2 0 01-4 0V3zM5 7h5M14 7h5', charm: 'M12 21C5 15 3 12 3 8.500 3 5.500 5.200 4 7.500 4 9.500 4 11 5 12 7c1-2 2.500-3 4.500-3C18.800 4 21 5.500 21 8.500c0 3.500-2 6.500-9 12.500z'
  };
  const svg = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;
  let hintT = 0, bannerT = 0, shown = {};
  const calm = () => document.body.classList.contains('calm');
  const set = (id, v, fn) => { if (shown[id] === v) return false; shown[id] = v; (fn || ((x) => { $(id).textContent = x; }))(v); return true; };

  PN.ui = {
    show(name) { document.body.dataset.screen = name; document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== name; }); if (this['draw_' + name]) this['draw_' + name](); },
    /* Less flashing, by the setting here or the one in the system */
    calm() { document.body.classList.toggle('calm', PN.save.data.settings.reduceFlash || matchMedia('(prefers-reduced-motion: reduce)').matches); },
    statics() {
      this.calm();
      document.documentElement.lang = PN.lang === 'zh' ? 'zh-Hant' : 'en'; document.body.dataset.lang = PN.lang; document.title = PN.lang === 'zh' ? '劈哩啪年' : 'Pili Pa Nian';
      document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t(n.dataset.t); });
      $('sub').textContent = PN.lang === 'zh' ? 'PILI PA NIAN' : 'The firecracker horde game';
      $('startBtn').firstElementChild.textContent = t(PN.save.cleared('s1') ? 'go' : 'start'); $('game').setAttribute('aria-label', t('aria')); $('midIco').innerHTML = svg('string'); $('ultIco').innerHTML = svg('ult'); $('dashIco').innerHTML = svg('dash'); $('whirlIco').innerHTML = svg('vortex'); $('pauseBtn').setAttribute('aria-label', t('pause')); shown = {}; this.dot();
    },
    draw_calendar() {
      const d = PN.save.data;
      $('days').innerHTML = PN.STAGES.map((s) => {
        const open = PN.save.unlocked(s.id), r = d.stages[s.id], seals = r ? r.seals : [false, false, false], prev = s.id === 'sky' ? 's1' : (PN.STAGES[PN.STAGES.indexOf(s) - 1] || {}).id;
        const goals = s.endless ? `<li class="wide">${t('skyGoal')}</li>` : [t('seal0'), t('seal1', { n: s.goalUlt }), t('seal2', { n: s.goalLoop })].map((g, i) => `<li class="${seals[i] ? 'on' : ''}"><i>福</i>${g}</li>`).join('');
        const foot = !open ? t('locked1', { n: t(prev) }) : s.endless ? (d.endlessBest ? t('best', { n: num(d.endlessBest) }) : '') : r ? t('best', { n: num(r.best) }) : '';
        return `<button class="day look${s.look}${s.endless ? ' sky' : ''}" data-play="${s.id}" ${open ? '' : 'disabled'}><span class="month">${t(s.id === 's1' || s.id === 's2' ? 'month12' : 'month1')}</span><b>${s.day}</b><strong>${t(s.id)}</strong><em>${t(s.id + 'b')}${s.endless ? '' : ' · ' + t('horde', { n: num(s.total) })}</em><ul>${goals}</ul><small>${foot}</small></button>`;
      }).join('');
      const last = [...$('days').children].filter((n) => !n.disabled && !n.classList.contains('sky')).pop(); if (last) last.scrollIntoView({ inline: 'center', block: 'nearest' });
    },
    /* ---- between nights: training, beasts, clothes ---- */
    tab: 'girl', bought: null,
    dot() { const n = document.querySelector('.grow .dot'); if (n) n.hidden = !PN.canBuy(PN.save.data); }, draw_title() { this.dot(); },
    draw_shop() {
      const d = PN.save.data, box = $('wares'), top = box.scrollTop; $('money').textContent = num(d.money); document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === this.tab));
      const pips = (k, n) => `<span class="pips">${'<i class="on"></i>'.repeat(k)}${'<i></i>'.repeat(n - k)}</span>`, price = (kind, id, n, word) => `<button class="buy" data-buy="${kind}:${id}" ${d.money < n ? 'disabled' : ''}><b>${word}</b><small><i>福</i>${num(n)}</small></button>`, done = (w) => `<em class="done">${w}</em>`;
      const row = (id, pic, name, note, right, cls) => `<li class="${cls || ''}${this.bought === id ? ' new' : ''}">${pic}<div>${name}${note}</div>${right}</li>`, art = (kind, id) => `<canvas data-art="${kind}:${id}" width="132" height="132" aria-hidden="true"></canvas>`;
      if (this.tab === 'girl') box.innerHTML = Object.keys(PN.TRACKS).map((id) => { const k = d.tracks[id] || 0, T = PN.TRACKS[id], full = k >= PN.TRACK_MAX; return row(id, `<span class="ico">${svg(id)}</span>`, `<b>${t('t_' + id)}</b>`, `<p>${t('td_' + id)} <strong>${T.shown(k)}${full ? '' : ` → ${T.shown(k + 1)}`}</strong></p>${pips(k, PN.TRACK_MAX)}`, full ? done(t('full')) : price('track', id, PN.trackCost(k), t('train'))); }).join('');
      else if (this.tab === 'pet') box.innerHTML = Object.keys(PN.PETS).map((id) => { const k = d.pets[id] || 0, on = d.pet === id, f = PN.petForm(k); return row(id, art('pet', id), `<b>${t('p_' + id)}${k ? ` Lv ${k}` : ''}</b>`, `<p>${t('pd_' + id)}</p>${k ? `<p class="next">${t(f > 1 ? 'form2' : f ? 'form1' : 'form0')}</p>${pips(k, PN.PET_MAX)}` : `<p class="next">${t('petNeed', { n: t(PN.PETS[id].need) })}</p>`}`, k ? `<div class="two">${on ? done(t('along')) : `<button class="buy alt" data-buy="call:${id}"><b>${t('bring')}</b></button>`}${k >= PN.PET_MAX ? done(t('full')) : price('pet', id, PN.petCost(k), t('train'))}</div>` : '', (on ? 'on' : '') + (k ? '' : ' locked')); }).join('');
      else box.innerHTML = Object.keys(PN.OUTFITS).map((id) => { const own = d.outfits[id], on = d.outfit === id; return row(id, art('wear', id), `<b>${t('o_' + id)}</b>`, `<p>${t('od_' + id)}</p>`, on ? done(t('worn')) : own ? `<button class="buy alt" data-buy="wear:${id}"><b>${t('wear')}</b></button>` : price('wear', id, PN.OUTFITS[id].cost, t('get')), on ? 'on' : ''); }).join('');
      box.querySelectorAll('canvas').forEach((c) => { const [kind, id] = c.dataset.art.split(':'); this.paint(c, kind === 'pet' ? PN.PET_BOX : PN.KID_BOX, kind === 'pet' ? (x) => PN.paintPet(x, id, PN.petForm(d.pets[id] || 0), 0) : (x) => PN.paintKid(x, 0, id)); });
      box.scrollTop = top; this.bought = null; this.poses = null; this.preview(0);
    },
    paint(c, b, fn) { const k = Math.min(c.width / b[2], c.height / b[3]), p = PN.cutout(b, k, 2, fn), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(p, (c.width - p.width) / 2, c.height - p.height); },
    /* She stands with her beast on a little stage, both breathing */
    preview(dt) {
      const d = PN.save.data, c = $('look'), x = c.getContext('2d'), f = PN.petForm(d.pets[d.pet] || 0); this.pt = (this.pt || 0) + dt; const T = this.pt;
      if (!this.poses) this.poses = [-1, 0, 1].map((s) => [PN.cutout(PN.KID_BOX, 4, 2.2, (q) => PN.paintKid(q, s * 0.6, d.outfit)), PN.cutout(PN.PET_BOX, 3.3, 2, (q) => PN.paintPet(q, d.pet, f, s))]);
      x.clearRect(0, 0, c.width, c.height); const fire = PN.OUTFITS[d.outfit].fire.map((v) => Math.round(v * 255)).join(','), g = x.createRadialGradient(280, 260, 20, 280, 260, 270); g.addColorStop(0, `rgba(${fire},.55)`); g.addColorStop(1, `rgba(${fire},0)`); x.fillStyle = g; x.fillRect(0, 0, 560, 440);
      x.fillStyle = 'rgba(20,5,25,.4)'; x.beginPath(); x.ellipse(280, 396, 230, 30, 0, 0, 7); x.fill();
      x.strokeStyle = `rgba(${fire},.9)`; x.lineWidth = 5; x.setLineDash([26, 18]); x.lineDashOffset = -T * 60; x.beginPath(); x.ellipse(280, 392, 210, 26, 0, 0, 7); x.stroke(); x.setLineDash([]);
      const [, pet] = this.poses[[0, 1, 2, 1][(T * 4 | 0) % 4]], kid = this.poses[1][0], z = 0.86 + f * 0.1, lift = d.pet === 'phoenix' ? 50 + Math.sin(T * 3) * 9 : Math.abs(Math.sin(T * 4)) * 6, br = 1 + 0.012 * Math.sin(T * 3);
      x.drawImage(pet, 20, 404 - pet.height * z - lift, pet.width * z, pet.height * z); x.drawImage(kid, 262, 404 - kid.height * br, kid.width, kid.height * br);
    },
    draw_settings() { this.settings($('setList')); }, draw_pause() { this.settings($('pauseSet'), true); },
    settings(box, small) {
      const s = PN.save.data.settings, vol = (k) => `<label class="opt"><span>${t(k)}</span><input type="range" min="0" max="1" step="0.05" value="${s[k]}" data-vol="${k}" aria-label="${t(k)}"></label>`;
      box.innerHTML = vol('music') + vol('sfx') + `<div class="opt"><span>${t('flash')}</span><button class="chip" data-act="flash">${t(s.reduceFlash ? 'on' : 'off')}</button></div>` + (small ? '' : `<div class="opt"><span>${t('lang')}</span><button class="chip" data-act="lang">${t('langName')}</button></div><div class="opt"><span>${t('reset')}</span><button class="chip" data-act="reset">${t('reset')}</button></div>`);
    },
    draw_help() {
      const mob = (x, y) => `<circle class="m" cx="${x}" cy="${y}" r="6"/>`, crowd = [[14, 14], [30, 9], [48, 15], [66, 8], [86, 13], [106, 10], [11, 34], [109, 32], [16, 56], [34, 63], [58, 60], [80, 63], [104, 55]].map((q) => mob(q[0], q[1])).join('');
      const pic = [crowd + '<path class="z" d="M60 36L30 12M60 36L88 16M60 36L100 52M60 36L22 54"/><circle class="k" cx="60" cy="36" r="9"/>',
        '<path class="s f" d="M20 62c60 6 74-14 58-34S22 18 34 44c6 14 30 14 58 8"/>' + mob(48, 34) + mob(62, 32) + mob(56, 44) + '<circle class="k" cx="99" cy="50" r="9"/>',
        crowd + [[24, 22, 13], [92, 22, 15], [34, 50, 15], [88, 50, 13], [60, 14, 11]].map((q) => `<circle class="b" cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('') + '<circle class="k" cx="60" cy="36" r="9"/>', '<text x="60" y="50">Lv 6</text>'];
      $('helpList').innerHTML = [1, 2, 3, 4].map((i) => `<li><svg viewBox="0 0 120 72" aria-hidden="true">${pic[i - 1]}</svg><div><b>${t('h' + i + 't')}</b><p>${t('h' + i)}</p></div></li>`).join('');
    },
    result(S, r) {
      const won = S.state === 'won', sky = S.stage.endless, i = PN.STAGES.indexOf(S.stage), nxt = PN.STAGES[i + 1];
      $('rTitle').textContent = t(won ? 'won' : sky ? 'skyDone' : 'lost'); $('rSub').textContent = won ? t('wonSub') : sky ? t('skySub', { n: S.round }) : t('lostSub', { n: num(S.left) });
      $('rSeals').innerHTML = sky ? '' : S.seals().map((x, k) => `<li class="${won && x ? 'on' : ''}" style="--i:${k}"><i>福</i>${k ? t('seal' + k, { n: k === 1 ? S.stage.goalUlt : S.stage.goalLoop }) : t('seal0')}</li>`).join('');
      const u = t('unit') ? ' ' + t('unit') : ''; $('rStats').innerHTML = [['rScore', num(S.score) + (r.best ? `<mark>${t('newBest')}</mark>` : '')], ['rTotal', num(S.kills) + u], ['rUlt', S.bestUlt + u], ['rLoop', S.bestLoop + u], ['rLv', S.level]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('');
      const b = (cls, act, k) => `<button class="btn ${cls}" data-res="${act}">${t(k)}</button>`;
      const rich = PN.canBuy(PN.save.data); $('rMoney').lastChild.textContent = '+' + num(r.money); $('rNew').hidden = !(r.pets && r.pets.length); if (r.pets && r.pets.length) $('rNew').textContent = r.pets.map((id) => t('petHome', { n: t('p_' + id) })).join(' ');
      // After a night the first thing offered is to spend what it earned
      $('rBtns').innerHTML = (rich ? b('main', 'shop', 'shop') : '') + (won && nxt ? b(rich ? '' : 'main', 'next', 'next') + b('', 'again', 'retry') : b(rich ? '' : 'main', 'again', 'retry')) + b('', 'days', 'quit'); $('result').className = 'screen ' + (won ? 'won' : 'lost'); this.show('result');
    },

    /* ---- in-game ---- */
    reset() { shown = {}; hintT = bannerT = 0; $('hint').className = $('banner').className = ''; $('ups').innerHTML = ''; $('toasts').innerHTML = $('slips').innerHTML = ''; this.offer = null; document.body.classList.remove('offer'); document.querySelectorAll('.fly').forEach((n) => n.remove()); $('crowd').className = ''; this.mastery(1, true); },
    ranks(S) { const li = (o, c) => Object.keys(o).map((id) => `<li data-id="${id}" class="${c}${o[id] >= PN.SPELL_MAX && !c ? 'top' : ''}">${svg(id)}<span>${o[id]}</span></li>`).join(''); $('ups').innerHTML = li(S.spells, '') + li(S.passives, 'plain'); },
    /* What one more rank changes, in numbers. A new spell says what it does and where it starts. */
    detail(S, id) {
      const T = PN.SPELLS[id], to = (a, b) => (a === b || a === undefined ? '' + b : a + '→' + b), dec = (v) => v.toFixed(2), parts = (a) => a.map((x) => `<i>${x}</i>`).join(t('join'));
      if (!T) {
        // Before the first rank there is nothing to compare with, so only the gain shows
        const k = S.pass(id), pct = (n) => to(k || id === 'long' ? n(k) : undefined, n(k + 1)), up = (s) => (q) => '+' + Math.round(s * q) + '%';
        const two = { luck: () => [t('v_luck', { v: pct(up(12)) }), t('v_pull', { v: pct(up(35)) })], charm: () => [t('v_charm', { v: to(S.p.max, S.p.max + 22) }), t('v_heal')] }[id]; if (two) return parts(two());
        return parts([t('v_' + id, { v: id === 'haste' ? pct((q) => '-' + Math.round((1 - 1 / (1 + 0.1 * q)) * 100) + '%') : id === 'long' ? pct((q) => 62 + 12 * q) : pct(up({ power: 14, wide: 9, feet: 8 }[id])) })]);
      }
      const k = S.spells[id] || 0, out = [];
      for (const f of ['n', 'dmg', 'links', 'cd', 'orbit', 'r']) { if (!T[f] || out.length > (k ? 2 : 1)) continue; const a = k ? T[f][k - 1] : undefined, b = T[f][k]; if (a === b) continue; const w = f === 'cd' ? dec : (v) => v; out.push(t(f === 'n' ? 'n_' + id : 'v_' + f, { v: to(a === undefined ? a : w(a), w(b)) })); }
      return (k ? '' : t('d_' + id) + (PN.lang === 'zh' ? '。' : '. ')) + parts([out[0].replace(/^./, (c) => c.toUpperCase()), ...out.slice(1)]);
    },
    /* Three slips at the side while play goes on. The first is what she gets if nobody picks. */
    slips(S) {
      const o = S.state === 'play' && S.offers[0], box = $('slips'), key = o ? o.options.map((id) => id + (S.spells[id] || S.pass(id) || 0) + (id === 'charm' ? S.p.max : '')).join() + S.offers.length : '';
      if (o !== this.offer || key !== shown.slips) {
        const fresh = o !== this.offer; if (fresh) this.offerAt = performance.now(); this.offer = o; shown.slips = key; document.body.classList.toggle('offer', !!o); box.setAttribute('aria-label', t('slips'));
        box.innerHTML = o ? o.options.map((id, i) => { const spell = !!PN.SPELLS[id], k = spell ? S.spells[id] || 0 : S.pass(id), top = spell && k + 1 === PN.SPELL_MAX; return `<li><button class="slip${spell ? '' : ' plain'}${top ? ' top' : ''}${fresh ? ' in' : ''}" data-slip="${i}" style="--i:${i}"><kbd>${i + 1}</kbd>${svg(id)}<span><b>${t('s_' + id)}</b> <em>${top ? t('max') : k ? `Lv${k}→${k + 1}` : spell ? t('fresh') : 'Lv1'}</em>${i === o.auto ? `<u id="autoIn">${t('auto')}</u>` : ''}<small>${this.detail(S, id)}</small></span>${i === o.auto ? '<i class="fuse"></i>' : ''}</button></li>`; }).join('') : ''; shown.autoIn = null;
      }
      if (!o) return; if (calm()) set('autoIn', Math.ceil(o.t), (n) => { $('autoIn').textContent = t('autoIn', { n }); }); else { const n = box.querySelector('.fuse'); if (n) n.style.transform = `scaleX(${Math.max(0, o.t / PN.OFFER_TIME)})`; }
    },
    /* A set that has only just appeared ignores taps, so a double tap cannot take two */
    slipReady() { return !!this.offer && performance.now() - this.offerAt > 250; },
    /* Where the night's landmarks stand on the progress bar */
    ticks(st) { const row = st.giants.map((u) => [u, 'giant', t('tickGiant')]).concat([[PN.BOSS_AT, 'boss', t('tickBoss')]], (st.events || []).map((e) => [e[0], 'gift', ''])); $('ticks').innerHTML = row.map(([u, c, s]) => `<i class="${c}" data-u="${u}" style="left:${u * 100}%">${s}</i>`).join(''); },
    /* A coin flies from where it lay to the counter. x, y: on screen */
    coin(x, y) {
      const n = performance.now(); if (calm() || n - (this.coinAt || 0) < 70 || !$('coins').animate) return; this.coinAt = n; const b = $('coins').getBoundingClientRect(), c = document.createElement('i'); c.className = 'fly'; $('hud').append(c);
      c.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: `translate(${(x + b.left) / 2}px, ${Math.min(y, b.top) + 40}px)`, opacity: 1, offset: 0.55 }, { transform: `translate(${b.left + 4}px, ${b.top + 6}px) scale(.7)`, opacity: 0.6 }], { duration: 420, easing: 'ease-in' }).onfinish = () => { c.remove(); $('coins').animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], 160); };
    },
    /* What was taken: a slip slides in at the side, the icon jumps, play goes on */
    learn(S, e) {
      this.ranks(S); const li = $('ups').querySelector(`[data-id=${e.id}]`); if (li) li.classList.add('new'); if (S.t < 0.5) return;
      const n = document.createElement('li'), top = e.spell && e.k === PN.SPELL_MAX, box = $('toasts'); n.className = (e.spell ? '' : 'plain ') + (top ? 'top' : '');
      n.innerHTML = `${svg(e.id)}<b>${t('s_' + e.id)}</b><span>${top ? t('max') : e.spell && e.k === 1 ? t('fresh') : t('rank', { n: e.k })}</span>`; box.prepend(n); while (box.children.length > 3) box.lastChild.remove(); setTimeout(() => n.remove(), 2600);
    },
    mastery(n, quiet) { document.querySelectorAll('.cast i').forEach((x) => { x.textContent = 'Lv' + n; }); if (!quiet) { this.hint(t('mastery', { n }), 2.6); document.querySelectorAll('.cast').forEach((x) => { x.classList.remove('up'); void x.offsetWidth; x.classList.add('up'); }); } },
    hurt() { const n = $('hp').parentNode; n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit'); },
    hint(s, sec) { $('hint').textContent = s; $('hint').className = 'on'; hintT = sec || 6; },
    /* strong: a warning or a landmark. Lesser news waits until it has been read */
    banner(a, b, sec, cls, strong) { if (bannerT > 0.4 && this.strong && !strong) return; this.strong = !!strong; $('banner').innerHTML = '<b></b><span></span>'; $('banner').firstChild.textContent = a; $('banner').lastChild.textContent = b || ''; $('banner').className = ''; void $('banner').offsetWidth; $('banner').className = 'on ' + (cls || ''); bannerT = sec || 2.2; },
    hud(S, dt) {
      if (hintT > 0 && (hintT -= dt) <= 0) $('hint').className = ''; if (bannerT > 0 && (bannerT -= dt) <= 0) $('banner').className = '';
      const p = S.p, pct = (v) => Math.round(v * 100); this.slips(S); set('coinN', num(S.coins)); set('crowd', S.surrounded && S.state === 'play', (v) => { $('crowd').className = v ? 'on' : ''; });
      set('lv', S.level); set('hp', Math.ceil(p.hp) + '/' + p.max, (v) => { $('hpText').textContent = v; $('hp').style.width = p.hp / p.max * 100 + '%'; $('hp').parentNode.classList.toggle('low', p.hp < p.max * 0.3); });
      set('score', num(S.score)); set('combo', S.combo > 49 ? t('combo', { n: num(S.combo) }) : '');
      set('left', num(S.left)); set('foeLv', (S.stage.endless ? t('roundN', { n: S.round }) + ' · ' : '') + t('foeLv', { n: S.foeLevel })); set('night', pct(S.progress), (v) => { $('night').style.width = v + '%'; }); set('ticks', [...$('ticks').children].filter((n) => S.progress >= +n.dataset.u).length, () => { for (const n of $('ticks').children) n.classList.toggle('on', S.progress >= +n.dataset.u); });
      set('xp', pct(S.xp / S.need()), (v) => { $('xp').style.width = v + '%'; });
      set('boss', S.boss ? Math.ceil(S.boss.hp / S.boss.top * 100) : -1, (v) => { $('bossBar').hidden = v < 0; if (v >= 0) $('bossFill').style.width = v + '%'; });
      // The buttons fill up like a clock face
      const cd = (id, left, max, ok) => { set(id + 'v', left > 0 ? pct(1 - left / max) : 100, (v) => $(id).style.setProperty('--v', v)); set(id + 'ok', ok, (v) => $(id).classList.toggle('ready', v)); set(id + 's', left > 0 ? Math.ceil(left) : '', (v) => { $(id).querySelector('em').textContent = v; }); };
      cd('midBtn', S.stringCd, S.stringCdMax, S.canString); cd('dashBtn', S.dashCd, S.dashCdMax, S.canDash); cd('whirlBtn', S.vortexCd, S.vortexCdMax, S.canVortex);
      set('cdB', S.ultT > 0 ? pct(S.ultT / 3.6) : Math.floor(S.charge / S.chargeMax * 100), (v) => $('ultBtn').style.setProperty('--v', v)); set('okB', S.canUlt, (v) => $('ultBtn').classList.toggle('ready', v));
    }
  };
})();
