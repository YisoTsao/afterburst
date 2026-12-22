/* V2.1 HUD, hub, draft and result. Reuses the original screens' frames. */
(function () {
  'use strict';
  const AB = globalThis.AB, $ = (id) => document.getElementById(id), t = AB.t, C = AB.SURGE, num = (n) => n.toLocaleString('en-US');
  const memo = {}, set = (k, v, fn) => { if (memo[k] !== v) { memo[k] = v; fn(v); } };
  let hintT = 0, bannerT = 0;

  AB.surgeUI = {
    reset() { for (const k in memo) delete memo[k]; this.hint(''); $('sBanner').className = ''; bannerT = 0; },
    hint(html, sec) { $('sHint').className = html ? 'on' : ''; if (html) $('sHint').innerHTML = html; hintT = sec || (html ? 1e9 : 0); },
    banner(a, b, sec) { const n = $('sBanner'); n.children[0].textContent = a; n.children[1].textContent = b || ''; n.className = 'on'; bannerT = sec || 2; },
    update(S, dt) {
      if (hintT > 0 && (hintT -= dt) <= 0) $('sHint').className = '';
      if (bannerT > 0 && (bannerT -= dt) <= 0) $('sBanner').className = '';
      const k = S.k, E = S.energy, dark = S.win.total - S.win.onCount, st = $('sEnergy');
      set('name', S.level.id, (v) => { $('sName').textContent = v + '　' + t('s_l' + v); });
      set('dark', dark, (v) => { $('sLeft').textContent = v; });
      set('armor', S.armor + '/' + S.armor0, () => { let h = ''; for (let i = 0; i < S.armor0; i++) h += `<i class="${i < S.armor ? '' : 'off'}"></i>`; $('sArmor').innerHTML = h; });
      set('score', S.score, (v) => { $('sScore').textContent = num(v); });
      set('mult', S.combo > 1 ? S.combo + '/' + S.mult : '', () => { $('sMult').innerHTML = S.combo > 1 ? `${S.mult > 1 ? `<b>×${S.mult}</b>` : ''} ${S.combo}` : ''; $('sMult').className = S.mult >= 4 ? 'hot' : ''; });
      set('energy', E, (v) => { $('sBar').firstElementChild.style.width = v / k.energyMax * 100 + '%'; $('sNum').textContent = v; });
      const mode = E >= k.energyMax ? 'full' : E >= k.beamMin ? 'ready' : 'low', live = S.stroke && S.stroke.sweeps ? ' live' : '';
      set('mode', mode + live, (v) => { st.className = v; });
      set('state', mode === 'low' ? t('s_more', { n: k.beamMin - E }) : t(mode === 'full' ? 's_full' : 's_ready', { n: S.beamDamage(E) }), (v) => { $('sState').textContent = v; });
      set('mods', S.modules.join(), () => { $('sMods').innerHTML = S.modules.map((id) => `<div title="${t('m_' + id)}">${AB.icon(AB.surgeModule(id).icon)}</div>`).join(''); });
    },
    hub(run) {
      const b = AB.surgeSave.board, s = AB.surgeSave.set, row = (label, act, val) => `<div class="set"><span>${label}</span><button data-sset="${act}">${val}</button></div>`, on = (v) => t(v ? 'on' : 'off');
      $('sBest').textContent = b.run ? t('s_best', { n: num(b.run) }) : '';
      $('sHub').innerHTML = `<div class="s-run"><div><p>${t('s_sub')}</p><small>${t('s_rule', { v: C.rule })}</small></div><div class="row">${run ? `<button class="btn main" data-surge="resume">${t('s_contRun', { n: run.i + 1 + (run.won ? 1 : 0) })}</button>` : ''}<button class="btn${run ? '' : ' main'}" data-surge="new">${t('s_newRun')}</button></div></div>
        <div class="s-levels">${C.levels.map((L, i) => `<div class="s-level"><canvas data-win="${i}"></canvas><div><h3><i>${L.id}</i>${t('s_l' + L.id)}</h3><p>${t('s_b' + L.id)}</p><small>${b.practice[L.id] ? t('s_practiceBest', { n: num(b.practice[L.id]) }) : t('s_none')}</small></div><button class="btn" data-practice="${i}">${t('s_practice')}</button></div>`).join('')}</div>
        <details class="s-test"><summary>${t('s_test')}</summary>${row(t('s_disc'), 'disc', t('s_disc_' + s.disc))}${row(t('s_open'), 'opening', s.opening)}${row(t('s_oneHit'), 'oneHit', on(s.oneHit))}${row(t('s_loop'), 'loop', on(s.loop))}${row(t('s_lowFx'), 'lowFx', on(s.lowFx))}</details>`;
      document.querySelectorAll('[data-win]').forEach((c) => AB.miniWindow(c, 'petal', [0.4, 0, 0][+c.dataset.win] || (b.practice[C.levels[+c.dataset.win].id] ? 1 : 0.06), 110));
    },
    draft(run) {
      const h = $('draft'); h.querySelector('h2').textContent = t('s_draft'); h.querySelector('p').textContent = t('s_draftSub');
      $('cards').innerHTML = run.draft().map((m) => `<button class="card t${m.tone}" data-mod="${m.id}">${AB.icon(m.icon)}<h3>${t('m_' + m.id)}</h3><p>${t('n_' + m.id)}</p></button>`).join('');
      document.body.dataset.screen = 'draft';
    },
    result(S, run, out) {
      const st = S.stats, won = out.won, end = won && !run.practice && run.last;
      $('rTitle').textContent = won ? t(end ? 's_wonAll' : 's_won') : t('s_lost');
      $('rSub').textContent = out.best ? t('newBest') : won ? '' : t('s_lostSub', { n: S.win.total - S.win.onCount });
      $('rStars').innerHTML = '';
      const rows = [[t('score'), num(S.score)], ...(out.over && run.results.length > 1 ? [[t('s_total'), num(out.total)]] : []), [t('s_combo'), st.bestCombo], [t('s_sweep'), st.bestSweep], [t('s_ringT'), st.closure ? t('s_sec', { n: st.closure.toFixed(1) }) : '–'], [t('s_time'), t('s_sec', { n: S.endedAt.toFixed(0) })]];
      const min = S.time / 60;
      $('rStats').innerHTML = rows.map((r) => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('') + `<details><summary>${t('s_log')}</summary><p>${t('s_logRow', { a: st.sweeps, b: Math.round(st.picks / min), c: Math.round(st.fullTicks / S.tick * 100), d: st.leaks, e: st.edge, f: st.taps })}<br>${t('s_seed', { n: S.opts.seed })}</p></details>`;
      const btn = (act, label, main) => `<button class="btn${main ? ' main' : ''}" data-surge="${act}">${label}</button>`;
      $('rBtns').innerHTML = run.practice ? btn('again', t('s_retryPractice'), true) + btn('hub', t('s_back')) : won && !run.last ? btn('draft', t('s_pick', { id: C.levels[run.i + 1].id }), true) + btn('hub', t('s_back')) : btn('new', t('s_again'), true) + (won ? '' : btn('practice', t('s_practiceThis'))) + btn('hub', t('s_back'));
      document.body.dataset.screen = 'result';
    }
  };
})();
