// Each line is eight eighth notes in pentatonic scale degrees. Dots are rests.
(()=>{
const themes={
 menu:['2.457.4.','2.04.2..','4.57.975','4.20....'],
 temple:['04.754.2','4.20.245','7.945.42','02.40...'],
 market:['5.45427.','542.02.4','575.97.5','4.2402..'],
 river:['0..24.57','9.7.5..4','2.45..42','0...2.4.'],
 gold_market:['4.740245','7.457.94','57542.42','04.72.0.'],
 bamboo:['7..54.20','2.420.24','5..79.75','452.0...'],
 fire_altar:['024.5475','749.7452','45427597','5420.420'],
 basalt:['2..0.42.','5..4.72.','4..5.74.','20.4.0..'],
 shanhai_gate:['0.704975','420.457.','975.7542','04.204.0'],
 giant:['04.0.524','02.0.754','20.275.4','54.2.420'],
 boss:['0.047024','0.075420','2.275245','72405240'],
 rage:['04707542','02457420','24759754','70427540'],
 won:['02457.9.','7.9.....','457.9.7.','9.......'],
 lost:['54..2...','4..20...','2..0....','0.......']
}
PN.music={
 scene:'menu',
 update(s,play){
 const end=s&&['won','lost'].includes(s.phase)
 this.scene=end?s.phase:!play?'menu':s.king?(s.king.hp<.35*s.king.max?'rage':'boss'):s.giant?'giant':s.map
 },
 note(bar,step){
 if(step%2)return
 const x=themes[this.scene]?.[bar][step>>1]
 if(x&&x!=='.')return Number(x)
 }
}
})()
