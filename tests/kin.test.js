const test=require('node:test'),assert=require('node:assert/strict'),P=require('./v3load');
const make=()=>new P.Sim3({empty:true,seed:4});
test('blowing is interrupted, adds time only on completion, once per post',()=>{
 const s=make(),g=s.lampSet={pts:[{x:0,y:0,lit:1},{x:50,y:0},{x:0,y:50}],visited:[0],status:'open',deadline:100};
 const e=s.spawn('nian',0,0);s.setKin(e,'blow');
 for(let i=0;i<119;i++)s.stepKin(e,1/60);s.hurtFoe(e,1,false,'fire');assert.equal(e.blow,0);
 s.tick=61;for(let i=0;i<120;i++)s.stepKin(e,1/60);
 assert.equal(g.deadline,340);assert.equal(g.visited.length,0);assert.equal(s.blown,1);
 g.pts[0].lit=1;assert.equal(s.stepKin(e,1/60),false);
});
test('tutorial limits jump warnings and suppresses blowers',()=>{
 const s=make();s.novice=true;s.wave=4;
 for(let i=0;i<20;i++)s.kinWave();assert.equal(s.blowQuota,0);
 for(let i=0;i<3;i++){const e=s.spawn('quick',s.p.x+80,s.p.y);s.setKin(e,'jump');s.stepKin(e,1/60);}
 assert.equal(s.foes.filter(e=>e.land).length,1);
});
test('huddle splits unless taken in a ring',()=>{
 for(const by of ['lamp','fire']){
 const s=make(),e=s.spawn('nian',0,0);s.setKin(e,'clump');s.kill(e,by);
 assert.equal(s.foes.filter(o=>!o.dead).length,by==='lamp'?0:2);
 }
});
