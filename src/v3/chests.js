/* 劈哩啪年 V3: chests. An elite with one on its back walks in twice a wave, a giant always leaves a big one, and a full ring of lamps
   brings one too. It flies to her and opens by itself: whatever is ready to evolve goes first, then things she already holds. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, T = D.CHEST;
  PN.mix3({
    dropChest(at, big) { this.chests.push({ x: PN.clamp(at.x, -D.YARD.w, D.YARD.w), y: PN.clamp(at.y, -D.YARD.h, D.YARD.h), t: 0, big: !!big }); this.ev('chestfall', { x: at.x, y: at.y, big: !!big }); },
    stepChests(dt) {
      if (!this.chests.length) return; const p = this.p;
      for (const c of this.chests) {
        c.t += dt; if (c.t < T.wait) continue; const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy), s = T.speed * dt * Math.min(2, 0.4 + (c.t - T.wait) * 2);
        if (d > s + 12) { c.x += dx / d * s; c.y += dy / d * s; continue; } c.out = true; this.openChest(c.big);
      }
      this.chests = this.chests.filter((c) => !c.out);
    },
    /* The level at which a weapon is ripe: three stars let it evolve one sooner */
    ripe(w) { return w.lv >= (w.stars >= 3 ? D.STAR.ripe : 5) && !w.fused && (this.passives[PN.recipe3(w.id)] || 0) > 0 && (w.main ? !!w.branch && !w.later : true); },
    openChest(big) {
      const B = this.mods.chest, more = Math.floor(B - 1 + this.rngDraw() + 1e-9), got = []; let n = (big ? T.big : T.small) + (D.MASKS[this.mask].chest || 0) + more; this.opened++;
      while (n-- > 0) { const g = this.chestGift(); if (!g) { this.coins += T.coins; got.push({ id: 'cash', kind: 'fill', n: T.coins }); break; } const same = got.find((q) => q.id === g.id && q.kind === g.kind); if (same) same.lv = g.lv; else got.push(g); }
      // A giant's chest also improves one of the four moves
      if (big) { const keys = Object.keys(this.active).filter((k) => this.active[k] < D.ACTIVE.max); if (keys.length) { const k = keys[this.rngDraw.int(keys.length)], share = this.energy / this.ultCost; this.active[k]++; if (k === 'ult') this.energy = share * this.ultCost; got.push({ id: k, kind: 'active', was: this.active[k] - 1, lv: this.active[k] }); } }
      this.ev('chest', { x: this.p.x, y: this.p.y, big: !!big, got });
    },
    /* One thing out of a chest, or null when all she holds is full */
    chestGift() {
      const ready = this.weapons.find((w) => this.ripe(w)); if (ready) { this.evolveNow(ready); return { id: ready.id, kind: 'evolve', was: 0, lv: 5 }; }
      const L = []; for (const w of this.weapons) if (w.lv < 5) L.push(['weapon', w.id, w.lv, Math.min(5, w.lv + D.STEP)]); for (const id in this.passives) if (this.passives[id] < D.PASSIVE_MAX) L.push(['passive', id, this.passives[id], Math.min(D.PASSIVE_MAX, this.passives[id] + D.STEP)]); if (!L.length) return null;
      const [kind, id, was, lv] = L[this.rngDraw.int(L.length)]; if (kind === 'weapon') this.has(id).lv = lv; else this.raise(id, lv); return { id, kind, was, lv };
    },
    /* A passive reaches a level. The peach fills what it adds. */
    raise(id, lv) { const was = this.passives[id] || 0; this.passives[id] = lv; if (id === 'peach') { const n = D.PASSIVES.peach.each * (lv - was); this.p.max += n; this.p.hp += n; } }
  }, 'chests.js');
})();
