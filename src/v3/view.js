/* 劈哩啪年 V3: the picture. The classic renderer draws it, with its light, bloom, smoke and paper. This file hands it the new
   rules in picture units (K3 of them to one unit of the rules) and adds what the classic yard never had: lamps and their
   rope, three giants, streets with walls, and the new weapons. From back to front:
   ground, rope, beasts, her attacks, danger marks, the girl, readouts. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, K = PN.K3, F = PN.FIELD3, TAU = Math.PI * 2, rgba = PN.rgba, WHITE = rgba(1, 1, 1, 1), { clamp, lerp } = PN, LOOK = PN.LOOK3, tint = (c, a) => rgba(c[0], c[1], c[2], a);
  const DEEP = [0.6, 0.02, 0.1], FULL = [0.96, 0.12, 0.14], INK = rgba(0.18, 0.01, 0.07, 0.95), EDGE = rgba(1, 0.86, 0.3, 1), CYAN = [0.4, 0.95, 0.95], GOLD = [1, 0.8, 0.34], JADE = [0.5, 1, 0.8], EMBER = [1, 0.6, 0.24];
  const MINT = [0.3, 1, 0.6], BLUE = [0.3, 0.7, 1], GEMS = ['gem0', 'gem1', 'gem2'], TAIL = [rgba(0.45, 1, 0.66, 0.5), rgba(0.45, 0.78, 1, 0.55), rgba(1, 0.76, 0.3, 0.6)];   // slips of experience by size
  /* How much of the loose decoration is left when so many beasts are in sight. Attacks, lamps and danger marks never thin out. */
  const CAPS = [[100, 1], [300, 0.75], [600, 0.5], [750, 0.3], [1e9, 0.15]];

  PN.View3 = class extends PN.Renderer {
    constructor(canvas) {
      super(canvas); this.fx = new PN.Fx3(); this.field = F; this.lead = 0.05; this.plain = true; this.map = ''; this.ids = 0; this.night = this.fresh(); this.crowd = 1;
    }
    /* Without the painted sheets everything is drawn by code, and that no longer fits a sheet 2048 wide: the game used to stop on a dark screen when they came late */
    rebuild() { this.who = this.who || { outfit: 'mask_red', pet: 'lion', form: 3, extra: PN.extra3, tall: 3584, wide: this.gl.g.getParameter(this.gl.g.MAX_TEXTURE_SIZE) >= 4096 ? 4096 : 2048 }; super.rebuild(); }
    wear(mask, who, pet) { const o = (who === 'smith' ? 'smith_' : 'mask_') + mask, M = PN.mate3, form = pet ? (pet.lv >= 5 ? 2 : pet.lv >= 3 ? 1 : 0) : 0, same = !pet || (M && M.id === pet.id && M.form === form); if (!same) PN.mate3 = { id: pet.id, form }; if (same && this.who.outfit === o) return; this.who = Object.assign({}, this.who, { outfit: o }); this.rebuild(); }
    /* The short side always shows the same stretch of street */
    scale(W, H) { return Math.max(0.2, Math.min(W, H) / (D.SHORT * K)); }
    paint(i, res) { return PN.ground3(this.map, res); }
    street(map) { if (this.map !== map) { this.map = map; this.look = -1; this.scenery = PN.scenery3(map); this.lamps = PN.lamps3(map); } this.setLook(D.MAPS[map].look); }
    /* Half of what the screen shows, in units of the rules */
    half() { const v = this.view(); return { w: v.w / K, h: v.h / K }; }
    start(S) { this.night = this.fresh(); this.ids++; this.street(S.map); this.wear(S.mask, S.who, S.pet); this.fx.clear(); const v = this.view(); [this.cam.x, this.cam.y] = PN.camera3(S.p.x, S.p.y, { w: v.w / K, h: v.h / K }).map((q) => q * K); this.cam.y += 14; }
    grade3(grade, spare) { this.pick = [grade, spare]; this.level(grade, spare * this.crowd); this.fx.nums.max = this.W < 700 || navigator.maxTouchPoints > 0 ? D.READ.mobile : D.READ.desktop; }

    fresh() {
      return { p: { x: 0, y: 0, vx: 0, vy: 0, hp: 1, max: 1, inv: 0, face: 1, moving: 0, ax: 1, ay: 0 }, foes: [], relics: [], picks: [], pet: null, wheel: [], orbs: [], spells: {}, fires: [], dragons: [], bombs: [], shots: [], whirl: null, str: { pts: [], loops: [] }, burns: [], zones: [], blobs: [], fate: {}, heat: 1, level: 1, mastery: 3, state: 'play', dashT: 0, ultT: 0, slowT: 0, surrounded: false, canString: false, wide: 1, boss: null, inZone: () => false,
        hits: { n: 0, a: new Float32Array(2400) }, darts: [], sweeps: [], discs: [], gusts: [], zones3: [], links: [], drops: [], segs: [], big: [], gone: { x: 0, y: 0 }, sim: null, mate: null, hot: new Set() };
    }

    /* ---- from the rules to the picture ---- the rules are only read */
    face(e, S) {
      let v = e.look; if (!v || v.id !== e.id || v.night !== this.ids) { v = e.look = { id: e.id, night: this.ids, x: 0, y: 0, r: 0, type: LOOK[e.type], kind: e.kind, tier: Math.min(3, (S.wave - 1) >> 1), hop: (e.id * 2.4) % 6.28, age: 0, jolt: 0, hx: 0, hy: 0, sore: 0, hp: e.hp, top: e.max, face: 1, elite: e.type === 'elite', mode: '', stun: 0, lit: false, mt: 0, air: 0, segs: null }; }
      return v;
    }
    sync(S, dt) {
      const W = this.night, p = S.p, q = W.p, F0 = W.foes, scaled = (o, a) => { a.x = o.x * K; a.y = o.y * K; return a; }; W.sim = S; q.x = p.x * K; q.y = p.y * K; q.vx = p.vx * K; q.vy = p.vy * K; q.hp = p.hp; q.max = p.max; q.inv = p.inv; q.face = p.face; q.ax = p.ax; q.ay = p.ay; q.moving = p.moving ? 1 : 0; W.level = S.level; W.state = S.phase === 'lost' ? 'lost' : S.phase === 'won' || S.phase === 'settled' || this.quiet ? 'still' : 'play'; W.dashT = S.dashing ? 1 : 0;
      F0.length = 0; W.big.length = 0; W.boss = null;
      for (const e of S.foes) {
        if (e.dead) continue; const v = this.face(e, S), hit = e.hp < v.hp; v.x = e.x * K; v.y = e.y * K; v.r = e.r * K; v.age += dt; v.hop += dt * (e.type === 'quick' ? 17 : e.type === 'elite' ? 7 : 10);
        if (hit) { v.sore = 0.9; if (v.jolt < 0.4) { const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1; v.jolt = 1; v.hx = dx / d; v.hy = dy / d; } } v.variant=e.variant; v.coin = S.tight && e.coinRing===S.tight.id; v.sealed = e.rootUntil > S.tick; v.hp = e.hp; if (v.jolt > 0) v.jolt -= dt * 4.2; if (v.sore > 0) v.sore -= dt; if (Math.abs(e.x - p.x) > 5) v.face = e.x < p.x ? 1 : -1; v.lit = e.burn > 0; v.box = e.chest; v.mode = e.puff ? 'aim' : '';
        if (e.type === 'giant') { v.owner = e; W.big.push(v); W.gone.x = v.x; W.gone.y = v.y; continue; } if (e.type === 'king') { this.king(W, S, e, v, dt); F0.push(v); W.boss = v; continue; } F0.push(v);
      }
      // Her weapons
      W.wheel.length = 0; W.dragons.length = 0; for (const w of S.weapons) if (w.id === 'fire') { for (const o of w.orbs) if (o.R) { const a = o.pic || (o.pic = { kind: 0 }); a.a = o.a; a.R = o.R * K; W.wheel.push(scaled(o, a)); } } else if (w.id === 'dragon' && w.orbs[0] && w.orbs[0].R && w.branch === 'B') { const o = w.orbs[0], tail = []; for (let i = 0; i < 44; i++) { const a = o.a - i * 0.07; tail.push({ x: (p.x + Math.cos(a) * o.R) * K, y: (p.y + Math.sin(a) * o.R) * K }); } W.dragons.push({ x: o.x * K, y: o.y * K, r: 25, tail }); }
      W.sweeps = S.sweeps.map((s) => { const o = s.pic || (s.pic = { kind: s.kind, acc: 0, a: s.a, w: s.w * K, gold: s.gold, big: s.big }); o.x = (s.hx === undefined ? s.x : s.hx) * K; o.y = (s.hy === undefined ? s.y : s.hy) * K; o.home = s.home; o.x0 = s.x * K; o.y0 = s.y * K; o.t = s.t; return o; });
      for (const s of W.sweeps) if (s.kind === 'dragon') { const dir = s.home ? s.a + Math.PI : s.a, c = Math.cos(dir), n = Math.sin(dir), r = s.w * 0.72, gone = s.home ? 1e9 : Math.hypot(s.x - s.x0, s.y - s.y0) + 26, tail = []; for (let i = 0; i < 52; i++) { const d = i * r * 0.15; if (d > gone) break; const o = Math.sin(i * 0.21 - S.t * 11) * r * 0.34 * Math.min(1, i / 8); tail.push({ x: s.x - c * d - n * o, y: s.y - n * d + c * o }); } W.dragons.push({ x: s.x, y: s.y, r, tail }); }
      W.bombs.length = 0; W.drops.length = 0; for (const b of S.bombs) { const o = b.pic || (b.pic = { kind: b.kind, x0: b.x0 * K, y0: b.y0 * K, x: b.x * K, y: b.y * K, r: b.r * K, dur: b.wait, big: b.big }); o.t = b.t; (b.kind === 'edict' || b.kind === 'drop' ? W.drops : W.bombs).push(o); }
      W.shots.length = 0; W.darts.length = 0; for (const s of S.shots) { const o = s.pic && s.pic.id === s.id ? s.pic : (s.pic = { id: s.id, kind: s.kind, by: s.by, vx: s.vx * K, vy: s.vy * K, a: s.a, r: s.r * K, x0: s.x0 * K, y0: s.y0 * K }); o.t = s.t; scaled(s, o); (s.kind === 'bee' ? W.shots : W.darts).push(o); }
      W.discs = S.discs.filter((c) => c.wait <= 0).map((c) => { const T = c.pic || (c.pic = { trail: new Float32Array(20), n: 0 }); scaled(c, T); if (dt > 0) { for (let i = 17; i >= 0; i--) T.trail[i + 2] = T.trail[i]; T.trail[0] = T.x; T.trail[1] = T.y - 14; T.n = Math.min(10, T.n + 1); } return T; });
      W.fires.length = 0; for (const f of S.patches) W.fires.push({ x: f.x * K, y: f.y * K, r: f.r * K, t: f.t, dur: D.FIRE.patch.life, low: true });
      W.gusts = S.gusts.map((g) => ({ x: g.x * K, y: g.y * K, r: g.r * K, t: g.t, life: g.life })); W.zones3 = S.lamps.map((l) => ({ x: l.x * K, y: l.y * K, r: l.r * K, t: l.t, life: l.life })); W.links = S.links.map(([a, b]) => [a.x * K, a.y * K, b.x * K, b.y * K]);
      if (S.whirl) { const w = W.whirl || (W.whirl = {}); scaled(S.whirl, w); w.r = S.whirl.r * K; w.t = S.whirl.t; w.dur = D.VORTEX.time; } else if (W.whirl) { this.fx.blast('collapse', W.whirl.x, W.whirl.y, W.whirl.r * 0.7, { lv: 3 }); W.whirl = null; }
      W.picks.length = 0; for (const b of S.bags) { const o = b.pic || (b.pic = { kind: 'coin', v: 20 }); scaled(b, o); o.age = b.t; W.picks.push(o); }
      if (S.lampSet && S.lampSet.status === 'open') this.cub(W, S, dt); else W.pet = null; this.mate(W, S); W.hot.clear(); for (const w of S.weapons) if (w.stars >= 5) W.hot.add(w.id); this.crowdCap(F0.length); return W;
    }
    /* The king's body trails behind his head. Only the ellipse under the head is solid; the tail is for show. */
    king(W, S, e, v, dt) {
      if (!v.segs) { v.segs = []; for (let i = 0; i < 7; i++) v.segs.push({ x: v.x - 40 * (i + 1), y: v.y - 26 * (i + 1) }); W.segs = v.segs; } let a = v; v.segs.forEach((s, i) => { const gap = i ? 36 : 54, dx = s.x - a.x, dy = s.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > gap) { s.x = a.x + dx / d * gap; s.y = a.y + dy / d * gap; } a = s; });
      v.r = 60; v.mode = S.hazards.some((h) => h.owner === e && (h.charge || h.claw)) ? 'crouch' : 'walk'; v.jolt = Math.min(v.jolt, 0.75); v.air = 0; const slam = S.hazards.find((h) => h.owner === e && h.slam); if (slam) { const u = slam.t / slam.wait; v.air = Math.sin(Math.min(1, u) * Math.PI) * 0.42; }
    }
    /* The beast that walks with her tonight, as the rules move it */
    mate(W, S) { const q = S.pet; if (!q) { W.mate = null; return; } const o = W.mate && W.mate.id === q.id ? W.mate : (W.mate = { id: q.id, hop: 0 }), T = D.PETS[q.id]; o.x = q.x * K; o.y = q.y * K; o.face = q.face; o.lv = q.lv; o.moving = q.moving; const u = q.leap > 0 ? 1 - q.leap / T.leap : 0; o.z = u > 0 ? Math.sin(u * Math.PI) * 90 : q.id === 'phoenix' ? 26 : 0; o.tilt = u > 0 ? (0.5 - u) * -0.9 * q.face : 0; }
    /* While three lamps stand, a blue cub runs ahead towards the nearest unlit one */
    cub(W, S, dt) {
      const c = W.pet || (W.pet = { id: 'lion', form: 0, x: S.p.x * K - 40, y: S.p.y * K + 16, z: 0, face: 1, moving: 0, mode: '' }), q = S.nextLamp, p = W.p; let tx = p.x - p.face * 46, ty = p.y + 12; if (q) { const dx = q.x * K - p.x, dy = q.y * K - p.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d - 30, 74); tx = p.x + dx / d * m; ty = p.y + dy / d * m + 8; }
      const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy), k = d > 600 ? 1 : 1 - Math.exp(-dt * 9); c.x += dx * k; c.y += dy * k; c.moving = d > 7 ? 1 : 0; if (q ? Math.abs(q.x * K - c.x) > 12 : Math.abs(dx) > 6) c.face = (q ? q.x * K - c.x : dx) < 0 ? -1 : 1; W.pet.hop = 0;
    }
    crowdCap(n) { let v = 1; for (const [top, k] of CAPS) if (n <= top) { v = k; break; } if (v !== this.crowd) { this.crowd = v; if (this.pick) this.grade3(this.pick[0], this.pick[1]); } }

    /* Effects move with this, never the rules. `heard` gets every event too, for the sounds.
       While a heavy hit holds the picture, dt is slowed and `real` is the time that passed. */
    play(S, dt, heard, real) { const W = this.sync(S, dt), fx = this.fx; fx.elapsed += dt; fx.tally(W); fx.tier = Math.min(3, (S.wave - 1) >> 1); for (const e of S.events) { fx.handle3(e, S, W); if (heard) heard(e); } S.events.length = 0; fx.burn3(S, W, dt); fx.step(dt); fx.camera(real === undefined ? dt : real); }
    draw3(S, dt, o) { this.draw(this.night, dt, o); }

    /* ---- on the ground, under everyone ---- */
    dashes(x0, y0, x1, y1, w, c, run) { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), g = 26; for (let d = (run || 0) % g; d < L; d += g) { const l = Math.min(14, L - d); this.box(x0 + dx / L * (d + l / 2), y0 + dy / L * (d + l / 2), l, w, a, c); } }
    rope(a, b, burnt0, burnt1, t) {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, c = dx / L, s = dy / L, g = Math.atan2(dy, dx), n = Math.floor(L / 9), u0 = burnt0 || 0, u1 = 1 - (burnt1 || 0); if (u0 >= u1) return; const X = (u) => a.x + dx * u, Y = (u) => a.y + dy * u;
      this.seg(X(u0), Y(u0) + 5, X(u1), Y(u1) + 5, 15, rgba(0.05, 0.01, 0.08, 0.3)); this.seg(X(u0), Y(u0), X(u1), Y(u1), 8, rgba(0.36, 0.05, 0.1, 1)); this.seg(X(u0), Y(u0), X(u1), Y(u1), 4, rgba(1, 0.8, 0.34, 1));
      for (let i = 1; i < n; i++) { const u = i / n; if (u < u0 || u > u1) continue; const o = i % 2 ? 1 : -1, x = X(u) - s * 6.4 * o, y = Y(u) + c * 6.4 * o; if (this.seen(x, y, 20)) this.sp(i % 7 === 0 ? 'cracker2' : 'cracker', x, y, 1.02, g + (o > 0 ? 0.62 : Math.PI - 0.62) + Math.sin(t * 9 + i) * 0.05); }
    }
    string(W) {
      const S = W.sim, G = this.gl, t = this.t, g = S.lampSet, L = (q) => ({ x: q.x * K, y: q.y * K });
      // World-anchored scraps. No simulation RNG, particle pool or per-frame allocation.
      const paper = this.map==='river'?rgba(0.3,0.8,1,0.36):this.map==='market'?rgba(1,0.72,0.23,0.4):rgba(1,0.27,0.14,0.4);
      const scatter = this.fx.ring && !this.fx.calm ? Math.sin(Math.PI*this.fx.ring.t/0.46) : 0;
      for(let i=0;i<Math.min(5,S.wave-1)*(this.grade==='low'?44:110);i++){
        let x=((i*0.61803399)%1*2-1)*F.hw,y=((i*0.41421356)%1*2-1)*F.hh;
        if(!this.seen(x,y,100))continue;
        if(scatter){
          const dx=x-W.p.x,dy=y-W.p.y,d=Math.hypot(dx,dy)||1;
          const push=scatter*Math.max(0,90-d*0.2)/d;
          x+=dx*push;y+=dy*push;
        }
        this.box(x,y,5+i%7,3,i*2.3+scatter,paper);
      }
      for(const o of S.toys){
        const x=o.x*K,y=o.y*K,s=this.S['toy'+o.type]?'toy'+o.type:['coin','barrel','lantern','post1'][o.type];
        G.quad(this.S.disc,x,y,64,64,0,rgba(1,0.94,0.76,0.98),0);
        const icon=this.S[s],z=50/Math.max(icon.w,icon.h);
        this.sp(s,x,y+24+(this.fx.calm?0:Math.sin(4*t)*4),z);
        if(o.type===2)this.box(x,y+21,46*o.stock/D.TOY.stock,5,0,EDGE);
      }
      // What fell, lying flat under everyone's feet; what already flies to her is drawn over the crowd, see signs()
      for (const g of S.gems) if (!g.fly) { const x = g.x * K, y = g.y * K; if (!this.seen(x, y, 30)) continue; const u = Math.min(1, g.t / D.GEM.wait), up = Math.sin(u * Math.PI) * 22; this.sp(GEMS[g.size], x, y - 4 - up, 0.6 + 0.4 * u); }
      // Pair each moving coin with its own curved glint. Never extend the damage area.
      if(!this.fx.calm && this.grade!=='low')for(const c of S.discs){
        if(c.wait>0)continue;
        const a=t*9+c.x*0.01;
        for(let j=1;j<=3;j++)this.box(c.x*K+Math.cos(a-j*.4)*13,c.y*K+Math.sin(a-j*.4)*13,8,3,a-j*.4+1.57,rgba(1,.84,.3,.8-j*.18));
      }
      if(!this.fx.calm)for(const h of S.hazards){
        if(h.owner?.kind!=='wind'||!h.r)continue;
        for(let i=0;i<6;i++){
          const a=t*5+i*TAU/6,r=h.r*K*(.4+.06*i);
          this.box(h.x*K+Math.cos(a)*r,h.y*K+Math.sin(a)*r,12,5,a+1,rgba(.92,.59,.11,.86));
        }
      }
      for(const f of S.fields) G.quad(this.S.dash,f.x*K,f.y*K,f.r*K*2,f.r*K*2,t,rgba(1,0.36,0.04,0.86),0);
      for (const q of S.trails) this.seg(q.x*K,q.y*K,q.b.x*K,q.b.y*K,D.LINK.halfTrail*(S.luck.dragon?3:2)*K,rgba(1,0.28,0.04,0.36*(q.end-S.tick)/D.LINK.trailTicks));
      for (const q of S.linkRays) if (!q.cold) this.seg(q.x*K,q.y*K,q.tx*K,q.ty*K,4,EDGE);
      for (const ring of S.embers) {
        const left = Math.max(ring.until,ring.burnEnd || 0) - S.tick, P = ring.pts.map(L), k = left / D.LINK.ticks;
        const pulse = ring.flash>S.tick || !this.fx.calm && left <= D.LINK.flash && Math.sin(left / D.LINK.flash * TAU * 2) > 0;
        this.hatch(P, 6, (x0,x1,y) => this.box((x0+x1)/2, y, x1-x0, 6, 0, ring.burnEnd>S.tick ? rgba(1,0.24,0.02,0.45) : rgba(0.48,0.03,0.02,0.35*k)));
        P.forEach((a,i) => {
          const b = P[(i+1)%3];
          this.seg(a.x,a.y,b.x,b.y,1+4*k,pulse ? EDGE : rgba(1,0.28,0.08,0.4+0.5*k));
        });
      }
      for (const l of W.zones3) { const a = Math.min(1, l.t * 5, (l.life - l.t) * 2); G.quad(this.S.disc, l.x, l.y, l.r * 2, l.r * 1.9, 0, rgba(1, 0.72, 0.3, 0.2 * a), 0); G.quad(this.S.dash, l.x, l.y, l.r * 2.12, l.r * 2, t * 0.3, rgba(1, 0.84, 0.44, 0.9 * a), 0); }
      if (g && g.status === 'open') {
        const P = g.pts.map(L);
        if (g.flash>S.tick) P.forEach((a,i)=>this.seg(a.x,a.y,P[(i+1)%3].x,P[(i+1)%3].y,5,WHITE));
        P.forEach((q, i) => { const lit = g.pts[i].lit, r = S.lampR * K, c = lit ? GOLD : CYAN, k = lit ? 1 : 1 + 0.05 * Math.sin(t * 5 + i); G.quad(this.S.disc, q.x, q.y, r * 2, r * 1.84, 0, tint(c, lit ? 0.24 : 0.16), 0); G.quad(this.S.dash, q.x, q.y, r * 2.12 * k, r * 1.96 * k, lit ? t * 0.5 : -t * 0.8, tint(c, 0.95), 0); });
        if (g.visited.length === 2) { const a = P[g.visited[0]], b = P[g.visited[1]], c = P[[0, 1, 2].find((i) => !g.visited.includes(i))]; this.hatch([a, b, c], 13, (x0, x1, y) => this.box((x0 + x1) / 2, y, x1 - x0, 5, 0, rgba(1, 0.8, 0.34, 0.15 + 0.04 * Math.sin(t * 5)))); for (const q of [a, b]) { this.dashes(q.x, q.y, c.x, c.y, 7, rgba(0.2, 0.05, 0.08, 0.5)); this.dashes(q.x, q.y, c.x, c.y, 4, rgba(1, 0.86, 0.5, 0.75)); } this.rope(a, b, 0, 0, t); }
        // One lamp lit: she carries the other end of the rope herself
        if (g.visited.length) { const q = P[g.visited[g.visited.length - 1]], p = W.p; this.seg(q.x, q.y + 3, p.x, p.y - 8, 5, rgba(0.36, 0.05, 0.1, 0.75)); this.seg(q.x, q.y + 3, p.x, p.y - 8, 2.4, rgba(1, 0.8, 0.34, 0.95)); }
      }
      const r = this.fx.ring; if (r) { const u = clamp(r.t / 0.27, 0, 1), v = clamp((r.t - 0.24) / 0.19, 0, 1) / 2; this.hatch(r.poly, 11, (x0, x1, y) => this.box((x0 + x1) / 2, y, x1 - x0, 6, 0, rgba(1, 0.76, 0.3, 0.16 + r.t))); this.rope(r.c, r.a, u, 0, t); this.rope(r.c, r.b, u, 0, t); this.rope(r.a, r.b, v, v, t); }
    }

    /* ---- what stands ---- */
    props(W) {
      const S = W.sim, g = S.lampSet; if (g && (g.status === 'open' || (this.fx.ring && g.status === 'closed'))) for (const q of g.pts) { const o = q.pic || (q.pic = { x: q.x * K, y: q.y * K }); o.q = q; if (this.seen(o.x, o.y - 60, 80)) { this.dark(o.x, o.y, 20, 0.5); this.put(o.y, 12, o); } }
      for (const c of S.chests) { const o = c.pic || (c.pic = {}); o.x = c.x * K; o.y = c.y * K; o.t = c.t; o.big = c.big; if (this.seen(o.x, o.y, 60)) { this.dark(o.x, o.y, c.big ? 30 : 22, 0.5); this.put(o.y, 17, o); } }
      for (const v of W.foes) if (v.box && this.seen(v.x, v.y, 80)) this.put(v.y + 0.5, 18, v);
      if (W.mate && W.state !== 'lost') { this.dark(W.mate.x, W.mate.y, 20, 0.45); this.put(W.mate.y, 16, W.mate); }
      for (const v of W.big) { this.dark(v.x, v.y, 54, 0.5); this.put(v.y, 13, v); } for (const l of W.zones3) { this.dark(l.x, l.y, 16, 0.4); this.put(l.y, 14, l); } for (const h of this.fx.held) if (this.seen(h.x, h.y, 60)) { this.dark(h.x, h.y, h.r * 1.1, 0.36); this.put(h.y, 15, h); }
    }
    other(W, k, q, t) {
      if (k === 12) { const lit = q.q.lit, u = lit ? 1 : 0.96 + 0.03 * Math.sin(t * 4 + q.x); this.sp(lit ? 'post1' : 'post0', q.x, q.y + 3, u); }
      else if (k === 13) { const e = q.owner, w = W.sim.hazards.some((h) => h.owner === e), s = this.S['g_' + q.kind + (q.jolt > 0.5 ? '!' : '')], h = Math.abs(Math.sin(t * 5)), sh = w ? Math.sin(t * 55) * 2.4 : 0, z = 1.02 + 0.02 * Math.sin(t * 4); this.gl.quad(s, q.x + sh, q.y + 4 - (w ? 0 : h * 6), s.w * q.face * z, s.h / z, w ? 0 : Math.sin(t * 5) * 0.05, WHITE, q.jolt > 0.6 ? rgba(1, 0.95, 0.82, (q.jolt - 0.6) * 1.6) : 0); }
      else if (k === 16) { const go = q.moving || q.id === 'phoenix', f = go ? [0, 1, 2, 1][(t * (q.id === 'phoenix' ? 9 : 12) | 0) % 4] : 1, n = this.S['mate' + f]; if (!n) return; const z = 0.98 + q.lv * 0.05, hop = go && q.id !== 'phoenix' ? Math.abs(Math.sin(t * 17)) * 3 : 0; this.gl.quad(n, q.x, q.y + 2 - q.z - hop, n.w * z * q.face, n.h * z * (1 + 0.02 * Math.sin(t * 5)), q.tilt, rgba(0.8, 0.78, 0.84, 1), 0); }
      else if (k === 17) { const u = Math.min(1, q.t * 5), h = Math.max(0, 1 - q.t * 2.2), z = (q.big ? 1.25 : 0.9) * (0.5 + 0.5 * u) * (1 + 0.05 * Math.sin(t * 14)); this.sp(q.big ? 'chestbig' : 'chest', q.x, q.y - 22 - Math.sin(h * Math.PI) * 46, z, Math.sin(t * 16) * 0.07); }
      else if (k === 18) this.sp('chest', q.x - q.face * 4, q.y - q.r * 2.5 - Math.abs(Math.sin(q.hop)) * 5, 0.86, Math.sin(q.hop) * 0.12);
      else if (k === 14) this.sp('lantern', q.x, q.y - 26 + Math.sin(t * 3 + q.x) * 4, 1.15 * Math.min(1, q.t * 6), Math.sin(t * 1.8 + q.x) * 0.08);
      else if (k === 15) { const s = q.type === 'giant' ? this.S['g_' + q.kind + '!'] : q.type === 'little' ? this.scared.little[q.tier] : this.scared[q.type]; if (s) this.gl.quad(s, q.x + Math.sin(t * 70 + q.y) * 1.6, q.y + 2, s.w * q.face, s.h, 0, WHITE, this.fx.calm ? 0 : rgba(0.15, 0.03, 0.09, Math.min(1, q.t * 4))); }
    }
    propLight(W, lamp, t) {
      const S = W.sim, g = S.lampSet; if (g && g.status === 'open') for (const q of g.pts) lamp(q.x * K, q.y * K - 60, q.lit ? 300 : 170, q.lit ? [1, 0.72, 0.36] : CYAN, (q.lit ? 0.85 : 0.5) + 0.06 * Math.sin(t * 6 + q.x));
      for (const l of W.zones3) lamp(l.x, l.y, l.r * 1.9, [1, 0.72, 0.4], 0.75); for (const v of W.big) lamp(v.x, v.y - 40, 230, [1, 0.86, 0.76], 0.5); for (const s of W.sweeps) if (s.kind !== 'coin') lamp(s.x, s.y, 420, [1, 0.62, 0.3], 0.9); for (const h of S.hazards) lamp((h.x + (h.kind === 'lane' ? Math.cos(h.a) * h.len / 2 : 0)) * K, (h.y + (h.kind === 'lane' ? Math.sin(h.a) * h.len / 2 : 0)) * K, 220, [1, 0.25, 0.2], 0.4);
      const c = this.fx.lane; if (c) for (let i = 1; i < 4; i++) lamp(c.x + Math.cos(c.a) * c.L * i / 4, c.y + Math.sin(c.a) * c.L * i / 4, 240, [1, 0.6, 0.28], 0.8 * (1 - c.t / 0.34));
    }
    /* What the stars of her first weapon look like: sparks in her steps, more of them and another colour the more stars. Only looks. */
    wake(S, t) {
      const n = S.flair | 0, L = this.steps || (this.steps = []); if (!n) { L.length = 0; return; } const x = S.p.x * K, y = S.p.y * K, last = L[0]; if (!last || Math.hypot(last.x - x, last.y - y) > 9) { if (last && Math.hypot(last.x - x, last.y - y) > 400) L.length = 0; L.unshift({ x, y, t }); if (L.length > 9 + n * 6) L.pop(); }
      const C = [[1, 0.74, 0.3], [0.35, 1, 0.78], [1, 0.45, 0.86]][n - 1]; for (let i = 1; i < L.length; i++) {
        const q = L[i], age = t - q.t, u = 1 - i / L.length, side = (i % 2 ? 1 : -1) * (6 + 7 * Math.sin(i * 2.4 + q.x)); if (age > 1.8) continue; this.add('glow', q.x + side, q.y - 4, 76 + 34 * u, 64 + 30 * u, 0, C, u); const w = (54 + 12 * n) * (0.55 + 0.45 * u), y1 = q.y - 8 - age * 26; for (const [k, c] of [[1, C], [0.6, [1, 1, 0.9]]]) this.add('flare', q.x + side, y1, w * k, w * k, t * 3 + i, c, u);
      }
    }
    /* Under her feet: a red ring that closes in while she stays put, and a bright one for as long as a lamp shields her */
    footing(S, t) {
      this.wake(S, t); if (S.free) return; const x = S.p.x * K, y = S.p.y * K, k = S.pressed, left = (S.shield || 0) - S.t; if (k > 0) { const w = lerp(240, 108, k) + 7 * Math.sin(t * (8 + 8 * k)); this.add('glow', x, y, w * 1.5, w * 1.4, 0, [1, 0.12, 0.08], 0.2 + 0.4 * k); for (const m of [1, 0.95, 0.9]) this.add('ring', x, y, w * m, w * 0.92 * m, 0, [1, 0.2, 0.14], 0.5 + 0.5 * k); }
      if (left > 0) { const a = Math.min(1, left * 3), w = 116 + 6 * Math.sin(t * 14); this.add('ring', x, y - 12, w, w, 0, [1, 0.86, 0.46], 0.95 * a); this.add('glow', x, y - 12, w * 1.25, w * 1.25, 0, [1, 0.72, 0.34], 0.4 * a); }
    }
    propGlow(W, t) {
      this.footing(W.sim, t);
      const S = W.sim, G = this.gl, g = S.lampSet, T = this.pts; if (g && g.status === 'open') for (const q of g.pts) { const x = q.x * K, y = q.y * K - 73; if (!this.seen(x, y, 90)) continue; if (q.lit) { this.add('glow', x, y, 190, 190, 0, [1, 0.62, 0.22], 0.62); this.add('flare', x, y, 120 + 10 * Math.sin(t * 9), 120, t * 0.6, [1, 0.86, 0.5], 0.55); } else this.add('glow', x, y, 120, 120, 0, CYAN, 0.26 + 0.1 * Math.sin(t * 5 + q.x)); }
      for (const l of W.zones3) { const a = Math.min(1, l.t * 5, (l.life - l.t) * 2); this.add('glow', l.x, l.y - 40, 150, 150, 0, [1, 0.6, 0.26], 0.5 * a); this.add('ring', l.x, l.y, l.r * 2, l.r * 1.9, 0, [1, 0.6, 0.24], (0.25 + 0.15 * Math.sin(t * 6)) * a); }
      for (const [x0, y0, x1, y1] of W.links) for (const [w, a] of [[34, 0.4], [10, 0.95]]) { T[0] = x0; T[1] = y0 - 30; for (let i = 1; i < 6; i++) { T[i * 2] = lerp(x0, x1, i / 6) + Math.sin(t * 13 + i * 2) * 5; T[i * 2 + 1] = lerp(y0, y1, i / 6) - 30 + Math.cos(t * 17 + i) * 5; } T[12] = x1; T[13] = y1 - 30; G.ribbon(T, 7, w, 1, 0.74, 0.36, a, true); }
      for (const g of S.gems) if (this.seen(g.x * K, g.y * K, 50)) { if (g.size === 2) this.add('glow', g.x * K, g.y * K, 130 + 14 * Math.sin(t * 5 + g.x), 112, 0, GOLD, 0.55); else this.add('glow', g.x * K, g.y * K - 4, 58 + 18 * g.size, 50 + 16 * g.size, 0, g.size ? BLUE : MINT, 0.5); }
      for (const c of S.chests) this.add('glow', c.x * K, c.y * K - 24, c.big ? 190 : 130, c.big ? 190 : 130, 0, GOLD, 0.75); for (const v of W.foes) if (v.box && this.seen(v.x, v.y, 60)) this.add('glow', v.x, v.y - v.r * 2.5, 110 + 16 * Math.sin(t * 6), 110, 0, GOLD, 0.7);
      if (W.mate) { const q = W.mate, c = { lion: GOLD, phoenix: EMBER, tortoise: JADE, qilin: [0.55, 0.85, 1] }[q.id]; this.add('glow', q.x, q.y - q.z - 4, 90 + q.lv * 16, 60 + q.lv * 10, 0, c, 0.08 + 0.035 * q.lv); if (S.shell) this.add('ring', W.p.x, W.p.y - 12, 92, 92, 0, JADE, 0.5 + 0.2 * Math.sin(t * 5)); }
      for (const q of S.linkRays) if (q.cold) for (const [w, a] of [[30, 0.5], [9, 1]]) { const x0 = q.x * K, y0 = q.y * K - 16, x1 = q.tx * K, y1 = q.ty * K - 16; T[0] = x0; T[1] = y0; for (let i = 1; i < 5; i++) { T[i * 2] = lerp(x0, x1, i / 5) + Math.sin(t * 31 + i * 2.3 + x0) * 9; T[i * 2 + 1] = lerp(y0, y1, i / 5) + Math.cos(t * 27 + i * 1.7) * 9; } T[10] = x1; T[11] = y1; G.ribbon(T, 6, w, 0.5, 0.86, 1, a, true); }
      // Five stars: whatever that weapon sends out carries a second, rosy light
      if (W.hot.size) { const C = [1, 0.5, 0.9], hot = (x, y, w) => this.seen(x, y, 40) && this.add('flare', x, y, w, w, t * 5 + x, C, 0.85); for (const s of W.darts) if (W.hot.has(s.by)) hot(s.x, s.y - 14, 84); for (const s of W.shots) if (W.hot.has('bee')) hot(s.x, s.y, 70); if (W.hot.has('fire')) for (const q of W.wheel) hot(q.x, q.y - 12, 96); if (W.hot.has('coin')) for (const c of W.discs) hot(c.x, c.y - 14, 84); if (W.hot.has('lantern')) for (const l of W.zones3) hot(l.x, l.y - 34, 150); }
      for (const s of W.darts) {
        if (!this.seen(s.x, s.y, 60)) continue; const c = Math.cos(s.a), n = Math.sin(s.a), d = Math.min(Math.hypot(s.x - s.x0, s.y - s.y0), s.kind === 'charm' ? 96 : s.kind === 'frag' ? 26 : 64), q = s.kind === 'blade' ? JADE : s.kind === 'feather' ? [1, 0.42, 0.14] : s.kind === 'charm' || s.kind === 'slip' ? [1, 0.46, 0.2] : GOLD; for (let i = 0; i < 4; i++) { T[i * 2] = s.x - c * d * i / 3; T[i * 2 + 1] = s.y - 14 - n * d * i / 3; } G.ribbon(T, 4, s.kind === 'wave' ? 46 : s.kind === 'frag' ? 9 : 22, q[0], q[1], q[2], 0.62); if (s.kind !== 'frag') { G.ribbon(T, 3, 7, 1, 0.92, 0.66, 0.85); this.add('glow', s.x, s.y - 14, 46, 46, 0, q, 0.55); }
      }
      for (const c of W.discs) { G.ribbon(c.trail, c.n, 22, 1, 0.62, 0.16, 0.7); G.ribbon(c.trail, Math.min(6, c.n), 8, 1, 0.94, 0.6, 0.9); this.add('flare', c.x, c.y - 14, 46, 46, t * 8, GOLD, 0.8); }
      for (const s of W.sweeps) if (s.kind === 'bird') { const d = Math.min(330, Math.hypot(s.x - s.x0, s.y - s.y0)), c = Math.cos(s.a), n = Math.sin(s.a); for (const [o, w, a] of [[-0.36, s.w * 0.7, 0.5], [0.36, s.w * 0.7, 0.5], [0, s.w, 0.6]]) { for (let i = 0; i < 6; i++) { T[i * 2] = s.x - c * d * i / 5 - n * s.w * o; T[i * 2 + 1] = s.y - n * d * i / 5 + c * s.w * o; } G.ribbon(T, 6, w, 1, o ? 0.34 : 0.62, o ? 0.1 : 0.22, a); } this.add('glow', s.x, s.y, s.w * 1.9, s.w * 1.9, 0, EMBER, 0.6); } else if (s.kind === 'coin') this.add('glow', s.x, s.y - 10, 90, 90, 0, GOLD, 0.6); else if (s.gold) this.add('glow', s.x, s.y, s.w * 2, s.w * 2, 0, GOLD, 0.5);
      for (const b of W.drops) if (b.t > 0) { const u = b.t / b.dur, y = lerp(b.y0, b.y, u * u); this.add('streak', b.x, y - 90, 260, b.kind === 'edict' ? 130 : 26, Math.PI / 2, GOLD, 0.7); this.add('ring', b.x, b.y, b.r * 2 * (1.6 - 0.6 * u), b.r * 1.9 * (1.6 - 0.6 * u), 0, GOLD, 0.7 * u); }
      for (const v of W.big) this.add('glow', v.x, v.y - 50, 190, 190, 0, { lion: [0.7, 0.8, 1], drum: [1, 0.6, 0.25], wind: JADE }[v.kind], 0.26);
      const r = this.fx.ring; if (r) { const u = clamp(r.t / 0.27, 0, 1), v = clamp((r.t - 0.24) / 0.19, 0, 1) / 2, dot = (a, b, k) => { const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k); this.add('glow', x, y, 150, 150, 0, [1, 0.66, 0.3], 0.9); this.add('flare', x, y, 190, 190, t * 14, [1, 0.9, 0.6], 1); }; if (u < 1) { dot(r.c, r.a, u); dot(r.c, r.b, u); } if (v > 0 && v < 0.5) { dot(r.a, r.b, v); dot(r.a, r.b, 1 - v); } }
    }

    /* ---- the clear layer ---- each of her moves once more, crisp, over its own smoke */
    warnings(W,t) {
      super.warnings(W,t);
      for(const e of W.sim.foes){
        if(e.dead)continue;
        if(e.land){
          const r=D.KIN.radius*K,x=e.land.x*K,y=e.land.y*K;
          this.gl.quad(this.S.disc,x,y,r*2,r*2,0,rgba(1,0,0,0.43),0);
          this.gl.quad(this.S.dash,x,y,r*2,r*2,t,rgba(1,0.12,0.09,1),0);
        }
      }
    }
    signs(W, t) {
      super.signs(W, t); const G = this.gl, vfx = () => G.bind(this.vfx), own = () => G.bind(this.atlas), fx = this.fx, lane = fx.lane;
      vfx(); for (const g of W.gusts) { const a = Math.min(1, g.t * 5, (g.life - g.t) * 4); for (let i = 0; i < 3; i++) { const w = g.r * 2 * (1 - i * 0.24), y = g.y - i * 26; this.sign('brush1', g.x + Math.sin(t * 7 + i) * 5, y, w, w * 0.5, -t * (6 + i * 2), JADE, a * 0.9, 4); } }
      for (const b of W.drops) if (b.t > 0) { const u = b.t / b.dur, w = b.r * 2; this.sign('petals', b.x, b.y, w, w * 0.94, t, GOLD, 0.4 + 0.6 * u, 4); }
      for (const s of W.darts) if (s.kind === 'wave' || s.kind === 'blade') { const w = s.r * 5.4, x = s.x - Math.cos(s.a) * w * 0.34, y = s.y - 12 - Math.sin(s.a) * w * 0.34; this.sign('sweep', x, y, w, w, s.a, s.kind === 'wave' ? GOLD : JADE, 1, 4); G.quad(this.X.sweep, x, y, w * 0.8, w * 0.72, s.a, rgba(1, 1, 0.9, 0.95), 0); }
      own(); for (const g of W.sim.gems) if (g.fly) { const x = g.x * K, y = g.y * K - 8; if (!this.seen(x, y, 30)) continue; const dx = W.p.x - x, dy = W.p.y - 20 - y, d = Math.hypot(dx, dy) || 1, v = Math.max(0, g.speed) * 0.075; if (v > 6) this.seg(x - dx / d * v, y - dy / d * v, x, y, 7 + 3 * g.size, TAIL[g.size]); this.sp(GEMS[g.size], x, y, 0.9); }
      if (lane) { const u = lane.t / 0.34, a = Math.min(1, (1 - u) * 2), c = Math.cos(lane.a), s = Math.sin(lane.a), at = (d, o) => [lane.x + c * d - s * o, lane.y + s * d + c * o]; for (const o of [-0.5, 0.5]) { const [x0, y0] = at(20, o * lane.W), [x1, y1] = at(lane.L, o * lane.W); this.stroke(x0, y0, x1, y1, 6, GOLD, a); } for (let i = 0; i < 4; i++) { const [x, y] = at(lane.L * (0.2 + 0.24 * i + 0.1 * u), 0); this.sp('arrow', x, y, 2.6, lane.a, rgba(0.2, 0.03, 0.08, a * 0.8)); this.sp('arrow', x, y, 2, lane.a, rgba(1, 0.9, 0.5, a)); } }
      for (const c of fx.arcs) if (c.t >= 0) this.crescent(c, W.p);
      for (const q of W.wheel) { const f = q.a + Math.PI / 2; this.sp('foxfire', q.x, q.y - 8, 1.32 + 0.08 * Math.sin(t * 23 + q.a), Math.sin(f) * 0.25); }
      for (const s of W.darts) { const x = s.x, y = s.y - 14, a = s.a + Math.PI / 2; if (s.kind === 'charm') this.sp('talis', x, y, 1.25, a); else if (s.kind === 'slip') this.sp('talis', x, y, 0.8, a + t * 9); else if (s.kind === 'feather') this.sp('foxfire', x, y, 0.72, a); else if (s.kind === 'sword') this.sp('woodsword', x, y, 0.72, a); else if (s.kind === 'frag') this.sp('cracker', x, y, 0.8, t * 21 + s.x); }
      for (const c of W.discs) this.sp('coin', c.x, c.y - 14, 2.1, t * 6, WHITE, 0, 0.45 + 0.55 * Math.abs(Math.cos(t * 12)));
      for (const s of W.sweeps) if (s.kind === 'coin') this.sp('coin', s.x, s.y - 10, 4.6, t * 5, WHITE, 0, 0.5 + 0.5 * Math.abs(Math.cos(t * 9))); else if (s.kind === 'bird') { const q = this.S.bird, k = s.w * 1.35 / q.h, flip = Math.cos(s.a) < 0 ? -1 : 1; this.gl.quad(q, s.x, s.y + s.w * 0.45, q.w * k * flip, q.h * k * (1 + 0.06 * Math.sin(t * 22)), Math.atan2(Math.sin(s.a), Math.abs(Math.cos(s.a))) * flip * 0.5, WHITE, 0); }
      for (const b of W.drops) if (b.t > 0) { const u = b.t / b.dur, y = lerp(b.y0, b.y, u * u); if (b.kind === 'edict') this.sp('edict', b.x, y - 60, 1.15, Math.sin(t * 9) * 0.06); else this.sp('woodsword', b.x, y - 40, 1.35, Math.PI); }
    }

    /* A swing: exactly the slice it hits, with the edge of the blade running along it */
    crescent(c, p) {
      const u = clamp(c.t / c.dur, 0, 1), head = Math.min(1, u * 2.6), a = Math.min(1, (1 - u) * 2.2), n = Math.max(10, Math.ceil(c.arc * c.r / 13)), x = c.her ? p.x : c.x, y = (c.her ? p.y : c.y) - 8, dir = c.back ? -1 : 1, from = c.a - dir * c.arc / 2, T = c.r * (c.thin ? 0.15 : 0.3), step = c.arc / n;
      for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) {
        const v = (i + 0.5) / n; if (v > head) break; const g = from + dir * v * c.arc, th = Math.max(2.5, T * Math.sin(Math.PI * Math.min(1, v / head * 0.86 + 0.07)) * (1 - u * 0.5)), w = k === 0 ? th + 7 : k === 1 ? th : th * 0.36, r = c.r - th / 2 - (k === 2 ? -th * 0.22 : 0); this.box(x + Math.cos(g) * r, y + Math.sin(g) * r, w, r * step * 1.16, g, k === 0 ? tint([0.16, 0.02, 0.1], a * 0.9) : k === 1 ? tint(c.c, a) : rgba(1, 1, 0.92, a));
      }
    }

    /* ---- danger ---- always the same dress: dark red ground filling up as time runs out, ink and yellow edge */
    mark(h, t) {
      const G = this.gl, still = this.fx.calm, u = clamp(h.t / h.wait, 0, 1), x = h.x * K, y = h.y * K;
      if (h.kind === 'lane') {
        const L = h.len * K, w = h.w * K, c = Math.cos(h.a), s = Math.sin(h.a), at = (d, o, l, k, q) => this.box(x + c * d - s * o, y + s * d + c * o, l, k, h.a, q); at(L / 2, 0, L, w, rgba(...DEEP, 0.42)); at(L * u / 2, 0, L * u, w, rgba(...FULL, 0.5)); for (const o of [-1, 1]) { at(L / 2, o * w / 2, L, 8, INK); at(L / 2, o * w / 2, L, 4, EDGE); } at(L, 0, 8, w, INK); at(L, 0, 4, w, EDGE);
        const gap = 58, run = still ? 0 : (t * 170) % gap; for (let d = 14 + run; d < L - 10; d += gap) { this.sp('arrow', x + c * d, y + s * d, w / 42, h.a, INK); this.sp('arrow', x + c * d, y + s * d, w / 56, h.a, EDGE); }
      } else if (h.kind === 'circle') {
        const w = h.r * 2 * K; G.quad(this.S.disc, x, y, w, w, 0, rgba(...DEEP, 0.44), 0); G.quad(this.S.disc, x, y, w * u, w * u, 0, rgba(...FULL, 0.52), 0); G.bind(this.vfx); G.quad(this.X.teeth, x, y + 2, w * 1.07, w * 1.07, still ? 0 : t * 0.6, INK, 0); G.quad(this.X.teeth, x, y, w * 1.03, w * 1.03, still ? 0 : t * 0.6, EDGE, 0); G.bind(this.atlas); if (h.slam) this.alarm(x, y, 1.5, t); if (h.falls) { const z = this.S.booth; this.gl.quad(z, x, y + 8 - (1 - u * u) * 420, z.w * 0.8, z.h * 0.8, Math.sin(h.t * 9) * 0.1, WHITE, 0); }   // a stall on its way down
      } else {
        const r0 = h.r0 * K, r1 = h.r * K, n = 60, wide = TAU - h.gap, m = lerp(r0, r1, u); for (let i = 0; i < n; i++) { const a = h.a + h.gap / 2 + (i + 0.5) / n * wide, c = Math.cos(a), s = Math.sin(a), at = (d, l, k, q) => this.box(x + c * d, y + s * d, l, k, a, q), step = wide / n; at((r0 + r1) / 2, r1 - r0, r1 * step * 0.98, rgba(...DEEP, 0.44)); if (u > 0.02) at((r0 + m) / 2, m - r0, m * step * 0.98, rgba(...FULL, 0.5)); for (const r of [r0, r1]) { at(r, 9, r * step * 1.1, INK); at(r, 4.6, r * step * 1.1, EDGE); } }
        for (const o of [-1, 1]) { const a = h.a + o * h.gap / 2; this.box(x + Math.cos(a) * (r0 + r1) / 2, y + Math.sin(a) * (r0 + r1) / 2, r1 - r0, 5, a, EDGE); } const mid = (r0 + r1) / 2; for (const d of [mid - 20, mid + 24]) { const X = x + Math.cos(h.a) * d, Y = y + Math.sin(h.a) * d; this.sp('arrow', X, Y, 1.7, h.a + Math.PI, rgba(0.03, 0.2, 0.08, 1)); this.sp('arrow', X, Y, 1.25, h.a + Math.PI, rgba(0.55, 1, 0.5, 1)); }   // the way in is green
      }
    }
    propMarks(W, t) {
      const S = W.sim, g = S.lampSet, u = 1 / Math.max(0.62, this.k), left = S.lampLeft, last = left >= 0 && left <= D.LAMP.last; for (const h of S.hazards) this.mark(h, t); for (const v of W.big) if (S.hazards.some((h) => h.owner === v.owner)) this.alarm(v.x, v.y - 186, 1.2, t);
      if (g && g.status === 'open') for (const q of g.pts) {
        const x = q.x * K, y = q.y * K, bob = Math.sin(t * 4 + x) * 4; if (this.seen(x, y - 60, -26)) { if (q.lit) this.sp('plumlit', x + 24, y - 104, 1.1 * u); else { if (last) { this.sp('sand', x, y - 140 + bob, 1.2 * u, Math.floor(left * 2) % 2 ? Math.PI * (left * 2 % 1) : 0); this.digits(Math.ceil(left), x + 30 * u, y - 140 + bob, 1.05 * u); } else this.sp('todo', x, y - 138 + bob, 1.05 * u); } continue; }
        if (q.lit) continue; const dx = x - this.cx, dy = y - 60 - this.cy, w = this.vw - 40 * u, h = this.vh - 66 * u, m = Math.min(w / (Math.abs(dx) || 1), h / (Math.abs(dy) || 1), 1), a = Math.atan2(dy, dx), X = this.cx + dx * m, Y = this.cy + dy * m; this.gl.quad(this.S.disc, X, Y, 54 * u, 54 * u, 0, rgba(0.04, 0.2, 0.24, 0.92), 0); this.sp('arrow', X + Math.cos(a) * 5, Y + Math.sin(a) * 5, 1.15 * u, a, last && (t * 6 | 0) % 2 ? rgba(1, 0.5, 0.3, 1) : rgba(0.5, 0.98, 0.95, 1)); this.digits(Math.round(Math.hypot(q.x - S.p.x, q.y - S.p.y) / 10), X - Math.cos(a) * 46 * u, Y - Math.sin(a) * 36 * u, 0.72 * u);
      }
      const inn = S.ringNow; if (inn >= 0) { const P = g.pts; this.digits(inn, (P[0].x + P[1].x + P[2].x) / 3 * K, (P[0].y + P[1].y + P[2].y) / 3 * K, 1.9 * u); }   // the count, in the middle of the ring
      const G0 = S.giant; if (G0) { const x = G0.x * K, y = G0.y * K - 40; if (!this.seen(x, y, 0)) { const dx = x - this.cx, dy = y - this.cy, m = Math.min((this.vw - 44 * u) / (Math.abs(dx) || 1), (this.vh - 70 * u) / (Math.abs(dy) || 1)); this.gl.quad(this.S.disc, this.cx + dx * m, this.cy + dy * m, 56 * u, 56 * u, 0, rgba(0.76, 0.08, 0.13, 0.95), 0); this.sp('arrow', this.cx + dx * m, this.cy + dy * m, 1.15 * u, Math.atan2(dy, dx)); } }
    }
    /* The life of every strong beast, drawn last of all: no spark, number or smaller beast ever covers it. An elite's shows from its first wound, one with a chest always. */
    bars(W) {
      if (W.state !== 'play') return; const one = (q, w, y, h) => { const u = clamp(q.hp / q.top, 0, 1); if (!this.seen(q.x, y, w / 2)) return; this.box(q.x, y, w + 8, h + 7, 0, INK); this.box(q.x, y, w + 4, h + 3, 0, rgba(1, 0.76, 0.26, 1)); this.box(q.x, y, w, h, 0, rgba(0.16, 0.05, 0.1, 1)); this.box(q.x - w / 2 * (1 - u), y, w * u, h, 0, rgba(1, 0.3, 0.22, 1)); };
      for (const q of W.foes) if (q.elite && !q.variant && (q.box || q.hp < q.top)) one(q, 54, q.y - 84, 6); for (const q of W.big) one(q, 104, q.y - 158, 9);
    }
    digits(n, x, y, s) { const str = String(n); let l = 0; for (const c of str) l += this.S['t' + c].adv * s; let X = x - l / 2; for (const c of str) { const q = this.S['t' + c], d = q.adv * s; this.sp('t' + c, X + d / 2, y, s); X += d; } }
  };
})();
