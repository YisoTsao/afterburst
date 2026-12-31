const test=require('node:test'),assert=require('node:assert/strict'),P=require('./v3load');
for(const type of [0,1,2,3])test('world pickup '+type,()=>{
 const s=new P.Sim3({seed:45});s.p.hp-=25;s.toyWave=1;s.toys=[{type,x:s.p.x,y:s.p.y,stock:20,progress:0,end:2000}];
 const e=s.spawn('nian',s.p.x,s.p.y);s.rebuild();
 for(let i=0;i<(type===2?240:1);i++)s.stepToys();
 assert.equal(s.toys.length,0);
 if(type===1)assert.equal(s.later.length,5);
 if(type===2)assert.equal(s.p.hp,s.p.max-5);
 if(type===3)assert.equal(e.rootUntil,120);
});
