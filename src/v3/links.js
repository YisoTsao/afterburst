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
      e.rootUntil = this.tick + (e.type==='elite' ? T.eliteRoot : T.root);
      if (e.type==='elite') {
        e.seals = Math.min(T.maxSeals,(e.sealRing===g.id ? e.seals : 0)+1);
        e.sealRing=g.id;
      }
      this.signalLink('charm',g);
    },
    ringBonus(g,e) {
      return 1 + (e.sealRing===g.id ? e.seals*T.sealBoost : 0);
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
      if (list.length >= (w.main ? T.cache : T.cacheSub)) return false;
      list.push(b); b.held=g; b.t=b.wait;
      this.signalLink('cracker',g); return true;
    },
    onClosed(g,ring,inn) {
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
        if(e.dead || !T.mobile.includes(e.type) || this.inRing(P,e) || edge(e)>T.pull) continue;
        if(!this.linkDamage('hammer',e,T.shock)) this.push(e,cx-e.x,cy-e.y,Math.hypot(cx-e.x,cy-e.y)/PN.D3.FOES[e.type].knock);
      }
      this.signalLink('hammer',g);
    },
    rekindle(r) {
      if(!r.burnEnd) {
        const w=this.has('fire');
        if(!w || !w.orbs.some(o=>PN.within3(r.pts,o.x,o.y) || r.pts.some((a,i)=>PN.segment3(o.x,o.y,a,r.pts[(i+1)%3])<=T.touch))) return;
        r.burnEnd=this.tick+T.duration; r.next=this.tick;
        this.signalLink('fire',r);
      }
      if(this.tick<r.next || this.tick>=r.burnEnd) return;
      r.next+=T.period;
      for(const e of this.foes) if(this.inRing(r.pts,e)) this.linkDamage('fire',e,T.burn);
    },
    stepLinks() {
      for(const r of this.embers) if(this.tick<r.until || this.tick<r.burnEnd) this.rekindle(r);
      while (this.embers.length && Math.max(this.embers[0].until,this.embers[0].burnEnd||0) <= this.tick) this.embers.shift();
    }
  }, 'links.js');
})();
