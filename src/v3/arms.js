/* 劈哩啪年 V3: the other talismans, the string rockets, what fusing adds, and the eight wakened ultimates.
   They extend the rules in sim.js and keep to the same promises: one source of chance, no page, no pictures. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { TAU } = PN, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const more = {
    every(w) { const v = D[w.id.toUpperCase()].every, e = Array.isArray(v) ? v[w.lv - 1] : v; return e * this.wait * (w.id === 'dragon' && w.lv >= 5 && w.branch !== 'B' ? 0.5 : 1); },
    ignite(e, dps, time, by) { if (e.burn <= 0) { e.burnAt = this.t + 0.5; e.burnD = 0; } e.burn = Math.max(e.burn, time); e.burnD = Math.max(e.burnD, dps); e.burnBy = by; },
    slow(e, by, time) { if (e.slow <= 0 || by < e.slowBy) e.slowBy = by; e.slow = Math.max(e.slow, time); },
    aimAt(x, y) { const a = Math.atan2(y - this.p.y, x - this.p.x); this.aim.x = Math.cos(a); this.aim.y = Math.sin(a); return a; },

    /* ---- coins ---- each flies from beast to beast, never the same one twice */
    coin(w) {
      const T = D.COIN, k = w.lv - 1, p = this.p, elite = w.branch === 'A', list = []; for (const e of this.foes) if (!e.dead && this.seen(e)) { const d = this.gap(e); if (d < T.range) list.push([d - (elite && this.strong(e) ? 1e4 : 0), e]); } if (!list.length) return false;
      list.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id); const n = T.n[k] + this.pass('pouch') + (w.branch === 'B' ? T.moreB : 0) + w.more, dmg = (elite ? T.dmgA : T.dmg) * this.power(w); this.aimAt(list[0][1].x, list[0][1].y);
      for (let i = 0; i < n; i++) { const e = list[i % list.length][1]; this.discs.push({ x: p.x, y: p.y, e, id: e.id, tx: e.x, ty: e.y, hops: T.hops[k], hit: 0, seen: [], dmg, gain: w.lv >= 4 ? T.gain : 0, back: w.lv >= 5 ? T.back * (w.fused ? 2 : 1) * this.power(w) : 0, elite, home: false, t: 0, wait: i * 0.05 }); }
      this.ev('coins', { n }); return true;
    },
    stepDiscs(dt) {
      const T = D.COIN, p = this.p;
      for (const c of this.discs) {
        if ((c.wait -= dt) > 0) { c.x = p.x; c.y = p.y; continue; } c.t += dt; if (c.home) { c.tx = p.x; c.ty = p.y; } else if (!c.e.dead && c.e.id === c.id) { c.tx = c.e.x; c.ty = c.e.y; }
        const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), s = T.speed * dt; c.a = Math.atan2(dy, dx);
        if (c.home) { if(this.has("coin")?.fused)this.collectReturn(c); if (d <= s + 6 || c.t > 6) { c.out = true; continue; } c.x += dx / d * s; c.y += dy / d * s; for (const e of this.around(c.x, c.y, T.r * this.wide).slice()) if (!c.seen.includes(e.id)) { c.seen.push(e.id); this.hurtFoe(e, c.back, true, 'coin'); } continue; }
        if (d > s) { c.x += dx / d * s; c.y += dy / d * s; continue; }
        c.x = c.tx; c.y = c.ty; const e = c.e; if (!e.dead && e.id === c.id) { this.hurtFoe(e, c.dmg * (1 + Math.min(T.most, c.gain * c.hit)), true, 'coin'); this.ev('stick', { x: c.x, y: c.y, a: c.a, kind: 'coin' }); } c.seen.push(c.id); c.hit++;
        let next = null, best = 1e9; if (c.hit <= c.hops) for (const o of this.around(c.x, c.y, T.near * this.wide)) { if (c.seen.includes(o.id)) continue; const q = Math.hypot(o.x - c.x, o.y - c.y) - (c.elite && this.strong(o) ? 1e4 : 0); if (q < best || (q === best && o.id < next.id)) { best = q; next = o; } }
        if (next) { c.e = next; c.id = next.id; } else if (c.back) { c.home = true; c.seen.length = 0; } else c.out = true;
      }
      this.discs = this.discs.filter((c) => !c.out);
    },

    /* ---- sword ---- a wedge in front, later one behind, every third stroke something that flies */
    wedge(x, y, a, arc, reach, f) { for (const e of this.around(x, y, reach).slice()) { const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || 1; if (d < this.half(e, dx / d, dy / d) + 4 || Math.abs(turn(Math.atan2(dy, dx) - a)) < arc / 2 + Math.asin(Math.min(1, this.half(e, -dy / d, dx / d) / d))) f(e, d); } },
    sword(w) {
      const T = D.SWORD, k = w.lv - 1, p = this.p, reach = T.reach[k] * this.wide, e = this.nearest(reach + 16); if (!e) return false; const pw = this.power(w), a = p.moving ? Math.atan2(p.ay, p.ax) : Math.atan2(e.y - p.y, e.x - p.x); this.aim.x = Math.cos(a); this.aim.y = Math.sin(a);
      this.swordLight(a,T.arc,reach);
      if(w.lv>=3)this.swordLight(a+Math.PI,w.branch==='B'?Math.PI:T.arc,reach);
      this.wedge(p.x, p.y, a, T.arc, reach, (q) => this.hurtFoe(q, T.dmg * (w.branch === 'A' ? T.timesA : 1) * pw, true, 'sword')); this.ev('slash', { x: p.x, y: p.y, a, arc: T.arc, r: reach, big: w.branch === 'A' });
      if (w.lv >= 3) { const arc = w.branch === 'B' ? Math.PI : T.arc; this.wedge(p.x, p.y, a + Math.PI, arc, reach, (q) => this.hurtFoe(q, T.back * pw, true, 'sword')); this.ev('slash', { x: p.x, y: p.y, a: a + Math.PI, arc, r: reach, back: true }); }
      for (let i = 0; i < w.more; i++) this.shoot('sword', p.x, p.y, a + (w.more > 1 ? i - 0.5 : 0) * D.STAR.fan, T.speed, T.life, D.STAR.wave * pw, T.pierce, 7 * this.wide, 'sword');
      if (w.lv >= 5 && ++w.n % 3 === 0) { const pierce = T.pierce + this.pass('seal'); if (w.fused) for (let i = 0; i < 6; i++) this.shoot('sword', p.x, p.y, a + (i - 2.5) * T.fan, T.speed, T.life, T.six * pw, pierce, 7 * this.wide, 'sword'); else this.shoot('wave', p.x, p.y, a, T.speed, T.life, T.wave * pw, pierce, T.waveR * this.wide, 'sword'); }
      return true;
    },

    /* ---- lanterns ---- */
    lantern(w) {
      const T = D.LANTERN, k = w.lv - 1, p = this.p; if (!this.nearest(500)) return false; const mine = this.lamps.filter((l) => l.w === w.id); if (mine.length >= T.max[k] + w.more) mine[0].out = true; this.lamps = this.lamps.filter((l) => !l.out);
      this.lamps.push({ w: w.id, x: p.x, y: p.y, r: T.r[k] * this.wide, t: 0, life: T.life[k] + w.more * D.STAR.stay }); w.tk = Math.min(w.tk || 0, 0.05); this.ev('lamp', { x: p.x, y: p.y }); return true;
    },
    inLamp() { return this.main.id === 'lantern' && this.lamps.some((l) => Math.hypot(l.x - this.p.x, l.y - this.p.y) < l.r); },
    /* What a weapon does between its attacks. It never attacks on a timer of its own. */
    keep(w, dt) {
      if (w.id === 'dragon' && w.lv >= 5 && w.branch === 'B') { const T = D.DRAGON.orbit, p = this.p, R = T.R * this.wide; w.a += TAU / T.turn * dt; const o = w.orbs[0] || (w.orbs[0] = {}); o.a = w.a; o.R = R; o.x = p.x + Math.cos(w.a) * R; o.y = p.y + Math.sin(w.a) * R; for (const e of this.around(o.x, o.y, T.r * this.wide).slice()) { if (this.t - e.bitten < T.again) continue; e.bitten = this.t; if (!this.hurtFoe(e, T.dmg * this.lore * this.power(w), true, 'dragon') && w.fused) this.ignite(e, D.DRAGON.burn * this.power(w), D.DRAGON.burnT, 'dragon'); } }
      if (w.id !== 'lantern') return; const T = D.LANTERN, L = this.lamps; for (const l of L) { l.t += dt; l.r = T.r[w.lv - 1] * this.wide * (w.fused?1+Math.min(D.EVO.cap,l.t*D.EVO.growth):1) * (l.full ? D.LINK.lightScale : 1); if (l.t >= l.life) l.out = true; } if (L.some((l) => l.out)) this.lamps = L.filter((l) => !l.out);
      const lit = this.lamps, links = this.links; links.length = 0; if (w.lv >= 5 || this.luck.lantern) for (let i = 0; i < lit.length; i++) for (let j = i + 1; j < lit.length; j++) if ((this.luck.lantern && lit[i].full && lit[j].full) || w.lv>=5 && Math.hypot(lit[i].x - lit[j].x, lit[i].y - lit[j].y) < T.link) links.push([lit[i], lit[j]]);
      if (w.branch === 'B') for (const l of lit) for (const e of this.around(l.x, l.y, l.r)) { const dx = l.x - e.x, dy = l.y - e.y, d = Math.hypot(dx, dy); if (d > 4 && !e.still) { e.x += dx / d * T.pull * dt; e.y += dy / d * T.pull * dt; } }
      if (!lit.length || (w.tk = (w.tk || 0) - dt) > 0) return; w.tk += T.tick; const pw = this.power(w), done = new Set();
      for (const l of lit) for (const e of this.around(l.x, l.y, l.r).slice()) { if (done.has(e.id)) continue; done.add(e.id); if (w.lv >= 3) this.slow(e, T.slow, T.tick + 0.1); this.hurtFoe(e, T.dmg * pw, false, 'lantern'); }
      done.clear(); for (const [a, b] of links) { const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1; for (const e of this.around((a.x + b.x) / 2, (a.y + b.y) / 2, len / 2 + T.linkW).slice()) { const u = ((e.x - a.x) * dx + (e.y - a.y) * dy) / len, v = Math.abs((e.x - a.x) * dy - (e.y - a.y) * dx) / len; const m = e === this.king ? this.half(e, dx / len, dy / len) : 0; if (u < -m || u > len + m || v > T.linkW + this.half(e, -dy / len, dx / len) || done.has(e.id)) continue; done.add(e.id); this.hurtFoe(e, T.linkDps * T.tick * (w.fused ? 2 : 1) * pw, false, 'lantern'); } }
    },

    /* ---- dragon ---- and everything else that travels a straight road once, or there and back */
    get lore() { return 1 + this.pass('heart'); },
    travel(o) { this.sweeps.push(Object.assign({ t: 0, back: 0, burn: 0, seen: new Set(), home: false, u: 0 }, o)); },
    dragon(w) {
      const T = D.DRAGON, k = w.lv - 1, p = this.p, spots = this.packed(T.range); if (!spots.length) return false; const most = spots[0].n, d = (c) => Math.hypot(c.x - p.x, c.y - p.y); let c = spots[0]; for (const q of spots) if (q.n * 2 >= most && d(q) < d(c)) c = q;
      const a = this.aimAt(c.x, c.y), len = T.len + (w.branch === 'A' ? T.more : 0), from = Math.max(0, d(c) - len / 2), pw = this.power(w) * this.lore;
      const ember=this.embers.find(r=>r.until>this.tick);
      if(ember)this.signalLink('dragon',ember);
      // Each further dragon heads for the next fullest place that is not the same way
      const ways = [a]; for (const q of spots) { if (ways.length > w.more) break; const b = Math.atan2(q.y - p.y, q.x - p.x); if (ways.every((o) => Math.abs(turn(o - b)) > 0.5)) ways.push(b); } while (ways.length <= w.more) ways.push(a + ways.length * 2.1);
      for (const a of ways) this.travel({ kind: 'dragon', fiery:!!ember, x: p.x + Math.cos(a) * from, y: p.y + Math.sin(a) * from, a, len, w: T.w[k] * this.wide, dmg: T.dmg * pw, back: w.lv >= 3 ? T.back * pw : 0, time: T.time * len / T.len, burn: w.fused ? T.burn * this.power(w) : 0, by: 'dragon', gold: w.fused }); this.ev('dragon', { x: p.x, y: p.y, a }); return true;
    },
    stepSweeps(dt) {
      for (const s of this.sweeps) {
        s.t += dt; const both = s.back > 0, u = Math.min(1, s.t / s.time), v = both ? (u < 0.5 ? u * 2 : 2 - u * 2) : u, u0 = s.u, u1 = v * s.len; if (both && u >= 0.5 && !s.home) { s.home = true; s.seen.clear(); } s.u = u1; const c = Math.cos(s.a), n = Math.sin(s.a), lo = Math.min(u0, u1), hi = Math.max(u0, u1), m = (lo + hi) / 2; s.hx = s.x + c * u1; s.hy = s.y + n * u1;
        if(s.fiery)this.dragonTrail(s,s.x+c*u0,s.y+n*u0);
        for (const e of this.around(s.x + c * m, s.y + n * m, (hi - lo) / 2 + s.w / 2 + 4).slice()) { if (s.seen.has(e.id)) continue; const dx = e.x - s.x, dy = e.y - s.y, q = dx * c + dy * n, m = this.half(e, c, n) + 4; if (q < lo - m || q > hi + m || Math.abs(dy * c - dx * n) > s.w / 2 + this.half(e, -n, c)) continue; s.seen.add(e.id); if (this.hurtFoe(e, s.home ? s.back : s.dmg, true, s.by)) continue; if (s.burn) this.ignite(e, s.burn, D.DRAGON.burnT, s.by); if (s.mark) this.brand(e); }
        if (u >= 1) s.out = true;
      }
      this.sweeps = this.sweeps.filter((s) => !s.out);
    },

    /* ---- fan ---- towards whichever of sixteen ways holds the most */
    fan(w) {
      const T = D.FAN, k = w.lv - 1, p = this.p, reach = T.reach[k] * this.wide, arc = T.arc[k], pw = this.power(w), near = this.around(p.x, p.y, reach).slice(); if (!near.length) return false; let best = -1, a = 0;
      for (let i = 0; i < 16; i++) { const q = i / 16 * TAU; let n = 0; for (const e of near) if (Math.abs(turn(Math.atan2(e.y - p.y, e.x - p.x) - q)) < arc / 2) n++; if (n > best) { best = n; a = q; } } this.aim.x = Math.cos(a); this.aim.y = Math.sin(a); const mx = p.x + this.aim.x * reach * 0.6, my = p.y + this.aim.y * reach * 0.6;
      this.wedge(p.x, p.y, a, arc, reach, (e) => { if (this.hurtFoe(e, T.dmg * pw, true, 'fan') || this.fanLink(e)) return; if (w.branch === 'B') { const d = Math.hypot(mx - e.x, my - e.y); this.push(e, mx - e.x, my - e.y, Math.min(d, T.push)); } else this.push(e, e.x - p.x, e.y - p.y, T.push * (w.branch === 'A' ? 2 : 1)); }); this.ev('gust', { x: p.x, y: p.y, a, arc, r: reach, back: w.branch === 'B' });
      const blades = (w.lv >= 4 ? 1 : 0) + w.more; for (let i = 0; i < blades; i++) this.shoot('blade', p.x, p.y, a + (i - (blades - 1) / 2) * D.STAR.fan, 300, 1, T.blade * pw, 3, 10 * this.wide, 'fan'); if (w.lv >= 5 && ++w.n % 3 === 0) this.gusts.push({ x: mx, y: my, t: 0, tk: 0, life: w.fused ? T.gust.long : T.gust.life, r: T.gust.r * this.wide, dps: T.gust.dps * pw }); return true;
    },

    /* ---- string rockets ---- a volley of 45 degrees towards the fullest place */
    bee(w) {
      const T = D.BEE, k = w.lv - 1, p = this.p, c = this.packed(T.range)[0]; if (!c) return false; const a = Math.atan2(c.y - p.y, c.x - p.x), n = T.n[k] + w.more * D.STAR.more.bee, pw = this.power(w), seen = [];
      for (let i = 0; i < n; i++) this.shoot('bee', p.x, p.y, a + (n > 1 ? i / (n - 1) - 0.5 : 0) * T.arc, T.speed, T.life, T.dmg[k] * pw, T.pierce[k], T.r * this.wide, 'bee', seen); this.ev('bees', { x: p.x, y: p.y, a, n }); return true;
    },

    stepArms(dt) {
      if (this.discs.length) this.stepDiscs(dt); if (this.sweeps.length) this.stepSweeps(dt);
      if (this.gusts.length) { for (const g of this.gusts) { g.t += dt;
        if(this.has('fan')?.fused)for(const e of this.around(g.x,g.y,g.r*2))this.push(e,g.x-e.x,g.y-e.y,D.EVO.suction*dt);
        if ((g.tk -= dt) <= 0) { g.tk += 0.5; for (const e of this.around(g.x, g.y, g.r).slice()) this.hurtFoe(e, g.dps * 0.5, false, 'fan'); } } this.gusts = this.gusts.filter((g) => g.t < g.life); }
      if (this.patches.length) { const T = D.FIRE.patch; for (const q of this.patches) { q.t += dt; for (const e of this.around(q.x, q.y, q.r).slice()) if (this.t - e.patched >= 0.5) { e.patched = this.t; this.hurtFoe(e, T.dps * 0.5, false, q.by || 'fire'); } } this.patches = this.patches.filter((q) => q.t < T.life); }
    },

    /* ---- the wakened ultimates ---- with nobody to hit, none of them goes off or costs anything */
    wakened() {
      const id = this.main.id, T = D.AWAKE[id], p = this.p, e = this.nearest(600); if (!e) return false; const a = this.aimAt(e.x, e.y), c = Math.cos(a), s = Math.sin(a), hit = (q, dmg) => this.hurtFoe(q, dmg, true, 'ult');
      if (id === 'fire') this.travel({ kind: 'bird', x: p.x - c * 200, y: p.y - s * 200, a, len: T.len, w: T.w, dmg: T.dmg, time: T.time, by: 'ult' });
      else if (id === 'dragon') this.travel({ kind: 'dragon', x: p.x - c * T.len / 2, y: p.y - s * T.len / 2, a, len: T.len, w: T.w, dmg: T.dmg, back: T.dmg, time: T.time, by: 'ult', gold: true, big: true });
      else if (id === 'coin') for (let i = 0; i < T.n; i++) this.travel({ kind: 'coin', x: p.x, y: p.y, a: a + i / T.n * TAU, len: T.len, w: T.w, dmg: T.dmg, back: T.dmg, time: T.time, by: 'ult' });
      else if (id === 'charm') { const q = this.packed(400)[0] || e; this.bombs.push({ kind: 'edict', x0: q.x, y0: q.y - 260, x: q.x, y: q.y, t: 0, wait: T.wait, r: T.r, dmg: T.dmg, by: 'ult' }); }
      else if (id === 'cracker') { const list = this.packed(400), took = []; for (let i = 0; i < T.n; i++) { const q = list.find((z) => took.every((o) => Math.hypot(o.x - z.x, o.y - z.y) > T.r)) || list[i % list.length] || e; took.push(q); this.bombs.push({ kind: 'feast', x0: q.x, y0: q.y - 240, x: q.x, y: q.y, t: -i * T.gap, wait: 0.3, r: T.r, dmg: T.dmg, by: 'ult' }); } }
      else if (id === 'sword') { const q = this.nearest(600, 'elite') || e, z = this.rng() * TAU; for (let i = 0; i < T.n; i++) { const d = i ? T.spread * Math.sqrt(i / T.n) : 0, x = q.x + Math.cos(z + i * 2.4) * d, y = q.y + Math.sin(z + i * 2.4) * d; this.bombs.push({ kind: 'drop', x0: x, y0: y - 240, x, y, t: -i * T.gap, wait: 0.25, r: T.r, dmg: T.dmg, by: 'ult' }); } }
      else if (id === 'lantern') for (const q of this.foes.slice()) { if (q.dead) continue; this.slow(q, T.slow, T.time); hit(q, T.dmg); }
      else this.wedge(p.x, p.y, a, Math.PI, T.reach, (q) => { if (!hit(q, T.dmg)) this.push(q, q.x - p.x, q.y - p.y, T.push); });
      this.spendUlt(); this.ev('ult', { x: p.x, y: p.y, r: T.reach || T.r || 200, id, a, awake: true }); return true;
    },
    /* Whatever falls from above lands here: one round place, one blow */
    land(b) { this.ev('burst', { x: b.x, y: b.y, r: b.r, small: b.kind === 'mini' || b.kind === 'drop', kind: b.kind }); for (const e of this.around(b.x, b.y, b.r).slice().sort((a, c) => a.id - c.id)) this.hurtFoe(e, b.dmg, true, b.by); }
  };
  PN.mix3(more, 'arms.js');
})();
