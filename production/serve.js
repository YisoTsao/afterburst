import {resolve} from 'node:path'
const root=resolve(import.meta.dir,'../ward6')
const server=Bun.serve({hostname:'127.0.0.1',port:Number(process.env.PORT||5186),async fetch(request){
 const path=decodeURIComponent(new URL(request.url).pathname)
 const file=resolve(root,'.'+(path==='/'?'/index.html':path))
 if(!file.startsWith(root+'/'))return new Response(null,{status:403})
 const asset=Bun.file(file)
 if(!await asset.exists())return new Response(null,{status:404})
 return new Response(asset,{headers:{'Cache-Control':'no-cache'}})
}})
console.log(server.url.href)
