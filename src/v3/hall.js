/* 劈哩啪年 V3: the practice hall, where coins go. Four shelves: twelve steps of practice, stars for weapons, the beasts that walk along,
   and each hero's own limb. And the line on the result page that says what has just opened. Rules and prices are in profile.js and data. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, U = PN.ui3, tx = PN.t3, w3 = PN.w3, $ = (s) => document.querySelector('#v3 ' + s), num = (n) => Math.round(n).toLocaleString('en-US'), icon = (id) => PN.icon3(id);
  const medal = (id, cls) => `<span class="medal ${cls || ''}"><img src="${icon(id)}" alt=""></span>`;
  const sum = (T, n) => { const v = T.each * n; return (n && T.minus ? '−' : '+') + (T.unit === '%' ? Math.round(v * 100) + '%' : +v.toFixed(1) + T.unit); };
  /* The picture of each step */
  const PIC = { card: 'luck', hp1: 'peach', lv2: 'power', twin: 'twin', dash2: 'dash', hp2: 'heal', lv3: 'crit', whirl: 'vortex', half: 'energy', again: 'again', two: 'two', ult2: 'ult2' };
  const OPEN = { drill: 'power', lamps: 'lamp', slot4: 'slot4', slot5: 'slot5', stars: 'star', fate: 'luck', boon: 'envelope', pet: 'pet_lion', forms: 'hero_boy' };
  const price = (n, has, key) => `<span>${tx(key, { n: num(n) })}</span>${has < n ? `<small>${tx('short', { n: num(n - has) })}</small>` : ''}`;

  Object.assign(U, {
    /* at: the shelf, star and pet: what is looked at, limb: whose limb, node: the talent */
    shelf: { at: 'drill', star: 'fire', pet: 'lion', limb: '', node: '' },
    tabsOf(P) { return ['drill', P.has('stars') && 'stars', (P.has('pet') || Object.keys(P.data.pets).length) && 'pets', P.has('forms') && 'forms'].filter(Boolean); },
    /* How many things her coins would buy, as a red dot */
    ripe(where, n) { const e = $(where + ' .ripe'); if (e) { e.hidden = !n; e.textContent = n; } },
    /* lit: what was just bought, which gets to shine */
    talents(P, who, lit) {
      const H = this.shelf, fresh = $('.talents').hidden, tabs = this.tabsOf(P); if (fresh || !H.limb) H.limb = who; const ripe = P.ripeTabs(); if (!tabs.includes(H.at)) H.at = 'drill'; if ($('.talents').hidden) { this.show('talents'); const r = ripe.find((k) => tabs.includes(k)); if (r && !ripe.includes(H.at)) H.at = r; }
      $('.court .coins').innerHTML = `<img src="${icon('cash')}" alt="${tx('coins')}">${num(P.data.coins)}`;
      $('.tabs').innerHTML = tabs.map((k) => `<button role="tab" class="${k === H.at ? 'on' : ''}" aria-selected="${k === H.at}" data-tab="${k}">${tx('tab_' + k)}${ripe.includes(k) ? '<i class="ripe">!</i>' : ''}</button>`).join(''); $('.tabs').hidden = tabs.length < 2;
      const box = $('.hall'), back = $('.repaid'); box.dataset.shelf = H.at; box.innerHTML = this['hall_' + H.at](P, lit);
      if (P.data.refund) { back.hidden = false; back.textContent = tx('backCoins', { n: num(P.data.refund) }); P.data.refund = 0; P.write(); } else if (lit || fresh) back.hidden = true;
      const on = box.querySelector('.rung.next, .tile.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    },
    /* Twelve steps in a row; only the next one can be taken */
    hall_drill(P, lit) {
      const n = P.data.drill, c = P.data.coins, s = D.DRILL[n];
      return `<ol class="steps12">${D.DRILL.map((q, i) => `<li class="rung${i < n ? ' got' : i === n ? ' next' : ''}${lit === 'drill' && i === n - 1 ? ' new' : ''}"><i>${i + 1}</i>${medal(PIC[q.id])}<div><b>${q.name}</b><small>${q.text}</small></div><em>${i < n ? '✓' : num(q.cost)}</em></li>`).join('')}</ol>
        <div class="about">${s ? `<div class="who">${medal(PIC[s.id])}<div><small>${tx('stepN', { n: n + 1 })}</small><strong>${s.name}</strong></div></div><p>${s.text}</p><button class="go" data-train="1"${c < s.cost ? ' disabled' : ''}>${price(s.cost, c, 'buy')}</button>` : `<strong>${tx('allDone')}</strong>`}<p class="lead2">${tx('drillLead')}</p></div>`;
    },
    /* Nine weapons, five stars each */
    hall_stars(P, lit) {
      const H = this.shelf, c = P.data.coins; if (!P.open(H.star)) H.star = 'fire'; const id = H.star, W = D.WEAPONS[id], n = P.star(id), cost = P.starCost(id), line = [tx('star1'), w3('more')[id], tx('star3'), w3('more')[id], tx('star5')];
      return `<div class="tiles">${D.STARRED.map((k) => { const open = P.open(k), v = P.star(k), can = open && P.starCost(k) && P.starCost(k) <= c; return `<button class="tile${k === id ? ' on' : ''}${open ? '' : ' shut'}${v >= 5 ? ' shine' : ''}${lit === k ? ' new' : ''}" data-star="${k}" aria-pressed="${k === id}"><img src="${icon(k)}" alt=""><b>${D.WEAPONS[k].name}</b><small>${open ? this.row5(v) : this.until(P, k)}</small>${can ? '<i class="ripe">!</i>' : ''}</button>`; }).join('')}</div>
        <div class="about"><div class="who">${medal(id, n >= 5 ? 'shine' : '')}<div><strong>${W.name}</strong><small>${this.row5(n)}</small></div></div><ol class="five">${line.map((t, i) => `<li class="${i < n ? 'got' : i === n ? 'next' : ''}"><i>★${i + 1}</i>${t}</li>`).join('')}</ol>${cost ? `<button class="go" data-addstar="${id}"${c < cost ? ' disabled' : ''}>${price(cost, c, 'buyStar')}</button>` : `<button class="go" disabled><span>${tx('isMax')}</span></button>`}</div>`;
    },
    row5: (n) => `<i class="row5" aria-label="${n}/5">${'★'.repeat(n)}<u>${'★'.repeat(5 - n)}</u></i>`,
    /* The four beasts. One walks along at a time. */
    hall_pets(P, lit) {
      const H = this.shelf, c = P.data.coins, id = H.pet, T = D.PETS[id], n = P.petLv(id), open = P.petOpen(id), cost = P.petCost(id), here = P.data.pet === id && n;
      const what = (k) => (typeof D.PETS[k].need === 'number' ? tx('needLevels', { n: D.PETS[k].need }) : this.until(P, 'pet')), now = n && this.petNums(id, n), next = open && cost && this.petNums(id, n + 1), grow = Object.fromEntries(Object.keys(now || next || this.petNums(id, 1)).map((k) => { const a = now ? now[k] : '', b = next ? next[k] : ''; return [k, a === b || b === '' ? a || this.petNums(id, 1)[k] : `${a === '' ? '' : a + ' → '}<u>${b}</u>`]; }));
      return `<div class="tiles pets4">${Object.keys(D.PETS).map((k) => { const o = P.petOpen(k), v = P.petLv(k), can = o && P.petCost(k) && P.petCost(k) <= c; return `<button class="tile${k === id ? ' on' : ''}${o ? '' : ' shut'}${P.data.pet === k ? ' here' : ''}${lit === k ? ' new' : ''}" data-pet="${k}" aria-pressed="${k === id}"><img src="${icon('pet_' + k)}" alt=""><b>${D.PETS[k].name}</b><small>${o ? (v ? tx('petLv', { n: v }) : tx('new')) : what(k)}</small>${can ? '<i class="ripe">!</i>' : ''}</button>`; }).join('')}</div>
        <div class="about${n ? ' duo' : ''}"><div class="who">${medal('pet_' + id)}<div><strong>${T.name}</strong><small>${n ? this.row5(n) : ''}</small></div></div><p>${T.say}</p><div class="grow"><span>${tx('petDmg', { n: grow.n })}</span> <span>${PN.fill3(T.num, grow)}</span></div><ol class="five">${[[3, T.three], [5, PN.fill3(T.five, this.petNums(id, 5))], [1, PN.fill3(T.ult, this.petNums(id, Math.max(1, n)))]].map(([v, t]) => `<li class="${n >= v ? 'got' : n === v - 1 && n ? 'next' : ''}"><i>${v > 1 ? 'Lv' + v : tx('petUlt')}</i>${t}</li>`).join('')}</ol>${!open ? `<button class="go" disabled><span>${what(id)}</span></button>` : cost ? `<button class="go" data-feed="${id}"${c < cost ? ' disabled' : ''}>${price(cost, c, 'buyPet')}</button>` : `<button class="go" disabled><span>${tx('isMax')}</span></button>`}${n ? `<button class="flat" data-bring="${id}">${tx(here ? 'petRest' : 'bringPet')}</button>` : ''}</div>`;
    },
    /* The numbers of a beast that its page names. n: damage, a to d: what its own sentence asks for */
    petNums(id, lv) { const T = D.PETS[id], k = lv - 1, pc = (v) => Math.round(v * 100); return Object.assign({ n: T.dmg[k] }, { lion: () => ({ a: T.full[k] }), phoenix: () => ({ a: pc(T.rise[k]) }), tortoise: () => ({ b: T.grow[k], c: T.mend[k], d: T.join.dome[k] }), qilin: () => ({ a: pc(T.omen[k]) }) }[id]()); },
    /* What is left of the tree: a limb for each hero, one shown at a time */
    hall_forms(P, lit) {
      const T = D.TALENTS, X = PN.tree3, have = P.data.talents, H = this.shelf, l = H.limb, ids = X.of(l), mine = X.only(have, l), full = (k) => X.level(have, k) >= X.max(k), row = (r) => 100 - (r + 0.5) * 25; if (!ids.includes(H.node)) H.node = ids[0];
      const node = (k) => { const t = T[k], lv = X.level(have, k), why = P.barred(k), big = !!t.not; return `<button class="node ${why || 'ripe'}${lv ? ' lit' : ''}${big ? ' big' : ''}${H.node === k ? ' on' : ''}${lit === k ? ' new' : ''}" data-node="${k}" style="left:${t.x * 100}%;top:${row(t.row)}%" aria-pressed="${H.node === k}" aria-label="${tx('nodeLabel', { n: t.name, a: lv, b: X.max(k) })}"><span class="disc"><img src="${icon(k)}" alt=""></span><b>${t.name}</b>${big ? '' : `<small>${lv}/${X.max(k)}</small>`}</button>`; };
      const twig = (x0, y0, x1, y1, on) => `<path class="${on ? 'on' : ''}" d="M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}"/>`;
      const wood = `<div class="limb" style="--k:${D.LIMBS[l].color}"><svg class="twigs" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ids.flatMap((k) => (T[k].from || []).map((f) => twig(T[f].x * 100, row(T[f].row), T[k].x * 100, row(T[k].row), full(f) && have[k]))).join('')}</svg>${ids.map(node).join('')}</div>`;
      const k = H.node, t = T[k], lv = X.level(have, k), why = P.barred(k), cost = t.cost[lv], back = X.spent(mine), at = (v) => (v ? sum(t, v) : tx('none')), what = t.say || `${t.text} ${lv ? at(lv) : ''}${why === 'max' ? '' : `${lv ? ' → ' : ''}<u>${at(lv + 1)}</u>`}`, note = why === 'shut' ? tx('needFull', { n: X.parents(k).map((q) => T[q].name).join(tx('or')) }) : why === 'other' ? tx('pairOnly', { n: T[t.not].name }) : '';
      const act = why === 'max' ? `<button class="go" disabled><span>${tx('isMax')}</span></button>` : why === 'other' ? `<button class="go" data-trade="${k}"><span>${tx('swapIt')}</span></button>` : `<button class="go" data-buy="${k}"${why ? ' disabled' : ''}>${price(cost, why === 'shut' ? cost : P.data.coins, 'light')}</button>`;
      return `<div class="tree"><div class="whose" role="group">${Object.keys(D.LIMBS).sort((a) => (a === 'girl' ? -1 : 1)).map((k) => `<button class="${k === l ? 'on' : ''}" data-limb="${k}" aria-pressed="${k === l}" aria-label="${D.HEROES[k].name} ${D.LIMBS[k].name}"><img src="${icon(D.HEROES[k].pic)}" alt=""><span>${D.HEROES[k].name}</span></button>`).join('')}</div>${wood}</div><div class="about duo" style="--k:${D.LIMBS[l].color}"><div class="who">${medal(k)}<div><strong>${t.name}</strong><small>${lv}/${X.max(k)}</small></div></div><p>${what}</p><p class="bar2">${note}</p>${act}<button class="flat" data-act="regrow"${back ? '' : ' disabled'}>${back ? tx('regrowBack', { n: num(back) }) : tx('regrow')}</button></div>`;
    },

    /* ---- what has just opened ---- */
    openName: (k) => (w3('opens')[k] && w3('opens')[k].name) || (D.WEAPONS[k] && D.WEAPONS[k].name) || k,
    openPic: (k) => OPEN[k] || k,
    news(P, R) {
      const L = R.opened.map((k) => ({ pic: this.openPic(k), name: this.openName(k), text: w3('opens')[k].text })); for (const k of R.pets) L.push({ pic: 'pet_' + k, name: D.PETS[k].name, text: D.PETS[k].say });
      const small = [].concat(R.levels.map((n) => tx('o_level', { n })), R.string ? tx('o_tier', { n: R.string }) : [], R.maps.map((k) => tx('o_maps', { t: D.MAPS[k].name })), R.masks.map((k) => tx('o_masks', { t: D.MASKS[k].name })), R.endless ? tx('endless') : [], R.title ? tx('giftTitle', { n: w3('titles')[R.title] }) : []), t = P.tomorrow;
      $('.news').innerHTML = L.map((o) => `<div class="fresh">${medal(o.pic)}<div><small>${tx('tonight')}</small><b>${o.name}</b><span>${o.text}</span></div></div>`).join('') + (small.length ? `<p class="also">${tx('opened')}　${small.join(tx('comma'))}</p>` : '') + (t ? `<p class="soon">${tx('tomorrow')}　<img src="${icon(this.openPic(t))}" alt=""><b>${this.openName(t)}</b></p>` : '');
    }
  });
})();
