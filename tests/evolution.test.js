const test=require('node:test'),assert=require('node:assert/strict'),PN=require('./v3load'),D=PN.D3;
const own=(id)=>D.WEAPONS[id].hero||'girl';
for (const id of Object.keys(D.WEAPONS).filter(k=>k!=='hammer'))test('recipe '+id,()=>{
 const s=new PN.Sim3({seed:1,empty:true,who:own(id),main:id==='fire'?'charm':'fire'});
 const w=s.gain(id,false),recipe=PN.recipe3(id);
 assert.ok(s.fits(recipe));w.lv=5;s.passives[recipe]=1;s.level=8;s.levelUp();
 assert.equal(s.offer.cards[2].kind,'evolution');s.choose(2);assert.ok(w.fused&&w.evolved);
 assert.equal(s.power(w),s.power(s.main),'every weapon hits as hard as the first');assert.equal(s.helperCard(),false);
});
test('all she holds can evolve in one night',()=>{
 const s=new PN.Sim3({seed:2,empty:true,room:5});
 for(const id of ['charm','cracker','coin','sword'])s.gain(id);
 for(const w of s.weapons){w.lv=5;s.passives[PN.recipe3(w.id)]=1;if(w.main)w.branch='A';}
 for(let i=0;i<5;i++)s.openChest(false);
 assert.equal(s.weapons.filter(w=>w.fused).length,5);assert.equal(s.weapons.length,5);
});
test('a weapon with three stars is ripe one level sooner',()=>{
 for(const [stars,ripe] of [[0,false],[3,true]]){
  const s=new PN.Sim3({seed:3,empty:true,stars:{charm:stars}}),w=s.gain('charm');
  w.lv=4;s.passives[PN.recipe3('charm')]=1;assert.equal(s.ripe(w),ripe);
 }
});
