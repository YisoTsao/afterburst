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
test('coin pays marked beasts outward and not inward',()=>{
 const s=setup('coin'), g=s.lampSet,e=s.spawn('nian',0,0,{hp:100}),o=s.spawn('nian',0,110,{hp:100});
 s.hurtFoe(e,2,false,'coin');s.closeLamps(g);assert.equal(o.hp,52);assert.equal(s.linkRays.length,1);
});
test('sword lights only the second post, no shield',()=>{
 const s=setup('sword'),g=s.lampSet;
 g.visited=[0];g.pts[0].lit=1;s.p.x=s.p.y=0;s.p.inv=0;
 s.swordLight(-Math.PI/4,1,200);s.swordLight(Math.PI/2,1,200);
 assert.deepEqual(g.visited,[0,1]);assert.equal(s.p.inv,0);
});
test('lantern refresh does not multiply its radius twice',()=>{
 const s=setup('lantern'),l={x:0,y:0,t:3,r:50,life:5};s.lamps.push(l);
 for(let i=0;i<2;i++)s.onClosed(s.lampSet,s.lampSet,[]);
 assert.equal(l.r,70);assert.equal(l.t,0);
});
test('dragon trail damages once per half second even at overlaps',()=>{
 const s=setup('dragon'),e=s.spawn('elite',0,0,{hp:100});s.rebuild();
 for(let i=0;i<2;i++)s.dragonTrail({hx:30,hy:0},-30,0);
 s.trailStep();assert.equal(e.hp,93);s.tick=120;s.trailStep();assert.equal(s.trails.length,0);
});
test('fan directs elite inward and adds 30 percent',()=>{
 const s=setup('fan'),e=s.spawn('elite',0,-130);s.fanLink(e);assert.equal(e.ky,48);assert.equal(s.ringBonus(s.lampSet,e),1.3);
});
test('bee launches exactly four per corner',()=>{
 const s=setup('fire');s.gain('bee',false);s.closeLamps(s.lampSet);
 assert.equal(s.shots.filter(q=>q.link).length,12);
});
test('chain hot for four seconds with 18 tick throttle',()=>{
 const s=setup('hammer');s.gain('chain',false);const e=s.spawn('nian',0,-100,{hp:100});s.rebuild();
 const b={x:0,y:-100,r:20};s.heatBall(b);s.heatBall(b);assert.equal(b.hot,240);assert.equal(e.hp,100-PN.D3.LINK.heatHit*s.power(s.has('chain')));
});
test('bellows expands each ring once',()=>{
 const s=setup('hammer');s.gain('bellows',false);s.p.x=s.p.y=0;
 const r=s.leaveEmbers(s.lampSet,0),y=r.pts[2].y;s.spreadFire();s.spreadFire();
 assert.equal(r.pts[2].y,y+40);
});
test('ladle schedules nearest pool first',()=>{
 const s=setup('hammer');s.gain('ladle',false);s.pools=[{x:0,y:20,fuse:-1},{x:0,y:-30,fuse:-1}];
 s.closeLamps(s.lampSet);assert.equal(s.pools[1].fuse,0);assert.ok(s.pools[0].fuse>0);
});
