const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js');
const triangle = () => ({id:1, status:'open', visited:[0,1], pts:[{x:-100,y:-100},{x:100,y:-100},{x:0,y:100}]});
test('afterglow lasts 300 ticks and has three finish grades', () => {
  for (const [n,grade] of [[1,1],[11,1],[12,2],[29,2],[30,3]]) {
    const s = new PN.Sim3({ seed:1,empty:true }), g=triangle();
    const r=s.leaveEmbers(g,n);
    assert.equal(r.grade,grade); assert.notEqual(r.pts[0],g.pts[0]);
    s.tick+=299; s.stepLinks(); assert.equal(s.embers.length,1);
    s.tick++; s.stepLinks(); assert.equal(s.embers.length,0);
  }
});
