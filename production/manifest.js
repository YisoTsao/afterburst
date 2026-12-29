import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {join} from 'node:path'
function files(root){return readdirSync(root).sort().flatMap(x=>{const p=join(root,x);return statSync(p).isDirectory()?files(p):[p]})}
const read=x=>JSON.parse(readFileSync(x))
const sources={cast:'masters',strike:'clean',mobs:'V5 minions.png',giants:'giant',shrines:'props',stride:'stride',fx:'fx',fox:'fox-final',bite:'bite'}
const inventory=files('../ward6').map(p=>{
 const file=p.slice(9),data=readFileSync(p),key=file.split('/').at(-1).split('.')[0]
 const source=file.startsWith('art/')?(sources[key]||'terrain'):file==='score.js'?'V5 user temple demo':'V5 DevKit + ward6 source'
 return {id:'LW6/'+file,file,source,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')}
})
const sheet=(type,count,file,first=0)=>Array.from({length:count},(_,i)=>({id:type+'_'+String(i+1).padStart(3,'0'),file:'art/'+file,cell:first+i}))
const cells=[...sheet('HERO',6,'cast.webp'),...sheet('BOSS',8,'cast.webp',8),...sheet('GIANT',24,'giants.webp'),...sheet('MOB',25,'mobs.webp'),...sheet('BUILDING',8,'shrines.webp'),...sheet('ALTAR',8,'shrines.webp',8),...sheet('BITE',25,'bite.webp'),...sheet('STEP',24,'stride.webp'),...sheet('ATTACK',16,'strike.webp'),...sheet('FOX',2,'fox.png'),...sheet('FX',66,'fx.png')]
for(let i=25;i<27;i++)cells.push({id:'MOB_0'+(i+1),file:'art/strike.webp',cell:i-19})
await Bun.write('ASSET_MANIFEST.json',JSON.stringify({version:'v1',sourceRoot:'production/v1',forge:'76e432ef1901038731ef4404508fe63ab9468342',inventory,cells},null,2))
const warnings=[]
for(const name of ['masters','poses','clean','stride','giant','bite','props']){
 const path='v1/'+name+'/pipeline-meta.json'
 for(const check of read(path).qa.checks)if(['warn','fail'].includes(check.status))warnings.push({file:path,...check})
}
await Bun.write('qa/forge-warnings.json',JSON.stringify(warnings,null,2))
console.log(inventory.length,inventory.reduce((s,x)=>s+x.bytes,0),warnings.length)
