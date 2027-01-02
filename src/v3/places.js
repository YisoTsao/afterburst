/* 劈哩啪年 V3: what a place does. Things she steps on or breaks, ground that is quick or slow, and what the place does by itself: fire out of
   the ground, a float down the lane, a wave, a gust. Everything that can hurt is marked first, like the giants' blows, and it hits the
   beasts far harder than it hits her: the thing to learn on every level is to let the place do the work. Numbers: D.PLACE, layouts: scenes.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, T = D.PLACE;
  PN.mix3({
    initPlace() {
      const s = this.scene; this.rngPlace = PN.makeRng(this.seed * 29 + 11); this.things = s.things.map((o) => ({ kind: o.kind, look: o.look || o.kind, x: o.x, y: o.y, r: T[o.kind].r, on: true, hold: 0, wait: 0, lit: 0, tk: 0 }));
      this.beats = s.beats.map((b) => ({ b, T: T[b.kind], next: T[b.kind].first, n: 0 })); this.gale = null; this.runners = []; this.ground3 = s.zones; this.used = 0; this.placeKills = 0; this.broken = 0;
    },
    /* How much a small beast takes now, so that a place is worth as much on the last wave as on the first */
    get placeHp() { return D.foeHp(Math.min(7, Math.max(1, this.wave))) * this.tough; },
    /* Everybody in a circle. The strong ones and the king only take what a small one does. */
    placeHit(list, k) { const n = this.placeHp * k; for (const e of list) { const was = e.dead; if (this.hurtFoe(e, n, false, 'place', true) && !was) this.placeKills++; } },
    zoneAt(x, y) { for (const z of this.ground3) { const a = (x - z.x) / z.rx, b = (y - z.y) / z.ry; if (a * a + b * b < 1) return z; } return null; },
    /* What the ground does to her pace */
    get footing3() { if (!this.ground3.length) return 1; const z = this.zoneAt(this.p.x, this.p.y); return z ? T.zone[z.kind].her : 1; },

    stepPlace(dt) {
      const p = this.p, r = this.rngPlace;
      if (this.ground3.length && this.tick % 6 === 0) for (const z of this.ground3) { const k = T.zone[z.kind].foe; for (const e of this.around(z.x, z.y, Math.max(z.rx, z.ry))) { const a = (e.x - z.x) / z.rx, b = (e.y - z.y) / z.ry; if (a * a + b * b < 1 && e.type !== 'king') this.slow(e, k, 0.15); } }
      for (const o of this.things) {
        const on = Math.hypot(o.x - p.x, o.y - p.y) < o.r + D.PLAYER.r;
        if (o.kind === 'jar') { if (o.on && on) this.smash(o); continue; }
        if (o.wait > 0) o.wait -= dt; if (o.lit > 0) { o.lit -= dt; if ((o.tk -= dt) <= 0) { o.tk = T.fire.tick; const L = this.around(o.x, o.y, T.fire.reach).slice(); this.placeHit(L, T.fire.foe); } }
        if (o.wait > 0) continue; o.hold = on ? o.hold + dt : Math.max(0, o.hold - dt * 2); if (o.hold >= T[o.kind].hold) { o.hold = 0; o.wait = T[o.kind].every; this.used++; this[o.kind === 'gong' ? 'beatGong' : o.kind === 'rack' ? 'fireRack' : 'lightFire'](o); }
      }
      if (!this.free) for (const q of this.beats) if (this.t >= q.next) { q.next = this.t + (q.b.every || q.T.every); q.n++; this[q.b.kind + 'Beat'](q.b, q.T, r, q.n); }
      const g = this.gale; if (g) { g.t += dt; const u = Math.min(1, g.t * 2, (g.life - g.t) * 2), c = Math.cos(g.a), s = Math.sin(g.a); for (const e of this.foes) if (!e.dead && e.type !== 'king' && e.type !== 'giant') { e.x += c * T.wind.foes * u * dt; e.y += s * T.wind.foes * u * dt; } if (!this.dashing) { const o = { x: p.x + c * T.wind.her * u * dt, y: p.y + s * T.wind.her * u * dt }; if (Math.abs(o.x) < D.YARD.w && Math.abs(o.y) < D.YARD.h && this.street.free(o.x, o.y, D.PLAYER.r)) { p.x = o.x; p.y = o.y; } } if (g.t >= g.life) this.gale = null; }
      for (const q of this.runners) { q.t += dt; const at = Math.min(1, q.t / q.run) * q.len, x = q.x + Math.cos(q.a) * at, y = q.y + Math.sin(q.a) * at; q.hx = x; q.hy = y; const L = this.around(x, y, q.w * 0.62).filter((e) => !q.seen.has(e.id)); for (const e of L) { q.seen.add(e.id); this.push(e, Math.cos(q.a), Math.sin(q.a), T.cart.push); } this.placeHit(L, q.foe); if (!q.hit && Math.hypot(x - p.x, y - p.y) < q.w * 0.5) { q.hit = true; this.hurt(q.dmg, 'place'); } } if (this.runners.length) this.runners = this.runners.filter((q) => q.t < q.run);
    },

    /* With every wave half of what was broken stands there again */
    mendPlace() { let i = 0; for (const o of this.things) if (!o.on && i++ % 2 === 0 && Math.hypot(o.x - this.p.x, o.y - this.p.y) > 60) o.on = true; },

    /* ---- what she starts ---- */
    smash(o) {
      const J = T.jar, r = this.rngPlace; o.on = false; this.broken++; this.ev('smash', { x: o.x, y: o.y, look: o.look }); for (let i = 0; i < 3; i++) this.dropGem(o.x, o.y, J.xp / 3, 0); if (this.broken % J.coins === 0) this.bags.push({ x: o.x, y: o.y, t: 0, n: D.BAG.coins * this.mods.coin }); if (r() < J.chance) this.heal(J.heal);
    },
    beatGong(o) { const G = T.gong; this.ev('gong', { x: o.x, y: o.y, r: G.reach, look: o.look }); const L = this.around(o.x, o.y, G.reach).slice(); this.placeHit(L, G.foe); for (const e of L) if (!e.dead && e.type !== 'king' && e.type !== 'giant') this.slow(e, 0, G.stun); },
    fireRack(o) {
      const R = T.rack, L = this.packed(R.range), p = this.p; this.ev('rack', { x: o.x, y: o.y, look: o.look }); for (let i = 0; i < R.n; i++) { const c = L[i % Math.max(1, L.length)], a = this.rngPlace() * PN.TAU, d = L.length ? this.rngPlace() * 22 : 90 + this.rngPlace() * 120, x = (c ? c.x : p.x) + Math.cos(a) * d, y = (c ? c.y : p.y) + Math.sin(a) * d; this.after(0.3 + i * R.gap, () => { this.ev('shell', { x, y, r: R.blast, n: i }); this.placeHit(this.around(x, y, R.blast).slice(), R.foe); }); }
    },
    lightFire(o) { o.lit = T.fire.life; o.tk = 0; this.ev('lit', { x: o.x, y: o.y, r: T.fire.reach }); },

    /* ---- what it does by itself ---- */
    flareBeat(b, F, r) {
      const p = this.p, near = b.at.filter(([x, y]) => Math.hypot(x - p.x, y - p.y) < F.near); for (let i = 0, n = b.n || F.n; i < n && near.length; i++) { const [x, y] = near.splice((r() * near.length) | 0, 1)[0]; this.warn({ kind: 'circle', by: 'place', place: b.look, x, y, r: F.r, wait: F.wait + i * 0.15, dmg: F.dmg, then: () => { this.placeHit(this.around(x, y, F.r).slice(), F.foe); } }); }
    },
    cartBeat(b, C, r, n) {
      const l = b.lanes[n % b.lanes.length], w = b.w || C.w; this.ev('rumble', { look: b.look, x: l.x, y: l.y }); this.warn({ kind: 'lane', by: 'place', place: b.look, x: l.x, y: l.y, a: l.a, len: l.len, w, wait: C.wait, dmg: 0, mild: true, then: () => this.runners.push({ look: b.look, x: l.x, y: l.y, a: l.a, len: l.len, w, t: 0, run: C.run, dmg: C.dmg, foe: C.foe, seen: new Set(), hit: false, hx: l.x, hy: l.y }) });
    },
    waveBeat(b, V) {
      const p = this.p; this.ev('rumble', { look: 'wave', x: 0, y: b.y }); this.warn({ kind: 'lane', by: 'place', place: 'wave', x: b.x, y: b.y + b.w / 2, a: 0, len: b.len, w: b.w, wait: V.wait, dmg: V.dmg, then: () => { const L = this.foes.filter((e) => !e.dead && e.y > b.y - 40 && e.y < b.y + b.w + 30 && e.type !== 'king'); this.placeHit(L, V.foe); for (const e of L) if (!e.dead) { this.push(e, 0, 1, V.push); this.slow(e, 0.5, 2); } this.ev('surf', { x: p.x, y: b.y, w: b.w }); } });
    },
    windBeat(b, W, r) { const a = r() < 0.5 ? (r() - 0.5) * 0.7 : Math.PI + (r() - 0.5) * 0.7; this.gale = { a, t: 0, life: W.life }; this.ev('gale', { a }); }
  }, 'places.js');
})();
