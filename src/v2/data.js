/* 年獸大作戰 V2: every number of the rules. Distances are units (the view is 390 by 700), times are seconds.
   The values are the spec's first test values; where one was changed, the comment says so. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  const D = PN.D2 = {};

  D.VIEW = { w: 390, h: 700 };
  D.YARD = { w: 420, h: 620 };            // half sizes of the yard she can walk
  D.PLAYER = { r: 10, speed: 145, hp: 100, inv: 0.65 };
  D.MAX_FOES = 1000;

  D.FOES = {
    nian: { r: 8, speed: 32, hit: 8, hp: 1, score: 10, xp: 1, knock: 1, energy: 0.2 },
    quick: { r: 8, speed: 58, hit: 8, hp: 1, score: 15, xp: 1, knock: 1, energy: 0.2 },
    elite: { r: 16, speed: 26, hit: 15, hp: 6, score: 100, xp: 5, knock: 0.5, energy: 2 }
  };
  /* The spec's first test values were + 3 a wave and rates of 4, 6, 8, 10, 12, 15, 16. Played by bots that
     never put more than about 130 beasts on the screen and nobody ever lost, so both were raised until the
     last waves look like ART_009 (about 700) and a careless player can fall. See docs/V2_SPEC.md. */
  D.SPEC = { hp: 3, rates: [4, 6, 8, 10, 12, 15, 16] };
  D.HP_UP = 14;
  D.foeHp = (wave) => 12 + D.HP_UP * (wave - 1);

  /* n: how many. rate: how many a second. shape: how they come, see Sim.place() */
  D.WAVES = [
    { n: 100, rate: 4, elite: 0, quick: 0, shape: 'side' },
    { n: 180, rate: 9, elite: 0.02, quick: 0, shape: 'turns' },
    { n: 280, rate: 18, elite: 0.03, quick: 0, shape: 'ranks' },
    { n: 400, rate: 32, elite: 0.04, quick: 0, shape: 'arc' },
    { n: 540, rate: 50, elite: 0.05, quick: 0.1, shape: 'cross' },
    { n: 700, rate: 80, elite: 0.06, quick: 0.1, shape: 'tide' },
    { n: 800, rate: 100, elite: 0.06, quick: 0.1, shape: 'both' }
  ];
  D.TOTAL = D.WAVES.reduce((s, w) => s + w.n, 0);
  D.NEXT_AT = 0.1;                        // the next wave starts once this share of the wave is left

  /* What a level costs. Pure small ones up to level 25: 2,616 points. */
  D.need = (lv) => 40 + 6 * (lv - 1);

  /* The eight talismans she can be born with. lines[i] is what level i + 1 brings.
     ready: false means its attack is not in the game yet; the page shows it locked. */
  D.WEAPONS = {
    fire: { name: '三昧真火', tag: '火焰', ready: true, recipe: 'wheel', lines: ['三朵火靈繞身，碰到就燒', '火靈增加到五朵', '命中後持續灼燒二秒', '火靈轉得更快', '火圈每三秒向外擴張'] },
    charm: { name: '驅邪符', tag: '符咒', ready: true, recipe: 'seal', pic: 'w_talisman', lines: ['朝最近的年獸射出一張符', '同時射出三張', '每張可再穿過二隻', '同時射出五張', '最後一擊再分成二張'] },
    cracker: { name: '連環鞭炮', tag: '鞭炮', ready: true, recipe: 'pouch', lines: ['丟向最擠的地方，炸開一片', '一次丟二串，分開落下', '每串再噴出四片碎片', '更快引爆', '炸倒的年獸有機會再爆一次'] },
    coin: { name: '五帝錢', tag: '銅錢', need: ['kills', 500, '累計擊倒 500 隻'], lines: ['銅錢在年獸之間連續彈跳'] },
    sword: { name: '桃木劍', tag: '木劍', need: ['dashes', 20, '累計衝刺 20 次'], lines: ['朝移動方向揮出大範圍斬擊'] },
    lantern: { name: '鎮魂燈', tag: '燈籠', need: ['wave', 4, '完成第 4 波'], lines: ['在腳下留燈，燈光內持續傷害'] },
    dragon: { name: '小神龍', tag: '神龍', need: ['king', 1, '擊敗年獸王'], lines: ['神龍穿過最近的獸群'] },
    fan: { name: '芭蕉扇', tag: '芭蕉扇', need: ['elites', 30, '累計擊倒 30 隻精英'], lines: ['朝最擠的方向颳出強風'] }
  };
  D.FIRE = { n: [3, 5, 5, 5, 5], turn: [1.8, 1.8, 1.8, 1.2, 1.2], R: 58, far: 96, swing: 3, r: 12, dmg: 16, again: 0.4, burn: 5, burnT: 2 };
  D.CHARM = { n: [1, 3, 3, 5, 5], every: 0.55, dmg: 18, fan: 12 * Math.PI / 180, pierce: [0, 0, 2, 2, 2], speed: 300, life: 1.4, split: 8, r: 5 };
  D.CRACKER = { n: [1, 2, 2, 2, 2], every: 1.3, range: 200, delay: [0.55, 0.55, 0.55, 0.3, 0.3], r: 48, dmg: 36, frags: 4, frag: 8, chance: 0.2, r2: 32, dmg2: 18 };
  D.SUB = { power: 0.7, slots: [5, 15] };  // helper weapons: weaker, one more slot at each of these levels

  /* each: what one level gives. fits: main or helper weapons it works with; without it, any. */
  D.PASSIVES = {
    wealth: { name: '財神祝福', each: 0.1, text: '擊倒掉落的銅錢', unit: '%' },
    wheel: { name: '風火輪', each: 0.08, text: '移動速度', unit: '%' },
    knot: { name: '如意結', each: 0.1, text: '法寶範圍', unit: '%' },
    peach: { name: '長壽桃', each: 15, text: '生命上限', unit: '' },
    glass: { name: '時辰沙漏', each: 0.06, text: '自動攻擊間隔', unit: '%', minus: true },
    seal: { name: '破魔印', each: 1, text: '符咒多穿過', unit: ' 隻', fits: ['charm'] },
    luck: { name: '福星高照', each: 0.05, text: '暴擊率', unit: '%' },
    bell: { name: '金鐘罩', each: 0.06, text: '受到的傷害', unit: '%', minus: true },
    cat: { name: '招財貓', each: 40, text: '拾取距離', unit: '' },
    pouch: { name: '乾坤袋', each: 1, text: '符咒、鞭炮每輪', unit: ' 發', fits: ['charm', 'cracker'] },
    envelope: { name: '紅包', each: 0.01, text: '擊倒時回復 2 點生命的機率', unit: '%' }
  };
  D.PASSIVE_MAX = 3; D.PASSIVE_SLOTS = 5;
  D.CRIT = { rate: 0.05, times: 1.5 }; D.MAX_GUARD = 0.5; D.MIN_WAIT = 0.6;
  D.DRAW = { main: 35, sub: 25, passive: 40, again: 3, bans: 2 };
  D.FILL = { heal: { name: '壓歲桃', text: '回復 20 點生命', n: 20 }, coin: { name: '一串銅錢', text: '獲得 30 銅錢', n: 30 }, energy: { name: '鼓聲助陣', text: '大招能量增加 25', n: 25 } };

  D.DASH = { cd: 3, len: 95, time: 0.16, inv: 0.25 };
  D.CANNON = { cd: 6, len: 220, w: 60, dmg: 60, push: 60 };
  D.VORTEX = { cd: 12, range: 160, r: 85, time: 2, pull: 55 };
  D.ULT = { cost: 100, idle: 2, r: 150, dmg: 120, push: 45 };
  D.BAG = { every: 20, coins: 5, r: 60, life: 10 };
  D.STREAK = 2;
})();
