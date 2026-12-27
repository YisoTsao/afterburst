/* Monsters at level 1. Distances are world units, speeds units per second. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.FOES = {
    little: { hp: 14, r: 12, speed: 52, xp: 1, hit: 7, score: 10, hue: 0 },
    quick:  { hp: 10, r: 12, speed: 96, xp: 1, hit: 7, score: 15, hue: 2 },
    bull:   { hp: 40, r: 17, speed: 58, xp: 3, hit: 10, score: 30, hue: 3 },
    water:  { hp: 26, r: 14, speed: 50, xp: 3, hit: 8, score: 30, hue: 4 },
    bang:   { hp: 18, r: 13, speed: 60, xp: 2, hit: 8, score: 25, hue: 1 },     // blows up when it falls
    drum:   { hp: 95, r: 19, speed: 46, xp: 6, hit: 8, score: 80, hue: 5 },      // hurries everyone near it
    thief:  { hp: 260, r: 19, speed: 60, xp: 30, hit: 7, score: 900, hue: 5 },   // runs off with gold
    fat:    { hp: 170, r: 25, speed: 38, xp: 12, hit: 12, score: 120, hue: 1 },
    giant:  { hp: 1500, r: 50, speed: 46, xp: 60, hit: 18, score: 1500, hue: 1 },
    boss:   { hp: 9600, r: 46, speed: 95, xp: 0, hit: 20, score: 5000, hue: 5 }
  };
  /* How much tougher a monster of level n is */
  PN.foeHp = (n) => 5 * (1 + 0.38 * (n - 1) + 0.03 * (n - 1) * (n - 1));
  PN.foeHit = (n) => 1 + 0.05 * (n - 1) + 0.004 * Math.max(0, n - 18) ** 2; // the tail only matters in endless
})();
