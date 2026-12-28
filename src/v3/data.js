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
  D.MAX_FOES = 750;
  D.SPAWN = { far: 210, lane: 60, edge: 26 };

  D.FOES = {
    nian: { r: 8, speed: 32, hit: 8, hp: 1, score: 10, xp: 1, knock: 1, energy: 0.2 },
    quick: { r: 8, speed: 58, hit: 8, hp: 1, score: 15, xp: 1, knock: 1, energy: 0.2 },
    elite: { r: 16, speed: 26, hit: 15, hp: 6, score: 100, xp: 5, knock: 0.5, energy: 2 },
    giant: { r: 28, speed: 30, hit: 15, hp: 1, score: 1000, xp: 40, knock: 0, energy: 2 },                  // size and pace: ours
    king: { r: 60, rx: 62, ry: 30, speed: 0, hit: 15, hp: 1, score: 5000, xp: 100, knock: 0, energy: 2 }     // rx, ry: the ellipse under his feet. Contact: ours
  };
  D.NAMES = { nian: '小年獸', quick: '綠色快獸', elite: '精英年獸', lion: '石獅巨獸', drum: '鼓獸', wind: '風獸', king: '年獸王' };
  D.HP_UP = 8;                            // the spec says 3; see `herd` below and docs/V3_SPEC.md
  D.foeHp = (wave) => 12 + D.HP_UP * (wave - 1);

  /* The three giants. rest: the lion's wait between charges is ours; the others' beats are the spec's. */
  D.GIANTS = {
    lion: { hp: 550, first: 2.2, every: 4, wait: 1, len: 260, w: 54, dmg: 15, run: 0.38 },
    drum: { hp: 1100, first: 2.5, every: 5, wait: 1.2, r: 120, r0: 58, gap: 75 * Math.PI / 180, dmg: 15 },   // hollow: r0 is ours
    wind: { hp: 1800, first: 2.5, every: 6, wait: 1, r: 40, n: 3, beat: 0.5, dmg: 15 },
    stay: 30, flee: 190
  };
  D.KING = {
    hp: 6000, first: 1.6, walk: 26, run: 120, claws: { w: 48, len: 350, gap: 70, wait: 1, dmg: 20, rest: 2 }, slam: { r: 95, wait: 1.2, dmg: 25, rest: 3, far: 150 },
    charge: { len: 250, w: 80, wait: 1.2, dmg: 20, run: 0.4, rest: 2, stun: 2 }, up: 5, upEvery: 20, upMost: 20
  };

  /* rate: how many a second for the whole minute. shape: how they come, see Sim3.place(). giant: who comes at its half */
  /* herd (ours): how many beasts one place in the spec's quota brings. With 1, bots won every run almost unhurt, never more
     than about 200 beasts were alive, and a closed triangle caught less than one of them. Each beast of a herd is worth its
     share of one, so levels, energy and coins keep the spec's pace. See docs/V3_SPEC.md. */
  D.ELITE_EVERY = 25;
  D.WAVES = [
    { rate: 4, herd: 2, quick: 0, shape: 'gate', name: '廟門開了' },
    { rate: 6, herd: 3, quick: 0, shape: 'both', giant: 'lion', name: '左右夾擊' },
    { rate: 8, herd: 4, quick: 0.1, shape: 'turns', name: '快獸來了' },
    { rate: 10, herd: 5, quick: 0, shape: 'arc', giant: 'drum', name: '半圓封路' },
    { rate: 12, herd: 6, quick: 0.15, shape: 'cross', name: '兩路交叉' },
    { rate: 14, herd: 7, quick: 0, shape: 'tide', giant: 'wind', name: '密集包圍' },
    { rate: 5, herd: 8, quick: 0, shape: 'both', king: true, name: '年獸王' }
  ];
  /* How long a night is. This one number sets it: six waves and a king who gets a wave and a half. The spec's own clock was
     a minute a wave (7.5 here). Experience grows by what the waves lose, so she reaches the king as strong either way. */
  D.pace = (minutes) => { D.MINUTES = minutes; D.WAVE_T = minutes * 8; D.GAIN = 60 / D.WAVE_T; D.KING.late = 8 * D.WAVE_T; D.QUOTA = D.WAVES.slice(0, 6).reduce((s, w) => s + w.rate * D.WAVE_T, 0); };
  D.pace(5);
  D.ENDLESS = { hp: 1.12, speed: 1.05, top: 75, king: 3 };   // speed per wave: ours, the ceiling is the spec's

  /* Three lamps, any order. side, area, walk: what a good triangle is. */
  D.LAMP = {
    r: 28, first: 5, time: 18, again: 16, retry: 6, side: [150, 330], area: 12000, walk: 1100, tries: 20, pick: 5, near: 60,
    rope: 16, slow: 0.7, slowT: 1.5, slowEvery: 1, cut: { nian: 1, quick: 1, elite: 0.6, giant: 0.15, king: 0.08 },
    xp: 20, energy: 15, many: 20, heal: 5, score: 20, late: 10, spark: 0.45, last: 5
  };

  /* Three streets. solids: boxes nobody walks through (x, y: the middle; w, h: whole sizes). safe: open triangles checked beforehand. */
  const box = (kind, x, y, w, h) => ({ kind, x, y, w, h });
  const stalls = []; for (const y of [-215, 0, 215]) for (let i = -2; i <= 2; i++) stalls.push(box('stall', i * 320, y, 200, 62));     // 120 between stalls, lanes 153 wide
  D.MAPS = {
    temple: { name: '廟埕', tag: '第一章', text: '寬闊的廟前廣場，沒有東西擋路。', hp: 1, look: 0, start: [0, 60], solids: [], safe: [[[-140, -80], [140, -80], [0, 150]], [[-560, -60], [-300, -100], [-420, 130]], [[300, -100], [560, -60], [420, 130]], [[-130, 260], [130, 260], [0, 460]], [[-130, -300], [130, -300], [0, -480]]] },
    market: { name: '老街夜市', tag: '第二章', text: '兩條長巷夾在攤車之間，適合直線穿刺。', hp: 1.15, look: 1, need: 'temple', start: [0, 108], solids: stalls, safe: [[[-160, 330], [160, 330], [0, 500]], [[-160, -330], [160, -330], [0, -500]], [[-560, 330], [-300, 330], [-430, 500]], [[300, 330], [560, 330], [430, 500]], [[-560, -330], [-300, -330], [-430, -500]], [[300, -330], [560, -330], [430, -500]], [[-160, 60], [140, 60], [0, 160]], [[-160, -160], [140, -160], [0, -60]]] },
    river: { name: '河岸燈會', tag: '第三章', text: '三座橋連著兩岸，橋上最容易被夾住。', hp: 1.3, look: 2, need: 'market', start: [0, 220], solids: [box('water', -745, 0, 310, 150), box('water', -260, 0, 380, 150), box('water', 260, 0, 380, 150), box('water', 745, 0, 310, 150)], bridges: [-520, 0, 520], safe: [[[-140, 150], [140, 150], [0, 360]], [[-140, -150], [140, -150], [0, -360]], [[-620, 150], [-360, 170], [-490, 380]], [[360, 170], [620, 150], [490, 380]], [[-620, -150], [-360, -170], [-490, -380]], [[360, -170], [620, -150], [490, -380]]] }
  };

  /* What she wears on her head: chosen before a run, earned by clearing a street */
  D.MASKS = {
    red: { name: '赤獅', text: '平衡，沒有加成', color: 'red' },
    blue: { name: '青獅', text: '移動速度 +10%，生命 −10', need: 'temple', speed: 0.1, hp: -10, color: 'blue' },
    gold: { name: '金獅', text: '燈陣經驗 +10，倒數少 3 秒', need: 'market', xp: 10, time: -3, color: 'gold' }
  };

  /* How often a night stops for a card. step: how many levels of a thing one card gives. With the spec's step of 1 a
     five-minute night stopped every eight seconds; with 2 there are about half as many levels, each worth two of the old ones, so
     what she has by the time the king comes is the same. The first still comes about fifteen seconds in.
     BREATH: the least time to play between two stops; whatever comes due sooner waits and is asked together. */
  D.climb = (step) => {
    const two = step > 1; D.STEP = step; D.BREATH = two ? 8 : 0; D.need = two ? (lv) => (lv < 2 ? 40 : 48 + 20 * lv) : (lv) => 40 + 6 * (lv - 1);
    D.EVOLVE = two ? 6 : 10; D.WAKE = two ? 11 : 20;     // her level for a branch, and for the ultimate to wake
    D.SLOTS = two ? [3, 8] : [5, 15]; D.EARLY = two ? 3 : 4;     // one more helper weapon at each; up to which level her own weapon is always offered
  };
  D.climb(2);

  /* The eight talismans she can be born with. lines[i] is what level i + 1 brings.
     branch: chosen once, at level 10 with a full weapon. fuse: once branched and holding its recipe. wake: from level 20 once fused. */
  D.WEAPONS = {
    fire: { name: '仙女棒', tag: '近身', recipe: 'wheel', lines: ['二朵火靈繞身，碰到就燒', '多一朵火靈，傷害 12 → 16，圈子變大', '命中後灼燒二秒，每秒 5', '轉一圈 1.8 → 1.2 秒', '火圈每三秒向外擴張到 110'],
      branch: { A: ['焚天火輪', '火靈命中時把年獸推開'], B: ['地獄業火', '沿路留下火焰，持續燒二秒'] }, fuse: ['火焰龍捲', '火圈擴張時把圈外年獸拉近'], wake: ['朱雀橫掃', '大招：朱雀掃過前方一整條寬路'] },
    charm: { name: '驅邪符', tag: '遠射', recipe: 'seal', lines: ['朝最近的年獸射出一張符', '一次 1 → 3 張', '每張可再穿過二隻', '一次 3 → 5 張', '最後一擊再分成二張'],
      branch: { A: ['萬符歸宗', '所有符集中射向精英'], B: ['天女散花', '同時朝八個方向射出'] }, fuse: ['萬符穿心', '每穿過一隻，傷害增加 8%'], wake: ['天師敕令', '大招：巨符壓在最擠的地方'] },
    cracker: { name: '大龍炮', tag: '炸群', recipe: 'pouch', lines: ['丟向最擠的地方，炸開一片', '一次 1 → 2 串，分開落下', '每串再噴出四片碎片', '引爆 0.55 → 0.3 秒', '炸倒的年獸有 20% 機會再爆一次'],
      branch: { A: ['萬響齊鳴', '再爆一次的機會提高到 40%'], B: ['轟天雷', '二串合成一顆，範圍與傷害大增'] }, fuse: ['百連爆竹', '每輪再補三個小爆炸'], wake: ['年夜盛宴', '大招：連續轟炸五個地方'] },
    coin: { name: '五帝錢', tag: '銅錢', recipe: 'wealth', need: ['kills', 500, '累計擊倒 500 隻'], lines: ['銅錢命中後再彈跳二次', '彈跳 2 → 4 次', '一次 1 → 2 枚', '每次彈跳傷害增加 10%', '最後飛回來，沿路再打一次'],
      branch: { A: ['聚財', '優先追精英，每跳傷害更高'], B: ['散財', '每次多丟二枚'] }, fuse: ['金幣風暴', '飛回來的傷害加倍'], wake: ['八方來財', '大招：八枚巨錢射出再折返'] },
    sword: { name: '桃木劍', tag: '木劍', recipe: 'luck', need: ['dashes', 20, '累計衝刺 20 次'], lines: ['朝移動方向揮出大範圍斬擊', '斬擊距離 78 → 98', '身後追加一道反斬', '揮劍間隔 0.7 → 0.5 秒', '每三斬射出一道穿透劍氣'],
      branch: { A: ['破軍', '正面斬擊傷害增加 60%'], B: ['回雪', '反斬擴大到整個後方'] }, fuse: ['御劍術', '每第三斬改為六劍齊射'], wake: ['劍雨', '大招：八把劍落在精英身邊'] },
    lantern: { name: '鎮魂燈', tag: '燈籠', recipe: 'knot', need: ['wave', 4, '完成第 4 波'], lines: ['在腳下留燈，燈光內持續傷害', '燈光半徑 60 → 75', '燈光內年獸慢 20%', '燈留得更久，最多三盞', '相近的燈連成傷害線'],
      branch: { A: ['鎮守', '站在燈光裡，受傷減少 15%'], B: ['引魂', '燈會慢慢把年獸吸過去'] }, fuse: ['八卦燈陣', '燈與燈的連線傷害加倍'], wake: ['滿城燈火', '大招：打中所有年獸並讓牠們變慢'] },
    dragon: { name: '小神龍', tag: '神龍', recipe: 'heart', need: ['king', 1, '擊敗年獸王'], lines: ['神龍穿過最近的獸群', '神龍寬度 30 → 42', '飛回來時再打一次', '出擊間隔 1.5 → 1.1 秒', '第二條龍輪流出擊'],
      branch: { A: ['游龍', '穿行距離大幅增加'], B: ['護主', '第二條龍改為繞著你轉'] }, fuse: ['金龍降世', '龍擊後持續灼燒三秒'], wake: ['金龍穿場', '大招：金龍來回穿過全場'] },
    bee: { name: '蜂炮', tag: '齊射', sub: true, lines: ['朝最擠的方向齊射三發', '一次 3 → 5 發', '每發傷害 10 → 14', '一次 5 → 7 發', '傷害 14 → 18，再穿過一隻'] },
    fan: { name: '芭蕉扇', tag: '芭蕉扇', recipe: 'glass', need: ['elites', 30, '累計擊倒 30 隻精英'], lines: ['朝最擠的方向颳出強風', '扇形 90° → 120°', '風距 125 → 155', '追加一道風刃', '每三次颳出一個小旋風'],
      branch: { A: ['破陣', '擊退距離加倍'], B: ['逆風', '擊退改為聚攏'] }, fuse: ['無盡狂風', '小旋風停留更久'], wake: ['風神令', '大招：前方半圓全部吹飛'] }
  };
  D.FIRE = { n: [2, 3, 3, 3, 3], turn: [1.8, 1.8, 1.8, 1.2, 1.2], R: [74, 82, 82, 82, 82], far: 110, swing: 3, r: 12, dmg: [12, 16, 16, 16, 16], again: 0.4, burn: 5, burnT: 2, shove: 12, patch: { every: 0.4, life: 2, r: 22, dps: 12 }, pull: 20, pullR: 80 };
  D.CHARM = { n: [1, 3, 3, 5, 5], every: 0.55, dmg: 18, fan: 12 * Math.PI / 180, pierce: [0, 0, 2, 2, 2], speed: 300, life: 1.4, split: 8, r: 5, rain: 8, gain: 0.08, most: 0.4 };
  D.CRACKER = { n: [1, 2, 2, 2, 2], every: 1.3, range: 200, delay: [0.55, 0.55, 0.55, 0.3, 0.3], r: 48, dmg: 32, frags: 4, frag: 8, chance: 0.2, r2: 32, dmg2: 18, chanceA: 0.4, big: { r: 88, dmg: 100 }, mini: { n: 3, dmg: 16 } };
  D.COIN = { n: [1, 1, 2, 2, 2], hops: [2, 4, 4, 4, 4], every: 0.8, dmg: 16, near: 90, range: 300, speed: 420, gain: 0.1, most: 0.5, back: 10, r: 8, dmgA: 24, moreB: 2 };
  D.SWORD = { every: [0.7, 0.7, 0.7, 0.5, 0.5], reach: [78, 98, 98, 98, 98], arc: 100 * Math.PI / 180, dmg: 28, back: 14, wave: 32, waveR: 16, speed: 420, life: 0.7, pierce: 3, timesA: 1.6, six: 18, fan: 0.21 };
  D.LANTERN = { every: 3, life: [6, 6, 6, 9, 9], max: [2, 2, 2, 3, 3], r: [60, 75, 75, 75, 75], tick: 0.6, dmg: 13, slow: 0.8, link: 180, linkW: 12, linkDps: 20, guard: 0.15, pull: 12 };
  D.DRAGON = { every: [1.5, 1.5, 1.5, 1.1, 1.1], w: [30, 42, 42, 42, 42], len: 200, more: 100, range: 300, dmg: 24, back: 12, time: 0.5, burn: 8, burnT: 3, orbit: { R: 55, r: 15, turn: 1.6, again: 0.5, dmg: 12 } };
  D.BEE = { n: [3, 5, 5, 7, 7], dmg: [10, 10, 14, 14, 18], every: 1.4, arc: 45 * Math.PI / 180, pierce: [0, 0, 0, 0, 1], speed: 300, life: 1.4, r: 6, range: 420 };   // its damage is final: it is only ever a helper
  D.FAN = { every: 1, arc: [90, 120, 120, 120, 120].map((a) => a * Math.PI / 180), reach: [125, 125, 155, 155, 155], dmg: 20, push: 24, blade: 16, gust: { r: 40, life: 2, long: 3, dps: 20 } };
  D.AWAKE = { fire: { w: 160, len: 760, dmg: 220, time: 0.7 }, charm: { r: 150, dmg: 260, wait: 0.35 }, cracker: { n: 5, r: 70, dmg: 80, gap: 0.3 }, coin: { n: 8, len: 250, w: 36, dmg: 80, time: 0.9 }, sword: { n: 8, r: 42, dmg: 50, gap: 0.1, spread: 60 }, lantern: { dmg: 150, slow: 0.5, time: 2 }, dragon: { w: 120, len: 760, dmg: 170, time: 1.3 }, fan: { reach: 280, dmg: 240, push: 60 } };
  D.SUB = { power: 0.7 };  // helper weapons are weaker; D.SLOTS says when there is room for one

  /* each: what one level gives. fits: main or helper weapons it works with; without it, any. */
  D.PASSIVES = {
    wealth: { name: '財神祝福', each: 0.1, text: '擊倒掉落的銅錢', unit: '%' },
    wheel: { name: '風火輪', each: 0.08, text: '移動速度', unit: '%' },
    knot: { name: '如意結', each: 0.1, text: '法寶範圍', unit: '%' },
    peach: { name: '長壽桃', each: 15, text: '生命上限', unit: '' },
    glass: { name: '手腳快', each: 0.09, text: '法術與放炮冷卻', unit: '%', minus: true },
    seal: { name: '破魔印', each: 1, text: '符咒、劍氣多穿過', unit: ' 隻', fits: ['charm', 'sword'] },
    luck: { name: '福星高照', each: 0.05, text: '暴擊率', unit: '%' },
    bell: { name: '金鐘罩', each: 0.06, text: '受到的傷害', unit: '%', minus: true },
    cat: { name: '招財貓', each: 40, text: '拾取距離', unit: '' },
    pouch: { name: '乾坤袋', each: 1, text: '符、炮、錢每輪', unit: ' 發', fits: ['charm', 'cracker', 'coin'] },
    heart: { name: '龍之心', each: 0.15, text: '神龍傷害', unit: '%', fits: ['dragon'] },
    envelope: { name: '紅包', each: 0.01, text: '擊倒時回復 2 點生命的機率', unit: '%' }
  };
  D.PASSIVE_MAX = 3; D.PASSIVE_SLOTS = 5;
  D.CRIT = { rate: 0.05, times: 1.5 }; D.MAX_GUARD = 0.5; D.MIN_WAIT = 0.6;
  D.DRAW = { main: 35, sub: 25, passive: 40, again: 3, bans: 2 };
  D.FILL = { heal: { name: '壓歲桃', text: '回復 20 點生命', n: 20 }, cash: { name: '一串銅錢', text: '獲得 30 銅錢', n: 30 }, energy: { name: '鼓聲助陣', text: '大招能量增加 25', n: 25 } };

  D.DASH = { cd: 3, len: 95, time: 0.16, inv: 0.25 };
  D.CANNON = { cd: 6, len: 220, w: 60, dmg: 60, push: 60 };
  D.VORTEX = { cd: 12, range: 160, r: 85, time: 2, pull: 55 };
  D.ULT = { cost: 100, idle: 2, r: 150, dmg: 120, push: 45 };
  D.BAG = { every: 20, coins: 5, r: 60, life: 10 };
  D.ACTIVE = { max: 3, dash: { name: '衝刺', each: 12, text: '衝刺距離' }, vortex: { name: '漩渦', each: 10, text: '漩渦半徑' }, cannon: { name: '放炮', each: 15, text: '放炮傷害' }, ult: { name: '大招', each: -5, text: '大招所需能量' } };
  D.FIRST_THREE = ['fire', 'charm', 'cracker'];
  D.STREAK = 2; D.MILESTONES = [50, 100, 200, 300, 500, 800, 1200, 2000];

  D.REWARD = { clear: 150, king: 300 };
})();
