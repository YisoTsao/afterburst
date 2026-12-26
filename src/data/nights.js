/* What makes one night unlike another: its task, what may turn up in it, the couplets two spells can form,
   and the fortune she draws at the temple before setting out. How they work is in game/nights.js. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  /* The task of a night. Never needed to win, but it brings a blessing and a seal.
     need: how much of it finishes the task. icon: see render/icons.js */
  PN.GOALS = {
    escort: { need: 4, icon: 'sedan' },   // walk the earth god's chair round the yard: stops reached
    lamps: { need: 50, icon: 'vigil' },   // keep the four New Year's Eve fires burning: seconds
    gold: { need: 20, icon: 'ingot' },    // carry gold to the altar, the more at once the bigger the bang: ingots
    figure: { need: 3, icon: 'figure' }   // run from lantern to lantern and draw a figure in light: figures
  };
  /* Where the chair goes. It stops at each of these after the first. */
  PN.ROUTE = [[-430, 60], [-430, -400], [430, -400], [430, 400], [-60, 400]];
  PN.VIGIL = [[0, -350], [390, 0], [0, 350], [-390, 0]];
  /* The figures, in the order they are drawn: triangle, square, five-pointed star */
  PN.FIGURES = [3, 4, 5].map((n, k) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (k === 2 ? i * 2 : i) / n * Math.PI * 2, r = 290 + k * 45; return [Math.cos(a) * r, Math.sin(a) * r]; }));
  /* What may turn up on the way: a shuffled bag, one at each of these shares cleared */
  PN.SURPRISES = ['thief', 'parade', 'siege', 'fever'];
  PN.SURPRISE_AT = [0.13, 0.37, 0.62];

  /* Two spells at this rank or better make a couplet, and the couplet has an effect of its own */
  PN.PAIR_RANK = 3;
  PN.PAIRS = {
    arrows: ['rocket', 'bee'],        // every other rocket bursts into darts
    storm: ['gong', 'thunder'],       // each stroke of the gong calls lightning down
    garden: ['bomb', 'fountain'],     // a banger leaves a fire tree where it lands
    pearl: ['dragon', 'sparkler']     // a dragon coils round her and stays
  };

  /* Fortune sticks. Each gives and takes.
     mix: extra weight for a kind of beast. coin: worth of a coin. purse: lucky money. auto: damage of what casts itself.
     string: wait between strings. charge: what the ultimate needs. giants: how many come at a time. lv: levels every beast gains. */
  PN.FATES = {
    quick: { icon: 'feet', mix: { quick: 0.45 }, coin: 1.5 },
    bang: { icon: 'bomb', mix: { bang: 0.06 }, bang: 1.45 },
    twins: { icon: 'boss', giants: 2, purse: 1.4 },
    greed: { icon: 'purse', purse: 1.8, barren: true },
    dark: { icon: 'luck', dark: true, charge: 0.6, push: 1.08 },
    string: { icon: 'string', string: 0.45, auto: 0.85 },
    wind: { icon: 'dash', speed: 1.2, hp: -25 },
    pupil: { icon: 'help', gift: 3, lv: 2 }
  };
  PN.drawFates = (rng) => { const k = Object.keys(PN.FATES), out = []; while (out.length < 3) out.push(k.splice((rng() * k.length) | 0, 1)[0]); return out; };
})();
