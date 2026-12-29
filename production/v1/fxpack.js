import {readdirSync} from 'node:fs'
let files=[], clips={}
for(let {id} of (await Bun.file('effects.json').json()).effects){
 const seq=readdirSync('fx/frames').filter(x=>x.startsWith(id+'-')).sort()
 clips[id]=[files.length,seq.length]
 files.push(...seq.map(x=>'fx/frames/'+x))
}
Bun.spawnSync(['magick','montage',...files,'-geometry','64x64+0+0','-tile','11x6','-background','none','../../ward6/art/fx.png'])
await Bun.write('../../ward6/clips.js','PN.clips='+JSON.stringify(clips))
