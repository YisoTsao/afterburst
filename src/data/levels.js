/* Campaign: 3 chapters x 4 levels, plus endless.
   A phrase is a list of groups [type, count, formation, colour(r/g/b/*), delay s, elite?].
   Phrases play in order; when they run out the director repeats from `loop`, a little bigger each time. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  const L = AB.LEVELS = [
    { id: '1-1', ch: 1, charge: 1, coreEvery: 5.5, tutorial: true, drafts: [0.5], star: ['combo', 8],
      phrases: [[['husk', 4, 'arc', 'g']], [['husk', 5, 'arc', 'b']], [['husk', 3, 'arc', 'r'], ['husk', 3, 'arc', 'g', 3]], [['husk', 7, 'arc', '*']]], loop: 2 },
    { id: '1-2', ch: 1, charge: 1.35, coreEvery: 6, teach: 'colors', drafts: [0.3, 0.65], star: ['combo', 12],
      phrases: [[['husk', 5, 'arc', 'r']], [['dart', 5, 'column', 'b']], [['husk', 5, 'arc', 'g'], ['dart', 4, 'column', 'b', 4]], [['dart', 6, 'pincer', 'r'], ['husk', 5, 'arc', 'b', 5]]], loop: 1 },
    { id: '1-3', ch: 1, charge: 1.4, coreEvery: 6, teach: 'moth', drafts: [0.25, 0.6], star: ['tuned', 12],
      phrases: [[['husk', 5, 'arc', 'b'], ['moth', 2, 'swarm', 'g', 4]], [['moth', 4, 'pincer', 'r'], ['husk', 4, 'arc', 'g', 3]], [['dart', 6, 'column', 'b'], ['moth', 3, 'swarm', 'g', 2]], [['husk', 8, 'ring', '*'], ['moth', 3, 'swarm', 'r', 5], ['husk', 1, 'arc', 'g', 6, true]]], loop: 1 },
    { id: '1-4', ch: 1, charge: 1, coreEvery: 5, teach: 'herd', boss: 'queen', bossAt: 1, drafts: [0.3, 0.7], star: ['combo', 12],
      phrases: [[['husk', 6, 'arc', 'g'], ['moth', 2, 'swarm', 'b', 3]], [['husk', 5, 'arc', '*']], [['dart', 5, 'column', 'r']], [['husk', 6, 'pincer', 'b']]], loop: 1 },

    { id: '2-1', ch: 2, charge: 1.9, coreEvery: 6, teach: 'mirrors', mirrors: 2, drafts: [0.25, 0.6], star: ['combo', 20],
      phrases: [[['husk', 6, 'arc', 'b']], [['dart', 6, 'pincer', 'g'], ['husk', 4, 'arc', 'r', 3]], [['bulwark', 1, 'arc', 'b'], ['husk', 5, 'arc', 'g', 3]], [['moth', 4, 'swarm', 'r'], ['dart', 7, 'column', 'b', 3]]], loop: 1 },
    { id: '2-2', ch: 2, charge: 1.95, coreEvery: 6, teach: 'bulwark', mirrors: 1, drafts: [0.2, 0.5, 0.8], star: ['armor', 3],
      phrases: [[['bulwark', 1, 'arc', 'r'], ['husk', 4, 'arc', 'b', 2]], [['bulwark', 2, 'pincer', 'g'], ['dart', 5, 'column', 'r', 4]], [['husk', 8, 'ring', 'b'], ['bulwark', 1, 'arc', 'b', 4]], [['bulwark', 2, 'arc', '*'], ['moth', 4, 'swarm', 'g', 3]]], loop: 1 },
    { id: '2-3', ch: 2, charge: 1.9, coreEvery: 5.5, teach: 'mirrorfoe', mirrors: 2, drafts: [0.2, 0.5, 0.8], star: ['combo', 24],
      phrases: [[['mirror', 2, 'arc', 'b'], ['husk', 4, 'arc', 'g', 3]], [['mirror', 2, 'pincer', 'r'], ['dart', 6, 'column', 'g', 4]], [['mirror', 3, 'arc', '*'], ['moth', 3, 'swarm', 'b', 4]], [['husk', 9, 'ring', '*'], ['mirror', 2, 'pincer', 'g', 4], ['bulwark', 1, 'arc', 'r', 7, true]]], loop: 1 },
    { id: '2-4', ch: 2, charge: 1, coreEvery: 5, teach: 'prism', mirrors: 0, boss: 'prism', bossAt: 1, drafts: [0.2, 0.5, 0.8], star: ['armor', 3],
      phrases: [[['mirror', 2, 'pincer', 'b'], ['husk', 5, 'arc', 'r', 3]], [['husk', 6, 'arc', '*']], [['moth', 4, 'swarm', 'g']], [['mirror', 2, 'pincer', 'r'], ['dart', 5, 'column', 'b', 4]]], loop: 1 },

    { id: '3-1', ch: 3, charge: 2.6, coreEvery: 5.5, teach: 'night', night: true, drafts: [0.2, 0.5, 0.8], star: ['combo', 26],
      phrases: [[['husk', 7, 'arc', 'r'], ['dart', 4, 'column', 'b', 3]], [['bulwark', 1, 'arc', 'g'], ['husk', 6, 'pincer', 'b', 3]], [['moth', 5, 'swarm', 'g'], ['dart', 7, 'pincer', 'r', 3]], [['husk', 10, 'ring', '*'], ['mirror', 2, 'pincer', 'b', 4]]], loop: 1 },
    { id: '3-2', ch: 3, charge: 2.5, coreEvery: 5.5, teach: 'needle', night: true, drafts: [0.2, 0.5, 0.8], star: ['tuned', 9],
      phrases: [[['needle', 6, 'line', 'b'], ['husk', 5, 'arc', 'r', 3]], [['needle', 6, 'line', 'g'], ['needle', 6, 'line', 'r', 3], ['husk', 4, 'arc', 'b', 5]], [['mirror', 2, 'pincer', 'r'], ['needle', 7, 'line', 'b', 4]], [['bulwark', 2, 'pincer', 'g'], ['needle', 8, 'line', 'r', 4], ['moth', 3, 'swarm', 'b', 6]]], loop: 1 },
    { id: '3-3', ch: 3, charge: 2.7, coreEvery: 5, night: true, mirrors: 2, drafts: [0.15, 0.4, 0.7], star: ['armor', 3],
      phrases: [[['husk', 8, 'ring', '*'], ['needle', 6, 'line', 'r', 4]], [['mirror', 3, 'arc', 'b'], ['moth', 4, 'swarm', 'g', 3]], [['bulwark', 2, 'pincer', 'r'], ['dart', 8, 'column', 'b', 3], ['needle', 6, 'line', 'g', 6]], [['husk', 10, 'ring', '*'], ['bulwark', 1, 'arc', 'g', 3, true], ['moth', 5, 'swarm', 'r', 6]]], loop: 1 },
    { id: '3-4', ch: 3, charge: 1, coreEvery: 5, night: true, boss: 'eclipse', bossAt: 1, drafts: [0.15, 0.4, 0.7], star: ['combo', 25],
      phrases: [[['needle', 6, 'line', 'r'], ['husk', 6, 'pincer', 'b', 3]], [['husk', 6, 'arc', '*']], [['needle', 7, 'line', 'g'], ['moth', 3, 'swarm', 'b', 4]], [['mirror', 2, 'pincer', 'r'], ['dart', 6, 'column', 'g', 4]]], loop: 1 }
  ];
  AB.CHAPTERS = [
    { n: 1, design: 'petal', accent: '#ffb454', root: 87.31, stone: ['#1b1620', '#0c0a12'] },
    { n: 2, design: 'facet', accent: '#7fe3ec', root: 98.0, stone: ['#121d26', '#080c13'] },
    { n: 3, design: 'swirl', accent: '#ff6fb1', root: 82.41, stone: ['#201226', '#0b0612'] }
  ];
  /* Endless: each completed window is a floor; phrases are drawn from the whole campaign. */
  AB.ENDLESS = { id: 'endless', ch: 1, charge: 1.4, coreEvery: 5.5, drafts: [0.33, 0.75], endless: true, star: ['combo', 8],
    phrases: L.slice(0, 3).flatMap((l) => l.phrases.slice(1)), loop: 0 };
  AB.levelIndex = (id) => L.findIndex((l) => l.id === id);
})();
