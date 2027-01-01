/* A simple player for the balance report. skill 0..1 sets how fast it reacts and how well it dodges.
   lamps: whether it goes after the lamps at all, so that a run with them can be set beside one without. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, Y = D.YARD;
  const S3 = (S, h, x, y) => S.inMark(h, x, y);
  PN.Bot3 = class {
    constructor(S, skill, seed, lamps) { this.lamps = lamps !== false; this.S = S; this.k = skill; this.r = PN.makeRng(seed || 5); this.think = 0; this.dx = 0; this.dy = 0; }
    pick() {
      const S = this.S, o = S.offer.cards; if (S.phase === 'branch') { S.evolve(this.side || (this.r() < 0.5 ? 'A' : 'B'), S.offer.id); return; } if (S.phase === 'fusion') { S.fuse(true, S.offer.id); return; }
      if (S.phase === 'swap') { const keep = { pouch: 7, glass: 6.5, knot: 6, seal: 5.5, bell: 5 }, k = Object.keys(S.passives).sort((a, b) => (keep[a] || 1) - (keep[b] || 1))[0]; S.swap(k, S.offer.id); return; }
      if (this.r() > this.k) { S.choose((this.r() * o.length) | 0); return; }
      const worth = (c) => (c.kind === 'main' ? 9 : c.kind === 'swap' || !S.passives[c.id] && S.weapons.some((w) => !w.fused && PN.recipe3(w.id) === c.id) ? 8.7 : c.kind === 'sub' ? (!c.was ? 8 : 6) : c.id === 'peach' ? (S.p.hp < S.p.max * 0.5 ? 8.5 : 4) : { pouch: 7, glass: 6.5, knot: 6, seal: 5.5, bell: 5, luck: 4.5, wheel: 4 }[c.id] || 1); let b = 0; for (let i = 1; i < o.length; i++) if (worth(o[i]) > worth(o[b])) b = i; S.choose(b);
    }
    /* Two lamps burn: wait beside the third until the crowd has walked into the triangle, or the clock is nearly out */
    lure(g, q) {
      const S = this.S, want = 6 + 26 * this.k; let n = 0; for (const e of S.foes) if (!e.dead && PN.within3(g.pts, e.x, e.y)) n++; const need = Math.hypot(q.x - S.p.x, q.y - S.p.y) / S.speed + 1.2, left = S.lampLeft < 0 ? 25 - (S.tick - g.born) / 60 : S.lampLeft; if (n >= want || left < need) return q;
      const dx = S.p.x - q.x, dy = S.p.y - q.y, d = Math.hypot(dx, dy) || 1; return { x: q.x + dx / d * 58, y: q.y + dy / d * 58 };
    }
    /* Where the most experience lies for the walk there, outside the magnet and not in the thick of them: the middle of the richest square of 96. Nothing when there are no slips. */
    food() {
      const S = this.S, p = S.p; if (!S.gems || !S.gems.length) return null; const R = S.magnet, m = new Map(); for (const g of S.gems) { if (g.fly) continue; const k = Math.round(g.x / 96) * 64 + Math.round(g.y / 96); let c = m.get(k); if (!c) m.set(k, c = { v: 0, n: 0, x: 0, y: 0 }); c.v += g.v; c.n++; c.x += g.x; c.y += g.y; }
      let best = null, top = 0; for (const c of m.values()) { c.x /= c.n; c.y /= c.n; const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < R * 0.8) continue; let n = 0; for (const e of S.around(c.x, c.y, 60)) n += S.strong(e) ? 8 : 1; const w = c.v / (d + 90) / (1 + n / 6); if (w > top) { top = w; best = c; } } return best;
    }
    marked(h, x, y) { const m = 8; if (h.kind === 'ring') return S3(this.S, h, x, y); const dx = x - h.x, dy = y - h.y; if (h.kind === 'circle') return Math.hypot(dx, dy) < h.r + m; const c = Math.cos(h.a), s = Math.sin(h.a), u = dx * c + dy * s; return u > -m && u < h.len + m && Math.abs(dy * c - dx * s) < h.w / 2 + m; }
    step() {
      const S = this.S, p = S.p; if (S.phase !== 'play') { if (S.offer) this.pick(); return; }
      if ((this.think -= PN.STEP3) <= 0) {
        this.think = 0.12 + (1 - this.k) * 0.5; const range = { fire: 80, sword: 66, fan: 80, lantern: 60, hammer: 58 }[S.main.id] || 95; let lamp = this.lamps && S.p.hp > S.p.max * (0.45 - this.k * 0.25) ? S.nextLamp : null; const g = S.lampSet; if (lamp && g.visited.length === 2) lamp = this.lure(g, lamp); const way = lamp ? S.street.toward2(p, lamp) : null, meal = lamp ? null : this.food(), road = meal ? S.street.toward2(p, meal) : null, food = road ? { x: road[0], y: road[1] } : null;   // round the stalls and the water, as to a lamp
        let best = -1e9, near = S.nearest(700), bx = 0, by = 0;
        for (let i = -1; i < 16; i++) {
          const a = i / 16 * PN.TAU, x = i < 0 ? 0 : Math.cos(a), y = i < 0 ? 0 : Math.sin(a); let s = (x * this.dx + y * this.dy) * 0.6 + this.r() * (1 - this.k) * 6;
          for (const d of [25, 60, 105]) { const qx = p.x + x * d, qy = p.y + y * d; if (Math.abs(qx) > Y.w - 20 || Math.abs(qy) > Y.h - 20) s -= 6; if (!S.street.free(qx, qy, 10)) s -= 5; const n = S.around(qx, qy, 24).length; s -= n * (3.2 - d * 0.024); }
          if (way) s -= Math.hypot(way[0] - p.x - x * 40, way[1] - p.y - y * 40) * (0.05 + 0.05 * this.k); if (food) s -= Math.hypot(food.x - p.x - x * 40, food.y - p.y - y * 40) * (0.03 + 0.04 * this.k) * (p.hp < p.max * 0.5 ? 0.3 : 1); s -= Math.hypot(p.x + x * 60, p.y + y * 60) * 0.004; if (near) { const nx = near.x - p.x - x * 40, ny = near.y - p.y - y * 40, d = Math.hypot(nx, ny), far = S.strong(near) ? range + S.half(near, nx / (d || 1), ny / (d || 1)) : range; s -= Math.abs(d - far) * (way ? 0.01 : 0.03); }
          for (const h of S.hazards) if (this.marked(h, p.x + x * 45, p.y + y * 45)) s -= 16 * this.k; if (S.king && S.inKing(p.x + x * 30, p.y + y * 30, 18)) s -= 12;
          if (s > best) { best = s; bx = x; by = y; }
        }
        this.dx = bx; this.dy = by;
      }
      S.input.x = this.dx; S.input.y = this.dy; const close = S.around(p.x, p.y, 34).length;
      if (S.can('dash') && (close > 2 && this.r() < this.k * 0.12 || S.hazards.some((h) => h.wait - h.t < 0.25 && this.marked(h, p.x, p.y)) && this.r() < this.k * 0.2)) S.dash(); if (S.can('ult') && (S.king || S.around(p.x, p.y, 120).length > 8) && this.r() < 0.02 + this.k * 0.1) S.ult();
    }
  };
})();
