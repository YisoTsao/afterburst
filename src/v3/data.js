/* 劈哩啪年 V3, 牽燈引獸: every number of the rules. Distances are units (the short side of the picture is 540),
   times are seconds. The values are the spec's; what the spec leaves open is marked "ours". */
(function () {
  'use strict';
  const PN = globalThis.PN;
  const D = PN.D3 = {};

  D.SHORT = 540;                          // how many units the short side of the screen shows
  D.VIEW = { w: 480, h: 270 };            // half of what a 16:9 screen shows; the page tells the rules the real one
  D.YARD = { w: 900, h: 600 };            // half sizes of the yard she can walk
  D.PLAYER = { r: 10, speed: 145, hp: 75, inv: 0.65 };
  /* The price of standing still, ours. Inside a circle of `r` for `grace` seconds, the beasts start to press: over the next `grow`
     seconds their pace rises by `speed` and their bite by `hit`. One step out of the circle and it is gone. tests/v3idle.js measures it. */
  D.REST = { r: 46, lure: 95, grace: 4, grow: 12, speed: 0.5, hit: 0.75 };
  /* A first street, until it has been cleared once: what beasts take from her in the first waves is this share of the usual,
     and the crowd leans on her no harder than `rest` when she stands still */
  D.NOVICE = { map: 'temple', waves: 2, hurt: 0.5, rest: 0.4 };
  D.MAX_FOES = 750;
  /* The tide. least: how many stand on the street in each wave at the very least; whoever clears faster is sent more, up to `rate` a second.
     A number stands for the middle of its wave, and between two middles the tide climbs in a straight line, so no wave starts with a wall
     of beasts (Idris asked for it before the first giant). part: what a beast sent this way is worth, so that a fast hand gets a fuller
     street and not a card every few seconds. */
  D.CROWD = { least: [110, 200, 300, 420, 540, 650, 500], rate: [14, 26, 40, 55, 70, 80, 40], part: 0.35, start: 0.7 };
  /* The two moves that go off by themselves: how many beasts have to stand within how far of her */
  D.AUTO = { cannon: { n: 5, r: 120 }, vortex: { n: 9, r: 160 } };
  /* Chests. at: when in a wave a beast carrying one walks in, hp: on top of an elite's. small, big (a giant's): how many things
     she holds go up when it opens, `step` levels each. It opens by itself and never stops the night. */
  D.CHEST = { at: [10, 28], hp: 2.5, small: 1, big: 2, wait: 0.5, speed: 520, coins: 25 };
  /* Slips of experience, see gems.js. r: the magnet, 90 points of an 800 by 450 screen (Idris's number, provisional; the lucky cat adds 40 a level).
     most: how many lie about at once, fold: how close another has to be to take a new one in. sizes: worth this much it is middling, large. elite: an elite's is always large.
     hop: how far it jumps, wait: before it can be drawn in. back: it steps away first, then pull speeds it up to top. eat: how near is there. run: so long without one ends a run. */
  D.GEM = { r: 108, most: 320, fold: 46, sizes: [1.5, 6], hop: 13, wait: 0.22, back: -120, pull: 1900, top: 860, eat: 12, run: 0.5 };
  /* A present before the first giant of the night: so many seconds ahead of it a chest falls beside her and opens by itself, `n` things
     she holds go up two levels (an evolution that is ready goes first). Provisional, for Idris's "one clear moment of growing stronger". */
  D.GIFT = { before: 12, n: 1, away: 150 };
  D.SPAWN = { far: 210, lane: 60, edge: 26 };

  /* How a crowd keeps its shape. wide: from far away they head for places this far apart beside her, which closes over `over` units down to `near`.
     part, room: how hard and how far at most two that touch make room for each other in a step. gate, turns, cross: how broad a wave comes in. */
  D.FRONT = { near: 110, near2: 110 * 110, over: 200, wide: 200, part: 4, room: 2.4, gate: 230, turns: 110, cross: 100, file: 85 };
  /* hit: 8, 8 and 15 until she had to walk to her experience, which brings her into their teeth more often */
  D.FOES = {
    nian: { r: 8, speed: 32, hit: 7, hp: 1, score: 10, xp: 1, knock: 1, energy: 0.2 },
    quick: { r: 8, speed: 58, hit: 7, hp: 1, score: 15, xp: 1, knock: 1, energy: 0.2 },
    elite: { r: 16, speed: 26, hit: 13, hp: 6, score: 100, xp: 5, knock: 0.5, energy: 2 },
    giant: { r: 28, speed: 30, hit: 15, hp: 1, score: 1000, xp: 40, knock: 0, energy: 2 },                  // size and pace: ours
    king: { r: 60, rx: 62, ry: 30, speed: 0, hit: 15, hp: 1, score: 5000, xp: 100, knock: 0, energy: 2 }     // rx, ry: the ellipse under his feet. Contact: ours
  };
  D.HP_UP = 8;                            // the spec says 3; see `herd` below and docs/V3_SPEC.md
  D.foeHp = (wave) => 12 + D.HP_UP * (wave - 1);

  /* The three giants, each harder than the one before. pace: of D.FOES.giant.speed (the first one is slower and softer since Idris's pass, provisional). rest: the lion's wait between charges is ours; the others' beats are the spec's. */
  D.GIANTS = {
    lion: { hp: 380, pace: 0.8, first: 2.2, every: 4, wait: 1, len: 260, w: 54, dmg: 15, run: 0.38 },
    drum: { hp: 1100, pace: 1, first: 2.5, every: 5, wait: 1.2, r: 120, r0: 58, gap: 75 * Math.PI / 180, dmg: 15 },   // hollow: r0 is ours
    wind: { hp: 1900, pace: 1.1, first: 2.5, every: 6, wait: 1, r: 40, n: 3, beat: 0.5, dmg: 15 },
    stay: 30, flee: 190
  };
  D.KING = {
    hp: 6000, first: 1.6, walk: 26, run: 120, claws: { w: 48, len: 350, gap: 70, wait: 1, dmg: 20, rest: 2 }, slam: { r: 95, wait: 1.2, dmg: 25, rest: 3, far: 150 },
    charge: { len: 250, w: 80, wait: 1.2, dmg: 20, run: 0.4, rest: 2 }, up: 5, upEvery: 20, upMost: 20,
    /* One more for each street. temple: a hollow ring like the drum's. market: stalls that come down one after another. river: three roads of water. */
    own: { temple: { r0: 84, r: 205, gap: 80 * Math.PI / 180, wait: 1.3, dmg: 18, rest: 2.4 }, market: { n: 5, r: 38, far: 110, beat: 0.28, wait: 1.1, dmg: 16, rest: 2.6 }, river: { n: 3, fan: 0.5, len: 300, w: 46, wait: 1.2, dmg: 16, rest: 2.4 } }
  };

  /* rate: how many a second for the whole minute. shape: how they come, see Sim3.place(). giant: who comes at its half */
  /* herd (ours): how many beasts one place in the spec's quota brings. With 1, bots won every run almost unhurt, never more
     than about 200 beasts were alive, and a closed triangle caught less than one of them. Each beast of a herd is worth its
     share of one, so levels, energy and coins keep the spec's pace. See docs/V3_SPEC.md. */
  D.ELITE_EVERY = 25;
  D.WAVES = [
    { rate: 4, herd: 2, quick: 0, shape: 'gate' },
    { rate: 6, herd: 3, quick: 0, shape: 'both', giant: 'lion' },
    { rate: 8, herd: 4, quick: 0.1, shape: 'turns' },
    { rate: 10, herd: 5, quick: 0, shape: 'arc', giant: 'drum' },
    { rate: 12, herd: 6, quick: 0.15, shape: 'cross' },
    { rate: 14, herd: 7, quick: 0, shape: 'tide', giant: 'wind' },
    { rate: 5, herd: 8, quick: 0, shape: 'both', king: true }
  ];
  /* How long a night is. This one number sets it: six waves and a king who gets a wave and a half. The spec's own clock was
     a minute a wave (7.5 here). Experience grows by what the waves lose, so she reaches the king as strong either way. */
  D.pace = (minutes) => { D.MINUTES = minutes; D.WAVE_T = minutes * 8; D.GAIN = 60 / D.WAVE_T; D.KING.late = 8 * D.WAVE_T; D.QUOTA = D.WAVES.slice(0, 6).reduce((s, w) => s + w.rate * D.WAVE_T, 0); };
  D.pace(5);
  D.ENDLESS = { hp: 1.12, speed: 1.05, top: 75, king: 3 };   // speed per wave: ours, the ceiling is the spec's

  /* Three lamps, any order: a bonus that comes at set times and may be left alone. at: seconds into the night, again: in the endless run.
     time: how long they stand. many: with that many beasts in the ring a chest falls. side, area, walk: what a good triangle is. hold: how fast a small beast still walks inside the dashed ring. */
  D.LAMP = {
    r: 28, at: [50, 115, 180], again: 65, time: 18, side: [150, 330], area: 12000, walk: 1100, tries: 20, pick: 5, near: 60,
    rope: 16, hold: 0.3, slow: 0.7, slowT: 1.5, slowEvery: 1, cut: { nian: 1, quick: 1, elite: 0.6, giant: 0.15, king: 0.08 },
    xp: 20, energy: 15, many: 12, heal: 10, shield: 1.5, score: 20, spark: 0.45, last: 5
  };

  /* Three streets. solids: boxes nobody walks through (x, y: the middle; w, h: whole sizes). safe: open triangles checked beforehand. */
  const box = (kind, x, y, w, h) => ({ kind, x, y, w, h });
  const stalls = []; for (const y of [-215, 0, 215]) for (let i = -2; i <= 2; i++) stalls.push(box('stall', i * 320, y, 200, 62));     // 120 between stalls, lanes 153 wide
  D.MAPS = {
    temple: { hp: 1, look: 0, start: [0, 60], solids: [], safe: [[[-140, -80], [140, -80], [0, 150]], [[-560, -60], [-300, -100], [-420, 130]], [[300, -100], [560, -60], [420, 130]], [[-130, 260], [130, 260], [0, 460]], [[-130, -300], [130, -300], [0, -480]]] },
    market: { hp: 1.15, look: 1, need: 'temple', start: [0, 108], solids: stalls, safe: [[[-160, 330], [160, 330], [0, 500]], [[-160, -330], [160, -330], [0, -500]], [[-560, 330], [-300, 330], [-430, 500]], [[300, 330], [560, 330], [430, 500]], [[-560, -330], [-300, -330], [-430, -500]], [[300, -330], [560, -330], [430, -500]], [[-160, 60], [140, 60], [0, 160]], [[-160, -160], [140, -160], [0, -60]]] },
    river: { hp: 1.3, look: 2, need: 'market', start: [0, 220], solids: [box('water', -745, 0, 310, 150), box('water', -260, 0, 380, 150), box('water', 260, 0, 380, 150), box('water', 745, 0, 310, 150)], bridges: [-520, 0, 520], safe: [[[-140, 150], [140, 150], [0, 360]], [[-140, -150], [140, -150], [0, -360]], [[-620, 150], [-360, 170], [-490, 380]], [[360, 170], [620, 150], [490, 380]], [[-620, -150], [-360, -170], [-490, -380]], [[360, -170], [620, -150], [490, -380]]] }
  };

  /* What she wears on her head: chosen before a run, earned by clearing a street */
  D.MASKS = {
    red: { color: 'red' },
    blue: { need: 'temple', speed: 0.1, hp: -10, color: 'blue' },
    gold: { need: 'market', chest: 1, speed: -0.08, color: 'gold' }
  };

  /* How often a night stops for a card. step: how many levels of a thing one card gives. With the spec's step of 1 a
     five-minute night stopped every eight seconds; with 2 there are about half as many levels, each worth two of the old ones, so
     what she has by the time the king comes is the same. The first still comes about fifteen seconds in.
     BREATH: the least time to play between two stops; whatever comes due sooner waits and is asked together. */
  D.climb = (step) => {
    const two = step > 1; D.STEP = step; D.BREATH = two ? 12 : 0; D.need = two ? (lv) => 1.4 * (lv < 2 ? 42 : 48 + 20 * lv) : (lv) => 40 + 6 * (lv - 1);
    D.EVOLVE = two ? 6 : 10; D.WAKE = two ? 11 : 20;     // her level for a branch, and for the ultimate to wake
    D.SLOTS = two ? [1, 4, 6, 8] : [5, 10, 15, 20]; D.EARLY = two ? 3 : 4;     // her level for each further weapon; up to which level her own weapon is always offered
  };
  D.climb(2);

  D.HOLD = { first: 3, most: 5 };        // how many weapons there is room for: on the first night, and once both further places are open

  /* The talismans. Two of them she can set out with (D.STARTERS), the rest she finds on the way, and those are just as strong. lines[i] is what level i + 1 brings.
     branch: chosen once, at level 10 with a full weapon. fuse: once branched and holding its recipe. wake: from level 20 once fused. */
  D.WEAPONS = {
    fire: { recipe: 'wheel' },
    charm: { recipe: 'seal' },
    cracker: { recipe: 'pouch' },
    coin: { recipe: 'wealth' },
    sword: { recipe: 'luck' },
    lantern: { recipe: 'knot' },
    dragon: { recipe: 'heart' },
    bee: { sub: true },
    fan: { recipe: 'glass' }   // his spear joins them in boy.js
  };
  D.FIRE = { n: [3, 3, 4, 4, 4], turn: [1.8, 1.8, 1.8, 1.2, 1.2], R: [74, 82, 82, 82, 82], far: 110, swing: 3, r: 12, dmg: [20, 30, 30, 30, 30], again: 0.36, burn: 6, burnT: 2, nudge: 5, star: { n: [1, 1, 2, 2, 3], every: 1, range: 280, speed: 380, dmg: 30, r: 6 }, shove: 12, patch: { every: 0.4, life: 2, r: 22, dps: 12 }, pull: 20, pullR: 80 };
  D.CHARM = { n: [1, 3, 3, 5, 5], every: 0.55, dmg: 21, fan: 12 * Math.PI / 180, pierce: [0, 0, 2, 2, 2], speed: 300, life: 1.4, split: 8, r: 5, rain: 8, gain: 0.08, most: 0.4 };
  D.CRACKER = { n: [1, 2, 2, 2, 2], every: 1.3, range: 200, delay: [0.55, 0.55, 0.55, 0.3, 0.3], r: 48, dmg: 24, frags: 4, frag: 6, chance: 0.2, r2: 32, dmg2: 13, chanceA: 0.4, big: { r: 88, dmg: 100 }, mini: { n: 3, dmg: 13 } };
  D.COIN = { n: [1, 1, 2, 2, 2], hops: [3, 5, 5, 5, 5], every: 0.7, dmg: 24, near: 90, range: 300, speed: 420, gain: 0.1, most: 0.5, back: 10, r: 8, dmgA: 34, moreB: 2 };
  D.SWORD = { every: [0.7, 0.7, 0.7, 0.5, 0.5], reach: [78, 98, 98, 98, 98], arc: 100 * Math.PI / 180, dmg: 38, back: 14, wave: 40, waveR: 16, speed: 420, life: 0.7, pierce: 3, timesA: 1.6, six: 24, fan: 0.21 };
  D.LANTERN = { every: 2.4, life: [6, 6, 6, 9, 9], max: [2, 2, 2, 3, 3], r: [60, 75, 75, 75, 75], tick: 0.5, dmg: 17, slow: 0.8, link: 180, linkW: 12, linkDps: 32, guard: 0.15, pull: 12 };
  D.DRAGON = { every: [1.25, 1.25, 1.25, 0.95, 0.95], w: [36, 46, 46, 46, 46], len: 200, more: 100, range: 300, dmg: 30, back: 15, time: 0.5, burn: 8, burnT: 3, orbit: { R: 55, r: 15, turn: 1.6, again: 0.5, dmg: 12 } };
  D.BEE = { n: [3, 5, 5, 7, 7], dmg: [10, 10, 14, 14, 18], every: 1.4, arc: 45 * Math.PI / 180, pierce: [0, 0, 0, 0, 1], speed: 300, life: 1.4, r: 6, range: 420 };
  D.FAN = { every: 1, arc: [90, 120, 120, 120, 120].map((a) => a * Math.PI / 180), reach: [125, 125, 155, 155, 155], dmg: 26, push: 32, blade: 20, gust: { r: 44, life: 2, long: 3, dps: 26 } };
  D.AWAKE = { cracker: { n: 5, r: 70, dmg: 80, gap: 0.3 }, coin: { n: 8, len: 250, w: 36, dmg: 80, time: 0.9 }, sword: { n: 8, r: 42, dmg: 50, gap: 0.1, spread: 60 }, lantern: { dmg: 150, slow: 0.5, time: 2 }, dragon: { w: 120, len: 760, dmg: 170, time: 1.3 }, fan: { reach: 280, dmg: 240, push: 60 } };
  /* Stars, bought for good: one wider reach, two and four one more at a time, three evolves a level sooner, five shines.
     more: where one more would be too little. half: how strong the extra slash and gust are. */
  D.STAR = { cost: [200, 400, 700, 1000, 1300], reach: 1.15, ripe: 4, more: { bee: 2 }, wave: 16, blade: 14, stay: 3, fan: 0.42 };
  D.STARRED = ['fire', 'charm', 'spear', 'cracker', 'coin', 'sword', 'lantern', 'dragon', 'bee', 'fan'];

  /* each: what one level gives. fits: main or helper weapons it works with; without it, any. */
  D.PASSIVES = {
    wealth: { each: 0.1, unit: '%' },
    wheel: { each: 0.08, unit: '%' },
    knot: { each: 0.1, unit: '%' },
    peach: { each: 15, unit: '' },
    glass: { each: 0.09, unit: '%', minus: true },
    seal: { each: 1, fits: ['charm', 'sword'] },
    luck: { each: 0.05, unit: '%' },
    bell: { each: 0.06, unit: '%', minus: true },
    cat: { each: 40, unit: '' },
    pouch: { each: 1, fits: ['charm', 'cracker', 'coin'] },
    heart: { each: 0.15, unit: '%', fits: ['dragon'] },
    envelope: { each: 0.01, unit: '%' }
  };
  D.PASSIVE_MAX = 3; D.PASSIVE_SLOTS = 6;
  D.CRIT = { rate: 0.05, times: 1.5 }; D.MAX_GUARD = 0.5; D.MIN_WAIT = 0.6;
  D.DRAW = { main: 35, sub: 25, passive: 40, half: 0.5, again: 3, bans: 2 };
  D.FILL = { heal: { n: 20 }, cash: { n: 30 }, energy: { n: 25 } };

  D.DASH = { cd: 3, len: 95, time: 0.16, inv: 0.25 };
  D.CANNON = { cd: 6, len: 220, w: 60, dmg: 60, push: 60 };
  D.VORTEX = { cd: 12, range: 160, r: 85, time: 2, pull: 55 };
  D.ULT = { cost: 100, idle: 2 };   // how hard and how far: D.GRAND in spells.js
  D.BAG = { every: 20, coins: 3.6, r: 60, life: 10 };
  D.ACTIVE = { max: 3, dash: { each: 12 }, vortex: { each: 10 }, cannon: { each: 15 }, ult: { each: -5 } };
  /* What she can set out with: two, and no more (Yiso, 2027-01-02). Everything else is found on the cards of a night, once it has opened. */
  D.STARTERS = ['fire', 'charm'];
  D.STREAK = 2; D.MILESTONES = [50, 100, 200, 300, 500, 800, 1200, 2000];

  // Readability budget, seconds and picture units.
  D.READ = { bucket: 0.3, large: 100, mobile: 6, desktop: 10, haloX: 38, haloY: 13, segments: 32, small: 0.71, hero: 48, show: 44, home: 0.86 };   // hero: the least height of a hero on the screen in points, show: of the girl on the opening page, home: her least scale there (1.12 in the night), so that she is not larger than the boy beside her name. On a phone the beasts are 23 tall, so 48 is twice a beast; on a computer she is 1.7 times one.
  // Ring afterglow in 60 Hz simulation ticks. Presentation never consumes gameplay RNG.
  D.LINK = {
    // Timers in ticks. Damage is scaled by the equipped weapon at the point of impact.
    mobile: ['nian','quick','elite'], labelTicks:60, flashTicks:14,
    root:120, eliteRoot:60, maxSeals:4, sealBoost:0.05,
    cache:8, gap:5, blast:1.3,
    slam:30, pull:50, shock:24, cool:120,
    coins:12, coinHit:48, coinRange:160,
    bladeWidth:26, blade:48, shove:30, lightScale:1.4, lightGap:36, lightHit:20,
    halfTrail:22, trailTicks:120, dragonDps:14, wind:96, windBonus:0.3, rockets:4,
    touch:14, duration:180, period:30, burn:15,
    ticks: 300, flash: 60, mid: 12, high: 30, freeze: 0.1,
    grades: [2,4,6], shells: [4,9,16], notes: [523,659,880], closeHz: [196,147,98] };
  // Ultimate motifs. The collision geometry itself comes from the active attack.
  D.SHOW3 = { small:0.75, segments:32, times:{fire:0.7,dragon:1.3,coin:0.9,lantern:2,sword:1,charm:0.55,cracker:1.5,fan:0.65,spear:1.1},
    inks:{fire:[1,0.35,0.07],charm:[1,0.17,0.12],cracker:[1,0.66,0.1],coin:[1,0.83,0.34],sword:[1,0.7,0.86],lantern:[1,0.55,0.16],dragon:[1,0.92,0.31],fan:[0.3,1,0.84],spear:[0.36,0.92,1]},
    icons:{fire:'bird',charm:'edict',cracker:'barrel',coin:'coin',sword:'sword',lantern:'lantern',dragon:'dragon',fan:'leaf'} };
  // Luck uses its own stream. All durations below are ticks except cooldown refund.
  // blue, gold: on cards. ring: nine that only work with lamps; a good ring gives one of them by itself.
  D.LUCK={blue:['swift','broad'],gold:['pair','rise','feast','table'],ring:['rest','stride','net','joy','stop','guard','long','carp','late'],
    weapon:1.2,swift:0.08,broad:0.1,table:0.05,min:4,chance:0.25,heal:2,refund:5,guard:110,hit:30,fast:120,pause:60,cap:20,fish:10,extra:45,up:130,damage:60,
    boost:{fire:300,charm:1.5,cracker:12,coin:18,spear:75,bee:6,dragon:180}};
  // Helper evolutions and extra effects of completed recipes.
  D.EVO={recipes:{bee:'luck'},speed:240,star:8,range:90,bolt:14,bag:60,
    growth:0.06,cap:0.5,suction:30};
  // Pickups. Timers in ticks, wave schedule and string delays in seconds.
  D.TOY={at:[4,16,28],boss:[8],min:140,far:300,away:70,touch:30,max:4,life:2100,tries:32,
    delay:0.35,gap:0.1,count:5,radius:50,spacing:30,meal:5,stock:20,table:34,stun:120,
    money:0.45,health:0.7,speed:0.9,coins:8,heal:8,boost:240,mult:1.25,xp:12};
  /* Kin take the place of plain and quick beasts. from: the level of a street they first walk on (D.TIERS), which is that level's new
     rule. every: one in so many. cap: how many of them at once, busy: how many may be winding up. warn, rest: ticks.
     jump: lands where she stood. blow: fills its cheeks, then rushes down a marked lane. clump: breaks in two unless it goes up in a ring. */
  D.KIN={jump:{r:9,hp:1.5,speed:40,hit:10,from:2,every:22,cap:8,busy:2,near:50,far:170,radius:32,warn:42,rest:210},
    blow:{r:10,hp:3,speed:40,hit:12,from:3,every:34,cap:6,busy:2,near:70,far:190,len:210,w:30,warn:54,run:20,rest:240},
    clump:{r:14,hp:4,speed:24,from:4,every:40,wave:3}};
  D.REWARD = { clear: 100, king: 300 };
})();
