(function(){
  'use strict';
  const P=globalThis.PN,D=P.D3,T=D.KIN;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  P.mix3({
    initKin(){
      this.kinRand=P.makeRng(this.seed*149+19);this.blowQuota=0;this.smallSlots=0;this.blown=0;
    },
    kinWave(){
      this.blowQuota=0;
      if(!this.novice && this.wave>=3 && this.kinRand()<T.odds)this.blowQuota=this.tier?2:1;
    },
    variant(e){
      let tag;
      if(e.type==='quick' && [3,5].includes(this.wave) && this.kinRand()<T.jumpOdds && this.foes.filter(o=>o.variant==='jump'&&!o.dead).length<T.cap)tag='jump';
      if(e.type==='nian'){
        if(this.blowQuota){this.blowQuota--;tag='blow';}
        else if(this.wave>=4 && this.wave<=6 && ++this.smallSlots%T.every===0)tag='clump';
      }
      if(!tag)return e;
      this.setKin(e,tag);return e;
    },
    setKin(e,tag){
      const k=T[tag];e.variant=tag;e.r=k.r;
      e.hp=e.max=Math.round(D.foeHp(Math.min(7,this.wave))*this.tough*k.hp);
      if(!this.met[tag])this.ev('newKin',{id:tag});
      this.met[tag]=1;
    },
    stepKin(e,dt){
      const p=this.p,g=this.lampSet,k=T[e.variant];
      if(e.variant==='clump')return false;
      if(e.variant==='jump'){
        if(this.tight && this.inRing(g.pts,e)){e.land=null;return false;}
        if(e.land){
          if(this.tick>=e.land.at){
            e.x=e.land.x;e.y=e.land.y;this.street.keep(e,e.r);
            if(dist(p,e)<=T.radius)this.hurt(T.jump.hit,'quick');
            e.land=null;e.rest=this.tick+T.rest;
          }
          return true;
        }
        const d=dist(p,e);
        if(this.tick>=e.rest && d>=T.near && d<=T.far && this.foes.filter(q=>q.land&&!q.dead).length<(this.novice?1:2)){
          e.land={x:p.x,y:p.y,at:this.tick+T.warn};return true;
        }
        return false;
      }
      if(this.tick<e.rest)return false;
      const target=g?.status==='open'?g.pts.filter(o=>o.lit&&!o.blown).sort((a,b)=>dist(e,a)-dist(e,b))[0]:null;
      if(e.target!==target){e.target=target;e.blow=0;}
      if(!target)return false;
      const d=dist(e,target);
      if(d>T.range){
        e.blow=0;e.x+=(target.x-e.x)/d*k.speed*dt;e.y+=(target.y-e.y)/d*k.speed*dt;this.street.keep(e,e.r);return true;
      }
      if(++e.blow===1)this.ev('blowing',{x:target.x,y:target.y});
      if(e.blow>=T.time){
        target.blown=true;target.lit=0;this.blown++;
        g.visited=g.visited.filter(i=>g.pts[i]!==target);
        g.visited.forEach((i,j)=>g.pts[i].lit=j+1);
        if(g.deadline>=0)g.deadline+=T.extra;
        e.target=null;e.blow=0;
      }
      return true;
    },
    breakClump(e,by){
      if(by==='lamp'||e.variant!=='clump')return;
      for(const dir of [-1,1])if(this.foes.length<D.MAX_FOES){
        const hp=Math.max(1,Math.round(e.max/8));
        this.spawn('nian',e.x+dir*8,e.y,{hp,max:hp,part:e.part/2});
      }
    }
  },'kin.js');
})();
