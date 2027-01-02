/* 劈哩啪年 V3: the three giants and the king, who has one move more on each street. Whatever they do is marked on the ground first, and their marks are the
   only red ones there are. Nothing moves them; the king's body is the ellipse under his feet. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { clamp, TAU } = PN, G = D.GIANTS;
  const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const more = {
    /* How far a body reaches from its middle along a direction. A beast is round, the king is not. */
    half(e, c, s) { return e.type === 'king' ? Math.hypot(D.FOES.king.rx * c, D.FOES.king.ry * s) : e.r; },
    inKing(x, y, r) { const k = this.king, T = D.FOES.king; if (!k) return false; const dx = (x - k.x) / (T.rx + r), dy = (y - k.y) / (T.ry + r); return dx * dx + dy * dy < 1; },
    gap(e) { const dx = e.x - this.p.x, dy = e.y - this.p.y, d = Math.hypot(dx, dy); return e.type === 'king' ? Math.max(0, d - this.half(e, dx / (d || 1), dy / (d || 1)) + 8) : e.type === 'giant' ? Math.max(0, d - e.r + 8) : d; },
    strong(e) { return e.type === 'elite' || e.type === 'giant' || e.type === 'king'; },

    /* ---- marks on the ground ---- lane: x, y, a, len, w. circle: x, y, r. ring: x, y, r0, r, gap at a, wide */
    warn(h) { h.t = 0; this.hazards.push(h); this.ev('warn', { kind: h.kind, by: h.by, h }); return h; },
    inMark(h, x, y) {
      const dx = x - h.x, dy = y - h.y; if (h.kind === 'lane') { const c = Math.cos(h.a), s = Math.sin(h.a), u = dx * c + dy * s; return u >= 0 && u <= h.len && Math.abs(dy * c - dx * s) <= h.w / 2; }
      const d = Math.hypot(dx, dy); if (h.kind === 'ring') return d >= h.r0 && d <= h.r && Math.abs(turn(Math.atan2(dy, dx) - h.a)) > h.gap / 2; return d <= h.r;
    },
    stepHazards(dt) {
      if (!this.hazards.length) return; const p = this.p;
      for (const h of this.hazards) { h.t += dt; if (h.t < h.wait) continue; h.out = true; this.ev('strike', { h }); if (h.dmg && this.inMark(h, p.x, p.y) && !(h.one && h.one.hit)) { this.hurt(h.dmg, h.by, h.own ? 'own' : h.claw ? 'claws' : h.slam ? 'slam' : h.charge ? 'charge' : 'mark'); if (h.one) h.one.hit = true; } if (h.then) h.then(); }
      this.hazards = this.hazards.filter((h) => !h.out);
    },
    /* Slides a big one along the road it has just struck */
    slide(e, a, len, time) { const S = this.street; let n = len; while (n > 20 && !S.clear(e.x, e.y, e.x + Math.cos(a) * n, e.y + Math.sin(a) * n, 20)) n -= 20; e.run = { x: e.x, y: e.y, a, len: n > 20 ? n : 0, t: 0, time }; },
    slideStep(e, dt) { const r = e.run; r.t = Math.min(1, r.t + dt / r.time); const u = 1 - (1 - r.t) * (1 - r.t); e.x = clamp(r.x + Math.cos(r.a) * r.len * u, -D.YARD.w, D.YARD.w); e.y = clamp(r.y + Math.sin(r.a) * r.len * u, -D.YARD.h, D.YARD.h); if (r.t >= 1) e.run = null; },

    /* ---- giants ---- */
    callGiant(kind) {
      const T = G[kind], hp = Math.round(T.hp * this.tough * this.mods.giant), o = this.offscreen(kind === 'lion' ? -1 : 1), e = this.spawn('giant', o[0], o[1], { hp, max: hp, still: true, kind, wait: T.first, age: 0, run: null, flee: false, mood: 'walk' }); this.giant = e; this.ev('giant', { kind, x: e.x, y: e.y }); return e;
    },
    stepGiant(e, dt) {
      const T = G[e.kind], p = this.p, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; e.age += dt; e.wait -= dt; if (e.run) { this.slideStep(e, dt); if (e.dead) return; }
      if (e.age >= G.stay && !e.flee && !this.hazards.some((h) => h.owner === e)) { e.flee = true; e.fled = 0; this.ev('flee', { x: e.x, y: e.y, kind: e.kind }); }
      if (e.flee) { e.fled += dt; e.x -= dx / d * G.flee * dt; e.y -= dy / d * G.flee * dt; if (!this.seen(e) || e.fled > 4) { e.dead = true; e.gone = true; this.giant = null; this.ev('gone', { kind: e.kind }); } return; }
      const busy = this.hazards.some((h) => h.owner === e), on = this.seen(e); if (!busy && !e.run && d > e.r + 14) { const to = this.street.toward(e, p), tx = to ? to[0] - e.x : dx, ty = to ? to[1] - e.y : dy, l = Math.hypot(tx, ty) || 1, v = D.FOES.giant.speed * T.pace * (on ? 1 : 4) * (e.slow > 0 ? e.slowBy : 1) * dt; e.x += tx / l * v; e.y += ty / l * v; this.street.keep(e, 18); }
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + D.PLAYER.r) this.hurt(D.FOES.giant.hit, e.kind);
      if (e.wait > 0 || !on) return; e.wait = T.every; const base = { owner: e, by: e.kind, dmg: T.dmg, wait: T.wait };
      if (e.kind === 'lion') { const a = Math.atan2(dy, dx); this.warn(Object.assign(base, { kind: 'lane', x: e.x, y: e.y, a, len: T.len, w: T.w, then: () => { if (!e.dead) this.slide(e, a, T.len, T.run); } })); e.wait += T.wait; }
      else if (e.kind === 'drum') this.warn(Object.assign(base, { kind: 'ring', x: e.x, y: e.y, r0: T.r0, r: T.r, gap: T.gap, a: this.rng() * TAU }));
      else for (let i = 0; i < T.n; i++) this.later.push({ at: this.t + i * T.beat, run: () => { if (!e.dead && !e.flee) this.warn({ owner: e, by: 'wind', dmg: T.dmg, wait: T.wait, kind: 'circle', x: this.p.x, y: this.p.y, r: T.r }); } });
    },

    /* ---- the king ---- */
    callKing() {
      const T = D.KING, hp = Math.round(T.hp * this.tough * this.mods.king), [x, y] = this.offscreen(-1, true); this.clearLamps(); const k = this.king = this.spawn('king', x, y, { hp, max: hp, still: true, beat: 0, wait: T.first, mood: 'walk', moodT: 0, run: null }); this.kingAt = this.t; this.kings++; this.ev('king', { x, y }); return k;
    },
    /* Once he has had two waves' time: he hits harder and nobody new comes. In the endless run it counts from when he came. */
    get kingUp() { const T = D.KING, over = this.t - (this.mode === 'endless' && this.wave > 7 ? this.kingAt + (T.late - 6 * D.WAVE_T) : T.late); return over < 0 ? 0 : Math.min(T.upMost, T.up * (1 + Math.floor(over / T.upEvery))); },
    stepKing(dt) {
      const k = this.king, T = D.KING, p = this.p; if (!k) return; const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1, on = Math.abs(k.x - this.cx) < this.view.w - 60 && Math.abs(k.y - this.cy) < this.view.h - 40, mood = (m) => { k.mood = m; k.moodT = 0; }; k.moodT += dt;
      if (k.run) { this.slideStep(k, dt); if (this.inKing(p.x, p.y, D.PLAYER.r)) this.hurt(D.FOES.king.hit + this.kingUp, 'king'); return; }
      k.wait -= dt;
      if (k.mood === 'walk' && this.gap(k) > 14) { const to = this.street.toward(k, p), tx = to ? to[0] - k.x : dx, ty = to ? to[1] - k.y : dy, l = Math.hypot(tx, ty) || 1, v = (on ? T.walk : T.run) * (k.slow > 0 ? k.slowBy : 1) * dt; k.x += tx / l * v; k.y += ty / l * v; if (on) { k.x = clamp(k.x, -D.YARD.w + 60, D.YARD.w - 60); k.y = clamp(k.y, -D.YARD.h + 70, D.YARD.h - 20); } this.street.keep(k, 26); }
      if (this.inKing(p.x, p.y, D.PLAYER.r)) this.hurt(D.FOES.king.hit + this.kingUp, 'king'); if (k.wait > 0) return;
      const up = this.kingUp, a = Math.atan2(dy, dx), base = { owner: k, by: 'king', king: true };
      if (k.beat === 0) {   // he never strikes before he can be seen
        if (!on) { k.wait = 0.15; return; } const L = T.claws, off = (L.gap + L.w) / 2, one = {}; for (const o of [-1, 1]) this.warn(Object.assign({}, base, { kind: 'lane', x: k.x - Math.sin(a) * off * o, y: k.y + Math.cos(a) * off * o, a, len: L.len, w: L.w, wait: L.wait, dmg: L.dmg + up, one, claw: o })); k.wait = L.wait; k.beat = 1; mood('claws');
      } else if (k.beat === 1) { k.wait = T.claws.rest; k.beat = 2; mood('walk'); } else if (k.beat === 2) {
        if (!on) { k.wait = 0.15; return; } const B = T.slam, q = Math.min(1, B.far / d); this.warn(Object.assign({}, base, { kind: 'circle', x: k.x + dx * q, y: k.y + dy * q, r: B.r, wait: B.wait, dmg: B.dmg + up, slam: true })); k.wait = B.wait; k.beat = 3; mood('slam');
      } else if (k.beat === 3) { k.wait = T.slam.rest; k.beat = this.novice ? (k.hp * 2 <= k.max ? 4 : 0) : 6; mood('walk'); } else if (k.beat === 6) {
        if (!on) { k.wait = 0.15; return; } const O = T.own[this.kingOwn]; this.ownMove(k, O, a, base, up); k.wait = O.wait + (O.beat || 0) * (O.n || 0); k.beat = 7; mood('slam');
      } else if (k.beat === 7) { k.wait = T.own[this.kingOwn].rest; k.beat = k.hp * 2 <= k.max ? 4 : 0; mood('walk'); } else if (k.beat === 4) {
        if (!on) { k.wait = 0.15; return; } const C = T.charge; this.warn(Object.assign({}, base, { kind: 'lane', x: k.x, y: k.y, a, len: C.len, w: C.w, wait: C.wait, dmg: C.dmg + up, charge: true, then: () => { if (k.dead) return; this.slide(k, a, C.len, C.run); } })); k.wait = C.wait; k.beat = 5; mood('charge');
      } else { k.wait = T.charge.rest; k.beat = 0; mood('walk'); }
    },
    /* Which of the three moves of his own he has here */
    get kingOwn() { return this.scene.own || this.map; },
    /* What he only does on this street */
    ownMove(k, O, a, base, up) {
      const p = this.p, more = (o) => this.warn(Object.assign({}, base, { own: this.kingOwn, wait: O.wait, dmg: O.dmg + up }, o));
      if (this.kingOwn === 'temple') more({ kind: 'ring', x: k.x, y: k.y, r0: O.r0, r: O.r, gap: O.gap, a: this.rng() * TAU });                       // the yard jumps: in through the gap, or stay away
      else if (this.kingOwn === 'river') for (let i = 0; i < O.n; i++) more({ kind: 'lane', x: k.x, y: k.y, a: a + (i - (O.n - 1) / 2) * O.fan, len: O.len, w: O.w });   // three roads of water, dry between them
      else for (let i = 0; i < O.n; i++) { const b = this.rng() * TAU, d = i ? 30 + this.rng() * (O.far - 30) : 0; this.later.push({ at: this.t + i * O.beat, run: () => { if (!k.dead) more({ kind: 'circle', x: p.x + Math.cos(b) * d, y: p.y + Math.sin(b) * d, r: O.r, falls: true }); } }); }   // stalls out of the air
    },
    fellKing(k) { this.king = null; this.kingDown = true; this.hazards = this.hazards.filter((h) => !h.king); this.ev('kingdown', { x: k.x, y: k.y }); }
  };
  PN.mix3(more, 'beasts.js');
})();
