/* V2.1「光子狂潮」 configuration. Every tunable number lives here; the simulation holds none.
   Units: R = disc radius, px = CSS pixels on screen, s = seconds, everything else is a plain count. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  const s = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const f = (d) => `<path d="${d}" fill="currentColor"/>`;

  /* Wave table rows: [until s, foe cap, spawns per s, photon floor, photon ceiling, formation, foe mix].
     The floor is what the once-a-second check refills to. */
  const WAVES = [
    { until: 12, cap: 8,  rate: 2, photons: [24, 30], form: 'arc',    mix: { moth: 1 } },
    { until: 30, cap: 14, rate: 3, photons: [24, 40], form: 'sides',  mix: { moth: 3, invader: 1 } },
    { until: 45, cap: 20, rate: 4, photons: [32, 40], form: 'spiral', mix: { moth: 3, invader: 1 }, shellEvery: 12 },
    { until: 55, cap: 10, rate: 2, photons: [24, 30], form: 'gap',    mix: { moth: 2, invader: 1, shell: 1 }, pace: 0.8 },
    { until: 75, cap: 24, rate: 5, photons: [48, 56], form: 'lines',  mix: { moth: 3, invader: 2, swift: 1 } },
    { until: 90, cap: 32, rate: 6, photons: [48, 64], form: 'arcs',   mix: { moth: 4, invader: 2, shell: 1, swift: 1 } }
  ];

  AB.SURGE = {
    rule: '2.1.0',                    // scores are only compared inside one rule version
    layout: {
      disc: 0.90, frame: 0.96,        // share of S = min(available width, available height)
      discOriginal: 0.958, frameOriginal: 1, // the pre-2.1 disc, with only the frame narrowed
      top: 92, bottom: 84,            // px kept for the HUD in portrait
      side: [132, 240],               // px per side column in landscape: min, max
      wideMargin: 8
    },
    tune: {
      // gesture
      startPx: 8, sweepGap: 0.1, sweepPx: 8, stillClear: 0.12, jitterPx: 3,
      // sweep. Radius grows with energy; damage stays at 60 so the foe table's hit counts always hold.
      sweepDamage: 60, sweepR: 0.06, sweepMinPx: 10, sweepGrow: 1.6, sweepCost: 1, hitCooldown: 0.2,
      // energy
      energyMax: 130, energyStart: 30, photonEnergy: 2, paneEnergy: 2, paneCooldown: 3, paneEnergyPerSec: 4,
      // finisher
      beamMin: 20, beamBase: 80, beamPerEnergy: 0.8, beamHalf: 0.05, beamPierce: 3, beamAdd: 0, beamMul: 1, beamKeep: 0, beamWindow: 0.1,
      // photons
      pickupR: 0.12, pickupMinPx: 22, pickupMul: 1, photonCap: 80, envLife: 8, dropLife: 4, dropDelay: 0.12, dropSpread: [0.10, 0.18],
      envEvery: 1, envBatch: 6, envFingerGap: 0.25, openArcs: 4, openPerArc: 6, openRadii: [0.52, 0.76], openGapPx: 9,
      // relay and ring closure
      relayMax: 4, relayDamage: 60, relayCooldown: 0.45, ringDamage: 80, ringKnock: 0.08, lightStagger: 0.045,
      // spawning
      spawnEvery: 0.5, warnTime: 0.6, crowdR: 0.35, crowdN: 4, darkAim: 0.7,
      guideAt: 3, guideEvery: 2, guideLook: 3, guideStay: 1.25, guideSlow: 0.15,
      // reactor
      life: 3, invuln: 0.8, coreR: 0.17,
      // score
      paneScore: 150, ringScore: 600, comboGap: 1.5, comboStep: 5, comboMax: 5,
      // optional closed-loop gesture (off unless switched on in the test options)
      loopTime: 1.2, loopGap: 0.1, loopArea: 0.12, loopCost: 40, loopDamage: 60, loopCooldown: 4
    },
    /* r is the collision radius in R: 13-17 px across for normal foes, 21-25 px for shells, on 360-430 px phones. */
    foes: {
      moth:    { hp: 60,  speed: 0.13, r: 0.0427, score: 100, drops: 2, art: 'moth',    draw: 0.78 },
      invader: { hp: 100, speed: 0.16, r: 0.0427, score: 100, drops: 3, art: 'husk',    draw: 1 },
      shell:   { hp: 180, speed: 0.09, r: 0.0648, score: 160, drops: 5, art: 'bulwark', draw: 1 },
      swift:   { hp: 100, speed: 0.12, r: 0.0427, score: 100, drops: 3, art: 'dart',    draw: 0.8, dash: { at: 0.45, warn: 0.7, speed: 0.32 }, max: 1 }
    },
    forms: { arc: { n: 5, gap: 13 }, sides: { n: 3, gap: 14 }, spiral: { step: 26, phi: 38 }, gap: { n: 3, gap: 12 }, lines: { n: 5, gap: 14 }, arcs: { n: 4, gap: 12, clear: 60 } },
    levels: [
      { id: '1-1', opening: 6, teach: true, tune: { guideAt: 18, guideEvery: 1 },      // the lesson steers foes to dark panes from the start
        waves: [{ until: 60, cap: 8, rate: 2, photons: [24, 30], form: 'arc', mix: { moth: 1 } }, { until: 90, cap: 8, rate: 4, photons: [24, 30], form: 'sides', mix: { moth: 1 } }], loopFrom: 60,
        prelit: [[], [1, 5, 9], [0, 1, 2, 4, 5, 6, 8, 9, 10]] },         // per ring, inner to outer: 12 panes, no ring complete
      { id: '1-2', opening: 6, waves: WAVES.slice(0, 3), loopFrom: 0 },
      { id: '1-3', opening: 6, waves: WAVES, loopFrom: 45 }
    ],
    /* A module only overrides entries of `tune`. */
    modules: [
      { id: 'longwave', tone: 2, not: 'hammer',   set: { relayMax: 6, relayDamage: 45 },   icon: s('M4 24c5-14 9-14 13 0s8 14 13 0 9-14 14 0') },
      { id: 'hammer',   tone: 0, not: 'longwave', set: { relayMax: 2, relayDamage: 100 },  icon: s('M24 22v21', 5) + f('M9 7h30v15H9z') },
      { id: 'magnet',   tone: 2, set: { pickupMul: 1.4, envLife: 6 },                      icon: s('M12 8v16a12 12 0 0 0 24 0V8') + s('M12 15h8M28 15h8', 4) },
      { id: 'focus',    tone: 3, set: { beamAdd: 60, beamPierce: 1 },                      icon: s('M6 10l18 14L6 38M24 24h19') + f('M35 16l9 8-9 8z') },
      { id: 'reflux',   tone: 1, set: { beamKeep: 0.25, beamMul: 0.8 },                    icon: s('M38 14A17 17 0 1 0 41 27') + f('M41 5v13H28z') },
      { id: 'rescue',   tone: 3, set: { ringKnock: 0.16, ringDamage: 50 },                 icon: s('M24 13a11 11 0 1 0 .1 0') + s('M24 8V2M24 46v-6M8 24H2M46 24h-6') }
    ],
    fx: { trail: 0.12, debris: 400, debrisPeak: 800, debrisLow: 160, debrisLife: [0.15, 0.45], merge: 0.08 }
  };
  AB.surgeModule = (id) => AB.SURGE.modules.find((m) => m.id === id);
  AB.surgeTune = (mods, level) => Object.assign({}, AB.SURGE.tune, level, ...(mods || []).map((id) => AB.surgeModule(id).set));
})();
