/* 劈哩啪年 V3: the balance sheet. Whatever makes one hero's night harder than the other's is set here and measured by tests/v3fair.js.
   Change a number, run `npm run fair`, and keep it only if the gap stays inside D.BALANCE.band. tests/fair.test.js guards the sheet itself. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3;
  D.BALANCE = {
    /* What each hero has of the quantities in D.MODS (keep.js), on top of everything else. 1 is left out. */
    hero: { girl: {}, boy: { hurt: 1.15 } },
    /* What the heroes do with the same two keys, side by side: her landing and the end of her whirl (mei.js), his are D.CLOUD and D.PILLAR (boy.js) */
    land: { r: 72, dmg: 30, push: 46 }, whirl: { dmg: 90, stun: 0.9 },
    /* What somebody has bought by the time they get to each of the five levels of a street. The measuring plays with this.
       limb: coins put into the hero's own limb. */
    road: { drill: [0, 5, 8, 10, 12], stars: [0, 1, 2, 3, 4], limb: [0, 0, 800, 1700, 2600], pet: [0, 0, 0, 1, 3], room: [3, 4, 5, 5, 5] },
    /* How far apart the ways of setting out may be over all levels: nights won (share), and health lost a minute (times) */
    band: { won: 0.15, bled: 1.5 }
  };
  const plain = PN.mods3;
  PN.mods3 = (o) => { const m = plain(o), H = D.BALANCE.hero[o.who]; for (const k in H) m[k] *= H[k]; return m; };
})();
