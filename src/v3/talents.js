/* 劈哩啪年 V3: the wishing tree, what coins buy for good. One root, limbs that part, meet nowhere, and end in two big
   talents of which only one can hang at a time. Everything can be taken back for its full price, so trying is free.
   A limb with `who` belongs to one character: only that one sees it and only that one carries it into a night.
   To give another character a limb, add it to D.LIMBS and hang its nodes in D.TALENTS; the page needs no change. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3;

  D.LIMBS = {
    fire: { name: '火炮', color: '#ff6a4a' }, lamp: { name: '燈陣', color: '#ffc23d' }, calm: { name: '平安', color: '#5fce7c' },
    girl: { name: '法寶', color: '#ff93b4', who: 'girl' }, smith: { name: '打鐵', color: '#7fb4ff', who: 'smith' }
  };
  /* limb, x (0 to 1 across the limb), row (0 is lowest), cost: one price a level, from: any one of these full opens it,
     not: the other big one. each, text, unit, minus: a number that grows. say: a rule that is there or not. */
  const LOW = [60, 90, 120], MID = [120, 180, 240], HIGH = [250, 350], BIG = [600], L = 0.24, R = 0.76, C = 0.5;
  D.TALENTS = {
    root: { row: -1, name: '新年紅包', cost: [50], each: 0.1, text: '銅錢', unit: '%' },

    power: { limb: 'fire', x: C, row: 0, name: '火力全開', cost: LOW, each: 0.04, text: '主武器傷害', unit: '%' },
    gun: { limb: 'fire', x: L, row: 1, from: ['power'], name: '加料火藥', cost: MID, each: 0.12, text: '放炮傷害', unit: '%' },
    crit: { limb: 'fire', x: R, row: 1, from: ['power'], name: '眼明手快', cost: MID, each: 0.02, text: '暴擊率', unit: '%' },
    king: { limb: 'fire', x: L, row: 2, from: ['gun'], name: '鎮獸王', cost: HIGH, each: 0.08, text: '對巨獸與年獸王傷害', unit: '%' },
    heavy: { limb: 'fire', x: R, row: 2, from: ['crit'], name: '重擊', cost: HIGH, each: 0.15, text: '暴擊傷害', unit: '%' },
    twin: { limb: 'fire', x: L, row: 3, from: ['king'], not: 'bloom', name: '雙響炮', cost: BIG, say: '放炮後緊接著再放一炮，第二炮有 60% 傷害' },
    bloom: { limb: 'fire', x: R, row: 3, from: ['heavy'], not: 'twin', name: '滿地紅', cost: BIG, say: '暴擊打倒的年獸會炸開，波及旁邊的同伴' },

    wick: { limb: 'lamp', x: C, row: 0, name: '長明燈芯', cost: LOW, each: 1, text: '點燈倒數', unit: ' 秒' },
    oil: { limb: 'lamp', x: L, row: 1, from: ['wick'], name: '添燈油', cost: MID, each: 4, text: '燈陣經驗', unit: '' },
    heat: { limb: 'lamp', x: R, row: 1, from: ['wick'], name: '旺火', cost: MID, each: 5, text: '燈陣大招能量', unit: '' },
    far: { limb: 'lamp', x: L, row: 2, from: ['oil'], name: '伸手點燈', cost: HIGH, each: 7, text: '點燈距離', unit: '' },
    spin: { limb: 'lamp', x: R, row: 2, from: ['heat'], name: '轉走馬燈', cost: HIGH, each: 1, text: '漩渦冷卻', unit: ' 秒', minus: true },
    kindle: { limb: 'lamp', x: L, row: 3, from: ['far'], not: 'echo', name: '先點一盞', cost: BIG, say: '每組燈一出現，最遠的那盞已經亮著，只要再碰兩盞' },
    echo: { limb: 'lamp', x: R, row: 3, from: ['spin'], not: 'kindle', name: '回馬炮', cost: BIG, say: '燈陣炸完一秒後，同一塊地再炸一次' },

    peach: { limb: 'calm', x: C, row: 0, name: '長壽桃', cost: LOW, each: 8, text: '生命上限', unit: '' },
    guard: { limb: 'calm', x: L, row: 1, from: ['peach'], name: '護身符', cost: MID, each: 0.03, text: '受到的傷害', unit: '%', minus: true },
    pace: { limb: 'calm', x: R, row: 1, from: ['peach'], name: '身輕如燕', cost: MID, each: 0.03, text: '移動速度', unit: '%' },
    mend: { limb: 'calm', x: L, row: 2, from: ['guard'], name: '年糕補氣', cost: HIGH, each: 4, text: '每波開始回復生命', unit: '' },
    dash: { limb: 'calm', x: R, row: 2, from: ['pace'], name: '快步', cost: HIGH, each: 0.3, text: '衝刺冷卻', unit: ' 秒', minus: true },
    again: { limb: 'calm', x: L, row: 3, from: ['mend'], not: 'trail', name: '歲歲平安', cost: BIG, say: '每局一次，倒下時立刻站起來，回復 40% 生命並震開四周' },
    trail: { limb: 'calm', x: R, row: 3, from: ['dash'], not: 'again', name: '踏火而行', cost: BIG, say: '衝刺會在身後留下一條火路，持續燒二秒' },

    bless: { limb: 'girl', x: C, row: 0, name: '開光', cost: LOW, each: 0.03, text: '法寶範圍', unit: '%' },
    quick: { limb: 'girl', x: L, row: 1, from: ['bless'], name: '勤練', cost: MID, each: 0.02, text: '法寶與放炮冷卻', unit: '%', minus: true },
    helper: { limb: 'girl', x: R, row: 1, from: ['bless'], name: '好幫手', cost: MID, each: 0.06, text: '副武器傷害', unit: '%' },
    early: { limb: 'girl', x: L, row: 2, from: ['quick'], name: '早開竅', cost: HIGH, each: 1, text: '法寶進化等級', unit: ' 級', minus: true },
    redraw: { limb: 'girl', x: R, row: 2, from: ['helper'], name: '手氣好', cost: HIGH, each: 1, text: '升級重抽', unit: ' 次' },
    dawn: { limb: 'girl', x: L, row: 3, from: ['early'], not: 'bees', name: '天生神力', cost: BIG, get say() { return `大招提早到 ${D.WAKE - D.PERK.dawn} 級覺醒`; } },
    bees: { limb: 'girl', x: R, row: 3, from: ['redraw'], not: 'dawn', name: '帶蜂炮出門', cost: BIG, say: '每局開始就帶著副武器蜂炮，而且不佔欄位' },

    coal: { limb: 'smith', x: C, row: 0, name: '旺爐', cost: LOW, each: 0.8, text: '鐵水停留時間', unit: ' 秒' },
    steel: { limb: 'smith', x: L, row: 1, from: ['coal'], name: '百鍊鋼', cost: MID, each: 0.05, text: '砸地範圍', unit: '%' },
    spark: { limb: 'smith', x: R, row: 1, from: ['coal'], name: '火候', cost: MID, each: 0.08, text: '鐵花傷害', unit: '%' },
    tempo: { limb: 'smith', x: L, row: 2, from: ['steel'], name: '趁熱打鐵', cost: HIGH, each: 0.03, text: '出招間隔', unit: '%', minus: true },
    daze: { limb: 'smith', x: R, row: 2, from: ['spark'], name: '千斤砧', cost: HIGH, each: 0.3, text: '落鐵砧暈眩', unit: ' 秒' },
    encore: { limb: 'smith', x: L, row: 3, from: ['tempo'], not: 'steps', name: '回馬錘', cost: BIG, say: '第三錘砸地後，同一塊地馬上再震一次，有 60% 傷害，剛留下的鐵水也會炸開' },
    steps: { limb: 'smith', x: R, row: 3, from: ['daze'], not: 'encore', name: '步步生花', cost: BIG, say: '走動時，腳下每 1.2 秒滴下一灘鐵水' }
  };
  D.PERK = { twin: { wait: 0.24, k: 0.6 }, bloom: { r: 36, dmg: 14 }, echo: { wait: 1, k: 0.6 }, again: { hp: 0.4, inv: 2, r: 150, dmg: 60, push: 70 }, trail: { n: 5, r: 24 }, dawn: 2, encore: { wait: 0.32, k: 0.6 }, steps: { every: 1.2 } };
  const T = D.TALENTS;

  /* ---- the rules of buying ---- `have` is { id: level }; nothing here keeps anything */
  const tree = PN.tree3 = {
    max: (id) => T[id].cost.length,
    level: (have, id) => have[id] || 0,
    limbs: (who) => Object.keys(D.LIMBS).filter((k) => !D.LIMBS[k].who || D.LIMBS[k].who === who),
    of: (limb) => Object.keys(T).filter((k) => T[k].limb === limb),
    parents: (id) => T[id].from || (id === 'root' ? [] : ['root']),
    opened(have, id) { const up = this.parents(id); return !up.length || up.some((k) => (have[k] || 0) >= this.max(k)); },
    /* '' when it can be bought now, otherwise what is in the way: max, shut, other (the other big one hangs), poor */
    barred(have, id, coins) { const lv = have[id] || 0; return lv >= this.max(id) ? 'max' : !this.opened(have, id) ? 'shut' : T[id].not && have[T[id].not] ? 'other' : coins < T[id].cost[lv] ? 'poor' : ''; },
    spent(have) { let n = 0; for (const k in have) if (T[k]) for (let i = 0; i < have[k]; i++) n += T[k].cost[i]; return n; },
    /* What one character carries into a night */
    carried(have, who) { const out = {}; for (const k in have || {}) { const t = T[k], limb = t && t.limb && D.LIMBS[t.limb]; if (t && have[k] > 0 && !(limb && limb.who && limb.who !== who)) out[k] = have[k]; } return out; },
    /* A saved tree put right: known names, whole levels, nothing without what it hangs from, never both big ones */
    sound(from) { const out = {}; for (const k in T) { const v = Math.min(this.max(k), Math.floor(+(from || {})[k])); if (v > 0 && this.opened(out, k) && !(T[k].not && out[T[k].not])) out[k] = v; } return out; }
  };
  /* The nine talents of the first V3 and of V2, for giving their price back */
  tree.OLD = ['power', 'crit', 'king', 'peach', 'guard', 'mend', 'pace', 'reach', 'dash']; tree.OLD_COST = [100, 200, 300, 500, 800];

  /* ---- what they do in a night ---- */
  PN.mix3({
    gift(id) { return (this.gifts[id] || 0) * T[id].each; },
    perk(id) { return !!this.gifts[id]; },
    get vortexWait() { return D.VORTEX.cd - this.gift('spin'); },
    get lampR() { return D.LAMP.r + this.gift('far'); },
    get evolveAt() { return D.EVOLVE - this.gift('early'); },
    get wakeAt() { return D.WAKE - (this.perk('dawn') ? D.PERK.dawn : 0); },
    after(sec, run) { this.later.push({ at: this.t + sec, run }); },
    /* 滿地紅: a beast felled by a critical blow bursts a moment later, and that burst starts no other */
    bloom(e) { const P = D.PERK.bloom, x = e.x, y = e.y; this.after(0.07, () => { this.ev('burst', { x, y, r: P.r, small: true }); for (const q of this.around(x, y, P.r).slice()) this.hurtFoe(q, P.dmg, false, 'bloom'); }); },
    /* 回馬炮: the same ground once more */
    echoLamps(g) {
      const P = g.pts, E = D.PERK.echo, x = (P[0].x + P[1].x + P[2].x) / 3, y = (P[0].y + P[1].y + P[2].y) / 3;
      this.after(E.wait, () => { this.ev('echo', { x, y, pts: P }); for (const e of this.foes.slice()) if (!e.dead && PN.within3(P, e.x, e.y)) this.hurtFoe(e, e.max * D.LAMP.cut[e.type] * E.k, false, 'lamp', true); });
    },
    /* 歲歲平安: once a night she stands up again */
    standUp() {
      if (this.stood || !this.perk('again')) return false; const p = this.p, A = D.PERK.again; this.stood = true; p.hp = Math.round(p.max * A.hp); p.inv = A.inv; this.ev('again', { x: p.x, y: p.y, r: A.r });
      this.after(0, () => { for (const e of this.around(p.x, p.y, A.r).slice()) if (!this.hurtFoe(e, A.dmg, false, 'again')) this.push(e, e.x - p.x, e.y - p.y, A.push); }); return true;
    },
    /* 踏火而行 */
    trail(x0, y0, x1, y1) { const Q = D.PERK.trail; for (let i = 0; i < Q.n; i++) { const u = i / (Q.n - 1); this.patches.push({ x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, t: -0.04 * i, r: Q.r, by: 'trail' }); } }
  }, 'talents.js');
})();
