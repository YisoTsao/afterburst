/* 劈哩啪年 V3: what makes her grow lies on the street. Every beast that falls leaves a slip of paper with its experience; the strong ones
   leave a large one. Slips never go away. Whatever comes within the magnet flies to her and counts when it arrives, and the moment she
   reaches a level everything on the screen comes along. What a beast is worth is the same as before there were slips (D.FOES, D.CROWD). */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, T = D.GEM, { clamp, TAU } = PN;
  PN.mix3({
    /* fell, got: all the experience that has dropped, and all that has reached her. ate, run: slips in all, and how many in this unbroken run. */
    initGems() { this.gems = []; this.spare.gems = []; this.rngGem = PN.makeRng(this.seed * 41 + 23); this.fellXp = 0; this.gotXp = 0; this.ate = 0; this.eating = 0; this.ateAt = -9; },
    /* How near a slip or a bag has to be to come to her */
    get magnet() { return T.r + this.pass('cat'); },
    /* least: the size it has at the very least, so that an elite's is large whatever it is worth. fly: it comes to her at once. */
    dropGem(x, y, v, least, fly) {
      if (!(v > 0)) return null; this.fellXp += v;
      if (!fly && this.gems.length >= T.most && this.foldGem(x, y, v, least | 0)) return null;
      const g = this.spare.gems.pop() || {}, a = this.rngGem() * TAU, d = fly ? 0 : T.hop * this.rngGem(); let X = clamp(x + Math.cos(a) * d, -D.YARD.w, D.YARD.w), Y = clamp(y + Math.sin(a) * d, -D.YARD.h, D.YARD.h); if (!this.street.open) [X, Y] = this.street.nearby(X, Y, 8);
      g.x = X; g.y = Y; g.v = v; g.size = 0; g.least = least | 0; g.t = 0; g.fly = !!fly; g.speed = fly ? 0 : T.back; g.out = false; this.sizeGem(g); this.gems.push(g); return g;
    },
    sizeGem(g) { g.size = Math.max(g.least, g.v >= T.sizes[1] ? 2 : g.v >= T.sizes[0] ? 1 : 0); },
    /* The street holds so many slips. Past that a new one is added to one lying close by; with none close by, the slip farthest from her
       is laid on its neighbour and the new one takes its place. Nothing is ever lost. */
    foldGem(x, y, v, least) {
      const p = this.p; let near = null, nd = T.fold * T.fold, far = null, fd = -1;
      for (const g of this.gems) { if (g.fly || g.out) continue; const a = (g.x - x) ** 2 + (g.y - y) ** 2, b = (g.x - p.x) ** 2 + (g.y - p.y) ** 2; if (a < nd) { nd = a; near = g; } if (b > fd) { fd = b; far = g; } }
      if (near) { near.v += v; near.least = Math.max(near.least, least); this.sizeGem(near); return true; } if (!far) return false;
      let next = null, d = 1e12; for (const g of this.gems) { if (g === far || g.fly || g.out) continue; const a = (g.x - far.x) ** 2 + (g.y - far.y) ** 2; if (a < d) { d = a; next = g; } }
      if (!next) return false; next.v += far.v; next.least = Math.max(next.least, far.least); this.sizeGem(next); this.gems.splice(this.gems.indexOf(far), 1); this.spare.gems.push(far); return false;
    },
    /* Everything on the screen comes to her */
    pullGems() { let n = 0; for (const g of this.gems) if (!g.fly && Math.abs(g.x - this.cx) < this.view.w + 10 && Math.abs(g.y - this.cy) < this.view.h + 10) { g.fly = true; n++; } if (n) this.ev('gempull', { n }); return n; },
    stepGems(dt) {
      const G = this.gems, p = this.p, R = this.magnet, r2 = R * R; let n = 0; if (this.t - this.ateAt > T.run) this.eating = 0;
      for (let i = 0; i < G.length; i++) {
        const g = G[i]; g.t += dt; const dx = p.x - g.x, dy = p.y - g.y, q = dx * dx + dy * dy; if (!g.fly && g.t > T.wait && q < r2) g.fly = true;
        if (g.fly) {
          g.speed = Math.min(T.top, g.speed + T.pull * dt); const d = Math.sqrt(q) || 1, s = g.speed * dt;
          if (g.speed > 0 && d <= s + T.eat) { this.xp += g.v; this.gotXp += g.v; this.ate++; this.eating++; this.ateAt = this.t; this.ev('gem', { x: g.x, y: g.y, size: g.size, n: this.eating }); this.spare.gems.push(g); continue; }
          g.x += dx / d * s; g.y += dy / d * s;
        }
        G[n++] = g;
      }
      G.length = n;
    }
  }, 'gems.js');
})();
