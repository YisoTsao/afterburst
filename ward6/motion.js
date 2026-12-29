(()=>{
const fxNames=Object.keys(PN.clips)
const actions={swing:"basic",loose:"basic",gust:"basic",dragon:"basic",bees:"basic",charm:"basic",whip:"basic",cannon:'basic',slam:'basic',splash:'basic',slash:'basic',toss:'basic',wardPulse:'skill1',vortex:'skill2',anvil:'skill2',ult:'ultimate',hurt:'hurt',won:'victory',lost:'defeat'}
const timings={basic:.28,skill1:.46,skill2:.55,ultimate:.9,hurt:.18,victory:2,defeat:2}
const pool=[]
function event(e,s,h){
 const state=actions[e.t], a=PN.audio
 if(state&&(!s.action||s.t>=s.action.end||state!=='basic')){
 s.action={state,duration:timings[state],end:s.t+timings[state],a:e.a??Math.atan2(s.p.ay,s.p.ax)}
 a.tone([410,156,700,480,560,620][h]*(state==='hurt'?.5:1),.12,'triangle',.05,state==='hurt'?83:330)
 }
 if(e.t==='beastArt')a.tone(96+e.i*31,.57,'triangle',.13,60+e.phase*30)
 if(e.t==='strike'&&e.h.owner)e.h.owner.impact=s.t
 let id=state&&state!=='hurt'?fxNames[h]:({lampclose:'cleanse',lamplit:'rope',warn:'warning',aftershock:'thunder',shatter:'break',kingdown:'cleanse',singe:'flame'})[e.t]
 if(!id||e.t==='warn'&&e.by!=='king')return
 const list=s.bursts??=[]
 if(list.length>=12)return
 const x=e.x??e.h?.x??s.p.x,y=e.y??e.h?.y??s.p.y
 list.push(Object.assign(pool.pop()||{},{id,x:x*PN.K3,y:y*PN.K3,t:s.t,a:e.a??s.action?.a??0}))
}
function sample(s,k,q,t){
 let state='idle'
 const hero=k===7, actor=q.actor
 if(hero){
 if(s.action&&s.action.end<=s.t){s.action=null;q.completed=(q.completed||0)+1}
 state=s.dashing?'dash':s.action?.state||(q.moving?(Math.hypot(s.input.x,s.input.y)>.75?'run':'walk'):'idle')
 q.direction=(Math.round(Math.atan2(q.ay,q.ax)*4/Math.PI)+8)%8
 }else if(actor){
 state=actor.stun>0?'stunned':actor.run?'charge':s.t-actor.impact<.32?'attack':s.t-actor.hurt<.14?'hurt':k===1&&s.hazards.some(h=>h.owner===actor)?'special':'move'
 }
 const pose=q.pose??={}
 pose.strike=!!timings[state]&&!['hurt','defeat'].includes(state)||['attack','charge','special'].includes(state)
 pose.alpha=state==='hurt'?.75:1
 pose.step=null
 if(hero&&['walk','run','dash'].includes(state)){
 const f=Math.floor(t*(state==='walk'?8:13))
 pose.step=f%4
 if(f!==pose.frame&&f%2===0)pose.footsteps=(pose.footsteps||0)+1
 pose.frame=f
 }
 pose.state=state
 return pose
}
function paint(R,s,q,t){
 const list=s.bursts
 if(!list)return
 for(let i=list.length-1;i>=0;i--){
 const o=list[i],age=s.t-o.t
 if(age>=.30){pool.push(o);list.splice(i,1);continue}
 if(i>=(R.grade==='low'?2:R.grade==='mid'?5:10)||!R.seen(o.x,o.y,130))continue
 const [start,n]=PN.clips[o.id],pic=R.S['burst'+(start+Math.floor(age*n/.30))]
 if(pic)R.gl.quad(pic,o.x,o.y-24,136,136,o.a,PN.rgba(1,1,1,.76),0)
 }
}
PN.motion={event,sample,paint}
})()
