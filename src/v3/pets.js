/* 劈哩啪年 V3: the four beasts that walk with her. One at a time, five levels each. They fight by themselves, never take a blow,
   and have a stream of chance of their own, so a night with one differs from a night without only by what it does.
     lion      jumps into the thickest crowd       phoenix   throws burning feathers through a line
     tortoise  a wave that throws all back, and a shell that takes one bite       qilin   lightning from beast to beast */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { TAU } = PN;
  /* need: 'night' opens with the nightly list (D.OPENS), a number with that many levels cleared. cost: one price a level. */
  D.PETS = {
    lion: { need: 'pet', every: [3, 2.8, 2.5, 2.3, 2], dmg: [30, 48, 72, 104, 150], r: [46, 50, 56, 62, 70], range: 190, leap: 0.36, push: 26 },
    phoenix: { need: 6, every: [2, 1.9, 1.7, 1.55, 1.4], dmg: [14, 21, 30, 42, 58], n: [2, 3, 3, 4, 5], range: 260, speed: 330, life: 0.9, pierce: 4, fan: 0.2, burn: 6, burnT: 2 },
    tortoise: { need: 9, every: [5, 4.7, 4.4, 4.1, 3.6], dmg: [18, 28, 40, 58, 82], r: [88, 94, 102, 110, 120], push: 46, slow: 0.6, slowT: 1.4, shell: [26, 22, 18, 15, 12] },
    qilin: { need: 12, every: [1.9, 1.8, 1.65, 1.5, 1.35], dmg: [26, 38, 54, 76, 106], n: [4, 5, 6, 7, 9], range: 230, near: 80 }
  };
  D.PET = { cost: [500, 900, 1400, 2000, 2700], back: 30, pace: 7 };

  PN.mix3({
    initPet(o) { this.pet = o && D.PETS[o.id] && o.lv > 0 ? { id: o.id, lv: Math.min(5, o.lv), x: this.p.x - D.PET.back, y: this.p.y + 8, cd: 1.5, leap: 0, face: 1, moving: false } : null; this.rngPet = PN.makeRng(this.seed * 97 + 41); this.shell = 0; this.shellT = 0; },
    stepPet(dt) {
      const q = this.pet; if (!q) return; const T = D.PETS[q.id], k = q.lv - 1, p = this.p;
      if (q.id === 'tortoise' && !this.shell && (this.shellT -= dt) <= 0) { this.shell = 1; this.ev('petshell', { on: true }); }
      if (q.leap > 0) { q.leap = Math.max(0, q.leap - dt); const u = 1 - q.leap / T.leap; q.x = PN.lerp(q.x0, q.tx, u); q.y = PN.lerp(q.y0, q.ty, u); if (!q.leap) this.petLand(q, T, k); return; }
      const tx = p.x - p.face * D.PET.back, ty = p.y + 8, dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy), u = d > 420 ? 1 : 1 - Math.exp(-dt * D.PET.pace); q.x += dx * u; q.y += dy * u; q.moving = d > 5; if (Math.abs(dx) > 4) q.face = dx < 0 ? -1 : 1;
      if ((q.cd -= dt) > 0) return; q.cd = this[q.id + 'Acts'](q, T, k) ? T.every[k] : 0.2;
    },
    lionActs(q, T) { const c = this.packed(T.range)[0]; if (!c) return false; Object.assign(q, { x0: q.x, y0: q.y, tx: c.x, ty: c.y, leap: T.leap }); q.face = c.x < q.x ? -1 : 1; this.ev('petleap', { x: q.x, y: q.y }); return true; },
    petLand(q, T, k) { const r = T.r[k]; for (const e of this.around(q.x, q.y, r).slice()) if (!this.hurtFoe(e, T.dmg[k], true, 'pet')) this.push(e, e.x - q.x, e.y - q.y, T.push); this.ev('petland', { x: q.x, y: q.y, r, id: q.id }); },
    phoenixActs(q, T, k) {
      const c = this.packed(T.range)[0]; if (!c) return false; const a = Math.atan2(c.y - q.y, c.x - q.x), n = T.n[k], seen = []; q.face = Math.cos(a) < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) this.shoot('feather', q.x, q.y, a + (i - (n - 1) / 2) * T.fan, T.speed, T.life, T.dmg[k], T.pierce, 9, 'pet', seen); this.ev('petcast', { x: q.x, y: q.y, a, id: q.id }); return true;
    },
    tortoiseActs(q, T, k) {
      const r = T.r[k], L = this.around(this.p.x, this.p.y, r).slice(); if (L.length < 4) return false;
      for (const e of L) if (!this.hurtFoe(e, T.dmg[k], true, 'pet')) { this.slow(e, T.slow, T.slowT); this.push(e, e.x - this.p.x, e.y - this.p.y, T.push); } this.ev('petwave', { x: this.p.x, y: this.p.y, r }); return true;
    },
    qilinActs(q, T, k) {
      const L = this.foes.filter((e) => !e.dead && this.seen(e) && this.gap(e) < T.range); if (!L.length) return false; const strong = L.filter((e) => this.strong(e)), took = []; let e = strong.length ? strong[0] : L[this.rngPet.int(L.length)], from = q;
      for (let i = 0; i < T.n[k] && e; i++) { took.push(e.id); this.linkRays.push({ x: from.x, y: from.y - (from === q ? 14 : 0), tx: e.x, ty: e.y, end: this.tick + D.LINK.flashTicks, cold: true }); this.hurtFoe(e, T.dmg[k], true, 'pet'); from = { x: e.x, y: e.y }; let best = null, bd = T.near * T.near; for (const o of L) { if (o.dead || took.includes(o.id)) continue; const d = (o.x - from.x) ** 2 + (o.y - from.y) ** 2; if (d < bd) { bd = d; best = o; } } e = best; }
      this.ev('petbolt', { x: q.x, y: q.y }); return true;
    },
    /* The shell takes one bite or blow whole, then grows back */
    shelled() { if (!this.shell || !this.pet) return false; this.shell = 0; this.shellT = D.PETS.tortoise.shell[this.pet.lv - 1]; this.p.inv = D.PLAYER.inv; this.ev('petshell', { on: false, x: this.p.x, y: this.p.y }); return true; }
  }, 'pets.js');
})();
