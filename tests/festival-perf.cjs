const PN=require(process.cwd()+'/tests/v3load.js');
const s=new PN.Sim3({seed:701,empty:true,main:'fire',map:'temple',who:'girl'});
s.free=s.safe=true;
const r=PN.makeRng(750),v=s.view;
for(let i=0;i<750;i++)s.spawn(i%20?'nian':'elite',s.cx+(r()-.5)*v.w*1.9,s.cy+(r()-.5)*v.h*1.9,{hp:1e9,max:1e9});
for(let i=0;i<120;i++){s.step();s.events.length=0}
const a=process.cpuUsage();
for(let i=0;i<360;i++){s.step();s.events.length=0}
const b=process.cpuUsage(a);
console.log(process.cwd().split('/').pop(),s.foes.length,(b.user+b.system)/360000)
