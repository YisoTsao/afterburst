/* Every word the player reads. After changing this file run: node tools/fonts.mjs */
(function () {
  'use strict';
  const PN = globalThis.PN;
  const T = {
    zh: {
      name: '劈哩啪年', tagline: '一個小女孩，對上一萬隻年獸',
      start: '開打', go: '繼續', stages: '選日子', settings: '設定', help: '怎麼玩', back: '返回',
      s1: '小年夜', s1b: '土地公廟口', s2: '除夕夜', s2b: '老街', cai: '迎財神', caib: '金玉市集', s3: '元宵節', s3b: '燈會廣場', sky: '天公生', skyb: '放到天亮',
      month12: '農曆十二月', month1: '農曆正月', locked1: '過「{n}」解鎖', best: '最佳 {n}', horde: '年獸 {n} 隻',
      seal0: '清光年獸，打倒大年獸', seal1: '一次大招清掉 {n} 隻', seal2: '一圈圍住 {n} 隻', skyGoal: '沒有終點，看你能撐幾輪',
      pause: '暫停', resume: '繼續打', retry: '重來', quit: '回日曆', next: '下一天',
      music: '音樂', sfx: '音效', flash: '減少閃光', vfx: '特效品質', vfx_auto: '自動', vfx_low: '低', vfx_mid: '中', vfx_high: '高', lang: '語言', langName: '中文', on: '開', off: '關', reset: '清除紀錄', resetAsk: '真的要清除？再按一次',
      rank: '第 {n} 級', fresh: '新法術', max: '覺醒',
      won: '新年快樂', lost: '被年獸淹沒了', skyDone: '天亮了',
      wonSub: '一隻都不剩，整條街都安靜了', lostSub: '還剩 {n} 隻，練強一點再來', skySub: '撐了 {n} 輪',
      rScore: '分數', rTotal: '消滅年獸', rUlt: '最強大招', rLoop: '最滿一圈', rLv: '小女孩等級', unit: '隻', newBest: '新紀錄',
      bossName: '大年獸', bossCome: '大年獸來了', roundN: '第 {n} 輪', left: '還剩', foeLv: '年獸 {n} 級', foeUp: '年獸升到 {n} 級', giantCome: '巨年來了', giantWarn: '巨年要來了', giantWarnSub: '先拉開距離', bossWarn: '大年獸快到了', bossWarnSub: '留好大招', m_rain: '紅包雨', mb_rain: '跑出去撿銅錢', m_squad: '精英小隊', mb_squad: '打倒會掉一串銅錢', m_relics: '機關全開', mb_relics: '發光的都能踩',
      crowd: '被圍住了！跑起來', coins: '銅錢', tickGiant: '巨', tickBoss: '王', auto: '自動', autoIn: '自動 {n} 秒', slips: '選一張升級',
      n_rocket: '一次 {v} 支', n_sparkler: '{v} 團火花', n_bee: '一次 {v} 支', n_thunder: '{v} 道雷', n_bomb: '一次 {v} 顆', n_fountain: '{v} 座', n_dragon: '{v} 條', v_dmg: '傷害 {v}', v_cd: '冷卻 {v} 秒', v_r: '範圍 {v}', v_links: '連跳 {v} 隻', v_orbit: '半徑 {v}', join: '、',
      v_power: '所有傷害 {v}', v_haste: '法術與放炮冷卻 {v}', v_wide: '所有範圍 {v}', v_feet: '跑速 {v}', v_luck: '經驗 {v}', v_pull: '吸錢距離 {v}', v_charm: '血量上限 {v}', v_heal: '馬上補 45', v_long: '鞭炮 {v} 節', combo: '連殺', ultN: '大招清掉 {n} 隻', loopN: '圍爐 {n} 隻', levelup: '升級', awaken: '法術覺醒',
      mid: '放炮', big: '大招', dash: '衝刺', whirl: '漩渦', keyA: '左鍵 / 空白', keyB: '右鍵 / E', keyC: 'Shift', keyD: 'Q', whirlN: '漩渦捲走 {n} 隻', mastery: '招式升到 {n} 級',
      shop: '養成', fight: '出發', tabGirl: '小女孩', tabPet: '神獸', tabWear: '服裝', train: '升級', full: '已滿級', bring: '帶上', along: '同行中', wear: '換上', worn: '穿著中', get: '買下', petNeed: '第一次打贏「{n}」就會來', petHome: '{n}來作伴了，到「養成」帶上牠',
      form0: '第 5 級進化', form1: '第 10 級化為神獸', form2: '已是神獸真身',
      t_hp: '身體強健', td_hp: '血量上限', t_dmg: '火藥加料', td_dmg: '所有傷害', t_quick: '手腳俐落', td_quick: '技能冷卻', t_ult: '煙火行家', td_ult: '大招集氣', t_feet: '輕功', td_feet: '跑步速度', t_purse: '財運亨通', td_purse: '每關得到的福錢',
      p_lion: '舞獅', pd_lion: '跳進怪群重踩，進化後連跳更多次', p_phoenix: '朱雀', pd_phoenix: '俯衝穿過怪群，沿路留下火焰', p_tortoise: '玄武', pd_tortoise: '震地讓怪暈住，還會定時替你擋一下', p_qilin: '麒麟', pd_qilin: '召喚連環閃電，定時幫你補血',
      o_red: '紅棉襖', od_red: '血量 +10', o_lion: '舞獅裝', od_lion: '神獸傷害 +20%', o_porcelain: '青花瓷', od_porcelain: '所有範圍 +5%', o_rabbit: '月兔裝', od_rabbit: '跑步速度 +5%', o_wuxia: '江湖俠女', od_wuxia: '衝刺冷卻 -20%', o_caishen: '小財神', od_caishen: '福錢 +20%', o_crown: '鳳冠霞帔', od_crown: '大招集氣 -12%',
      r_drum: '擂鼓', r_stall: '煙火攤開張', r_bowl: '聚寶盆', r_lamp: '天燈祈願', new_r_drum: '踩上發光的大鼓，三聲鼓響震開整群年獸', new_r_stall: '踩上煙火攤，整攤煙火一次放完', new_r_bowl: '踩上聚寶盆，噴出銅錢，還多拿福錢', new_r_lamp: '踩上天燈，補血並降下一片火雨',
      teach4: '被包圍就點「衝刺」，衝過去不會受傷', teach4k: '被包圍就按 Shift 衝刺，衝過去不會受傷', teach5: '點「漩渦」，把怪吸成一團再炸開', teach5k: '按 Q 放漩渦，把怪吸成一團再炸開',
      teach6: '左邊滑出紙條，點一張升級；不選也會自動拿第一張', teach6k: '左邊滑出紙條，按 1、2、3 升級；不選也會自動拿第一張',
      teach0: '用左邊手把跑，法術會自己放', teach0k: '移動滑鼠或按方向鍵跑，法術會自己放', teach1: '中招好了，點「放炮」點燃身後的鞭炮', teach1k: '中招好了，按滑鼠左鍵或空白鍵點燃身後的鞭炮', teach2: '跑一圈把牠們圍住再放炮，整圈一起爆', teach3: '大招滿了，點「大招」', teach3k: '大招滿了，按滑鼠右鍵或 E 放大招',
      new_fat: '胖年：很耐打，掉的銅錢也多', new_quick: '快年：跑得特別快，別站著不動', new_bull: '衝年：亮紅線就閃開', new_water: '潑水年：小心飛過來的水球', new_giant: '巨年：打倒牠會掉壽桃補血', new_boss: '看紅線閃開，牠撞暈時傷害加重',
      s_rocket: '沖天炮', d_rocket: '自動追著年獸飛，落地就炸', a_rocket: '一次九支，爆炸更大', s_sparkler: '仙女棒', d_sparkler: '火花繞著身邊轉，靠近就燒', a_sparkler: '八團火花圍成大火輪',
      s_bee: '蜂炮', d_bee: '朝前方灑出一片，能穿過好幾隻', a_bee: '三十支往四面八方射', s_thunder: '雷公', d_thunder: '劈下閃電，一隻接一隻跳', a_thunder: '五道雷，一道連二十隻',
      s_bomb: '大龍炮', d_bomb: '丟進最擠的地方，炸一大圈', a_bomb: '一次丟五顆，震翻整條街', s_fountain: '火樹銀花', d_fountain: '在怪堆裡噴火，燒好幾秒', a_fountain: '五座火樹同時開', s_dragon: '火龍', d_dragon: '火龍游過整個畫面', a_dragon: '三條火龍一起出場', s_gong: '敲鑼', d_gong: '一聲鑼響，震開身邊年獸', a_gong: '鑼聲傳得更遠更痛',
      s_power: '重藥', d_power: '所有傷害 +14%', s_haste: '手腳快', d_haste: '法術和放炮都更快', s_wide: '大場面', d_wide: '所有範圍 +9%', s_feet: '飛毛腿', d_feet: '跑步速度 +8%', s_luck: '招財', d_luck: '經驗 +12%，銅錢從更遠飛來', s_charm: '平安符', d_charm: '血量上限 +22，馬上補 45', s_long: '長長久久', d_long: '身後的鞭炮更長，更好圍圈',
      h1t: '跑', h1: '你只要跑位。身邊的火輪會燒傷碰到的年獸，學會的法術也會自己放。被年獸碰到會失血，站著不動太久會被圍住。', h2t: '放炮、衝刺、漩渦', h2: '放炮會炸開身後的鞭炮，先繞一圈再放，圈裡整群一起爆。衝刺穿過怪群不受傷，留下火路。漩渦把怪吸成一團再炸開。', h3t: '大招', h3: '打倒年獸會集氣，滿了就點「大招」，煙火轟滿整個畫面，這段時間不會受傷。', h4t: '升級', h4: '年獸會一直升級，你也是。升級時左邊會滑出三張紙條，6 秒內選一張，不選就自動拿第一張；法術到第 6 級會覺醒。每關結束拿到的福錢，可以到「養成」強化小女孩、神獸和買衣服。', h5: '電腦：滑鼠指哪就跑哪，左鍵放炮，右鍵放大招。也可以用方向鍵或 WASD 跑，空白鍵放炮，Shift 衝刺，Q 漩渦，E 大招，1、2、3 選升級紙條。', nogl: '這個瀏覽器不支援 WebGL2，換一個新版瀏覽器就能玩。', aria: '遊戲畫面'
    },
    en: {
      name: 'PILI PA NIAN', tagline: 'One little girl against ten thousand beasts',
      start: 'Fight', go: 'Continue', stages: 'Calendar', settings: 'Settings', help: 'How to play', back: 'Back',
      s1: 'Little New Year', s1b: 'Temple yard', s2: 'New Year’s Eve', s2b: 'Old street', cai: 'Fortune’s Day', caib: 'Gold and jade market', s3: 'Lantern Festival', s3b: 'Lantern square', sky: 'Jade Emperor’s Day', skyb: 'Until dawn',
      month12: 'Twelfth month', month1: 'First month', locked1: 'Clear {n} first', best: 'Best {n}', horde: '{n} beasts',
      seal0: 'Clear them all and beat the great Nian', seal1: 'Clear {n} with one ultimate', seal2: 'Catch {n} in one loop', skyGoal: 'No ending. How many rounds can you last?',
      pause: 'Paused', resume: 'Keep going', retry: 'Retry', quit: 'Calendar', next: 'Next day',
      music: 'Music', sfx: 'Effects', flash: 'Less flashing', vfx: 'Effect quality', vfx_auto: 'Auto', vfx_low: 'Low', vfx_mid: 'Medium', vfx_high: 'High', lang: 'Language', langName: 'English', on: 'On', off: 'Off', reset: 'Erase progress', resetAsk: 'Really erase? Press again',
      rank: 'Rank {n}', fresh: 'New spell', max: 'Awakens',
      won: 'Happy New Year', lost: 'Buried in beasts', skyDone: 'Dawn', wonSub: 'Not one left. The street is quiet.', lostSub: '{n} were left. Train a little and come back.', skySub: 'You lasted {n} rounds',
      rScore: 'Score', rTotal: 'Beasts cleared', rUlt: 'Best ultimate', rLoop: 'Fullest loop', rLv: 'Girl’s level', unit: '', newBest: 'New best',
      bossName: 'Great Nian', bossCome: 'The great Nian is here', roundN: 'Round {n}', left: 'Left', foeLv: 'Beasts Lv {n}', foeUp: 'Beasts reach Lv {n}', giantCome: 'A giant Nian', giantWarn: 'A giant is coming', giantWarnSub: 'Back off first', bossWarn: 'The great Nian is near', bossWarnSub: 'Save your ultimate', m_rain: 'Red envelope rain', mb_rain: 'Run out and grab the coins', m_squad: 'Elite squad', mb_squad: 'Each one drops a string of coins', m_relics: 'Everything is ready', mb_relics: 'Step on whatever glows',
      crowd: 'Surrounded! Run', coins: 'Coins', tickGiant: 'G', tickBoss: 'B', auto: 'Auto', autoIn: 'Auto {n}s', slips: 'Pick an upgrade',
      n_rocket: 'rockets {v}', n_sparkler: 'flares {v}', n_bee: 'darts {v}', n_thunder: 'bolts {v}', n_bomb: 'bangers {v}', n_fountain: 'trees {v}', n_dragon: 'dragons {v}', v_dmg: 'damage {v}', v_cd: 'every {v}s', v_r: 'area {v}', v_links: 'leaps {v}', v_orbit: 'radius {v}', join: ', ',
      v_power: 'All damage {v}', v_haste: 'Spell and Light cooldown {v}', v_wide: 'All areas {v}', v_feet: 'Speed {v}', v_luck: 'Experience {v}', v_pull: 'coin reach {v}', v_charm: 'Health {v}', v_heal: 'heal 45 now', v_long: 'String length {v}', combo: 'Streak', ultN: 'Ultimate: {n}', loopN: 'Loop: {n}', levelup: 'LEVEL UP', awaken: 'AWAKENED',
      mid: 'Light', big: 'Ultimate', dash: 'Dash', whirl: 'Whirl', keyA: 'Click / Space', keyB: 'Right / E', keyC: 'Shift', keyD: 'Q', whirlN: 'Whirl: {n}', mastery: 'Your moves reach Lv {n}',
      shop: 'Train', fight: 'Go', tabGirl: 'Girl', tabPet: 'Beasts', tabWear: 'Outfits', train: 'Raise', full: 'Max', bring: 'Bring', along: 'With you', wear: 'Wear', worn: 'Worn', get: 'Buy', petNeed: 'Comes when you first clear {n}', petHome: '{n} has joined you. Bring it along from Train.',
      form0: 'Evolves at Lv 5', form1: 'Turns divine at Lv 10', form2: 'Divine form',
      t_hp: 'Sturdy', td_hp: 'Max health', t_dmg: 'Better powder', td_dmg: 'All damage', t_quick: 'Nimble', td_quick: 'Spell and move cooldowns', t_ult: 'Firework master', td_ult: 'Ultimate charge needed', t_feet: 'Light steps', td_feet: 'Running speed', t_purse: 'Good fortune', td_purse: 'Lucky money per night',
      p_lion: 'Dancing lion', pd_lion: 'Pounces into the crowd; leaps more often as it evolves', p_phoenix: 'Vermilion bird', pd_phoenix: 'Swoops through and leaves fire behind', p_tortoise: 'Black tortoise', pd_tortoise: 'Quakes stun the crowd, and it takes a hit for you now and then', p_qilin: 'Qilin', pd_qilin: 'Calls chain lightning and heals you now and then',
      o_red: 'Red jacket', od_red: 'Health +10', o_lion: 'Lion dancer', od_lion: 'Beast damage +20%', o_porcelain: 'Blue porcelain', od_porcelain: 'All areas +5%', o_rabbit: 'Moon rabbit', od_rabbit: 'Running speed +5%', o_wuxia: 'Wandering hero', od_wuxia: 'Dash cooldown -20%', o_caishen: 'Little fortune god', od_caishen: 'Lucky money +20%', o_crown: 'Phoenix crown', od_crown: 'Ultimate charge -12%',
      r_drum: 'Great drum', r_stall: 'Firework stall', r_bowl: 'Treasure bowl', r_lamp: 'Wishing lantern', new_r_drum: 'Step on the glowing drum: three beats throw the crowd back', new_r_stall: 'Step on the stall and every firework goes off', new_r_bowl: 'Step on the treasure bowl for coins and extra lucky money', new_r_lamp: 'Step on the lantern to heal and call down fire',
      teach4: 'Surrounded? Tap Dash. Nothing hurts you on the way', teach4k: 'Surrounded? Press Shift to dash. Nothing hurts you on the way', teach5: 'Tap Whirl to drag them together and burst', teach5k: 'Press Q for Whirl: it drags them together and bursts',
      teach6: 'Slips on the left: tap one to upgrade, or the first is taken for you', teach6k: 'Slips on the left: press 1, 2 or 3 to upgrade, or the first is taken for you',
      teach0: 'Use the pad on the left to run. Spells cast themselves', teach0k: 'Move the mouse or use arrow keys to run. Spells cast themselves', teach1: 'Tap Light to set off the string behind you', teach1k: 'Left-click or press Space to set off the string behind you', teach2: 'Run a circle around them, then light it: the whole loop blows', teach3: 'Ultimate is full. Tap Ultimate', teach3k: 'Ultimate is full. Right-click or press E',
      new_fat: 'Fat Nian: tough, but drops many coins', new_quick: 'Quick Nian: fast, so keep moving', new_bull: 'Bull Nian: step off the red line', new_water: 'Water Nian: watch for the water balls', new_giant: 'Giant Nian: drops a peach that heals you', new_boss: 'Dodge the red line. Dizzy means extra damage',
      s_rocket: 'Bottle rockets', d_rocket: 'Home in on beasts and burst', a_rocket: 'Nine at a time, bigger blasts', s_sparkler: 'Sparklers', d_sparkler: 'Sparks circle you and burn whatever is close', a_sparkler: 'Eight flares make a great fire wheel',
      s_bee: 'Beehive', d_bee: 'A spray of darts that pierce the crowd', a_bee: 'Thirty darts in every direction', s_thunder: 'Thunder god', d_thunder: 'Lightning leaps from beast to beast', a_thunder: 'Five bolts, twenty beasts each',
      s_bomb: 'Big banger', d_bomb: 'Lands where they are thickest', a_bomb: 'Five at once', s_fountain: 'Fire tree', d_fountain: 'Burns inside the crowd for seconds', a_fountain: 'Five fire trees at once', s_dragon: 'Fire dragon', d_dragon: 'Swims right across the screen', a_dragon: 'Three dragons together', s_gong: 'Gong', d_gong: 'Knocks back everything near you', a_gong: 'Rings further and hits harder',
      s_power: 'Heavy powder', d_power: 'All damage +14%', s_haste: 'Quick hands', d_haste: 'Spells and Light recharge faster', s_wide: 'Big show', d_wide: 'All areas +9%', s_feet: 'Quick feet', d_feet: 'Running speed +8%', s_luck: 'Good fortune', d_luck: 'Experience +12%, coins fly from further', s_charm: 'Lucky charm', d_charm: 'Max health +22, heal 45 now', s_long: 'Longer string', d_long: 'A longer string makes loops easier',
      h1t: 'Run', h1: 'You only steer. Your fire wheel burns any beast it touches and spells cast themselves. Beasts that touch you cost health, and standing still gets you surrounded.', h2t: 'Light, Dash, Whirl', h2: 'Light blows the string behind you; circle a crowd first and it all goes off. Dash cuts through unhurt and leaves fire. Whirl drags them together and bursts.', h3t: 'Ultimate', h3: 'Beasts you clear charge it. Tap it when full: fireworks fill the screen and nothing can hurt you.', h4t: 'Level up', h4: 'The beasts keep levelling and so do you. Each level slides in three slips: pick one within 6 seconds or the first is taken for you. Spells awaken at rank 6. Spend each night’s lucky money in Train on the girl, her beast and outfits.', h5: 'On a computer: she runs to the mouse pointer. Left-click for Light, right-click for the ultimate. Or arrow keys or WASD, with Space, Shift, Q and E. Press 1, 2 or 3 to pick a slip.', nogl: 'This browser has no WebGL2. A current browser will run the game.', aria: 'Game'
    }
  };
  PN.STR = T; PN.lang = 'zh';
  PN.t = (k, p) => PN.fmt(T[PN.lang][k] !== undefined ? T[PN.lang][k] : k, p);
  PN.pickLang = () => {
    const q = globalThis.location && /[?&]lang=(zh|en)/.exec(location.search);
    return q ? q[1] : (PN.save.data.settings.lang || (globalThis.navigator && !/^zh/i.test(navigator.language || 'zh') ? 'en' : 'zh'));
  };
})();
