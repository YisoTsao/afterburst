const test=require('node:test'),assert=require('node:assert/strict'),PN=require('./v3load');
const make=()=>new PN.Sim3({seed:9,empty:true});
for(const id of Object.keys(PN.STR3.zh.luck))test('luck '+id,()=>{
 const s=make(),gold=PN.D3.LUCK.gold.includes(id);
 assert.ok(PN.STR3.en.luck[id][1]);
 if(PN.D3.WEAPONS[id]&&!s.has(id))s.gain(id,false);
 if(gold){s.goldPending=1;s.goldPage();assert.equal(s.autoPick(),false);assert.equal(s.redraw(),false);}
 else s.levelUp();
 const token=s.offer.id;s.offer.cards[0]={kind:gold?'gold':'blue',id};
 assert.ok(s.choose(0,token));assert.equal(s.luck[id],true);
 if(s.has(id))assert.equal(s.has(id).lv,2);
 assert.equal(s.choose(0,token),false);
});
test('real giant gives a manual gold choice before normal XP',()=>{
 const s=make();s.callGiant('lion');s.hurtFoe(s.giant,99999,false,'test');s.advance();
 s.prize('dash',s.offer.id);assert.equal(s.offer.gold,true);assert.equal(s.offer.cards.length,2);
 s.choose(0);assert.equal(s.level,2);
});
