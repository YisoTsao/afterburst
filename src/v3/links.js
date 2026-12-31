/* Triangles outlive the current lamp set. Never reuse a point from the active rope. */
(function () {
  'use strict';
  const PN = globalThis.PN, T = PN.D3.LINK;
  PN.mix3({
    leaveEmbers(g, n) {
      const pts = g.pts.map(({x,y}) => ({x,y}));
      const center = key => pts.reduce((s,p) => s + p[key],0) / pts.length;
      const ring = { id:g.id, pts, x:center('x'), y:center('y'), until:this.tick + T.ticks,
        grade:n >= T.high ? 3 : n >= T.mid ? 2 : 1 };
      this.embers.push(ring);
      return ring;
    },
    signalLink(id,g) {
      const pts = g.pts;
      g.flash = this.tick + T.flashTicks;
      if (this.tick < (this.signals[id] || 0)) return;
      this.signals[id] = this.tick + T.labelTicks;
      this.ev('link', { id, pts, x:pts.reduce((v,p)=>v+p.x,0)/3, y:Math.min(...pts.map(p=>p.y)) });
    },
    linkDamage(id,e,n) {
      const w = this.has(id);
      if (!w || e.dead) return false;
      const killed = this.hurtFoe(e,n*this.power(w),false,id,false,true);
      if (killed) this.linkKills++;
      return killed;
    },
    charmLink(e) {
      const g=this.tight;
      if (!g || !this.inRing(g.pts,e) || !T.mobile.includes(e.type)) return;
      e.rootUntil = this.tick + (e.type==='elite' ? T.eliteRoot : T.root)*(this.luck.charm?1.5:1);
      if (e.type==='elite') {
        e.seals = Math.min(this.luck.charm?6:T.maxSeals,(e.sealRing===g.id ? e.seals : 0)+1);
        e.sealRing=g.id;
      }
      this.signalLink('charm',g);
    },
    ringBonus(g,e) {
      return 1 + (e.windRing===g.id && e.type==="elite" ? (this.luck.fan?0.45:T.windBonus) : 0) + (e.sealRing===g.id ? e.seals*T.sealBoost : 0);
    },
    holdBomb(b) {
      if (b.kind || b.released) return false;
      if (b.held) {
        if (b.held.status==='open' || this.tick < b.fireAt) { b.t=b.wait; return true; }
        b.released=true; b.held=null; return false;
      }
      const g=this.tight, w=this.has('cracker');
      if (!g || !w || !PN.within3(g.pts,b.x,b.y)) return false;
      const list=g.cache ||= [];
      if (list.length >= (w.main ? (this.luck.cracker?PN.D3.LUCK.boost.cracker:T.cache) : T.cacheSub)) return false;
      list.push(b); b.held=g; b.t=b.wait;
      this.signalLink('cracker',g); return true;
    },
    onClosed(g,ring,inn) {
      for(const o of this.toys)if(!o.out && o.type===1 && PN.within3(g.pts,o.x,o.y))this.popString(o);
      this.payback(g,ring,inn);
      const hive=this.has('bee');
      if(hive)this.launchHive(ring,hive);
      for(const l of this.lamps) if(!l.out && PN.within3(g.pts,l.x,l.y)) {
        if(!l.full)l.r*=T.lightScale;
        l.full=true;l.t=0;l.next=this.tick+T.lightGap; this.signalLink('lantern',ring);
      }
      if(this.has('ladle')) {
        const d=p=>Math.hypot(p.x-ring.x,p.y-ring.y);
        const pools=this.pools.filter(p=>!p.out && p.fuse<0 && PN.within3(g.pts,p.x,p.y)).sort((a,b)=>d(a)-d(b));
        pools.forEach((p,i)=>{p.fuse=i*T.poolGap;p.link=true;});
        if(pools.length)this.signalLink('ladle',ring);
      }
      if (g.cache) {
        g.cache.forEach((b,i)=>{ b.fireAt=this.tick+i*T.gap; b.r*=T.blast; b.link=true; });
        this.signalLink('cracker',ring);
      }
    },
    shockLink(x,y) {
      const g=this.tight;
      if (!g || this.tick < this.shockReady) return;
      const P=g.pts, edge=e=>Math.min(...P.map((a,i)=>PN.segment3(e.x,e.y,a,P[(i+1)%3])));
      if (!PN.within3(P,x,y) && edge({x,y})>T.slam) return;
      this.shockReady=this.tick+T.cool;
      const cx=(P[0].x+P[1].x+P[2].x)/3, cy=(P[0].y+P[1].y+P[2].y)/3;
      for(const e of this.foes) {
        if(e.dead || !T.mobile.includes(e.type) || this.inRing(P,e) || edge(e)>(this.luck.hammer?PN.D3.LUCK.boost.hammer:T.pull)) continue;
        if(this.luck.hammer){
          const uid=e.id;
          this.after(0.16,()=>{if(!e.dead && uid===e.id)this.linkDamage('hammer',e,T.shock);});
        }
        if(!this.linkDamage('hammer',e,T.shock)) this.push(e,cx-e.x,cy-e.y,Math.hypot(cx-e.x,cy-e.y)/PN.D3.FOES[e.type].knock);
      }
      this.signalLink('hammer',g);
    },
    rekindle(r) {
      if(!r.burnEnd) {
        const w=this.has('fire');
        if(!w || !w.orbs.some(o=>PN.within3(r.pts,o.x,o.y) || r.pts.some((a,i)=>PN.segment3(o.x,o.y,a,r.pts[(i+1)%3])<=T.touch))) return;
        r.burnEnd=this.tick+(this.luck.fire?PN.D3.LUCK.boost.fire:T.duration); r.next=this.tick;
        this.signalLink('fire',r);
      }
      if(this.tick<r.next || this.tick>=r.burnEnd) return;
      r.next+=T.period;
      for(const e of this.foes) if(this.inRing(r.pts,e)) this.linkDamage('fire',e,T.burn);
    },
    swordLight(a,arc,reach) {
      const g=this.lampSet,p=this.p;
      if(!g || g.status!=='open' || g.visited.length!==1 || g.sword) return;
      for(const [i,q] of g.pts.entries()) {
        const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
        if(q.lit || d>reach+this.lampR || dx*Math.cos(a)+dy*Math.sin(a)<d*Math.cos(arc/2)) continue;
        g.sword=true;this.touchLamp(g,i,true);break;
      }
    },
    ropeBlade(g) {
      if(!this.has('sword')) return;
      const [a,b,c]=g.pts.slice().sort((x,y)=>(x.lit||3)-(y.lit||3));
      for(const e of this.foes) if(!e.dead && PN.segment3(e.x,e.y,a,b)<=T.bladeWidth) {
        if(this.luck.sword){
          const uid=e.id;
          this.after(0.16,()=>{if(!e.dead && uid===e.id)this.linkDamage('sword',e,T.blade);});
        }
        if(!this.linkDamage('sword',e,T.blade))this.push(e,(a.x+b.x+c.x)/3-e.x,(a.y+b.y+c.y)/3-e.y,T.shove);
      }
      this.signalLink('sword',g);
    },
    payback(g,r,inn) {
      const w=this.has('coin');
      if(!w)return;
      let left=w.main?(this.luck.coin?PN.D3.LUCK.boost.coin:T.coins):T.smallCoins;
      const outside=this.foes.filter(e=>!e.dead&&!this.inRing(g.pts,e));
      for(const from of inn) {
        if(!left || from.coinRing!==g.id) continue;
        let best=T.coinRange, target;
        for(const e of outside) {
          if(e.dead)continue;
          const d=Math.hypot(e.x-from.x,e.y-from.y);
          if(d<=best){best=d;target=e;}
        }
        if(!target)continue;
        left--;this.signalLink('coin',r);
        this.linkRays.push({x:from.x,y:from.y,tx:target.x,ty:target.y,end:this.tick+T.flashTicks});
        this.linkDamage('coin',target,T.coinHit);
        if(this.luck.coin){
          const bounce=outside.filter(o=>o!==target && !o.dead && Math.hypot(o.x-target.x,o.y-target.y)<=T.coinRange).sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y))[0];
          if(bounce)this.linkDamage('coin',bounce,T.coinHit);
        }
      }
    },
    fanLink(e) {
      const g=this.tight;
      if(!g || this.inRing(g.pts,e) || !T.mobile.includes(e.type))return false;
      const [a,b,c]=g.pts;
      this.push(e,(a.x+b.x+c.x)/3-e.x,(a.y+b.y+c.y)/3-e.y,T.wind*(this.luck.fan?1.5:1));
      e.windRing=g.id; this.signalLink('fan',g);return true;
    },
    launchHive(r,w) {
      const B=PN.D3.BEE,k=w.lv-1;
      for(const p of r.pts)for(let i=0;i<(this.luck.bee?PN.D3.LUCK.boost.bee:T.rockets);i++) {
        const a=Math.atan2(p.y-r.y,p.x-r.x)+B.arc*(i/((this.luck.bee?PN.D3.LUCK.boost.bee:T.rockets)-1)-0.5);
        this.shoot('bee',p.x,p.y,a,B.speed,B.life,B.dmg[k]*this.power(w),B.pierce[k],B.r*this.wide,'bee').link=true;
      }
      this.signalLink('bee',r);
    },
    heatBall(b) {
      const g=this.tight;
      if(g && PN.segment3(b.x,b.y,g.pts[g.visited[0]],g.pts[g.visited[1]])<=b.r+PN.D3.LAMP.rope/2) {
        if(!(b.hot>this.tick))this.signalLink('chain',g);
        b.hot=this.tick+(this.luck.chain?PN.D3.LUCK.boost.chain:T.heat);
      }
      if(!(b.hot>this.tick))return;
      this.temper(b.x,b.y,b.r);
      for(const e of this.around(b.x,b.y,b.r).slice()) if(this.tick>=e.nextHeat) {
        e.nextHeat=this.tick+T.heatGap; this.linkDamage('chain',e,T.heatHit);
      }
    },
    spreadFire() {
      for(const r of this.embers) {
        if(r.spread || r.until<=this.tick || Math.hypot(this.p.x-r.x,this.p.y-r.y)>T.windRange) continue;
        r.spread=true;
        for(const p of r.pts) {
          const d=Math.hypot(p.x-r.x,p.y-r.y)||1;
          p.x+=(p.x-r.x)*(this.luck.bellows?PN.D3.LUCK.boost.bellows:T.expand)/d;p.y+=(p.y-r.y)*(this.luck.bellows?PN.D3.LUCK.boost.bellows:T.expand)/d;
        }
        for(const e of this.foes)if(this.inRing(r.pts,e))this.linkDamage('bellows',e,T.windHit);
        this.signalLink('bellows',r);
      }
    },
    trailStep() {
      if(!this.trails.length)return;
      while(this.trails.length && this.trails[0].end<=this.tick)this.trails.shift();
      for(const q of this.trails) {
        if(this.tick<q.next)continue;
        q.next+=T.period;
        for(const e of this.around((q.x+q.b.x)/2,(q.y+q.b.y)/2,q.radius).slice()){
          if(e.nextTrail>this.tick || PN.segment3(e.x,e.y,q,q.b)>(this.luck.dragon?33:T.halfTrail))continue;
          e.nextTrail=this.tick+T.period; this.linkDamage('dragon',e,T.dragonDps/2);
        }
      }
    },
    dragonTrail(s,x,y) {
      const b={x:s.hx,y:s.hy};
      this.trails.push({x,y,b,radius:Math.hypot(b.x-x,b.y-y)/2+(this.luck.dragon?33:T.halfTrail),next:this.tick,end:this.tick+(this.luck.dragon?PN.D3.LUCK.boost.dragon:T.trailTicks)});
    },
    stepLinks() {
      this.trailStep();
      while(this.linkRays.length && this.linkRays[0].end<=this.tick)this.linkRays.shift();
      for(const l of this.lamps)if(l.full && l.next<=this.tick && !l.out){
        l.next=this.tick+T.lightGap;
        for(const e of this.around(l.x,l.y,l.r).slice())this.linkDamage('lantern',e,T.lightHit);
      }
      for(const r of this.embers) if(this.tick<r.until || this.tick<r.burnEnd) this.rekindle(r);
      while (this.embers.length && Math.max(this.embers[0].until,this.embers[0].burnEnd||0) <= this.tick) this.embers.shift();
    }
  }, 'links.js');
})();
