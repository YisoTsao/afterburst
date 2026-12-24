/* Stages. To change content, change only this file.
   flow: [from second, spawns per second, { type: weight }]
   set:  [second, formation, type, count] with formations ring, pack, parade */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.STAGES = [
    {
      id: 's1', day: '廿九', pace: 0.88, hearts: 4, time: 95, look: 0, boss: 68, moves: ['charge'], props: ['barrel', 'barrel', 'barrel'], goalKill: 15, goalLoop: 8,
      flow: [[0, 1.2, { little: 1 }], [25, 2.1, { little: 1, fat: 0.05 }], [55, 2.6, { little: 1, fat: 0.07, thief: 0.06 }], [80, 1.4, { little: 1 }]],
      set: [[12, 'pack', 'little', 10], [32, 'parade', 'little', 16], [48, 'pack', 'little', 16], [68, 'ring', 'little', 18], [82, 'parade', 'little', 20]]
    },
    {
      id: 's2', day: '三十', time: 120, look: 1, boss: 170, moves: ['charge', 'roar'], props: ['barrel', 'crate', 'drum', 'barrel', 'crate'], goalKill: 25, goalLoop: 14,
      flow: [[0, 1.9, { little: 1, thief: 0.06 }], [25, 2.6, { little: 1, fat: 0.08, bull: 0.08 }], [60, 3.2, { little: 1, fat: 0.09, bull: 0.1, thief: 0.07 }], [100, 2.2, { little: 1, bull: 0.1 }]],
      set: [[10, 'parade', 'little', 18], [28, 'ring', 'little', 20], [44, 'pack', 'fat', 4], [58, 'parade', 'little', 26], [74, 'ring', 'little', 26], [90, 'pack', 'bull', 6], [105, 'pack', 'little', 28]]
    },
    {
      id: 's3', day: '十五', time: 140, look: 2, boss: 280, moves: ['charge', 'slam', 'roar'], props: ['crate', 'barrel', 'drum', 'crate', 'barrel', 'crate'], goalKill: 35, goalLoop: 20,
      flow: [[0, 2.4, { little: 1, water: 0.07 }], [30, 3.1, { little: 1, fat: 0.1, water: 0.07, thief: 0.05 }], [70, 3.9, { little: 1, fat: 0.1, bull: 0.1, thief: 0.06, water: 0.07 }], [115, 2.8, { little: 1, bull: 0.12, fat: 0.08 }]],
      set: [[8, 'pack', 'little', 22], [24, 'parade', 'little', 28], [42, 'ring', 'little', 28], [58, 'pack', 'fat', 7], [72, 'parade', 'bull', 9], [88, 'ring', 'little', 36], [104, 'pack', 'water', 6], [120, 'parade', 'little', 40]]
    },
    {
      id: 'sky', day: '初九', endless: true, time: 90, look: 1, boss: 110, moves: ['charge', 'roar', 'slam'], props: ['barrel', 'crate', 'drum', 'barrel', 'crate', 'crate'],
      flow: [[0, 2.2, { little: 1, thief: 0.05 }], [30, 2.8, { little: 1, fat: 0.09, bull: 0.08, water: 0.04 }], [60, 3.2, { little: 1, fat: 0.1, bull: 0.1, thief: 0.06, water: 0.05 }]],
      set: [[10, 'pack', 'little', 18], [26, 'parade', 'little', 24], [44, 'ring', 'little', 24], [62, 'pack', 'fat', 5], [76, 'parade', 'little', 30]]
    }
  ];
  PN.stage = (id) => PN.STAGES.find((s) => s.id === id);
  /* Praise for one string, by monsters caught */
  PN.PRAISE = [3, 6, 10, 15, 20, 30, 45];
})();
