const test=require('node:test'),assert=require('node:assert/strict'),PN=require('./v3load');
for (const id of Object.keys(PN.D3.WEAPONS).filter(k=>k!=='hammer'))test('helper recipe '+id,()=>{
 const s=new PN.Sim3({seed:1,empty:true,main:id==='fire'?'charm':'fire'});
 const w=s.gain(id,false),recipe=PN.recipe3(id);
 assert.ok(s.fits(recipe));w.lv=5;s.passives[recipe]=1;s.level=8;s.levelUp();
 assert.equal(s.offer.cards[2].kind,'evolution');s.choose(2);assert.equal(s.helper,id);
 assert.equal(s.power(w),0.7);assert.equal(s.helperCard(),false);
});
