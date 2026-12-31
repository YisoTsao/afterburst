/* Triangles outlive the current lamp set. Never reuse a point from the active rope. */
(function () {
  'use strict';
  const PN = globalThis.PN, T = PN.D3.LINK;
  PN.mix3({
    leaveEmbers(g, n) {
      const pts = g.pts.map(({x,y}) => ({x,y}));
      const center = key => pts.reduce((s,p) => s + p[key],0) / pts.length;
      const ring = { id:g.id, pts, x:center('x'), y:center('y'), until:this.tick + T.ticks,
        grade:n >= T.high ? 3 : n >= T.mid ? 2 : 1 };
      this.embers.push(ring);
      return ring;
    },
    stepLinks() {
      while (this.embers.length && this.embers[0].until <= this.tick) this.embers.shift();
    }
  }, 'links.js');
})();
