const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = (name, context) => vm.runInNewContext(fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8'),context);

test('festival roster has 20 unique WebP images including both smith poses',()=>{
  const PN={};script('art/festival',{PN});
  const art=PN.ART_FESTIVAL;
  assert.equal(new Set(Object.values(art).map(v=>v[1])).size,20);
  for(const key of 'mob0 mob1 mob2 mob3 mobquick jump blow clump toy0 toy1 toy2 toy3 cubHD mobfat lionHD kingHD upHD downHD drumHD windHD'.split(' ')){
    const [height,url]=art[key];
    assert.ok(height>0);
    assert.equal(Buffer.from(url.split(',')[1],'base64').toString('ascii',8,12),'WEBP');
  }
});

test('festival voices respect mute and suspension and both king loops have bounded peaks',async()=>{
  const tracks=[],tones=[];
  const param={setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(f){tones.push(f)},exponentialRampToValueAtTime(){}};
  const node=()=>({connect(x){return x},disconnect(){},gain:param,start(){},stop(){},frequency:param});
  class AC {
    currentTime=0;
    createGain=node;createBufferSource=node;
    createDynamicsCompressor(){return {...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}}}
    createOscillator(){this.currentTime++;return {...node(),start(){this.onended()}}}
    createBuffer(n,size){const a=new Float32Array(size);tracks.push(a);return {getChannelData:()=>a}}
    suspend(){}resume(){}
  }
  const PN={};script('core/audio',{PN,window:{AudioContext:AC},document:{createElement:()=>({}),head:{append(){}}}});
  const a=PN.audio;a.levels={music:.4,sfx:.5};a.start();
  for(const by of 'fire charm cracker sword coin dragon fan lantern hammer'.split(' '))a.festival({t:'hit',by});
  assert.equal(new Set(tones.filter(f=>f>1)).size,9);
  const before=tones.length;a.muted=true;a.festival({t:'slam'});a.muted=false;a.suspend(true);a.festival({t:'ult'});a.suspend(false);
  assert.equal(tones.length,before);
  a.tick(-1);await Promise.resolve();a.tick(-2);await Promise.resolve();a.tick(-1);
  assert.equal(tracks.length,2);
  for(const v of tracks)assert.ok(v.every(s=>Math.abs(s)<1)&&v.some(s=>s>.1));
});
