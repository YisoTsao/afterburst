/* 劈哩啪年 V3: what a card really changes, as numbers from before and after. Everything is read from the same tables and the same sums the
   rules use (D, and the getters of Sim3), with what she holds tonight already counted in; nothing here changes the night. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, one = (v) => +v.toFixed(1), two = (v) => +v.toFixed(2), deg = (a) => Math.round(a * 180 / Math.PI);
  /* Each weapon at level k + 1. h: how strong, how wide, how quick, and how many more she throws tonight. */
  const ARMS = {
    fire: (k, h) => ({ dmg: D.FIRE.dmg[k] * h.pow, n: D.FIRE.n[k] + h.star, size: D.FIRE.R[k] * h.wide, turn: D.FIRE.turn[k] * h.wait }),
    charm: (k, h) => ({ dmg: D.CHARM.dmg * h.pow, n: D.CHARM.n[k] + h.star + h.pouch, pierce: D.CHARM.pierce[k] + h.seal, every: D.CHARM.every * h.wait }),
    cracker: (k, h) => ({ dmg: D.CRACKER.dmg * h.pow, n: D.CRACKER.n[k] + h.star + h.pouch, size: D.CRACKER.r * h.wide, fuse: D.CRACKER.delay[k], every: D.CRACKER.every * h.wait }),
    coin: (k, h) => ({ dmg: D.COIN.dmg * h.pow, n: D.COIN.n[k] + h.star + h.pouch, hops: D.COIN.hops[k], every: D.COIN.every * h.wait }),
    sword: (k, h) => ({ dmg: D.SWORD.dmg * h.pow, size: D.SWORD.reach[k] * h.wide, every: D.SWORD.every[k] * h.wait }),
    lantern: (k, h) => ({ dmg: D.LANTERN.dmg * h.pow, size: D.LANTERN.r[k] * h.wide, n: D.LANTERN.max[k] + h.star, stay: D.LANTERN.life[k] }),
    dragon: (k, h) => ({ dmg: D.DRAGON.dmg * h.pow, size: D.DRAGON.w[k] * h.wide, every: D.DRAGON.every[k] * h.wait * (k >= 4 ? 0.5 : 1) }),
    bee: (k, h) => ({ dmg: D.BEE.dmg[k] * h.pow, n: D.BEE.n[k] + h.star * D.STAR.more.bee, pierce: D.BEE.pierce[k], every: D.BEE.every * h.wait }),
    fan: (k, h) => ({ dmg: D.FAN.dmg * h.pow, size: D.FAN.reach[k] * h.wide, arc: deg(D.FAN.arc[k]), every: D.FAN.every * h.wait }),
    hammer: (k, h) => ({ dmg: D.HAMMER.slamDmg * h.pow, size: D.HAMMER.slam[k] * h.wide, every: D.HAMMER.every[k] * h.wait }),
    chain: (k, h) => ({ dmg: D.CHAIN.most * h.pow, size: D.CHAIN.len[k] * h.wide, ball: D.CHAIN.r[k] * h.wide, every: D.CHAIN.every[k] * h.wait }),
    bellows: (k, h) => ({ dmg: D.BELLOWS.dmg * h.pow, size: D.BELLOWS.r[k] * h.wide, every: D.BELLOWS.every[k] * h.wait }),
    ladle: (k, h) => ({ dmg: D.LADLE.dmg[k] * h.pow, n: D.LADLE.n[k], every: D.LADLE.every[k] * h.wait })
  };
  /* What a passive moves, read off her as she stands */
  const PASSES = {
    wealth: (S) => ({ bag: one(D.BAG.coins * (1 + S.pass('wealth')) * S.mods.coin) }), wheel: (S) => ({ speed: Math.round(S.speed) }), knot: (S) => ({ reach: Math.round(S.wide * 100) + '%' }), peach: (S) => ({ life: S.p.max }), glass: (S) => ({ rest: Math.round(S.wait * 100) + '%' }),
    seal: (S) => ({ pierce: S.pass('seal') }), luck: (S) => ({ crit: Math.round(S.crit * 100) + '%' }), bell: (S) => ({ taken: Math.round((1 - Math.min(D.MAX_GUARD, S.pass('bell'))) * S.mods.hurt * 100) + '%' }), cat: (S) => ({ magnet: Math.round(S.magnet) }), pouch: (S) => ({ more: S.pass('pouch') }),
    heart: (S) => ({ dmg: Math.round(D.DRAGON.dmg * (1 + S.pass('heart'))) }), envelope: (S) => ({ mend: Math.round(S.pass('envelope') * 100) + '%' })
  };
  const TIMES = { turn: 1, every: 1, fuse: 1, stay: 1, bag: 1 }, pretty = (k, v) => (typeof v === 'string' ? v : TIMES[k] ? two(v) : Math.round(v));
  /* [{ k, from, to }]: from is null on something new, which then shows what it starts with; otherwise only what changes is listed */
  PN.gains3 = (S, c) => {
    let a = null, b; if (ARMS[c.id]) {
      const w = S.has(c.id), stars = w ? w.stars : S.stars[c.id] || 0, h = { pow: S.mods.power * (w ? S.power(w) : 1), wait: S.wait, wide: (S.turn = { stars }, S.wide), star: (stars >= 2 ? 1 : 0) + (stars >= 4 ? 1 : 0), pouch: S.pass('pouch'), seal: S.pass('seal') }; S.turn = null; b = ARMS[c.id](c.lv - 1, h); if (c.was) a = ARMS[c.id](c.was - 1, h);
    } else if (PASSES[c.id]) {
      const was = S.passives[c.id], max = S.p.max, at = (n) => { if (n) S.passives[c.id] = n; else delete S.passives[c.id]; if (c.id === 'peach') S.p.max = max + D.PASSIVES.peach.each * (n - (was || 0)); return PASSES[c.id](S); }; try { a = at(c.was); b = at(c.lv); } finally { if (was) S.passives[c.id] = was; else delete S.passives[c.id]; S.p.max = max; }
    } else return [];
    const keys = a ? Object.keys(b) : ['dmg', 'n', 'size', 'every'].filter((k) => k in b).slice(0, 3);   // three are enough to know something new by
    return keys.map((k) => ({ k, from: a ? pretty(k, a[k]) : null, to: pretty(k, b[k]) })).filter((q) => q.from !== q.to && !(q.from === null && !q.to));
  };
  /* Where her full health comes from, in the order it is added up, for the pause page: [{ k, n }], and the factors of tonight as { k, by } */
  PN.health3 = (S) => {
    const base = D.PLAYER.hp + (S.kin.hp || 0), out = [{ k: 'base', n: base }], drill = S.trained('hp1') + S.trained('hp2'), mask = D.MASKS[S.mask].hp || 0; if (drill) out.push({ k: 'drill', n: drill }); if (mask) out.push({ k: 'mask', n: mask });
    const F = D.FATES[S.fate], B = D.BOONS[S.boon], f = F ? (F.good.hp || 1) * (F.bad.hp || 1) : 1, g = B ? (B.up.hp || 1) * (B.down.hp || 1) : 1; if (f !== 1) out.push({ k: 'fate', by: f }); if (g !== 1) out.push({ k: 'boon', by: g });
    const sum = Math.round((base + drill + mask) * S.mods.hp), peach = (S.passives.peach || 0) * D.PASSIVES.peach.each; if (peach) out.push({ k: 'peach', n: peach }); const rest = S.p.max - sum - peach; if (rest) out.push({ k: 'carp', n: rest }); return out;
  };
})();
