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
function setup(main) {
  const s=new PN.Sim3({seed:7,main,empty:true});
  s.lampSet=triangle();
  return s;
}
test('fire rekindles once for three seconds, protected targets survive',()=>{
  const s=setup('fire'),r=s.leaveEmbers(s.lampSet,4),e=s.spawn('nian',0,0,{hp:2});
  s.main.orbs=[{x:0,y:0}]; s.stepLinks();
  assert.equal(e.hp,1); assert.equal(r.burnEnd,180);
  s.tick=180;s.stepLinks();assert.equal(r.burnEnd,180);
});
test('charm holds elites and caps bonus at four seals',()=>{
  const s=setup('charm'),e=s.spawn('elite',0,0);
  for(let i=0;i<6;i++)s.charmLink(e);
  assert.equal(e.rootUntil,60);assert.equal(s.ringBonus(s.lampSet,e),1.2);
});
test('cracker caches eight then releases in order or immediately on timeout',()=>{
  const s=setup('cracker'),g=s.lampSet;
  const b=()=>({x:0,y:0,wait:1,r:10});
  for(let i=0;i<8;i++)assert.ok(s.holdBomb(b()));
  assert.equal(s.holdBomb(b()),false);g.status='closed';s.onClosed(g,g,[]);
  assert.equal(g.cache[0].r,13);assert.ok(s.holdBomb(g.cache[1]));
  s.tick=5;assert.equal(s.holdBomb(g.cache[1]),false);
  s.lampSet=triangle();const q=b();s.holdBomb(q);s.lampSet.status='lost';assert.equal(s.holdBomb(q),false);assert.equal(q.r,10);
});
test('hammer pulls across the boundary and respects cooldown',()=>{
  const s=setup('hammer'),e=s.spawn('nian',0,-112,{hp:80,max:80});
  s.shockLink(0,0);s.shockLink(0,0);assert.equal(e.hp,56);assert.ok(e.ky>0);
});
