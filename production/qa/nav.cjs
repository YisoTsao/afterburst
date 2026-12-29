global.Image=class{};global.document={body:{appendChild:x=>x},createElement:()=>({})}
for(let f of 'core/util core/audio v3/data v3/keep v3/street v3/sim v3/arms v3/beasts v3/lamps v3/talents v3/smith v3/strings v3/bot'.split(' '))require(process.cwd()+'/src/'+f+'.js')
require(process.cwd()+'/paths.js');require(process.cwd()+'/ward.js')
const fs=require('fs')
for(const id of PN.ward.ids){
 const m=PN.D3.MAPS[id], [x,y]=m.start
 const name='../production/v1/navigation/'+id
 fs.mkdirSync(name,{recursive:true})
 const nav={schema:'generate2dmap.map_bundle.v2',id,tile_size:20,world:{width:1800,height:1200,unit:'px'},layers:[{name:'collision',kind:'objects'}],objects:[],collision:{actorRadius:10,ySquash:1,solids:m.solids.map(s=>({shape:'rect',x:s.x+900-s.w/2,y:s.y+600-s.h/2,w:s.w,h:s.h}))},nav:{cell:5},spawns:[{id:'keeper',x:x+900,y:y+600}],interactions:m.safe.flatMap((g,n)=>g.map(([u,v],i)=>({id:'lamp-'+n+'-'+i,x:u+900,y:v+600,radius:14})))}
 fs.writeFileSync(name+'/bundle.json',JSON.stringify(nav,null,2))
}
