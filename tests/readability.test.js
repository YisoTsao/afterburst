const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js');
for (const file of ['render/atlas','render/blasts','render/fx']) require('../src/'+file+'.js');
PN.FIELD3 = { hw: 100, hh: 100 };
require('../src/v3/fx.js');
test('small hits share a timed bucket, priority hits appear immediately, mobile stays capped', () => {
  const fx = new PN.Fx3(), hits = { n: 3, a: [1,2,5,0, 3,4,9,0, 4,5,100,0] };
  fx.nums.max = PN.D3.READ.mobile;
  fx.tally({hits});
  assert.equal(fx.nums.n, 1);
  fx.elapsed = 0.3; fx.tally({hits});
  assert.equal(fx.nums.a[1].v,14);
  for(let i=0;i<10;i++) fx.tally({hits:{ n:1, a:[1,2,10,2] }});
  assert.equal(fx.nums.n,6);
  fx.clear(); assert.equal(fx.sum,0);
});
