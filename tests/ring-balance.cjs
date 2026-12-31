// Run in each checkout. Workers shard by weapon and seed, producing JSON lines.
const PN=require(process.cwd()+'/tests/v3load.js');
const mains=['dragon','fire','charm','cracker','coin','sword','lantern','fan','hammer'];
const [slot=0,count=1,runs=26]=process.argv.slice(2).map(Number);
for(let i=slot;i<mains.length*runs;i+=count){
 const main=mains[i%mains.length], seed=701+Math.floor(i/mains.length);
 const s=new PN.Sim3({seed,main,who:main==='hammer'?'smith':'girl',map:'temple',tier:1});
 const bot=new PN.Bot3(s,0.55,seed+250);
 let steps=0;
 while(!['won','lost'].includes(s.phase)&&steps++<54000){bot.step();s.step();s.events.length=0;}
 console.log(JSON.stringify({main,seed,result:s.phase,tick:s.tick,rings:s.rings,caught:s.caught,link:s.linkKills||0,score:s.score}));
}
