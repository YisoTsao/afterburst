/* 劈哩啪年 V3: three lamps make a string of firecrackers. Any order; the first starts the clock, the second pulls the
   rope tight, the third closes the triangle and everything inside it goes up at once. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, T = D.LAMP, { clamp } = PN;
  /* What she sets off herself, by the names hurtFoe is told */
  const CHOSEN = new Set(['lamp', 'cannon', 'vortex', 'ult', 'dash', 'splash', 'anvil', 'charge', 'again', 'bloom']);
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
    get lampTime() { return (T.time + (D.MASKS[this.mask].time || 0) + this.gift('wick')) * this.mods.lamp; },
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
      const p = this.p, r = this.rngLamp, K = this.king; let P = null, most = -1, good = 0;   // ours: of the first few good triangles, the one with the most beasts in it
      for (let i = 0; i < T.tries && good < T.pick; i++) {
        let q; if (K && i < T.tries * 0.7) {   // two before him, the third beside and behind, so that his charge crosses the rope
          const a = Math.atan2(p.y - K.y, p.x - K.x) + (r() - 0.5) * 0.5, s = r() < 0.5 ? -1 : 1, at = (b, d) => ({ x: K.x + Math.cos(b) * d, y: K.y + Math.sin(b) * d }); q = [at(a - 0.75, 130 + r() * 40), at(a + 0.75, 130 + r() * 40), at(a + s * (1.95 + r() * 0.35), 125 + r() * 40)];
        } else { const a = r() * PN.TAU, d = 20 + r() * 90, cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d, z = r() * PN.TAU; q = [0, 1, 2].map((j) => { const b = z + j * PN.TAU / 3 + (r() - 0.5) * 0.7, R = 105 + r() * 75; return { x: cx + Math.cos(b) * R, y: cy + Math.sin(b) * R }; }); }
        if (q.every((o) => far(o, p) > T.near) && this.goodLamps(q, p)) { let n = 0; for (const e of this.foes) if (!e.dead && within(q, e.x, e.y)) n++; good++; if (n > most) { most = n; P = q; } if (K) break; }
      }
      if (!P) { let best = 1e9; for (const s of this.street.map.safe) { const q = s.map(([x, y]) => ({ x, y })), w = this.lampWalk(q, p) + (q.some((o) => far(o, p) <= this.lampR + 4) ? 400 : 0); if (w < best) { best = w; P = q; } } this.lampSafe++; }
      const first = this.lampId === 0, retry = this.lampAgain; this.lampAgain = false; this.lampSet = { id: ++this.lampId, pts: P.map((o) => ({ x: o.x, y: o.y, lit: 0 })), visited: [], deadline: -1, status: 'open', resolved: -1, untimed: (first && this.tutor) || retry, retry, born: this.tick }; this.kinWave(); this.ev('lamps', { set: this.lampSet }); if (this.perk('kindle')) this.touchLamp(this.lampSet, [0, 1, 2].sort((a, b) => far(P[b], p) - far(P[a], p))[0], true); return this.lampSet;
    },
    /* Called once a step with the road she has just covered. Touching comes before running out. */
    stepLamps(x0, y0, x1, y1) {
      let g = this.lampSet; if (!g || g.status === 'closed' || g.status === 'lost') { if (!this.noLamps && this.tick >= this.lampNext) this.placeLamps(); g = this.lampSet; if (!g || g.status !== 'open') return; }
      const met = []; for (let i = 0; i < 3; i++) { if (g.visited.includes(i)) continue; const t = meets(x0, y0, x1, y1, g.pts[i].x, g.pts[i].y, this.lampR); if (t <= 1) met.push([t, i]); } met.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [, i] of met) this.touchLamp(g, i);
      if (g.status === 'open' && g.deadline >= 0 && this.tick >= g.deadline) { if(this.luck.late && g.visited.length===2){this.closeLamps(g);return;} g.status = 'lost'; g.resolved = this.tick; this.lampNext = this.tick + TICKS(T.retry); this.ev('lampslost', { set: g }); }
      if (g.status === 'open' && g.visited.length === 2) this.holdRope(g);
    },
    touchLamp(g, i, free) {   // free: lit by itself, which starts no clock
      if (g.status !== 'open' || g.visited.includes(i)) return false; g.visited.push(i); g.pts[i].lit = g.visited.length; const n = g.visited.length, q = g.pts[i];
      if (g.deadline < 0 && !g.untimed && !free) g.deadline = this.tick + TICKS(this.lampTime); this.ev('lamplit', { n, x: q.x, y: q.y, set: g }); if (!free) { this.lampLuck(); this.p.inv = Math.max(this.p.inv, T.shield); this.shield = this.t + T.shield; this.ev('shield', { n }); } if (n === 2) this.ropeBlade(g); if (n === 3) this.closeLamps(g); return true;
    },
    ropeSlow(e) { if (this.tick < (e.roped || 0)) return; e.roped = this.tick + TICKS(T.slowEvery); this.slow(e, T.slow, T.slowT); if (this.tick % 3 === 0) this.ev('roped', { x: e.x, y: e.y }); },
    holdRope(g) { const a = g.pts[g.visited[0]], b = g.pts[g.visited[1]], h = T.rope / 2; for (const e of this.around((a.x + b.x) / 2, (a.y + b.y) / 2, far(a, b) / 2 + h)) { if (e.type === 'king' || e.type === 'giant') continue; if (segment(e.x, e.y, a, b) <= h) this.ropeSlow(e); } },
    /* The set whose second lamp burns: the one that is only waiting for its third */
    get tight() { const g = this.lampSet; return g && g.status === 'open' && g.visited.length === 2 ? g : null; },
    /* Small beasts inside the dashed ring are kept for the ring: her own weapons, which fire by themselves, leave them standing. The moves she chooses do not. */
    roped(e, by) { const g = this.tight; return !!g && e.variant!=='blow' && T.cut[e.type] === 1 && !CHOSEN.has(by) && this.inRing(g.pts,e); },
    /* Who is inside is settled here and now, from where their feet are; what runs along the rope afterwards is only for show */
    inRing(P, e) { return !e.dead && (within(P,e.x,e.y) || this.longRing(P,e)); },
    /* How many would go up if the third lamp were touched now: the very test closeLamps uses. -1 until two lamps burn. */
    get ringNow() { const g = this.lampSet; if (!g || g.status !== 'open' || g.visited.length !== 2) return -1; let n = 0; for (const e of this.foes) if (this.inRing(g.pts, e)) n++; return n; },
    closeLamps(g) {
      if (g.status !== 'open') return; g.status = 'closed'; g.resolved = this.tick; this.lampNext = this.tick + TICKS(T.again * this.mods.gap); const P = g.pts, inn = [], h = T.rope / 2, by = {};
      for (const e of this.foes) { if (e.dead) continue; if (this.inRing(P, e)) inn.push(e); else if (e.type !== 'king' && e.type !== 'giant' && Math.min(segment(e.x, e.y, P[0], P[1]), segment(e.x, e.y, P[1], P[2]), segment(e.x, e.y, P[2], P[0])) <= h) this.ropeSlow(e); }
      const ring = this.leaveEmbers(g, inn.length);
      let fell = 0; this.ev('lampclose', { set: g, grade: ring.grade, n: inn.length, x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3, who: inn.map((e) => [e.x, e.y]) });
      for (const e of inn) { by[e.type] = (by[e.type] || 0) + 1; const cut = T.cut[e.type]; if (this.hurtFoe(e, cut >= 1 ? e.hp : e.max * cut * this.ringBonus(g,e), false, 'lamp', true)) fell++; }
      this.onClosed(g,ring,inn);
      this.xp += (T.xp + (D.MASKS[this.mask].xp || 0) + this.gift('oil')) * D.GAIN * this.mods.xp; this.gainEnergy(T.energy + this.gift('heat')); if (this.perk('echo')) this.echoLamps(g); this.score += inn.length * T.score; if (inn.length >= T.many) this.heal(Math.round(T.heal * this.mods.ringHeal));
      g.caught = inn.length; g.fell = fell; this.rings++; this.bestCatch = Math.max(this.bestCatch, inn.length); this.caught += inn.length; this.ringLuck(inn.length); this.ev('lampdone', { n: inn.length, fell, by });
      // A beginner whose very first ring was empty gets new lamps at once, once, and again without a clock. Nothing is given for it.
      if (this.tutor && g.id === 1 && !inn.length) { this.lampNext = this.tick + TICKS(T.anew); this.lampAgain = true; this.ev('lampempty', {}); }
    },
    /* The king walks in: the old set goes out. Two lamps already lit are still worth something. */
    clearLamps() { const g = this.lampSet; if (g && g.status === 'open') { if (g.visited.length === 2) this.xp += T.late * D.GAIN; g.status = 'lost'; g.resolved = this.tick; this.ev('lampslost', { set: g, quiet: true }); } this.lampNext = this.tick + TICKS(1.2); },
    /* The unlit lamp nearest to her: where the blue lion looks */
    get nextLamp() { const g = this.lampSet, p = this.p; if (!g || g.status !== 'open') return null; let best = null, bd = 1e9; for (const q of g.pts) { if (q.lit) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } } return best; },
    get lampLeft() { const g = this.lampSet; return g && g.status === 'open' && g.deadline >= 0 ? Math.max(0, (g.deadline - this.tick) / 60) : -1; }
  };
  PN.mix3(more, 'lamps.js');
})();
