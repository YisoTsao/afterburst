/* Monsters. Distances are world units, speeds units per second. */
(function () {
  'use strict';
  globalThis.PN.FOES = {
    little: { hp: 1, r: 15, speed: 98, coin: 1, score: 10, hue: 0 },
    fat:    { hp: 4, r: 27, speed: 64, coin: 4, score: 40, hue: 1 },
    thief:  { hp: 1, r: 17, speed: 150, coin: 2, score: 25, hue: 2 },
    bull:   { hp: 2, r: 20, speed: 96, coin: 3, score: 30, hue: 3 },
    water:  { hp: 1, r: 17, speed: 88, coin: 2, score: 25, hue: 4 },
    boss:   { hp: 100, r: 46, speed: 105, coin: 0, score: 1500, hue: 5 }
  };
})();
