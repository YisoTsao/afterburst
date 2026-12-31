/* 劈哩啪年 V3: every word the player reads, in both languages, and nothing else. The rules and the pages never hold a sentence:
   data keep their numbers, and `name`, `text`, `lines` and so on are looked up here each time they are read, so a change
   of language shows at once. Keys of zh and en must match; tests/v3words.test.js checks it.
   {n} and the like are filled in by PN.t3. After changing this file run: bun run fonts */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3;
  const W = PN.STR3 = {
    zh: {
      weapons: {
        fire: { name: '仙女棒', lines: ['二朵火靈繞身，碰到就燒', '多一朵火靈，傷害 12 → 16，圈子變大', '命中後灼燒二秒，每秒 5', '轉一圈 1.8 → 1.2 秒', '火圈每三秒向外擴張到 110'], branch: { A: ['焚天火輪', '火靈命中時把年獸推開'], B: ['地獄業火', '沿路留下火焰，持續燒二秒'] }, fuse: ['火焰龍捲', '火圈擴張時把圈外年獸拉近'], wake: ['朱雀橫掃', '大招：朱雀掃過前方一整條寬路'] },
        charm: { name: '驅邪符', lines: ['朝最近的年獸射出一張符', '一次 1 → 3 張', '每張可再穿過二隻', '一次 3 → 5 張', '最後一擊再分成二張'], branch: { A: ['萬符歸宗', '所有符集中射向精英'], B: ['天女散花', '同時朝八個方向射出'] }, fuse: ['萬符穿心', '每穿過一隻，傷害增加 8%'], wake: ['天師敕令', '大招：巨符壓在最擠的地方'] },
        cracker: { name: '大龍炮', lines: ['丟向最擠的地方，炸開一片', '一次 1 → 2 串，分開落下', '每串再噴出四片碎片', '引爆 0.55 → 0.3 秒', '炸倒的年獸有 20% 機會再爆一次'], branch: { A: ['萬響齊鳴', '再爆一次的機會提高到 40%'], B: ['轟天雷', '二串合成一顆，範圍與傷害大增'] }, fuse: ['百連爆竹', '每輪再補三個小爆炸'], wake: ['年夜盛宴', '大招：連續轟炸五個地方'] },
        coin: { name: '五帝錢', lines: ['銅錢命中後再彈跳二次', '彈跳 2 → 4 次', '一次 1 → 2 枚', '每次彈跳傷害增加 10%', '最後飛回來，沿路再打一次'], need3: '累計擊倒 500 隻', branch: { A: ['聚財', '優先追精英，每跳傷害更高'], B: ['散財', '每次多丟二枚'] }, fuse: ['金幣風暴', '飛回來的傷害加倍'], wake: ['八方來財', '大招：八枚巨錢射出再折返'] },
        sword: { name: '桃木劍', lines: ['朝移動方向揮出大範圍斬擊', '斬擊距離 78 → 98', '身後追加一道反斬', '揮劍間隔 0.7 → 0.5 秒', '每三斬射出一道穿透劍氣'], need3: '累計衝刺 20 次', branch: { A: ['破軍', '正面斬擊傷害增加 60%'], B: ['回雪', '反斬擴大到整個後方'] }, fuse: ['御劍術', '每第三斬改為六劍齊射'], wake: ['劍雨', '大招：八把劍落在精英身邊'] },
        lantern: { name: '鎮魂燈', lines: ['在腳下留燈，燈光內持續傷害', '燈光半徑 60 → 75', '燈光內年獸慢 20%', '燈留得更久，最多三盞', '相近的燈連成傷害線'], need3: '完成第 4 波', branch: { A: ['鎮守', '站在燈光裡，受傷減少 15%'], B: ['引魂', '燈會慢慢把年獸吸過去'] }, fuse: ['八卦燈陣', '燈與燈的連線傷害加倍'], wake: ['滿城燈火', '大招：打中所有年獸並讓牠們變慢'] },
        dragon: { name: '小神龍', lines: ['神龍穿過最近的獸群', '神龍寬度 30 → 42', '飛回來時再打一次', '出擊間隔 1.5 → 1.1 秒', '第二條龍輪流出擊'], need3: '擊敗年獸王', branch: { A: ['游龍', '穿行距離大幅增加'], B: ['護主', '第二條龍改為繞著你轉'] }, fuse: ['金龍降世', '龍擊後持續灼燒三秒'], wake: ['金龍穿場', '大招：金龍來回穿過全場'] },
        bee: { name: '蜂炮', lines: ['朝最擠的方向齊射三發', '一次 3 → 5 發', '每發傷害 10 → 14', '一次 5 → 7 發', '傷害 14 → 18，再穿過一隻'] },
        fan: { name: '芭蕉扇', lines: ['朝最擠的方向颳出強風', '扇形 90° → 120°', '風距 125 → 155', '追加一道風刃', '每三次颳出一個小旋風'], need3: '累計擊倒 30 隻精英', branch: { A: ['破陣', '擊退距離加倍'], B: ['逆風', '擊退改為聚攏'] }, fuse: ['無盡狂風', '小旋風停留更久'], wake: ['風神令', '大招：前方半圓全部吹飛'] },
        hammer: { name: '鐵花錘', lines: ['左掃、右掃、第三錘砸地。砸到鐵水就炸開鐵花', '砸地範圍 58 → 74', '鐵花會引爆旁邊的鐵水，一路炸下去', '出錘間隔 0.72 → 0.54 秒', '砸地再震出一圈，把外圍年獸推開'], branch: { A: ['開山錘', '砸地範圍更大，傷害增加 60%'], B: ['流火錘', '左掃右掃也會甩出鐵水'] }, fuse: ['萬點金', '鐵花炸開後落下鐵雨，持續灼燒'], wake: ['火樹銀花', '大招：七棵鐵花樹圍著你升起，最後一起炸開'] },
        chain: { name: '鐵鍊球', lines: ['拖著一顆鐵球，甩到誰就打誰', '鍊子 62 → 80', '鐵球變大一圈', '甩球間隔 1.8 → 1.2 秒', '鐵球燒紅，碰到鐵水就炸開鐵花'] },
        bellows: { name: '大風箱', lines: ['每三秒鼓出熱風，把年獸推開', '熱風範圍 90 → 115', '熱風讓年獸灼燒二秒', '鼓風間隔 3 → 2.2 秒', '吹過的鐵水變大，也留得更久'] },
        ladle: { name: '鐵水瓢', lines: ['朝最擠的地方潑一瓢，留下鐵水', '一次 1 → 2 瓢', '落地傷害 18 → 28', '間隔 2.4 → 1.8 秒', '鐵水的灼燒傷害加倍'] }
      },
      passives: {
        wealth: { name: '財神祝福', text: '擊倒掉落的銅錢' },
        wheel: { name: '風火輪', text: '移動速度' },
        knot: { name: '如意結', text: '法寶範圍' },
        peach: { name: '長壽桃', text: '生命上限' },
        glass: { name: '手腳快', text: '法術與放炮冷卻' },
        seal: { name: '破魔印', text: '符咒、劍氣多穿過', unit: ' 隻' },
        luck: { name: '福星高照', text: '暴擊率' },
        bell: { name: '金鐘罩', text: '受到的傷害' },
        cat: { name: '招財貓', text: '拾取距離' },
        pouch: { name: '乾坤袋', text: '符、炮、錢每輪', unit: ' 發' },
        heart: { name: '龍之心', text: '神龍傷害' },
        envelope: { name: '紅包', text: '擊倒時回復 2 點生命的機率' }
      },
      active: {
        dash: { name: '衝刺', text: '衝刺距離' },
        vortex: { name: '漩渦', text: '漩渦半徑' },
        cannon: { name: '放炮', text: '放炮傷害' },
        ult: { name: '大招', text: '大招所需能量' }
      },
      fill: {
        heal: { name: '壓歲桃', text: '回復 20 點生命' },
        cash: { name: '一串銅錢', text: '獲得 30 銅錢' },
        energy: { name: '鼓聲助陣', text: '大招能量增加 25' }
      },
      maps: {
        temple: { name: '廟埕', tag: '第一章', text: '寬闊的廟前廣場，沒有東西擋路。' },
        market: { name: '老街夜市', tag: '第二章', text: '兩條長巷夾在攤車之間，適合直線穿刺。' },
        river: { name: '河岸燈會', tag: '第三章', text: '三座橋連著兩岸，橋上最容易被夾住。' }
      },
      masks: {
        red: { name: '赤獅', text: '平衡，沒有加成' },
        blue: { name: '青獅', text: '移動速度 +10%，生命 −10' },
        gold: { name: '金獅', text: '燈陣經驗 +10，倒數少 3 秒' }
      },
      tiers: {
        std: { name: '標準', text: '約 5 分鐘，4:00 年獸王登場' },
        gong: { name: '鑼鼓喧天', text: '年獸更多更快，精英更常來' },
        blast: { name: '鞭炮齊鳴', text: '最吵的一條街，銅錢也最多' }
      },
      mods: {
        hp: '生命',
        speed: '移動速度',
        hurt: '受到的傷害',
        power: '傷害',
        wait: '法寶間隔',
        wide: '法寶範圍',
        energy: '大招能量',
        xp: '經驗',
        coin: '銅錢',
        dash: '衝刺間隔',
        lamp: '點燈時間',
        gap: '下一組燈的等待',
        ringHeal: '圍陣回血',
        foeHp: '年獸生命',
        foeSpeed: '年獸速度',
        herd: '年獸數量',
        elite: '精英數量',
        giant: '巨獸生命',
        king: '年獸王生命',
        crit: '暴擊率'
      },
      fates: {
        bright: { name: '燈火通明', poem: '三盞紅燈照夜明，一圈爆竹一身輕' },
        tailwind: { name: '一路順風', poem: '東風送腳過長街，年獸也趁好風來' },
        thunder: { name: '春雷動地', poem: '一聲春雷驚百獸，醒來個個是頭頭' },
        fortune: { name: '財源廣進', poem: '滿地銅錢響叮噹，彎腰撿時小心傷' },
        crowd: { name: '人山人海', poem: '看戲的比唱戲多，一鑼敲醒一山坡' },
        drums: { name: '鼓足幹勁', poem: '鼓點催得手腳快，震醒巨獸也出來' },
        tamer: { name: '擒王之日', poem: '胸中烈火一把燒，王在街尾也磨刀' },
        pine: { name: '松柏長青', poem: '老松站得穩如山，走起路來慢三分' },
        hawk: { name: '鷹眼如炬', poem: '一眼看穿千重影，輕裝上陣要當心' },
        river: { name: '海闊天空', poem: '一掌推開三里浪，收回袖子慢半場' },
        swallow: { name: '燕子穿簾', poem: '燕子來回穿簾過，翅膀單薄怕風波' },
        moon: { name: '月圓人圓', poem: '一輪明月接一輪，照見年獸也急行' },
        ember: { name: '星火燎原', poem: '一點星火能燒天，自己也只薄如紙' },
        snow: { name: '瑞雪兆豐年', poem: '大雪蓋街腳步輕，爆竹聲也悶三分' }
      },
      boons: {
        ox: { name: '福牛' },
        tiger: { name: '猛虎' },
        rat: { name: '金鼠' },
        rabbit: { name: '玉兔' },
        monkey: { name: '靈猴' },
        dragon: { name: '游龍' },
        dog: { name: '守門犬' },
        boar: { name: '山豬' },
        rooster: { name: '報曉雞' },
        horse: { name: '快馬' },
        sheep: { name: '三羊' },
        snake: { name: '靈蛇' }
      },
      titles: {
        watch: '守歲人',
        reunion: '團圓',
        temple: '廟埕鎮年師',
        market: '夜市鎮年師',
        river: '燈會鎮年師'
      },
      book: {
        chain: { say: '鐵球跟著阿鐵轉身，甩開追上來的年獸。', how: '用阿鐵拿到鐵鍊球。' },
        bellows: { say: '每三秒吹出熱風，推開身邊的年獸。', how: '用阿鐵拿到大風箱。' },
        ladle: { say: '往年獸最擠的地方潑鐵水，讓地面持續灼燒。', how: '用阿鐵拿到鐵水瓢。' },
        nian: { say: '平常怕紅也怕吵，成群結隊就忘了怕', how: '在任何一條街上遇到' },
        quick: { say: '綠毛的年獸趕著回家，誰擋路就撞誰', how: '第 3 波起出沒' },
        elite: { say: '吃過三年的年夜飯沒付錢，所以長得特別壯', how: '第 2 波起出沒' },
        lion: { say: '廟口的石獅守了太久，今晚想跑一跑', how: '第 2 波的巨獸' },
        drum: { say: '把鼓吞進肚子裡，走一步響一聲', how: '第 4 波的巨獸' },
        wind: { say: '每年除夕把紅紙吹得滿街跑的就是牠', how: '第 6 波的巨獸' },
        king: { say: '一年只醒一次，起床氣很大', how: '撐到 4:00 就會登場' },
        fire: { say: '夜市買的一把仙女棒，不知為什麼燒不完', how: '帶著它出門一次' },
        f_fire: { say: '火轉得夠快，風就會跟上來', how: '讓仙女棒進化並融合' },
        charm: { say: '阿嬤手寫的符，筆跡越潦草越有效', how: '帶著它出門一次' },
        f_charm: { say: '一張符穿過一隻，下一隻就更怕一點', how: '讓驅邪符進化並融合' },
        cracker: { say: '整串一起點才是過年的聲音', how: '帶著它出門一次' },
        f_cracker: { say: '鄰居說響到元宵還沒停', how: '讓大龍炮進化並融合' },
        coin: { say: '壓歲錢花不得，丟出去倒是可以', how: '累計擊倒 500 隻' },
        f_coin: { say: '丟出去的錢會帶朋友回來', how: '讓五帝錢進化並融合' },
        sword: { say: '桃木做的，不利，但是年獸最討厭這個味道', how: '累計衝刺 20 次' },
        f_sword: { say: '劍比人先到，人比聲音先到', how: '讓桃木劍進化並融合' },
        lantern: { say: '燈裡住著一位愛管閒事的鄰居', how: '通過第 4 波' },
        f_lantern: { say: '八盞燈，八個方向，誰也別想偷溜', how: '讓鎮魂燈進化並融合' },
        dragon: { say: '還沒長大，但是已經很會擺架子', how: '擊倒年獸王一次' },
        f_dragon: { say: '長大了，架子也跟著長大', how: '讓小神龍進化並融合' },
        fan: { say: '芭蕉葉做的，夏天搧涼，過年搧獸', how: '累計擊倒 30 隻精英' },
        f_fan: { say: '搧一下，風自己會轉彎回來', how: '讓芭蕉扇進化並融合' },
        bee: { say: '鹽水來的朋友，站遠一點', how: '升級時選為副武器' },
        hammer: { say: '打了三十年鐵，過年還是閒不下來', how: '用阿鐵出門一次' },
        f_hammer: { say: '一錘下去，滿天都是花', how: '讓鐵花錘進化並融合' },
        red: { say: '最老的一頂，獅頭紅得最正', how: '出門一次' },
        blue: { say: '脾氣急，跑起來不等人', how: '通過廟埕' },
        gold: { say: '見過大場面，燈一亮就懂', how: '通過老街夜市' },
        temple: { say: '每年的第一串鞭炮都從這裡響起', how: '在廟埕打一局' },
        market: { say: '攤販早就收了，香味還沒散', how: '在老街夜市打一局' },
        river: { say: '河上每一盞燈，都是一個人的願望', how: '在河岸燈會打一局' }
      },
      names: { nian: '小年獸', quick: '綠色快獸', elite: '精英年獸', lion: '石獅巨獸', drum: '鼓獸', wind: '風獸', king: '年獸王' },
      waves: ['廟門開了', '左右夾擊', '快獸來了', '半圓封路', '兩路交叉', '密集包圍', '年獸王'],
      limbs: { fire: { name: '火炮' }, lamp: { name: '燈陣' }, calm: { name: '平安' }, girl: { name: '法寶' }, smith: { name: '打鐵' } },
      talents: {
        root: { name: '新年紅包', text: '銅錢' },
        power: { name: '火力全開', text: '主武器傷害' },
        gun: { name: '加料火藥', text: '放炮傷害' },
        crit: { name: '眼明手快', text: '暴擊率' },
        king: { name: '鎮獸王', text: '對巨獸與年獸王傷害' },
        heavy: { name: '重擊', text: '暴擊傷害' },
        twin: { name: '雙響炮', say: '放炮後緊接著再放一炮，第二炮有 60% 傷害' },
        bloom: { name: '滿地紅', say: '暴擊打倒的年獸會炸開，波及旁邊的同伴' },
        wick: { name: '長明燈芯', text: '點燈倒數', unit: ' 秒' },
        oil: { name: '添燈油', text: '燈陣經驗' },
        heat: { name: '旺火', text: '燈陣大招能量' },
        far: { name: '伸手點燈', text: '點燈距離' },
        spin: { name: '轉走馬燈', text: '漩渦冷卻', unit: ' 秒' },
        kindle: { name: '先點一盞', say: '每組燈一出現，最遠的那盞已經亮著，只要再碰兩盞' },
        echo: { name: '回馬炮', say: '燈陣炸完一秒後，同一塊地再炸一次' },
        peach: { name: '長壽桃', text: '生命上限' },
        guard: { name: '護身符', text: '受到的傷害' },
        pace: { name: '身輕如燕', text: '移動速度' },
        mend: { name: '年糕補氣', text: '每波開始回復生命' },
        dash: { name: '快步', text: '衝刺冷卻', unit: ' 秒' },
        again: { name: '歲歲平安', say: '每局一次，倒下時立刻站起來，回復 40% 生命並震開四周' },
        trail: { name: '踏火而行', say: '衝刺會在身後留下一條火路，持續燒二秒' },
        bless: { name: '開光', text: '法寶範圍' },
        quick: { name: '勤練', text: '法寶與放炮冷卻' },
        helper: { name: '好幫手', text: '副武器傷害' },
        early: { name: '早開竅', text: '法寶進化等級', unit: ' 級' },
        redraw: { name: '手氣好', text: '升級重抽', unit: ' 次' },
        dawn: { name: '天生神力', say: '大招提早到 {dawn} 級覺醒' },
        bees: { name: '帶蜂炮出門', say: '每局開始就帶著副武器蜂炮，而且不佔欄位' },
        coal: { name: '旺爐', text: '鐵水停留時間', unit: ' 秒' },
        steel: { name: '百鍊鋼', text: '砸地範圍' },
        spark: { name: '火候', text: '鐵花傷害' },
        tempo: { name: '趁熱打鐵', text: '出招間隔' },
        daze: { name: '千斤砧', text: '落鐵砧暈眩', unit: ' 秒' },
        encore: { name: '回馬錘', say: '第三錘砸地後，同一塊地馬上再震一次，有 60% 傷害，剛留下的鐵水也會炸開' },
        steps: { name: '步步生花', say: '走動時，腳下每 1.2 秒滴下一灘鐵水' }
      },
      heroes: {
        girl: { name: '小女孩', tag: '煙火法寶，遠近皆宜' },
        smith: { name: '阿鐵', tag: '鐵花師傅，近身重錘', moves: { cannon: { name: '潑鐵水', text: '潑鐵傷害' }, vortex: { name: '落鐵砧', text: '鐵砧範圍' }, dash: { name: '鐵肩撞', text: '衝撞距離' }, ult: { name: '大招', text: '大招所需能量' } }, tree: { gun: '潑鐵傷害', spin: '落鐵砧冷卻', dash: '鐵肩撞冷卻', twin: '潑鐵水後馬上再潑一次，第二次有 60% 傷害', trail: '鐵肩撞會在身後留下一條火路，持續燒二秒' }, by: { flower: '鐵花', pool: '鐵水', splash: '潑鐵水', anvil: '落鐵砧', charge: '鐵肩撞' }, lesson: { nian: '被一般年獸圍住時，先用鐵肩撞撞開一條路，再繞一圈把牠們帶進燈陣', quick: '綠色快獸跑得快，等牠貼近再用落鐵砧砸暈', elite: '精英年獸血厚，先在牠腳邊潑鐵水，再一錘砸開' }, show: { hammer: ['鐵花錘', '自動攻擊，三拍一輪：左掃、右掃、砸地。砸到鐵水就炸開鐵花'], splash: ['潑鐵水', '朝前方潑出一片鐵水，留下六灘，等著被砸開'], anvil: ['落鐵砧', '鐵砧從天而降，砸暈年獸，也砸開底下的鐵水'], charge: ['鐵肩撞', '撞開擋路的年獸，沿路滴下鐵水'], iron: ['滿地開花', '大招：重錘震地，場上的鐵水全部炸成鐵花'] } }
      },
      ui: {
        title: '劈哩啪年', brand: 'PILI PA NIAN', tagline: '牽燈引獸，圍陣放炮', coins: '銅錢', talents: '天賦', settings: '設定', heroes: '角色', streets: '街道', masks: '面具', go: '出發', langName: '中文', lang: '語言',
        pickArm: '選擇本命法寶', pickMove: '點招式看示範', afterMap: '通過{n}後開放', unlockBy: '{t}後解鎖', progress: '（{a}／{b}）', recipeIs: '{t}。融合配方：{n}', stillUsing: '現在帶的是{n}',
        std: '標準', stdText: '約 {n} 分鐘，{t} 年獸王登場', endless: '無盡', endlessText: '沒有盡頭，隨時結算', endlessNeed: '通過任一條街後開放',
        space: '空白', pause: '暫停', lv: 'Lv {n}', wave: '第 {n} 波', waveOf: '第 {n}/7 波', sec: '{n} 秒', kingIn: '年獸王', lasted: '已撐過', comes: '{n}來了', aheadAt: '{n} {t}',
        by_cannon: '放炮', by_ult: '大招', by_lamp: '燈陣', by_bloom: '滿地紅', by_again: '歲歲平安', by_trail: '踏火而行', someBeast: '年獸',
        levelUp: '升到 {n} 級', from: 'Lv {a} → {b}', newAt: '新的 Lv {n}', new: '新的', join: '；', main: '本命', sub: '副武器', material: '融合材料', passive: '被動', swapFor: '用一個被動來換', supply: '補給', ban: '封印 {n}', banLabel: '封印{n}，還能封印 {b} 次', again: '重抽', auto: '自動升級：{v}', on: '開', off: '關',
        evolve: '法寶進化', evolveLead: '{n}滿級了，選一條路，這一局不能再改', evolveTag: '進化', prize: '巨獸戰利品', prizeLead: '選一個招式強化', move: '招式', 
        fuse: '法寶融合', fuseYes: '確認融合', fuseLater: '稍後再說', fuseKeeps: '被動和「{b}」都保留。{w}，大招變成「{u}」', wakeNow: '融合後立刻覺醒', wakeAt: '升到 {n} 級再覺醒',
        trade: '替換被動', tradeLead: '換成 {n} Lv {l}（{t} {v}）。選一個要放棄的被動', tradeLose: '會失去 {t} {v}', cancel: '取消',
        music: '音樂', sfx: '音效', calm: '減少動態', numbers: '傷害數字', autoName: '自動升級', onehand: '單手模式', leftHand: '左手模式', shake: '螢幕震動', audioGroup: '聲音', visualGroup: '畫面', inputGroup: '操作', vfx: '特效', vfx_auto: '自動', vfx_high: '高', vfx_low: '低', small: '小', big: '大',
        k_move: '移動', k_ult: '大招', k_cancel: '取消', k_pause: '暫停', t_move: '拖曳左邊', t_fire: '按一下自動瞄準，拖曳可瞄準', t_vortex: '按一下或拖曳', t_tap: '按一下', t_cancel: '拖離按鈕很遠再放開', p_move: 'WASD／方向鍵，或滑鼠', p_fire: '左鍵瞄準，空白鍵自動', p_ult: 'E 或右鍵', done: '完成',
        resume: '繼續', settle: '結算離場', retry: '重來', menu: '主選單', facts: '擊倒 {k}　銅錢 {c}　招式：{m}', comma: '、', build: '{k} Lv {n}/5',
        awakeIs: '大招已覺醒「{n}」', awakeIn: '升到 {l} 級覺醒「{n}」', canFuse: '可以融合「{n}」，按這裡', needs: '配方「{n}」還缺：{t}', needEvolve: '{n}進化（滿級且角色 {l} 級）',
        leaveAsk: '現在離場？', leaveRetry: '重新開始？', leaveText: '這一局會先結算：撐了 {t}，擊倒 {k} 隻，{c} 枚銅錢會存進錢包。', leaveYes: '結算離場', leaveStay: '繼續打',
        back: '返回', limbRoot: '樹根', big1: '　絕學', needFull: '先把「{n}」點滿', or: '或', pairOnly: '和「{n}」只能掛一個，可以免費換', short: '還差 {n} 銅錢', isMax: '已點滿', swapIt: '換成這個', light: '點亮 {n}', regrow: '全部重點', regrowBack: '全部重點，退回 {n}', refund: '天賦換成新的樹了，之前花的 {n} 銅錢已全數退回', none: '無', nodeLabel: '{n}，{a}／{b}',
        won: '新年快樂', settled: '收工回家', left: '先回家休息', lost: '再接再厲', wonWord: '{m}的年獸王倒下了', endlessWord: '無盡模式撐到第 {n} 波', lostWord: '在{m}撐到第 {n} 波，{t}', fellTo: '倒在{n}手下', neat: '漂亮收尾', neatText: '下次換一條街或換一件法寶試試',
        score: '分數', record: '新紀錄', mostRing: '燈陣最多一次圈住', beasts: '{n} 隻', noRing: '還沒圈成功', rings: '完成燈陣', times: '{n} 次', killsStreak: '擊倒／最長連殺', level: '等級', survived: '存活', including: '含{t}', clearPay: '過關 {n}', kingPay: '首勝年獸王 {n}', wallet: '錢包 {a} → {b}', shares: '傷害來源', nextTry: '下次試試', nextTryText: '{w}滿級進化，加上{p}，融合成「{f}」', opened: '新開放　{t}', o_arms: '法寶：{t}', o_maps: '街道：{t}', o_masks: '面具：{t}', playAgain: '再玩一次', changeArm: '更換法寶',
        lesson_nian: '被一般年獸圍住時，先衝刺離開，再繞一圈把牠們帶進燈陣', lesson_quick: '綠色快獸跑得快，等牠貼近再用漩渦吸住', lesson_elite: '精英年獸血厚，用放炮推開或圈進燈陣', lesson_lion: '石獅會沿紅色長條直衝，往旁邊走就能躲開', lesson_drum: '鼓獸的紅環有綠色缺口，從缺口走進中心最安全', lesson_wind: '風獸連丟三個紅圈，一直走不要停', lesson_king: '年獸王衝撞前先拉好第二盞燈，牠撞到燈繩會暈二秒',
        noTarget: '附近沒有年獸，招式先保留', tipTwo: '再碰兩燈，圈住年獸', tipThird: '虛線內的年獸會被牽住，等圈內夠多再碰第三盞', caught: '圈住 {n} 隻', ringIn: '圈內 {n} 隻', noRush: '不限時', emptyRing: '這圈是空的', tipEmpty: '馬上再試：點亮兩盞新燈，等圈內有年獸，再碰第三盞', echo: '回馬炮', againUp: '歲歲平安', tipLamps: '走去碰亮三盞燈，順序不拘', tipStun: '年獸王撞上燈繩，暈了二秒', streak: '連殺 {n}', tip_lion: '石獅會沿紅色長條直衝，往旁邊躲', tip_drum: '紅環有綠色缺口，從缺口走進去', tip_wind: '紅圈會連丟三次，一直走不要停', flee: '{n}要跑了', tipKing: '先拉好第二盞燈，讓牠衝撞時撞上燈繩', awake: '大招覺醒',
        tipOutKeys: '被圍住就按 Shift {n}脫身', tipOutTouch: '被圍住就按「{n}」脫身', waveNote: '第 {n} 波　{t}', tipMoveKeys: 'WASD 移動，或用滑鼠帶路；法寶會自動攻擊', tipMoveTouch: '拖曳左邊移動，法寶會自動攻擊', tipIron: '地上的鐵水別浪費：站近一點，第三錘砸下去就炸開', flowerRun: '連環鐵花 {n}',
        tipStill: '別站著不動！年獸越圍越兇，走開就沒事', tipShield: '點亮一盞燈，護身 {n} 秒', novice: '新手保護：前 {n} 波傷害減半，通過廟埕後恢復', tipAuto: '想不中斷？開啟自動升級，在這裡或設定都能改',
        tierNeed: '先通過{n}的「{t}」', tierCoin: '銅錢 ×{n}', goals: '再差一點', g_arm: '{t}：開放{n}', g_map: '通過{m}：開放{n}', g_talent: '點亮天賦「{n}」', g_ripe: '可點亮「{n}」', g_tier: '{m}更吵的難度', g_book: '年獸圖鑑', g_endless: '無盡模式撐到第 {n} 波', gain: '{a} → {b}', fellHow: '倒在{n}的{m}', fellCrowd: '被年獸團團圍住', how_claws: '雙爪', how_slam: '重踏', how_charge: '衝撞', how_touch: '近身碰撞', how_mark: '招式', lesson_crowd: '圍上來時先按衝刺脫身，再用漩渦或放炮清出路', lesson_still: '站著不動會讓年獸越來越兇。繞著圈走，法寶會自己打', lesson_king_claws: '兩道爪痕中間是安全的，站到正中間', lesson_king_slam: '紅圈出現就往外走，不要往牠身上靠', lesson_king_touch: '年獸王碰到就痛，和牠保持一個身位', wave_1: '第一波先學走位：碰亮三盞燈，把年獸圈起來', wave_2: '石獅直衝時往旁邊躲，打倒牠能強化一招', wave_3: '先把本命法寶升滿，才有進化可選', wave_4: '留著衝刺，專門用來穿出鼓獸的紅環', wave_5: '湊齊配方被動，法寶就能融合', wave_6: '大招留到最擠的時候再放', wave_7: '先拉好第二盞燈，讓年獸王撞上燈繩', otherArm: '換法寶再戰', otherHero: '換英雄再戰', fastest: '過關時間', bestIs: '最佳 {n}', toBest: '最佳 {n}，差 {d}', newBest: '新紀錄', streakBest: '最長連殺', killsN: '擊倒', fateToday: '今日一籤', fateGo: '應籤出發', fateDone: '已應驗', fatePay: '應驗送 {n} 銅錢', goalClear: '通過任一條街', goalWave: '撐到第 {n} 波', fateIs: '籤：{n}', boonIs: '祈福：{n}', fateCame: '今日一籤 {n}', days: '第 {n} 天回來過年', dayGift: '第 {n} 天：{t}', giftCoins: '{n} 銅錢', giftTitle: '稱號「{n}」', nextGift: '第 {n} 天送 {t}', boon: '祈福', boonLead: '選一個，這一局有得也有捨', boonSkip: '不求，直接開打', up: '得', down: '捨', book: '圖鑑', bookShare: '完成 {n}%', b_beasts: '年獸', b_arms: '法寶', b_fused: '融合', b_masks: '面具', b_maps: '街道', unknown: '還沒遇到', b_titles: '稱號', wear: '掛上稱號', worn: '正在使用', star: '{n}精通 {s}', starNext: '再用它打 {a} 局或擊倒 {b} 隻，精通升一級', starFull: '精通已滿', code: '挑戰碼', codeCopy: '複製挑戰碼', codeCopied: '已複製', codeLead: '貼上朋友的挑戰碼，用一樣的街道、角色、法寶和年獸比分數。分數只寫在碼裡，沒有排行榜', codeGo: '接受挑戰', codeBad: '這組碼讀不出來，請確認有沒有少複製', codeShows: '{m}・{t}・{h}・{w}　要超過 {s} 分', codeIs: '挑戰目標 {n} 分', codeWon: '你贏了！對方 {a} 分，你 {b} 分', codeLost: '還差 {d} 分。對方 {a} 分，你 {b} 分', codePlace: '貼上挑戰碼', noSave: '瀏覽器不讓遊戲存檔，這次的進度關掉就會消失', saveAgain: '再試一次', saveOk: '存檔恢復正常', badSave: '舊存檔讀不出來，已另外保留，沒有刪除',
        endlessShort: '先通過一條街',
        endlessNew: '撐多久算多久',
        then: '，', onlyKing: '只差年獸王',
        w_cannon: '放炮', w_ring: '劈哩啪啦', w_evolve: '法寶進化', w_fuse: '法寶融合', w_stun: '絆倒了', w_splash: '潑鐵水', w_anvil: '落鐵砧', w_charge: '鐵肩撞', w_iron: '鐵花', s_heavy: '重', s_early: '早', s_redraw: '抽', s_dawn: '醒'
      }
    },
    en: {
      weapons: {
        fire: { name: 'Sparkler', lines: ['Two fire spirits circle you and burn what they touch', 'One more spirit, damage 12 → 16, wider circle', 'Hits burn for 2 seconds, 5 a second', 'One turn 1.8 → 1.2 seconds', 'Every 3 seconds the circle swings out to 110'], branch: { A: ['Blazing Wheel', 'Fire spirits knock beasts back'], B: ['Hellfire', 'Leaves flames behind that burn for 2 seconds'] }, fuse: ['Fire Tornado', 'As the circle swings out it pulls nearby beasts in'], wake: ['Vermilion Sweep', 'Ultimate: a firebird sweeps the whole road ahead'] },
        charm: { name: 'Talisman', lines: ['Throws a talisman at the nearest beast', 'Talismans per throw 1 → 3', 'Each one pierces 2 more', 'Talismans per throw 3 → 5', 'The last hit splits in two'], branch: { A: ['All as One', 'Every talisman aims for the elite'], B: ['Petal Storm', 'Throws in eight directions at once'] }, fuse: ['Heartpiercer', '+8% damage for each beast pierced'], wake: ['Heaven’s Edict', 'Ultimate: a giant talisman lands where it is most crowded'] },
        cracker: { name: 'Big Banger', lines: ['Thrown where it is most crowded, blows up an area', 'Strings per throw 1 → 2, landing apart', 'Each string also throws 4 shards', 'Fuse 0.55 → 0.3 seconds', 'Felled beasts have a 20% chance to blow up again'], branch: { A: ['Ten Thousand Bangs', 'Chance to blow up again rises to 40%'], B: ['Thunderclap', 'Two strings become one, far bigger and stronger'] }, fuse: ['Endless Crackers', 'Three more small blasts every throw'], wake: ['New Year’s Feast', 'Ultimate: bombards five places in a row'] },
        coin: { name: 'Lucky Coins', lines: ['Coins bounce to 2 more beasts', 'Bounces 2 → 4', 'Coins per throw 1 → 2', 'Each bounce hits 10% harder', 'Flies back at the end, hitting everything on the way'], need3: 'Clear 500 beasts in all', branch: { A: ['Gather Wealth', 'Seeks elites first, each bounce hits harder'], B: ['Scatter Wealth', 'Throws 2 more coins'] }, fuse: ['Coin Storm', 'Double damage on the way back'], wake: ['Riches from All Sides', 'Ultimate: eight huge coins fly out and back'] },
        sword: { name: 'Peachwood Sword', lines: ['A wide slash the way you move', 'Slash reach 78 → 98', 'Adds a second slash behind you', 'Slash every 0.7 → 0.5 seconds', 'Every third slash sends out a piercing wave'], need3: 'Dash 20 times in all', branch: { A: ['Army Breaker', 'Front slash hits 60% harder'], B: ['Swirling Snow', 'The back slash covers everything behind you'] }, fuse: ['Flying Swords', 'Every third slash becomes six flying swords'], wake: ['Sword Rain', 'Ultimate: eight swords fall around an elite'] },
        lantern: { name: 'Spirit Lantern', lines: ['Leaves a lantern that hurts beasts in its light', 'Light radius 60 → 75', 'Beasts in the light are 20% slower', 'Lanterns last longer, up to three', 'Lanterns close together link into a line that hurts'], need3: 'Finish wave 4', branch: { A: ['Stand Guard', 'Take 15% less damage in the light'], B: ['Soul Call', 'Lanterns slowly draw beasts in'] }, fuse: ['Eight Trigrams', 'The lines between lanterns hurt twice as much'], wake: ['City of Lights', 'Ultimate: hits and slows every beast'] },
        dragon: { name: 'Little Dragon', lines: ['A dragon flies through the nearest pack', 'Dragon width 30 → 42', 'Hits again on the way back', 'Flies every 1.5 → 1.1 seconds', 'A second dragon takes turns'], need3: 'Beat the Nian King', branch: { A: ['Roaming Dragon', 'Flies much further'], B: ['Guardian', 'The second dragon circles you instead'] }, fuse: ['Golden Dragon', 'Dragon hits burn for 3 seconds'], wake: ['Dragon’s Passage', 'Ultimate: a golden dragon crosses the whole field and back'] },
        bee: { name: 'Beehive', lines: ['Fires 3 rockets where it is most crowded', 'Rockets 3 → 5', 'Rocket damage 10 → 14', 'Rockets 5 → 7', 'Damage 14 → 18, and pierces 1 more'] },
        fan: { name: 'Palm Fan', lines: ['A strong gust where it is most crowded', 'Gust width 90° → 120°', 'Gust reach 125 → 155', 'Adds a blade of wind', 'Every third gust leaves a small whirlwind'], need3: 'Clear 30 elites in all', branch: { A: ['Line Breaker', 'Pushes twice as far'], B: ['Headwind', 'Pulls together instead of pushing'] }, fuse: ['Endless Gale', 'Whirlwinds stay longer'], wake: ['Wind God’s Order', 'Ultimate: blows away everything in front of you'] },
        hammer: { name: 'Iron-Flower Hammer', lines: ['Swing, swing, slam. Slamming molten iron bursts it into flowers', 'Slam radius 58 → 74', 'Iron flowers set off the pools next to them', 'Swing every 0.72 → 0.54 seconds', 'Slams send out a ring that pushes beasts away'], branch: { A: ['Mountain Splitter', 'Bigger slam, 60% more damage'], B: ['Molten Hammer', 'Swings throw molten iron too'] }, fuse: ['Shower of Gold', 'Iron flowers rain burning iron'], wake: ['Trees of Fire', 'Ultimate: seven iron trees rise around you and burst together'] },
        chain: { name: 'Chain Ball', lines: ['Drags an iron ball that hits whatever it swings into', 'Chain 62 → 80', 'A bigger ball', 'Swings every 1.8 → 1.2 seconds', 'The ball glows red and bursts molten iron'] },
        bellows: { name: 'Great Bellows', lines: ['Every 3 seconds hot air pushes beasts away', 'Hot air radius 90 → 115', 'Hot air burns beasts for 2 seconds', 'Blows every 3 → 2.2 seconds', 'Molten iron it reaches grows and lasts longer'] },
        ladle: { name: 'Iron Ladle', lines: ['Pours molten iron where it is most crowded', 'Ladles 1 → 2', 'Landing damage 18 → 28', 'Pours every 2.4 → 1.8 seconds', 'Molten iron burns twice as hard'] }
      },
      passives: {
        wealth: { name: 'Wealth Blessing', text: 'Coins from beasts' },
        wheel: { name: 'Wind-Fire Wheels', text: 'Speed' },
        knot: { name: 'Lucky Knot', text: 'Weapon area' },
        peach: { name: 'Peach of Life', text: 'Max health' },
        glass: { name: 'Quick Hands', text: 'Weapon and Cannon cooldown' },
        seal: { name: 'Demon Seal', text: 'Talismans and waves pierce', unit: ' more' },
        luck: { name: 'Good Fortune', text: 'Critical chance' },
        bell: { name: 'Golden Bell', text: 'Damage taken' },
        cat: { name: 'Lucky Cat', text: 'Pickup range' },
        pouch: { name: 'Bottomless Pouch', text: 'Talismans, bangers, coins per throw', unit: '' },
        heart: { name: 'Dragon Heart', text: 'Dragon damage' },
        envelope: { name: 'Red Envelope', text: 'Chance to heal 2 when a beast falls' }
      },
      active: {
        dash: { name: 'Dash', text: 'Dash distance' },
        vortex: { name: 'Whirl', text: 'Whirl radius' },
        cannon: { name: 'Cannon', text: 'Cannon damage' },
        ult: { name: 'Ultimate', text: 'Ultimate energy needed' }
      },
      fill: {
        heal: { name: 'Lucky Peach', text: 'Heal 20 health' },
        cash: { name: 'String of Coins', text: 'Gain 30 coins' },
        energy: { name: 'Drum Roll', text: 'Gain 25 ultimate energy' }
      },
      maps: {
        temple: { name: 'Temple Yard', tag: 'Chapter 1', text: 'A wide open yard with nothing in the way.' },
        market: { name: 'Night Market', tag: 'Chapter 2', text: 'Long lanes between the stalls, good for piercing shots.' },
        river: { name: 'Lantern River', tag: 'Chapter 3', text: 'Three bridges join the banks. It is easy to get trapped on them.' }
      },
      masks: {
        red: { name: 'Red Lion', text: 'Balanced, no bonus' },
        blue: { name: 'Blue Lion', text: 'Speed +10%, health −10' },
        gold: { name: 'Gold Lion', text: 'Lamp XP +10, 3 seconds less' }
      },
      tiers: {
        std: { name: 'Standard', text: 'About 5 min. Nian King at 4:00' },
        gong: { name: 'Gongs', text: 'More beasts, faster, and more elites' },
        blast: { name: 'Thunder', text: 'The loudest street, and the most coins' }
      },
      mods: {
        hp: 'Health',
        speed: 'Speed',
        hurt: 'Damage taken',
        power: 'Damage',
        wait: 'Weapon delay',
        wide: 'Weapon area',
        energy: 'Ultimate energy',
        xp: 'Experience',
        coin: 'Coins',
        dash: 'Dash delay',
        lamp: 'Lamp time',
        gap: 'Wait for new lamps',
        ringHeal: 'Healing from rings',
        foeHp: 'Beast health',
        foeSpeed: 'Beast speed',
        herd: 'Beasts',
        elite: 'Elites',
        giant: 'Giant health',
        king: 'Nian King health',
        crit: 'Critical chance'
      },
      fates: {
        bright: { name: 'Bright Lanterns', poem: 'Three red lamps turn night to day; close the ring and pain gives way' },
        tailwind: { name: 'Fair Wind', poem: 'The east wind speeds you down the lane; the beasts have caught the same' },
        thunder: { name: 'Spring Thunder', poem: 'One clap of thunder wakes the crowd, and every chief comes roaring loud' },
        fortune: { name: 'Coins Aplenty', poem: 'Coins are ringing all around; mind your back while looking down' },
        crowd: { name: 'Full House', poem: 'More came to watch than came to play; one gong, and none will go away' },
        drums: { name: 'Drumroll', poem: 'The drums drive on your busy hands; the giants wake to hear the bands' },
        tamer: { name: 'King’s Day', poem: 'There is a fire in your chest; the king has had a good night’s rest' },
        pine: { name: 'Evergreen', poem: 'The old pine stands and will not sway, but takes its time along the way' },
        hawk: { name: 'Hawk Eye', poem: 'A hawk sees through a thousand wings, and travels light on fragile things' },
        river: { name: 'Wide River', poem: 'One sweep will clear the river wide; then wait a moment for the tide' },
        swallow: { name: 'Swallow', poem: 'The swallow darts from eave to eave, with wings as thin as any leaf' },
        moon: { name: 'Full Moon', poem: 'One moon goes down, another climbs; the beasts are running in double time' },
        ember: { name: 'Wild Ember', poem: 'A spark can set the sky alight, but paper-thin you walk the night' },
        snow: { name: 'Good Snow', poem: 'Deep snow will soften every blow, and hush your crackers down below' }
      },
      boons: {
        ox: { name: 'Lucky Ox' },
        tiger: { name: 'Tiger' },
        rat: { name: 'Golden Rat' },
        rabbit: { name: 'Jade Rabbit' },
        monkey: { name: 'Clever Monkey' },
        dragon: { name: 'Dragon' },
        dog: { name: 'Watchdog' },
        boar: { name: 'Wild Boar' },
        rooster: { name: 'Rooster' },
        horse: { name: 'Swift Horse' },
        sheep: { name: 'Three Sheep' },
        snake: { name: 'Quick Snake' }
      },
      titles: {
        watch: 'Night Watcher',
        reunion: 'Reunion',
        temple: 'Keeper of the Temple Yard',
        market: 'Keeper of the Night Market',
        river: 'Keeper of the Lantern River'
      },
      book: {
        chain: { say: 'The iron ball swings behind Ah Tie and strikes pursuing beasts.', how: 'Pick up the Chain Ball as Ah Tie.' },
        bellows: { say: 'A gust of hot air pushes beasts back every three seconds.', how: 'Pick up the Bellows as Ah Tie.' },
        ladle: { say: 'Molten iron splashes into the densest crowd and burns the ground.', how: 'Pick up the Ladle as Ah Tie.' },
        nian: { say: 'Afraid of red and of noise, until enough of them come together', how: 'Meet one on any street' },
        quick: { say: 'The green ones are late for home and stop for nobody', how: 'Comes from wave 3' },
        elite: { say: 'Three New Year dinners, never paid for. That is why it is so big', how: 'Comes from wave 2' },
        lion: { say: 'It has guarded the temple gate too long and would like a run', how: 'The giant of wave 2' },
        drum: { say: 'It swallowed a drum and booms at every step', how: 'The giant of wave 4' },
        wind: { say: 'The one who blows red paper down the street every New Year’s Eve', how: 'The giant of wave 6' },
        king: { say: 'He wakes once a year and is never glad about it', how: 'Last until 4:00' },
        fire: { say: 'A bundle from the night market that somehow never burns out', how: 'Carry it for a night' },
        f_fire: { say: 'Spin fire fast enough and the wind comes along', how: 'Evolve and fuse the Sparkler' },
        charm: { say: 'Grandma’s own handwriting. The messier it is, the better it works', how: 'Carry it for a night' },
        f_charm: { say: 'It goes through one, and the next is a little more afraid', how: 'Evolve and fuse the Talisman' },
        cracker: { say: 'Only a whole string lit at once sounds like New Year', how: 'Carry it for a night' },
        f_cracker: { say: 'The neighbours say it went on until the Lantern Festival', how: 'Evolve and fuse the Big Banger' },
        coin: { say: 'New Year money is not for spending. Nobody said anything about throwing', how: 'Clear 500 beasts in all' },
        f_coin: { say: 'Money thrown out comes home with friends', how: 'Evolve and fuse the Lucky Coins' },
        sword: { say: 'Peach wood. Not sharp, but no beast can stand the smell', how: 'Dash 20 times in all' },
        f_sword: { say: 'The swords arrive before you, and you before the sound', how: 'Evolve and fuse the Peachwood Sword' },
        lantern: { say: 'A rather nosy neighbour lives inside', how: 'Finish wave 4' },
        f_lantern: { say: 'Eight directions, all of them watched', how: 'Evolve and fuse the Spirit Lantern' },
        dragon: { say: 'Not grown up yet, and already very grand', how: 'Beat the Nian King once' },
        f_dragon: { say: 'It grew, and so did its manners', how: 'Evolve and fuse the Little Dragon' },
        fan: { say: 'Banana leaf. For the heat in summer and for beasts in winter', how: 'Clear 30 elites in all' },
        f_fan: { say: 'One wave, and the wind finds its own way back', how: 'Evolve and fuse the Palm Fan' },
        bee: { say: 'A friend from Yanshui. Stand well back', how: 'Pick it as a side weapon' },
        hammer: { say: 'Thirty years at the anvil, and still no New Year off', how: 'Play a night as Ah Tie' },
        f_hammer: { say: 'One blow, and the whole sky blooms', how: 'Evolve and fuse the Iron-Flower Hammer' },
        red: { say: 'The oldest one, and the truest red', how: 'Play one night' },
        blue: { say: 'Short of temper and never waits', how: 'Clear Temple Yard' },
        gold: { say: 'Has seen it all, and learns from every lamp', how: 'Clear Night Market' },
        temple: { say: 'The first string of every year goes off here', how: 'Play a night in Temple Yard' },
        market: { say: 'The stalls are closed, but the smell is still here', how: 'Play a night in Night Market' },
        river: { say: 'Every lantern on the water is somebody’s wish', how: 'Play a night at Lantern River' }
      },
      names: { nian: 'Little Nian', quick: 'Quick Nian', elite: 'Elite Nian', lion: 'Stone Lion', drum: 'Drum Beast', wind: 'Wind Beast', king: 'Nian King' },
      waves: ['The gate opens', 'From both sides', 'Quick ones', 'Half circle', 'Crossroads', 'Closing in', 'Nian King'],
      limbs: { fire: { name: 'Firepower' }, lamp: { name: 'Lamps' }, calm: { name: 'Safety' }, girl: { name: 'Weapons' }, smith: { name: 'Forge' } },
      talents: {
        root: { name: 'New Year Gift', text: 'Coins' },
        power: { name: 'Full Power', text: 'Main weapon damage' },
        gun: { name: 'Extra Powder', text: 'Cannon damage' },
        crit: { name: 'Sharp Eye', text: 'Critical chance' },
        king: { name: 'King Slayer', text: 'Damage to giants and the Nian King' },
        heavy: { name: 'Heavy Hit', text: 'Critical damage' },
        twin: { name: 'Double Shot', say: 'The Cannon fires a second time right away, with 60% damage' },
        bloom: { name: 'Red Carpet', say: 'Beasts felled by a critical hit blow up and hurt the ones beside them' },
        wick: { name: 'Long Wick', text: 'Lamp time', unit: 's' },
        oil: { name: 'Lamp Oil', text: 'Lamp XP' },
        heat: { name: 'Bright Flame', text: 'Lamp ultimate energy' },
        far: { name: 'Long Reach', text: 'Lamp touch range' },
        spin: { name: 'Spinning Lamp', text: 'Whirl cooldown', unit: 's' },
        kindle: { name: 'Head Start', say: 'The farthest lamp of every set is already lit, so you only need two' },
        echo: { name: 'Encore', say: 'One second after a ring goes off, the same ground blows up again' },
        peach: { name: 'Peach of Life', text: 'Max health' },
        guard: { name: 'Amulet', text: 'Damage taken' },
        pace: { name: 'Light Feet', text: 'Speed' },
        mend: { name: 'Rice Cake', text: 'Health back each wave' },
        dash: { name: 'Quick Step', text: 'Dash cooldown', unit: 's' },
        again: { name: 'Safe & Sound', say: 'Once a run, get straight back up with 40% health and throw everything back' },
        trail: { name: 'Firewalker', say: 'Dash leaves a trail of fire that burns for 2 seconds' },
        bless: { name: 'Blessed', text: 'Weapon area' },
        quick: { name: 'Practice', text: 'Weapon and Cannon cooldown' },
        helper: { name: 'Good Helper', text: 'Side weapon damage' },
        early: { name: 'Early Bloom', text: 'Evolve level', unit: '' },
        redraw: { name: 'Lucky Draw', text: 'Rerolls', unit: '' },
        dawn: { name: 'Born Mighty', say: 'Your ultimate awakens earlier, at level {dawn}' },
        bees: { name: 'Bring a Hive', say: 'Start every run with the Beehive as a side weapon. It takes no slot' },
        coal: { name: 'Hot Furnace', text: 'Molten iron lasts', unit: 's' },
        steel: { name: 'Fine Steel', text: 'Slam area' },
        spark: { name: 'Right Heat', text: 'Iron flower damage' },
        tempo: { name: 'Strike Hot', text: 'Attack interval' },
        daze: { name: 'Heavy Anvil', text: 'Anvil stun', unit: 's' },
        encore: { name: 'Back Swing', say: 'After the third-beat slam the same ground shakes again with 60% damage, and the fresh molten iron bursts too' },
        steps: { name: 'Iron Steps', say: 'A pool of molten iron drops at your feet every 1.2 seconds as you walk' }
      },
      heroes: {
        girl: { name: 'Little Girl', tag: 'Fireworks at any range' },
        smith: { name: 'Ah Tie', tag: 'Blacksmith, heavy hammer', moves: { cannon: { name: 'Iron Splash', text: 'Splash damage' }, vortex: { name: 'Anvil Drop', text: 'Anvil radius' }, dash: { name: 'Iron Charge', text: 'Charge distance' }, ult: { name: 'Ultimate', text: 'Ultimate energy needed' } }, tree: { gun: 'Splash damage', spin: 'Anvil Drop cooldown', dash: 'Iron Charge cooldown', twin: 'Iron Splash pours a second time right away, with 60% damage', trail: 'Iron Charge leaves a trail of fire that burns for 2 seconds' }, by: { flower: 'Iron flowers', pool: 'Molten iron', splash: 'Iron Splash', anvil: 'Anvil Drop', charge: 'Iron Charge' }, lesson: { nian: 'When the crowd surrounds you, break out with Iron Charge, then circle back and lead them into the lamps', quick: 'Quick Nian are fast. Let them come close, then stun them with Anvil Drop', elite: 'Elites are tough. Splash molten iron at their feet, then slam it' }, show: { hammer: ['Hammer', 'Attacks by itself in a beat of three: swing, swing, slam. Slamming molten iron bursts it into flowers'], splash: ['Iron Splash', 'Throws molten iron ahead and leaves six pools, ready to be burst'], anvil: ['Anvil Drop', 'An anvil falls from the sky, stuns beasts and bursts the iron under it'], charge: ['Iron Charge', 'Shoves beasts out of the way and drips molten iron'], iron: ['Full Bloom', 'Ultimate: shakes the ground and bursts all molten iron into flowers'] } }
      },
      ui: {
        title: 'Pili Pa Nian', brand: 'PILI PA NIAN', tagline: 'Light the lamps, ring the beasts, set it off', coins: 'Coins', talents: 'Talents', settings: 'Settings', heroes: 'Hero', streets: 'Street', masks: 'Mask', go: 'Play', langName: 'English', lang: 'Language',
        pickArm: 'Choose your weapon', pickMove: 'Tap a move to see it', afterMap: 'Clear {n} first', unlockBy: 'To unlock: {t}', progress: ' ({a}/{b})', recipeIs: '{t}. Fuses with {n}', stillUsing: 'You are carrying {n}',
        std: 'Standard', stdText: 'About {n} min. Nian King at {t}', endless: 'Endless', endlessText: 'No end. Cash out any time', endlessNeed: 'Clear any street first',
        space: 'Space', pause: 'Pause', lv: 'Lv {n}', wave: 'Wave {n}', waveOf: 'Wave {n}/7', sec: '{n}s', kingIn: 'Nian King', lasted: 'Time', comes: '{n} is here', aheadAt: '{n} {t}',
        by_cannon: 'Cannon', by_ult: 'Ultimate', by_lamp: 'Lamp rings', by_bloom: 'Red Carpet', by_again: 'Safe & Sound', by_trail: 'Firewalker', someBeast: 'Nian',
        levelUp: 'Level {n}', from: 'Lv {a} → {b}', newAt: 'New, Lv {n}', new: 'New', join: '; ', main: 'Main', sub: 'Side weapon', material: 'Fusion part', passive: 'Passive', swapFor: 'Trade a passive for it', supply: 'Supplies', ban: 'Seal {n}', banLabel: 'Seal {n}. {b} seals left', again: 'Reroll', auto: 'Auto-pick: {v}', on: 'On', off: 'Off',
        evolve: 'Weapon Evolves', evolveLead: '{n} is maxed. Choose a path. It cannot be changed this run', evolveTag: 'Evolve', prize: 'Giant’s Prize', prizeLead: 'Choose a move to improve', move: 'Move', 
        fuse: 'Weapon Fusion', fuseYes: 'Fuse', fuseLater: 'Not now', fuseKeeps: 'You keep the passive and {b}. {w}, and your ultimate becomes {u}', wakeNow: 'Awakens at once', wakeAt: 'Awakens at level {n}',
        trade: 'Trade a Passive', tradeLead: 'Get {n} Lv {l} ({t} {v}). Choose a passive to give up', tradeLose: 'You lose {t} {v}', cancel: 'Cancel',
        music: 'Music', sfx: 'Sound', calm: 'Less motion', numbers: 'Damage numbers', autoName: 'Auto-pick', onehand: 'One hand', leftHand: 'Left-handed', shake: 'Screen shake', audioGroup: 'Audio', visualGroup: 'Display', inputGroup: 'Controls', vfx: 'Effects', vfx_auto: 'Auto', vfx_high: 'High', vfx_low: 'Low', small: 'Low', big: 'High',
        k_move: 'Move', k_ult: 'Ultimate', k_cancel: 'Cancel', k_pause: 'Pause', t_move: 'Drag on the left', t_fire: 'Tap to auto-aim, drag to aim', t_vortex: 'Tap or drag', t_tap: 'Tap', t_cancel: 'Drag far off the button, then let go', p_move: 'WASD, arrow keys or mouse', p_fire: 'Left-click to aim, Space to auto-aim', p_ult: 'E or right-click', done: 'Done',
        resume: 'Resume', settle: 'Cash out', retry: 'Restart', menu: 'Main menu', facts: '{k} beasts cleared, {c} coins. Moves: {m}', comma: ', ', build: '{k} Lv {n}/5',
        awakeIs: 'Ultimate awakened: {n}', awakeIn: 'At level {l} your ultimate awakens: {n}', canFuse: 'Ready to fuse into {n}. Tap here', needs: 'For {n} you still need: {t}', needEvolve: '{n} evolved (max level, hero level {l})',
        leaveAsk: 'Leave now?', leaveRetry: 'Start over?', leaveText: 'This run is cashed out first: {t} survived, {k} beasts cleared, and {c} coins go into your purse.', leaveYes: 'Cash out', leaveStay: 'Keep playing',
        back: 'Back', limbRoot: 'Root', big1: ', master talent', needFull: 'Max out {n} first', or: ' or ', pairOnly: 'Only one of this and {n}. Switching is free', short: '{n} more coins needed', isMax: 'Maxed', swapIt: 'Switch to this', light: 'Light {n}', regrow: 'Reset all', regrowBack: 'Reset all, get {n} back', refund: 'Talents are now a tree. The {n} coins you had spent are back in your purse', none: 'none', nodeLabel: '{n}, {a}/{b}',
        won: 'Happy New Year', settled: 'Heading Home', left: 'Home for a Rest', lost: 'Try Again', wonWord: 'The Nian King of {m} is down', endlessWord: 'Endless: reached wave {n}', lostWord: '{m}: reached wave {n}, {t}', fellTo: 'Felled by: {n}', neat: 'Nicely done', neatText: 'Try another street or another weapon next',
        score: 'Score', record: 'New best', mostRing: 'Most in one lamp ring', beasts: '{n}', noRing: 'None yet', rings: 'Lamp rings', times: '{n}', killsStreak: 'Cleared / best streak', level: 'Level', survived: 'Survived', including: 'incl. {t}', clearPay: 'clear {n}', kingPay: 'first king {n}', wallet: 'Purse {a} → {b}', shares: 'Damage by', nextTry: 'Try next', nextTryText: 'Max out and evolve {w}, add {p}, and fuse them into {f}', opened: 'Unlocked: {t}', o_arms: '{t}', o_maps: '{t}', o_masks: '{t}', playAgain: 'Play again', changeArm: 'Change weapon',
        lesson_nian: 'When the crowd surrounds you, dash out first, then circle back and lead them into the lamps', lesson_quick: 'Quick Nian are fast. Let them come close, then catch them with Whirl', lesson_elite: 'Elites are tough. Push them back with the Cannon or ring them with lamps', lesson_lion: 'The Stone Lion charges along the red strip. Step to the side', lesson_drum: 'The Drum Beast’s red ring has a green gap. Walk in through it, the middle is safe', lesson_wind: 'The Wind Beast throws three red circles in a row. Keep walking', lesson_king: 'Light the second lamp before the Nian King charges. Hitting the rope stuns him for 2 seconds',
        noTarget: 'No beasts nearby. The move is saved', tipTwo: 'Touch two more lamps to ring the beasts', tipThird: 'The dashed ring holds beasts that walk in. Get plenty, then touch the third lamp', caught: '{n} caught!', ringIn: '{n} in the ring', noRush: 'No rush', emptyRing: 'Empty ring', tipEmpty: 'Try again now: light two new lamps, wait for beasts inside, then touch the third', echo: 'Encore', againUp: 'Safe & Sound', tipLamps: 'Walk to the three lamps and light them, in any order', tipStun: 'The Nian King hit the rope! Stunned for 2 seconds', streak: 'Streak {n}', tip_lion: 'The Stone Lion charges along the red strip. Step aside', tip_drum: 'The red ring has a green gap. Walk in through it', tip_wind: 'Three red circles in a row. Keep walking', flee: '{n} is leaving', tipKing: 'Light two lamps so that he charges into the rope', awake: 'Ultimate Awakened',
        tipOutKeys: 'Surrounded? Press Shift: {n}', tipOutTouch: 'Surrounded? Tap {n}', waveNote: 'Wave {n}: {t}', tipMoveKeys: 'Move with WASD or the mouse. Your weapon attacks by itself', tipMoveTouch: 'Drag on the left to move. Your weapon attacks by itself', tipIron: 'Use the molten iron: stand close and the third blow bursts it', flowerRun: 'Iron flowers ×{n}',
        tipStill: 'Keep moving! Beasts get bolder when you stand still', tipShield: 'Each lamp you light shields you for {n} seconds', novice: 'Beginner shield: half damage in the first {n} waves, until you clear Temple Yard', tipAuto: 'Rather not stop? Turn on Auto-pick, here or in Settings',
        tierNeed: 'Clear {n} on {t} first', tierCoin: 'coins ×{n}', goals: 'Almost there', g_arm: '{t}: {n}', g_map: 'Clear {m}: opens {n}', g_talent: 'Talent: {n}', g_ripe: 'You can light {n}', g_tier: 'Louder nights at {m}', g_book: 'Book of New Year', g_endless: 'Endless: reach wave {n}', gain: '{a} → {b}', fellHow: 'Felled by {n}: {m}', fellCrowd: 'Surrounded by beasts', how_claws: 'claws', how_slam: 'stomp', how_charge: 'charge', how_touch: 'touch', how_mark: 'attack', lesson_crowd: 'Dash out first, then clear a way with Whirl or the Cannon', lesson_still: 'Standing still makes the beasts bolder. Walk in circles and let your weapon work', lesson_king_claws: 'The gap between the two claw marks is safe. Stand in the middle', lesson_king_slam: 'When the red circle shows, walk away from him', lesson_king_touch: 'Even his touch hurts. Keep one step away', wave_1: 'Wave 1 is for walking: light three lamps around the beasts', wave_2: 'Step aside when the lion charges. Beating it improves a move', wave_3: 'Max out your main weapon first, so it can evolve', wave_4: 'Save your dash for the drum’s red ring', wave_5: 'Pick up the matching passive to fuse your weapon', wave_6: 'Keep your ultimate for the thickest crowd', wave_7: 'Light two lamps and let the king run into the rope', otherArm: 'Change weapon', otherHero: 'Change hero', fastest: 'Clear time', bestIs: 'best {n}', toBest: 'best {n}, {d} short', newBest: 'New best', streakBest: 'Best streak', killsN: 'Beasts cleared', fateToday: 'Stick of the day', fateGo: 'Take it', fateDone: 'Come true', fatePay: 'reward {n} coins', goalClear: 'Clear any street', goalWave: 'Reach wave {n}', fateIs: 'Stick: {n}', boonIs: 'Blessing: {n}', fateCame: 'stick of the day {n}', days: 'Day {n} of your New Year', dayGift: 'Day {n}: {t}', giftCoins: '{n} coins', giftTitle: 'title: {n}', nextGift: 'Day {n} brings {t}', boon: 'Blessings', boonLead: 'Choose one. Each gives and each takes, for this run', boonSkip: 'Skip and play', up: 'Gain', down: 'Cost', book: 'Book', bookShare: '{n}% complete', b_beasts: 'Beasts', b_arms: 'Weapons', b_fused: 'Fusions', b_masks: 'Masks', b_maps: 'Streets', unknown: 'Not met yet', b_titles: 'Titles', wear: 'Wear title', worn: 'Worn', star: '{n} mastery {s}', starNext: '{a} more nights or {b} more beasts for the next star', starFull: 'Fully mastered', code: 'Challenge', codeCopy: 'Copy challenge', codeCopied: 'Copied', codeLead: 'Paste a friend’s code to play the same street, hero, weapon and beasts. The score is only in the code. There is no online ranking', codeGo: 'Accept', codeBad: 'That code can’t be read. Check that all of it was copied', codeShows: '{m}, {t}, {h}, {w}. Beat {s} points', codeIs: 'Target: {n} points', codeWon: 'You win! Theirs {a}, yours {b}', codeLost: '{d} points short. Theirs {a}, yours {b}', codePlace: 'Paste a code', noSave: 'This browser blocks saving. Progress is lost when you close the page', saveAgain: 'Try again', saveOk: 'Saving works again', badSave: 'Your old save could not be read. It was set aside, not deleted',
        endlessShort: 'Clear a street',
        endlessNew: 'How long can you last',
        then: ', ', onlyKing: 'Only the King is left',
        w_cannon: 'CANNON', w_ring: 'PILI PA!', w_evolve: 'EVOLVED', w_fuse: 'FUSED', w_stun: 'TRIPPED', w_splash: 'SPLASH', w_anvil: 'ANVIL', w_charge: 'CHARGE', w_iron: 'IRON BLOOM', s_heavy: '!!', s_early: '1', s_redraw: '↻', s_dawn: '★'
      }
    }
  };

  const lang = () => (PN.lang === 'en' ? 'en' : 'zh');
  /* What a sentence may quote from the rules without being told */
  const KNOWN = { dawn: () => D.WAKE - D.PERK.dawn };
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (all, k) => (p && p[k] !== undefined ? p[k] : KNOWN[k] ? KNOWN[k]() : all));
  /* A line of the pages, by its key in `ui` */
  W.zh.links = {}; W.en.links = {};
  W.zh.ui.linkKills = '聯動多收 {n} 隻'; W.en.ui.linkKills = 'Extra link kills: {n}';
  PN.linkText = id => W[lang()].links[id] ? '<small class="link-text">'+W[lang()].links[id].text+'</small>' : '';
  Object.assign(W.zh.links, {
  "fire": {
    "name": "重燃",
    "text": "燈陣聯動：碰到餘燼，整圈再燒 3 秒"
  },
  "charm": {
    "name": "定身",
    "text": "燈陣聯動：圈內的獸被貼中會定住"
  },
  "cracker": {
    "name": "悶炮",
    "text": "燈陣聯動：圈裡的鞭炮等引爆時一起炸"
  },
  "hammer": {
    "name": "震圈",
    "text": "燈陣聯動：砸在圈內，把外面的獸震進來"
  }
});
  Object.assign(W.en.links, {
  "fire": {
    "name": "Rekindle",
    "text": "Ring link: touch the embers and the ring burns 3 seconds more"
  },
  "charm": {
    "name": "Hold Still",
    "text": "Ring link: talismans freeze beasts inside the ring"
  },
  "cracker": {
    "name": "Slow Fuse",
    "text": "Ring link: bangers in the ring wait and blow up with it"
  },
  "hammer": {
    "name": "Ring Shock",
    "text": "Ring link: slam inside to shake beasts into the ring"
  }
});
  Object.assign(W.zh.links, {
  "coin": {
    "name": "壓歲",
    "text": "燈陣聯動：引爆時，圈內的銅錢往外打"
  },
  "sword": {
    "name": "引線",
    "text": "燈陣聯動：揮劍可點亮第二盞燈"
  },
  "lantern": {
    "name": "吃火",
    "text": "燈陣聯動：圈內的燈引爆後變大變亮"
  },
  "dragon": {
    "name": "帶火",
    "text": "燈陣聯動：餘燼期間，神龍沿路留火"
  },
  "fan": {
    "name": "送客",
    "text": "燈陣聯動：把圈外的獸吹進圈裡"
  },
  "bee": {
    "name": "三面開花",
    "text": "燈陣聯動：引爆時三盞燈各射 4 發"
  },
  "chain": {
    "name": "燒紅",
    "text": "燈陣聯動：鐵球掃過燈繩會燒紅"
  },
  "bellows": {
    "name": "搧旺",
    "text": "燈陣聯動：鼓風讓餘燼往外長"
  },
  "ladle": {
    "name": "開花",
    "text": "燈陣聯動：引爆時圈內鐵水一起開花"
  }
});
  Object.assign(W.en.links, {
  "coin": {
    "name": "Payback",
    "text": "Ring link: coins inside fly out when the ring blows"
  },
  "sword": {
    "name": "Far Light",
    "text": "Ring link: a slash can light the second lamp"
  },
  "lantern": {
    "name": "Full Flame",
    "text": "Ring link: lanterns in the ring grow after the blast"
  },
  "dragon": {
    "name": "Fire Run",
    "text": "Ring link: during embers the dragon leaves fire behind"
  },
  "fan": {
    "name": "This Way In",
    "text": "Ring link: gusts blow beasts into the ring"
  },
  "bee": {
    "name": "Three Hives",
    "text": "Ring link: each lamp fires 4 rockets at the blast"
  },
  "chain": {
    "name": "Red Hot",
    "text": "Ring link: the ball glows red after crossing the rope"
  },
  "bellows": {
    "name": "Fan the Embers",
    "text": "Ring link: hot air spreads the embers"
  },
  "ladle": {
    "name": "Full Bloom",
    "text": "Ring link: molten iron in the ring blooms at the blast"
  }
});
  W.zh.luck = {
  "fire": [
    "聯動加強",
    "重燃從 3 秒變 5 秒"
  ],
  "charm": [
    "聯動加強",
    "定身時間 1.5 倍，精英最多多受 30%"
  ],
  "cracker": [
    "聯動加強",
    "最多存 12 串"
  ],
  "coin": [
    "聯動加強",
    "最多 18 枚，每枚再彈一次"
  ],
  "sword": [
    "聯動加強",
    "劍氣沿燈繩來回各一趟"
  ],
  "lantern": [
    "聯動加強",
    "吸飽火的燈彼此連線"
  ],
  "dragon": [
    "聯動加強",
    "火帶多留 1 秒，也變寬"
  ],
  "fan": [
    "聯動加強",
    "吹進圈的距離 1.5 倍，精英多受 45%"
  ],
  "hammer": [
    "聯動加強",
    "震波一次跑兩圈，邊外 75 內都算"
  ],
  "bee": [
    "聯動加強",
    "每盞燈 6 支"
  ],
  "chain": [
    "聯動加強",
    "燒紅 6 秒"
  ],
  "bellows": [
    "聯動加強",
    "餘燼往外長 60"
  ],
  "ladle": [
    "聯動加強",
    "開花後原地再留一灘小的"
  ],
  "rest": [
    "燈下喘口氣",
    "每碰亮一盞燈，回復 2 生命"
  ],
  "stride": [
    "借火快步",
    "碰亮燈的瞬間，衝刺立刻轉好"
  ],
  "net": [
    "收網",
    "漩渦或鐵砧放在拉緊的圈裡，冷卻少 5 秒"
  ],
  "joy": [
    "雙喜臨門",
    "每隔一圈，下一組燈 2 秒後就來"
  ],
  "stop": [
    "一鑼定街",
    "一圈圈住 12 隻以上，小獸和精英全部停 1 秒"
  ],
  "pair": [
    "成雙成對",
    "本命法寶每第三次出招，馬上再出一次。仙女棒改成多一朵火靈"
  ],
  "guard": [
    "燈火護身",
    "每碰亮一盞燈，震開身邊 110 內的獸，傷害 30"
  ],
  "long": [
    "紅繩加長",
    "引爆範圍往外多 45"
  ],
  "carp": [
    "年年有餘",
    "每圈住 10 隻，生命上限加 1，這局最多加 20"
  ],
  "late": [
    "福到了",
    "點了兩盞卻超時，燈繩照樣炸一次"
  ],
  "rise": [
    "步步高升",
    "每升一級，身邊 130 內炸一圈，傷害 60"
  ]
};
  W.en.luck = {
  "fire": [
    "Ring boost",
    "Burn for 5 seconds"
  ],
  "charm": [
    "Ring boost",
    "Hold 50% longer, up to 30% bonus"
  ],
  "cracker": [
    "Ring boost",
    "Store 12 strings"
  ],
  "coin": [
    "Ring boost",
    "18 coins, one more bounce"
  ],
  "sword": [
    "Ring boost",
    "Sweep both ways"
  ],
  "lantern": [
    "Ring boost",
    "Connect charged lamps"
  ],
  "dragon": [
    "Ring boost",
    "Wider trails last 3 seconds"
  ],
  "fan": [
    "Ring boost",
    "Push 50% farther, +45% vs elites"
  ],
  "hammer": [
    "Ring boost",
    "Two shocks within 75"
  ],
  "bee": [
    "Ring boost",
    "6 rockets per lamp"
  ],
  "chain": [
    "Ring boost",
    "Stay hot 6 seconds"
  ],
  "bellows": [
    "Ring boost",
    "Expand 60 units"
  ],
  "ladle": [
    "Ring boost",
    "Leave a small pool after each bloom"
  ],
  "rest": [
    "Lamplight Rest",
    "Heal 2 for every lamp you touch"
  ],
  "stride": [
    "Fire Step",
    "Touching a lamp readies your Dash"
  ],
  "net": [
    "Haul the Net",
    "Whirl or Anvil inside a tight ring cools down 5 seconds sooner"
  ],
  "joy": [
    "Double Joy",
    "Every other ring, new lamps come after 2 seconds"
  ],
  "stop": [
    "Stop the Street",
    "Catch 12 in one ring and the street freezes for 1 second"
  ],
  "pair": [
    "Two by Two",
    "Every third attack repeats at once. Sparkler gains a fire spirit"
  ],
  "guard": [
    "Lamp Guard",
    "Each lamp you touch throws back the beasts around you"
  ],
  "long": [
    "Longer Rope",
    "The blast reaches 45 further out"
  ],
  "carp": [
    "Plenty to Spare",
    "Every 10 caught adds 1 max health, up to 20"
  ],
  "late": [
    "Better Late",
    "Run out of time with two lit and the rope still blows"
  ],
  "rise": [
    "Rising Step",
    "Every level up blows up the ground around you"
  ]
};
  W.zh.helperNames={bee:'滿天星',chain:'雙星錘',bellows:'八方熱風',ladle:'鐵水長河'};
  W.en.helperNames={bee:'Sky of Stars',chain:'Twin Comets',bellows:'Hot Winds',ladle:'River of Iron'};
  W.zh.toys=["打開看看", "踩下去，或引獸來踩", "站著吃點東西，別站太久", "敲一下，全街停兩秒"]; W.zh.ui.by_toy='鞭炮串';
  W.en.toys=["Open it and see", "Step on it, or let the beasts do it", "Stand here to heal. Not for long", "Hit it and the street stops for 2 seconds"]; W.en.ui.by_toy='Firecracker String';
  W.zh.names.jump="撲跳獸"; W.zh.book.jump={"say": "看到紅圈就走開，牠跳完要喘一下", "how": "在戰鬥中遇見牠"};
  W.zh.names.blow="吹燈獸"; W.zh.book.blow={"say": "牠怕被打斷。打一下，燈就保住了", "how": "在戰鬥中遇見牠"};
  W.zh.names.clump="抱團獸"; W.zh.book.clump={"say": "打散會變兩隻，圈起來就只有一隻", "how": "在戰鬥中遇見牠"};
  W.en.names.jump="Pouncing Nian"; W.en.book.jump={"say": "Leave the red circle. It needs a rest after every jump", "how": "Meet it in battle"};
  W.en.names.blow="Lamp Blower"; W.en.book.blow={"say": "It hates being interrupted. One hit saves the lamp", "how": "Meet it in battle"};
  W.en.names.clump="Huddling Nian"; W.en.book.clump={"say": "Break it and you get two. Ring it and you are done", "how": "Meet it in battle"};
  W.zh.ui.paste='貼上'; W.en.ui.paste='Paste';
  PN.t3 = (k, p) => { const s = W[lang()].ui[k]; return s === undefined ? k : fill(s, p); };
  /* A whole section, in the language that is on */
  PN.w3 = (part) => W[lang()][part];
  /* Hangs the words of one section on the data they belong to, as things to be read and never written */
  const hang = (to, path, from) => {
    for (const k in from) {
      const at = path.concat(k), v = from[k]; if (v && typeof v === 'object' && !Array.isArray(v)) { hang(to[k] || (to[k] = {}), at, v); continue; }
      Object.defineProperty(to, k, { configurable: true, enumerable: true, get() { const s = at.reduce((o, q) => o[q], W[lang()]); return typeof s === 'string' ? fill(s) : s; } });
    }
  };
  D.NAMES = {}; const HOME = { weapons: D.WEAPONS, passives: D.PASSIVES, active: D.ACTIVE, fill: D.FILL, maps: D.MAPS, masks: D.MASKS, names: D.NAMES, limbs: D.LIMBS, talents: D.TALENTS, heroes: D.HEROES };
  for (const k in HOME) hang(HOME[k], [k], W.zh[k]);
  D.WAVES.forEach((w, i) => Object.defineProperty(w, 'name', { configurable: true, enumerable: true, get: () => W[lang()].waves[i] }));
})();
