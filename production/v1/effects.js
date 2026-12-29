const names='cracker hammer fox venom arrow tide flame thunder rope warning break cleanse'.split(' ')
const effects=names.map((id,i)=>{
 const primitives=[
 {type:'ring',atMs:0,ramp:'hit',radius:[3,18+i%4],width:[3,1],lifeMs:300},
 {type:'sparks',ramp:'hit',count:5+i%6,angle:0,spread:350,speed:48,lifeMs:270,length:4,gravity:i===3?-40:25}
 ]
 if([1,7,10].includes(i))primitives.push({type:'flash',ramp:'hit',radius:4,rays:6,rayLength:12,lifeMs:120})
 if([2,3,4,5,6].includes(i))primitives.push({type:'slash',ramp:'hit',center:[32,32],radius:16,from:-160,to:35,width:5,trail:.85})
 return {id,durationMs:300,impactMs:90,seed:i+30,ramps:{hit:['light','gold','c'+i,'ink']},primitives}
})
const palette={light:'#fff8dc',gold:'#ffd375',ink:'#462146'}
'fc4321 da6b25 f579c6 4bd082 f9ae2b 4acaff ff7428 b89aff ffae34 ea3857 a8d9e2 4ceabf'.split(' ').forEach((x,i)=>palette['c'+i]='#'+x)
await Bun.write('effects.json',JSON.stringify({schema:'codeart2d.fx.v1',canvas:[64,64],origin:[32,32],routes:['pixel'],palette,effects},null,2))
