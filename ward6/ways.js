(()=>{
 const sheets=new Map(), ready=new Set()
 function load(view,chapter,ids){
  if(ready.has(chapter))return
  ready.add(chapter)
  Promise.all(ids.map(id=>{
   if(!sheets.has(id)){
    const image=new Image()
    image.src='art/ways/'+id+'.webp'
    sheets.set(id,{image,loaded:image.decode()})
   }
   return sheets.get(id).loaded
  })).then(()=>view.rebuild()).catch(e=>{ready.delete(chapter);console.error(e)})
 }
 function atlas(cut,ids){
  for(const id of ids){
   const image=sheets.get(id)?.image
   if(!image?.naturalWidth)continue
   const n=id<6||id>=33?40:28
   for(let d=0;d<8;d++)for(let f=0;f<14;f++){
    cut('way'+id+'_'+d+'_'+f,[-n/2,-n*46/56,n,n],1,0,c=>{
     c.drawImage(image,f*56,d*56,56,56,-n/2,-n*46/56,n,n)
    })
   }
  }
 }
 function draw(R,s,q,id,size,t,pose){
  const e=q.actor,hero=id<6,action=hero&&s.action
  const dx=q.x-q.lastX,dy=q.y-q.lastY
  q.lastX=q.x;q.lastY=q.y
  const moving=hero?q.moving:dx*dx+dy*dy>.001
  let angle=hero?Math.atan2(q.ay,q.ax):Math.atan2(s.p.y-e.y,s.p.x-e.x)
  const near=!hero&&Math.hypot(s.p.x-e.x,s.p.y-e.y)<e.r+(s.p.r??10)+7
  const age=hero?0:s.t-e.impact
  const hit=hero?action&&pose.strike:age<.32||e.run||near||pose?.strike
  if(hit&&hero)angle=action.a
  else if(!hit&&moving)angle=hero?Math.atan2(q.vy,q.vx):Math.atan2(dy,dx)
  else if(!hit&&hero)angle=q.facing??angle
  const dir=Math.round(angle*4/Math.PI+8)%8
  q.facing=angle
  const phase=hero?t*13:t*10+e.id
  const progress=hero&&hit?1-(action.end-s.t)/action.duration:age<.32?age/.32:(phase%6)/6
  const f=hit?9+Math.min(4,Math.max(0,Math.floor(progress*5))):moving?1+Math.floor(phase)%8:0
  const pic=R.S['way'+id+'_'+dir+'_'+f]
  if(!pic)return false
  const z=size*1.16
  const put=(x,a)=>R.gl.quad(pic,x,q.y,z,z,0,PN.rgba(1,1,1,a),q.jolt>.6?PN.rgba(1,.9,.7,.5):0)
  if(e&&e===s.king){
   if(e.echoEnd>s.t){put(q.x-172,.48);put(q.x+172,.48)}
   if(e.shieldEnd>s.t)R.sp('disc',q.x,q.y-70,2,0,PN.rgba(1,.8,.2,.35))
  }
  put(q.x,pose?.alpha??1)
  if(hit&&f>=10&&f<=13){
   const u=(f-10)/3, radius=z*(.23+.36*u)
   const hue=id*2.4, color=PN.rgba(.72+.28*Math.cos(hue),.7+.29*Math.cos(hue+2),.72+.28*Math.cos(hue+4),.93-.65*u)
   const count=hero?[7,5,3,6,3,9][id]:3+id%4
   for(let n=0;n<count;n++){
    const v=n/(count-1)-.5
    let a=angle+v*1.6,r=radius,spin=a
    switch(id%6){
     case 0: r*=n%2?.68:1;break
     case 1: a+=u-.5;spin=a+1.57;break
     case 2: a+=Math.sin(u*5+n)*.22;spin=a+u;break
     case 3: a=angle+.32*Math.sin(n+u*6);r*=1+v;break
     case 4: a=angle+v*.42;r*=1.25;spin=a;break
     case 5: a+=.55*u;spin=a+1.57;r*=1+.14*Math.sin(n+u*4);break
    }
    R.gl.quad(R.S.px,q.x+Math.cos(a)*r,q.y-z*.4+Math.sin(a)*r,z*(id%6===4?.33:.13),z*.035,spin,color,0)
   }
  }
  if(hit&&f===11){
   const fx=R.S['burst'+((hero?id:id%6)*6+2)]
   if(fx)R.gl.quad(fx,q.x+Math.cos(angle)*z*.38,q.y-z*.4+Math.sin(angle)*z*.32,z*.78,z*.78,angle,PN.rgba(1,1,1,.85),0)
  }
  return true
 }
 PN.ways={load,atlas,draw}
})()
