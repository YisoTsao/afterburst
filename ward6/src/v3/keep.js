/* 劈哩啪年 V3: what makes one night differ from the last, all of it numbers. Three volumes of a street, one stick for every day,
   and blessings that cost something. Each is a set of factors on the same few quantities; they are multiplied together once,
   when the night begins. Below them, days and challenge codes. The words are in strings.js. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3;
  /* What a factor works on. All are 1 when nothing is chosen, only crit is added to.
     hers:   hp, speed, hurt (what she takes), power, wait (between shots), wide, energy, xp, coin, dash (its wait)
     lamps:  lamp (time to light three), gap (until the next three), ringHeal
     theirs: foeHp (giants and king too), foeSpeed, herd (how many), elite (how often), giant, king (their health on top) */
  const NONE = D.MODS = { hp: 1, speed: 1, hurt: 1, power: 1, wait: 1, wide: 1, energy: 1, xp: 1, coin: 1, dash: 1, lamp: 1, gap: 1, ringHeal: 1, foeHp: 1, foeSpeed: 1, herd: 1, elite: 1, giant: 1, king: 1, crit: 0 };

  /* How loud the street is. The next one opens for a street when the one before it has been cleared there. pay: what today's stick is worth there. Clearing the last volume of a street gives the title of that street. */
  D.TIERS = [
    { id: 'std', mod: {} },
    { id: 'gong', mod: { herd: 1.2, foeSpeed: 1.08, foeHp: 1.2, elite: 1.5, king: 1.25, coin: 1.4 }, pay: 1.2 },
    { id: 'blast', mod: { herd: 1.4, foeSpeed: 1.16, foeHp: 1.45, elite: 2, king: 1.5, coin: 1.9 }, pay: 1.4 }
  ];

  /* A stick a day. good and bad: what it gives and what it asks. goal: clear a street, or reach the wave. */
  const stick = (good, bad, wave) => ({ good, bad, goal: wave || 0 });
  D.FATES = {
    bright: stick({ ringHeal: 2 }, { lamp: 0.7 }), tailwind: stick({ speed: 1.15 }, { foeSpeed: 1.12 }), thunder: stick({ power: 1.2 }, { elite: 2 }), fortune: stick({ coin: 1.3 }, { hurt: 1.2 }), crowd: stick({ xp: 1.25 }, { herd: 1.3 }),
    drums: stick({ wait: 0.85 }, { giant: 1.6 }), tamer: stick({ energy: 1.5 }, { king: 1.4 }), pine: stick({ hp: 1.3 }, { speed: 0.92 }), hawk: stick({ crit: 0.15 }, { hp: 0.8 }), river: stick({ wide: 1.2 }, { wait: 1.12 }),
    swallow: stick({ dash: 0.6 }, { hurt: 1.15 }), moon: stick({ gap: 0.6 }, { foeSpeed: 1.1 }), ember: stick({ power: 1.35 }, { hp: 0.6 }, 6), snow: stick({ hurt: 0.75 }, { power: 0.88 })
  };
  D.FATE = { pay: 250 };   // the envelope for a stick come true, once a day

  /* Days played, in all and never in a row: the gift on the third, the seventh... Titles are only worn. */
  D.DAYS = [{ day: 3, coins: 150 }, { day: 7, title: 'watch' }, { day: 14, coins: 300 }, { day: 30, title: 'reunion' }];
  D.TITLES = ['watch', 'reunion', 'temple', 'market', 'river'];
  /* A weapon's three stars: so many nights with it, or so many beasts */
  D.MASTERY = [[3, 15000], [10, 60000], [25, 150000]];

  /* One of three before a night, or none. up and down always come together. */
  const pair = (up, down) => ({ up, down });
  D.BOONS = {
    ox: pair({ hp: 1.25 }, { speed: 0.95 }), tiger: pair({ power: 1.15 }, { hurt: 1.15 }), rat: pair({ coin: 1.25 }, { foeHp: 1.12 }), rabbit: pair({ speed: 1.12 }, { hp: 0.88 }), monkey: pair({ xp: 1.2 }, { herd: 1.15 }), dragon: pair({ energy: 1.4 }, { wait: 1.07 }),
    dog: pair({ lamp: 1.35 }, { foeSpeed: 1.07 }), boar: pair({ wide: 1.15 }, { xp: 0.92 }), rooster: pair({ crit: 0.1 }, { dash: 1.3 }), horse: pair({ dash: 0.6 }, { power: 0.94 }), sheep: pair({ ringHeal: 2.5 }, { hurt: 1.1 }), snake: pair({ wait: 0.9 }, { elite: 1.6 })
  };

  PN.mods3 = (o) => {
    const m = Object.assign({}, NONE), take = (from) => { for (const k in from) if (k === 'crit') m[k] += from[k]; else m[k] *= from[k]; }; take((D.TIERS[o.tier] || D.TIERS[0]).mod);
    const F = D.FATES[o.fate], B = D.BOONS[o.boon]; if (F) { take(F.good); take(F.bad); } if (B) { take(B.up); take(B.down); } return m;
  };
  /* A day is its date where the player is, as YYYY-MM-DD. ?date= in the address stands in for it, for testing. */
  PN.today3 = (now) => { const q = !now && globalThis.location && /[?&]date=(\d{4}-\d\d-\d\d)\b/.exec(location.search); if (q) return q[1]; const d = now || new Date(), two = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
  /* The same stick for everybody on a date, and never the same one two days running */
  PN.fateOf = (date) => { const [y, m, d] = date.split('-').map(Number), n = Math.round(Date.UTC(y, m - 1, d) / 864e5), keys = Object.keys(D.FATES); return keys[(n * 5 + 3) % keys.length]; };
  /* Three blessings for a night, from its own seed */
  PN.boonsOf = (seed) => { const r = PN.makeRng((seed | 0) + 77), left = Object.keys(D.BOONS), out = []; while (out.length < 3) out.push(left.splice((r() * left.length) | 0, 1)[0]); return out; };

  /* A challenge as text: which street, who, with what, against which beasts, and the score to beat. Letters and digits, with two to catch a slip. */
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', keys = (o) => Object.keys(o), LISTS = { map: () => keys(D.MAPS), who: () => keys(D.HEROES), main: () => keys(D.WEAPONS), mask: () => keys(D.MASKS), mode: () => ['std', 'endless'], fate: () => [''].concat(keys(D.FATES)), boon: () => [''].concat(keys(D.BOONS)) };
  const SIZE = { map: 8, who: 4, main: 32, mask: 8, mode: 2, tier: 8, fate: 64, boon: 64, seed: 4294967296, score: 268435456 }, check = (s) => { let h = 7; for (const c of s) h = (h * 33 + A.indexOf(c) + 1) % 1021; return A[h % 32] + A[(h >> 5) % 32]; };
  PN.makeCode3 = (o) => { let n = 1n; for (const k in SIZE) { const v = LISTS[k] ? LISTS[k]().indexOf(o[k] || (k === 'mode' ? 'std' : '')) : Math.max(0, Math.floor(o[k] || 0)); if (v < 0 || v >= SIZE[k]) return ''; n = n * BigInt(SIZE[k]) + BigInt(v); } let s = ''; for (; n; n /= 32n) s = A[Number(n % 32n)] + s; s += check(s); return 'NIAN-' + s.match(/.{1,5}/g).join('-'); };
  PN.readCode3 = (text) => {
    let s = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!s.startsWith('NIAN') || s.length > 60) return null; s = s.slice(4).replace(/O/g, '0').replace(/[IL]/g, '1'); if (s.length < 8 || [...s].some((c) => !A.includes(c)) || check(s.slice(0, -2)) !== s.slice(-2)) return null;
    let n = 0n; for (const c of s.slice(0, -2)) n = n * 32n + BigInt(A.indexOf(c)); const o = {}; for (const k of keys(SIZE).reverse()) { const v = Number(n % BigInt(SIZE[k])); n /= BigInt(SIZE[k]); if (LISTS[k]) { o[k] = LISTS[k]()[v]; if (o[k] === undefined) return null; } else o[k] = v; } if (n !== 1n || !D.TIERS[o.tier] || D.WEAPONS[o.main].sub || (D.WEAPONS[o.main].hero || 'girl') !== o.who) return null; return o;
  };
})();
