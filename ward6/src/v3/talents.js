/* 劈哩啪年 V3: the wishing tree, what coins buy for good. One root, limbs that part, meet nowhere, and end in two big
   talents of which only one can hang at a time. Everything can be taken back for its full price, so trying is free.
   A limb with `who` belongs to one character: only that one sees it and only that one carries it into a night.
   To give another character a limb, add it to D.LIMBS and hang its nodes in D.TALENTS; the page needs no change. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3;

  D.LIMBS = {
    fire: { color: '#ff6a4a' }, lamp: { color: '#ffc23d' }, calm: { color: '#5fce7c' },
    girl: { color: '#ff93b4', who: 'girl' }, smith: { color: '#7fb4ff', who: 'smith' }
  };
  /* limb, x (0 to 1 across the limb), row (0 is lowest), cost: one price a level, from: any one of these full opens it,
     not: the other big one. each, text, unit, minus: a number that grows. say: a rule that is there or not. */
  const LOW = [60, 90, 120], MID = [120, 180, 240], HIGH = [250, 350], BIG = [600], L = 0.24, R = 0.76, C = 0.5;
  D.TALENTS = {
    root: { row: -1, cost: [50], each: 0.1, unit: '%' },

    power: { limb: 'fire', x: C, row: 0, cost: LOW, each: 0.04, unit: '%' },
    gun: { limb: 'fire', x: L, row: 1, from: ['power'], cost: MID, each: 0.12, unit: '%' },
    crit: { limb: 'fire', x: R, row: 1, from: ['power'], cost: MID, each: 0.02, unit: '%' },
    king: { limb: 'fire', x: L, row: 2, from: ['gun'], cost: HIGH, each: 0.08, unit: '%' },
    heavy: { limb: 'fire', x: R, row: 2, from: ['crit'], cost: HIGH, each: 0.15, unit: '%' },
    twin: { limb: 'fire', x: L, row: 3, from: ['king'], not: 'bloom', cost: BIG, big: true },
    bloom: { limb: 'fire', x: R, row: 3, from: ['heavy'], not: 'twin', cost: BIG, big: true },

    wick: { limb: 'lamp', x: C, row: 0, cost: LOW, each: 1 },
    oil: { limb: 'lamp', x: L, row: 1, from: ['wick'], cost: MID, each: 4, unit: '' },
    heat: { limb: 'lamp', x: R, row: 1, from: ['wick'], cost: MID, each: 5, unit: '' },
    far: { limb: 'lamp', x: L, row: 2, from: ['oil'], cost: HIGH, each: 7, unit: '' },
    spin: { limb: 'lamp', x: R, row: 2, from: ['heat'], cost: HIGH, each: 1, minus: true },
    kindle: { limb: 'lamp', x: L, row: 3, from: ['far'], not: 'echo', cost: BIG, big: true },
    echo: { limb: 'lamp', x: R, row: 3, from: ['spin'], not: 'kindle', cost: BIG, big: true },

    peach: { limb: 'calm', x: C, row: 0, cost: LOW, each: 8, unit: '' },
    guard: { limb: 'calm', x: L, row: 1, from: ['peach'], cost: MID, each: 0.03, unit: '%', minus: true },
    pace: { limb: 'calm', x: R, row: 1, from: ['peach'], cost: MID, each: 0.03, unit: '%' },
    mend: { limb: 'calm', x: L, row: 2, from: ['guard'], cost: HIGH, each: 4, unit: '' },
    dash: { limb: 'calm', x: R, row: 2, from: ['pace'], cost: HIGH, each: 0.3, minus: true },
    again: { limb: 'calm', x: L, row: 3, from: ['mend'], not: 'trail', cost: BIG, big: true },
    trail: { limb: 'calm', x: R, row: 3, from: ['dash'], not: 'again', cost: BIG, big: true },

    bless: { limb: 'girl', x: C, row: 0, cost: LOW, each: 0.03, unit: '%' },
    quick: { limb: 'girl', x: L, row: 1, from: ['bless'], cost: MID, each: 0.02, unit: '%', minus: true },
    helper: { limb: 'girl', x: R, row: 1, from: ['bless'], cost: MID, each: 0.06, unit: '%' },
    early: { limb: 'girl', x: L, row: 2, from: ['quick'], cost: HIGH, each: 1, minus: true },
    redraw: { limb: 'girl', x: R, row: 2, from: ['helper'], cost: HIGH, each: 1 },
    dawn: { limb: 'girl', x: L, row: 3, from: ['early'], not: 'bees', cost: BIG, big: true },
    bees: { limb: 'girl', x: R, row: 3, from: ['redraw'], not: 'dawn', cost: BIG, big: true },

    coal: { limb: 'smith', x: C, row: 0, cost: LOW, each: 0.8 },
    steel: { limb: 'smith', x: L, row: 1, from: ['coal'], cost: MID, each: 0.05, unit: '%' },
    spark: { limb: 'smith', x: R, row: 1, from: ['coal'], cost: MID, each: 0.08, unit: '%' },
    tempo: { limb: 'smith', x: L, row: 2, from: ['steel'], cost: HIGH, each: 0.03, unit: '%', minus: true },
    daze: { limb: 'smith', x: R, row: 2, from: ['spark'], cost: HIGH, each: 0.3 },
    encore: { limb: 'smith', x: L, row: 3, from: ['tempo'], not: 'steps', cost: BIG, big: true },
    steps: { limb: 'smith', x: R, row: 3, from: ['daze'], not: 'encore', cost: BIG, big: true }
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
