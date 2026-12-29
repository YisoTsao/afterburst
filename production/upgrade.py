from pathlib import Path
p=Path('ward.js')
s=p.read_text().replace('let selected=0','''const builds=Array(6).fill(0)
try{builds.forEach((_,i)=>builds[i]=Number(localStorage['wardPath'+i]==='1'))}catch{}
let selected=0''')
s=s.replace('join(\'\')+\'</p>\'}',"""join('')+'</p>'
 const choices=f.appendChild(document.createElement('div'))
 function refresh(){
 choices.replaceChildren()
 for(let b=0;b<2;b++){
 const row=PN.paths.rows[hero*2+b],btn=choices.appendChild(document.createElement('button'))
 btn.setAttribute('aria-pressed',String(builds[hero]===b))
 btn.innerHTML='<b>'+row[0]+'</b><small>'+row.slice(1).map((label,j)=>(j<n?'✓ ':j+1+' · ')+label).join('　')+'</small>'
 btn.onclick=()=>{builds[hero]=b;try{localStorage['wardPath'+hero]=b}catch{}refresh()}
 }
 }
 refresh()
 }""")
s=s.replace('PN.audio.zone=idx(s);', '''PN.paths.apply(s,skin(s),builds[skin(s)],n)
 s.realmBonus=challenge?0:5*(idx(s)+1)
 PN.audio.zone=idx(s);''')
s=s.replace('e.hasteUntil=0','e.exposed=0;e.hasteUntil=0').replace('return e.skin===14','if(e.exposed>this.t)return 1+this.path.break\n return e.skin===14')
s=s.replace('if(t>=this.nextArt){','''const path=this.path
 if(path&&t>=this.nextArt){''').replace('<(H===4?400','<path.range+(H===4?400').replace('t+(n>=4?3:4);let dmg=', 't+(n>=4?3:4)-path.period;let dmg=path.damage*')
a=s.index(' for(let j=0;j<count;j++)')
b=s.index(' for(let e of near)',a)
s=s[:a]+''' count+=path.extra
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
'''+s[b:]
s=s.replace('*52*full','*52*full*path.push').replace('e.slow=n>=5&&H===3?2.8:1.8','e.slow=(n>=5&&H===3?2.8:1.8)+path.bind').replace('e.burn=n>=5&&H===1?3:2','if(path.break)e.exposed=t+2;e.burn=(n>=5&&H===1?3:2)+path.time').replace('dmg*.65*full','dmg*.65*full*path.dot')
s=s.replace("this.ev('wardPulse',{h:H})","this.ev('wardPulse',{h:H,a:aim(near[0])})")
s=s.replace('k.specialAt=t+6-phase;',"""this.ev('beastArt',{i,phase})
 k.specialAt=t+6-phase;""")
s=s.replace('if(++e.cracks>=12)e.shieldEnd=0','if(++e.cracks>=12){e.shieldEnd=0;this.ev("shatter",{x:e.x,y:e.y})}')
s=s.replace('close.call(this,g)',"""close.call(this,g)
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
 }""")
s=s.replace("let i=ids.indexOf(map);if(i<3)return",'''let i=ids.indexOf(map),tile=tiles[i]
 if(tile?.naturalWidth){
 c.save();c.globalAlpha=.68
 for(let x=-900;x<900;x+=360)for(let y=-600;y<600;y+=300)c.drawImage(tile,x*K,y*K,360*K,300*K)
 c.restore();return
 }
 if(i<3)return''')
s=s.replace('function atlas(cut){','''const tiles=[], strike=new Image, fx=new Image
 function load(view,map){
 activeView=view
 const i=ids.indexOf(map)
 if(i<0||tiles[i])return
 const tile=tiles[i]=new Image
 tile.onload=()=>{if(view.map===map){view.look=-1;view.setLook(D.MAPS[map].look)}}
 tile.src='art/'+i+'.webp'
 }
 for(const img of [strike,fx])img.onload=()=>activeView?.rebuild()
 strike.src='art/strike.webp';fx.src='art/fx.png'
 function atlas(cut){
 if(strike.naturalWidth)for(let j=0;j<16;j++){
 const z=j===6||j===7?48:120
 cut('strike'+j,[-z/2,-z*.91,z,z],1,0,c=>c.drawImage(strike,j%4*192,(j>>2)*192,192,192,-z/2,-z*.91,z,z))
 }
 if(fx.naturalWidth)for(let j=0;j<66;j++)cut('burst'+j,[-32,-32,64,64],1,0,c=>c.drawImage(fx,j%11*64,Math.floor(j/11)*64,64,64,-32,-32,64,64))''')
s=s.replace('if(k===7&&s.who==="smith")return false; ','').replace('sprite=R.S[\'ward\'+j],a=PN.rgba',"""pose=PN.motion.sample(s,k,q,t),sprite=R.S['strike'+(j>=41?j-35:j)]&&(j>=41||j<16&&pose.strike)?R.S['strike'+(j>=41?j-35:j)]:R.S['ward'+j],a=PN.rgba""")
s=s.replace('size*(q.face||1),size,Math.sin(t*5+x)*.035','size*(k===7?1:q.face||1),size,0').replace('put(q.x,q.y+Math.sin(t*7+q.x)*2,1);','''put(q.x,q.y,pose.alpha)
 if(k===7)PN.motion.paint(R,s,q,t)
 ''').replace('let A=PN.audio','let A=PN.audio;PN.motion.event(e,s,skin(s))').replace('PN.ward={mini','PN.ward={load,mini')
p.write_text(s)
