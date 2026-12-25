/* Stages. To change content, change only this file.
   total: monsters to clear. alive: [share cleared, how many stand in the yard at once].
   push: how many dare to attack at once, 1 is the full amount. gift: envelopes before the start.
   top: the level monsters reach by the end. mix: [share cleared, { type: weight }] */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.STAGES = [
    { id: 's1', day: '廿九', look: 0, push: 0.85, total: 8000, top: 9, boss: 1, moves: ['charge'], goalUlt: 250, goalLoop: 20,
      alive: [[0, 950], [0.04, 1120], [0.2, 1250], [0.4, 1350]], giants: [0.45],
      mix: [[0, { little: 1 }], [0.12, { little: 1, quick: 0.1 }], [0.35, { little: 1, quick: 0.12, fat: 0.012 }]] },
    { id: 's2', day: '三十', look: 1, gift: 2, push: 0.85, total: 12000, top: 13, boss: 1.7, moves: ['charge', 'roar'], goalUlt: 350, goalLoop: 25,
      alive: [[0, 1020], [0.03, 1200], [0.15, 1350], [0.3, 1550]], giants: [0.3, 0.6],
      mix: [[0, { little: 1, quick: 0.08 }], [0.1, { little: 1, quick: 0.12, bull: 0.03 }], [0.35, { little: 1, quick: 0.14, bull: 0.05, fat: 0.018 }]] },
    { id: 's3', day: '十五', look: 2, gift: 4, push: 0.78, total: 16000, top: 18, boss: 2.8, moves: ['charge', 'slam', 'roar'], goalUlt: 420, goalLoop: 30,
      alive: [[0, 1080], [0.03, 1300], [0.1, 1450], [0.24, 1750]], giants: [0.2, 0.45, 0.7],
      mix: [[0, { little: 1, quick: 0.1 }], [0.08, { little: 1, quick: 0.12, water: 0.012 }], [0.25, { little: 1, quick: 0.15, bull: 0.05, water: 0.014, fat: 0.02 }]] },
    { id: 'sky', day: '初九', look: 1, endless: true, gift: 1, push: 0.75, total: 8000, top: 10, boss: 1.4, moves: ['charge', 'roar', 'slam'],
      alive: [[0, 1000], [0.04, 1200], [0.16, 1350], [0.3, 1650]], giants: [0.4, 0.7],
      mix: [[0, { little: 1, quick: 0.08 }], [0.15, { little: 1, quick: 0.12, bull: 0.04, water: 0.01 }], [0.4, { little: 1, quick: 0.14, bull: 0.05, water: 0.012, fat: 0.018 }]] }
  ];
  PN.stage = (id) => PN.STAGES.find((s) => s.id === id);
})();
