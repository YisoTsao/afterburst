/* In-level drafts (reset every level) and the permanent forge. Icons are 48x48 SVG bodies using currentColor. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  const s = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const f = (d) => `<path d="${d}" fill="currentColor"/>`;
  AB.UPGRADES = [
    { id: 'magnet',   max: 3, tone: 2, icon: s('M12 8v16a12 12 0 0 0 24 0V8') + s('M12 15h8M28 15h8', 4) },
    { id: 'capacity', max: 3, tone: 3, icon: s('M24 6a18 18 0 1 1-13 5') + f('M24 17l7 7-7 7-7-7z') },
    { id: 'blast',    max: 3, tone: 0, icon: f('M24 18l6 6-6 6-6-6z') + s('M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5') },
    { id: 'fork',     max: 3, tone: 1, icon: s('M24 42V26M24 26L10 8M24 26L38 8M24 26V6') + f('M24 21l5 6-5 6-5-6z') },
    { id: 'beam',     max: 2, tone: 2, icon: s('M4 24h40M12 16l-8 8 8 8M36 16l8 8-8 8') + f('M24 16l5 8-5 8-5-8z') },
    { id: 'echo',     max: 2, tone: 0, icon: s('M24 17a7 7 0 1 0 .1 0') + s('M24 6a18 18 0 1 0 .1 0', 2) },
    { id: 'dawn',     max: 2, tone: 3, icon: s('M6 36h36M12 36a12 12 0 0 1 24 0') + s('M24 8v8M8 18l5 5M40 18l-5 5') },
    { id: 'turret',   max: 3, tone: 1, icon: s('M10 40V22a14 14 0 0 1 28 0v18z') + f('M24 16l5 9-5 9-5-9z') },
    { id: 'ember',    max: 2, tone: 0, icon: f('M24 6c2 9 12 12 12 23a12 12 0 0 1-24 0c0-6 4-8 5-13 3 2 4 4 4 7 3-4 4-10 3-17z') },
    { id: 'thorn',    max: 3, tone: 0, icon: s('M24 12a12 12 0 1 0 .1 0') + s('M24 3v6M24 39v6M3 24h6M39 24h6M9 9l5 5M34 34l5 5M39 9l-5 5M14 34l-5 5') },
    { id: 'slow',     max: 2, tone: 2, icon: s('M14 6h20M14 42h20M16 6c0 12 16 24 16 36M32 6c0 12-16 24-16 36') },
    { id: 'mirror',   max: 2, tone: 2, needs: 'mirrors', icon: s('M33 6v36', 5) + s('M7 40l24-16L9 8') },
    { id: 'armor',    max: 9, tone: 3, needs: 'hurt', icon: s('M24 5l16 6v13c0 10-8 16-16 19C16 40 8 34 8 24V11z') + f('M24 16l6 9-6 9-6-9z') }
  ];
  AB.upgrade = (id) => AB.UPGRADES.find((u) => u.id === id);

  AB.FORGE = [
    { id: 'wick',   costs: [120, 420],      icon: 'armor' },     // +1 starting armor
    { id: 'lens',   costs: [80, 220, 480],  icon: 'magnet' },    // pull radius
    { id: 'frame',  costs: [80, 220, 480],  icon: 'capacity' },  // ring capacity
    { id: 'kiln',   costs: [150, 400],      icon: 'blast' },     // bursts light glass faster
    { id: 'spark',  costs: [100, 300],      icon: 'ember' },     // start with extra cores
    { id: 'choice', costs: [350],           icon: 'turret' }     // four cards per draft
  ];
})();
