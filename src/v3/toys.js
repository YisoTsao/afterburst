(function(){
  'use strict';
  const PN=globalThis.PN,T=PN.D3.TOY;
  PN.mix3({
    initToys(){
      this.toys=[];this.toySeen={};this.toyRand=PN.makeRng(this.seed*53+67);
      this.toySlot=0;this.drums=0;this.fastUntil=0;
    },
    placeToy(){
      if(this.toys.length>=T.max)return;
      const g=this.lampSet,r=this.toyRand,p=this.p;
      for(let i=0;i<T.tries;i++){
        const a=r()*Math.PI*2,d=T.min+r()*(T.far-T.min),x=p.x+d*Math.cos(a),y=p.y+d*Math.sin(a);
        if(Math.abs(x)>PN.D3.YARD.w-T.touch||Math.abs(y)>PN.D3.YARD.h-T.touch||!this.street.free(x,y,T.touch))continue;
        if(g?.status==='open' && (PN.within3(g.pts,x,y)||g.pts.some(q=>Math.hypot(q.x-x,q.y-y)<T.away)))continue;
        const type=r.int(Math.min(this.wave,this.drums>=2?3:4));
        if(type===3)this.drums++;
        const o={type,x,y,end:this.tick+T.life,stock:T.stock,progress:0};
        this.toys.push(o);
        if(!this.toySeen[type]){this.toySeen[type]=true;this.ev('toyHint',{x,y,type});}
        return o;
      }
    },
    popString(o){
      o.out=true;
      for(let i=0;i<T.count;i++)this.after(T.delay+i*T.gap,()=>{
        const x=o.x+(i-2)*T.spacing,y=o.y;
        this.ev('burst',{x,y,r:T.radius,small:true});
        for(const e of this.around(x,y,T.radius).slice())this.hurtFoe(e,PN.D3.foeHp(Math.min(7,this.wave))*this.tough,false,'toy',true);
      });
    },
    stepToys(){
      if(this.free||this.noToys)return;
      if(this.toyWave!==this.wave){this.toyWave=this.wave;this.toySlot=0;}
      const times=this.kingWave?T.boss:T.at;
      if(this.waveT>=times[this.toySlot]){this.toySlot++;this.placeToy();}
      for(const o of this.toys){
        if(o.out||o.end<=this.tick){o.out=true;continue;}
        const near=Math.hypot(o.x-this.p.x,o.y-this.p.y);
        if(o.type===1){
          if(this.tight && PN.within3(this.tight.pts,o.x,o.y))continue;
          const list=this.around(o.x,o.y,T.touch);
          if(near<=T.touch||list.length>=6||list.some(e=>e.type==='elite'||e.type==='giant'))this.popString(o);
        }else if(o.type===2){
          if(near<=T.table && ++o.progress>=60){o.progress=0;this.heal(T.meal);o.stock-=T.meal;if(!o.stock)o.out=true;}
        }else if(near<=T.touch){
          o.out=true;
          if(o.type===3){
            for(const e of this.foes)if(PN.D3.LINK.mobile.includes(e.type))e.rootUntil=Math.max(e.rootUntil,this.tick+T.stun);
            this.ev('burst',{x:o.x,y:o.y,r:180,small:true});
          }else{
            const k=this.toyRand();
            if(k<T.money){this.coins+=T.coins;this.ev('coin',{x:o.x,y:o.y,n:T.coins});}
            else if(k<T.health)this.heal(T.heal);
            else if(k<T.speed)this.fastUntil=this.tick+T.boost;
            else this.dropGem(o.x,o.y,T.xp,2,true);
          }
        }
      }
      if(this.toys.length)this.toys=this.toys.filter(o=>!o.out);
    }
  },'toys.js');
})();
