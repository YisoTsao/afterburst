/* 劈哩啪年 V3: the spells (法術), and the ultimates in three stages. Numbers and rules.
   What she set out with decides her school, and each school has spells of its own. Nothing is chosen and nothing is pressed:
   a spell is learned the moment the hero reaches its level in the night, and from then on it goes off by itself, each on its own clock:
     鳳火 fire     the sparkler   Lv3 火樹銀花   Lv6 流星雨     Lv9 鳳凰展翅    ultimate 鳳舞九天
     雷符 thunder  the talisman   Lv3 五雷符     Lv6 八卦陣     Lv9 萬符齊飛    ultimate 天雷敕令
     喚龍 loong    the spear      Lv3 水龍捲     Lv6 鎮海冰封   Lv9 神龍擺尾    ultimate 龍騰四海, at last the nine
   Spells draw on a source of chance of their own, so the cards and the chests of a seed stay what they were. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { TAU } = PN;

  /* cd: seconds between two casts. dmg and the rest as the weapons have them. lead: how long something is seen coming down before it lands. */
  D.SPELLS = {
    fire: [
      { id: 's_tree', lv: 3, cd: 7.5, n: 3, r: 54, dmg: 30, gap: 0.14, lead: 0.3, range: 270, burn: 8 },
      { id: 's_meteor', lv: 6, cd: 11, n: 9, r: 50, dmg: 44, gap: 0.13, lead: 0.5, burn: 8 },
      { id: 's_phoenix', lv: 9, cd: 15, w: 130, len: 620, dmg: 84, time: 0.95, back: 200, burn: 10 }
    ],
    thunder: [
      { id: 's_five', lv: 3, cd: 6.5, n: 5, r: 44, dmg: 32, gap: 0.09, range: 280, stun: 0.5 },
      { id: 's_bagua', lv: 6, cd: 12, r: 118, dmg: 13, tick: 0.4, life: 4, slow: 0.45 },
      { id: 's_scroll', lv: 9, range: 320, cd: 15, n: 24, gap: 0.035, dmg: 36, pierce: 4, speed: 330, life: 1, r: 9 }
    ],
    loong: [
      { id: 's_spout', lv: 3, cd: 8.5, n: 2, r: 48, dmg: 12, tick: 0.3, life: 2.8, speed: 95, pull: 70, range: 280 },
      { id: 's_frost', lv: 6, cd: 11, r: 138, dmg: 38, stun: 1.5 },
      { id: 's_tail', lv: 9, cd: 15, w: 130, len: 620, dmg: 90, time: 1, back: 230 }
    ]
  };
  D.SCHOOLS = ['fire', 'charm', 'spear'];   // the weapons that have one
  /* stages: the hero's level at which the ultimate grows; once the weapon has wakened it is at its third stage whatever the level.
     grow: how much stronger a spell gets with each level past its own. shield: seconds of safety while an ultimate goes off. */
  D.SPELL = { stages: [1, 6, 14], grow: 0.06, most: 2.2, shield: 1.1, first: 0.8 };
  /* core: the blow around the hero. rings: one circle of blows after another, each from a stage on. last: the end of the third stage. */
  D.GRAND = {
    fire: {
      reach: 300, core: { r: 125, dmg: 130 }, last: { r: 420, dmg: 240, at: 2.15 }, fires: 10,
      rings: [{ from: 1, n: 6, R: 155, r: 82, dmg: 110, at: 0.2, gap: 0.06 }, { from: 2, n: 14, R: 235, r: 72, dmg: 100, at: 0.75, gap: 0.055, k: 'wing' }, { from: 3, n: 10, R: 335, r: 92, dmg: 130, at: 1.5, gap: 0.05 }]
    },
    thunder: { reach: 420, core: { r: 130, dmg: 130 }, n: [14, 22, 30], r: 64, dmg: 130, gap: [0.065, 0.055, 0.05], at: 0.25, range: 430, stun: [0, 0.8, 1], last: { r: 390, dmg: 280, at: 2.15 } },
    loong: { reach: 320, core: { r: 130, dmg: 130 }, ways: [4, 8, 8], len: 430, w: 92, dmg: 150, time: 0.8, tide: { from: 2, r: 270, dmg: 90, at: 0.55 }, last: { r: 410, dmg: 220, at: 1.95 } }
  };
  Object.assign(D.AWAKE.spear, { R: 190, r: 110, dmg: 170, gap: 0.1, wait: 0.35, at: 0.55 });

  PN.schoolOf = (who, main) => (who === 'boy' ? 'loong' : main === 'charm' ? 'thunder' : 'fire'); PN.grandIcon = (school) => (school === 'loong' ? 'dragons' : 'u_' + school);

  PN.mix3({
    /* ---- learning ---- */
    initSpells(opt) { this.rngSpell = PN.makeRng(this.seed * 53 + 11); this.strikes = []; this.spouts = []; this.bagua = null; this.spellCd = {}; this.learned = 0; this.casts = {}; this.noSpells = opt.noSpells !== undefined ? opt.noSpells : !!opt.empty; },
    /* Whoever plays with a weapon that is no school's own keeps to the fire */
    get school() { return PN.schoolOf(this.who, this.main.id); },
    get spellbook() { return D.SPELLS[this.school]; },
    knows(T) { return this.level >= T.lv; },
    get ultStage() { return this.main.awake ? 3 : D.SPELL.stages.filter((l) => this.level >= l).length; },
    spellWait(T) { return T.cd * this.wait; },
    might(T) { return Math.min(D.SPELL.most, 1 + D.SPELL.grow * Math.max(0, this.level - T.lv)) * (this.luck.table ? 1 + D.LUCK.table * this.weapons.length : 1) * (1 + this.gift('powder')); },

    stepSpells(dt) {
      if (this.strikes.length) this.stepStrikes(); if (this.spouts.length) this.stepSpouts(dt); if (this.bagua) this.stepBagua(dt); if (this.noSpells) return;
      const B = this.spellbook; while (this.learned < B.length && this.knows(B[this.learned])) { const T = B[this.learned++]; this.spellCd[T.id] = D.SPELL.first; this.ev('learn', { id: T.id, n: this.learned, x: this.p.x, y: this.p.y }); }
      for (let i = 0; i < this.learned; i++) { const T = B[i]; if ((this.spellCd[T.id] -= dt) > 0) continue; this.spellCd[T.id] = this.castSpell(T.id) ? this.spellWait(T) : 0; }
    },
    /* Goes off if there is anybody to hit; says whether it did */
    castSpell(id, weak) {
      const T = this.spellbook.find((q) => q.id === id), p = this.p; if (!T || !this.nearest(T.range || T.r || 340)) return false; const k = this.might(T) * (weak || 1), W = this.wide * (1 + this.gift('sleeve')); this.casts[id] = (this.casts[id] || 0) + 1;
      const e = { id, x: p.x, y: p.y }; if (!this[id](T, k, W, e)) return false; this.ev('spell', e); if (!weak && this.perk('double')) this.after(D.PERK.double.wait, () => this.castSpell(id, D.PERK.double.k)); return true;
    },
    /* One blow to come: at seconds from now. lead: it is announced so long before, for something falling to be seen. pick: where it lands is chosen only when it does. */
    comes(at, o) { o.at = this.t + at + (o.lead || 0); this.strikes.push(o); },
    /* A crowded place that is not one of `took` already, or anywhere near her */
    crowdSpot(range, took, apart) {
      const r = this.rngSpell, L = this.packed(range).filter((c) => took.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > apart)), p = this.p; let x, y; if (L.length) { const c = L[Math.min(L.length - 1, Math.floor(r() * r() * L.length))]; x = c.x; y = c.y; } else { const a = r() * TAU, d = (0.25 + 0.75 * r()) * Math.min(range, 240); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; } const o = { x, y }; took.push(o); return o;
    },
    stepStrikes() {
      const now = []; let n = 0; for (const q of this.strikes) { if (q.lead && !q.told && this.t >= q.at - q.lead) { q.told = true; this.ev('spellaim', { k: q.k, x: q.x, y: q.y, r: q.r, wait: q.lead }); } if (q.at <= this.t) now.push(q); else this.strikes[n++] = q; } this.strikes.length = n;
      for (const q of now) this.strike3(q);
    },
    strike3(q) {
      if (q.pick) Object.assign(q, this.crowdSpot(q.pick, q.took, q.r * 1.1)); this.ev('spellhit', { k: q.k, x: q.x, y: q.y, r: q.r, i: q.i || 0, by: q.by, last: q.last });
      for (const e of this.around(q.x, q.y, q.r).slice()) { if (q.pop) this.pop(e, 0.05); if (this.hurtFoe(e, q.dmg, true, q.by)) continue; if (q.burn) this.ignite(e, q.burn, 2, q.by); if (q.brand) this.brand(e); if (q.push) this.push(e, e.x - q.x, e.y - q.y, q.push); if (q.stun && !this.strong(e)) this.slow(e, 0, q.stun); }
    },

    /* ---- 鳳火 ---- */
    s_tree(T, k, W) { const took = []; for (let i = 0; i < T.n; i++) { const c = this.crowdSpot(T.range, took, 90); this.comes(i * T.gap, { k: 'tree', x: c.x, y: c.y, r: T.r * W, dmg: T.dmg * k, by: T.id, burn: T.burn * k, lead: T.lead, i }); } return true; },
    s_meteor(T, k, W) { const took = [], far = Math.min(430, Math.max(this.view.w, this.view.h)); for (let i = 0; i < T.n; i++) { const c = this.crowdSpot(far, took, 60); this.comes(i * T.gap, { k: 'meteor', x: c.x, y: c.y, r: T.r * W, dmg: T.dmg * k, by: T.id, burn: T.burn * k, lead: T.lead, i }); } return true; },
    s_phoenix(T, k, W, e) { return this.flyOver('phoenix', T, k, W, e); },
    /* From behind her, over her and on through the fullest place */
    flyOver(kind, T, k, W, e) { const p = this.p, c = this.packed(460)[0]; if (!c) return false; const a = this.aimAt(c.x, c.y); e.a = a; this.travel({ kind, x: p.x - Math.cos(a) * T.back, y: p.y - Math.sin(a) * T.back, a, len: T.len, w: T.w * W, dmg: T.dmg * k, time: T.time, burn: T.burn ? T.burn * k : 0, by: T.id, mark: kind === 'loong' }); return true; },

    /* ---- 雷符 ---- */
    s_five(T, k, W) { const took = []; for (let i = 0; i < T.n; i++) this.comes(i * T.gap, { k: 'bolt', pick: T.range, took, r: T.r * W, dmg: T.dmg * k, by: T.id, stun: T.stun, i }); return true; },
    s_bagua(T, k, W, e) { if (this.bagua && this.bagua.dmg > T.dmg * k) { this.bagua.life += T.life * D.PERK.double.k; e.r = this.bagua.r; return true; } this.bagua = { t: 0, tk: 0, r: T.r * W, dmg: T.dmg * k, life: T.life, tick: T.tick, slow: T.slow }; e.r = this.bagua.r; return true; },
    stepBagua(dt) { const q = this.bagua, p = this.p; q.t += dt; if (q.t >= q.life) { this.bagua = null; return; } if ((q.tk -= dt) > 0) return; q.tk += q.tick; for (const e of this.around(p.x, p.y, q.r).slice()) { this.slow(e, q.slow, q.tick + 0.1); this.hurtFoe(e, q.dmg, false, 's_bagua'); } },
    s_scroll(T, k, W) { const z = this.rngSpell() * TAU; for (let i = 0; i < T.n; i++) this.after(i * T.gap, () => this.shoot('charm', this.p.x, this.p.y, z + i / T.n * TAU * 2, T.speed, T.life, T.dmg * k, T.pierce, T.r * W, 's_scroll')); return true; },

    /* ---- 喚龍 ---- */
    s_spout(T, k, W) { const took = [], p = this.p; for (let i = 0; i < T.n; i++) { const c = this.crowdSpot(T.range, took, 100), a = Math.atan2(c.y - p.y, c.x - p.x) + (i ? 0.5 : -0.5); this.spouts.push({ x: p.x + Math.cos(a) * 40, y: p.y + Math.sin(a) * 40, tx: c.x, ty: c.y, t: 0, tk: 0, r: T.r * W, dmg: T.dmg * k, T, seed: this.rngSpell() }); } return true; },
    stepSpouts(dt) {
      for (const q of this.spouts) {
        const T = q.T; q.t += dt; const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy), s = T.speed * dt * (d > 160 ? 2 : 1); if (d > s) { q.x += dx / d * s; q.y += dy / d * s; } else { const c = this.packed(420).find((c) => Math.hypot(c.x - q.x, c.y - q.y) > 40); if (c) { q.tx = c.x; q.ty = c.y; } }
        for (const e of this.around(q.x, q.y, q.r * 1.7)) { if (e.still || this.strong(e)) continue; const ex = q.x - e.x, ey = q.y - e.y, l = Math.hypot(ex, ey); if (l > 8) { e.x += ex / l * T.pull * dt; e.y += ey / l * T.pull * dt; } }
        if ((q.tk -= dt) <= 0) { q.tk += T.tick; for (const e of this.around(q.x, q.y, q.r).slice()) if (!this.hurtFoe(e, q.dmg, false, T.id)) this.brand(e); }
      }
      this.spouts = this.spouts.filter((q) => q.t < q.T.life);
    },
    s_frost(T, k, W, e) { const p = this.p; e.r = T.r * W; this.comes(0.12, { k: 'frost', x: p.x, y: p.y, r: T.r * W, dmg: T.dmg * k, by: T.id, stun: T.stun, brand: true }); return true; },
    s_tail(T, k, W, e) { return this.flyOver('loong', T, k, W, e); },

    /* ---- the ultimates ---- */
    grand() {
      const p = this.p, s = this.school, G = D.GRAND[s], n = this.ultStage, W = this.wide, by = 'ult', x = p.x, y = p.y; if (!this.nearest(G.reach)) return false; this.spendUlt(); p.inv = Math.max(p.inv, D.SPELL.shield);
      this.ev(s === 'loong' ? 'dragons' : 'ult', { x, y, r: (n > 2 ? G.last.r : n > 1 ? 300 : 235) * W, id: this.main.id, stage: n, school: s, awake: n > 2, a: this.rngSpell() * TAU }); this.comes(0, { k: 'core', x, y, r: G.core.r * W, dmg: G.core.dmg, by, push: 30, brand: s === 'loong' });
      if (s === 'fire') for (const q of G.rings) { if (n < q.from) continue; for (let i = 0; i < q.n; i++) { const a = i / q.n * TAU - Math.PI / 2; this.comes(q.at + i * q.gap, { k: q.k || 'shell', x: x + Math.cos(a) * q.R * W, y: y + Math.sin(a) * q.R * W, r: q.r * W, dmg: q.dmg, by, burn: 10, i }); } }
      else if (s === 'thunder') { const took = []; for (let i = 0; i < G.n[n - 1]; i++) { if (i % 7 === 0) this.after(G.at + i * G.gap[n - 1], () => { took.length = 0; }); this.comes(G.at + i * G.gap[n - 1], { k: 'bolt', pick: G.range, took, r: G.r * W, dmg: G.dmg, by, stun: G.stun[n - 1], i }); } }
      else this.fourSeas(G, n, x, y, W);
      if (n > 2) { this.comes(G.last.at, { k: 'last', x, y, r: G.last.r * W, dmg: G.last.dmg, by, burn: s === 'fire' ? 12 : 0, stun: s === 'thunder' ? 1.2 : 0, pop: s === 'loong', push: 20, last: true }); if (G.fires) this.after(G.last.at, () => { for (let i = 0; i < G.fires; i++) { const a = i * 2.4, d = 60 + 250 * Math.sqrt(i / G.fires); this.patches.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, t: 0, r: 30 * W, by }); } }); } return true;
    },
    /* Dragons outward from him, every way; whoever they cross is sealed, and the seals go off behind them */
    fourSeas(G, n, x, y, W) {
      const A = D.AWAKE.spear, m = G.ways[n - 1]; for (let i = 0; i < m; i++) { const late = i % 2 && m > 4 ? 0.22 : 0, a = (i + (m > 4 ? 0 : 0.5)) / m * TAU; this.after(0.05 + late, () => this.travel({ kind: 'loong', x, y, a, len: G.len * (late ? 0.86 : 1), w: G.w * W, dmg: G.dmg, time: G.time, by: 'ult', mark: true })); }
      if (n >= G.tide.from) this.comes(G.tide.at, { k: 'tide', x, y, r: G.tide.r * W, dmg: G.tide.dmg, by: 'ult', brand: true });
      if (n > 2) for (let i = 0; i <= A.n; i++) { const a = i / A.n * TAU - Math.PI / 2, d = i < A.n ? A.R : 0; this.falls.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: A.r * W, t: -A.at - i * A.gap, wait: A.wait, i }); }
      for (const at of [0.45, 1, 1.5]) this.after(at, () => { for (const e of this.foes) if (!e.dead && e.mark > this.t) this.pop(e, Math.hypot(e.x - this.p.x, e.y - this.p.y) * 0.0012); });
    }
  }, 'spells.js');
})();
