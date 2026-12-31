/* 劈哩啪年 V3: the grand layer. Her three moves and the ultimate (and 阿鐵's) get pieces far larger than any picture sheet could
   hold, each computed by the graphics card in one quad (`ART` kinds 8 to 12 in render/gl.js):
     8 chrysanthemum shell   9 whirl of fire   10 dragon's breath   11 galaxy   12 shafts of light
   They are added to what fx.js already sets off and change no rule. Where a move really hits is still told by the crisp edge
   of the older drawing, and by the whirls of fire of the ultimate, which stand on the very rim of its reach.
   A piece lies under everybody's feet, or stands over them; those that stand over leave her in sight. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, K = PN.K3, TAU = Math.PI * 2, F = PN.Fx3.prototype, V = PN.View3.prototype, { clamp, lerp } = PN, R = Math.random, rnd = (a, b) => a + (b - a) * R();
  const pair = (t) => [t.hot, t.mid], T = PN.TINTS, VIOLET = [[0.86, 0.66, 1], [0.36, 0.3, 1]], GOLD = [[1, 0.86, 0.42], [1, 0.36, 0.12]], STEEL = [[0.8, 0.92, 1], [0.3, 0.55, 1]], IRON = [[1, 0.8, 0.34], [1, 0.34, 0.06]];
  const FIRE = [[1, 0.6, 0.1], [0.86, 0.12, 0.03]], MANY = [GOLD, [[1, 0.5, 0.62], [1, 0.16, 0.3]], [[0.5, 1, 0.82], [0.1, 0.72, 0.6]], VIOLET, [[0.55, 0.85, 1], [0.2, 0.42, 1]], [[1, 0.7, 0.3], [1, 0.3, 0.55]]];
  const SHELL = 8, WHIRL = 9, BREATH = 10, GALAXY = 11, SHAFTS = 12;

  /* o: under (feet), wait, rot, z, glow (how strongly it also feeds the bloom), follow (stays with the hero) */
  F.piece = function (k, x, y, w, h, dur, c, a, o) { if (this.grand.length > 46) return; o = o || {}; this.grand.push({ k, x, y, w, h, dur, t: -(o.wait || 0), c1: c[0], c2: c[1], a, under: !!o.under, follow: !!o.follow, glow: o.glow === undefined ? 0.4 : o.glow, seed: R(), z: [o.z || 0, 0, 0, 0, o.rot || 0] }); };
  F.mum = function (x, y, r, c, wait, dur) { this.piece(SHELL, x, y, r, r * 0.94, dur || 1.1, c, 1, { wait, z: r / 190, glow: 0.4 }); };
  /* Fire that stands in a ring, one whirl after another all the way round; those behind her are drawn first */
  F.ringOfFire = function (x, y, r, n, w, h, c, wait, dur) { const L = []; for (let i = 0; i < n; i++) { const g = i / n * TAU - Math.PI / 2; L.push([Math.sin(g), g, i]); } L.sort((p, q) => p[0] - q[0]); for (const [s, g, i] of L) { const X = x + Math.cos(g) * r, Y = y + s * r * 0.92; this.piece(WHIRL, X, Y - h * 0.92, w, h, dur * rnd(0.9, 1.1), c, 1, { wait: wait + i * 0.026, glow: 0.3, under: s < -0.1 }); this.soon(wait + i * 0.026, () => { this.light(X, Y - h * 0.4, 230, c[0], dur * 0.8, 0.7); this.fire(X, Y, 26, 2); }); } };
  F.forks = function (x, y, r, n, wait) { for (let i = 0; i < n; i++) this.soon(wait + i * 0.05, () => { const g = i * 2.4 + 0.3; this.zap([x + Math.cos(g) * 30, y + Math.sin(g) * 26, x + Math.cos(g) * r, y + Math.sin(g) * r * 0.92], 2, 0.3, true, false); this.light(x + Math.cos(g) * r, y + Math.sin(g) * r * 0.92, 200, [0.7, 0.85, 1], 0.25, 0.9); }); };
  F.rainOfGold = function (x, y, w, h, n, wait, c) { for (let i = 0; i < n * this.quality; i++) this.soon(wait + R() * 0.9, () => { const p = this.spark(x + rnd(-w, w), y + rnd(-h, h * 0.6), rnd(160, 320), R() * TAU, rnd(4, 40), -rnd(20, 80), c || GOLD[0], rnd(0.7, 1.3), rnd(4, 7), 130, 1); if (p) p.tw = true; }); };

  /* ---- the ultimate ---- r: how far it hits. The show goes on to more than twice that. */
  F.spectacle = function (x, y, r, c, o) {
    const low = this.grade === 'low', v = this.view, far = Math.min(r * 2.5, Math.max(v.w, v.h) * 1.05);
    this.piece(SHAFTS, x, y, far * 1.15, far * 1.08, 2.3, [c[0], c[1]], this.calm ? 0.35 : 0.8, { under: true, follow: true, glow: 0.25 }); this.art(3, x, y, r * 1.95, r * 1.75, 2.1, c[0], c[1], 0.55, true);
    this.mum(x, y, far, c, 0, 1.5); this.mum(x, y, far * 0.62, MANY[(R() * 6) | 0], 0.12, 1.3);
    if (o.rim) this.ringOfFire(x, y, r, low ? 8 : 14, 62, 118, FIRE, 0.1, 1.25);
    this.forks(x, y, r * 1.35, low ? 4 : 9, 0.16);
    const n = low ? 3 : 7; for (let i = 0; i < n; i++) { const g = i / n * TAU + 0.5, d = r * (1.45 + 0.35 * (i % 2)); this.mum(x + Math.cos(g) * d * 1.25, y + Math.sin(g) * d * 0.8, rnd(150, 220), MANY[i % 6], 0.42 + i * 0.11, 1.15); this.soon(0.42 + i * 0.11, () => this.light(x + Math.cos(g) * d * 1.25, y + Math.sin(g) * d * 0.8, 420, MANY[i % 6][0], 0.5, 0.8)); }
    this.soon(0.5, () => { this.wave(x, y, r * 4.4, 0.9, 0.03); this.jolt(0.3, 0.6); }); this.rainOfGold(x, y, v.w * 0.9, v.h * 0.8, 130, 0.5, c[0]);
    this.soon(1.25, () => { this.mum(x, y, far * 0.95, GOLD, 0, 1.6); this.wave(x, y, r * 4, 0.8, 0.034); this.light(x, y, r * 5, [1, 0.85, 0.55], 0.7, 1); this.jolt(0.35, 0.65); for (let i = 0; i < 5; i++) this.show(x, y, v.w * 0.8, v.h * 0.6, 1); });
  };
  const start = F.clear, step = F.step, cannon = F.cannon, ultimate = F.ultimate, handle = F.handle3;
  F.clear = function () { start.call(this); this.grand = []; this.theme = null; this.bird = this.maul = null; };
  F.step = function (dt) { step.call(this, dt); if (!(dt > 0)) return; for (const g of this.grand) g.t += dt; this.grand = this.grand.filter((g) => g.t < g.dur); for (const k of ['bird', 'maul', 'theme']) if (this[k] && (this[k].t += dt) > this[k].dur) this[k] = null; };
  // Keep each effect tied to its simulation object. Decorations expire independently.
  F.ultimate = function(e,S,W) {
    this.theme={id:e.id,x:e.x*K,y:e.y*K,r:e.r*K,awake:e.awake,a:e.a||0,t:0,
      dur:e.awake ? D.SHOW3.times[e.id] : D.SHOW3.small};
    this.call('w_ult',e.x*K,e.y*K,0.75,!this.calm && e.id==='lantern' ? 1.5 : 0);
    if(!this.calm) this.jolt(0.35,0.5);
  };
  V.themeEdges = function(W,t) {
    const q=this.fx.theme;
    if(!q)return;
    const S=W.sim, c=D.SHOW3.inks[q.id], u=q.t/q.dur, a=q.a;
    const ink=PN.rgba(...c,Math.min(0.88,(1-u)*5)), hot=PN.rgba(1,0.92,0.65,0.82);
    const ray=(x,y,r,b,l,w,color)=>this.seg(x+r*Math.cos(b),y+r*Math.sin(b),x+l*Math.cos(b),y+l*Math.sin(b),w,color);
    const arc=(x,y,r,start=0,len=TAU,color=ink)=>{
      const n=D.SHOW3.segments;
      for(let i=0;i<n;i++){
        const b=start+i*len/n,h=b+len/n;
        this.seg(x+r*Math.cos(b),y+r*Math.sin(b),x+r*Math.cos(h),y+r*Math.sin(h),3,color);
      }
    };
    if(!q.awake)arc(q.x,q.y,q.r);
    if(q.awake && ['fire','dragon','coin'].includes(q.id)){
      const nodes=[];
      for(const s of S.sweeps)if(s.by==='ult'){
        const x=s.x*K,y=s.y*K,dx=Math.cos(s.a),dy=Math.sin(s.a);
        for(const sign of [-1,1])ray(x-sign*dy*s.w*K/2,y+sign*dx*s.w*K/2,0,s.a,s.len*K,2,s.home?PN.rgba(0.38,1,0.86,0.8):ink);
        if(s.kind==='coin' && s.hx!==undefined)nodes.push([s.hx*K,s.hy*K]);
      }
      nodes.forEach((p,i)=>this.seg(...p,...nodes[(i+1)%nodes.length],4,hot));
    }
    if(q.awake)for(const b of S.bombs)if(b.by==='ult'&&b.t>=0)arc(b.x*K,b.y*K,b.r*K);
    if(q.id==='hammer'){
      for(const b of S.trees||[]) if(b.t>=0)arc(b.x*K,b.y*K,b.r*K);
      for(let i=0;i<9;i++)ray(q.x,q.y,12,i*TAU/9,q.r*u,4,i%2?ink:hot);
    }else if(q.id==='lantern'){
      for(let i=0;i<8;i++){
        const b=i*TAU/8;
        for(let j=0;j<3;j++){
          const r=q.r*(0.55+j*0.09),x=q.x+r*Math.cos(b),y=q.y+r*Math.sin(b);
          for(const k of [-1,1])ray(x,y,(i>>j)&1?0:5,b+k*Math.PI/2,26,5,ink);
        }
        this.sp('lantern',q.x+q.r*Math.cos(b),q.y+q.r*Math.sin(b)-(this.fx.calm?0:u*q.r),1.2,0,hot);
      }
    }else if(q.id==='fan'){
      if(q.awake)arc(q.x,q.y,q.r,a-Math.PI/2,Math.PI);
      for(let i=-6;i<=6;i++)ray(q.x,q.y,14,a+i*Math.PI/12,q.r*(0.8+0.1*Math.cos(i)),i%2?4:8,i%2?ink:hot);
    }else if(q.id==='sword'){
      if(!this.fx.calm)for(let i=0;i<4;i++)ray(q.x,q.y,0,i*Math.PI/2+0.65,q.r*1.6,4,ink);
    }else if(q.id==='charm'){
      const b=S.bombs.find(b=>b.kind==='edict');
      const x=b?b.x*K:q.x,y=b?b.y*K:q.y;
      for(let i=1;i<=3;i++)for(let j=0;j<4;j++){
        const r=q.r*i/5,angle=j*Math.PI/2;
        this.box(x+r*Math.cos(angle),y+r*Math.sin(angle),2*r,5,angle+Math.PI/2,ink);
      }
    }
    if(!q.awake && q.id!=='hammer'){
      const name=D.SHOW3.icons[q.id];
      for(let i=0;i<5;i++){
        const b=i*TAU/5+(this.fx.calm?0:u),r=q.r*0.74;
        if(this.S[name])this.sp(name,q.x+r*Math.cos(b),q.y+r*Math.sin(b),1.25,b);
        else ray(q.x,q.y,r/2,b,r,8,ink);
      }
    }
  };
  /* ---- the cannon ---- the breath of a dragon down the lane, and a shell where it ends */
  F.cannon = function (e) {
    cannon.call(this, e); const Q = D.CANNON, x = e.x * K, y = e.y * K, c = Math.cos(e.a), s = Math.sin(e.a), L = Q.len * K, W = Q.w * K, at = (d, o) => [x + c * d - s * o, y + s * d + c * o], [mx, my] = at(L * 0.6, 0), [ex, ey] = at(L, 0);
    this.piece(BREATH, mx, my, L * 0.62, W * 1.5, 0.72, FIRE, 1, { rot: e.a, z: L * 0.62 / (W * 1.5), glow: 0.5 }); this.mum(x + c * 30, y + s * 30, 130, GOLD, 0, 0.6); this.mum(ex, ey, 250, GOLD, 0.16, 1.1); this.mum(ex, ey, 150, MANY[1], 0.24, 0.9);
    this.soon(0.17, () => { this.blast('bomb', ex, ey, W * 0.95, { lv: 6, tint: T.fire }); this.light(ex, ey, 520, [1, 0.7, 0.32], 0.5, 1); this.jolt(0.24, 0.6); });
    for (let i = 0; i < 3; i++) { const d = L * (0.3 + 0.3 * i); for (const o of [-1, 1]) { const [X, Y] = at(d, o * W * 0.62); this.piece(WHIRL, X, Y - 62, 36, 70, 0.7, FIRE, 1, { wait: 0.05 + i * 0.05, glow: 0.25 }); } }
    this.soon(0.06, () => this.zap([x + c * 40, y + s * 40, ex, ey], 2, 0.24, true, false));
  };
  F.handle3 = function (e, S, W) {
    handle.call(this, e, S, W); const x = e.x * K, y = e.y * K;
    if (e.t === 'dash') {
      const X = e.x1 * K, Y = e.y1 * K, L = Math.hypot(X - x, Y - y) || 1, a = Math.atan2(Y - y, X - x); this.piece(BREATH, lerp(x, X, 0.42), lerp(y, Y, 0.42) - 8, L * 0.72, 78, 0.6, FIRE, 1, { rot: a, z: L * 0.72 / 78, glow: 0.45, under: true });
      this.mum(x, y, 110, GOLD, 0, 0.6); this.mum(X, Y, 215, GOLD, 0.13, 0.85); this.soon(0.14, () => { this.wave(X, Y, 260, 0.4, 0.02); this.blast('gong', X, Y, 96, { lv: 4, tint: T.fire }); this.light(X, Y, 340, [1, 0.66, 0.3], 0.4, 0.9); this.paper(X, Y, 16, 1.4); }); for (const o of [-1, 1]) this.piece(WHIRL, X - Math.sin(a) * o * 46, Y + Math.cos(a) * o * 46 - 52, 34, 62, 0.6, FIRE, 1, { wait: 0.13, glow: 0.25 });
    } else if (e.t === 'vortex') {
      const r = S.whirlR * K, life = D.VORTEX.time; this.piece(GALAXY, x, y, r * 2, r * 1.86, life + 0.1, VIOLET, 0.95, { under: true, glow: 0.35 }); this.piece(SHAFTS, x, y, r * 2.3, r * 2.1, life, VIOLET, this.calm ? 0.25 : 0.55, { under: true, glow: 0.2 }); this.mum(x, y, r * 1.7, VIOLET, 0, 0.9); this.wave(x, y, r * 3.2, 0.7, -0.034);
      for (let i = 0; i < 9; i++) this.soon(0.15 + i * 0.2, () => { const g = i * 2.4, h = g + 1.9; this.zap([x + Math.cos(g) * r * 1.25, y + Math.sin(g) * r * 1.15, x + Math.cos(h) * r * 0.3, y + Math.sin(h) * r * 0.3], 2, 0.22, true, false); });
      this.soon(life, () => { this.mum(x, y, r * 2.2, VIOLET, 0, 1.2); this.mum(x, y, r * 1.3, MANY[4], 0.08, 1); this.blast('gong', x, y, r * 1.15, { lv: 6, tint: T.violet }); this.wave(x, y, r * 3.6, 0.7, 0.045); this.light(x, y, r * 4, [0.75, 0.6, 1], 0.6, 1); this.forks(x, y, r * 1.5, 6, 0); this.jolt(0.35, 0.65); });
    } else if (e.t === 'splash') {
      const r = e.r * K; for (const [i, o] of [-0.4, 0.4, 0].entries()) { const a = e.a + o * e.arc * 0.72, w = o ? 52 : 74; this.piece(BREATH, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.58, w, 0.72, IRON, 1, { rot: a, z: r * 0.58 / w, wait: 0.02 * i, glow: 0.45 }); this.mum(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, o ? 120 : 190, IRON, 0.14 + 0.05 * i, 0.95); } this.soon(0.16, () => { this.wave(x + Math.cos(e.a) * r * 0.8, y + Math.sin(e.a) * r * 0.8, 380, 0.5, 0.028); this.jolt(0.22, 0.6); });
    } else if (e.t === 'clang') {
      const r = e.r * K; this.piece(SHAFTS, x, y, r * 2.5, r * 2.3, 1.1, STEEL, this.calm ? 0.3 : 0.8, { under: true, glow: 0.25 }); this.mum(x, y, r * 2.2, STEEL, 0, 1.1); this.mum(x, y, r * 1.4, IRON, 0.08, 1); this.forks(x, y, r * 1.6, 8, 0.03); this.ringOfFire(x, y, r, this.grade === 'low' ? 5 : 9, 44, 82, IRON, 0.05, 0.8);
    } else if (e.t === 'charge') {
      const X = e.x1 * K, Y = e.y1 * K, L = Math.hypot(X - x, Y - y) || 1, a = Math.atan2(Y - y, X - x); this.piece(BREATH, lerp(x, X, 0.42), lerp(y, Y, 0.42) - 8, L * 0.74, 82, 0.6, IRON, 1, { rot: a, z: L * 0.74 / 82, glow: 0.45, under: true }); this.mum(x, y, 110, STEEL, 0, 0.6); this.mum(X, Y, 225, IRON, 0.14, 0.9); this.soon(0.15, () => { this.forks(X, Y, 130, 4, 0); this.wave(X, Y, 280, 0.4, 0.024); });
    } else if (e.t === 'iron') { const r = e.awake ? D.IRON.r * K : e.r * K; this.theme={id:'hammer',x,y,r,awake:e.awake,t:0,dur:D.SHOW3.times.hammer}; this.maul = { x, y, t: 0, dur: 0.75 }; }
  };

  /* ---- the picture ---- */
  const string = V.string, effects = V.effects, magic = V.magic, signs = V.signs;
  const draw = (v, g, a) => { const u = g.t / g.dur, p = v.nightW.p; if (g.follow) { g.x = p.x; g.y = p.y; } if (u < 0 || !v.seen(g.x, g.y, Math.max(g.w, g.h))) return; const soft = g.k === GALAXY || g.k === SHAFTS ? Math.min(1, u * 8, (1 - u) * 3.5) : 1; v.gl.art(g.k, g.x, g.y, g.w, g.h, v.t, u, g.seed, g.c1, g.c2, g.a * a * soft, g.z); };
  V.string = function (W, f) { string.call(this, W, f); this.nightW = W; for (const g of this.fx.grand) if (g.under) draw(this, g, 1); };
  V.effects = function (W, t) { effects.call(this, W, t); this.nightW = W; for (const g of this.fx.grand) if (!g.under) draw(this, g, 1); };
  V.magic = function (W, t) { magic.call(this, W, t); if (this.grade === 'low') return; this.nightW = W; for (const g of this.fx.grand) if (g.glow) draw(this, g, g.glow); };
  V.signs = function (W, t) {
    this.themeEdges(W,t); signs.call(this, W, t); const G = this.gl, fx = this.fx, S = this.S, b = fx.bird, m = fx.maul;
    // A phoenix flies once and a half round the rim, larger as it climbs
    if (b) { const u = b.t / b.dur, e = u * (2 - u) * 0.5 + u * 0.5, a = b.a + e * TAU * 1.45, r = b.r * (0.85 + 0.35 * u), x = b.x + Math.cos(a) * r * 1.12, y = b.y + Math.sin(a) * r * 0.8 - 20, q = S['bird~' + ((t * 11 | 0) & 3)] || S.bird, h = 170 + 90 * u, k = h / q.h, dx = -Math.sin(a) * 1.12, dy = Math.cos(a) * 0.8, flip = dx < 0 ? -1 : 1, fade = Math.min(1, u * 8, (1 - u) * 4); G.quad(q, x, y + h * 0.4, q.w * k * flip, h, Math.atan2(dy, Math.abs(dx)) * flip * 0.7, PN.rgba(1, 1, 1, fade), 0); if (R() < 0.9) fx.fire(x, y, 40, 2); if (R() < 0.5) fx.light(x, y, 300, [1, 0.7, 0.3], 0.3, 0.7); }
    // His own hammer, as large as a house, comes down once
    if (m) { const u = m.t / m.dur, f = clamp(u / 0.2, 0, 1), q = S.hammer, k = 4.6, g = lerp(-2.1, 0.15, f * f), a = Math.min(1, (1 - u) * 3); if (q) G.quad(q, m.x - 150 + 60 * f, m.y + 34, q.w * k, q.h * k, g + 0.5, PN.rgba(1, 0.92, 0.74, a * 0.92), 0); }
  };
})();
