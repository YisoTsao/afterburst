/* Menus, calendar, red envelopes, results and the in-game readouts */
(function () {
  'use strict';
  const PN = globalThis.PN, $ = (id) => document.getElementById(id), t = (k, p) => PN.t(k, p), num = (n) => Math.round(n).toLocaleString('en-US');
  const ICON = {
    long: 'M4 18c5 0 4-12 9-12 4 0 3 8 7 8M4 15v6M9 9l5 2M11 4l5 3M16 11l5-1', fast: 'M4 17h11l5-3-6-3-3-5-4 2v5H4zM2 9h4M1 13h4', boom: 'M12 2l2.4 6L20 5l-2.6 5.6L23 13l-6 1.6L18 21l-6-4-6 4 1-6.4L1 13l5.6-2.4L4 5l5.6 3z', tail: 'M12 3a9 9 0 109 9M12 7a5 5 0 105 5M12 11v2M18 3l3 3M21 3l-3 3',
    rocket: 'M12 2c4 4 4 9 3 13H9C8 11 8 6 12 2zM9 12l-4 4 4 1M15 12l4 4-4 1M12 17v5', echo: 'M6 5h4v14H6zM14 5h4v14h-4zM8 5V2M16 5V2M3 9v6M21 9v6', bloom: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19', hearth: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8c3 3 3 7 0 8-3-1-3-5 0-8zM12 1v1M1 12h1M22 12h1M12 22v1',
    spark: 'M4 20L14 10M16 8V3M16 8h5M16 8l4-4M16 8l-4-4M16 8l4 4', gong: 'M12 5a8 8 0 100 16 8 8 0 000-16zM12 10a3 3 0 100 6 3 3 0 000-6zM5 2l3 4M19 2l-3 4', magnet: 'M5 3v9a7 7 0 0014 0V3h-5v9a2 2 0 01-4 0V3zM5 7h5M14 7h5', charm: 'M12 21C5 15 3 12 3 8.500 3 5.500 5.200 4 7.500 4 9.500 4 11 5 12 7c1-2 2.500-3 4.500-3C18.800 4 21 5.500 21 8.500c0 3.500-2 6.500-9 12.500z'
  };
  const svg = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;
  let hintT = 0, bannerT = 0, shown = {};
  const set = (id, v, fn) => { if (shown[id] === v) return false; shown[id] = v; (fn || ((x) => { $(id).textContent = x; }))(v); return true; };

  PN.ui = {
    show(name) { document.body.dataset.screen = name; document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== name; }); if (this['draw_' + name]) this['draw_' + name](); },
    statics() {
      document.documentElement.lang = PN.lang === 'zh' ? 'zh-Hant' : 'en'; document.body.dataset.lang = PN.lang; document.title = PN.lang === 'zh' ? '劈哩啪年' : 'Pili Pa Nian';
      document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t(n.dataset.t); });
      $('sub').textContent = PN.lang === 'zh' ? 'PILI PA NIAN' : 'A firecracker chain-reaction game';
      $('startBtn').firstElementChild.textContent = t(PN.save.cleared('s1') ? 'go' : 'start'); $('game').setAttribute('aria-label', t('aria')); $('pauseBtn').setAttribute('aria-label', t('pause')); shown = {};
    },
    draw_calendar() {
      const d = PN.save.data;
      $('days').innerHTML = PN.STAGES.map((s) => {
        const open = PN.save.unlocked(s.id), r = d.stages[s.id], seals = r ? r.seals : [false, false, false], prev = s.id === 'sky' ? 's1' : (PN.STAGES[PN.STAGES.indexOf(s) - 1] || {}).id;
        const goals = s.endless ? `<li class="wide">${t('skyGoal')}</li>` : [t('seal0'), t('seal1', { n: s.goalKill }), t('seal2', { n: s.goalLoop })].map((g, i) => `<li class="${seals[i] ? 'on' : ''}"><i>福</i>${g}</li>`).join('');
        const foot = !open ? t('locked1', { n: t(prev) }) : s.endless ? (d.endlessBest ? t('best', { n: num(d.endlessBest) }) : '') : r ? t('best', { n: num(r.best) }) : '';
        return `<button class="day look${s.look}${s.endless ? ' sky' : ''}" data-play="${s.id}" ${open ? '' : 'disabled'}><span class="month">${t(s.id === 's1' || s.id === 's2' ? 'month12' : 'month1')}</span><b>${s.day}</b><strong>${t(s.id)}</strong><em>${t(s.id + 'b')}</em><ul>${goals}</ul><small>${foot}</small></button>`;
      }).join('');
      const last = [...$('days').children].filter((n) => !n.disabled && !n.classList.contains('sky')).pop(); if (last) last.scrollIntoView({ inline: 'center', block: 'nearest' });
    },
    draw_settings() { this.settings($('setList')); }, draw_pause() { this.settings($('pauseSet'), true); },
    settings(box, small) {
      const s = PN.save.data.settings, vol = (k) => `<label class="opt"><span>${t(k)}</span><input type="range" min="0" max="1" step="0.05" value="${s[k]}" data-vol="${k}" aria-label="${t(k)}"></label>`;
      box.innerHTML = vol('music') + vol('sfx') + `<div class="opt"><span>${t('flash')}</span><button class="chip" data-act="flash">${t(s.reduceFlash ? 'on' : 'off')}</button></div>` + (small ? '' : `<div class="opt"><span>${t('lang')}</span><button class="chip" data-act="lang">${t('langName')}</button></div><div class="opt"><span>${t('reset')}</span><button class="chip" data-act="reset">${t('reset')}</button></div>`);
    },
    draw_help() {
      const pic = [
        '<path class="s" d="M14 52c16 0 14-30 32-30s14 24 34 24"/><circle class="k" cx="88" cy="44" r="9"/>', '<path class="s" d="M58 30h34"/><circle class="b" cx="28" cy="34" r="19"/><circle class="b" cx="53" cy="31" r="10"/><circle class="k" cx="100" cy="30" r="9"/>',
        '<path class="s f" d="M20 62c60 6 74-14 58-34S22 18 34 44c6 14 30 14 58 8"/><circle class="m" cx="48" cy="34" r="6"/><circle class="m" cx="62" cy="32" r="6"/><circle class="m" cx="56" cy="44" r="6"/><circle class="k" cx="99" cy="50" r="9"/>', '<text x="60" y="54">×23</text>'];
      $('helpList').innerHTML = [1, 2, 3, 4].map((i) => `<li><svg viewBox="0 0 120 72" aria-hidden="true">${pic[i - 1]}</svg><div><b>${t('h' + i + 't')}</b><p>${t('h' + i)}</p></div></li>`).join('');
    },
    draft(S, ids) { $('cards').innerHTML = ids.map((id, i) => `<button class="hong" data-up="${id}" style="--i:${i}"><span class="ico">${svg(id)}</span><b>${t('u_' + id)}</b><p>${t('d_' + id)}</p><small>${t('rank', { n: S.rank(id) + 1 })}</small></button>`).join(''); this.show('draft'); },
    result(S, r) {
      const won = S.state === 'won', sky = S.stage.endless, i = PN.STAGES.indexOf(S.stage), nxt = PN.STAGES[i + 1];
      $('rTitle').textContent = t(won ? 'won' : sky ? 'skyDone' : 'lost'); $('rSub').textContent = won ? t('wonSub') : sky ? t('skySub', { n: S.round }) : t('lostSub');
      $('rSeals').innerHTML = sky ? '' : S.seals().map((x, k) => `<li class="${x ? 'on' : ''}" style="--i:${k}"><i>福</i>${k ? t('seal' + k, { n: k === 1 ? S.stage.goalKill : S.stage.goalLoop }) : t('seal0')}</li>`).join('');
      const u = t('unit') ? ' ' + t('unit') : ''; $('rStats').innerHTML = [['rScore', num(S.score) + (r.best ? `<mark>${t('newBest')}</mark>` : '')], ['rKill', S.bestKill + u], ['rLoop', S.bestLoop + u], ['rTotal', S.kills + u]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('');
      const b = (cls, act, k) => `<button class="btn ${cls}" data-res="${act}">${t(k)}</button>`;
      $('rBtns').innerHTML = (won && nxt ? b('main', 'next', 'next') + b('', 'again', 'retry') : b('main', 'again', 'retry')) + b('', 'days', 'quit'); $('result').className = 'screen ' + (won ? 'won' : 'lost'); this.show('result');
    },

    /* ---- in-game ---- */
    reset() { shown = {}; hintT = bannerT = 0; $('hint').className = $('banner').className = ''; $('ups').innerHTML = ''; this.ranks({}); },
    ranks(r) { $('ups').innerHTML = Object.keys(r).map((id) => `<li>${svg(id)}<span>${r[id]}</span></li>`).join(''); },
    hint(s, sec) { $('hint').textContent = s; $('hint').className = 'on'; hintT = sec || 6; },
    banner(a, b, sec, cls) { $('banner').innerHTML = '<b></b><span></span>'; $('banner').firstChild.textContent = a; $('banner').lastChild.textContent = b || ''; $('banner').className = ''; void $('banner').offsetWidth; $('banner').className = 'on ' + (cls || ''); bannerT = sec || 2.2; },
    hud(S, dt) {
      if (hintT > 0 && (hintT -= dt) <= 0) $('hint').className = ''; if (bannerT > 0 && (bannerT -= dt) <= 0) $('banner').className = '';
      set('hearts', S.p.hp + '/' + S.p.max, () => { $('hearts').innerHTML = Array.from({ length: S.p.max }, (_, i) => `<i class="${i < S.p.hp ? 'on' : ''}"><span>福</span></i>`).join(''); });
      set('score', num(S.score));
      // The evening runs from ten o'clock to midnight
      const u = Math.min(1, S.clock / S.stage.time), m = Math.floor(u * 118 / 5) * 5, h = 22 + Math.floor(m / 60);
      set('clock', S.state === 'won' ? '00:00' : S.boss ? '23:59' : `${h}:${String(m % 60).padStart(2, '0')}`); set('night', Math.round(u * 100), (v) => { $('night').style.width = v + '%'; });
      set('xp', Math.round(S.xp / S.need() * 100), (v) => { $('xp').style.width = v + '%'; });
      set('boss', S.boss ? Math.round(S.boss.hp / S.boss.top * 100) : -1, (v) => { $('bossBar').hidden = v < 0; if (v >= 0) $('bossFill').style.width = v + '%'; });
      set('round', S.stage.endless ? t('roundN', { n: S.round }) : t(S.stage.id));
      const full = S.str.full; set('meter', full ? 100 : Math.round(S.str.pts.length / S.str.max * 100), (v) => { $('len').style.width = v + '%'; $('len').parentNode.classList.toggle('full', v >= 100); });
    }
  };
})();
