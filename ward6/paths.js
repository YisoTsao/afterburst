(()=>{
// Each row is a build. Columns follow the seven story seals in order.
const rows=[
 ['爆竹連鎖','爆風 +18','爆傷 +15%','爆風 +12','冷卻 −0.3s','連爆 30%','爆風 +20','連爆 65%'],
 ['醒獅守護','生命 +10','震退 +20%','減傷 6%','震退 +30%','震退回血 2','減傷 5%','震退回血 5'],
 ['鐵花爆破','灼傷 +15%','火圈 +16','燃燒 +0.5s','灼傷 +20%','火圈 +18','燃燒 +0.5s','餘爆 70%'],
 ['破甲重錘','破甲 10%','重擊 +15%','破甲 +5%','冷卻 −0.3s','破甲 +10%','重擊 +20%','破甲 +15%'],
 ['萬狐追擊','狐火 +1','追蹤距離 +30','狐火 +1','冷卻 −0.3s','狐火 +1','狐火傷害 +15%','狐火 +2'],
 ['魅惑控場','魅惑 0.6s','魅惑 +0.2s','追蹤距離 +45','魅惑 +0.3s','狐火 +2','魅惑 +0.3s','魅惑 +0.6s'],
 ['劇毒蔓延','毒圈 +15','毒傷 +15%','毒圈 +12','毒傷 +20%','毒時 +1s','毒圈 +18','毒傷 +40%'],
 ['蛇影劍舞','移速 +4%','劍傷 +18%','冷卻 −0.2s','移速 +4%','劍傷 +22%','冷卻 −0.3s','追斬 80%'],
 ['金烏狙擊','射程 +45','狙擊 +15%','射程 +40','狙擊 +15%','穿透 +2','冷卻 −0.4s','狙擊 +40%'],
 ['萬箭穿心','扇射 +1','穿透 +1','扇射 +1','射程 +50','扇射 +1','穿透 +2','扇射 +2'],
 ['潮汐控場','潮圈 +18','緩速 +0.4s','潮圈 +14','冷卻 −0.3s','緩速 +0.5s','潮圈 +15','緩速 +1s'],
 ['神水回復','回復 +1','生命 +10','回復 +1','冷卻 −0.3s','回復 +2','生命 +15','回復 +3']
]
function apply(s,h,b,n){
 const id=h*2+b, at=(...v)=>v.slice(0,n).reduce((a,x)=>a+x,0)
 const a=s.path={range:0,damage:1,period:0,dot:1,time:0,push:1,heal:0,extra:0,pierce:0,bind:0,break:0,echo:0}
 let hp=0
 switch(id){
 case 0:a.range=at(18,0,12,0,0,20);a.damage+=at(0,.15);a.period=at(0,0,0,.3);a.echo=at(0,0,0,0,.3,0,.35);break
 case 1:hp=at(10);a.push+=at(0,.2,0,.3);s.mods.hurt*=1-at(0,0,.06,0,0,.05);a.heal=at(0,0,0,0,2,0,3);break
 case 2:a.dot+=at(.15,0,0,.2);a.range=at(0,16,0,0,18);a.time=at(0,0,.5,0,0,.5);a.echo=at(0,0,0,0,0,0,.7);break
 case 3:a.break=at(.1,0,.05,0,.1,0,.15);a.damage+=at(0,.15,0,0,0,.2);a.period=at(0,0,0,.3);break
 case 4:a.extra=at(1,0,1,0,1,0,2);a.range=at(0,30);a.period=at(0,0,0,.3);a.damage+=at(0,0,0,0,0,.15);break
 case 5:a.bind=at(.6,.2,0,.3,0,.3,.6);a.range=at(0,0,45);a.extra=at(0,0,0,0,2);break
 case 6:a.range=at(15,0,12,0,0,18);a.dot+=at(0,.15,0,.2,0,0,.4);a.time=at(0,0,0,0,1);break
 case 7:s.mods.speed*=1+at(.04,0,0,.04);a.damage+=at(0,.18,0,0,.22);a.period=at(0,0,.2,0,0,.3);a.echo=at(0,0,0,0,0,0,.8);break
 case 8:a.range=at(45,0,40);a.damage+=at(0,.15,0,.15,0,0,.4);a.pierce=at(0,0,0,0,2);a.period=at(0,0,0,0,0,.4);break
 case 9:a.extra=at(1,0,1,0,1,0,2);a.pierce=at(0,1,0,0,0,2);a.range=at(0,0,0,50);break
 case 10:a.range=at(18,0,14,0,0,15);a.bind=at(0,.4,0,0,.5,0,1);a.period=at(0,0,0,.3);break
 case 11:hp=at(0,10,0,0,0,15);a.heal=at(1,0,1,0,2,0,3);a.period=at(0,0,0,.3)
 }
 s.p.max+=hp;s.p.hp+=hp
}
PN.paths={rows,apply}
})()
PN.paths.label=(text)=>{
 if(PN.lang!=='en')return text
 const names=['Chain crackers','Lion guard','Iron bloom','Sunder','Fox hunt','Enchantment','Spreading venom','Blade dance','Sun sniper','Arrow storm','Tides','Spring water']
 const i=PN.paths.rows.findIndex(r=>r[0]===text)
 if(i>=0)return names[i]
 const [word,...rest]=text.split(' ')
 const dict={爆風:'Radius',爆傷:'Burst',冷卻:'Cooldown',連爆:'Echo',生命:'HP',震退:'Push',減傷:'Guard',震退回血:'Heal',灼傷:'Burn',火圈:'Radius',燃燒:'Burn',餘爆:'Echo',破甲:'Expose',重擊:'Smash',狐火:'Wisps',追蹤距離:'Range',狐火傷害:'Wisp damage',魅惑:'Charm',毒圈:'Radius',毒傷:'Poison',毒時:'Duration',移速:'Speed',劍傷:'Blade',追斬:'Echo',射程:'Range',狙擊:'Snipe',穿透:'Pierce',扇射:'Arrows',潮圈:'Radius',緩速:'Slow',回復:'Heal'}
 return (dict[word]||word)+' '+rest.join(' ')
}
