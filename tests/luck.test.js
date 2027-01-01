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
test('a giant leaves a big chest, and the first two a choice of luck',()=>{
 const s=make();s.callGiant('lion');s.hurtFoe(s.giant,99999,false,'test');assert.equal(s.chests.length,1);assert.ok(s.chests[0].big);s.advance();
 assert.equal(s.offer.gold,true);assert.equal(s.offer.cards.length,2);
 s.choose(0);s.gems[0].fly=true;for(let i=0;i<900&&s.phase==='play';i++)s.step();assert.equal(s.level,2);
});
test('a full ring pays a chest and one card of its own by itself, each card once',()=>{
 const s=make(),had=new Set();for(let i=0;i<PN.D3.LUCK.ring.length+2;i++){s.ringGift();for(const e of s.events)if(e.t==='ringcard'){assert.ok(!had.has(e.id));had.add(e.id);}s.events.length=0;}
 assert.equal(had.size,PN.D3.LUCK.ring.length);assert.equal(s.chests.length,PN.D3.LUCK.ring.length+2);assert.equal(s.phase,'play');
});
