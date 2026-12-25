/* What a red envelope can hold. Spells cast themselves; rank 6 is the awakened form.
   Each table is indexed by rank - 1. Damage is before power, sizes before reach, cd in seconds. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.SPELLS = {
    rocket:   { cd: [0.8, 0.75, 0.7, 0.65, 0.6, 0.5], n: [2, 3, 4, 5, 6, 9], dmg: [15, 19, 24, 29, 35, 46], r: [30, 32, 34, 37, 41, 52] },
    sparkler: { n: [2, 3, 4, 5, 6, 8], dmg: [8, 10, 13, 16, 20, 27], r: [22, 23, 24, 25, 27, 32], orbit: [74, 82, 90, 98, 106, 122] },
    bee:      { cd: [1.7, 1.6, 1.5, 1.4, 1.3, 1.05], n: [7, 9, 12, 15, 19, 30], dmg: [11, 13, 16, 19, 23, 30], r: [11, 11, 12, 12, 13, 15] },
    thunder:  { cd: [2, 1.9, 1.75, 1.6, 1.45, 1.1], n: [1, 2, 2, 3, 3, 5], dmg: [24, 30, 38, 46, 56, 78], r: [105, 110, 116, 122, 130, 150], links: [6, 8, 10, 12, 15, 20] },
    bomb:     { cd: [2.3, 2.2, 2, 1.9, 1.7, 1.4], n: [1, 1, 2, 2, 3, 5], dmg: [32, 42, 48, 60, 72, 95], r: [62, 67, 72, 78, 84, 104] },
    fountain: { cd: [4.6, 4.4, 4.2, 4, 3.7, 3.2], n: [1, 2, 2, 3, 3, 5], dmg: [8, 9, 12, 14, 18, 24], r: [56, 60, 65, 70, 76, 92] },
    dragon:   { cd: [6.5, 6.2, 5.8, 5.4, 5, 4.2], n: [1, 1, 1, 2, 2, 3], dmg: [26, 34, 44, 50, 62, 84], r: [44, 48, 53, 56, 60, 72] },
    gong:     { cd: [3.2, 3, 2.8, 2.6, 2.4, 1.9], dmg: [13, 18, 24, 31, 40, 58], r: [120, 134, 148, 162, 178, 215] }
  };
  PN.PASSIVES = { power: 5, haste: 5, wide: 5, feet: 4, luck: 4, charm: 5, long: 4 };
  PN.SPELL_MAX = 6; PN.SPELL_SLOTS = 6;
})();
