/* The great Nian of each night. To change a fight, change only this file; how each move works is in game/boss.js.
   A fight has three acts. acts: the moves of each act, in the order they come; the first one opens the act.
   ':2' and ':3' say how many times in a row. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  PN.ACTS = {
    // Little New Year: straight lines and rings. Teaches the lane, the leap and the gap
    s1: [['charge', 'slam'], ['ring:2', 'charge:2', 'slam:2'], ['charge:3', 'rain', 'ring:3', 'slam:2']],
    // New Year's Eve: wind. It sweeps, it blows, and in the end it breathes in
    s2: [['charge', 'sweep'], ['douse', 'charge:2', 'sweep', 'roar'], ['pull', 'sweep:2', 'charge:3', 'douse']],
    // Fortune's Day: weight. It leaps, splits the ground and turns to gold
    cai: [['slam', 'charge'], ['cross', 'slam:2', 'charge:2'], ['slam:3', 'cross:2', 'rain', 'charge:2']],
    // Lantern Festival: everything that flies
    s3: [['charge:2', 'rain', 'slam'], ['spiral', 'cross', 'charge:2', 'rain'], ['spiral:3', 'pull', 'cross:2', 'sweep:2', 'rain']]
  };
  /* An endless night meets them one after another */
  PN.ACTS_ENDLESS = ['s1', 's2', 'cai', 's3'];
  PN.BOSS = {
    at: [0.7, 0.35],          // health left when the second and the third act begin. No blow, however big, skips an act
    hide: 0.2, open: 0.55,    // share of a blow that gets through: on its feet, and out of breath (which also counts as a weak spot, 1.6 times)
    wait: [1.2, 0.8, 0.5],    // seconds between moves
    tired: [2.3, 2, 1.8],   // seconds out of breath after a move
    chain: [0, 0, 1],         // moves it strings together before it needs that breath
    shift: 1.6,               // seconds it cannot be hurt while it changes
    hit: 17                   // what a move does at level 1; touching it hurts more
  };
})();
