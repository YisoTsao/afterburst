/* All player-facing text. Traditional Chinese and English. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  AB.STR = {
    zh: {
      title: '爆後追光', subtitle: 'AFTERBURST', tagline: '等牠們連成一片，再放手。一次爆炸，點亮整扇窗。',
      play: '開始', continue: '繼續 {id}', endless: '長夜模式', endlessLock: '通過 1-4 後開放', forge: '燈匠工坊', codex: '夜之圖鑑', settings: '設定', back: '返回', pause: '暫停', resume: '繼續', retry: '重來', toMap: '回到關卡', next: '下一關', start: '點燈', again: '再來一局',
      mapTitle: '選擇一扇窗', ch1: '裂光庭', ch2: '折鏡灣', ch3: '日蝕井', stars: '{n} / 36', dust: '光屑', best: '最佳 {n}', locked: '先點亮前一扇窗',
      'l1-1': '第一道光', 'l1-2': '三色', 'l1-3': '飛蛾', 'l1-4': '蛾后', 'l2-1': '折射', 'l2-2': '重甲', 'l2-3': '背光', 'l2-4': '萬花鏡', 'l3-1': '闔眼', 'l3-2': '針雨', 'l3-3': '永夜', 'l3-4': '日蝕', lendless: '長夜',
      'b1-1': '爆炸會點亮玻璃。讓一隻的爆炸，引爆下一隻。', 'b1-2': '紅炸一圈，綠劈兩隻，藍射穿一線。', 'b1-3': '飛蛾專吃亮著的玻璃。同一片再炸一次就會鑲金，牠們咬不動。', 'b1-4': '她落在玻璃上進食時，受到的傷害加倍。在她身邊連爆最有效。', 'b2-1': '甩出的光碰到銀鏡會反彈，反彈後更痛。', 'b2-2': '重甲走得慢，要連爆很多次才會倒，但牠自己的爆炸特別大。', 'b2-3': '鏡甲正面會彈開光，卻擋不住爆炸。炸牠旁邊的。', 'b2-4': '鏡面只擋得住光。引爆牠身邊的敵人，直接震碎牠。', 'b3-1': '夜色會合攏。圈外的敵人會被削弱，圈外的光也很快熄滅。', 'b3-2': '長針成排刺向爐心，先清掉牠們。', 'b3-3': '所有夜裡的東西都來了。', 'b3-4': '先打碎兩側的扣環，核心才會受傷。', bendless: '窗亮了就換下一扇，夜會越來越快。',
      goal1: '點亮整扇窗', goal1b: '擊敗首領', goal2: '爐心最多受傷一次', g_tuned: '{n} 片玻璃鑲金', g_combo: '一次連爆 {n} 隻', g_armor: '爐心毫髮無傷',
      left: '還有 {n} 片未亮', floor: '第 {n} 扇', w_none: '空手', w_red: '散射', w_green: '追蹤', w_blue: '長矛',
      ringbreak: '光環碎了', full: '滿了，甩出去！', eaten: '被吃掉了', immune: '正面擋下', claspfirst: '先打碎扣環', claspdown: '扣環碎裂', exposed: '核心露出來了',
      queen: '蛾后', prism: '萬花鏡', eclipse: '日蝕',
      bannerBoss: '{name} 來了', bannerNight: '夜色合攏', bannerNightSub: '把光收進圈內', ev_storm: '光雨', ev_stormSub: '{c}光正從上方落下', bannerFloor: '第 {n} 扇窗', c0: '紅', c1: '綠', c2: '藍', c3: '白',
      tut0: '點一下<b class="c0">紅色光核</b>，把它引爆', tut1: '<b>按住不放</b>，把散開的光吸到身邊', tut2: '把光環拖近牠們，線連起來就<b>放開</b>', tut3: '一隻引爆下一隻。等更多隻走進窗裡，<b>線越多，爆得越長</b>', tut4: '爆炸會點亮玻璃，連得越長越亮。<b>點亮整扇窗</b>就過關',
      teach_colors: '<b class="c0">紅</b>炸一圈，<b class="c1">綠</b>劈向兩隻，<b class="c2">藍</b>射穿一線', teach_moth: '同一片玻璃<b>再炸一次會鑲金</b>，飛蛾咬不動', teach_mirrors: '瞄準<b>銀鏡</b>，虛線是反彈後的方向', teach_bulwark: '重甲要<b>炸好幾次</b>，先用牠旁邊的敵人', teach_mirrorfoe: '光打不穿正面，<b>爆炸可以</b>', teach_night: '粉紅圈合攏時，<b>留在圈內吸光</b>', teach_needle: '長針一碰就碎，也能<b>接上連爆</b>',
      longest: '最長連爆 {n}', chainNow: '連爆 {n} · ×{m}', armorLabel: '爐心護甲', hintEmpty: '這裡沒有光——往<b>光流或光核</b>那邊按住',
      tier0: '連爆',
      tier1: '漂亮',
      tier2: '耀眼',
      tier3: '燎原',
      tier4: '滿窗生輝',
      dawn: '破曉',
      hintDawn: '<b>破曉</b>準備好了。下次放開，整扇窗一起爆',
      ev_swarm: '蜂擁',
      ev_swarmSub: '四面八方都來了，等牠們連起來',
      teach_herd: '按住時敵人會<b>被你吸成一團</b>，別讓牠們碰到手',
      teach_prism: '別急著打牠，<b>在牠身邊連爆</b>',
      u_blast: '烈焰',
      d_blast: '紅色爆炸範圍 +20%',
      u_fork: '分枝',
      d_fork: '綠色爆炸多劈向 1 隻（2 → 3 隻）',
      u_beam: '稜鏡',
      d_beam: '藍色爆炸多射 1 個方向（第 2 層再 +2）',
      u_dawn: '晨星',
      d_dawn: '破曉累積快約 24%（46 → 37 次爆炸）',
      draft: '選一道光', draftSub: '只在這一關有效',
      u_magnet: '磁場', d_magnet: '吸光和聚怪範圍 +45（約 +22%）', u_capacity: '大光環', d_capacity: '光環能多帶 45 顆光，能打倒更多第一波', u_echo: '回聲', d_echo: '爆炸有 30% 機率原地再爆一次', u_turret: '玻璃砲', d_turret: '亮著的玻璃每 2.7 秒射出 5 道追蹤光', u_ember: '餘燼', d_ember: '每擊倒 14 隻，留下一顆光核', u_thorn: '荊棘環', d_thorn: '光環灼傷碰到的敵人（0.8 傷害）', u_slow: '凝時', d_slow: '按住時慢動作 +1.1 秒', u_mirror: '銀面', d_mirror: '反彈後的光傷害 +1', u_armor: '修補', d_armor: '修好 1 片爐心護甲',
      won: '窗亮了', wonBoss: '長夜退去', wonAll: '最後一扇窗也亮了', lost: '爐心熄滅', lostSub: '窗上還有 {n} 片未亮', lostBoss: '{name} 還剩 {n}%', score: '分數', bestChain: '最長連爆', tunedN: '鑲金玻璃', earned: '獲得光屑', newBest: '新紀錄', floors: '點亮的窗',
      forgeSub: '永久強化，每一關都有效', max: '已完成', f_wick: '粗燈芯', fd_wick: '開局多一片護甲', f_lens: '聚光鏡', fd_lens: '吸光範圍加大', f_frame: '寬燈框', fd_frame: '光環容量加大', f_kiln: '老窯', fd_kiln: '爆炸更容易點亮玻璃', f_spark: '火種', fd_spark: '開局多一顆光核', f_choice: '第四道光', fd_choice: '每次選強化多一張',
      codexSub: '牠們胸口的顏色，決定倒下時怎麼爆', unknown: '還沒遇過', n_husk: '空殼', x_husk: '直直走向爐心。成群結隊，最適合串成連爆。', n_dart: '飛梭', x_dart: '成縱隊快速突進，一道藍光就能串起整排。', n_moth: '飛蛾', x_moth: '不理爐心，只吃亮著的玻璃。牠停下來時最好打。', n_bulwark: '重甲', x_bulwark: '很慢也很硬。用旁邊的爆炸磨掉牠，牠倒下時會炸得特別大。', n_mirror: '鏡甲', x_mirror: '正面彈開所有光，擋不住爆炸。', n_needle: '長針', x_needle: '整排高速衝刺，一碰就碎，爆炸比較小。', n_queen: '蛾后', x_queen: '停在玻璃上進食時弱點全開。在她身邊連爆。', n_prism: '萬花鏡', x_prism: '鏡面會彈開光，但震波照樣穿過去。', n_eclipse: '日蝕', x_eclipse: '兩個扣環守著核心。別讓牠碰到爐心。',
      music: '音樂', sfx: '音效', flash: '減少閃爍與震動', lang: '語言', reset: '清除所有進度', resetAsk: '確定清除？再按一次', on: '開', off: '關', mute: '靜音', keys: '滑鼠或單指遊玩。Esc 暫停，M 靜音，1 到 4 選強化。'
    },
    en: {
      title: 'AFTERBURST', subtitle: '爆後追光', tagline: 'Wait until they link up. Let go. Light the whole window with one blast.',
      play: 'Play', continue: 'Continue {id}', endless: 'Long night', endlessLock: 'Opens after 1-4', forge: 'Lampwright', codex: 'Night codex', settings: 'Settings', back: 'Back', pause: 'Paused', resume: 'Resume', retry: 'Retry', toMap: 'Levels', next: 'Next window', start: 'Light it', again: 'Play again',
      mapTitle: 'Choose a window', ch1: 'Shatterlight Court', ch2: 'Mirror Bay', ch3: 'Eclipse Well', stars: '{n} / 36', dust: 'Light dust', best: 'Best {n}', locked: 'Light the previous window first',
      'l1-1': 'First light', 'l1-2': 'Three colours', 'l1-3': 'Moths', 'l1-4': 'Moth Queen', 'l2-1': 'Refraction', 'l2-2': 'Bulwarks', 'l2-3': 'From behind', 'l2-4': 'Kaleidoscope', 'l3-1': 'Closing eye', 'l3-2': 'Needle rain', 'l3-3': 'Endless dark', 'l3-4': 'Eclipse', lendless: 'Long night',
      'b1-1': 'Bursts light the glass. Make each foe set off the next.', 'b1-2': 'Red bursts in a ring, green forks to two foes nearby, blue lances straight through.', 'b1-3': 'Moths eat lit glass. Burst the same pane again to gild it, and they cannot bite.', 'b1-4': 'While she lands to feed she takes double damage. Set off chains beside her.', 'b2-1': 'Thrown light bounces off silver mirrors and hits harder after.', 'b2-2': 'Bulwarks are slow and take many bursts, but their own burst is huge.', 'b2-3': 'Mirror shields turn light away, not explosions. Burst whatever stands beside them.', 'b2-4': 'Its mirrors only stop light. Set off the foes around it and shake it apart.', 'b3-1': 'The night closes in. Foes outside the ring weaken, and light there dies fast.', 'b3-2': 'Rows of needles dive at the reactor. Clear them first.', 'b3-3': 'Everything in the dark is here.', 'b3-4': 'Break both clasps before the heart can be hurt.', bendless: 'Finish a window and the next one opens. The night gets faster.',
      goal1: 'Light the whole window', goal1b: 'Defeat the boss', goal2: 'Reactor hit once at most', g_tuned: '{n} gold-rimmed panes', g_combo: 'Chain {n} in one go', g_armor: 'Reactor never hit',
      left: '{n} panes still dark', floor: 'Window {n}', w_none: 'Empty', w_red: 'Scatter', w_green: 'Homing', w_blue: 'Spear',
      ringbreak: 'Ring broken', full: 'Full. Throw it!', eaten: 'Eaten', immune: 'Blocked', claspfirst: 'Break the clasps first', claspdown: 'Clasp broken', exposed: 'The heart is open',
      queen: 'Moth Queen', prism: 'Kaleidoscope', eclipse: 'Eclipse',
      bannerBoss: '{name} arrives', bannerNight: 'Night closes in', bannerNightSub: 'Gather light inside the ring', ev_storm: 'Light rain', ev_stormSub: '{c} light is falling from above', bannerFloor: 'Window {n}', c0: 'Red', c1: 'Green', c2: 'Blue', c3: 'White',
      tut0: 'Tap the <b class="c0">red core</b> to set it off', tut1: '<b>Press and hold</b> to pull the light in', tut2: 'Drag your ring near them. When lines appear, <b>let go</b>', tut3: 'Each one sets off the next. Let more walk in: <b>more lines, longer chain</b>', tut4: 'Bursts light the glass, and long chains burn brighter. <b>Light the whole window</b> to win',
      teach_colors: '<b class="c0">Red</b> bursts in a ring, <b class="c1">green</b> forks to two, <b class="c2">blue</b> lances through', teach_moth: '<b>Burst a pane again to gild it</b>, and moths cannot bite', teach_mirrors: 'Aim at the <b>silver mirror</b>. The dotted line shows the bounce', teach_bulwark: 'Bulwarks take <b>several bursts</b>. Use the foes around them', teach_mirrorfoe: 'Light cannot get past the front. <b>Explosions can</b>', teach_night: 'When the pink ring closes, <b>gather inside it</b>', teach_needle: 'Needles break at a touch, and they <b>carry a chain</b> too',
      longest: 'Longest {n}', chainNow: 'Chain {n} · ×{m}', armorLabel: 'Reactor armour', hintEmpty: 'No light here — hold over a <b>stream or a core</b>',
      tier0: 'Chain',
      tier1: 'Lovely',
      tier2: 'Dazzling',
      tier3: 'Wildfire',
      tier4: 'Window ablaze',
      dawn: 'Daybreak',
      hintDawn: '<b>Daybreak</b> is ready. Your next release sets off the whole window',
      ev_swarm: 'Swarm',
      ev_swarmSub: 'They come from every side. Let them link up',
      teach_herd: 'Holding <b>herds foes into a clump</b>. Do not let them touch your hand',
      teach_prism: 'Do not shoot it. <b>Chain beside it</b>',
      u_blast: 'Blaze',
      d_blast: 'Red burst radius +20%',
      u_fork: 'Branches',
      d_fork: 'Green bursts fork to 1 more foe (2 → 3)',
      u_beam: 'Prism cut',
      d_beam: 'Blue bursts lance in 1 more direction (+2 more at tier 2)',
      u_dawn: 'Morning star',
      d_dawn: 'Daybreak fills ~24% faster (46 → 37 bursts)',
      draft: 'Choose a light', draftSub: 'Lasts for this level',
      u_magnet: 'Magnet', d_magnet: 'Pull radius +45 (~+22%) for light and foes', u_capacity: 'Wide ring', d_capacity: 'Carry 45 more light, so the first hit fells more', u_echo: 'Echo', d_echo: 'Bursts have a 30% chance to go off again', u_turret: 'Glass guns', d_turret: 'Lit panes fire 5 homing shots every 2.7s', u_ember: 'Embers', d_ember: 'Every 14 kills leaves a core behind', u_thorn: 'Thorn ring', d_thorn: 'Your ring burns touching foes (0.8 damage)', u_slow: 'Still time', d_slow: 'Slow motion lasts +1.1s while you hold', u_mirror: 'Silvering', d_mirror: 'Bounced light deals +1 damage', u_armor: 'Mend', d_armor: 'Repair 1 armour petal',
      won: 'The window is lit', wonBoss: 'The night retreats', wonAll: 'The last window is lit', lost: 'The reactor went dark', lostSub: '{n} panes were still dark', lostBoss: '{name} had {n}% left', score: 'Score', bestChain: 'Longest chain', tunedN: 'Gold-rimmed', earned: 'Light dust earned', newBest: 'New best', floors: 'Windows lit',
      forgeSub: 'Permanent upgrades for every level', max: 'Complete', f_wick: 'Thick wick', fd_wick: 'Start with one more armour petal', f_lens: 'Condenser', fd_lens: 'Pull light from farther away', f_frame: 'Broad frame', fd_frame: 'Carry more light', f_kiln: 'Old kiln', fd_kiln: 'Bursts light glass more easily', f_spark: 'Tinder', fd_spark: 'Start with one more core', f_choice: 'Fourth light', fd_choice: 'One more card in every draft',
      codexSub: 'The colour in their chest decides how they burst', unknown: 'Not met yet', n_husk: 'Husk', x_husk: 'Walks straight for the reactor. Comes in crowds, perfect for chains.', n_dart: 'Dart', x_dart: 'Rushes in single file. One blue lance can thread them all.', n_moth: 'Moth', x_moth: 'Ignores the reactor and eats lit glass. Easiest to hit while it feeds.', n_bulwark: 'Bulwark', x_bulwark: 'Slow and tough. Wear it down with bursts nearby; its own is enormous.', n_mirror: 'Mirror guard', x_mirror: 'Turns all light away from the front, but not explosions.', n_needle: 'Needle', x_needle: 'Dives in rows. Breaks at a touch, with a smaller burst.', n_queen: 'Moth Queen', x_queen: 'Wide open while feeding on glass. Chain beside her.', n_prism: 'Kaleidoscope', x_prism: 'Its mirrors turn light away, but shockwaves pass right through.', n_eclipse: 'Eclipse', x_eclipse: 'Two clasps guard the heart. Keep it off the reactor.',
      music: 'Music', sfx: 'Effects', flash: 'Less flashing and shaking', lang: 'Language', reset: 'Erase all progress', resetAsk: 'Really erase? Press again', on: 'On', off: 'Off', mute: 'Mute', keys: 'Mouse or one finger. Esc pauses, M mutes, 1 to 4 pick an upgrade.'
    }
  };
  AB.pickLang = () => {
    const q = new URLSearchParams(location.search).get('lang'), all = [q, AB.save.data.settings.lang, ...(navigator.languages || [navigator.language])];
    for (const l of all) { if (!l) continue; if (/^zh|hant|-(tw|hk|mo)\b/i.test(l)) return 'zh'; if (/^en/i.test(l)) return 'en'; }
    return 'en';
  };
  AB.lang = 'en';
  AB.t = (k, p) => { const v = AB.STR[AB.lang][k] ?? AB.STR.en[k] ?? k; return p ? AB.fmt(v, p) : v; };
})();
