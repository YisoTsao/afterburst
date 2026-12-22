/* Foe stats. r and speed are world units (window radius = 322). */
(function () {
  'use strict';
  const AB = globalThis.AB;
  AB.FOES = {
    husk:    { hp: 3,  r: 23, speed: 38, score: 100, drops: 11 },
    dart:    { hp: 1,  r: 18, speed: 78, score: 80,  drops: 7 },
    moth:    { hp: 2,  r: 21, speed: 66, score: 120, drops: 9 },
    bulwark: { hp: 15, r: 38, speed: 23, score: 300, drops: 24 },
    mirror:  { hp: 9,  r: 28, speed: 32, score: 350, drops: 20 },
    needle:  { hp: 1,  r: 14, speed: 112, score: 60, drops: 4 },
    queen:   { hp: 1700, r: 52, speed: 62, score: 5000, drops: 90, boss: true },
    prism:   { hp: 1350, r: 50, speed: 30, score: 6000, drops: 90, boss: true },
    eclipse: { hp: 1000, r: 58, speed: 11, score: 8000, drops: 110, boss: true }
  };
  AB.CODEX_ORDER = ['husk', 'dart', 'moth', 'bulwark', 'mirror', 'needle', 'queen', 'prism', 'eclipse'];
})();
