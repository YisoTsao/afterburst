/* 劈哩啪年 V3: the four beasts that walk with her. One at a time, five levels each. They fight by themselves, never take a blow,
   and have a stream of chance of their own, so a night with one differs from a night without only by what it does.
   Each has a job nobody else does, one more thing at level 3, another at level 5, and a part of its own when she sets off her ultimate:
     lion      eats the coins, brings up a chest when full, stamps on whoever carries one      3: twice running   5: three times, and the chest is a big one
     phoenix   leaves burning ground, and lifts her up again when she falls                    3: dives through    5: lifts her twice
     tortoise  shells round her that each take one blow, and push and stun as they break       3: two shells      5: three, and each that breaks mends her
     qilin     hunts the strong: lightning, and a mark under which everything hurts more      3: from the sky    5: three of them at once
   What it looks like is in petfx.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { TAU, clamp } = PN;
  /* need: 'night' opens with the nightly list (D.OPENS), a number with that many levels cleared. A list has one value a level. join: the part it takes in her ultimate. */
  D.PETS = {
    /* full: how many bags of coins make a chest, magnet: from how far it takes them, gold: what it adds to each, seek: how far it sees a beast with a chest */
    lion: { need: 'pet', every: [3, 2.8, 2.5, 2.3, 2], dmg: [34, 50, 72, 98, 128], r: [48, 52, 58, 64, 72], range: 190, leap: 0.36, push: 26, hops: [1, 1, 2, 2, 3],
      full: [15, 14, 13, 12, 11], magnet: [85, 92, 100, 110, 120], gold: [0.02, 0.03, 0.04, 0.05, 0.06], seek: 300, join: { n: [2, 2, 3, 3, 4], bags: [1, 1, 1, 2, 2], r: 84, dmg: [70, 100, 140, 185, 240], gap: 0.22, far: 330 } },
    /* ash: the ground it leaves burning. rise: how much health she stands up with, lives: how often. dive: every so many attacks it flies through them itself */
    phoenix: { need: 6, every: [2, 1.9, 1.7, 1.55, 1.4], dmg: [14, 21, 30, 42, 58], n: [2, 3, 3, 4, 5], range: 260, speed: 330, life: 0.9, pierce: 4, fan: 0.2,
      ash: { r: [34, 36, 38, 41, 45], dps: [16, 22, 29, 37, 46], life: [2.5, 2.5, 3, 3, 3.5], most: 40 }, rise: [0.3, 0.35, 0.4, 0.45, 0.5], lives: [1, 1, 1, 1, 2], blaze: { r: 170, dmg: [60, 85, 115, 150, 190], inv: 2.5, push: 60 },
      dive: { from: 3, every: 3, len: 380, w: 62, dmg: [0, 0, 70, 98, 135], time: 0.75, gap: 52 }, join: { n: 10, r: 118, life: 4 } },
    /* shells: how many stand round her, grow: how long one takes to come back. crack: what a breaking one does to those around. dome: how long nothing touches her after an ultimate */
    tortoise: { need: 9, every: [5, 4.7, 4.4, 4.1, 3.6], dmg: [18, 28, 40, 58, 82], r: [88, 94, 102, 110, 120], push: 46, slow: 0.6, slowT: 1.4,
      shells: [1, 1, 2, 2, 3], grow: [30, 28, 26, 24, 22], crack: { r: 105, push: 60, dmg: [20, 30, 44, 62, 88], stun: [0.7, 0.8, 1, 1.1, 1.3] }, mend: [0, 0, 0, 0, 2], join: { dome: [1.4, 1.6, 1.8, 2, 2.3], r: 170 } },
    /* bane: how many times harder it hits an elite, a giant or the king. omen: how much more everything hurts one it has marked, and for how long */
    qilin: { need: 12, every: [1.9, 1.8, 1.65, 1.5, 1.35], dmg: [26, 38, 54, 76, 106], n: [4, 5, 6, 7, 9], range: 260, near: 80, bane: [1.8, 1.9, 2, 2.1, 2.2], omen: [0.15, 0.18, 0.21, 0.25, 0.3], omenT: 6,
      sky: { from: 3, r: 46 }, heads: [1, 1, 1, 1, 3], join: { n: [4, 5, 7, 9, 12], r: 52, k: 1.4, gap: 0.09, far: 420 } }
  };
  D.PET = { cost: [500, 900, 1400, 2000, 2700], back: 30, pace: 7 };

  PN.mix3({
    initPet(o) {
      const T = o && D.PETS[o.id], lv = T && o.lv > 0 ? Math.min(5, o.lv) : 0; this.pet = lv ? { id: o.id, lv, x: this.p.x - D.PET.back, y: this.p.y + 8, cd: 1.5, leap: 0, face: 1, moving: false, left: 0, belly: 0, turns: 0, dive: null } : null; this.rngPet = PN.makeRng(this.seed * 97 + 41);
      this.shell = 0; this.shellT = 0; this.domeUntil = 0; this.ash = []; this.omens = new Map(); this.lives = lv && o.id === 'phoenix' ? T.lives[lv - 1] : 0; this.petDid = { chest: 0, rise: 0, block: 0, mark: 0 };
    },
    stepPet(dt) {
      const q = this.pet; if (!q) return; const T = D.PETS[q.id], k = q.lv - 1, p = this.p; if (this[q.id + 'Keeps']) this[q.id + 'Keeps'](q, T, k, dt);
      if (q.leap > 0) { q.leap = Math.max(0, q.leap - dt); const u = 1 - q.leap / T.leap; q.x = PN.lerp(q.x0, q.tx, u); q.y = PN.lerp(q.y0, q.ty, u); if (!q.leap) this.petLand(q, T, k); return; } if (q.dive) return;
      const tx = p.x - p.face * D.PET.back, ty = p.y + 8, dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy), u = d > 420 ? 1 : 1 - Math.exp(-dt * D.PET.pace); q.x += dx * u; q.y += dy * u; q.moving = d > 5; if (Math.abs(dx) > 4) q.face = dx < 0 ? -1 : 1;
      if ((q.cd -= dt) > 0) return; q.cd = this[q.id + 'Acts'](q, T, k) ? T.every[k] : 0.2;
    },
    /* One place hit all round: what the lion's feet, a broken shell and the sky do */
    petHit(x, y, r, dmg, push, each) { for (const e of this.around(x, y, r).slice()) if (!this.hurtFoe(e, dmg, true, 'pet')) { if (push) this.push(e, e.x - x, e.y - y, push); if (each) each(e); } },

    /* ---- lion ---- */
    lionActs(q, T, k) { q.left = T.hops[k]; return this.lionLeap(q, T, null); },
    lionLeap(q, T, was) {
      let c = null; if (!was) for (const e of this.foes) if (e.chest && !e.dead && this.seen(e) && this.gap(e) < T.seek && (!c || this.gap(e) < this.gap(c))) c = e;
      if (!c) c = this.packed(T.range).find((o) => !was || Math.hypot(o.x - was.x, o.y - was.y) > 50); if (!c) return false;
      q.left--; Object.assign(q, { x0: q.x, y0: q.y, tx: c.x, ty: c.y, leap: T.leap }); q.face = c.x < q.x ? -1 : 1; this.ev('petleap', { x: q.x, y: q.y }); return true;
    },
    petLand(q, T, k) { const r = T.r[k]; this.petHit(q.x, q.y, r, T.dmg[k], T.push); this.ev('petland', { x: q.x, y: q.y, r, id: q.id }); if (q.left > 0) this.lionLeap(q, T, { x: q.x, y: q.y }); },
    /* It takes the bags that lie near it, and hers count too: when it is full it brings up a chest */
    lionKeeps(q, T, k, dt) {
      const p = this.p, m = T.magnet[k], far = m * m; let n = 0;
      for (const b of this.bags) {
        if (b.t < 0.35 || b.out) continue; if (Math.hypot(b.x - p.x, b.y - p.y) < this.reach) { q.belly++; continue; } const dx = q.x - b.x, dy = q.y - b.y, d = dx * dx + dy * dy; if (d > far) continue; const l = Math.sqrt(d) || 1, s = 420 * dt;
        if (l > s + 10) { b.x += dx / l * s; b.y += dy / l * s; continue; } b.eaten = true; n++; q.belly++; const v = b.n * (1 + T.gold[k]); this.coins += v; this.ev('coin', { x: b.x, y: b.y, n: Math.round(v) });
      }
      if (n) this.bags = this.bags.filter((b) => !b.eaten);
      if (q.belly >= T.full[k] && !q.leap) { q.belly -= T.full[k]; this.petDid.chest++; this.ev('petchest', { x: q.x, y: q.y }); this.dropChest({ x: q.x, y: q.y }, q.lv >= 5); }
    },
    lionJoins(q, T, k) {
      const J = T.join, L = this.packed(J.far), took = []; for (let i = 0; i < J.n[k]; i++) { const c = L.find((o) => took.every((w) => Math.hypot(w.x - o.x, w.y - o.y) > J.r)) || L[i % (L.length || 1)] || this.p; took.push(c); }
      this.ev('petstomps', { at: took.map((c, i) => ({ x: c.x, y: c.y, t: 0.3 + i * J.gap })), r: J.r }); took.forEach((c, i) => this.after(0.3 + i * J.gap, () => { this.petHit(c.x, c.y, J.r, J.dmg[k], T.push); if (i < J.bags[k]) this.bags.push({ x: clamp(c.x, -D.YARD.w, D.YARD.w), y: clamp(c.y, -D.YARD.h, D.YARD.h), t: 0, n: D.BAG.coins * (1 + this.pass('wealth')) * this.mods.coin }); this.ev('petland', { x: c.x, y: c.y, r: J.r, id: 'lion', join: true }); }));
    },

    /* ---- phoenix ---- */
    phoenixActs(q, T, k) {
      const c = this.packed(T.range)[0], V = T.dive; if (!c) return false; const a = Math.atan2(c.y - q.y, c.x - q.x), n = T.n[k], seen = []; q.face = Math.cos(a) < 0 ? -1 : 1;
      if (q.lv >= V.from && ++q.turns % V.every === 0) { this.travel({ kind: 'bird', x: q.x, y: q.y, a, len: V.len, w: V.w, dmg: V.dmg[k], time: V.time, by: 'pet' }); q.dive = this.sweeps[this.sweeps.length - 1]; q.laid = 0; this.ev('petdive', { x: q.x, y: q.y, a }); return true; }
      for (let i = 0; i < n; i++) this.shoot('feather', q.x, q.y, a + (i - (n - 1) / 2) * T.fan, T.speed, T.life, T.dmg[k], T.pierce, 9, 'pet', seen); this.after(Math.hypot(c.x - q.x, c.y - q.y) / T.speed, () => this.burnGround(c.x, c.y, T, k)); this.ev('petcast', { x: q.x, y: q.y, a, id: q.id }); return true;
    },
    burnGround(x, y, T, k, life) { const A = T.ash; if (this.ash.length >= A.most) this.ash.shift(); this.ash.push({ x, y, r: A.r[k], t: 0, tk: 0, life: life || A.life[k], dps: A.dps[k] }); this.ev('petash', { x, y, r: A.r[k] }); },
    phoenixKeeps(q, T, k, dt) {
      const v = q.dive; if (v) { q.x = clamp(v.hx, -D.YARD.w, D.YARD.w); q.y = clamp(v.hy, -D.YARD.h, D.YARD.h); while (v.u >= q.laid) { this.burnGround(v.x + Math.cos(v.a) * q.laid, v.y + Math.sin(v.a) * q.laid, T, k); q.laid += T.dive.gap; } if (v.out) q.dive = null; }
      if (!this.ash.length) return; for (const g of this.ash) { g.t += dt; if ((g.tk -= dt) > 0) continue; g.tk += 0.15; for (const e of this.around(g.x, g.y, g.r).slice()) if (!(this.t - e.charred < 0.5 && e.charredId === e.id)) { e.charred = this.t; e.charredId = e.id; this.hurtFoe(e, g.dps * 0.5, false, 'pet'); } } this.ash = this.ash.filter((g) => g.t < g.life);
    },
    /* She has just fallen: the phoenix burns in her place */
    reborn() {
      if (!(this.lives > 0)) return false; const p = this.p, q = this.pet, T = D.PETS.phoenix, k = q.lv - 1, B = T.blaze; this.lives--; this.petDid.rise++; p.hp = Math.round(p.max * T.rise[k]); p.inv = B.inv; this.ev('petrise', { x: p.x, y: p.y, r: B.r, left: this.lives });
      this.after(0, () => { this.petHit(p.x, p.y, B.r, B.dmg[k], B.push); this.phoenixJoins(q, T, k); }); return true;
    },
    phoenixJoins(q, T, k) { const J = T.join, { x, y } = this.p, n = J.n; for (let i = 0; i < n; i++) this.after(0.12 + i * 0.05, () => { const a = i / n * TAU - Math.PI / 2; this.burnGround(x + Math.cos(a) * J.r, y + Math.sin(a) * J.r, T, k, J.life); }); },

    /* ---- tortoise ---- */
    tortoiseActs(q, T, k) { const r = T.r[k]; if (this.around(this.p.x, this.p.y, r).length < 4) return false; this.tortoiseWave(r, T, k); return true; },
    tortoiseWave(r, T, k) { const { x, y } = this.p; this.petHit(x, y, r, T.dmg[k], T.push, (e) => this.slow(e, T.slow, T.slowT)); this.ev('petwave', { x, y, r }); },
    tortoiseKeeps(q, T, k, dt) { if (this.shell < T.shells[k] && (this.shellT -= dt) <= 0) { this.shell++; this.shellT = T.grow[k]; this.ev('petshell', { on: true, n: this.shell }); } },
    /* A shell takes one bite or blow whole, and goes off as it breaks */
    shelled() {
      if (!this.pet || this.pet.id !== 'tortoise') return false; if (this.t < this.domeUntil) return true; if (!this.shell) return false; const T = D.PETS.tortoise, k = this.pet.lv - 1, C = T.crack, p = this.p; if (this.shell === T.shells[k]) this.shellT = T.grow[k]; this.shell--; this.petDid.block++; p.inv = D.PLAYER.inv;
      this.after(0, () => this.petHit(p.x, p.y, C.r, C.dmg[k], C.push, (e) => { if (!this.strong(e)) this.slow(e, 0, C.stun[k]); })); if (T.mend[k]) this.heal(T.mend[k]); this.ev('petshell', { on: false, n: this.shell, x: p.x, y: p.y, r: C.r }); return true;
    },
    tortoiseJoins(q, T, k) { this.shell = T.shells[k]; this.shellT = T.grow[k]; this.domeUntil = this.t + T.join.dome[k]; this.tortoiseWave(T.join.r, T, k); this.ev('petdome', { x: this.p.x, y: this.p.y, time: T.join.dome[k] }); },

    /* ---- qilin ---- */
    /* The king first, then a giant, then elites; the near ones first */
    prey(range) { const w = (e) => (e.type === 'king' ? 0 : e.type === 'giant' ? 1 : 2); return this.foes.filter((e) => !e.dead && this.strong(e) && this.seen(e) && this.gap(e) < range).sort((a, b) => w(a) - w(b) || this.gap(a) - this.gap(b) || a.id - b.id); },
    omened(e) { return this.omens.size && this.omens.get(e.id) > this.t ? 1 + D.PETS.qilin.omen[this.pet.lv - 1] : 1; },
    mark(e, T) { if (!this.strong(e)) return 1; if (!(this.omens.get(e.id) > this.t)) this.petDid.mark++; this.omens.set(e.id, this.t + T.omenT); return T.bane[this.pet.lv - 1]; },
    bolt(e, from, dmg, T) { dmg *= this.mark(e, T); this.linkRays.push({ x: from.x, y: from.y, tx: e.x, ty: e.y, end: this.tick + D.LINK.flashTicks, cold: true }); this.hurtFoe(e, dmg, true, 'pet'); },
    skyfall(x, y, r, dmg, T) { for (const e of this.around(x, y, r).slice()) this.hurtFoe(e, dmg * this.mark(e, T), true, 'pet'); this.ev('petsky', { x, y, r }); },
    qilinActs(q, T, k) {
      const L = this.foes.filter((e) => !e.dead && this.seen(e) && this.gap(e) < T.range); if (!L.length) return false; const strong = this.prey(T.range), heads = strong.slice(0, T.heads[k]); if (!heads.length) heads.push(L[this.rngPet.int(L.length)]); const took = [], each = Math.ceil(T.n[k] / heads.length);
      for (const head of heads) {
        let e = head, from = { x: q.x, y: q.y - 14 }; if (e.dead) continue; if (q.lv >= T.sky.from) this.skyfall(e.x, e.y, T.sky.r, T.dmg[k] * 0.5, T);
        for (let i = 0; i < each && e; i++) { took.push(e.id); if (!e.dead) this.bolt(e, from, T.dmg[k], T); from = { x: e.x, y: e.y }; let best = null, bd = T.near * T.near; for (const o of L) { if (o.dead || took.includes(o.id)) continue; const d = (o.x - from.x) ** 2 + (o.y - from.y) ** 2; if (d < bd) { bd = d; best = o; } } e = best; }
      }
      this.ev('petbolt', { x: q.x, y: q.y }); return true;
    },
    qilinKeeps() { if (this.tick % 60 === 0) for (const [id, until] of this.omens) if (until <= this.t) this.omens.delete(id); },
    qilinJoins(q, T, k) {
      const J = T.join, n = J.n[k], S = this.prey(J.far), P = this.packed(J.far); for (let i = 0; i < n; i++) { const e = i % 2 === 0 && S.length ? S[(i / 2) % S.length] : null, c = P[i % (P.length || 1)]; this.after(0.25 + i * J.gap, () => { const o = e && !e.dead ? e : c; if (o) this.skyfall(o.x, o.y, J.r, T.dmg[k] * J.k, T); }); }
    },

    /* Her ultimate has just gone off, and the beast does its part */
    petJoin() { const q = this.pet; if (!q) return; this[q.id + 'Joins'](q, D.PETS[q.id], q.lv - 1); this.ev('petjoin', { x: q.x, y: q.y, id: q.id, lv: q.lv }); }
  }, 'pets.js');
})();
