import {chromium} from 'playwright'
import {resolve} from 'node:path'
const dir=resolve('../ward6')
const server=Bun.serve({hostname:'127.0.0.1',port:0,fetch(req){
 const path=new URL(req.url).pathname
 if(path==='/embed')return new Response('<body style="margin:0"><iframe src="/index.html#v3" width="100%" height="100%" style="border:0"></iframe>',{headers:{'content-type':'text/html'}})
 const f=resolve(dir,'.'+path)
 return f.startsWith(dir+'/')?new Response(Bun.file(f)):new Response('',{status:403})
}})
const proc=Bun.spawn([chromium.executablePath().replace('chromium-1259/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing','chromium_headless_shell-1260/chrome-headless-shell-mac-arm64/chrome-headless-shell'),'--headless','--enable-unsafe-swiftshader','--use-angle=metal','--user-data-dir=/private/tmp/ward-browser-'+process.pid,'--remote-debugging-port=19389'],{stderr:'inherit'})
await Bun.sleep(1700)
const browser=await chromium.connectOverCDP('http://127.0.0.1:19389')
try{
for(const [width,height] of [[1280,720],[390,844],[844,390]]){
const p=await browser.newPage({locale:"zh-TW",viewport:{width,height},hasTouch:width<1000})
p.on('pageerror',e=>console.error(e.stack))
p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.url())})
p.setDefaultTimeout(12000)
await p.goto(server.url+'embed')
const f=p.frames()[1]
await p.waitForTimeout(1300)
await p.screenshot({path:'qa/home'+width+'.png'})
console.log(width,(await f.locator('body').innerText()).slice(0,140))
const hit=async sel=>width<1000?f.locator(sel).tap():f.locator(sel).click()
if(width===1280){
 await f.evaluate(()=>{for(const id of PN.ward.ids)PN.profile3.data.cleared[id]=1})
 for(let i of [2,3,4,5,6,7,8,1]){
 await hit('.maps .wardpick')
 await hit('#ward section button:nth-child('+i+')')
 await p.waitForTimeout(300)
 console.log('map',i,await f.locator('.maps .wardpick').innerText())
 }
}
await hit('.heroes .wardpick')
await hit('#ward section button:nth-child(3)')
await hit('.heroes .wardpick')
await hit('#ward footer button:nth-child(2)')
await p.screenshot({path:'qa/path'+width+'.png'})
await hit('#ward header button')
await hit('#v3 [data-act=go]')
await p.waitForTimeout(1800)
await p.keyboard.down('d')
await p.waitForTimeout(750)
await p.keyboard.up('d')
await p.keyboard.press('Space')
console.log(await f.evaluate(async()=>{
const s=PN.sim3,x=s.p.x,t=performance.now()
let n=0
do{await new Promise(requestAnimationFrame);n++}while(performance.now()-t<2500)
const gl=document.querySelector("#v3c").getContext("webgl2");return {renderer:gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL),x,hero:s.champion,fps:1000*n/(performance.now()-t),time:s.t,state:s.phase,build:localStorage.wardPath2}
}))
await p.screenshot({path:'qa/battle'+width+'.png'})
if(width===1280){
 await f.evaluate(()=>{
 const s=PN.sim3;s.safe=true;s.callKing();s.king.x=s.p.x+140;s.king.y=s.p.y+30;s.king.specialAt=s.t+.3
 })
 await p.waitForTimeout(850)
 await p.screenshot({path:'qa/stone.png'})
 console.log('stress',await f.evaluate(async()=>{
 const s=PN.sim3
 for(let i=0;i<500;i++){
 const a=i*2.4,d=110+(i%17)*7
 s.spawn('nian',s.p.x+Math.cos(a)*d,s.p.y+Math.sin(a)*d,{hp:900,max:900})
 }
 const t=performance.now()
 let frames=0
 do{await new Promise(requestAnimationFrame);frames++}while(performance.now()-t<5000)
 return {alive:s.foes.length,fps:frames*1000/(performance.now()-t),time:s.t}
 }))
 await p.screenshot({path:'qa/stress.png'})
}
await p.close()
}
}finally{await browser.close();server.stop();proc.kill()}
