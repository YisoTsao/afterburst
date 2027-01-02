(function(){
  'use strict';
  const P=globalThis.PN,D=P.D3,T=D.EVO;
  P.recipe3=id=>T.recipes[id]||D.WEAPONS[id]?.recipe;
  P.mix3({
    // Every weapon evolves: full, and with its recipe in hand. The one she set out with first takes a branch and has its own page.
    helperCard(){
      const w=this.weapons.find(w=>!w.main && this.ripe(w));
      if(!w)return false;
      this.offer.cards[2]={kind:'evolution',id:w.id,lv:w.lv};return true;
    },
    evolveHelper(id){
      const w=this.has(id);
      if(!w||w.main||!this.ripe(w))return false;
      this.evolveNow(w);this.advance();return true;
    },
    evolveNow(w){
      w.lv=5;w.fused=true;w.beat=Math.floor(w.t/D.FIRE.swing);
      if(w.main)this.ev('fused',{id:w.id});
      else{w.evolved=true;this.ev('helper',{id:w.id});}
    },
    fusedHit(s,e){
      if(s.kind==='bee' && s.by==='bee' && this.has('bee')?.evolved){
        for(const delta of [-0.45,0.45]){
          const star=this.shoot('frag',s.x,s.y,s.a+delta,T.speed,0.36,T.star*this.power(this.has('bee')),0,4,'bee');
          star.seen.push(e.id);
        }
      }
      if(s.kind!=='charm'||s.met!==3||!this.has('charm')?.fused)return;
      const dist=o=>Math.hypot(o.x-e.x,o.y-e.y);
      for(const o of this.foes.filter(q=>q!==e&&!q.dead&&dist(q)<=T.range).sort((a,b)=>dist(a)-dist(b)).slice(0,3)){
        this.hurtFoe(o,T.bolt*this.power(this.has('charm')),false,'charm');
        this.linkRays.push({x:e.x,y:e.y,tx:o.x,ty:o.y,end:this.tick+D.LINK.flashTicks});
      }
    },
    collectReturn(c){
      this.bags=this.bags.filter(b=>{
        if(Math.hypot(b.x-c.x,b.y-c.y)>T.bag)return true;
        this.coins+=b.n;this.ev('coin',{x:b.x,y:b.y,n:Math.round(b.n)});return false;
      });
    },
  },'evolution.js');
})();
