/* 劈哩啪年 V3: three lamps make a string of firecrackers. A bonus three times a night: they stand for eighteen seconds, in any order,
   the second pulls the rope tight, the third closes the triangle and everything inside it goes up at once. Leaving them costs nothing. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, T = D.LAMP, { clamp } = PN;
  /* What she sets off herself, by the names hurtFoe is told */
  const CHOSEN = new Set(['lamp', 'cannon', 'vortex', 'ult', 'dash', 'splash', 'anvil', 'charge', 'again']);
  const TICKS = (s) => Math.round(s * 60);
  /* When a moving point first comes within r of (cx, cy), as a share of its road; 2 when it never does */
  const meets = PN.meets3 = (x0, y0, x1, y1, cx, cy, r) => {
    const fx = x0 - cx, fy = y0 - cy, c = fx * fx + fy * fy - r * r; if (c <= 0) return 0; const dx = x1 - x0, dy = y1 - y0, a = dx * dx + dy * dy; if (a < 1e-12) return 2;
    const b = fx * dx + fy * dy, q = b * b - a * c; if (q < 0) return 2; const t = (-b - Math.sqrt(q)) / a; return t >= 0 && t <= 1 ? t : 2;
  };
  /* Inside a triangle, its edges and corners included */
  const within = PN.within3 = (P, x, y) => { const s = (a, b) => (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x), p = s(P[0], P[1]), q = s(P[1], P[2]), r = s(P[2], P[0]), e = 1e-7; return (p >= -e && q >= -e && r >= -e) || (p <= e && q <= e && r <= e); };
  const segment = PN.segment3 = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t); };
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), size = (P) => Math.abs((P[1].x - P[0].x) * (P[2].y - P[0].y) - (P[1].y - P[0].y) * (P[2].x - P[0].x)) / 2;

  const more = {
    get lampTime() { return T.time * this.mods.lamp * (this.tutor && this.lampId === 1 ? 2 : 1); },
    /* When the next set comes: the night's own times, then every so often in the endless run. None after the king of a plain night. */
    planLamps() { const now = this.tick / 60; let at = T.at.find((s) => s > now + 0.01); if (at === undefined && this.mode === 'endless') at = Math.max(T.at[T.at.length - 1] + T.again * Math.ceil((now - T.at[T.at.length - 1] + 0.01) / T.again), now + 1); this.lampNext = at === undefined ? Infinity : TICKS(at); },
    /* A triangle she can really run: long enough sides, room inside, no edge through a stall, no lamp too far to walk to */
    goodLamps(P, from) {
      const S = this.street, sides = [far(P[0], P[1]), far(P[1], P[2]), far(P[2], P[0])]; if (sides.some((v) => v < T.side[0] - 0.01 || v > T.side[1] + 0.01) || size(P) < T.area) return false;
      for (const a of P) if (Math.abs(a.x) > D.YARD.w - 24 || Math.abs(a.y) > D.YARD.h - 24 || !S.free(a.x, a.y, D.PLAYER.r + 4)) return false;
      for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3]; if (!S.clear(a.x, a.y, b.x, b.y, 2)) return false; }
      return this.lampWalk(P, from) <= T.walk;
    },
    /* The shortest walk that starts at her feet and visits all three */
    lampWalk(P, from) {
      const S = this.street, w = [0, 1, 2].map((i) => S.walk(from.x, from.y, P[i].x, P[i].y)), d = (i, j) => S.walk(P[i].x, P[i].y, P[j].x, P[j].y), ab = d(0, 1), bc = d(1, 2), ca = d(2, 0), D2 = [[0, ab, ca], [ab, 0, bc], [ca, bc, 0]]; let best = 1e9;
      for (const o of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) best = Math.min(best, w[o[0]] + D2[o[0]][o[1]] + D2[o[1]][o[2]]); return best;
    },
    placeLamps() {
      const p = this.p, r = this.rngLamp; let P = null, most = -1, good = 0;   // ours: of the first few good triangles, the one with the most beasts in it
      for (let i = 0; i < T.tries && good < T.pick; i++) {
        let q; { const a = r() * PN.TAU, d = 20 + r() * 90, cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d, z = r() * PN.TAU; q = [0, 1, 2].map((j) => { const b = z + j * PN.TAU / 3 + (r() - 0.5) * 0.7, R = 105 + r() * 75; return { x: cx + Math.cos(b) * R, y: cy + Math.sin(b) * R }; }); }
        if (q.every((o) => far(o, p) > T.near) && this.goodLamps(q, p)) { let n = 0; for (const e of this.foes) if (!e.dead && within(q, e.x, e.y)) n++; good++; if (n > most) { most = n; P = q; } }
      }
      if (!P) { let best = 1e9; for (const s of this.street.map.safe) { const q = s.map(([x, y]) => ({ x, y })), w = this.lampWalk(q, p) + (q.some((o) => far(o, p) <= this.lampR + 4) ? 400 : 0); if (w < best) { best = w; P = q; } } this.lampSafe++; }
      this.lampSet = { id: ++this.lampId, pts: P.map((o) => ({ x: o.x, y: o.y, lit: 0 })), visited: [], deadline: 0, status: 'open', resolved: -1, born: this.tick }; this.lampSet.deadline = this.tick + TICKS(this.lampTime); this.planLamps(); this.ev('lamps', { set: this.lampSet }); return this.lampSet;
    },
    /* Called once a step with the road she has just covered. Touching comes before running out. */
    stepLamps(x0, y0, x1, y1) {
      let g = this.lampSet; if (!g || g.status === 'closed' || g.status === 'lost') { if (!this.noLamps && this.tick >= this.lampNext) { if (this.king) this.planLamps(); else this.placeLamps(); } g = this.lampSet; if (!g || g.status !== 'open') return; }
      const met = []; for (let i = 0; i < 3; i++) { if (g.visited.includes(i)) continue; const t = meets(x0, y0, x1, y1, g.pts[i].x, g.pts[i].y, this.lampR); if (t <= 1) met.push([t, i]); } met.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [, i] of met) this.touchLamp(g, i);
      if (g.status === 'open' && g.deadline >= 0 && this.tick >= g.deadline) { if(this.luck.late && g.visited.length===2){this.closeLamps(g);return;} g.status = 'lost'; g.resolved = this.tick; this.ev('lampslost', { set: g }); }
      if (g.status === 'open' && g.visited.length === 2) this.holdRope(g);
    },
    touchLamp(g, i, free) {   // free: lit from afar, which shields nobody
      if (g.status !== 'open' || g.visited.includes(i)) return false; g.visited.push(i); g.pts[i].lit = g.visited.length; const n = g.visited.length, q = g.pts[i];
      this.ev('lamplit', { n, x: q.x, y: q.y, set: g }); if (!free) { this.lampLuck(); this.p.inv = Math.max(this.p.inv, T.shield); this.shield = this.t + T.shield; this.ev('shield', { n }); } if (n === 2) this.ropeBlade(g); if (n === 3) this.closeLamps(g); return true;
    },
    ropeSlow(e) { if (this.tick < (e.roped || 0)) return; e.roped = this.tick + TICKS(T.slowEvery); this.slow(e, T.slow, T.slowT); if (this.tick % 3 === 0) this.ev('roped', { x: e.x, y: e.y }); },
    holdRope(g) { const a = g.pts[g.visited[0]], b = g.pts[g.visited[1]], h = T.rope / 2; for (const e of this.around((a.x + b.x) / 2, (a.y + b.y) / 2, far(a, b) / 2 + h)) { if (e.type === 'king' || e.type === 'giant') continue; if (segment(e.x, e.y, a, b) <= h) this.ropeSlow(e); } },
    /* The set whose second lamp burns: the one that is only waiting for its third */
    get tight() { const g = this.lampSet; return g && g.status === 'open' && g.visited.length === 2 ? g : null; },
    /* Small beasts inside the dashed ring are kept for the ring: her own weapons, which fire by themselves, leave them standing. The moves she chooses do not. */
    roped(e, by) { const g = this.tight; return !!g && T.cut[e.type] === 1 && !CHOSEN.has(by) && this.inRing(g.pts,e); },
    /* Who is inside is settled here and now, from where their feet are; what runs along the rope afterwards is only for show */
    inRing(P, e) { return !e.dead && (within(P,e.x,e.y) || this.longRing(P,e)); },
    /* How many would go up if the third lamp were touched now: the very test closeLamps uses. -1 until two lamps burn. */
    get ringNow() { const g = this.lampSet; if (!g || g.status !== 'open' || g.visited.length !== 2) return -1; let n = 0; for (const e of this.foes) if (this.inRing(g.pts, e)) n++; return n; },
    closeLamps(g) {
      if (g.status !== 'open') return; g.status = 'closed'; g.resolved = this.tick; const P = g.pts, inn = [], h = T.rope / 2, by = {};
      for (const e of this.foes) { if (e.dead) continue; if (this.inRing(P, e)) inn.push(e); else if (e.type !== 'king' && e.type !== 'giant' && Math.min(segment(e.x, e.y, P[0], P[1]), segment(e.x, e.y, P[1], P[2]), segment(e.x, e.y, P[2], P[0])) <= h) this.ropeSlow(e); }
      const ring = this.leaveEmbers(g, inn.length);
      let fell = 0; this.ev('lampclose', { set: g, grade: ring.grade, n: inn.length, x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3, who: inn.map((e) => [e.x, e.y]) });
      for (const e of inn) { by[e.type] = (by[e.type] || 0) + 1; const cut = T.cut[e.type]; if (this.hurtFoe(e, cut >= 1 ? e.hp : e.max * cut * this.ringBonus(g,e), false, 'lamp', true)) fell++; }
      this.onClosed(g,ring,inn);
      this.dropGem((P[0].x + P[1].x + P[2].x) / 3, (P[0].y + P[1].y + P[2].y) / 3, T.xp * D.GAIN * this.mods.xp, 2, true); this.gainEnergy(T.energy); this.score += inn.length * T.score; if (inn.length >= T.many) { this.heal(T.heal); this.ringGift(); }
      g.caught = inn.length; g.fell = fell; this.rings++; this.bestCatch = Math.max(this.bestCatch, inn.length); this.caught += inn.length; this.ringLuck(inn.length); this.ev('lampdone', { n: inn.length, fell, by });
    },
    /* The king walks in: the lamps go out */
    clearLamps() { const g = this.lampSet; if (g && g.status === 'open') { g.status = 'lost'; g.resolved = this.tick; this.ev('lampslost', { set: g, quiet: true }); } },
    /* The unlit lamp nearest to her: where the blue lion looks */
    get nextLamp() { const g = this.lampSet, p = this.p; if (!g || g.status !== 'open') return null; let best = null, bd = 1e9; for (const q of g.pts) { if (q.lit) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } } return best; },
    get lampLeft() { const g = this.lampSet; return g && g.status === 'open' && g.deadline >= 0 ? Math.max(0, (g.deadline - this.tick) / 60) : -1; }
  };
  PN.mix3(more, 'lamps.js');
})();
