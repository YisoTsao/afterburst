(function(){
  'use strict';
  const P=globalThis.PN,D=P.D3,T=D.LUCK;
  P.mix3({
    startLuck(){
      this.drawLuck=P.makeRng(this.seed*73+29);
      this.luck={};this.goldPending=0;this.blueCount=0;this.twins=0;this.carp=0;
    },
    goldPage(){
      const list=T.gold.filter(id=>!this.luck[id]), cards=[];
      while(cards.length<2 && list.length)cards.push({id:list.splice(this.drawLuck.int(list.length),1)[0],kind:'gold'});
      if(!cards.length){this.goldPending=0;this.advance();return;}
      this.phase='levelup';this.offer={id:++this.offers,cards,gold:true};
    },
    blueOffer(){
      if(this.level<T.min || this.drawLuck()>=T.chance)return;
      const ids=[...T.blue,...this.weapons.map(w=>w.id)].filter(id=>!this.luck[id] && !this.offer.cards.slice(0,2).some(c=>c.id===id));
      if(!ids.length)return;
      this.blueCount++;
      this.offer.cards[2]={id:ids[this.drawLuck.int(ids.length)],kind:'blue'};
    },
    takeLuck(c){
      this.luck[c.id]=true;
      const w=this.has(c.id);
      if(w)w.lv=Math.min(5,w.lv+1);
      if(c.id==='feast')for(const q of this.weapons)q.lv=Math.min(5,q.lv+1);
      if(c.kind==='gold')this.goldPending--;
      this.advance();return true;
    },
    lampLuck(){
      if(this.luck.rest)this.heal(T.heal);
      if(this.luck.stride)this.cd.dash=0;
      if(this.luck.guard)this.luckBlast(T.guard,T.hit);
    },
    luckBlast(r,n){
      const {x,y}=this.p;
      for(const e of this.around(x,y,r).slice())if(!this.hurtFoe(e,n,false,'lamp'))this.push(e,e.x-x,e.y-y,r);
      this.ev('burst',{x,y,r,small:true});
    },
    /* A full ring gives a chest, and by itself one of the nine cards that only work with lamps */
    ringGift(){
      const left=T.ring.filter(id=>!this.luck[id]),id=left[this.drawLuck.int(left.length)];
      this.dropChest(this.p,false);
      if(!id)return;
      this.luck[id]=true;this.ev('ringcard',{id});
    },
    ringLuck(n){
      if(this.luck.joy && this.rings%2===0)this.lampNext=this.tick+T.fast;
      if(this.luck.stop && n>=D.LINK.mid)for(const e of this.foes)if(D.LINK.mobile.includes(e.type))e.rootUntil=Math.max(e.rootUntil,this.tick+T.pause);
      if(this.luck.carp){
        const total=Math.min(T.cap,Math.floor(this.caught/T.fish));
        this.p.max+=total-this.carp;this.carp=total;
      }
    },
    netWait(x,y){
      return this.luck.net && this.tight && P.within3(this.tight.pts,x,y)?Math.max(0,this.vortexWait-T.refund):this.vortexWait;
    },
    longRing(Pts,e){
      return this.luck.long && Pts.some((a,i)=>P.segment3(e.x,e.y,a,Pts[(i+1)%3])<=T.extra);
    }
  },'luck.js');
})();
