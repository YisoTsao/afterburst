/* 劈哩啪年 V3: the ground she runs on. Solid boxes (stalls, water), a walking grid of 20 units, the shortest way
   round, and the straight-line tests that the lamps and the beasts both use. No page and no pictures. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { clamp } = PN;
  const C = 20, NX = 98, NY = 68, OX = -C * NX / 2, OY = -C * NY / 2, FAR = 1e9, DIAG = C * Math.SQRT2;
  const NEAR = [[1, 0, C], [-1, 0, C], [0, 1, C], [0, -1, C], [1, 1, DIAG], [1, -1, DIAG], [-1, 1, DIAG], [-1, -1, DIAG]];

  PN.Street3 = class {
    constructor(id) {
      this.id = D.MAPS[id] ? id : 'temple'; this.map = D.MAPS[this.id]; this.solids = this.map.solids; this.open = !this.solids.length;
      this.shut = new Uint8Array(NX * NY); this.flow = null; this.flowAt = -1;
      if (!this.open) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (!this.free(OX + (i + 0.5) * C, OY + (j + 0.5) * C, D.PLAYER.r)) this.shut[j * NX + i] = 1;
    }
    cell(x, y) { return clamp(((y - OY) / C) | 0, 0, NY - 1) * NX + clamp(((x - OX) / C) | 0, 0, NX - 1); }
    middle(k) { return [OX + (k % NX + 0.5) * C, OY + (((k / NX) | 0) + 0.5) * C]; }
    free(x, y, r) { for (const s of this.solids) if (Math.abs(x - s.x) < s.w / 2 + r && Math.abs(y - s.y) < s.h / 2 + r) return false; return true; }
    /* Does a straight line stay out of every box grown by r */
    clear(x0, y0, x1, y1, r) {
      for (const s of this.solids) {
        const hx = s.w / 2 + r, hy = s.h / 2 + r, dx = x1 - x0, dy = y1 - y0; let a = 0, b = 1, hit = true;
        for (const [o, d, c, h] of [[x0, dx, s.x, hx], [y0, dy, s.y, hy]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(o - c) >= h) { hit = false; break; } continue; } let p = (c - h - o) / d, q = (c + h - o) / d; if (p > q) { const t = p; p = q; q = t; } a = Math.max(a, p); b = Math.min(b, q); }
        if (hit && a < b) return false;
      }
      return true;
    }
    /* Pushes a round body out of the boxes along the shorter way, and keeps it where it was asked to stay */
    keep(o, r) { for (const s of this.solids) { const dx = o.x - s.x, dy = o.y - s.y, hx = s.w / 2 + r, hy = s.h / 2 + r; if (Math.abs(dx) >= hx || Math.abs(dy) >= hy) continue; const px = hx - Math.abs(dx), py = hy - Math.abs(dy); if (px < py) o.x = s.x + (dx < 0 ? -hx : hx); else o.y = s.y + (dy < 0 ? -hy : hy); } }
    /* How far every square is from a point, walking */
    spread(x, y) {
      const out = new Float64Array(NX * NY).fill(FAR), heap = [], push = (d, k) => { let i = heap.length; heap.push([d, k]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= d) break; heap[i] = heap[p]; i = p; } heap[i] = [d, k]; };
      const pop = () => { const top = heap[0], v = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= v[0]) break; heap[i] = heap[c]; i = c; } heap[i] = v; } return top; };
      const k0 = this.cell(x, y); out[k0] = 0; push(0, k0);
      while (heap.length) { const [d, k] = pop(); if (d > out[k]) continue; const i = k % NX, j = (k / NX) | 0; for (const [a, b, w] of NEAR) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NY) continue; const q = v * NX + u; if (this.shut[q] || (a && b && (this.shut[j * NX + u] || this.shut[v * NX + i]))) continue; if (d + w < out[q]) { out[q] = d + w; push(d + w, q); } } }
      return out;
    }
    /* Walking length between two points: the straight line when nothing is in the way */
    walk(x0, y0, x1, y1, from) { if (this.open || this.clear(x0, y0, x1, y1, D.PLAYER.r)) return Math.hypot(x1 - x0, y1 - y0); return (from || this.spread(x0, y0))[this.cell(x1, y1)]; }
    /* Which way a beast should head to reach her. The whole field is only worked out when she enters another square. */
    toward(e, p) {
      if (this.open || this.clear(e.x, e.y, p.x, p.y, 9)) return null; const at = this.cell(p.x, p.y); if (at !== this.flowAt || !this.flow) { this.flow = this.spread(p.x, p.y); this.flowAt = at; }
      const k = this.cell(e.x, e.y), i = k % NX, j = (k / NX) | 0; let best = this.shut[k] ? FAR : this.flow[k], to = -1; for (const [a, b] of NEAR) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NY) continue; const q = v * NX + u; if (!this.shut[k] && a && b && (this.shut[j * NX + u] || this.shut[v * NX + i])) continue; if (this.flow[q] < best) { best = this.flow[q]; to = q; } }
      return to < 0 ? null : this.middle(to);
    }
    /* Which way someone should walk to reach a fixed place: the place itself, or the next bend on the way there */
    toward2(o, to) { if (this.open || this.clear(o.x, o.y, to.x, to.y, 10)) return [to.x, to.y]; const key = to.x + ',' + to.y; if (this.goalKey !== key) { this.goalKey = key; this.goalMap = this.spread(to.x, to.y); } let k = this.cell(o.x, o.y), last = k; for (let n = 0; n < 12; n++) { const i = k % NX, j = (k / NX) | 0; let b = this.goalMap[k], q = -1; for (const [a, c] of NEAR) { const u = i + a, v = j + c; if (u < 0 || v < 0 || u >= NX || v >= NY) continue; const z = v * NX + u; if (this.goalMap[z] < b) { b = this.goalMap[z]; q = z; } } if (q < 0) break; const m = this.middle(q); if (n > 0 && !this.clear(o.x, o.y, m[0], m[1], 9)) break; k = last = q; } return this.middle(last); }
    /* The nearest open place to a point */
    nearby(x, y, r) { if (this.free(x, y, r)) return [x, y]; const o = { x, y }; for (let i = 0; i < 4 && !this.free(o.x, o.y, r); i++) this.keep(o, r + 0.5); return [o.x, o.y]; }
  };
})();
