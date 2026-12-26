/* Stages. To change content, change only this file.
   total: monsters to clear. alive: [share cleared, how many stand in the yard at once].
   push: how many dare to attack at once, 1 is the full amount. gift: free upgrades before the start.
   relic: what she can step on in the yard, see PN.RELICS in game/sim.js.
   top: the level monsters reach by the end. mix: [share cleared, { type: weight }] */
(function () {
  'use strict';
  const PN = globalThis.PN;
  /* What happens on the way: [share cleared, kind]. See landmark() in game/sim.js */
  const NIGHT = [[0.25, 'rain'], [0.5, 'squad'], [0.75, 'relics']];
  PN.STAGES = [
    { id: 's1', day: '廿九', look: 0, push: 4.2, total: 10000, top: 9, boss: 1, moves: ['charge'], goalUlt: 240, goalLoop: 20, relic: ['drum'],
      alive: [[0, 950], [0.04, 1120], [0.2, 1250], [0.4, 1350]], giants: [0.45], events: NIGHT,
      mix: [[0, { little: 1 }], [0.12, { little: 1, quick: 0.1 }], [0.35, { little: 1, quick: 0.12, fat: 0.012 }]] },
    { id: 's2', day: '三十', look: 1, gift: 2, push: 7.5, total: 14000, top: 13, boss: 1.7, moves: ['charge', 'roar'], goalUlt: 330, goalLoop: 25, relic: ['stall'],
      alive: [[0, 1020], [0.03, 1200], [0.15, 1350], [0.3, 1550]], giants: [0.3, 0.6], events: NIGHT,
      mix: [[0, { little: 1, quick: 0.08 }], [0.1, { little: 1, quick: 0.12, bull: 0.03 }], [0.35, { little: 1, quick: 0.14, bull: 0.05, fat: 0.018 }]] },
    { id: 'cai', day: '初五', look: 3, gift: 3, push: 5.6, total: 15000, top: 15, boss: 2.2, moves: ['slam', 'charge'], goalUlt: 350, goalLoop: 28, relic: ['bowl'],
      alive: [[0, 1050], [0.03, 1250], [0.12, 1400], [0.26, 1650]], giants: [0.25, 0.5, 0.72], events: NIGHT,
      mix: [[0, { little: 1, quick: 0.08, fat: 0.01 }], [0.1, { little: 1, quick: 0.12, bull: 0.03, fat: 0.02 }], [0.35, { little: 1, quick: 0.14, bull: 0.05, fat: 0.032 }]] },
    { id: 's3', day: '十五', look: 2, gift: 4, push: 4, total: 16000, top: 18, boss: 2.8, moves: ['charge', 'slam', 'roar'], goalUlt: 370, goalLoop: 30, relic: ['lamp'],
      alive: [[0, 1080], [0.03, 1300], [0.1, 1450], [0.24, 1750]], giants: [0.2, 0.45, 0.7], events: NIGHT,
      mix: [[0, { little: 1, quick: 0.1 }], [0.08, { little: 1, quick: 0.12, water: 0.012 }], [0.25, { little: 1, quick: 0.15, bull: 0.05, water: 0.014, fat: 0.02 }]] },
    { id: 'sky', day: '初九', look: 1, endless: true, gift: 1, push: 3, total: 8000, top: 10, boss: 1.4, moves: ['charge', 'roar', 'slam'], relic: ['drum', 'stall', 'bowl', 'lamp'],
      alive: [[0, 1000], [0.04, 1200], [0.16, 1350], [0.3, 1650]], giants: [0.4, 0.7], events: NIGHT,
      mix: [[0, { little: 1, quick: 0.08 }], [0.15, { little: 1, quick: 0.12, bull: 0.04, water: 0.01 }], [0.4, { little: 1, quick: 0.14, bull: 0.05, water: 0.012, fat: 0.018 }]] }
  ];
  PN.stage = (id) => PN.STAGES.find((s) => s.id === id);
})();
