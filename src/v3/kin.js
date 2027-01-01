/* 劈哩啪年 V3: the beasts that bring a street's new rules. Each walks in from its own level on (D.KIN.from) and takes the place of a
   plain or quick one. jump: lands where she stood. blow: fills its cheeks, then rushes down a marked lane. clump: breaks in two,
   unless it goes up in a ring of lamps. */
(function(){
  'use strict';
  const P=globalThis.PN,D=P.D3,T=D.KIN;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  P.mix3({
    initKin(){this.slotsOf={jump:0,blow:0,clump:0};},
    /* Which of the five rules hold tonight. The endless run adds one every three waves and leaves the giants' company out. */
    get rule(){return this.mode==='endless'?Math.min(4,1+Math.floor((this.wave-1)/3)):Math.min(5,this.tier+1);},
    variant(e){
      if(e.type!=='nian' && e.type!=='quick')return e;
      for(const tag of ['clump','blow','jump']){
        const k=T[tag];
        if(this.rule<k.from || this.wave<(k.wave||2))continue;
        if(++this.slotsOf[tag]<k.every)continue;
        if(k.cap && this.foes.filter(o=>o.variant===tag&&!o.dead).length>=k.cap)continue;
        this.slotsOf[tag]=0;this.setKin(e,tag);return e;
      }
      return e;
    },
    setKin(e,tag){
      const k=T[tag];e.variant=tag;e.r=k.r;
      e.hp=e.max=Math.round(D.foeHp(Math.min(7,this.wave))*this.tough*k.hp);
      if(!this.met[tag])this.ev('newKin',{id:tag});
      this.met[tag]=1;
    },
    /* true: it has spent this step on its own business */
    stepKin(e,dt){
      const p=this.p,k=T[e.variant];
      if(e.variant==='clump')return false;
      if(this.tight && this.inRing(this.tight.pts,e)){e.land=null;return false;}
      if(e.variant==='jump'){
        if(e.land){
          if(this.tick>=e.land.at){
            e.x=e.land.x;e.y=e.land.y;this.street.keep(e,e.r);
            if(dist(p,e)<=k.radius)this.hurt(k.hit,'quick');
            e.land=null;e.rest=this.tick+k.rest;
          }
          return true;
        }
        const d=dist(p,e);
        if(this.tick>=e.rest && d>=k.near && d<=k.far && this.foes.filter(q=>q.land&&!q.dead).length<k.busy){
          e.land={x:p.x,y:p.y,at:this.tick+k.warn};return true;
        }
        return false;
      }
      if(e.run){
        this.slideStep(e,dt);return true;
      }
      if(e.puff){if(this.tick>=e.puff)e.puff=0;return true;}
      if(this.tick<e.rest || !this.seen(e))return false;
      const d=dist(p,e);
      if(d<k.near || d>k.far || this.foes.filter(q=>q.puff&&!q.dead).length>=k.busy)return false;
      const a=Math.atan2(p.y-e.y,p.x-e.x),id=e.id;
      e.puff=this.tick+k.warn;e.rest=this.tick+k.rest;
      this.warn({owner:e,by:'blow',kind:'lane',x:e.x,y:e.y,a,len:k.len,w:k.w,wait:k.warn/60,dmg:k.hit,charge:true,
        then:()=>{if(!e.dead&&e.id===id)this.slide(e,a,k.len,k.run/60);}});
      return true;
    },
    breakClump(e,by){
      if(e.variant==='blow')this.hazards=this.hazards.filter(h=>h.owner!==e);
      if(by==='lamp'||e.variant!=='clump')return;
      for(const dir of [-1,1])if(this.foes.length<D.MAX_FOES){
        const hp=Math.max(1,Math.round(e.max/8));
        this.spawn('nian',e.x+dir*8,e.y,{hp,max:hp,part:e.part/2});
      }
    }
  },'kin.js');
})();
