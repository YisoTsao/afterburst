/* 劈哩啪年 V3: the pages that make her come back. Today's stick, the blessings, the book, the challenge code, and what is
   nearly done. Rules and numbers are in keep.js and profile.js; here they are only shown. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, U = PN.ui3, tx = PN.t3, w3 = PN.w3, $ = (s) => document.querySelector('#v3 ' + s), num = (n) => Math.round(n).toLocaleString('en-US'), icon = (id) => PN.icon3(id);
  const medal = (id, cls) => `<span class="medal ${cls || ''}"><img src="${icon(id)}" alt=""></span>`, clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  /* The other game's pictures of beasts, for the book: the same cut paper the street shows */
  const FEWER = ['hurt', 'wait', 'dash', 'gap', 'foeHp', 'foeSpeed', 'herd', 'elite', 'giant', 'king', 'string'];   // where less is good for her
  /* A set of factors in words: "+15% speed". Green when it helps, red when it costs. */
  const factors = (mod) => Object.keys(mod).map((k) => { const v = k === 'crit' ? Math.round(mod[k] * 100) : Math.round((mod[k] - 1) * 100), good = FEWER.includes(k) ? v < 0 : v > 0; return `<span class="${good ? 'good' : 'bad'}">${w3('mods')[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}%</span>`; }).join(' ');

  Object.assign(U, {
    /* When something closed will open: after so many nights */
    until: (P, id) => { const n = P.wait(id); return n <= 1 ? tx('nextNight') : tx('nightsLeft', { n }); },
    factors, stars: (n) => (n ? `<i class="stars" aria-label="${n}">${n > 3 ? '★' + n : '★'.repeat(n)}</i>` : ''),
    /* ---- today ---- */
    /* Shown once the nights have brought it: the first pages have enough on them */
    today(P, date) {
      const d = P.data, box = $('.today'); box.hidden = !P.has('fate'); if (box.hidden) return; const id = PN.fateOf(date), F = D.FATES[id], w = w3('fates')[id], done = d.fateDays.includes(date), next = D.DAYS.find((g) => g.day > d.days);
      box.classList.toggle('came', done); box.innerHTML = `<div class="omen"><small>${tx('fateToday')}</small><b>${w.name}</b><q>${w.poem}</q><p>${factors(F.good)} ${factors(F.bad)}</p><p class="goal">${F.goal ? tx('goalWave', { n: F.goal }) : tx('goalClear')}${done ? ` <mark>${tx('fateDone')}</mark>` : tx('then') + tx('fatePay', { n: D.FATE.pay })}</p>${done ? '' : `<button class="flat" data-act="fate">${tx('fateGo')}</button>`}</div><p class="days">${tx('days', { n: d.days })}${next ? `<br>${tx('nextGift', { n: next.day, t: this.gift(next) })}` : ''}</p>`;
    },
    gift: (g) => (g.title ? tx('giftTitle', { n: w3('titles')[g.title] }) : tx('giftCoins', { n: g.coins })),

    /* A line on the choosing page itself, for a gift or a save that works again */
    word(s) { const e = $('.days'); if ($('.today').hidden) { $('.today').hidden = false; $('.today').innerHTML = `<p class="days"></p>`; } ($('.days') || e).innerHTML = `<mark>${s}</mark>`; $('.toast').textContent = s; $('.toast').classList.remove('on'); void $('.toast').offsetWidth; $('.toast').classList.add('on'); },
    /* Where to look: the row she came back to change */
    point(row) { const e = $(row); e.classList.remove('look'); void e.offsetWidth; e.classList.add('look'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); const b = e.querySelector('.on') || e.querySelector('button'); if (b) b.focus({ preventScroll: true }); },

    /* ---- one of three blessings ---- */
    boons(ids) {
      this.show('boon'); $('.boon .cards').innerHTML = ids.map((k, i) => { const B = D.BOONS[k]; return `<div class="card fill" style="--i:${i}"><button class="take" data-boon="${k}"><kbd>${i + 1}</kbd><strong>${w3('boons')[k].name}</strong><span class="give2"><em class="good">${tx('up')}</em>${factors(B.up)}</span><span class="give2"><em class="bad">${tx('down')}</em>${factors(B.down)}</span></button></div>`; }).join(''); this.lock();
    },

    /* ---- the book ---- */
    leaf: null,
    book(P) {
      const all = P.book(), at = all.find((e) => e.part + e.id === this.leaf) || all.find((e) => e.on) || all[0]; if ($('.book').hidden) this.show('book'); $('.book .share').textContent = tx('bookShare', { n: P.bookShare() }); const name = (e) => (e.part === 'beasts' ? D.NAMES[e.id] : e.part === 'arms' ? D.WEAPONS[e.id].name : e.part === 'fused' ? D.WEAPONS[e.id].fuse[0] : e.part === 'masks' ? D.MASKS[e.id].name : e.part === 'pets' ? D.PETS[e.id].name : D.MAPS[e.id].name);
      const pic = (e) => (e.part === 'beasts' ? 'beast_' + e.id : e.part === 'masks' ? 'mask_' + e.id : e.part === 'pets' ? 'pet_' + e.id : e.id);
      $('.leaves').innerHTML = ['beasts', 'arms', 'fused', 'pets', 'masks', 'maps'].map((part) => { const L = all.filter((e) => e.part === part); return `<section><h3>${tx('b_' + part)} <small>${L.filter((e) => e.on).length}/${L.length}</small></h3><div>${L.map((e) => `<button class="leaf ${e.part}${e.on ? '' : ' dark'}${e === at ? ' on' : ''}" data-leaf="${e.part + e.id}" aria-label="${e.on ? name(e) : tx('unknown')}">${this.photo(pic(e))}${e.part === 'arms' ? this.stars(P.star(e.id)) : e.part === 'pets' ? this.stars(P.petLv(e.id)) : ''}</button>`).join('')}</div></section>`; }).join('')
        + (P.data.titles.length ? `<section><h3>${tx('b_titles')}</h3><div>${P.data.titles.map((k) => `<button class="title3${P.data.title === k ? ' on' : ''}" data-title="${k}">${w3('titles')[k]}</button>`).join('')}</div></section>` : '');
      const W = at.part !== 'pets' && w3('book')[at.part === 'fused' ? 'f_' + at.id : at.id] || (at.part === 'pets' ? { say: D.PETS[at.id].say, how: typeof D.PETS[at.id].need === 'number' ? tx('book_how_pet', { n: D.PETS[at.id].need }) : this.until(P, 'pet') } : { say: name(at), how: tx('unknown') });
      $('.tale').innerHTML = `<div class="${at.on ? '' : 'dark'}">${this.photo(pic(at))}</div><strong>${at.on ? name(at) : tx('unknown')}</strong><p>${at.on ? W.say : W.how}</p>${at.on && at.part === 'arms' ? PN.linkText(at.id) : ''}`;
    },
    photo(id) {
      const key=id.slice(6), art=({nian:'mob0',quick:'mobquick',elite:'mobfat',king:'kingHD',lion:'lionHD',drum:'drumHD',wind:'windHD'})[key]||key;
      const src = id.startsWith('beast_') ? (PN.ART_FESTIVAL?.[art]?.[1] || PN.beast3(({jump:'quick',blow:'nian',clump:'elite'})[key]||key)) : icon(id); return `<img src="${src}" alt="">`; },

    /* ---- a challenge ---- everything is in the code itself; nothing is sent anywhere */
    codePage(text) { this.show('code'); const i = $('.code input'); i.value = text || ''; i.placeholder = tx('codePlace'); $('.code .go').disabled = true; $('.code .shows').textContent = ''; this.lock(); setTimeout(() => i.focus(), 60); this.codeLook(); },
    codeLook() { const v = $('.code input').value.trim(), c = PN.readCode3(v), e = $('.code .shows'); e.classList.toggle('bad', !!v && !c); e.textContent = !v ? '' : c ? tx('codeShows', { m: D.MAPS[c.map].name, t: c.mode === 'endless' ? tx('endless') : this.levelName(c.map, c.tier), h: D.HEROES[c.who].name, w: D.WEAPONS[c.main].name, s: num(c.score) }) : tx('codeBad'); $('.code .go').disabled = !c; return c; },

    /* ---- what is nearly done ---- */
    goals(P, S) {
      const L = P.goals(S.who, P.receipt.before), say = (g) => (g.kind === 'night' ? tx('g_night', { n: g.b - g.a, t: this.openName(g.id) }) : g.kind === 'drill' ? tx('g_drill', { n: D.DRILL[g.id].name }) : g.kind === 'star' ? tx('g_star', { n: D.WEAPONS[g.id].name, s: P.star(g.id) + 1 }) : g.kind === 'pet' ? tx('g_pet', { n: D.PETS[g.id].name, s: P.petLv(g.id) + 1 }) : g.kind === 'level' ? tx('g_level', { n: g.id }) : g.kind === 'book' ? tx('g_book') : tx('g_endless', { n: g.b }));
      $('.goals').innerHTML = L.length ? `<h3>${tx('goals')}</h3>` + L.map((g) => {
        const b = Math.floor(g.b), was = Math.min(g.was, g.a), buys = ['drill', 'star', 'pet'].includes(g.kind), ripe = buys && g.k >= 1, tag = ripe ? 'button data-act="talents"' : 'div', far = ripe ? `<u>${num(g.a)}</u>` : g.b % 1 && g.a >= 7 ? `<u>${tx('onlyKing')}</u>` : `${was < g.a ? `${num(was)} → ` : ''}<u>${num(g.a)}</u>/${num(b)}`;
        return `<${tag} class="goal${ripe ? ' done2' : ''}"><b>${say(g)}</b><span>${far}</span><i style="--w:${was / g.b * 100}%;--v:${g.k * 100}%"></i></${ripe ? 'button' : 'div'}>`;
      }).join('') : '';
    },
    /* Who did it and what to do about it. Where nothing is certain, a word about the wave she was in. */
    why(S) {
      const f = S.fall, his = (D.HEROES[S.who].lesson || {}); if (!f) return ['', tx('wave_' + Math.min(7, Math.max(1, S.wave)))]; const small = f.by === 'nian' || f.by === 'quick' || f.by === 'elite', name = D.NAMES[f.by] || tx('someBeast');
      if (small && f.still) return [tx('fellTo', { n: name }), tx('lesson_still')]; if (small && f.crowd >= 6) return [tx('fellCrowd'), his.nian || tx('lesson_crowd')];
      if (f.by === 'king') return [tx('fellHow', { n: name, m: tx('how_' + f.how) }), his['king_' + f.how] || tx(f.how === 'charge' || f.how === 'mark' ? 'lesson_king' : f.how === 'own' ? 'lesson_king_own' : 'lesson_king_' + f.how)]; if (f.by === 'place') return [tx('killedByPlace'), PN.w3('scenes')[S.scene.id].text]; if (!D.NAMES[f.by]) return ['', tx('wave_' + Math.min(7, Math.max(1, S.wave)))];
      return [small ? tx('fellTo', { n: name }) : tx('fellHow', { n: name, m: tx('how_' + f.how) }), his[f.by] || tx('lesson_' + f.by)];
    },
    /* How this night was different */
    extras(S) { const L = []; if (S.mode !== 'endless') L.push(this.levelName(S.map, S.tier)); if (S.ease) L.push(tx('easeTag')); if (S.fate) L.push(tx('fateIs', { n: w3('fates')[S.fate].name })); if (S.boon) L.push(tx('boonIs', { n: w3('boons')[S.boon].name })); return L.join(tx('comma')); }
  });
})();
