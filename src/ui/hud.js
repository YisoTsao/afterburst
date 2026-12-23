/* In-play HUD: writes to the DOM only when a value changes. */
(function () {
  'use strict';
  const AB = globalThis.AB, $ = (id) => document.getElementById(id), t = AB.t;
  const memo = {};
  const set = (k, v, fn) => { if (memo[k] !== v) { memo[k] = v; fn(v); } };
  let hintT = 0, bannerT = 0;
  AB.icon = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;

  AB.hud = {
    reset() { for (const k in memo) delete memo[k]; this.hint(''); $('banner').className = ''; bannerT = 0; },
    hint(html, sec) { $('hint').className = html ? 'on' : ''; if (html) $('hint').innerHTML = html; hintT = sec || (html ? 1e9 : 0); },
    banner(a, b, sec) { const n = $('banner'); n.children[0].textContent = a; n.children[1].textContent = b || ''; n.className = 'on'; bannerT = sec || 2.2; },
    update(S, dt) {
      if (hintT > 0 && (hintT -= dt) <= 0) $('hint').className = '';
      if (bannerT > 0 && (bannerT -= dt) <= 0) $('banner').className = '';
      const L = S.level, boss = S.dir.boss && !S.dir.boss.dead ? S.dir.boss : null;
      set('name', L.endless ? t('floor', { n: S.floor }) : `${L.id}　${t('l' + L.id)}`, (v) => { $('hName').textContent = v; });
      set('armorLabel', AB.lang, () => { $('hArmorLabel').textContent = t('armorLabel'); });
      set('armor', S.armor + '/' + Math.max(S.armor0, S.armor), () => { let h = ''; for (let i = 0; i < Math.max(S.armor0, S.armor); i++) h += `<i class="${i < S.armor ? '' : 'off'}"></i>`; $('hArmor').innerHTML = h; });
      set('boss', !!boss, (v) => { $('hud').className = v ? 'boss' : ''; });
      const frac = boss ? 1 - S.dir.bossProgress() : S.win.onCount / S.win.total;
      set('goal', boss ? t(boss.type) : L.boss ? '' : t('left', { n: S.win.total - S.win.onCount }), (v) => { $('hGoal').textContent = v; $('hBar').style.visibility = v ? '' : 'hidden'; });
      set('bar', frac.toFixed(3), (v) => { $('hBar').firstChild.style.width = v * 100 + '%'; });
      set('score', S.score, (v) => { $('hScore').textContent = v.toLocaleString('en-US'); });
      set('best', S.bestChain, (v) => { $('hMult').textContent = v >= 3 ? t('longest', { n: v }) : ''; });
      // Live chain: multiplier plus the actual grace countdown, so the next link feels urgent
      const chainOn = S.chain >= 2;
      set('chainOn', chainOn, (v) => { $('hChain').className = v ? 'on' : ''; });
      if (chainOn) {
        set('chainText', S.chain + 'x' + S.mult + AB.lang, () => { $('hChainText').textContent = t('chainNow', { n: S.chain, m: S.mult }); });
        $('hChainFill').style.width = Math.max(0, Math.min(1, S.chainT / AB.CHAIN_GRACE)) * 100 + '%';
      }
      const w = S.weapon;
      set('w', w, () => {
        $('hWeapon').textContent = t('w_' + w);
        const c = { none: 3, red: 0, green: 1, blue: 2 }[w], g = $('hGlyph').getContext('2d');
        g.clearRect(0, 0, 96, 96); g.beginPath(); g.moveTo(24, 4); g.lineTo(72, 4); g.lineTo(94, 48); g.lineTo(72, 92); g.lineTo(24, 92); g.lineTo(2, 48); g.closePath();
        g.fillStyle = '#0d0a12'; g.fill(); g.strokeStyle = w === 'none' ? '#5a535a' : AB.COLORS[c]; g.lineWidth = 4; g.stroke();
        g.fillStyle = w === 'none' ? '#5a535a' : AB.COLORS[c]; AB.glyph(g, 48, 48, 22, c); g.fill();
      });
      set('dawn', S.dawnReady, (v) => { if (v && !S.tut) this.hint(t('hintDawn'), 6); });
      set('held', S.held + '/' + S.capacity, (v) => { $('hHeld').textContent = v.replace('/', ' / '); });
      set('ups', JSON.stringify(S.up), () => { $('hUps').innerHTML = AB.UPGRADES.filter((u) => S.up[u.id] && u.id !== 'armor').map((u) => `<div>${AB.icon(u.icon)}${S.up[u.id] > 1 ? `<span>${S.up[u.id]}</span>` : ''}</div>`).join(''); });
    },
    handle(e, S) {
      if (e.t === 'tut') this.hint(e.step < 5 ? t('tut' + e.step) : '');
      else if (e.t === 'boss') this.banner(t('bannerBoss', { name: t(e.type) }), t('b' + S.level.id), 3.6);
      else if (e.t === 'night' && e.on) this.banner(t('bannerNight'), t('bannerNightSub'));
      else if (e.t === 'event') this.banner(t('ev_' + e.kind), t('ev_' + e.kind + 'Sub', { c: t('c' + e.color) }));
      else if (e.t === 'floor') this.banner(t('bannerFloor', { n: e.n }), '');
      else if (e.t === 'empty' && !S.tut) this.hint(t('hintEmpty'), 2.5);
    }
  };
})();
