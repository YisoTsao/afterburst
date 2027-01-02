// Afterburst • audio bus. The sounds live in src/audio as scripts, so a page opened from disk can still play them.
// None of them is asked for before the game can be played: the effects come first, then the music, one song at a time.
(()=>{
 const PN=globalThis.PN, files={}, buffers={}, pending={}, last={}, voices=new Set()
 let ctx,master,music,fx,current,wanted,paused=false
 const cooldown=[0,0,0,0,.68,.17,.31,.115,.145,1,.065]
 const gain=[1,1,1,1,.44,.63,.82,.51,.51,.9,.68]
 const file=i=>i<4?'music'+i:'sounds'
 // One try at a time for each file; one that failed is asked for again the next time it is needed
 function fetchFile(name){
   return files[name]||(files[name]=new Promise((ok,no)=>{
     const s=document.createElement('script')
     s.src=`src/audio/${name}.js`;s.onload=ok;s.onerror=()=>{s.remove();delete files[name];no(new Error(s.src))}
     document.head.append(s)
   }))
 }
 function load(i){
   if(!pending[i]) pending[i]=fetchFile(file(i)).then(()=>{
     const data=Uint8Array.from(atob(PN.audioBank[i]),c=>c.charCodeAt(0)).buffer
     return ctx.decodeAudioData(data)
   }).then(b=>{
     if(i<4 && b.numberOfChannels)for(let c=0;c<b.numberOfChannels;c++){
       const x=b.getChannelData(c),n=Math.round(b.sampleRate*.002)
       for(let j=0;j<n;j++){x[j]*=j/n;x[x.length-1-j]*=j/n}
     }
     PN.audioBank[i]=null;return buffers[i]=b
   },e=>{delete pending[i];throw e})
   return pending[i]
 }
 function ramp(node,v,t=.028){node.gain.setTargetAtTime(v,ctx.currentTime,t)}
 // Each voice shares the existing mixer, limiter, visibility and mute controls.
 const pitch={fire:784,charm:523,cracker:128,sword:1175,coin:1568,dragon:196,fan:392,lantern:659,spear:294}
 const casts={singe:'fire',charm:'charm',toss:'cracker',slash:'sword',coins:'coin',dragon:'dragon',gust:'fan',lamp:'lantern',thrust:'spear'}
 const cues={bees:880,chainrun:210,puff:312,pour:264,dash:430,cannon:103,vortex:233,ult:740,
   pillar:262,bloom:494,fall:311,pearl:880,link:587,lampclose:1047,helper:932,clang:82,king:65,kingdown:330,
   evolve:988,awake:1319,fused:1109,picked:698,blowing:414,giant:123}
 function ping(key,hz,end,length,type='sine',volume=.095){
   if(!ctx||paused||A.muted||voices.size>=8||!hz)return
   const t=ctx.currentTime
   if(t-(last[key]??-1)<.105)return
   last[key]=t
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006)
   g.gain.exponentialRampToValueAtTime(.0001,t+length)
   o.connect(g).connect(fx);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect()}
   o.start(t);o.stop(t+length+.01)
 }
 // Slips of experience: each in an unbroken run a step higher on the five-tone scale, up to two octaves and then no further
 const STEPS=[0,2,4,7,9]
 function slip(n,size){
   const i=Math.min(n-1,10),hz=523.25*2**((STEPS[i%5]+12*Math.floor(i/5))/12)
   if(size===2)ping('slipbig',hz,hz*1.5,.16,'triangle',.09)
   else ping('slip',hz,hz*1.06,.07,'sine',.045)
 }
 function festival(e,id){
   const hit=e.t==='hit',weapon=hit?(Object.hasOwn(pitch,e.by)?e.by:id):casts[e.t]
   if(weapon){
     const f=pitch[weapon],sharp=['sword','cracker','spear'].includes(weapon)
     ping((hit?'hit':'cast')+weapon,hit?f*.76:f,hit?f*.28:f*(sharp?.45:1.48),hit?.085:.19,sharp?'triangle':'sine',hit?.065:.12)
     return
   }
   let f=cues[e.t]
   if(e.t==='toyHint')f=[1047,147,440,165][e.type]
   if(e.t==='newKin')f={jump:622,blow:370,clump:156}[e.id]
   if(e.t==='strike')f=({drum:92,wind:349,lion:131})[e.h.owner?.kind]||({lane:78,ring:110,claw:146})[e.h.kind]||98
   if(e.t==='lamplit')f=[523,659,784,1047][Math.min(3,e.n-1)]
   if(e.t==='lampclose'||e.t==='ult'||e.t==='kingdown'){
     if(ctx&&!paused&&!A.muted){
       const level=(A.levels||PN.save.data.settings).music*(A.dim?.52:1)
       music.gain.cancelScheduledValues(ctx.currentTime)
       ramp(music,level*.42,.018)
       music.gain.setTargetAtTime(level,ctx.currentTime+.22,.105)
     }
   }
   if(f)ping(e.t,f,f*(e.t==='strike'?.34:1.5),.31,'triangle',.15)
 }
 // Two original eight-bar loops. Pre-render once so background tabs need no timer.
 const scores=[]
 function procession(phase){
   if(scores[phase])return scores[phase]
   const rate=22050,step=phase===2?4608:5880,b=ctx.createBuffer(1,step*64,rate),a=b.getChannelData(0)
   const motif=[0,7,3,10,12,7,5,3,0,3,7,15,10,5,7,-2]
   for(let i=0;i<64;i++){
     const f=146.83*2**((motif[(i+3*(i>>4))%16]+[0,-5,3,0][i>>4])/12)
     for(let j=0;j<step;j++){
       const t=j/rate,u=j/step,w=2*Math.PI*t,env=Math.min(1,j/80)*(1-u)**2
       const drum=Math.sin(w*55+10*(1-Math.exp(-44*t)))*Math.exp(-18*t)
       const pluck=Math.sin(w*f)+.32*Math.sin(w*f*2.01)+.13*Math.sin(w*f*3)
       a[i*step+j]=env*((i%4===0?.48:i%2===0?.23:.05)*drum+(i%2===0||phase===2?.145:.045)*pluck)
     }
   }
   return scores[phase]=b
 }
 function track(i){
   if(!ctx||wanted===i)return
   wanted=i
   const next=i<0?Promise.resolve(procession(-i)):load(i)
   next.then(buffer=>{
     if(wanted!==i||current?.i===i)return
     if(current){ramp(current.g,0,.09);current.s.stop(ctx.currentTime+.55)}
     const s=ctx.createBufferSource(),g=ctx.createGain()
     s.buffer=buffer;s.loop=true;g.gain.value=0;s.connect(g).connect(music)
     s.start();ramp(g,1,.12);current={s,g,i}
   },()=>{if(wanted===i)setTimeout(()=>{if(wanted===i)wanted=undefined},5000)})   // no song: the game goes on, and asks again a little later
 }
 function play(i,rate=1,vol=1){
   if(!ctx||paused||A.muted)return
   const t=ctx.currentTime
   if(t-(last[i]??-10)<cooldown[i]||voices.size>=(i>=9?8:6))return
   last[i]=t
   const emit=()=>{
     if(ctx.currentTime-t>.22||paused||A.muted||voices.size>=8)return
     const s=ctx.createBufferSource(),g=ctx.createGain()
     s.buffer=buffers[i];s.playbackRate.value=rate*(i===9?1:.98+.04*Math.random())
     g.gain.value=gain[i]*vol/Math.sqrt(1+.32*voices.size)
     s.connect(g).connect(fx);voices.add(s);s.onended=()=>voices.delete(s);s.start()
   }
   if(buffers[i])emit();else load(i).then(emit,()=>{})
 }
 const A=PN.audio={
  festival,slip,
  levels:null,muted:false,calm:true,boss:false,heat:0,
  /* Once the game stands ready: bring the files over in the background, in the order they will be heard */
  async fetchAhead(){for(const f of ['sounds','music0','music1','music2','music3'])try{await fetchFile(f)}catch(e){/* asked for again when needed */}},
  start(){
   if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return
    ctx=new AC();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain()
    const lim=ctx.createDynamicsCompressor()
    lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.17
    music.connect(master);fx.connect(master);master.connect(lim).connect(ctx.destination)
    this.apply();for(let i=10;i>=4;i--)load(i).catch(()=>{})
   }
   if(!paused&&ctx.state==='suspended')ctx.resume()
  },
  apply(){if(!ctx)return
   const s=this.levels||PN.save.data.settings
   music.gain.cancelScheduledValues(ctx.currentTime);ramp(master,this.muted?0:.85);ramp(music,s.music*(this.dim?.52:1));ramp(fx,s.sfx)
  },
  suspend(on){paused=on;if(ctx)on?ctx.suspend():ctx.resume()},
  tick(i=this.calm?0:1,dim=false){track(i);if(this.dim!==dim){this.dim=dim;this.apply()}},
  ui(){this.start();play(10)},begin(){this.start();play(9)},
  shell(){play(6)},drum(){play(7,.72)},
  tone(f,d,type,v){play(f>500?8:f<200?7:5,Math.min(1.22,Math.max(.7,f/560)),Math.min(1,.48+v))},
  noise(d,v){play(d>.25?4:7,.9,.65)},
  handle({t,by}){
   if(t==='hit'){if(by==='fire')play(4);play(7);return}
   if(/^(boom|ult|collapse|quake|shock|shellbreak|strike|crack|cannon|burst)$/.test(t))play(6,t==='ult'?.84:1)
   else if(/^(coin|pickup|heal|bell|lamplit|node|relic|grace|offering|pair|goaldone|surprise|hearth|mastery|figure)$/.test(t))play(8)
   else if(/^(won|awaken|levelup|bossdown|giant|foelevel)$/.test(t))play(8,1.25,1.5)
   else if(/^(boss|bosswarn|giantwarn|gong|roar|lost|horn)$/.test(t))play(9,.72,.82)
   else if(/^(charm|dash|bolt|vortex|pull|spit|sweep|feather|pounce|aim|bee|split|cross|dragon)$/.test(t))play(5,t==='charm'?1:.78)
   else if(/^(fountain|ignite|breath|spray|rain|crackle)$/.test(t))play(4)
   else play(7,t==='hurt'?.6:t==='kill'?.87:1,t==='hurt'?1.65:1)
  }
 }
})()
