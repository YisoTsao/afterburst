global.Image=class{};global.document={body:{appendChild:x=>x},createElement:()=>({})}
for(let f of 'core/util core/audio v3/data v3/keep v3/street v3/sim v3/arms v3/beasts v3/lamps v3/talents v3/smith v3/strings v3/bot'.split(' '))require(process.cwd()+'/src/'+f+'.js')
require(process.cwd()+'/paths.js');require(process.cwd()+'/ward.js')
const W=PN.ward,P={data:{cleared:{}}}
let seen=new Set()
for(let [i,map] of W.ids.entries()){
 PN.D3.pace(.5);let s=new PN.Sim3({seed:5,map,who:i%6===1?'smith':'girl',main:'charm',owned:['fire','cracker','charm']}),bot=new PN.Bot3(s,.8,32,true)
 W.attach(s,P,{champion:i%6},false);s.safe=true
 if(s.rank!==Math.min(i,7))throw Error('gate')
 let g=[],king=false
 for(let t=0;t<6000&&s.phase!=='won';t++){
 bot.step();s.step();if(s.giant&&!g.includes(s.giant.kind))g.push(s.giant.kind)
 if(s.king)king=true
 if(t%15===0)for(let e of s.foes)if(e.skin>=0)seen.add(e.skin)
 if(s.king&&s.t>35)s.hurtFoe(s.king,100000,true,"charm");s.events.length=0
 }
 console.log(map,s.phase,s.t,g,king,s.kills,s.rings,s.rank)
 P.data.cleared[map]=1
}
console.log('species',seen.size,[...seen].sort((a,b)=>a-b))
