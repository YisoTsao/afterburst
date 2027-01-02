/* 劈哩啪年 V3: what coins buy for good, apart from stars and beasts (D.STAR, D.PETS).
   Practice is one road of twelve steps, walked in order and by both heroes; every step can be seen in a night.
   Each hero has a limb of their own; hers is in mei.js. His is the drill book: seven nodes, two big ones of which only one can hang at a time. (It was the smith's before
   2027-01-02; the names of the nodes are still his, so that saves keep what was bought.)
   To give another character a limb, add it to D.LIMBS and hang its nodes in D.TALENTS; the page needs no change. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3;

  /* id: what `trained` is asked for, v: the number it brings, where it is one. Each costs 200 more than the last. */
  D.DRILL = [
    { id: 'card' }, { id: 'hp1', v: 20 }, { id: 'lv2' }, { id: 'twin' }, { id: 'dash2' }, { id: 'hp2', v: 20 },
    { id: 'lv3' }, { id: 'whirl', v: 0.25 }, { id: 'half' }, { id: 'again' }, { id: 'two' }, { id: 'ult2' }
  ].map((s, i) => Object.assign(s, { cost: 300 + 200 * i }));
  const STEP = Object.fromEntries(D.DRILL.map((s, i) => [s.id, i]));

  D.LIMBS = { boy: { color: '#7fb4ff', who: 'boy' } };
  /* limb, x (0 to 1 across the limb), row (0 is lowest), cost: one price a level, from: any one of these full opens it,
     not: the other big one. each, text, unit, minus: a number that grows. say: a rule that is there or not. */
  const LOW = [60, 90, 120], MID = [120, 180, 240], HIGH = [250, 350], BIG = [600], L = 0.24, R = 0.76, C = 0.5;
  D.TALENTS = {
    coal: { limb: 'boy', x: C, row: 0, cost: LOW, each: 0.06, unit: '%' },
    steel: { limb: 'boy', x: L, row: 1, from: ['coal'], cost: MID, each: 0.05, unit: '%' },
    spark: { limb: 'boy', x: R, row: 1, from: ['coal'], cost: MID, each: 0.08, unit: '%' },
    tempo: { limb: 'boy', x: L, row: 2, from: ['steel'], cost: HIGH, each: 0.03, unit: '%', minus: true },
    daze: { limb: 'boy', x: R, row: 2, from: ['spark'], cost: HIGH, each: 0.3 },
    encore: { limb: 'boy', x: L, row: 3, from: ['tempo'], not: 'steps', cost: BIG, big: true },
    steps: { limb: 'boy', x: R, row: 3, from: ['daze'], not: 'encore', cost: BIG, big: true }
  };
  D.PERK = { twin: { wait: 0.24, k: 0.6 }, again: { hp: 0.4, inv: 2, r: 150, dmg: 60, push: 70 }, encore: { wait: 0.32, k: 0.6 }, steps: { every: 1.2, r: 46 } };
  const T = D.TALENTS;

  /* ---- the rules of buying ---- `have` is { id: level }; nothing here keeps anything */
  const tree = PN.tree3 = {
    max: (id) => T[id].cost.length,
    level: (have, id) => have[id] || 0,
    limbs: (who) => Object.keys(D.LIMBS).filter((k) => !D.LIMBS[k].who || D.LIMBS[k].who === who),
    of: (limb) => Object.keys(T).filter((k) => T[k].limb === limb),
    only: (have, limb) => Object.fromEntries(Object.keys(have).filter((k) => T[k] && T[k].limb === limb).map((k) => [k, have[k]])),
    parents: (id) => T[id].from || [],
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
  /* And what the tree that came after them cost, all of it but the limb of the second hero */
  tree.GONE = { root: [50] };
  for (const [ids, cost] of [[['power', 'wick', 'peach', 'bless'], LOW], [['gun', 'crit', 'oil', 'heat', 'guard', 'pace', 'quick', 'helper'], MID], [['king', 'heavy', 'far', 'spin', 'mend', 'dash', 'early', 'redraw'], HIGH], [['twin', 'bloom', 'kindle', 'echo', 'again', 'trail', 'dawn', 'bees'], BIG]]) for (const k of ids) tree.GONE[k] = cost;

  /* ---- what they do in a night ---- */
  PN.mix3({
    /* A step of practice: 0 while it has not been taken, otherwise its number */
    trained(id) { return this.drill > STEP[id] ? D.DRILL[STEP[id]].v || 1 : 0; },
    gift(id) { return (this.gifts[id] || 0) * T[id].each; },
    perk(id) { return !!this.gifts[id]; },
    get vortexWait() { return D.VORTEX.cd; },
    get lampR() { return D.LAMP.r; },
    get evolveAt() { return D.EVOLVE; },
    get wakeAt() { return D.WAKE; },
    after(sec, run) { this.later.push({ at: this.t + sec, run }); },
    /* Two weapons from the start: the second is any of those she could find on the way */
    startTwo() {
      if (!this.trained('two')) return; const L = Object.keys(D.WEAPONS).filter((k) => k !== this.main.id && D.mayHold(this.who, k) && (!this.owned || this.owned.includes(k))); if (L.length) this.gain(L[this.rngDraw.int(L.length)]);
    },
    /* 歲歲平安: once a night she stands up again */
    standUp() {
      if (this.stood || !this.trained('again')) return false; const p = this.p, A = D.PERK.again; this.stood = true; p.hp = Math.round(p.max * A.hp); p.inv = A.inv; this.ev('again', { x: p.x, y: p.y, r: A.r });
      this.after(0, () => { for (const e of this.around(p.x, p.y, A.r).slice()) if (!this.hurtFoe(e, A.dmg, false, 'again')) this.push(e, e.x - p.x, e.y - p.y, A.push); }); return true;
    }
  }, 'talents.js');
})();
