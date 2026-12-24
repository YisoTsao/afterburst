/* Every word the player reads. After changing this file run: node tools/fonts.mjs */
(function () {
  'use strict';
  const PN = globalThis.PN;
  const T = {
    zh: {
      name: '劈哩啪年', tagline: '拖一串鞭炮，把年獸嚇跑',
      start: '開炮', go: '繼續', stages: '選日子', settings: '設定', help: '怎麼玩', back: '返回',
      s1: '小年夜', s1b: '土地公廟口', s2: '除夕夜', s2b: '老街', s3: '元宵節', s3b: '燈會廣場', sky: '天公生', skyb: '放到天亮',
      month12: '農曆十二月', month1: '農曆正月', locked1: '過「{n}」解鎖', best: '最佳 {n}', endlessBest: '最久 {n}',
      seal0: '守到子時，趕走大年獸', seal1: '一串炸 {n} 隻', seal2: '一圈圍 {n} 隻', skyGoal: '沒有終點，看你能撐幾輪',
      pause: '暫停', resume: '繼續放', retry: '重來', quit: '回日曆', next: '下一天',
      music: '音樂', sfx: '音效', flash: '減少閃光', lang: '語言', langName: '中文', on: '開', off: '關', reset: '清除紀錄', resetAsk: '真的要清除？再按一次',
      draft: '拿紅包', draftSub: '挑一個，馬上生效', rank: '第 {n} 級',
      won: '新年快樂', lost: '被年獸叼走了', skyDone: '天亮了',
      wonSub: '大年獸逃回山裡去了', lostSub: '拍拍灰塵，再放一串', skySub: '撐了 {n} 輪',
      rScore: '分數', rKill: '最長一串', rLoop: '最滿一圈', rTotal: '趕走年獸', unit: '隻', newBest: '新紀錄',
      bossName: '大年獸', bossCome: '大年獸來了', roundN: '第 {n} 輪', ready: '點火', wet: '濕掉了',
      teach0: '按住拖曳，跑起來', teach0k: '按方向鍵跑起來', teach1: '讓牠們追著鞭炮跑，再放開手點火', teach1k: '讓牠們追著鞭炮跑，按空白鍵點火', teach2: '繞著牠們跑一圈，線一圍起來就點火', teach3: '很好。守到子時，大年獸會來',
      new_fat: '胖年：要炸好幾下，圍起來最快', new_thief: '偷吃年：會啃你的鞭炮尾巴，趁牠在吃就點火', new_bull: '衝年：亮紅線就閃開，衝完會累', new_water: '潑水年：濕掉的鞭炮點不著', new_boss: '看紅線閃開，牠撞暈時傷害加倍',
      f_pack: '一大群來了', f_ring: '被包圍了', f_parade: '年獸遊行',
      p0: '好', p1: '讚', p2: '旺', p3: '旺旺', p4: '發', p5: '大發', p6: '恭喜發財', heal: '福氣補一格',
      u_long: '長長久久', d_long: '鞭炮長度 +22%', u_fast: '飛毛腿', d_fast: '跑步速度 +9%', u_boom: '重藥', d_boom: '每顆鞭炮範圍 +16%', u_tail: '大龍尾', d_tail: '尾巴大爆炸範圍 +30%',
      u_rocket: '沖天炮', d_rocket: '每燒一段就飛出沖天炮，會追年獸', u_echo: '雙響炮', d_echo: '鞭炮會再響第二次', u_bloom: '火樹銀花', d_bloom: '被炸飛的年獸會炸到旁邊的', u_hearth: '圍爐加菜', d_hearth: '圍起來的爆炸往外擴散',
      u_spark: '仙女棒', d_spark: '點火時，身邊燒一圈', u_gong: '敲鑼', d_gong: '年獸被嚇住更久、更慢', u_magnet: '招財', d_magnet: '更遠的銅錢會飛過來', u_charm: '平安符', d_charm: '上限多一格，再補兩格',
      h1t: '跑', h1: '按住拖曳，鞭炮會自己拖在身後。', h2t: '放手', h2: '一放手就點火，火從腳邊一路燒到尾巴，越後面炸越大。', h3t: '圍爐', h3: '繞一圈讓鞭炮交叉，圈裡的年獸會一起爆。', h4t: '貪', h4: '頭上的數字是現在點火會炸到幾隻。一串越多，分數越高。', h5: '電腦：按住滑鼠或方向鍵跑，放開滑鼠或按空白鍵點火。', nogl: '這個瀏覽器不支援 WebGL2，換一個新版瀏覽器就能玩。', aria: '遊戲畫面'
    },
    en: {
      name: 'PILI PA NIAN', tagline: 'Drag a string of firecrackers. Scare the beasts away.',
      start: 'Light it', go: 'Continue', stages: 'Calendar', settings: 'Settings', help: 'How to play', back: 'Back',
      s1: 'Little New Year', s1b: 'Temple yard', s2: 'New Year’s Eve', s2b: 'Old street', s3: 'Lantern Festival', s3b: 'Lantern square', sky: 'Jade Emperor’s Day', skyb: 'Until dawn',
      month12: 'Twelfth month', month1: 'First month', locked1: 'Clear {n} first', best: 'Best {n}', endlessBest: 'Longest {n}',
      seal0: 'Beat the great Nian at midnight', seal1: 'Catch {n} with one string', seal2: 'Catch {n} in one loop', skyGoal: 'No ending. How many rounds can you last?',
      pause: 'Paused', resume: 'Keep going', retry: 'Retry', quit: 'Calendar', next: 'Next day',
      music: 'Music', sfx: 'Effects', flash: 'Less flashing', lang: 'Language', langName: 'English', on: 'On', off: 'Off', reset: 'Erase progress', resetAsk: 'Really erase? Press again',
      draft: 'Red envelopes', draftSub: 'Pick one. It works right away.', rank: 'Rank {n}',
      won: 'Happy New Year', lost: 'The Nian got you', skyDone: 'Dawn', wonSub: 'The great Nian ran back to the hills', lostSub: 'Dust off and light another', skySub: 'You lasted {n} rounds',
      rScore: 'Score', rKill: 'Longest string', rLoop: 'Fullest loop', rTotal: 'Chased away', unit: '', newBest: 'New best',
      bossName: 'Great Nian', bossCome: 'The great Nian is here', roundN: 'Round {n}', ready: 'Light it', wet: 'Soaked',
      teach0: 'Hold and drag to run', teach0k: 'Run with the arrow keys', teach1: 'Let them chase the string, then let go to light it', teach1k: 'Let them chase the string, then press Space', teach2: 'Run a full circle around them, then light it', teach3: 'Good. Hold out until midnight',
      new_fat: 'Fat Nian: takes several hits. Circle it', new_thief: 'Thief Nian: eats your string’s tail. Light it mid-bite', new_bull: 'Bull Nian: step off the red line', new_water: 'Water Nian: wet crackers won’t burn', new_boss: 'Dodge the red line. Dizzy means double damage',
      f_pack: 'A big pack', f_ring: 'Surrounded', f_parade: 'Nian parade',
      p0: 'NICE', p1: 'GREAT', p2: 'LUCKY', p3: 'SUPER', p4: 'BOOM', p5: 'JACKPOT', p6: 'FORTUNE!', heal: 'Lucky heart',
      u_long: 'Longer string', d_long: 'String length +22%', u_fast: 'Quick feet', d_fast: 'Running speed +9%', u_boom: 'Heavy powder', d_boom: 'Cracker blast +16%', u_tail: 'Dragon tail', d_tail: 'Tail explosion +30%',
      u_rocket: 'Bottle rockets', d_rocket: 'The burning string launches homing rockets', u_echo: 'Double bang', d_echo: 'Crackers go off a second time', u_bloom: 'Silver flowers', d_bloom: 'Beasts you launch hit their neighbours', u_hearth: 'Bigger hearth', d_hearth: 'Loop blasts spread outward',
      u_spark: 'Sparkler', d_spark: 'Lighting up burns a ring around you', u_gong: 'Gong', d_gong: 'Beasts stay scared longer', u_magnet: 'Good fortune', d_magnet: 'Coins fly in from further away', u_charm: 'Lucky charm', d_charm: 'One more heart, and heal two',
      h1t: 'Run', h1: 'Hold and drag. The string trails behind you.', h2t: 'Let go', h2: 'Letting go lights it. The fire runs from your feet to the tail, and the blasts grow.', h3t: 'Circle', h3: 'Cross your own string and everything inside goes off together.', h4t: 'Get greedy', h4: 'The number over your head is how many you would catch now. Longer strings score far more.', h5: 'On a computer: hold the mouse or use arrow keys to run. Release the mouse or press Space to light it.', nogl: 'This browser has no WebGL2. A current browser will run the game.', aria: 'Game'
    }
  };
  PN.STR = T; PN.lang = 'zh';
  PN.t = (k, p) => PN.fmt(T[PN.lang][k] !== undefined ? T[PN.lang][k] : k, p);
  PN.pickLang = () => {
    const q = globalThis.location && /[?&]lang=(zh|en)/.exec(location.search);
    return q ? q[1] : (PN.save.data.settings.lang || (globalThis.navigator && !/^zh/i.test(navigator.language || 'zh') ? 'en' : 'zh'));
  };
})();
