global.Image=class{};global.document={body:{appendChild:x=>x},createElement:()=>({})}
for(let f of 'core/util core/audio v3/data v3/keep v3/street v3/sim v3/arms v3/beasts v3/lamps v3/talents v3/smith v3/strings v3/bot'.split(' '))require(process.cwd()+'/src/'+f+'.js')
require(process.cwd()+'/paths.js');require(process.cwd()+'/ward.js')
const assert=require('node:assert/strict')
require(process.cwd()+'/src/v3/profile.js')
const W=PN.ward, P=PN.profile3, store=new Map(),storage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}
P.load(storage)
P.data.cleared={temple:500,river:10,basalt:50}
P.data.coins=103;P.write();P.load(storage)
assert.equal(P.data.coins,103)
assert.equal(W.rank(P),1)
console.log('Save roundtrip, repeat and skipped chapters OK')
for(let i=0;i<12;i++){
 let last=''
 for(let n=0;n<8;n++){
 const s=new PN.Sim3({seed:5,map:'temple',who:(i>>1)===1?'smith':'girl',main:'charm'})
 PN.paths.apply(s,i>>1,i%2,n)
 const data=JSON.stringify([s.p.max,s.path,s.mods.speed,s.mods.hurt])
 assert.notEqual(data,last)
 assert(Number.isFinite(s.mods.speed*s.mods.hurt*s.p.max))
 last=data
 }
}
console.log('84 branch increments OK')
P.data.cleared={}
for(const [i,id] of W.ids.entries()){
 assert.equal(W.rank(P),i)
 P.data.cleared[id]=1
 const st=new PN.Street3(id), m=st.map
 for(const r of [10,26,60]){
 const todo=[st.cell(...m.start)], reached=new Set(todo)
 for(const cell of todo){
 const [x,y]=st.middle(cell)
 for(const k of [cell+1,cell-1,cell+98,cell-98]){
 if(reached.has(k))continue
 const [u,v]=st.middle(k)
 if(Math.abs(u)>900-r||Math.abs(v)>600-r||!st.clear(x,y,u,v,r))continue
 todo.push(k);reached.add(k)
 }}
 let free=0
 for(let x=-890;x<900;x+=20)for(let y=-590;y<600;y+=20)if(Math.abs(x)<=900-r&&Math.abs(y)<=600-r&&st.free(x,y,r))free++
 const safe=m.safe.filter(g=>g.every(([x,y],j)=>reached.has(st.cell(x,y))&&st.clear(x,y,...g[(j+1)%3],r)))
 console.log(id,r,reached.size,free,'triangles',safe.length,'/',m.safe.length)
 if(r===10)assert(safe.length)
 }
}
P.write();P.load(storage);assert.equal(W.rank(P),7)
console.log('7th gate after reload OK')
for(let b=0;b<2;b++)for(let h=0;h<6;h++){
 global.localStorage={['wardPath'+h]:String(b)}
 const s=new PN.Sim3({seed:41,map:'temple',who:h===1?'smith':'girl',main:'charm'})
 W.attach(s,P,{champion:h,branch:b},false)
 assert.equal(s.rank,7)
 const enemy=s.spawn('elite',s.p.x+55,s.p.y,{hp:3000,max:3000})
 s.rebuild()
 s.nextArt=0;s.wardStep()
 assert(s.events.some(e=>e.t==='wardPulse'))
 if(h===2||h===4)assert(s.shots.length>0)
 else assert(enemy.hp<3000)
 for(let j=0;j<42;j++)s.step()
 assert(Number.isFinite(enemy.hp+s.p.hp))
 console.log('cast',h,b,enemy.hp)
}
