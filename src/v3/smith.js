/* 劈哩啪年 V3: the second hero, 阿鐵, a master of 打鐵花 (striking molten iron into flowers of sparks). Numbers and rules.
   The girl keeps her distance and lets fireworks fly by themselves. He stands close, swings a hammer to a beat of three, and
   leaves molten iron on the ground: whatever he strikes it with makes it burst, so where he poured matters as much as where he is.
     beat 1, 2  a wide swing left, then right      beat 3  a slam that bursts the iron it touches and leaves a new pool
     放炮 key   潑鐵水, a fan of iron and six pools   漩渦 key  落鐵砧, an anvil from the sky that stuns
     衝刺 key   鐵肩撞, a charge that hits             大招      滿地開花, later 火樹銀花 */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { TAU } = PN, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* hp, speed: added to what the girl has. moves: what the four keys are called, and what a giant's prize improves */
  D.HEROES = {
    girl: { name: '小女孩', tag: '煙火法寶，遠近皆宜', pic: 'hero_girl' },
    smith: { name: '阿鐵', tag: '鐵花師傅，近身重錘', pic: 'hero_smith', main: 'hammer', hp: 5, speed: -0.05,
      moves: { cannon: { name: '潑鐵水', icon: 'splash', text: '潑鐵傷害' }, vortex: { name: '落鐵砧', icon: 'anvil', text: '鐵砧範圍' }, dash: { name: '鐵肩撞', icon: 'charge', text: '衝撞距離' }, ult: { name: '大招', icon: 'iron', text: '大招所需能量' } },
      tree: { gun: '潑鐵傷害', spin: '落鐵砧冷卻', dash: '鐵肩撞冷卻', twin: '潑鐵水後馬上再潑一次，第二次有 60% 傷害', trail: '鐵肩撞會在身後留下一條火路，持續燒二秒' },
      by: { flower: '鐵花', pool: '鐵水', splash: '潑鐵水', anvil: '落鐵砧', charge: '鐵肩撞' },
      lesson: { nian: '被一般年獸圍住時，先用鐵肩撞撞開一條路，再繞一圈把牠們帶進燈陣', quick: '綠色快獸跑得快，等牠貼近再用落鐵砧砸暈', elite: '精英年獸血厚，先在牠腳邊潑鐵水，再一錘砸開' },
      show: { hammer: ['鐵花錘', '自動攻擊，三拍一輪：左掃、右掃、砸地。砸到鐵水就炸開鐵花'], splash: ['潑鐵水', '朝前方潑出一片鐵水，留下六灘，等著被砸開'], anvil: ['落鐵砧', '鐵砧從天而降，砸暈年獸，也砸開底下的鐵水'], charge: ['鐵肩撞', '撞開擋路的年獸，沿路滴下鐵水'], iron: ['滿地開花', '大招：重錘震地，場上的鐵水全部炸成鐵花'] } }
  };
  Object.assign(D.WEAPONS, {
    hammer: { hero: 'smith', name: '鐵花錘', tag: '重錘', recipe: 'bell', lines: ['左掃、右掃、第三錘砸地。砸到鐵水就炸開鐵花', '砸地範圍 58 → 74', '鐵花會引爆旁邊的鐵水，一路炸下去', '出錘間隔 0.72 → 0.54 秒', '砸地再震出一圈，把外圍年獸推開'],
      branch: { A: ['開山錘', '砸地範圍更大，傷害增加 60%'], B: ['流火錘', '左掃右掃也會甩出鐵水'] }, fuse: ['萬點金', '鐵花炸開後落下鐵雨，持續灼燒'], wake: ['火樹銀花', '大招：七棵鐵花樹圍著你升起，最後一起炸開'] },
    chain: { hero: 'smith', name: '鐵鍊球', tag: '鍊球', sub: true, lines: ['拖著一顆鐵球，甩到誰就打誰', '鍊子 62 → 80', '鐵球變大一圈', '甩球間隔 1.8 → 1.2 秒', '鐵球燒紅，碰到鐵水就炸開鐵花'] },
    bellows: { hero: 'smith', name: '大風箱', tag: '風箱', sub: true, lines: ['每三秒鼓出熱風，把年獸推開', '熱風範圍 90 → 115', '熱風讓年獸灼燒二秒', '鼓風間隔 3 → 2.2 秒', '吹過的鐵水變大，也留得更久'] },
    ladle: { hero: 'smith', name: '鐵水瓢', tag: '鐵水', sub: true, lines: ['朝最擠的地方潑一瓢，留下鐵水', '一次 1 → 2 瓢', '落地傷害 18 → 28', '間隔 2.4 → 1.8 秒', '鐵水的灼燒傷害加倍'] }
  });
  D.POOL = { r: 26, life: 6, dps: 10, most: 36, bloom: 54, dmg: 22, arm: 0.3, next: 0.09 };       // arm: a fresh pool isn't set off by its neighbour at once
  D.HAMMER = { every: [0.72, 0.72, 0.72, 0.54, 0.54], reach: 68, arc: 150 * Math.PI / 180, dmg: 14, push: 5, ahead: 44, raise: 0.15, slam: [58, 74, 74, 74, 74], slamDmg: 28, slamPush: 10, ring: 60, ringDmg: 14, ringPush: 24, wideA: 1.25, timesA: 1.6, rain: { r: 66, life: 1.8, dps: 20 } };
  D.SPLASH = { reach: 180, arc: 72 * Math.PI / 180, push: 20, burn: 5, burnT: 2, spots: [[62, 0], [112, -0.3], [112, 0.3], [160, -0.42], [160, 0], [160, 0.42]] };
  D.ANVIL = { wait: 0.5, dmg: 90, stun: 1.2 };
  D.CHARGE = { r: 26, dmg: 34, push: 46, drip: 38 };
  D.IRON = { r: 150, dmg: 120, push: 45 }; D.AWAKE.hammer = { n: 6, R: 125, r: 88, dmg: 115, gap: 0.13, wait: 0.3 };
  D.CHAIN = { every: [1.8, 1.8, 1.8, 1.2, 1.2], len: [62, 80, 80, 80, 80], r: [13, 13, 18, 18, 18], whip: 520, slow: 60, dmg: 14, most: 34, again: 0.35 };
  D.BELLOWS = { every: [3, 3, 3, 2.2, 2.2], r: [90, 115, 115, 115, 115], dmg: 18, push: 30, burn: 5, burnT: 2, grow: 1.3, more: 2 };
  D.LADLE = { every: [2.4, 2.4, 2.4, 1.8, 1.8], n: [1, 2, 2, 2, 2], dmg: [18, 18, 28, 28, 28], r: 38, range: 210, wait: 0.45 };

  PN.mix3({
    /* ---- molten iron ---- */
    pour(x, y, by) {
      const T = D.POOL; if (Math.abs(x) > D.YARD.w || Math.abs(y) > D.YARD.h || !this.street.free(x, y, 6)) return null; if (this.pools.length >= T.most) this.pools.shift();
      const q = { x, y, r: T.r * this.wide, t: 0, tk: 0, life: T.life + this.gift('coal'), fuse: -1, n: 0, by }; this.pools.push(q); this.ev('pour', { x, y, r: q.r }); return q;
    },
    /* A blow lands: every pool it touches is about to burst, the near ones first */
    temper(x, y, r) { let n = 0; for (const q of this.pools) if (q.fuse < 0 && Math.hypot(q.x - x, q.y - y) < r + q.r) { q.fuse = Math.hypot(q.x - x, q.y - y) * 0.0012; q.n = 1; n++; } return n; },
    flower(q) {
      const T = D.POOL, m = this.main, r = T.bloom * this.wide * Math.max(1, q.r / (T.r * this.wide)), pw = this.power(m); q.out = true; this.blooms++; this.run = Math.max(this.run, 0) + 1; this.runT = 0.4; this.ev('bloom', { x: q.x, y: q.y, r, n: this.run });
      for (const e of this.around(q.x, q.y, r).slice()) this.hurtFoe(e, T.dmg * pw * (1 + this.gift('spark')), true, 'flower'); if (m.fused) this.rains.push({ x: q.x, y: q.y, r: D.HAMMER.rain.r * this.wide, t: 0, tk: 0.1 });
      if (m.lv >= 3) for (const o of this.pools) if (o.fuse < 0 && !o.out && o.t > T.arm && far(o, q) < r + o.r * 0.6) o.fuse = T.next;
    },
    stepPools(dt) {
      const T = D.POOL, hot = this.weapons.some((w) => w.id === 'ladle' && w.lv >= 5) ? 2 : 1, pw = this.power(this.main);
      for (const q of this.pools.slice()) {
        q.t += dt; if (q.fuse >= 0 && (q.fuse -= dt) <= 0) { this.flower(q); continue; } if (q.t >= q.life && q.fuse < 0) { q.out = true; continue; }
        if ((q.tk -= dt) <= 0) { q.tk += 0.15; for (const e of this.around(q.x, q.y, q.r).slice()) if (this.t - e.patched >= 0.5) { e.patched = this.t; this.hurtFoe(e, T.dps * 0.5 * hot * pw, false, 'pool'); } }
      }
      this.pools = this.pools.filter((q) => !q.out); if (this.runT > 0 && (this.runT -= dt) <= 0) { if (this.run > this.bestRun) this.bestRun = this.run; if (this.run >= 5) this.ev('chainrun', { n: this.run }); this.run = 0; }
      for (const q of this.rains) { q.t += dt; if ((q.tk -= dt) <= 0) { q.tk += 0.5; for (const e of this.around(q.x, q.y, q.r).slice()) if (this.t - e.rained >= 0.45) { e.rained = this.t; this.hurtFoe(e, D.HAMMER.rain.dps * 0.5 * pw, false, 'flower'); } } } this.rains = this.rains.filter((q) => q.t < D.HAMMER.rain.life);
    },

    /* ---- the hammer ---- */
    hammer(w) {
      const T = D.HAMMER, p = this.p, k = w.lv - 1, beat = w.n % 3, reach = T.reach * this.wide, e = this.nearest(beat === 2 ? T.ahead + T.slam[k] * this.wide : reach + 10); if (!e) return false; w.n++; const a = this.aimAt(e.x, e.y), pw = this.power(w); if (Math.abs(this.aim.x) > 0.2) p.face = this.aim.x < 0 ? -1 : 1;
      if (beat === 2) { this.blow = { a, t: 0, wait: T.raise }; this.ev('raise', { a, wait: T.raise }); return true; }
      this.wedge(p.x, p.y, a, T.arc, reach, (q) => { if (!this.hurtFoe(q, T.dmg * pw, true, 'hammer')) this.push(q, q.x - p.x, q.y - p.y, T.push); }); this.ev('swing', { x: p.x, y: p.y, a, arc: T.arc, r: reach, dir: beat ? -1 : 1 });
      if (w.branch === 'B') this.pour(p.x + Math.cos(a) * reach * 0.8, p.y + Math.sin(a) * reach * 0.8, 'hammer'); return true;
    },
    /* again: the second, weaker blow of 回馬錘, on the ground of the first */
    slam(a, again) {
      const T = D.HAMMER, w = this.main, p = this.p, big = w.branch === 'A', pw = this.power(w) * (again ? D.PERK.encore.k : 1), r = T.slam[w.lv - 1] * this.wide * (big ? T.wideA : 1) * (1 + this.gift('steel')), x = again ? again.x : p.x + Math.cos(a) * T.ahead, y = again ? again.y : p.y + Math.sin(a) * T.ahead;
      for (const e of this.around(x, y, r).slice()) if (!this.hurtFoe(e, T.slamDmg * (big ? T.timesA : 1) * pw, true, 'hammer')) this.push(e, e.x - x, e.y - y, T.slamPush); const n = this.temper(x, y, r); this.ev('slam', { x, y, r, a, big, n });
      if (w.lv >= 5) { const R = r + T.ring; for (const e of this.around(x, y, R).slice()) if (Math.hypot(e.x - x, e.y - y) > r && !this.hurtFoe(e, T.ringDmg * pw, true, 'hammer')) this.push(e, e.x - x, e.y - y, T.ringPush); this.ev('tremor', { x, y, r: R }); }
      if (again) return; this.pour(x, y, 'hammer'); if (this.perk('encore')) this.after(D.PERK.encore.wait, () => this.slam(a, { x, y }));
    },

    /* ---- the four keys ---- the same waits and the same prizes as hers */
    /* k: how strong; the second throw of 雙響炮 is weaker */
    splash(a, k) {
      const p = this.p, T = D.SPLASH; this.aim.x = Math.cos(a); this.aim.y = Math.sin(a); this.ev('splash', { x: p.x, y: p.y, a, arc: T.arc, r: T.reach });
      this.wedge(p.x, p.y, a, T.arc, T.reach, (e) => { if (!this.hurtFoe(e, this.cannonDmg * k, true, 'splash')) { this.push(e, e.x - p.x, e.y - p.y, T.push); this.ignite(e, T.burn, T.burnT, 'splash'); } }); for (const [d, o] of T.spots) this.pour(p.x + Math.cos(a + o) * d, p.y + Math.sin(a + o) * d, 'splash');
    },
    anvil(x, y) { this.anvils.push({ x, y, r: this.whirlR, t: 0, wait: D.ANVIL.wait, down: false }); this.cd.vortex = this.vortexWait; this.ev('anvil', { x, y, r: this.whirlR }); return true; },
    charge() { this.charging = { seen: new Set(), x: this.p.x, y: this.p.y, a: Math.atan2(this.p.ay, this.p.ax) }; },
    iron() {
      const p = this.p, awake = this.main.awake, T = D.IRON, A = D.AWAKE.hammer, near = this.nearest(awake ? 600 : T.r + 20); if (!near) return false; this.energy = 0; this.ev('iron', { x: p.x, y: p.y, r: awake ? A.R + A.r : T.r, awake });
      if (awake) { for (let i = 0; i <= A.n; i++) { const a = i / A.n * TAU - Math.PI / 2, d = i < A.n ? A.R : 0; this.trees.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: A.r, t: -i * A.gap, wait: A.wait }); } } else for (const e of this.around(p.x, p.y, T.r).slice()) if (!this.hurtFoe(e, T.dmg, true, 'ult')) this.push(e, e.x - p.x, e.y - p.y, T.push);
      this.temper(p.x, p.y, 700); return true;
    },

    /* ---- helpers ---- */
    /* He gives the ball a jerk sideways; between jerks it only follows, on the end of its chain */
    chain(w) { const b = w.ball, p = this.p; if (!b || !this.nearest(D.CHAIN.len[w.lv - 1] * 2)) return false; const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; b.vx += -dy / d * D.CHAIN.whip; b.vy += dx / d * D.CHAIN.whip; this.ev('whip', { x: b.x, y: b.y }); return true; },
    stepBall(w, dt) {
      const T = D.CHAIN, k = w.lv - 1, p = this.p, len = T.len[k] * this.wide, b = w.ball || (w.ball = { x: p.x - 40, y: p.y, vx: 0, vy: 0, s: 0 }), f = Math.exp(-dt * 1.5); b.vx *= f; b.vy *= f; const x0 = b.x, y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt; let dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; if (d > len * 3) { b.x = p.x - len; b.y = p.y; b.vx = b.vy = 0; return; }
      if (d > len) { b.x = p.x + dx / d * len; b.y = p.y + dy / d * len; b.vx = (b.x - x0) / dt; b.vy = (b.y - y0) / dt; } const s = b.s = Math.hypot(b.vx, b.vy), top = 640; if (s > top) { b.vx *= top / s; b.vy *= top / s; } b.r = T.r[k] * this.wide; if (s < T.slow) return;
      const dmg = Math.min(T.most, T.dmg * (0.6 + s / 260)) * this.power(w); for (const e of this.around(b.x, b.y, b.r).slice()) { if (this.t - e.balled < T.again) continue; e.balled = this.t; if (!this.hurtFoe(e, dmg, true, 'chain')) this.push(e, b.vx, b.vy, 14); this.ev('clunk', { x: e.x, y: e.y }); } if (w.lv >= 5 && s > 200) this.temper(b.x, b.y, b.r - 8);
    },
    bellows(w) {
      const T = D.BELLOWS, k = w.lv - 1, p = this.p, r = T.r[k] * this.wide, list = this.around(p.x, p.y, r).slice(); if (!list.length) return false; for (const e of list) if (!this.hurtFoe(e, T.dmg * this.power(w), true, 'bellows')) { this.push(e, e.x - p.x, e.y - p.y, T.push); if (w.lv >= 3) this.ignite(e, T.burn, T.burnT, 'bellows'); }
      if (w.lv >= 5) for (const q of this.pools) if (!q.blown && far(q, p) < r + q.r) { q.blown = true; q.r *= T.grow; q.life += T.more; } this.ev('puff', { x: p.x, y: p.y, r }); return true;
    },
    ladle(w) {
      const T = D.LADLE, k = w.lv - 1, p = this.p, list = this.packed(T.range); if (!list.length) return false; const took = []; for (let i = 0; i < T.n[k]; i++) { const c = list.find((q) => took.every((o) => far(o, q) > 60)) || list[i % list.length]; took.push(c); this.scoops.push({ x0: p.x, y0: p.y, x: c.x, y: c.y, t: -i * 0.1, wait: T.wait, dmg: T.dmg[k] * this.power(w) }); } this.ev('scoop'); return true;
    },

    stepSmith(dt) {
      const p = this.p; if (this.perk('steps') && p.moving && (this.stepT = (this.stepT || 0) + dt) >= D.PERK.steps.every) { this.stepT = 0; this.pour(p.x, p.y, 'steps'); } if (this.blow && (this.blow.t += dt) >= this.blow.wait) { const a = this.blow.a; this.blow = null; this.slam(a); }
      const c = this.charging; if (c) {
        for (const e of this.around(p.x, p.y, D.CHARGE.r).slice()) { if (c.seen.has(e.id)) continue; c.seen.add(e.id); if (!this.hurtFoe(e, D.CHARGE.dmg, true, 'charge')) { const s = Math.cos(c.a) * (e.y - p.y) - Math.sin(c.a) * (e.x - p.x) < 0 ? -1 : 1; this.push(e, Math.cos(c.a) * 0.5 - Math.sin(c.a) * s, Math.sin(c.a) * 0.5 + Math.cos(c.a) * s, D.CHARGE.push); } this.ev('clunk', { x: e.x, y: e.y }); }
        if (Math.hypot(p.x - c.x, p.y - c.y) >= D.CHARGE.drip) { c.x = p.x; c.y = p.y; this.pour(p.x, p.y, 'charge'); } if (!this.dashing) { this.charging = null; this.ev('skid', { x: p.x, y: p.y, a: c.a }); }
      }
      for (const q of this.anvils) { q.t += dt; if (!q.down && q.t >= q.wait) { q.down = true; for (const e of this.around(q.x, q.y, q.r).slice()) if (!this.hurtFoe(e, D.ANVIL.dmg, true, 'anvil') && !this.strong(e)) this.slow(e, 0, D.ANVIL.stun + this.gift('daze')); this.ev('clang', { x: q.x, y: q.y, r: q.r }); this.temper(q.x, q.y, q.r); } } if (this.anvils.length) this.anvils = this.anvils.filter((q) => q.t < q.wait + 0.9);
      for (const q of this.trees) { q.t += dt; if (q.t >= q.wait) { q.out = true; this.ev('tree', { x: q.x, y: q.y, r: q.r }); for (const e of this.around(q.x, q.y, q.r).slice()) this.hurtFoe(e, D.AWAKE.hammer.dmg, true, 'ult'); const o = this.pour(q.x, q.y, 'ult'); if (o) { o.fuse = 0.75; } } } if (this.trees.length) this.trees = this.trees.filter((q) => !q.out);
      for (const q of this.scoops) { q.t += dt; if (q.t >= q.wait) { q.out = true; this.ev('plop', { x: q.x, y: q.y, r: D.LADLE.r }); for (const e of this.around(q.x, q.y, D.LADLE.r * this.wide).slice()) this.hurtFoe(e, q.dmg, true, 'ladle'); this.pour(q.x, q.y, 'ladle'); } } if (this.scoops.length) this.scoops = this.scoops.filter((q) => !q.out);
      const w = this.has('chain'); if (w) this.stepBall(w, dt); this.stepPools(dt);
    }
  }, 'smith.js');
})();
