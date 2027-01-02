/* 劈哩啪年 V3: what 小梅 (the girl, `girl` in the rules) does by her own hand. Until 2027-01-02 her dash and her whirl only moved things,
   while those of 小龍 struck, stunned and pushed; the pictures showed a bang at the end of both, but nobody was hurt by it. Now they are.
     衝刺 key   she lands with a bang: strikes and pushes back whoever stands there
     漩渦       once it has drawn them in, it goes off: strikes and stuns
   And her own limb of talents (花火譜), seven nodes at the price of his. Numbers: D.BALANCE in balance.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, B = D.BALANCE, LOW = [60, 90, 120], MID = [120, 180, 240], HIGH = [250, 350], BIG = [600], L = 0.24, R = 0.76, C = 0.5;
  D.LIMBS.girl = { color: '#ffb13d', who: 'girl' };
  Object.assign(D.TALENTS, {
    petal: { limb: 'girl', x: C, row: 0, cost: LOW, each: 0.08, unit: '%' },
    sleeve: { limb: 'girl', x: L, row: 1, from: ['petal'], cost: MID, each: 0.05, unit: '%' },
    powder: { limb: 'girl', x: R, row: 1, from: ['petal'], cost: MID, each: 0.08, unit: '%' },
    chant: { limb: 'girl', x: L, row: 2, from: ['sleeve'], cost: HIGH, each: 0.03, unit: '%', minus: true },
    hush: { limb: 'girl', x: R, row: 2, from: ['powder'], cost: HIGH, each: 0.3 },
    double: { limb: 'girl', x: L, row: 3, from: ['chant'], not: 'sparks', cost: BIG, big: true },
    sparks: { limb: 'girl', x: R, row: 3, from: ['hush'], not: 'double', cost: BIG, big: true }
  });
  Object.assign(D.PERK, { double: { wait: 0.4, k: 0.6 }, sparks: { every: 1.2, r: 50, dmg: 16 } });

  PN.mix3({
    /* A bang of her own: everybody in it is struck, and then pushed or stunned. Strong ones are not stunned. */
    bang(x, y, r, dmg, by, push, stun) {
      r *= this.wide * (1 + this.gift('petal')); for (const e of this.around(x, y, r).slice()) { if (this.hurtFoe(e, dmg, true, by)) continue; if (push) this.push(e, e.x - x, e.y - y, push); if (stun && !this.strong(e)) this.slow(e, 0, stun); } return r;
    },
    landGirl() { const p = this.p, T = B.land, r = this.bang(p.x, p.y, T.r, T.dmg, 'dash', T.push, 0); this.ev('burst', { x: p.x, y: p.y, r, small: true }); },
    endWhirl(w) { const T = B.whirl, r = this.bang(w.x, w.y, w.r, T.dmg, 'vortex', 0, T.stun + this.gift('hush')); this.ev('burst', { x: w.x, y: w.y, r, kind: 'whirl' }); },
    stepGirl(dt) {
      const p = this.p, T = D.PERK.sparks; if (!this.perk('sparks') || !p.moving || (this.sparkT = (this.sparkT || 0) + dt) < T.every) return;
      this.sparkT = 0; const r = this.bang(p.x, p.y, T.r, T.dmg, 'dash', 14, 0); this.ev('burst', { x: p.x, y: p.y, r, small: true });
    }
  }, 'mei.js');
})();
