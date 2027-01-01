const test=require('node:test'),assert=require('node:assert/strict'),P=require('./v3load');
const make=()=>new P.Sim3({empty:true,seed:4});
test('a puffing one marks its road first, then runs down it; whoever steps aside is not hit',()=>{
 for(const aside of [false,true]){
  const s=make();s.tier=2;const e=s.spawn('nian',s.p.x+120,s.p.y);s.setKin(e,'blow');
  assert.equal(s.stepKin(e,1/60),true);assert.equal(s.hazards.length,1);const h=s.hazards[0];assert.equal(h.kind,'lane');assert.equal(h.by,'blow');
  const hp=s.p.hp;s.stepHazards(h.wait-0.02);assert.equal(s.p.hp,hp,'nothing before the mark is full');
  if(aside)s.p.y+=h.w;s.stepHazards(0.05);assert.equal(s.p.hp<hp,!aside);assert.ok(e.run);
 }
});
test('each level of a street brings one kind more',()=>{
 const kinds=tier=>{const s=make();s.tier=tier;s.wave=5;const L=new Set();for(let i=0;i<300;i++){const e=s.variant(s.spawn('nian',300,300));if(e.variant)L.add(e.variant);e.dead=i%2===0;}return [...L].sort().join();};
 assert.equal(kinds(0),'');assert.equal(kinds(1),'jump');assert.equal(kinds(2),'blow,jump');assert.equal(kinds(3),'blow,clump,jump');
});
test('no more jump at once than she can watch',()=>{
 const s=make();s.tier=1;for(let i=0;i<5;i++){const e=s.spawn('quick',s.p.x+80,s.p.y+i);s.setKin(e,'jump');s.stepKin(e,1/60);}
 assert.equal(s.foes.filter(e=>e.land).length,P.D3.KIN.jump.busy);
});
test('huddle splits unless taken in a ring',()=>{
 for(const by of ['lamp','fire']){
 const s=make(),e=s.spawn('nian',0,0);s.setKin(e,'clump');s.kill(e,by);
 assert.equal(s.foes.filter(o=>!o.dead).length,by==='lamp'?0:2);
 }
});
