/* Menus: map, forge, codex, settings, draft and result. */
(function () {
  'use strict';
  const AB = globalThis.AB, $ = (id) => document.getElementById(id), t = AB.t, save = AB.save;
  const goalText = (L, i) => (i === 0 ? t(L.boss ? 'goal1b' : 'goal1') : i === 1 ? t('goal2') : t('g_' + L.star[0], { n: L.star[1] }));
  let selected = '1-1';

  const UI = AB.ui = {
    get selected() { return selected; },
    select(id) { selected = id; },
    show(name) {
      document.body.dataset.screen = name;
      if (this[name]) this[name]();
    },
    nextLevel() { const L = AB.LEVELS.find((l) => !save.cleared(l.id)); return L ? L.id : null; },
    statics() {
      document.documentElement.lang = AB.lang === 'zh' ? 'zh-Hant' : 'en';
      document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t(n.dataset.t); });
      document.querySelectorAll('[data-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.aria)));
      AB.drawLogo($('logo'), t('title')); $('logoSub').textContent = t('subtitle');
    },
    title() {
      const n = this.nextLevel(), begun = save.cleared('1-1');
      const run = AB.SurgeRun.saved(); $('playBtn').textContent = run ? t('s_cont', { id: AB.SURGE.levels[run.i + (run.won ? 1 : 0)].id }) : t('s_play');
      $('oldBtn').textContent = t('s_oldGo', { id: begun ? (n || t('endless')) : '1-1' });
    },
    map() {
      $('starCount').textContent = t('stars', { n: save.totalStars() });
      const tint = ['#4a3216', '#14424c', '#4a1638'];
      $('triptych').innerHTML = AB.CHAPTERS.map((C, ci) => {
        const ls = AB.LEVELS.filter((l) => l.ch === C.n);
        return `<div class="lancet${save.unlocked(AB.levelIndex(ls[0].id)) ? '' : ' shut'}" style="--tint:${tint[ci]}"><canvas data-ch="${ci}"></canvas><h3>${t('ch' + C.n)}</h3><ol>${ls.map((l) => {
          const s = save.data.levels[l.id], open = save.unlocked(AB.levelIndex(l.id));
          return `<li><button class="lvl${l.id === selected ? ' sel' : ''}" data-id="${l.id}" ${open ? '' : 'disabled'}><i>${l.id}</i><span>${t('l' + l.id)}</span><span class="gems">${[0, 1, 2].map((i) => `<b class="${s && s.stars[i] ? 'on' : ''}"></b>`).join('')}</span></button></li>`;
        }).join('')}</ol></div>`;
      }).join('');
      document.querySelectorAll('#triptych canvas').forEach((c) => {
        const C = AB.CHAPTERS[+c.dataset.ch], got = AB.LEVELS.filter((l) => l.ch === C.n).reduce((n, l) => n + save.stars(l.id), 0);
        AB.miniWindow(c, C.design, got / 12, 230);
      });
      const cur = document.querySelector('.lvl.sel');
      if (cur) { const box = $('triptych'), a = cur.closest('.lancet'); box.scrollLeft = a.offsetLeft - (box.clientWidth - a.clientWidth) / 2; }
      this.brief();
    },
    brief() {
      const L = selected === 'endless' ? AB.ENDLESS : AB.LEVELS.find((l) => l.id === selected), s = save.data.levels[L.id];
      const eOpen = save.endlessUnlocked();
      const goals = L.endless ? `<p>${save.data.endlessBest ? t('best', { n: save.data.endlessBest.toLocaleString('en-US') }) : ''}</p>` : `<ul class="goals">${[0, 1, 2].map((i) => `<li class="${s && s.stars[i] ? 'on' : ''}">${goalText(L, i)}</li>`).join('')}</ul>`;
      $('brief').innerHTML = `<div><h3>${L.endless ? '' : `<i>${L.id}</i>`}${t('l' + L.id)}</h3><p>${t('b' + L.id)}</p></div>${goals}<div class="row"><button class="btn" id="endlessBtn" ${eOpen ? '' : 'disabled'} title="${eOpen ? '' : t('endlessLock')}">${eOpen ? t('endless') : t('endlessLock')}</button><button class="btn main" id="goBtn">${t('start')}</button></div>`;
    },
    forge() {
      const d = save.data;
      $('dustCount').innerHTML = `${d.dust} <small>${t('dust')}</small>`;
      $('forgeList').innerHTML = AB.FORGE.map((f) => {
        const r = d.forge[f.id] || 0, cost = f.costs[r];
        return `<div class="item">${AB.icon(AB.upgrade(f.icon).icon)}<h3>${t('f_' + f.id)}<span class="pips">${f.costs.map((_, i) => `<b class="${i < r ? 'on' : ''}"></b>`).join('')}</span></h3><p>${t('fd_' + f.id)}</p><button class="btn buy${cost <= d.dust ? ' main' : ''}" data-buy="${f.id}" ${cost && cost <= d.dust ? '' : 'disabled'}>${cost ? cost + ' ' + t('dust') : t('max')}</button></div>`;
      }).join('');
    },
    buy(id) {
      const d = save.data, f = AB.FORGE.find((x) => x.id === id), r = d.forge[id] || 0, cost = f.costs[r];
      if (!cost || cost > d.dust) return;
      d.dust -= cost; d.forge[id] = r + 1; save.write(); AB.audio.seq([523, 784], 0.08, 'triangle', 0.2); this.forge();
    },
    codex() {
      $('codexList').innerHTML = AB.CODEX_ORDER.map((k) => `<div class="item${save.data.seen[k] ? '' : ' unknown'}"><canvas data-foe="${k}" width="168" height="168"></canvas><h3>${save.data.seen[k] ? t('n_' + k) : '？'}</h3><p>${save.data.seen[k] ? t('x_' + k) : t('unknown')}</p></div>`).join('');
      document.querySelectorAll('[data-foe]').forEach((c, i) => {
        const k = c.dataset.foe, g = c.getContext('2d'), r = AB.FOES[k].r;
        g.translate(84, 84); g.scale(46 / r, 46 / r); g.globalCompositeOperation = 'lighter'; g.drawImage(AB.glowSprites[i % 3], -r * 1.8, -r * 1.8, r * 3.6, r * 3.6); g.globalCompositeOperation = 'source-over';
        g.rotate(-0.5); AB.drawFoe(g, k, r, i % 3, 0, 1, true);
        if (!save.data.seen[k]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#050409'; g.fillRect(0, 0, 168, 168); }
      });
    },
    controls(full) {
      const s = save.data.settings, slide = (k) => `<label class="set">${t(k)}<input type="range" id="${full ? 's' : 'p'}_${k}" data-vol="${k}" min="0" max="1" step="0.05" value="${s[k]}" style="--v:${s[k] * 100}%"></label>`;
      return slide('music') + slide('sfx') + `<div class="set"><span>${t('flash')}</span><button data-act="flash">${t(s.reduceFlash ? 'on' : 'off')}</button></div><div class="set"><span>${t('s_vibe')}</span><button data-act="vibrate">${t(s.vibrate === false ? 'off' : 'on')}</button></div><div class="set"><span>${t('s_mute')}</span><button data-act="mute">${t(AB.audio.muted ? 'on' : 'off')}</button></div>`
        + (full ? `<div class="set"><span>${t('lang')}</span><button data-act="lang">${AB.lang === 'zh' ? 'English' : '中文'}</button></div><div class="set"><button class="danger" data-act="reset">${t('reset')}</button></div><p class="note">${t('keys')}</p>` : '');
    },
    settings() { $('setList').innerHTML = this.controls(true); },
    pause() {
      const a = AB.surgeApp; $('pauseSet').innerHTML = this.controls(false);
      $('retryBtn').textContent = a.on ? t(a.run.practice ? 's_restartLevel' : 's_again') : t('retry'); $('quitBtn').textContent = t(a.on ? 's_back' : 'toMap');
    },
    draftWith(cards) {
      $('draft').querySelector('h2').textContent = t('draft'); $('draft').querySelector('p').textContent = t('draftSub');
      $('cards').innerHTML = cards.map((u) => `<button class="card t${u.tone}" data-up="${u.id}">${AB.icon(u.icon)}<h3>${t('u_' + u.id)}</h3><p>${t('d_' + u.id)}</p></button>`).join('');
      document.body.dataset.screen = 'draft';
    },
    result(S, info) {
      if (!S) return;
      const L = S.level, won = S.state === 'won', last = L.id === '3-4';
      $('rTitle').textContent = won ? t(last ? 'wonAll' : L.boss ? 'wonBoss' : 'won') : t('lost');
      $('rSub').textContent = info.best ? t('newBest') : won ? '' : L.endless ? '' : L.boss && S.dir.boss ? t('lostBoss', { name: t(L.boss), n: Math.ceil((1 - S.dir.bossProgress()) * 100) }) : t('lostSub', { n: S.win.total - S.win.onCount });
      $('rStars').innerHTML = L.endless || !won ? '' : S.stars().map((on, i) => `<li class="${on ? 'on' : ''}"><b></b>${goalText(L, i)}</li>`).join('');
      const rows = [[t('score'), S.score.toLocaleString('en-US')], [t('bestChain'), '×' + S.bestMult], L.endless ? [t('floors'), S.floor - 1] : [t('tunedN'), S.win.lockedCount], [t('earned'), '+' + info.dust]];
      $('rStats').innerHTML = rows.map((r) => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
      const next = won && AB.LEVELS[AB.levelIndex(L.id) + 1];
      $('rBtns').innerHTML = (next ? `<button class="btn main" data-res="next">${t('next')}</button><button class="btn" data-res="retry">${t('retry')}</button>` : `<button class="btn main" data-res="retry">${t(won ? 'again' : 'retry')}</button>`) + `<button class="btn" data-res="map">${t('toMap')}</button>`;
      document.body.dataset.screen = 'result';
    }
  };
})();
