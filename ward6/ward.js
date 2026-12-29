(()=>{
const D=PN.D3, ids='temple market river gold_market bamboo fire_altar basalt shanhai_gate'.split(' '), tr=(x,y)=>PN.lang==='en'?y:x, words=s=>s.split(' '), names=words('廟埕守夜 狐影夜市 河岸燈會 金玉市集 風竹秘境 赤焰天壇 玄水古城 山海之門'), en=['Temple Yard','Night Market','Lantern River','Gold Bazaar','Bamboo Grove','Fire Altar','Sunken City','Myth Gate'], bosses=words('鎮門石獅 九尾魅狐 青龍潮君 金甲貔貅 白虎山君 朱雀焰皇 玄武玄甲 萬煞年獸王'), be=['Stone Lion','Nine Tails','Azure Dragon','Golden Pixiu','White Tiger','Vermilion Bird','Black Tortoise','Nian Sovereign'],
giants=words('石獅巨獸 震鼓獸 巡門風獸 快尾狐 煙鼓獸 幻風狐 潮蟹將 水鼓獸 巡河螭 招財胖獸 金鼓獸 銅錢巨獸 竹魈將 震山鼓獸 風牙虎 灰燼巨獸 焰鼓獸 火羽將 玄甲龜將 石鼓獸 玄蛇將 黑曜石獅 萬煞鼓獸 風煞巨獸'),
mobs=words('小年獸 綠色快獸 精英年獸 石獅仔 鼓靈 狐火仔 影狐 炮年 潑水年 潮蟹 橋頭龜 水泡魚 銅錢靈 偷錢年 金甲獸 胖年 竹魈 風鼬 虎仔 竹箭妖 火羽雛 灰燼獸 炎羽鴉 岩甲龜 冰甲獸 玄蛇仔 混沌影獸'),
me=words('Nian Swift Elite Cub Drummer Wisp Shade Keg Spitter Crab Turtle Puffer Coin Thief Guard Gourd Imp Weasel Tiger Archer Chick Ash Crow Rock Ice Snake Void'),
pools=[[0,1,2,3,4],[0,5,6,7,4],[8,9,10,11,1],[12,14,4,15,0],[16,17,18,19,2],[20,7,21,22,4],[23,8,24,25,15],[0,1,2,26,7,14]],
heroes=words('醒獅少女 阿鐵 九尾狐 青蛇 后羿 洛神'),he=['Lion Dancer','Ah Tie','Hu Li','Qing She','Hou Yi','Luo Shen'],
moves=['獅吼震退近敵','鐵火灼燒近敵','狐火追擊多個目標','蛇毒纏身持續傷害','逐日箭狙擊強敵','水波緩速並回復生命'],english=['Roar repels foes','Burn nearby foes','Seek multiple foes','Poison and bind','Snipe powerful foes','Slow and heal'],
colors=['#2a6170','#9a4156','#38548c','#99612f','#17644c','#aa3926','#164960','#542c67'],
idx=s=>ids.indexOf(s.map),rank=P=>{let n=0;while(n<7&&P.data.cleared[ids[n]])n++;return n},
skin=s=>s.who==='smith'?1:s.champion??selected, giantIndex=k=>['lion','drum','wind'].indexOf(k);
const builds=Array(6).fill(0)
try{builds.forEach((_,i)=>builds[i]=Number(localStorage['wardPath'+i]==='1'))}catch{}
let selected=0
try{selected=Number(localStorage.wardHero)||0;if(!heroes[selected]||selected===1)selected=0}catch{}
const art=new Image,critters=new Image;art.src=globalThis.spiritsURL;critters.src=globalThis.minionsURL
let activeView,chapter=0
if(globalThis.spiritsURL)art.addEventListener("load",()=>{let c=document.createElement("canvas");c.width=c.height=416;c.getContext("2d").drawImage(art,0,0,416,416);document.documentElement.style.setProperty("--portrait","url("+c.toDataURL()+")")})
for(let img of [art,critters])img.onload=()=>{if(activeView)activeView.rebuild()}
ids.forEach((id,i)=>{
 if(i>=3){
 const solids=[],add=(x,y,w,h)=>solids.push({x,y,w,h,kind:'stall'})
 for(let a of [-1,1])for(let b of [-1,1]){
 if(i===3){add(350*a,200*b,250,60);add(700*a,350*b,180,72)}
 if(i===4){add(260*a,280*b,58,340);add(600*a,150*b,70,200)}
 if(i===5)add(400*a,250*b,118,118)
 if(i===6){add(430*a,160*b,450,54);add(190*a,400*b,64,155)}
 if(i===7)add(570*a,350*b,88,88)}
 D.MAPS[id]={need:ids[i-1],look:[0,1,2,3,0,1,2,0][i],hp:1.28+(i-3)*.065,start:[0,55],solids,safe:[[[-130,-80],[130,-80],[0,135]]]}
 }
 const m=D.MAPS[id]
 Object.defineProperties(m,{name:{configurable:true,get:()=>tr(names[i],en[i])},tag:{configurable:true,get:()=>tr(bosses[i],be[i])},text:{configurable:true,get:()=>[...pools[i],...i===3?[13]:[]].map(n=>tr(mobs[n],me[n])).join(' · ')}})
})
const modal=document.body.appendChild(document.createElement('dialog'));modal.id='ward'
function menu(P,q){
 const hero=q.who==='smith'?1:selected,stage=ids.indexOf(q.map),n=rank(P),$=s=>document.querySelector('#v3 .choose .'+s)
 function pic(i){return '<i style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'}
 function tile(i,label,sub){return pic(i)+'<span><b>'+label+'</b><small>'+sub+'</small></span>'}
 function cell(cls,i,label,sub,fn){let el=$(cls);el.replaceChildren();let b=el.appendChild(document.createElement('button'));b.className='pill on wardpick';b.innerHTML=tile(i,label,sub)+'<strong>›</strong>';b.onclick=e=>{e.stopPropagation();fn();modal.showModal()}}
 function open(m){
 modal.innerHTML='<header><b>'+tr(m?'山海八境':'鎮獸師 · 專屬天賦',m?'Eight realms':'Keepers & talents')+'</b><button>✕</button></header><section></section>'
 modal.querySelector('button').onclick=()=>modal.close()
 const section=modal.querySelector('section')
 ;(m?ids:heroes).forEach((v,i)=>{
 let b=section.appendChild(document.createElement('button')),map=D.MAPS[v];b.disabled=m&&!P.mapOpen(v);b.className=(m?stage:hero)===i?'chosen':''
 b.innerHTML=m?tile(i+8,(i+1)+' · '+map.name+' / '+map.tag,(b.disabled?tr('通過上一關解鎖','Clear previous realm')+' · ':'')+map.text+' · '+tr('每波首陣 ','First seal ')+tr(blessings[i],boons[i])+' · +'+5*(i+1)+tr(' 通關銅錢',' clear coins')):tile(i,tr(v,he[i]),tr(moves[i],english[i]))
 b.onclick=()=>{modal.close();if(!m){selected=i===1?0:i;try{localStorage.wardHero=selected}catch{}}
 let proxy=document.createElement('button');proxy.dataset[m?'map':'who']=m?v:i===1?'smith':'girl';$('heroes').append(proxy);proxy.click()}
 })
 if(!m){let f=modal.appendChild(document.createElement('footer'));f.innerHTML='<b>'+tr(heroes[hero],he[hero])+' · '+n+'/7</b> '+tr('依序通關，全員永久習得','Clear chapters in order to train all keepers')+'<p>'+talents(hero).map((x,i)=>'<span style="opacity:'+(i<n?1:.65)+'">'+(i<n?'✓ ':i+1+' · ')+x+'</span>').join('')+'</p>'
 const choices=f.appendChild(document.createElement('div'))
 function refresh(){
 choices.replaceChildren()
 for(let b=0;b<2;b++){
 const row=PN.paths.rows[hero*2+b].map(PN.paths.label),btn=choices.appendChild(document.createElement('button'))
 btn.setAttribute('aria-pressed',String(builds[hero]===b))
 btn.innerHTML='<b>'+row[0]+'</b><small>'+row.slice(1).map((label,j)=>(j<n?'✓ ':j+1+' · ')+label).join('　')+'</small>'
 btn.onclick=()=>{builds[hero]=b;try{localStorage['wardPath'+hero]=b}catch{}refresh()}
 }
 }
 refresh()
 }
 }
 cell('heroes',hero,tr(heroes[hero],he[hero]),tr(moves[hero],english[hero])+' · '+n+'/7',()=>open(false))
 cell('maps',stage+8,(stage+1)+' · '+D.MAPS[q.map].name,D.MAPS[q.map].tag,()=>open(true))
}
const ult=words('雙倍擊退 雙倍灼燒 九尾連擊 毒傷翻倍 雙箭齊發 雙倍治療')
function talents(h){return [tr('氣血','HP')+' +12',tr('招式傷害','Skill')+' +20%',tr('移速','Speed')+' +6%',tr('招式間隔','Interval')+' −1s',tr(['獅吼範圍 +35','鐵火延長 1 秒','狐火 +2','纏身延長 1 秒','箭矢穿透 +4','水波範圍 +45'][h],['Roar +35 range','Burn +1s','Two more sparks','Bind +1s','Pierce +4','Wave +45 range'][h]),tr('燈陣時間','Lamp time')+' +2s',tr(ult[h],['Double push','Double burn','Nine sparks','Double toxin','Twin shot','Double heal'][h])]}
function attach(s,P,q,challenge){
 s.champion=challenge?0:q.champion??selected;s.rank=challenge?0:rank(P);let n=s.rank
 if(n>=1){s.p.max+=12;s.p.hp+=12}if(n>=3)s.mods.speed*=1.06;if(n>=6)s.mods.lamp+=2/D.LAMP.time
 PN.paths.apply(s,skin(s),q.branch??builds[skin(s)],n)
 s.realmBonus=challenge?0:5*(idx(s)+1)
 PN.audio.zone=idx(s);s.nextArt=2
}
const blessings=words("回復四點生命 短暫無敵 潮水緩速 銅錢加六 竹風退敵 全場灼燒 燈時延長 招式重置")
const boons=["Heal 4","Brief immunity","Tidal slow","Six coins","Repel","Burn","Longer lamps","Skill reset"]
const stats=[1,1.65,0.8,1,.75,1.1,1.45,1,1,.94,.68,.92,1.15,1.7,.74,.65,1,1.55,1.2,.85,1.16, .86,1.4,.65,.76,1.2,1.36]
PN.mix3({
 decorate(e){
 const i=idx(this),pool=pools[i];e.impact=-10;e.exposed=0;e.hasteUntil=0;e.skin=-1;e.factor=1;e.nextMove=this.t+2+e.id%6;e.shieldEnd=0;e.echoEnd=0;e.specialAt=this.t+3;e.cycle=0
 if(e.type==='king'||e.type==='giant')return
 let n=e.type==='elite'&&pool.includes(2)?2:pool[(e.id*7+this.wave)%pool.length]
 if(this.wave===1&&i===0)n=0
 if(e.type!=='elite'&&n===2)n=pool[0]
 if(i===3&&this.t>12&&this.t>=(this.thiefAt||0)){n=13;this.thiefAt=this.t+45}
 e.skin=n
 if([10,14,15,21,23,24,13].includes(n)){e.hp*=n===13?4:1.6;e.max=e.hp;e.r+=2}
 },
 motion(e,d,dt){
 let n=e.skin,p=this.p,a=Math.atan2(p.y-e.y,p.x-e.x),now=this.t
 e.factor=(stats[n]||1)*(e.hasteUntil>now?1.32:1)
 if(n===13&&now-e.born<6)e.factor=-1.3
 if([5,9,17,25].includes(n)){let f=Math.sin(now*(n===25?6:3)+e.id)*dt*36;e.x-=Math.sin(a)*f;e.y+=Math.cos(a)*f}
 if(n===24&&d<625&&this.frostUntil<now){this.frostUntil=now+2;this.mods.speed*=.8;this.later.push({at:now+1,run:()=>this.mods.speed/=.8})}
 if(d>42000||now<e.nextMove||this.hazards.length>=4||now<(this.mobAt||0))return
 e.nextMove=now+6
 if(n===4){for(let f of this.around(e.x,e.y,70))f.hasteUntil=now+1.8}
 else if([3,6,18,22,26,19].includes(n)){let id=e.id;this.warn({kind:'lane',x:e.x,y:e.y,a,len:n===19?230:115,w:21,by:e.type,dmg:7,wait:.88,then:()=>{if(e.id===id&&!e.dead&&n!==19){e.kx+=Math.cos(a)*90;e.ky+=Math.sin(a)*90}}})}
 else if(n===8||n===11)this.warn({kind:'circle',x:p.x,y:p.y,r:n===8?27:37,wait:n===8?.95:1.35,by:e.type,dmg:6})
 else return
 e.impact=now; this.mobAt=now+1.45
 },
 wardDamage(e){
 if(e.type==='king'&&this.t<e.shieldEnd&&e.stun<=0){if(++e.cracks>=12){e.shieldEnd=0;this.ev("shatter",{x:e.x,y:e.y})};return .42}
 if(e.exposed>this.t)return 1+this.path.break
 return e.skin===14&&this.t-e.born<5?.63:1
 },
 onFell(e){
 if(e.skin===13)this.coins+=30
 if((e.skin===7||e.skin===21)&&this.t>=(this.popAt||0)&&this.hazards.length<5){
 this.popAt=this.t+.55;let x=e.x,y=e.y;this.warn({kind:'circle',x,y,r:36,by:e.type,wait:.85,dmg:6,then:()=>{for(let f of [...this.around(x,y,40)])this.hurtFoe(f,34,false,'cracker')}})}
 },
 wardStep(){
 const p=this.p,k=this.king,i=idx(this),t=this.t,H=skin(this),n=this.rank||0,full=n===7?2:1
 if(!this.frostUntil)this.frostUntil=.01
 const path=this.path
 if(path&&t>=this.nextArt){
 const near=this.foes.filter(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<path.range+(H===4?400:H===2?270:125+(n>=5?(H===0?35:H===5?45:0):0)))
 if(near.length){
 this.nextArt=t+(n>=4?3:4)-path.period;let dmg=path.damage*(20+this.level*2)*(n>=2?1.2:1)
 let aim=e=>Math.atan2(e.y-p.y,e.x-p.x)
 if(H===2||H===4){
 near.sort((a,b)=>b.max-a.max)
 let count=H===4?full:full===2?9:n>=5?7:5
 count+=path.extra
 for(let j=0;j<count;j++){
 const target=near[H===4&&!path.extra?0:j%near.length]
 const shot=this.shoot(H===4?'wave':'charm',p.x,p.y,aim(target)+(j-(count-1)/2)*(path.extra?.08:.02),380,1.5,dmg*(H===4?3:.8),H===4?(n>=5?10:6)+path.pierce:1,8,H===4?'sword':'charm')
 if(H===2){
 shot.seek=target;shot.seekId=target.id
 if(path.bind&&!this.strong(target)){target.slow=path.bind;target.slowBy=-.45}
 }
 }
 }else{
 if(path.heal||H===5)this.heal(path.heal+(H===5?3*full:0))
 if(path.echo){
 const x=p.x,y=p.y
 this.later.push({at:t+.33,run:()=>{
 this.ev('aftershock',{x,y})
 for(const f of [...this.around(x,y,125+path.range)])this.hurtFoe(f,dmg*path.echo,true,this.main.id)
 }})
 }
 for(let e of near){
 let a=aim(e)
 if(!H&&!this.strong(e)){e.kx+=Math.cos(a)*52*full*path.push;e.ky+=Math.sin(a)*52*full*path.push}
 if(H===3||H===5){e.slow=(n>=5&&H===3?2.8:1.8)+path.bind;e.slowBy=H===3?.42:.28}
 if(H===1||H===3){if(path.break)e.exposed=t+2;e.burn=(n>=5&&H===1?3:2)+path.time;e.burnAt=t+.3;e.burnD=dmg*.65*full*path.dot;e.burnBy=this.main.id}
 this.hurtFoe(e,dmg,true,this.main.id)}
 }
 this.ev('wardPulse',{h:H,a:aim(near[0])})
 }}
 if(!k||k.stun>0||t<k.specialAt||!this.seen(k))return
 const phase=k.hp/k.max<.35?2:k.hp/k.max<.7?1:0
 this.ev('beastArt',{i,phase})
 k.specialAt=t+6-phase;let mode=i===7?[0,2,5,4,6][k.cycle%5]:i;k.cycle++
 let a=Math.atan2(p.y-k.y,p.x-k.x)
 const cast=(o)=>this.warn({by:'king',owner:k,x:k.x,y:k.y,dmg:11+phase*2,wait:1.3,...o})
 if(mode===0)cast({kind:'ring',r0:54,r:165,gap:1.55,a:a+1})
 if(mode===1){k.echoEnd=t+3;for(let m of [-1,1])cast({kind:'circle',x:k.x+115*m,y:k.y,r:65})}
 if(mode===2)for(let m of [-1,1])cast({kind:'lane',x:p.x-260,y:p.y+m*67,a:0,len:520,w:74})
 if(mode===3||mode===6){k.shieldEnd=t+3;k.cracks=0;cast({kind:'ring',r0:mode===3?85:32,r:mode===3?190:130,a,gap:1.45})}
 if(mode===4)cast({kind:'lane',len:195,w:60,a,then:()=>{if(!k.dead)this.slide(k,a,195,.35)}})
 if(mode===5)for(let j=-1;j<=1;j++)cast({kind:'circle',x:p.x+92*j,y:p.y+32*j,r:42,wait:1.1+j*.24})
 }
},'ward')
const close=PN.Sim3.prototype.closeLamps
PN.Sim3.prototype.closeLamps=function(g){let k=this.king;if(k&&PN.within3(g.pts,k.x,k.y)){k.echoEnd=k.shieldEnd=0;k.stun=2}close.call(this,g)
 if(this.realmBonus&&this.blessWave!==this.wave){
 this.blessWave=this.wave
 const i=idx(this)
 if(i===0)this.heal(4)
 if(i===1)this.p.inv=Math.max(this.p.inv,1.6)
 if(i===2||i===4)for(const e of this.foes)if(!this.strong(e)){e.slow=2;e.slowBy=i===2?.15:-.35}
 if(i===3)this.coins+=6
 if(i===5)for(const e of this.foes){e.burn=2;e.burnAt=this.t+.3;e.burnD=15;e.burnBy=this.main.id}
 if(i===6)this.mods.lamp+=.03
 if(i===7)this.nextArt=this.t
 this.ev('realm',{i})
 }}
function floor(c,map,K){
 let i=ids.indexOf(map),tile=tiles[i]
 if(tile?.naturalWidth){
 c.save();c.globalAlpha=.53
 for(let x=-900;x<900;x+=360)for(let y=-600;y<600;y+=300){
 const emblem=(x+900)/360%2===0&&(y+600)/300%2===0
 if(emblem)c.drawImage(tile,x*K,y*K,360*K,300*K)
 else for(let row=0;row<4;row++)c.drawImage(tile,0,row%2?220:0,256,36,x*K,(y+75*row)*K,360*K,75*K)
 }
 c.restore();return
 }
 if(i<3)return
 c.save();c.fillStyle=colors[i]+'88';c.fillRect(-900*K,-600*K,1800*K,1200*K)
 c.globalAlpha=.18;c.fillStyle='#ffe898';c.textAlign='center';c.font='bold 65px serif'
 for(let x=-720;x<=720;x+=360)for(let y=-440;y<=440;y+=220){
 c.save();c.translate(x*K,y*K);c.fillText('獅狐龍財竹火水山'[i],0,20);c.strokeStyle=c.fillStyle;c.lineWidth=4;c.beginPath();c.arc(0,0,54,0,Math.PI*2);c.stroke();c.restore()}
 c.restore()
}
const tiles=[], bites=new Image,shrines=new Image, foxArt=new Image, giantArt=new Image,stride=new Image,strike=new Image, fx=new Image
 const cast=i=>[0,1,2,3,4,5,33+i,41+i*3,42+i*3,43+i*3,...pools[i].map(n=>6+n),...(i===3?[19]:[])]
 function load(view,map){
 activeView=view
 const i=ids.indexOf(map)
 if(i>=0)PN.ways.load(view,i,cast(i))
 if(i>=0&&i!==chapter){chapter=i;view.rebuild()} if(i<0||tiles[i])return
 const tile=tiles[i]=new Image
 tile.onload=()=>{if(view.map===map){view.look=-1;view.setLook(D.MAPS[map].look)}}
 tile.src='art/'+i+'.webp'
 }
 for(const img of [bites,shrines,foxArt,giantArt,stride,strike,fx])img.onload=()=>activeView?.rebuild()
 bites.src='art/bite.webp';shrines.src='art/shrines.webp';foxArt.src='art/fox.png';giantArt.src='art/giants.webp';stride.src='art/stride.webp';strike.src='art/strike.webp';fx.src='art/fx.png'
 function atlas(cut){
 PN.ways.atlas(cut,cast(chapter))
 if(bites.naturalWidth)for(let j=0;j<25;j++)cut("bite"+j,[-24,-44,48,48],1,0,c=>c.drawImage(bites,j%5*80,Math.floor(j/5)*80,80,80,-24,-44,48,48))
 if(shrines.naturalWidth)for(const j of [chapter,chapter+8])cut("shrine"+j,[-64,-116,128,128],1,0,c=>c.drawImage(shrines,j%4*160,(j>>2)*160,160,160,-64,-116,128,128))
 if(foxArt.naturalWidth)for(let j=0;j<2;j++)cut("fox"+j,[-64,-123,128,128],1,0,c=>c.drawImage(foxArt,j*128,0,128,128,-64,-123,128,128))
 if(giantArt.naturalWidth)for(let j=chapter*3;j<chapter*3+3;j++)cut("giant"+j,[-48,-87,96,96],1,0,c=>c.drawImage(giantArt,j%4*128,(j>>2)*128,128,128,-48,-87,96,96))
 if(stride.naturalWidth)for(let j=0;j<24;j++)cut("step"+j,[-48,-87,96,96],1,0,c=>c.drawImage(stride,j%4*128,(j>>2)*128,128,128,-48,-87,96,96))
 if(strike.naturalWidth)for(let j=0;j<16;j++){if(j>=8&&j!==8+chapter)continue
 const z=j===6||j===7?48:120
 cut('strike'+j,[-z/2,-z*.91,z,z],1,0,c=>c.drawImage(strike,j%4*192,(j>>2)*192,192,192,-z/2,-z*.91,z,z))
 }
 if(fx.naturalWidth)for(let j=0;j<66;j++)cut('burst'+j,[-32,-32,64,64],1,0,c=>c.drawImage(fx,j%11*64,Math.floor(j/11)*64,64,64,-32,-32,64,64))
 for(let j=0;j<41;j++){if(j>=6&&j<16&&j!==chapter+8)continue;let img=j<16?art:critters;if(!img.naturalWidth)continue
 let n=j<16?4:5,id=j<16?j:j-16,w=img.width/n,h=img.height/n,size=j<16?128:48
 cut('ward'+j,[-size/2,-size*.88,size,size],1,0,c=>{c.drawImage(img,id%n*w,Math.floor(id/n)*h,w,h,-size/2,-size*.88,size,size)})}
}
function mini(s,q){return [3,4,1,5,4,6,9,4,11,15,4,12,16,4,18,21,4,22,23,4,25,3,4,26][idx(s)*3+giantIndex(q.kind)]}
function draw(R,s,k,q,t){
 activeView=R
 const i=idx(s),j=k===7?skin(s):k===1?8+i:k===0&&q.skin>=0?16+q.skin:-1
 if(k===9&&(q[0]==='gate'||q[0]==='booth')&&R.S['shrine'+i]){
 R.sp('shrine'+i,q[1],q[2],q[0]==='gate'?1.65:.94)
 return true
 }
 if(k===12&&R.S['shrine'+(8+i)]){
 const lit=q.q.lit
 R.sp('shrine'+(8+i),q.x,q.y+3,lit?.73:.65,0,lit?PN.rgba(1,1,1,1):PN.rgba(.72,.76,.86,1))
 if(lit)R.sp('star',q.x,q.y-78+Math.sin(t*4)*3,.8,t)
 return true
 }
 if(k===2&&R.S['ward'+(8+i)])return true
 if(j<0||j<41&&!R.S["ward"+j]||j>=41&&!R.S["strike"+(j-35)])return false
 const size=k===7?90:k===1?216:q.r*2.85, pose=PN.motion.sample(s,k,q,t),a=PN.rgba
 if(PN.ways.draw(R,s,q,k===7?j:k===1?33+i:6+q.skin,size,t,pose)){
  if(k===7)PN.motion.paint(R,s,q,t)
  return true
 }
 let sprite=R.S['ward'+j]
 if(j>=41)sprite=R.S['strike'+(j-35)]||sprite
 else if(pose.step!=null)sprite=R.S['step'+(4*j+pose.step)]||sprite
 else if(j===2&&R.S.fox0)sprite=R.S[pose.strike?'fox1':'fox0']
 else if(j<16&&pose.strike)sprite=R.S['strike'+j]||sprite
 else if(j>=16&&pose.strike)sprite=R.S["bite"+(j-16)]||sprite
 const put=(x,y,alpha)=>R.gl.quad(sprite,x,y,size*(k===7?1:q.face||1),size,0,a(1,1,1,alpha),0)
 if(k===1&&s.king){if(s.king.echoEnd>s.t){put(q.x-172,q.y,.48);put(q.x+172,q.y,.48)}if(s.king.shieldEnd>s.t)R.sp('disc',q.x,q.y-70,2,0,a(1,.8,.2,.35))}
 put(q.x,q.y,pose.alpha)
 if(k===7)PN.motion.paint(R,s,q,t)
 return true
}
function sound(e,s){let A=PN.audio;PN.motion.event(e,s,skin(s))
 if(e.t==='wardPulse')A.tone([330,145,690,440,570,520][e.h],.24,'triangle',.1,280)
 if(e.t==='king')A.tone(110+idx(s)*19,.82,'sawtooth',.09,55)
 if(e.t==='lamplit')A.tone([0,470,626,940][e.n],.32,'sine',.16)
}
PN.ward={blessing:i=>tr(blessings[i],boons[i]),giantId:(s,k)=>idx(s)*3+giantIndex(k),load,mini,attach,menu,draw,atlas,floor,sound,ids,pools,rank,boss:s=>tr(bosses[idx(s)],be[idx(s)]),giant:(s,k)=>tr(giants[idx(s)*3+giantIndex(k)],be[idx(s)]+' · '+D.NAMES[k])}
})()
