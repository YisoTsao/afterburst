/* Red-envelope upgrades, picked one of three during a stage. Effects live where the rank is read. */
(function () {
  'use strict';
  globalThis.PN.UPGRADES = [
    { id: 'long', max: 4 },    // longer string
    { id: 'fast', max: 3 },    // faster feet
    { id: 'boom', max: 3 },    // wider crackers
    { id: 'tail', max: 3 },    // bigger finale
    { id: 'rocket', max: 3 },  // some crackers launch bottle rockets
    { id: 'echo', max: 2 },    // crackers pop twice
    { id: 'bloom', max: 3 },   // caught monsters set off their neighbours
    { id: 'hearth', max: 3 },  // loops reach outward
    { id: 'spark', max: 3 },   // lighting up burns everything around you
    { id: 'gong', max: 2 },    // monsters stay scared longer
    { id: 'magnet', max: 2 },  // coins come from further away
    { id: 'charm', max: 2 }    // one more heart, and heal
  ];
})();
