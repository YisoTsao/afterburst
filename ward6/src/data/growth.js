/* What lasts between nights: her training, her beasts and her clothes, all bought with lucky money.
   PN.meta turns the saved choices into the numbers a night starts with. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  /* step: what one level adds. shown: how the shop writes it */
  PN.TRACKS = {
    hp:    { step: 12, shown: (k) => '+' + k * 12 },
    dmg:   { step: 0.05, shown: (k) => '+' + k * 5 + '%' },
    quick: { step: 0.03, shown: (k) => '-' + k * 3 + '%' },
    ult:   { step: 0.04, shown: (k) => '-' + k * 4 + '%' },
    feet:  { step: 0.02, shown: (k) => '+' + k * 2 + '%' },
    purse: { step: 0.1, shown: (k) => '+' + k * 10 + '%' }
  };
  PN.TRACK_MAX = 8; PN.PET_MAX = 10;
  PN.trackCost = (k) => 40 + 40 * k;
  PN.petCost = (k) => 40 + 40 * (k - 1);
  /* need: the stage whose first clear brings the beast home */
  PN.PETS = { lion: {}, phoenix: { need: 's1' }, tortoise: { need: 's2' }, qilin: { need: 'cai' } };
  /* A beast changes shape at levels 5 and 10 */
  PN.petForm = (k) => (k >= PN.PET_MAX ? 2 : k >= 5 ? 1 : 0);
  /* perk: one small bonus each. fire: the colour of her wheel's flames */
  PN.OUTFITS = {
    red:       { cost: 0, perk: { hp: 10 }, fire: [1, 0.42, 0.08] },
    lion:      { cost: 200, perk: { pet: 0.2 }, fire: [1, 0.6, 0.1] },
    porcelain: { cost: 300, perk: { wide: 0.05 }, fire: [0.25, 0.55, 1] },
    rabbit:    { cost: 400, perk: { speed: 0.05 }, fire: [1, 0.4, 0.7] },
    wuxia:     { cost: 500, perk: { dash: 0.2 }, fire: [0.2, 0.95, 0.6] },
    caishen:   { cost: 700, perk: { purse: 0.2 }, fire: [1, 0.75, 0.15] },
    crown:     { cost: 1000, perk: { ult: 0.12 }, fire: [0.8, 0.35, 1] }
  };
  PN.meta = (d) => {
    const k = (id) => (d.tracks[id] || 0) * PN.TRACKS[id].step, q = PN.OUTFITS[d.outfit] ? PN.OUTFITS[d.outfit].perk : {}, lv = d.pets[d.pet] || 0;
    return { hp: k('hp') + (q.hp || 0), power: 1 + k('dmg'), haste: 1 - k('quick'), charge: (1 - k('ult')) * (1 - (q.ult || 0)), speed: (1 + k('feet')) * (1 + (q.speed || 0)), purse: 1 + k('purse') + (q.purse || 0), wide: 1 + (q.wide || 0), dash: 1 - (q.dash || 0), petPower: 1 + (q.pet || 0), pet: lv ? { id: d.pet, lv } : null };
  };
  /* Lucky money for a night. Losing still pays for the beasts that fell. */
  PN.earn = (S, newSeals) => {
    const i = PN.STAGES.indexOf(S.stage), won = S.state === 'won';
    return Math.round((S.kills / 100 + S.purse + (won ? 90 + 30 * i : 0) + (S.stage.endless ? (S.round - 1) * 40 : 0)) * S.meta.purse) + (newSeals || 0) * 50;
  };
  /* What the shop buttons do. Returns true when something changed. */
  PN.buy = (d, kind, id) => {
    const pay = (n) => { if (d.money < n) return false; d.money -= n; return true; };
    if (kind === 'track') { const k = d.tracks[id] || 0; if (!PN.TRACKS[id] || k >= PN.TRACK_MAX || !pay(PN.trackCost(k))) return false; d.tracks[id] = k + 1; return true; }
    if (kind === 'pet') { const k = d.pets[id] || 0; if (!k || k >= PN.PET_MAX || !pay(PN.petCost(k))) return false; d.pets[id] = k + 1; return true; }
    if (kind === 'call') { if (!d.pets[id] || d.pet === id) return false; d.pet = id; return true; }
    if (kind === 'wear') { const o = PN.OUTFITS[id]; if (!o || d.outfit === id) return false; if (!d.outfits[id]) { if (!pay(o.cost)) return false; d.outfits[id] = true; } d.outfit = id; return true; }
    return false;
  };
  /* Is there anything she could afford to improve right now? */
  PN.canBuy = (d) => Object.keys(PN.TRACKS).some((id) => (d.tracks[id] || 0) < PN.TRACK_MAX && d.money >= PN.trackCost(d.tracks[id] || 0)) || Object.keys(d.pets).some((id) => d.pets[id] < PN.PET_MAX && d.money >= PN.petCost(d.pets[id]));
})();
