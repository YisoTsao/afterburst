/* 劈哩啪年 V3: the second hero, 小龍, a boy from the dragon-dance troupe with a spear called 游龍槍. Numbers and rules.
   The girl keeps her distance and lets fireworks fly by themselves. He stands close and fights to a beat of three. What he
   strikes carries a dragon seal (龍印) for a few seconds; the third beat, a sweep all the way round, sets every seal it touches
   off. A beast that falls while it is sealed goes up as well, whoever felled it, so a marked crowd goes off like a string:
     beat 1, 2  a thrust along a line, sealing       beat 3  回龍掃, a sweep that bursts the seals
     放炮       吐珠, a pearl that flies out and back, sealing both ways     漩渦  盤龍柱, a pillar from the sky: stuns, and bursts seals
     衝刺 key   踏雲步, a dash that strikes and seals                        大招  龍騰四海, later 九龍歸位 */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { TAU } = PN;

  /* hp, speed: added to what the girl has. moves: what the four keys are called, and what a giant's prize improves */
  D.HEROES = {
    girl: { pic: 'hero_girl' },
    boy: { pic: 'hero_boy', main: 'spear', hp: 3, speed: 0, moves: { cannon: { icon: 'pearl' }, vortex: { icon: 'pillar' }, dash: { icon: 'cloudstep' }, ult: { icon: 'dragons' } } }
  };
  D.WEAPONS.spear = { hero: 'boy', recipe: 'bell' };
  /* Whether a hero may find a weapon on the way: hers and his are shared, except that nobody finds the other's own */
  D.mayHold = (who, id) => !D.WEAPONS[id].hero || D.WEAPONS[id].hero === who;
  /* life: how long a seal lasts. r, dmg: its burst. next: how long until what it felled goes up too. most: bursts in one step */
  D.MARK = { life: 5, r: 44, dmg: 13, next: 0.08, most: 7, gens: 5 };
  /* Each list is by level. len, w: the thrust. sweep: how wide the third beat is. wave: what the fifth level's sweep throws. timesA, longA: 破陣槍. */
  D.SPEAR = { every: [0.6, 0.6, 0.6, 0.45, 0.45], len: [112, 128, 128, 128, 128], w: 34, dmg: 17, push: 4, fan: 0.55, sweep: [76, 94, 94, 94, 94], sweepDmg: 24, sweepPush: 16, wave: 34, waveR: 16, speed: 400, waveT: 0.7, pierce: 5, timesA: 1.5, longA: 1.35, orb: { len: 210, w: 38, dmg: 30, time: 0.5 } };
  D.PEARL = { len: 230, w: 46, time: 0.95, back: 0.7 };
  D.PILLAR = { wait: 0.5, dmg: 90, stun: 1.2 };
  D.CLOUD = { r: 26, dmg: 30, push: 30 };
  D.DRAGONS = { r: 155, dmg: 120, push: 30 }; D.AWAKE.spear = { n: 8, R: 128, r: 88, dmg: 115, gap: 0.1, wait: 0.3 };

  PN.mix3({
    /* ---- seals ---- */
    brand(e, gen) { if (e.dead || e.mark > this.t) return; e.mark = this.t + D.MARK.life; e.markGen = gen || 0; this.ev('brand', { x: e.x, y: e.y - e.r }); },
    /* A seal is about to burst: now, or a breath later, so that a crowd goes off one after another */
    pop(e, wait) { if (!(e.mark > this.t)) { e.mark = 0; return false; } const gen = e.markGen || 0; e.mark = 0; this.seals.push({ x: e.x, y: e.y, at: this.t + (wait || 0), gen }); return true; },
    burstSeal(q) {
      const T = D.MARK, r = T.r * this.wide * (1 + this.gift('coal')), dmg = T.dmg * this.power(this.main) * (1 + this.gift('spark')); this.sealed++; this.run++; this.runT = 0.4; this.ev('bloom', { x: q.x, y: q.y, r, n: this.run });
      for (const e of this.around(q.x, q.y, r).slice()) if (!this.hurtFoe(e, dmg, true, 'mark') && this.main.lv >= 3 && q.gen < 1) this.brand(e, q.gen + 1);
    },
    /* Called for everyone who falls: with a seal on it, it goes up a moment later */
    sealFell(e) { if (e.mark > this.t && (e.markGen || 0) < D.MARK.gens) { e.markGen = (e.markGen || 0) + 1; this.pop(e, D.MARK.next); } e.mark = 0; },
    stepSeals(dt) {
      if (this.seals.length) { const due = [], left = []; for (const q of this.seals) (q.at <= this.t && due.length < D.MARK.most ? due : left).push(q); this.seals = left; for (const q of due) this.burstSeal(q); }
      if (this.runT > 0 && (this.runT -= dt) <= 0) { if (this.run > this.bestRun) this.bestRun = this.run; if (this.run >= 8) this.ev('chainrun', { n: this.run }); this.run = 0; }
    },

    /* ---- the spear ---- */
    spear(w) {
      const T = D.SPEAR, k = w.lv - 1, p = this.p, beats = w.branch === 'B' ? 2 : 3, beat = w.n % beats, last = beat === beats - 1, big = w.branch === 'A', len = T.len[k] * this.wide * (big ? T.longA : 1), R = this.sweepR(w); const e = this.nearest(last ? R + 12 : len + 8); if (!e) return false;
      w.n++; const a = this.aimAt(e.x, e.y), pw = this.power(w); if (Math.abs(this.aim.x) > 0.2) p.face = this.aim.x < 0 ? -1 : 1; if (last) { this.whirlSpear(w, a); return true; }
      const ways = [a]; for (let i = 0; i < w.more; i++) ways.push(a + (i ? -T.fan : T.fan)); const done = new Set();
      for (const b of ways) { this.lane(p.x, p.y, b, len, T.w * this.wide, (q) => { if (done.has(q.id)) return; done.add(q.id); if (!this.hurtFoe(q, T.dmg * (big ? T.timesA : 1) * pw, true, 'spear')) { this.brand(q); this.push(q, Math.cos(b), Math.sin(b), T.push); } }); this.ev('thrust', { x: p.x, y: p.y, a: b, len, w: T.w * this.wide, n: beat, big }); } return true;
    },
    sweepR(w) { return D.SPEAR.sweep[w.lv - 1] * this.wide * (1 + this.gift('steel')); },
    /* again: the second, weaker turn of 回馬槍 */
    whirlSpear(w, a, again) {
      const T = D.SPEAR, p = this.p, R = this.sweepR(w), pw = this.power(w) * (again ? D.PERK.encore.k : 1); if (!again) this.shockLink(p.x, p.y); let n = 0;
      for (const e of this.around(p.x, p.y, R).slice()) { if (this.pop(e, Math.hypot(e.x - p.x, e.y - p.y) * 0.001)) n++; if (!this.hurtFoe(e, T.sweepDmg * pw, true, 'spear')) this.push(e, e.x - p.x, e.y - p.y, T.sweepPush); } this.ev('whirl', { x: p.x, y: p.y, a, r: R, n, again });
      if (again) return; if (w.lv >= 5) this.shoot('crest', p.x, p.y, a, T.speed, T.waveT, T.wave * pw, T.pierce + this.pass('seal'), T.waveR * this.wide, 'spear');
      if (w.fused) for (const o of [a, a + Math.PI]) this.travel({ kind: 'dragon', x: p.x, y: p.y, a: o, len: T.orb.len, w: T.orb.w * this.wide, dmg: T.orb.dmg * pw * this.lore, back: 0, time: T.orb.time, by: 'spear', gold: true, mark: true });
      if (this.perk('encore')) this.after(D.PERK.encore.wait, () => this.whirlSpear(w, a, true));
    },
    /* Everybody on a straight road of a length and a width */
    lane(x, y, a, len, w, f) { const c = Math.cos(a), s = Math.sin(a); for (const e of this.around(x + c * len / 2, y + s * len / 2, len / 2 + w / 2).slice()) { const dx = e.x - x, dy = e.y - y, u = dx * c + dy * s, m = this.half(e, c, s); if (u < -m || u > len + m || Math.abs(dy * c - dx * s) > w / 2 + this.half(e, -s, c)) continue; f(e); } },

    /* ---- the four moves ---- the same waits and the same prizes as hers */
    /* k: how strong; the second pearl of 雙響炮 is weaker */
    pearl(a, k) { const p = this.p, T = D.PEARL; this.aim.x = Math.cos(a); this.aim.y = Math.sin(a); this.ev('pearl', { x: p.x, y: p.y, a }); this.travel({ kind: 'pearl', x: p.x, y: p.y, a, len: T.len, w: T.w * this.wide, dmg: this.cannonDmg * k, back: this.cannonDmg * k * T.back, time: T.time, by: 'pearl', mark: true }); },
    pillar(x, y) { this.pillars.push({ x, y, r: this.whirlR, t: 0, wait: D.PILLAR.wait, down: false }); this.cd.vortex = this.netWait(x, y); this.ev('pillar', { x, y, r: this.whirlR }); return true; },
    cloudstep() { this.riding = { seen: new Set(), x: this.p.x, y: this.p.y, a: Math.atan2(this.p.ay, this.p.ax) }; },
    dragons() {
      const p = this.p, awake = this.main.awake, T = D.DRAGONS, A = D.AWAKE.spear; if (!this.nearest(awake ? 600 : T.r + 20)) return false; this.spendUlt(); this.ev('dragons', { x: p.x, y: p.y, r: awake ? A.R + A.r : T.r, awake });
      if (awake) { for (let i = 0; i <= A.n; i++) { const a = i / A.n * TAU - Math.PI / 2, d = i < A.n ? A.R : 0; this.falls.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: A.r, t: -i * A.gap, wait: A.wait }); } } else for (const e of this.around(p.x, p.y, T.r).slice()) if (!this.hurtFoe(e, T.dmg, true, 'ult')) { this.brand(e); this.push(e, e.x - p.x, e.y - p.y, T.push); }
      this.after(0.35, () => { for (const e of this.foes) if (!e.dead && e.mark > this.t) this.pop(e, Math.hypot(e.x - this.p.x, e.y - this.p.y) * 0.0012); }); return true;
    },

    stepBoy(dt) {
      const p = this.p; if (this.perk('steps') && p.moving && (this.stepT = (this.stepT || 0) + dt) >= D.PERK.steps.every) { this.stepT = 0; for (const e of this.around(p.x, p.y, D.PERK.steps.r).slice()) this.brand(e); this.ev('inkstep', { x: p.x, y: p.y, r: D.PERK.steps.r }); }
      const c = this.riding; if (c) {
        for (const e of this.around(p.x, p.y, D.CLOUD.r).slice()) { if (c.seen.has(e.id)) continue; c.seen.add(e.id); if (!this.hurtFoe(e, D.CLOUD.dmg, true, 'cloudstep')) { this.brand(e); const s = Math.cos(c.a) * (e.y - p.y) - Math.sin(c.a) * (e.x - p.x) < 0 ? -1 : 1; this.push(e, -Math.sin(c.a) * s, Math.cos(c.a) * s, D.CLOUD.push); } } if (!this.dashing) { this.riding = null; this.ev('landed', { x: p.x, y: p.y, a: c.a }); }
      }
      for (const q of this.pillars) { q.t += dt; if (!q.down && q.t >= q.wait) { q.down = true; for (const e of this.around(q.x, q.y, q.r).slice()) { this.pop(e, 0.05); if (!this.hurtFoe(e, D.PILLAR.dmg, true, 'pillar') && !this.strong(e)) this.slow(e, 0, D.PILLAR.stun + this.gift('daze')); } this.ev('clang', { x: q.x, y: q.y, r: q.r }); } } if (this.pillars.length) this.pillars = this.pillars.filter((q) => q.t < q.wait + 0.9);
      for (const q of this.falls) { q.t += dt; if (q.t >= q.wait) { q.out = true; this.ev('fall', { x: q.x, y: q.y, r: q.r }); for (const e of this.around(q.x, q.y, q.r).slice()) { this.pop(e, 0.05); if (!this.hurtFoe(e, D.AWAKE.spear.dmg, true, 'ult')) this.brand(e); } } } if (this.falls.length) this.falls = this.falls.filter((q) => !q.out); this.stepSeals(dt);
    }
  }, 'boy.js');
})();
