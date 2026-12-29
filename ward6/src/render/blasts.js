/* What each explosion is made of. To change how a weapon looks, change only this file.
   A blast runs through the same stages every time (impact frame, star, fireball, shock ring, smoke, sparks,
   scraps, mark on the ground, last smoke), but every weapon has its own cut, colours, amounts and timing.
   Sizes are shares of the blast's radius; times are seconds. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  /* ink: outline. deep, mid, hot: from the rim of a flame to its heart. smoke: light and shaded side */
  const C = PN.TINTS = {
    fire:   { ink: [0.26, 0.05, 0.09], deep: [0.8, 0.13, 0.1], mid: [1, 0.46, 0.12], hot: [1, 0.8, 0.32], cream: [1, 0.95, 0.76], smoke: [[0.5, 0.42, 0.46], [0.3, 0.23, 0.3]] },
    gold:   { ink: [0.4, 0.13, 0.05], deep: [0.85, 0.36, 0.08], mid: [1, 0.68, 0.16], hot: [1, 0.86, 0.42], cream: [1, 0.96, 0.8], smoke: [[0.82, 0.7, 0.55], [0.58, 0.44, 0.38]] },
    volt:   { ink: [0.08, 0.1, 0.34], deep: [0.18, 0.32, 0.86], mid: [0.36, 0.68, 1], hot: [0.72, 0.92, 1], cream: [0.95, 1, 1], smoke: [[0.5, 0.58, 0.78], [0.3, 0.34, 0.58]] },
    violet: { ink: [0.18, 0.06, 0.32], deep: [0.4, 0.17, 0.74], mid: [0.68, 0.4, 1], hot: [1, 0.68, 0.92], cream: [1, 0.93, 1], smoke: [[0.56, 0.46, 0.72], [0.34, 0.25, 0.5]] },
    jade:   { ink: [0.03, 0.2, 0.22], deep: [0.06, 0.45, 0.42], mid: [0.2, 0.78, 0.62], hot: [0.62, 0.98, 0.76], cream: [0.94, 1, 0.9], smoke: [[0.6, 0.68, 0.6], [0.36, 0.46, 0.44]] },
    red:    { ink: [0.3, 0.03, 0.08], deep: [0.72, 0.07, 0.13], mid: [0.96, 0.22, 0.18], hot: [1, 0.68, 0.32], cream: [1, 0.94, 0.8], smoke: [[0.66, 0.5, 0.48], [0.42, 0.28, 0.32]] },
    silver: { ink: [0.14, 0.12, 0.34], deep: [0.44, 0.46, 0.78], mid: [0.8, 0.86, 1], hot: [1, 0.94, 0.8], cream: [1, 1, 1], smoke: [[0.72, 0.74, 0.86], [0.46, 0.47, 0.66]] },
    rose:   { ink: [0.34, 0.05, 0.2], deep: [0.82, 0.16, 0.42], mid: [1, 0.42, 0.62], hot: [1, 0.76, 0.8], cream: [1, 0.95, 0.95], smoke: [[0.72, 0.56, 0.64], [0.48, 0.34, 0.44]] },
    dust:   { ink: [0.24, 0.17, 0.19], deep: [0.5, 0.38, 0.35], mid: [0.76, 0.62, 0.5], hot: [0.92, 0.8, 0.62], cream: [1, 0.94, 0.82], smoke: [[0.76, 0.66, 0.58], [0.52, 0.42, 0.42]] }
  };
  /* star: [cut, size, seconds]. fire: [lobes, size, seconds]. ring: [cut, size, seconds]. smoke: [puffs, size, seconds].
     sparks, scraps: how many. mark: [cut, size, darkness]. bend: how hard it shoves the picture.
     kick: [camera shake it adds, the most it may bring the shake to]. weight: how long it holds on to its place when it is crowded */
  PN.BLASTS = {
    // Bottle rocket: a quick yellow snap, over at once
    rocket:   { tint: C.gold, star: [['spike1', 'spike3'], 1.18, 0.2], smoke: [2, 0.42, 0.55], sparks: 5, scraps: 2, mark: ['soot', 0.9, 0.3], weight: 0 },
    // Big banger: the heavy one, with a real fireball and black smoke
    bomb:     { tint: C.fire, star: [['spike0', 'spike2'], 1.5, 0.24], fire: [7, 0.62, 0.5], ring: [['brush0'], 1.5, 0.42], smoke: [7, 0.62, 1.15], sparks: 14, scraps: 14, mark: ['burn', 1.25, 0.6], bend: 0.012, heat: 1, kick: [0.13, 0.36], weight: 2 },
    // One cracker of the string
    crack:    { tint: C.red, star: [['spike1', 'spike3'], 1.05, 0.15], smoke: [1, 0.55, 0.6], sparks: 3, scraps: 3, mark: ['soot', 0.7, 0.24], kick: [0.03, 0.22], weight: 0 },
    // The knot at the end of the string
    tail:     { tint: C.red, star: [['spike2'], 1.3, 0.3], fire: [9, 0.52, 0.6], ring: [['brush1', 'cloud'], 1.45, 0.55], smoke: [9, 0.5, 1.3], sparks: 24, scraps: 34, mark: ['burn', 1.2, 0.7], bend: 0.028, heat: 1, kick: [0.4, 0.62], push: 1, punch: 0.03, weight: 3 },
    // Fireworks of the ultimate: flowers, each its own colour
    ult:      { tint: null, star: [['petal0', 'petal1'], 1.42, 0.34], ring: [['petals'], 1.5, 0.5], smoke: [2, 0.42, 0.8], sparks: 12, scraps: 4, mark: ['soot', 1, 0.3], kick: [0.06, 0.45], weight: 1 },
    // Gong: only sound, drawn as rolling clouds
    gong:     { tint: C.gold, ring: [['cloud', 'petals'], 1.08, 0.5], sparks: 8, weight: 1 },
    thunder:  { tint: C.volt, star: [['bolt0', 'bolt1'], 1.35, 0.2], ring: [['jag'], 1, 0.26], sparks: 7, mark: ['volt', 1.05, 0.5], weight: 1 },
    spark:    { tint: C.volt, star: [['bolt0', 'bolt1'], 1, 0.13], weight: 0 },
    fountain: { tint: C.silver, ring: [['petals'], 1.15, 0.4], smoke: [4, 0.42, 0.7], sparks: 8, mark: ['burn', 1.05, 0.55], weight: 1 },
    dash:     { tint: C.fire, star: [['sweep'], 1.5, 0.2], smoke: [4, 0.5, 0.55], sparks: 12, weight: 1, aim: 1 },
    dashend:  { tint: C.fire, star: [['sweep'], 1.55, 0.26], fire: [6, 0.5, 0.42], ring: [['brush1'], 1.25, 0.36], smoke: [5, 0.42, 0.8], sparks: 14, scraps: 10, mark: ['burn', 0.95, 0.5], bend: 0.014, kick: [0.14, 0.4], push: 0.7, weight: 2, aim: 1 },
    whirl:    { tint: C.violet, ring: [['petals'], 1.05, 0.6], weight: 2 },
    collapse: { tint: C.violet, star: [['petal1', 'spike2'], 1.4, 0.36], fire: [10, 0.46, 0.6], ring: [['jag', 'petals'], 1.45, 0.6], smoke: [9, 0.42, 1.3], sparks: 34, scraps: 24, mark: ['crack', 1.25, 0.7], bend: 0.045, heat: 1, kick: [0.5, 0.72], punch: 0.05, weight: 3 },
    hearth:   { tint: C.gold, star: [['spike0', 'spike2'], 1.35, 0.32], fire: [9, 0.5, 0.55], ring: [['brush0', 'petals'], 1.5, 0.5], smoke: [8, 0.46, 1.2], sparks: 26, scraps: 30, mark: ['burn', 1.15, 0.65], bend: 0.028, heat: 1, kick: [0.3, 0.6], punch: 0.03, weight: 3 },
    pounce:   { tint: C.dust, star: [['spike3'], 0.95, 0.18], ring: [['cloud'], 1.15, 0.36], smoke: [7, 0.42, 0.7], sparks: 6, scraps: 4, mark: ['crack', 1.05, 0.5], kick: [0.1, 0.32], weight: 1 },
    quake:    { tint: C.jade, ring: [['jag', 'brush1'], 1.12, 0.55], smoke: [9, 0.3, 0.8], sparks: 6, mark: ['crack', 1.2, 0.6], bend: 0.012, kick: [0.14, 0.4], weight: 2 },
    block:    { tint: C.jade, star: [['petal1'], 1.1, 0.3], ring: [['petals'], 1.2, 0.45], sparks: 10, bend: 0.018, kick: [0.16, 0.45], weight: 3 },
    beat:     { tint: C.red, ring: [['cloud', 'brush0'], 1.1, 0.6], smoke: [6, 0.24, 0.7], sparks: 12, bend: 0.026, kick: [0.28, 0.6], punch: 0.02, weight: 3 },
    relic:    { tint: C.gold, star: [['petal1'], 1.1, 0.4], ring: [['petals'], 1.25, 0.6], sparks: 14, scraps: 14, kick: [0.1, 0.4], weight: 3 },
    awaken:   { tint: C.gold, star: [['petal0'], 1, 0.45], ring: [['petals', 'cloud'], 1.3, 0.8], sparks: 20, scraps: 10, bend: 0.016, kick: [0.12, 0.4], weight: 3 },
    land:     { tint: C.dust, star: [['spike2'], 1, 0.22], ring: [['cloud', 'jag'], 1.35, 0.5], smoke: [12, 0.44, 1.1], sparks: 8, mark: ['crack', 1.5, 0.75], bend: 0.028, kick: [0.5, 0.72], push: 1, weight: 3 },
    finale:   { tint: C.gold, star: [['petal1', 'spike2'], 1.2, 0.5], fire: [12, 0.42, 0.75], ring: [['petals', 'brush0', 'cloud'], 1.5, 0.9], smoke: [12, 0.38, 1.6], sparks: 44, scraps: 60, mark: ['crack', 1.2, 0.8], bend: 0.055, heat: 1, kick: [0.75, 1], punch: 0.08, weight: 4 },
    // One that falls: a small tear of coloured smoke, no light at all
    poof:     { tint: null, star: [['spike3', 'spike1'], 0.95, 0.12], smoke: [2, 0.6, 0.36], weight: 0 },
    pop:      { tint: null, star: [['petal0', 'spike1'], 1.25, 0.24], ring: [['petals'], 1.2, 0.36], smoke: [3, 0.5, 0.55], sparks: 9, scraps: 6, weight: 1 },
    crit:     { tint: C.gold, star: [['spike2', 'spike0'], 1.2, 0.2], sparks: 8, weight: 2 }
  };
  PN.SHOWS = [C.red, C.gold, C.jade, C.volt, C.rose, C.violet];
})();
