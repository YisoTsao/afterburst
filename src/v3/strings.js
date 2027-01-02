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
        fire: { name: '仙女棒', lines: ['三朵火靈繞身，碰到就燒，還會吐火星打遠處', '傷害 20 → 30，圈子變大', '多一朵火靈和一顆火星，命中後再灼燒二秒', '轉一圈 1.8 → 1.2 秒', '火圈每三秒向外擴張到 110，火星再多一顆'], branch: { A: ['焚天火輪', '火靈命中時把年獸推開'], B: ['地獄業火', '沿路留下火焰，持續燒二秒'] }, fuse: ['火焰龍捲', '火圈擴張時把圈外年獸拉近'], wake: ['鳳舞九天', '大招升到第三段：鳳凰沖天，煙火鋪滿全場'] },
        charm: { name: '驅邪符', lines: ['朝最近的年獸射出一張符', '一次 1 → 3 張', '每張可再穿過二隻', '一次 3 → 5 張', '最後一擊再分成二張'], branch: { A: ['萬符歸宗', '所有符集中射向精英'], B: ['天女散花', '同時朝八個方向射出'] }, fuse: ['萬符穿心', '每穿過一隻，傷害增加 8%'], wake: ['天雷敕令', '大招升到第三段：巨符壓頂，滿天落雷'] },
        cracker: { name: '大龍炮', lines: ['丟向最擠的地方，炸開一片', '一次 1 → 2 串，分開落下', '每串再噴出四片碎片', '引爆 0.55 → 0.3 秒', '炸倒的年獸有 20% 機會再爆一次'], branch: { A: ['萬響齊鳴', '再爆一次的機會提高到 40%'], B: ['轟天雷', '二串合成一顆，範圍與傷害大增'] }, fuse: ['百連爆竹', '每輪再補三個小爆炸'], wake: ['年夜盛宴', '大招：連續轟炸五個地方'] },
        coin: { name: '五帝錢', lines: ['銅錢命中後再彈跳三次', '彈跳 3 → 5 次', '一次 1 → 2 枚', '每次彈跳傷害增加 10%', '最後飛回來，沿路再打一次'], branch: { A: ['聚財', '優先追精英，每跳傷害更高'], B: ['散財', '每次多丟二枚'] }, fuse: ['金幣風暴', '飛回來的傷害加倍'], wake: ['八方來財', '大招：八枚巨錢射出再折返'] },
        sword: { name: '桃木劍', lines: ['朝移動方向揮出大範圍斬擊', '斬擊距離 78 → 98', '身後追加一道反斬', '揮劍間隔 0.7 → 0.5 秒', '每三斬射出一道穿透劍氣'], branch: { A: ['破軍', '正面斬擊傷害增加 60%'], B: ['回雪', '反斬擴大到整個後方'] }, fuse: ['御劍術', '每第三斬改為六劍齊射'], wake: ['劍雨', '大招：八把劍落在精英身邊'] },
        lantern: { name: '鎮魂燈', lines: ['在腳下留燈，燈光內持續傷害', '燈光半徑 60 → 75', '燈光內年獸慢 20%', '燈留得更久，最多三盞', '相近的燈連成傷害線'], branch: { A: ['鎮守', '站在燈光裡，受傷減少 15%'], B: ['引魂', '燈會慢慢把年獸吸過去'] }, fuse: ['八卦燈陣', '燈與燈的連線傷害加倍'], wake: ['滿城燈火', '大招：打中所有年獸並讓牠們變慢'] },
        dragon: { name: '小神龍', lines: ['神龍穿過最近的獸群', '神龍寬度 36 → 46', '飛回來時再打一次', '出擊間隔 1.25 → 0.95 秒', '第二條龍輪流出擊'], branch: { A: ['游龍', '穿行距離大幅增加'], B: ['護主', '第二條龍改為繞著你轉'] }, fuse: ['金龍降世', '龍擊後持續灼燒三秒'], wake: ['金龍穿場', '大招：金龍來回穿過全場'] },
        bee: { name: '蜂炮', lines: ['朝最擠的方向齊射三發', '一次 3 → 5 發', '每發傷害 10 → 14', '一次 5 → 7 發', '傷害 14 → 18，再穿過一隻'] },
        fan: { name: '芭蕉扇', lines: ['朝最擠的方向颳出強風', '扇形 90° → 120°', '風距 125 → 155', '追加一道風刃', '每三次颳出一個小旋風'], branch: { A: ['破陣', '擊退距離加倍'], B: ['逆風', '擊退改為聚攏'] }, fuse: ['無盡狂風', '小旋風停留更久'], wake: ['風神令', '大招：前方半圓全部吹飛'] },
        spear: { name: '游龍槍', lines: ['往前連刺兩下，刺中的蓋上龍印；第三下橫掃一圈，龍印全部炸開', '刺擊變長 112 → 128，橫掃範圍 76 → 94', '龍印炸開時，旁邊的年獸也會被蓋上龍印', '出槍間隔 0.6 → 0.45 秒', '橫掃時往前甩出一道龍捲浪'], branch: { A: ['破陣槍', '刺得更遠，刺擊傷害增加 50%'], B: ['纏龍槍', '刺一下就橫掃，龍印炸得更勤'] }, fuse: ['雙龍出海', '每次橫掃，前後各飛出一條金龍'], wake: ['九龍歸位', '大招升到第三段：八龍衝四方，九龍再從天而降，龍印全部炸開'] }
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
        cat: { name: '招財貓', text: '吸取範圍' },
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
        gold: { name: '金獅', text: '寶箱多開一樣，移動速度 −8%' }
      },
      tiers: {
        l1: { rule: '滿街小年獸', text: '小年獸、快獸和精英，先把一條街掃乾淨' },
        l2: { rule: '會跳的年獸', text: '撲跳獸會跳到你站的地方，看到紅圈就走開' },
        l3: { rule: '會衝的年獸', text: '鼓氣獸鼓滿嘴就沿紅色長條衝過來，往旁邊躲' },
        l4: { rule: '打散變兩隻', text: '抱團獸打倒後會散成兩隻' },
        l5: { rule: '王帶著巨獸', text: '年獸王不再自己來，身邊多一隻巨獸' },
        string: { rule: '加鞭炮', text: '十五關都過了，再加幾串鞭炮，年獸更硬' }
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
        ult: '大招傷害',
        chest: '寶箱內容',
        lamp: '燈亮的時間',
        foeHp: '年獸生命',
        foeSpeed: '年獸速度',
        herd: '年獸數量',
        elite: '精英數量',
        giant: '巨獸生命',
        king: '年獸王生命',
        crit: '暴擊率'
      },
      fates: {
        bright: { name: '燈火通明', poem: '滿街紅燈照夜明，一聲大響鬼神驚' },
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
        moon: { name: '月圓人圓', poem: '月到圓時箱也滿，照見年獸也急行' },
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
        nian: { say: '平常怕紅也怕吵，成群結隊就忘了怕', how: '在任何一條街上遇到' },
        quick: { say: '綠毛的年獸趕著回家，誰擋路就撞誰', how: '第 3 波起出沒' },
        elite: { say: '吃過三年的年夜飯沒付錢，所以長得特別壯', how: '第 2 波起出沒' },
        lion: { say: '廟口的石獅守了太久，今晚想跑一跑', how: '第 2 波的巨獸' },
        drum: { say: '把鼓吞進肚子裡，走一步響一聲', how: '第 4 波的巨獸' },
        wind: { say: '每年除夕把紅紙吹得滿街跑的就是牠', how: '第 6 波的巨獸' },
        king: { say: '一年只醒一次，起床氣很大', how: '撐到 4:00 就會登場' },
        fire: { say: '夜市買的一把仙女棒，不知為什麼燒不完', how: '帶著它出門一次' },
        f_fire: { say: '火轉得夠快，風就會跟上來', how: '讓仙女棒進化一次' },
        charm: { say: '阿嬤手寫的符，筆跡越潦草越有效', how: '帶著它出門一次' },
        f_charm: { say: '一張符穿過一隻，下一隻就更怕一點', how: '讓驅邪符進化一次' },
        cracker: { say: '整串一起點才是過年的聲音', how: '帶著它出門一次' },
        f_cracker: { say: '鄰居說響到元宵還沒停', how: '讓大龍炮進化一次' },
        coin: { say: '壓歲錢花不得，丟出去倒是可以', how: '第 2 晚後開放' },
        f_coin: { say: '丟出去的錢會帶朋友回來', how: '讓五帝錢進化一次' },
        sword: { say: '桃木做的，不利，但是年獸最討厭這個味道', how: '第 5 晚後開放' },
        f_sword: { say: '劍比人先到，人比聲音先到', how: '讓桃木劍進化一次' },
        lantern: { say: '燈裡住著一位愛管閒事的鄰居', how: '第 8 晚後開放' },
        f_lantern: { say: '八盞燈，八個方向，誰也別想偷溜', how: '讓鎮魂燈進化一次' },
        dragon: { say: '還沒長大，但是已經很會擺架子', how: '第 14 晚後開放' },
        f_dragon: { say: '長大了，架子也跟著長大', how: '讓小神龍進化一次' },
        fan: { say: '芭蕉葉做的，夏天搧涼，過年搧獸', how: '第 12 晚後開放' },
        f_fan: { say: '搧一下，風自己會轉彎回來', how: '讓芭蕉扇進化一次' },
        bee: { say: '鹽水來的朋友，站遠一點', how: '第 7 晚後開放' },
        spear: { say: '舞龍隊最小的那個，偏要拿最長的那支', how: '用小龍出門一次' },
        f_spear: { say: '他說龍是自己飛出來的，不是他甩的', how: '讓游龍槍進化一次' },
        red: { say: '最老的一頂，獅頭紅得最正', how: '出門一次' },
        blue: { say: '脾氣急，跑起來不等人', how: '通過廟埕' },
        gold: { say: '見過大場面，箱子一看就知道裝什麼', how: '通過老街夜市' },
        temple: { say: '每年的第一串鞭炮都從這裡響起', how: '在廟埕打一局' },
        market: { say: '攤販早就收了，香味還沒散', how: '在老街夜市打一局' },
        river: { say: '河上每一盞燈，都是一個人的願望', how: '在河岸燈會打一局' }
      },
      names: { nian: '小年獸', quick: '綠色快獸', elite: '精英年獸', lion: '石獅巨獸', drum: '鼓獸', wind: '風獸', king: '年獸王' },
      waves: ['廟門開了', '左右夾擊', '快獸來了', '半圓封路', '兩路交叉', '密集包圍', '年獸王'],
      drill: {
        card: { name: '開門紅', text: '開場先選一張卡' },
        hp1: { name: '吃飽再出門', text: '血條加長一格，生命 +20' },
        lv2: { name: '拿穩了', text: '第一件法寶從 2 級開始' },
        twin: { name: '雙響炮', text: '自動放炮多一發' },
        dash2: { name: '腳底抹油', text: '衝刺可以連用兩次' },
        hp2: { name: '多穿一件', text: '血條再加長一格，生命 +20' },
        lv3: { name: '熟能生巧', text: '第一件法寶從 3 級開始' },
        whirl: { name: '大漩渦', text: '自動漩渦大一圈' },
        half: { name: '養足精神', text: '大招開場就有半條氣' },
        again: { name: '歲歲平安', text: '倒下時站起來一次，回復 40% 生命' },
        two: { name: '左右開弓', text: '帶兩件法寶開場' },
        ult2: { name: '連放兩次', text: '大招可以存兩次，連著放' }
      },
      more: { fire: '多一朵火靈', charm: '多一張符', cracker: '多一串鞭炮', coin: '多一枚銅錢', sword: '每次揮劍多一把飛劍', lantern: '多留一盞燈', dragon: '多一條龍', bee: '多兩發火箭', fan: '多一道風刃', spear: '每次刺擊多一槍' },
      pets: {
        lion: { name: '舞獅', say: '幫你撿銅錢，吃飽了就吐出一個寶箱。看到背寶箱的年獸會跳過去踩', num: '每 {a} 袋銅錢吐一個寶箱', three: '連跳兩次', five: '連跳三次，吐的是大寶箱', ult: '大舞獅從天上踩下來，踩出銅錢', did: '{n}吐出 {c} 個寶箱' },
        phoenix: { name: '朱雀', say: '你倒下時，牠會讓你站起來。平常射火羽，落地留下一片火', num: '站起來時回復 {a}% 生命', three: '自己衝過獸群，沿路點火', five: '一晚能救你兩次', ult: '身邊燒起一圈火', did: '{n}讓你站起來 {c} 次' },
        tortoise: { name: '玄武', say: '殼繞著你轉，一片擋一下。碎的時候推開身邊的年獸，還讓牠們暈住', num: '{b} 秒長回一片殼', three: '兩片殼', five: '三片殼，碎一片回 {c} 點血', ult: '殼全部長回來，{d} 秒內誰都傷不了你', did: '{n}替你擋了 {c} 下' },
        qilin: { name: '麒麟', say: '專打精英、巨獸和年獸王。被牠盯上的，誰打都更痛', num: '被盯上的多受 {a}% 傷害', three: '天上劈下落雷', five: '一次打三隻', ult: '落雷一道接一道', did: '{n}盯上 {c} 隻強敵' }
      },
      opens: {
        drill: { name: '練功', text: '銅錢開始有用了' },
        coin: { text: '銅錢會在年獸之間彈跳' },
        lamps: { name: '三燈加分關', text: '一晚三次，圈住 12 隻就掉寶箱' },
        slot4: { name: '第 4 格法寶', text: '一局可以帶四件' },
        sword: { text: '近身一揮一大片' },
        stars: { name: '法寶升星', text: '養自己喜歡的那件' },
        bee: { text: '升級時會出現，一次掃一整排' },
        lantern: { text: '放在地上守一塊地' },
        slot5: { name: '第 5 格法寶', text: '一局可以帶五件' },
        fate: { name: '每日一籤', text: '每天規則都不同' },
        boon: { name: '祈福', text: '開打前三選一，有得有捨' },
        fan: { text: '把年獸成片推開' },
        pet: { name: '神獸舞獅', text: '幫你撿銅錢，還會吐寶箱' },
        dragon: { text: '最華麗的一件' },
        forms: { name: '兩人的絕活', text: '小梅和小龍各多七項可以練' }
      },
      limbs: { boy: { name: '槍譜' }, girl: { name: '花火譜' } },
      talents: {
        petal: { name: '大花火', text: '衝刺與漩渦爆炸的範圍' },
        sleeve: { name: '水袖', text: '法術範圍' },
        powder: { name: '足料火藥', text: '法術傷害' },
        chant: { name: '順口溜', text: '出招間隔' },
        hush: { name: '嚇一跳', text: '漩渦炸開後的暈眩', unit: ' 秒' },
        double: { name: '好事成雙', say: '每個法術放完，馬上再放一次，有 60% 傷害' },
        sparks: { name: '步步生花', say: '走動時，每 1.2 秒在腳邊炸開一圈小煙火' },
        coal: { name: '大印', text: '龍印炸開的範圍' },
        steel: { name: '長桿', text: '橫掃範圍' },
        spark: { name: '點睛', text: '龍印傷害' },
        tempo: { name: '快手', text: '出招間隔' },
        daze: { name: '定海', text: '盤龍柱暈眩', unit: ' 秒' },
        encore: { name: '回馬槍', say: '橫掃之後，馬上反手再掃一圈，有 60% 傷害' },
        steps: { name: '步步留印', say: '走動時，每 1.2 秒替身邊的年獸蓋上龍印' }
      },
      heroes: {
        girl: { name: '小梅', tag: '煙火法寶，遠近皆宜' },
        boy: { name: '小龍', tag: '舞龍少年，近身長槍', moves: { cannon: { name: '吐珠', text: '龍珠傷害' }, vortex: { name: '盤龍柱', text: '龍柱範圍' }, dash: { name: '踏雲步', text: '衝刺距離' }, ult: { name: '大招', text: '大招所需能量' } }, by: { mark: '龍印', pearl: '吐珠', pillar: '盤龍柱', cloudstep: '踏雲步' }, lesson: { nian: '被圍住時先用踏雲步穿出去，穿過的都會蓋上龍印，回頭一掃就清光', quick: '綠色快獸跑得快，繞著圈走，讓牠們追成一排再刺', elite: '精英年獸血厚，讓牠身邊有小怪，龍印連著炸最痛' }, show: { spear: ['游龍槍', '自動攻擊，三拍一輪：刺、刺、橫掃一圈。刺中的蓋上龍印，一掃全部炸開'], pearl: ['吐珠', '年獸靠近就自動吐出龍珠，飛出去再飛回來，碰到的都蓋上龍印'], pillar: ['盤龍柱', '年獸多了自動落下，石柱從天而降，砸暈年獸，也引爆底下的龍印'], cloudstep: ['踏雲步', '踩著雲穿過獸群，撞到的全部蓋上龍印'], dragons: ['龍騰四海', '大招：金龍繞身一圈，場上所有龍印一起炸開'] } }
      },
      ui: {
        title: '劈哩啪年', brand: 'PILI PA NIAN', tagline: '滿街年獸，一路炸開', coins: '銅錢', talents: '練功', settings: '設定', heroes: '角色', streets: '街道', masks: '面具', go: '出發', langName: '中文', lang: '語言',
        pickArm: '選一件出門，其他的升級時會出現', pickMove: '點招式看示範', afterMap: '通過{n}後開放', recipeIs: '{t}。進化配方：{n}', stillUsing: '現在帶的是{n}',
        endless: '無盡', endlessText: '沒有盡頭，隨時結算', endlessNeed: '通過任一條街後開放',
        space: '空白', pause: '暫停', lv: 'Lv {n}', wave: '第 {n} 波', waveOf: '第 {n}/7 波', sec: '{n} 秒', kingIn: '年獸王', lasted: '已撐過', comes: '{n}來了', aheadAt: '{n} {t}',
        by_cannon: '放炮', by_dash: '衝刺', by_vortex: '漩渦', by_ult: '大招', by_lamp: '燈陣', by_again: '歲歲平安', someBeast: '年獸',
        levelUp: '升到 {n} 級', from: 'Lv {a} → {b}', isNew: '新', new: '新的', twoEach: '每張卡給 {n} 級，新拿到的也一樣', evolvesFrom: '{n}進化', lifeIs: '生命上限 {n}', magnetIs: '吸取範圍 {n}', eq: ' = ', join: '；', material: '進化配方', passive: '被動', swapFor: '用一個被動來換', supply: '補給', ban: '封印 {n}', banLabel: '封印{n}，還能封印 {b} 次', again: '重抽', auto: '自動選擇升級：{v}', on: '開', off: '關',
        evolve: '選一條路', evolveLead: '{n}滿級了，選一條路，這一局不能再改', evolveTag: '分支', prize: '巨獸的金卡', 
        fuse: '法寶進化', fuseYes: '進化', fuseLater: '稍後再說', fuseKeeps: '被動和「{b}」都保留。{w}，大招變成「{u}」', wakeNow: '進化後立刻覺醒', wakeAt: '升到 {n} 級再覺醒',
        trade: '替換被動', tradeLead: '換成 {n} Lv {l}（{t} {v}）。選一個要放棄的被動', tradeLose: '會失去 {t} {v}', cancel: '取消',
        music: '音樂', sfx: '音效', calm: '減少動態', numbers: '傷害數字', autoName: '自動選擇升級', leftHand: '左手模式', shake: '螢幕震動', audioGroup: '聲音', visualGroup: '畫面', inputGroup: '操作', vfx: '特效', vfx_auto: '自動', vfx_high: '高', vfx_low: '低', small: '小', big: '大',
        k_move: '移動', k_ult: '大招', k_pause: '暫停', t_move: '拖曳左邊', t_tap: '按一下', p_move: 'WASD／方向鍵，或滑鼠', p_ult: 'E 或右鍵', done: '完成',
        resume: '繼續', settle: '結算離場', retry: '重來', menu: '主選單', facts: '擊倒 {k}　銅錢 {c}　招式：{m}', comma: '、', build: '{k} Lv {n}/5',
        awakeIs: '大招已覺醒「{n}」', awakeIn: '升到 {l} 級覺醒「{n}」', canFuse: '可以進化成「{n}」，按這裡', needs: '「{n}」還缺：{t}', needEvolve: '{n}選好分支（滿級且角色 {l} 級）',
        leaveAsk: '現在離場？', leaveRetry: '重新開始？', leaveText: '這一局會先結算：撐了 {t}，擊倒 {k} 隻，{c} 枚銅錢會存進錢包。', leaveYes: '結算離場', leaveStay: '繼續打',
        back: '返回', big1: '　絕學', needFull: '先把「{n}」點滿', or: '或', pairOnly: '和「{n}」只能掛一個，可以免費換', short: '還差 {n} 銅錢', isMax: '已點滿', swapIt: '換成這個', light: '點亮 {n}', regrow: '全部重點', regrowBack: '全部重點，退回 {n}', none: '無', nodeLabel: '{n}，{a}／{b}',
        won: '新年快樂', settled: '收工回家', left: '先回家休息', lost: '再接再厲', wonWord: '{m}的年獸王倒下了', endlessWord: '無盡模式撐到第 {n} 波', lostWord: '在{m}撐到第 {n} 波，{t}', fellTo: '倒在{n}手下', neat: '漂亮收尾', neatText: '下次換一條街或換一件法寶試試',
        score: '分數', mostRing: '加分關最多一次圈住', beasts: '{n} 隻', noRing: '還沒圈過', survived: '存活', including: '含{t}', clearPay: '過關 {n}', kingPay: '首勝年獸王 {n}', wallet: '錢包 {a} → {b}', shares: '傷害來源', nextTry: '下次試試', nextTryText: '{w}升滿、選好分支，再拿到{p}，就進化成「{f}」', opened: '新開放', o_maps: '街道「{t}」', o_masks: '面具「{t}」', playAgain: '再玩一次', 
        lesson_nian: '被圍住時先衝刺離開，再繞著圈走，讓法寶清出一條路', lesson_quick: '綠色快獸跑得快，往空的地方繞大圈，別直直跑', lesson_elite: '精英年獸血厚，邊退邊打，別讓牠貼身', lesson_lion: '石獅會沿紅色長條直衝，往旁邊走就能躲開', lesson_drum: '鼓獸的紅環有綠色缺口，從缺口走進中心最安全', lesson_wind: '風獸連丟三個紅圈，一直走不要停', 
        tipTwo: '再碰兩盞，圈住年獸', tipThird: '虛線內的年獸會被牽住，等圈內夠多再碰第三盞', caught: '圈住 {n} 隻', ringIn: '圈內 {n} 隻', againUp: '歲歲平安', tipLamps: '加分關：碰亮三盞燈，把年獸圈起來炸。圈到 {n} 隻就補血、送寶箱和一張加強卡，不理它也沒關係', tipRing: '三盞燈圈到 {n} 隻以上：補 {h} 血、一個寶箱、一張加強卡', felled: '打倒', streak: '連殺 {n}', tip_lion: '{n}會沿紅色長條直衝，往旁邊躲', tip_drum: '紅環有綠色缺口，從缺口走進去', tip_wind: '紅圈會連丟三次，一直走不要停', flee: '{n}要跑了', tipKing: '王的每一招都會先在地上畫紅色，離開紅色就安全', awake: '大招覺醒',
        tipOutKeys: '被圍住就按空白鍵{n}脫身', tipOutTouch: '被圍住就按「{n}」脫身', waveNote: '第 {n} 波　{t}', tipMoveKeys: 'WASD 移動，或用滑鼠帶路；法寶會自己打', tipMoveTouch: '拖曳左邊移動，法寶會自己打', tipSeal: '頭上有龍印的年獸，被橫掃一碰就炸開', sealRun: '龍印連爆 {n}',
        tipStill: '別站著不動！年獸越圍越兇，走開就沒事', novice: '新手保護：前 {n} 波傷害減半，通過廟埕後恢復',
        goals: '再差一點', g_book: '年獸圖鑑', g_endless: '無盡模式撐到第 {n} 波', fellHow: '倒在{n}的{m}', fellCrowd: '被年獸團團圍住', how_claws: '雙爪', how_slam: '重踏', how_charge: '衝撞', how_touch: '近身碰撞', how_mark: '招式', lesson_crowd: '圍上來時先按衝刺脫身，大招留到最擠的時候放', lesson_still: '站著不動會讓年獸越來越兇。繞著圈走，法寶會自己打', lesson_king_claws: '兩道爪痕中間是安全的，站到正中間', lesson_king_slam: '紅圈出現就往外走，不要往牠身上靠', lesson_king_touch: '年獸王碰到就痛，和牠保持一個身位', wave_1: '第一波先學走位：繞著圈走，法寶會自己打', wave_2: '石獅直衝時往旁邊躲，打倒牠會掉大寶箱', wave_3: '法寶先升滿一件，再補別的', wave_4: '留著衝刺，專門用來穿出鼓獸的紅環', wave_5: '卡片上寫著進化配方，湊齊就進化', wave_6: '大招留到最擠的時候再放', wave_7: '看準地上的紅色，留著大招打王', fastest: '過關時間', bestIs: '最佳 {n}', toBest: '最佳 {n}，差 {d}', newBest: '新紀錄', streakBest: '最長連殺', killsN: '擊倒', fateToday: '今日一籤', fateGo: '應籤出發', fateDone: '已應驗', fatePay: '應驗送 {n} 銅錢', goalClear: '通過任一條街', goalWave: '撐到第 {n} 波', fateIs: '籤：{n}', boonIs: '祈福：{n}', fateCame: '今日一籤 {n}', days: '第 {n} 天回來過年', dayGift: '第 {n} 天：{t}', giftCoins: '{n} 銅錢', giftTitle: '稱號「{n}」', nextGift: '第 {n} 天送 {t}', boon: '祈福', boonLead: '選一個，這一局有得也有捨', boonSkip: '不求，直接開打', up: '得', down: '捨', book: '圖鑑', bookShare: '完成 {n}%', b_beasts: '年獸', b_arms: '法寶', b_fused: '進化', b_masks: '面具', b_maps: '街道', unknown: '還沒遇到', b_titles: '稱號', wear: '掛上稱號', code: '挑戰碼', codeCopy: '複製挑戰碼', codeCopied: '已複製', codeLead: '貼上朋友的挑戰碼，用一樣的街道、角色、法寶和年獸比分數。分數只寫在碼裡，沒有排行榜', codeGo: '接受挑戰', codeBad: '這組碼讀不出來，請確認有沒有少複製', codeShows: '{m}・{t}・{h}・{w}　要超過 {s} 分', codeIs: '挑戰目標 {n} 分', codeWon: '你贏了！對方 {a} 分，你 {b} 分', codeLost: '還差 {d} 分。對方 {a} 分，你 {b} 分', codePlace: '貼上挑戰碼', noSave: '瀏覽器不讓遊戲存檔，這次的進度關掉就會消失', saveAgain: '再試一次', saveOk: '存檔恢復正常', badSave: '舊存檔讀不出來，已另外保留，沒有刪除',
        endlessShort: '先通過一條街',
        endlessNew: '撐多久算多久',
        then: '，', onlyKing: '只差年獸王',
        w_cannon: '放炮', w_ring: '劈哩啪啦', w_evolve: '選定了', w_fuse: '法寶進化', w_pearl: '吐珠', w_pillar: '盤龍柱', w_cloud: '踏雲', w_dragons: '龍騰四海',
        arm: '法寶',
        evolveNow: '進化',
        p_dash: '空白鍵、Shift 或左鍵', pairWith: '進化配方', easeTag: '年獸手下留情',
        autoMoves: '法寶、{a}和{b}都會自己出手',
        lesson_blow: '鼓氣獸衝過來前，地上會先畫出紅色長條，往旁邊走一步就好',
        lesson_king: '年獸王衝撞前會先畫出紅色長條，往旁邊躲',
        lesson_king_own: '地上出現紅色就先離開，看準空隙再回去打',
        how_own: '絕招',
        bonus: '加分關　三燈陣',
        bonusLeft: '加分關 {n} 秒',
        ringCard: '獎勵卡「{n}」',
        tipUlt: '大招好了！按{k}清出一大片',
        tipGift: '巨獸快來了，這個寶箱先送給你',
        tipGem: '年獸倒下會掉春字，靠近就吸過來，吃滿就升級',
        tipChest: '寶箱怪來了，打倒牠就直接升級',
        ease: '連輸兩局，這一晚年獸手下留情，贏了就恢復',
        chest: '寶箱',
        chestBig: '大寶箱',
        chestGot: '{n} Lv {a} → {b}',
        chestEvo: '進化「{n}」',
        chestCash: '銅錢 +{n}',
        level_n: '第 {n} 關',
        string_n: '加鞭炮 {n}',
       
       
       
        tierFirst: '先通過三條街的第 {s} 級，也就是第 {n} 關',
        stringFirst: '先通過第 15 關',
        stringNext: '先通過{m}的加鞭炮 {n}',
        levelText: '{t}。年獸血量 ×{h}，銅錢 ×{c}',
       
        nightsLeft: '再玩 {n} 晚開放',
        nextNight: '打完下一晚開放',
        needLevels: '通過第 {n} 關後開放',
        tonight: '今晚開放',
        tomorrow: '下一晚開放',
        room: '練功房',
        tab_drill: '練功',
        tab_stars: '法寶升星',
        tab_pets: '神獸',
        tab_forms: '絕活',
        drillLead: '一步一步來，每一步都看得見',
        stepN: '第 {n} 步',
       
       
        buy: '練 {n}',
        buyStar: '升星 {n}',
        buyPet: '養 {n}',
        bringPet: '帶牠出門',
       
        petRest: '讓牠在家休息',
        petLv: '{n} 級',
        petChest: '{n}吐出寶箱',
        petRise: '浴火重生',
        petUlt: '大招',
        petDmg: '傷害 {n}',
       
        allDone: '全部練成',
        backCoins: '天賦改成練功了，之前花的 {n} 銅錢全數退回',
        star1: '範圍大一圈',
        star3: '4 級就能進化',
        star5: '發亮的造型',
       
        book_how_pet: '通過第 {n} 關',
        by_pet: '神獸',
        o_level: '第 {n} 關',
        o_tier: '加鞭炮 {n}',
       
        g_night: '再玩 {n} 晚：{t}',
        g_level: '通過第 {n} 關',
        g_drill: '練功：{n}',
        g_star: '{n} 升到 {s} 星',
        g_pet: '{n} 升到 {s} 級',
        chestsN: '打開寶箱',
        evoN: '進化法寶',
        pieces: '{n} 件',
        boxes: '{n} 個',
        w_chest: '寶箱',
        b_pets: '神獸',
        startCard: '開場先選一張',
       
      }
    },
    en: {
      weapons: {
        fire: { name: 'Sparkler', lines: ['Three circling fire spirits burn and spit sparks', 'Damage 20 → 30, wider circle', 'One more spirit and spark, hits burn for 2 seconds', 'One turn 1.8 → 1.2 seconds', 'Circle swings out to 110, one more spark'], branch: { A: ['Blazing Wheel', 'Fire spirits knock beasts back'], B: ['Hellfire', 'Leaves flames behind that burn for 2 seconds'] }, fuse: ['Fire Tornado', 'As the circle swings out it pulls nearby beasts in'], wake: ['Phoenix Dance', 'Ultimate at stage three: a phoenix rises and fireworks fill the street'] },
        charm: { name: 'Talisman', lines: ['Throws a talisman at the nearest beast', 'Talismans per throw 1 → 3', 'Each one pierces 2 more', 'Talismans per throw 3 → 5', 'The last hit splits in two'], branch: { A: ['All as One', 'Every talisman aims for the elite'], B: ['Petal Storm', 'Throws in eight directions at once'] }, fuse: ['Heartpiercer', '+8% damage for each beast pierced'], wake: ['Thunder Edict', 'Ultimate at stage three: a giant talisman falls and lightning strikes everywhere'] },
        cracker: { name: 'Big Banger', lines: ['Thrown where it is most crowded, blows up an area', 'Strings per throw 1 → 2, landing apart', 'Each string also throws 4 shards', 'Fuse 0.55 → 0.3 seconds', 'Felled beasts have a 20% chance to blow up again'], branch: { A: ['Ten Thousand Bangs', 'Chance to blow up again rises to 40%'], B: ['Thunderclap', 'Two strings become one, far bigger and stronger'] }, fuse: ['Endless Crackers', 'Three more small blasts every throw'], wake: ['New Year’s Feast', 'Ultimate: bombards five places in a row'] },
        coin: { name: 'Lucky Coins', lines: ['Coins bounce to 3 more beasts', 'Bounces 3 → 5', 'Coins per throw 1 → 2', 'Each bounce hits 10% harder', 'Flies back at the end, hitting everything on the way'], branch: { A: ['Gather Wealth', 'Seeks elites first, each bounce hits harder'], B: ['Scatter Wealth', 'Throws 2 more coins'] }, fuse: ['Coin Storm', 'Double damage on the way back'], wake: ['Riches from All Sides', 'Ultimate: eight huge coins fly out and back'] },
        sword: { name: 'Peachwood Sword', lines: ['A wide slash the way you move', 'Slash reach 78 → 98', 'Adds a second slash behind you', 'Slash every 0.7 → 0.5 seconds', 'Every third slash sends out a piercing wave'], branch: { A: ['Army Breaker', 'Front slash hits 60% harder'], B: ['Swirling Snow', 'The back slash covers everything behind you'] }, fuse: ['Flying Swords', 'Every third slash becomes six flying swords'], wake: ['Sword Rain', 'Ultimate: eight swords fall around an elite'] },
        lantern: { name: 'Spirit Lantern', lines: ['Leaves a lantern that hurts beasts in its light', 'Light radius 60 → 75', 'Beasts in the light are 20% slower', 'Lanterns last longer, up to three', 'Lanterns close together link into a line that hurts'], branch: { A: ['Stand Guard', 'Take 15% less damage in the light'], B: ['Soul Call', 'Lanterns slowly draw beasts in'] }, fuse: ['Eight Trigrams', 'The lines between lanterns hurt twice as much'], wake: ['City of Lights', 'Ultimate: hits and slows every beast'] },
        dragon: { name: 'Little Dragon', lines: ['A dragon flies through the nearest pack', 'Dragon width 36 → 46', 'Hits again on the way back', 'Flies every 1.25 → 0.95 seconds', 'A second dragon takes turns'], branch: { A: ['Roaming Dragon', 'Flies much further'], B: ['Guardian', 'The second dragon circles you instead'] }, fuse: ['Golden Dragon', 'Dragon hits burn for 3 seconds'], wake: ['Dragon’s Passage', 'Ultimate: a golden dragon crosses the whole field and back'] },
        bee: { name: 'Beehive', lines: ['Fires 3 rockets where it is most crowded', 'Rockets 3 → 5', 'Rocket damage 10 → 14', 'Rockets 5 → 7', 'Damage 14 → 18, and pierces 1 more'] },
        fan: { name: 'Palm Fan', lines: ['A strong gust where it is most crowded', 'Gust width 90° → 120°', 'Gust reach 125 → 155', 'Adds a blade of wind', 'Every third gust leaves a small whirlwind'], branch: { A: ['Line Breaker', 'Pushes twice as far'], B: ['Headwind', 'Pulls together instead of pushing'] }, fuse: ['Endless Gale', 'Whirlwinds stay longer'], wake: ['Wind God’s Order', 'Ultimate: blows away everything in front of you'] },
        spear: { name: 'Dragon Spear', lines: ['Two thrusts mark what they hit with a dragon seal, then a full sweep bursts every seal', 'Thrust 112 → 128 long, sweep radius 76 → 94', 'A bursting seal marks the beasts around it', 'Strikes every 0.6 → 0.45 seconds', 'Sweeps throw a rolling wave forward'], branch: { A: ['Line Breaker', 'Longer thrusts, 50% more thrust damage'], B: ['Coiling Spear', 'Sweeps after every thrust, so seals burst more often'] }, fuse: ['Twin Dragons', 'Every sweep sends a golden dragon out in front and behind'], wake: ['Nine Dragons', 'Ultimate at stage three: eight dragons charge out, nine more fall, and every seal bursts'] }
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
        gold: { name: 'Gold Lion', text: 'One more thing from every chest, speed −8%' }
      },
      tiers: {
        l1: { rule: 'A street full', text: 'Little ones, quick ones and elites. Sweep the street clean' },
        l2: { rule: 'They pounce', text: 'Pouncing Nian land where you stand. Leave the red circle' },
        l3: { rule: 'They rush', text: 'Puffing Nian rush down the red strip. Step aside' },
        l4: { rule: 'They split', text: 'Huddling Nian break into two' },
        l5: { rule: 'The king has company', text: 'The Nian King brings a giant with him' },
        string: { rule: 'More firecrackers', text: 'All fifteen done. Each string makes the beasts tougher' }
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
        ult: 'Ultimate damage',
        chest: 'Chest contents',
        lamp: 'Lamp time',
        foeHp: 'Beast health',
        foeSpeed: 'Beast speed',
        herd: 'Beasts',
        elite: 'Elites',
        giant: 'Giant health',
        king: 'Nian King health',
        crit: 'Critical chance'
      },
      fates: {
        bright: { name: 'Bright Lanterns', poem: 'Red lanterns turn the night to day; one mighty bang clears all the way' },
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
        moon: { name: 'Full Moon', poem: 'The moon is full, the chests are too; the beasts are hurrying for you' },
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
        nian: { say: 'Afraid of red and of noise, until enough of them come together', how: 'Meet one on any street' },
        quick: { say: 'The green ones are late for home and stop for nobody', how: 'Comes from wave 3' },
        elite: { say: 'Three New Year dinners, never paid for. That is why it is so big', how: 'Comes from wave 2' },
        lion: { say: 'It has guarded the temple gate too long and would like a run', how: 'The giant of wave 2' },
        drum: { say: 'It swallowed a drum and booms at every step', how: 'The giant of wave 4' },
        wind: { say: 'The one who blows red paper down the street every New Year’s Eve', how: 'The giant of wave 6' },
        king: { say: 'He wakes once a year and is never glad about it', how: 'Last until 4:00' },
        fire: { say: 'A bundle from the night market that somehow never burns out', how: 'Carry it for a night' },
        f_fire: { say: 'Spin fire fast enough and the wind comes along', how: 'Evolve the Sparkler' },
        charm: { say: 'Grandma’s own handwriting. The messier it is, the better it works', how: 'Carry it for a night' },
        f_charm: { say: 'It goes through one, and the next is a little more afraid', how: 'Evolve the Talisman' },
        cracker: { say: 'Only a whole string lit at once sounds like New Year', how: 'Carry it for a night' },
        f_cracker: { say: 'The neighbours say it went on until the Lantern Festival', how: 'Evolve the Big Banger' },
        coin: { say: 'New Year money is not for spending. Nobody said anything about throwing', how: 'Opens after night 2' },
        f_coin: { say: 'Money thrown out comes home with friends', how: 'Evolve the Lucky Coins' },
        sword: { say: 'Peach wood. Not sharp, but no beast can stand the smell', how: 'Opens after night 5' },
        f_sword: { say: 'The swords arrive before you, and you before the sound', how: 'Evolve the Peachwood Sword' },
        lantern: { say: 'A rather nosy neighbour lives inside', how: 'Opens after night 8' },
        f_lantern: { say: 'Eight directions, all of them watched', how: 'Evolve the Spirit Lantern' },
        dragon: { say: 'Not grown up yet, and already very grand', how: 'Opens after night 14' },
        f_dragon: { say: 'It grew, and so did its manners', how: 'Evolve the Little Dragon' },
        fan: { say: 'Banana leaf. For the heat in summer and for beasts in winter', how: 'Opens after night 12' },
        f_fan: { say: 'One wave, and the wind finds its own way back', how: 'Evolve the Palm Fan' },
        bee: { say: 'A friend from Yanshui. Stand well back', how: 'Opens after night 7' },
        spear: { say: 'The smallest of the troupe insists on the longest pole', how: 'Play a night as Xiao Long' },
        f_spear: { say: 'He swears the dragons fly out by themselves', how: 'Evolve the Dragon Spear' },
        red: { say: 'The oldest one, and the truest red', how: 'Play one night' },
        blue: { say: 'Short of temper and never waits', how: 'Clear Temple Yard' },
        gold: { say: 'Has seen it all, and knows what is in every chest', how: 'Clear Night Market' },
        temple: { say: 'The first string of every year goes off here', how: 'Play a night in Temple Yard' },
        market: { say: 'The stalls are closed, but the smell is still here', how: 'Play a night in Night Market' },
        river: { say: 'Every lantern on the water is somebody’s wish', how: 'Play a night at Lantern River' }
      },
      names: { nian: 'Little Nian', quick: 'Quick Nian', elite: 'Elite Nian', lion: 'Stone Lion', drum: 'Drum Beast', wind: 'Wind Beast', king: 'Nian King' },
      waves: ['The gate opens', 'From both sides', 'Quick ones', 'Half circle', 'Crossroads', 'Closing in', 'Nian King'],
      drill: {
        card: { name: 'Lucky Start', text: 'Choose a card before the night begins' },
        hp1: { name: 'A Good Dinner', text: 'A longer health bar, +20' },
        lv2: { name: 'Steady Grip', text: 'Your first weapon starts at level 2' },
        twin: { name: 'Double Shot', text: 'The Cannon fires once more by itself' },
        dash2: { name: 'Greased Heels', text: 'Dash twice in a row' },
        hp2: { name: 'One More Coat', text: 'An even longer health bar, +20' },
        lv3: { name: 'Old Hand', text: 'Your first weapon starts at level 3' },
        whirl: { name: 'Big Whirl', text: 'The Whirl is a size larger' },
        half: { name: 'Well Rested', text: 'Start with half the ultimate ready' },
        again: { name: 'Safe & Sound', text: 'Get back up once, with 40% health' },
        two: { name: 'Both Hands', text: 'Start with two weapons' },
        ult2: { name: 'Twice Over', text: 'Keep two ultimates and fire them in a row' }
      },
      more: { fire: 'One more fire spirit', charm: 'One more talisman', cracker: 'One more string', coin: 'One more coin', sword: 'A flying sword with every slash', lantern: 'One more lantern', dragon: 'One more dragon', bee: 'Two more rockets', fan: 'One more blade of wind', spear: 'One more thrust to the side' },
      pets: {
        lion: { name: 'Dancing Lion', say: 'Gathers your coins and coughs up a chest when it is full. Jumps on any beast that carries a chest', num: 'A chest for every {a} bags of coins', three: 'Jumps twice in a row', five: 'Jumps three times, and the chest is a big one', ult: 'A giant lion stamps down and shakes out coins', did: '{n}: chests coughed up: {c}' },
        phoenix: { name: 'Vermilion Bird', say: 'Lifts you up again when you fall. Its feathers leave the ground burning', num: 'You get back up with {a}% health', three: 'Dives through the crowd and sets it alight', five: 'Lifts you up twice a night', ult: 'A ring of fire springs up around you', did: '{n}: times it lifted you: {c}' },
        tortoise: { name: 'Black Tortoise', say: 'Shells circle you and each takes one blow. A breaking shell throws the crowd back and stuns it', num: 'A new shell every {b} s', three: 'Two shells', five: 'Three shells, and each that breaks heals {c}', ult: 'All shells return, and nothing can hurt you for {d} s', did: '{n}: blows taken for you: {c}' },
        qilin: { name: 'Qilin', say: 'Hunts elites, giants and the king. Whoever it marks takes more damage from everything', num: 'Marked beasts take {a}% more damage', three: 'Lightning falls from the sky', five: 'Strikes three at once', ult: 'One thunderbolt after another', did: '{n}: strong beasts marked: {c}' }
      },
      opens: {
        drill: { name: 'Practice', text: 'Your coins are good for something now' },
        coin: { text: 'Coins that bounce from beast to beast' },
        lamps: { name: 'Bonus: Lamp Ring', text: 'Three times a night. Ring 12 for a chest' },
        slot4: { name: 'A 4th weapon', text: 'Carry four in one night' },
        sword: { text: 'One wide slash up close' },
        stars: { name: 'Weapon Stars', text: 'Raise the one you like' },
        bee: { text: 'Turns up on cards and clears a whole row' },
        lantern: { text: 'Set it down to guard a spot' },
        slot5: { name: 'A 5th weapon', text: 'Carry five in one night' },
        fate: { name: 'Stick of the day', text: 'New rules every day' },
        boon: { name: 'Blessings', text: 'One of three before a night. Each gives and takes' },
        fan: { text: 'Blows whole rows of beasts away' },
        pet: { name: 'The Dancing Lion', text: 'Gathers coins and brings you chests' },
        dragon: { text: 'The grandest of them all' },
        forms: { name: 'Hero Skills', text: 'Seven new things to learn for each hero' }
      },
      limbs: { boy: { name: 'Spear Forms' }, girl: { name: 'Firework Forms' } },
      talents: {
        petal: { name: 'Big Bloom', text: 'Blast area of Dash and Whirl' },
        sleeve: { name: 'Long Sleeves', text: 'Spell area' },
        powder: { name: 'Full Powder', text: 'Spell damage' },
        chant: { name: 'Quick Rhyme', text: 'Attack interval' },
        hush: { name: 'Startle', text: 'Stun after the Whirl', unit: 's' },
        double: { name: 'Double Luck', say: 'Every spell is cast again at once, with 60% damage' },
        sparks: { name: 'Blooming Steps', say: 'Every 1.2 seconds as you walk, a small firework goes off around you' },
        coal: { name: 'Big Seal', text: 'Seal burst area' },
        steel: { name: 'Long Pole', text: 'Sweep area' },
        spark: { name: 'Dotted Eye', text: 'Seal damage' },
        tempo: { name: 'Quick Hands', text: 'Attack interval' },
        daze: { name: 'Anchor', text: 'Pillar stun', unit: 's' },
        encore: { name: 'Back Sweep', say: 'After a sweep he turns and sweeps once more, with 60% damage' },
        steps: { name: 'Sealing Steps', say: 'Every 1.2 seconds as you walk, the beasts around you are marked with a seal' }
      },
      heroes: {
        girl: { name: 'Xiao Mei', tag: 'Fireworks at any range' },
        boy: { name: 'Xiao Long', tag: 'Dragon dancer, long spear', moves: { cannon: { name: 'Pearl', text: 'Pearl damage' }, vortex: { name: 'Dragon Pillar', text: 'Pillar radius' }, dash: { name: 'Cloud Step', text: 'Dash distance' }, ult: { name: 'Ultimate', text: 'Ultimate energy needed' } }, by: { mark: 'Dragon seals', pearl: 'Pearl', pillar: 'Dragon Pillar', cloudstep: 'Cloud Step' }, lesson: { nian: 'When the crowd surrounds you, Cloud Step through it. Everyone you pass is marked, and one sweep clears them', quick: 'Quick Nian are fast. Walk in circles until they line up, then thrust', elite: 'Elites are tough. Fight them among small beasts, so that the seals set each other off' }, show: { spear: ['Spear', 'Attacks by itself in a beat of three: thrust, thrust, full sweep. Thrusts leave seals and the sweep bursts them all'], pearl: ['Pearl', 'By itself when beasts come near: a pearl flies out and back and marks everything it touches'], pillar: ['Pillar', 'By itself when the crowd is thick: a stone pillar falls, stuns beasts and bursts the seals under it'], cloudstep: ['Cloud Step', 'Runs through the crowd on a cloud and marks everyone he passes'], dragons: ['Four Seas', 'Ultimate: a golden dragon circles him and every seal on the street bursts'] } }
      },
      ui: {
        title: 'Pili Pa Nian', brand: 'PILI PA NIAN', tagline: 'A street full of beasts. Light it up', coins: 'Coins', talents: 'Practice', settings: 'Settings', heroes: 'Hero', streets: 'Street', masks: 'Mask', go: 'Play', langName: 'English', lang: 'Language',
        pickArm: 'Pick one to start. The rest turn up as you level', pickMove: 'Tap a move to see it', afterMap: 'Clear {n} first', recipeIs: '{t}. Evolves with {n}', stillUsing: 'You are carrying {n}',
        endless: 'Endless', endlessText: 'No end. Cash out any time', endlessNeed: 'Clear any street first',
        space: 'Space', pause: 'Pause', lv: 'Lv {n}', wave: 'Wave {n}', waveOf: 'Wave {n}/7', sec: '{n}s', kingIn: 'Nian King', lasted: 'Time', comes: '{n} is here', aheadAt: '{n} {t}',
        by_cannon: 'Cannon', by_dash: 'Dash', by_vortex: 'Whirl', by_ult: 'Ultimate', by_lamp: 'Lamp rings', by_again: 'Safe & Sound', someBeast: 'Nian',
        levelUp: 'Level {n}', from: 'Lv {a} → {b}', isNew: 'NEW', new: 'New', twoEach: 'Each card gives {n} levels, new items too', evolvesFrom: 'Evolves from {n}', lifeIs: 'Max health {n}', magnetIs: 'Pickup range {n}', eq: ' = ', join: '; ', material: 'Recipe', passive: 'Passive', swapFor: 'Trade a passive for it', supply: 'Supplies', ban: 'Seal {n}', banLabel: 'Seal {n}. {b} seals left', again: 'Reroll', auto: 'Auto-pick: {v}', on: 'On', off: 'Off',
        evolve: 'Choose a Path', evolveLead: '{n} is maxed. Choose a path. It cannot be changed this run', evolveTag: 'Path', prize: 'Giant’s Gold Card', 
        fuse: 'Weapon Evolves', fuseYes: 'Evolve', fuseLater: 'Not now', fuseKeeps: 'You keep the passive and {b}. {w}, and your ultimate becomes {u}', wakeNow: 'Awakens at once', wakeAt: 'Awakens at level {n}',
        trade: 'Trade a Passive', tradeLead: 'Get {n} Lv {l} ({t} {v}). Choose a passive to give up', tradeLose: 'You lose {t} {v}', cancel: 'Cancel',
        music: 'Music', sfx: 'Sound', calm: 'Less motion', numbers: 'Damage numbers', autoName: 'Auto-pick upgrades', leftHand: 'Left-handed', shake: 'Screen shake', audioGroup: 'Audio', visualGroup: 'Display', inputGroup: 'Controls', vfx: 'Effects', vfx_auto: 'Auto', vfx_high: 'High', vfx_low: 'Low', small: 'Low', big: 'High',
        k_move: 'Move', k_ult: 'Ultimate', k_pause: 'Pause', t_move: 'Drag on the left', t_tap: 'Tap', p_move: 'WASD, arrow keys or mouse', p_ult: 'E or right-click', done: 'Done',
        resume: 'Resume', settle: 'Cash out', retry: 'Restart', menu: 'Main menu', facts: '{k} beasts cleared, {c} coins. Moves: {m}', comma: ', ', build: '{k} Lv {n}/5',
        awakeIs: 'Ultimate awakened: {n}', awakeIn: 'At level {l} your ultimate awakens: {n}', canFuse: 'Ready to evolve into {n}. Tap here', needs: 'For {n} you still need: {t}', needEvolve: '{n} on a path (max level, hero level {l})',
        leaveAsk: 'Leave now?', leaveRetry: 'Start over?', leaveText: 'This run is cashed out first: {t} survived, {k} beasts cleared, and {c} coins go into your purse.', leaveYes: 'Cash out', leaveStay: 'Keep playing',
        back: 'Back', big1: ', master talent', needFull: 'Max out {n} first', or: ' or ', pairOnly: 'Only one of this and {n}. Switching is free', short: '{n} more coins needed', isMax: 'Maxed', swapIt: 'Switch to this', light: 'Light {n}', regrow: 'Reset all', regrowBack: 'Reset all, get {n} back', none: 'none', nodeLabel: '{n}, {a}/{b}',
        won: 'Happy New Year', settled: 'Heading Home', left: 'Home for a Rest', lost: 'Try Again', wonWord: 'The Nian King of {m} is down', endlessWord: 'Endless: reached wave {n}', lostWord: '{m}: reached wave {n}, {t}', fellTo: 'Felled by: {n}', neat: 'Nicely done', neatText: 'Try another street or another weapon next',
        score: 'Score', mostRing: 'Most in one lamp ring', beasts: '{n}', noRing: 'None yet', survived: 'Survived', including: 'incl. {t}', clearPay: 'clear {n}', kingPay: 'first king {n}', wallet: 'Purse {a} → {b}', shares: 'Damage by', nextTry: 'Try next', nextTryText: 'Max out {w}, choose a path, add {p}, and it evolves into {f}', opened: 'New', o_maps: 'Street: {t}', o_masks: 'Mask: {t}', playAgain: 'Play again', 
        lesson_nian: 'When the crowd surrounds you, dash out first, then walk in circles and let your weapons clear a way', lesson_quick: 'Quick Nian are fast. Run wide circles through open ground', lesson_elite: 'Elites are tough. Fight while backing away', lesson_lion: 'The Stone Lion charges along the red strip. Step to the side', lesson_drum: 'The Drum Beast’s red ring has a green gap. Walk in through it, the middle is safe', lesson_wind: 'The Wind Beast throws three red circles in a row. Keep walking', 
        tipTwo: 'Touch two more lamps to ring the beasts', tipThird: 'The dashed ring holds beasts that walk in. Get plenty, then touch the third lamp', caught: '{n} caught!', ringIn: '{n} in the ring', againUp: 'Safe & Sound', tipLamps: 'Bonus: light three lamps to ring the beasts and blow them up. Ring {n} for health, a chest and a power card, or skip it', tipRing: 'Ring {n} or more with three lamps: +{h} HP, a chest and a power card', felled: 'Felled', streak: 'Streak {n}', tip_lion: 'The {n} charges along the red strip. Step aside', tip_drum: 'The red ring has a green gap. Walk in through it', tip_wind: 'Three red circles in a row. Keep walking', flee: '{n} is leaving', tipKing: 'The king marks every blow in red first. Off the red you are safe', awake: 'Ultimate Awakened',
        tipOutKeys: 'Surrounded? Press Space: {n}', tipOutTouch: 'Surrounded? Tap {n}', waveNote: 'Wave {n}: {t}', tipMoveKeys: 'Move with WASD or the mouse. Your weapons attack by themselves', tipMoveTouch: 'Drag on the left to move. Your weapons attack by themselves', tipSeal: 'Beasts with a dragon seal burst when his sweep touches them', sealRun: 'Seals ×{n}',
        tipStill: 'Keep moving! Beasts get bolder when you stand still', novice: 'Beginner shield: half damage in the first {n} waves, until you clear Temple Yard',
        goals: 'Almost there', g_book: 'Book of New Year', g_endless: 'Endless: reach wave {n}', fellHow: 'Felled by {n}: {m}', fellCrowd: 'Surrounded by beasts', how_claws: 'claws', how_slam: 'stomp', how_charge: 'charge', how_touch: 'touch', how_mark: 'attack', lesson_crowd: 'Dash out first, and keep your ultimate for the thickest crowd', lesson_still: 'Standing still makes the beasts bolder. Walk in circles and let your weapon work', lesson_king_claws: 'The gap between the two claw marks is safe. Stand in the middle', lesson_king_slam: 'When the red circle shows, walk away from him', lesson_king_touch: 'Even his touch hurts. Keep one step away', wave_1: 'Wave 1 is for walking: circle around and let your weapons work', wave_2: 'Step aside when the lion charges. It leaves a big chest', wave_3: 'Max out one weapon first, then build the others', wave_4: 'Save your dash for the drum’s red ring', wave_5: 'Cards say what evolves a weapon. Get both halves', wave_6: 'Keep your ultimate for the thickest crowd', wave_7: 'Watch the red on the ground and save your ultimate for the king', fastest: 'Clear time', bestIs: 'best {n}', toBest: 'best {n}, {d} short', newBest: 'New best', streakBest: 'Best streak', killsN: 'Beasts cleared', fateToday: 'Stick of the day', fateGo: 'Take it', fateDone: 'Come true', fatePay: 'reward {n} coins', goalClear: 'Clear any street', goalWave: 'Reach wave {n}', fateIs: 'Stick: {n}', boonIs: 'Blessing: {n}', fateCame: 'stick of the day {n}', days: 'Day {n} of your New Year', dayGift: 'Day {n}: {t}', giftCoins: '{n} coins', giftTitle: 'title: {n}', nextGift: 'Day {n} brings {t}', boon: 'Blessings', boonLead: 'Choose one. Each gives and each takes, for this run', boonSkip: 'Skip and play', up: 'Gain', down: 'Cost', book: 'Book', bookShare: '{n}% complete', b_beasts: 'Beasts', b_arms: 'Weapons', b_fused: 'Evolutions', b_masks: 'Masks', b_maps: 'Streets', unknown: 'Not met yet', b_titles: 'Titles', wear: 'Wear title', code: 'Challenge', codeCopy: 'Copy challenge', codeCopied: 'Copied', codeLead: 'Paste a friend’s code to play the same street, hero, weapon and beasts. The score is only in the code. There is no online ranking', codeGo: 'Accept', codeBad: 'That code can’t be read. Check that all of it was copied', codeShows: '{m}, {t}, {h}, {w}. Beat {s} points', codeIs: 'Target: {n} points', codeWon: 'You win! Theirs {a}, yours {b}', codeLost: '{d} points short. Theirs {a}, yours {b}', codePlace: 'Paste a code', noSave: 'This browser blocks saving. Progress is lost when you close the page', saveAgain: 'Try again', saveOk: 'Saving works again', badSave: 'Your old save could not be read. It was set aside, not deleted',
        endlessShort: 'Clear a street',
        endlessNew: 'How long can you last',
        then: ', ', onlyKing: 'Only the King is left',
        w_cannon: 'CANNON', w_ring: 'PILI PA!', w_evolve: 'CHOSEN', w_fuse: 'EVOLVED', w_pearl: 'PEARL', w_pillar: 'PILLAR', w_cloud: 'CLOUD STEP', w_dragons: 'FOUR SEAS',
        arm: 'Weapon',
        evolveNow: 'Evolve',
        pairWith: 'Evolves with', easeTag: 'Easier night', p_dash: 'Space, Shift or left-click',
        autoMoves: 'Weapons, {a} and {b} all go off by themselves',
        lesson_blow: 'A red strip shows before the Puffing Nian rushes. One step to the side is enough',
        lesson_king: 'A red strip shows before the king charges. Step aside',
        lesson_king_own: 'Leave anything red on the ground, then come back through the gap',
        how_own: 'special',
        bonus: 'Bonus: Lamp Ring',
        bonusLeft: 'Bonus {n}s',
        ringCard: 'Bonus card: {n}',
        tipUlt: 'Ultimate ready! {k} clears the crowd',
        tipGift: 'A giant is close. This chest is for you',
        tipGem: 'Fallen beasts drop lucky slips. Walk near to draw them in and level up',
        tipChest: 'A beast with a chest! Bring it down for an instant upgrade',
        ease: 'Two losses in a row: the beasts go easy on you tonight, until you win',
        chest: 'Chest',
        chestBig: 'Big Chest',
        chestGot: '{n} Lv {a} → {b}',
        chestEvo: 'Evolved: {n}',
        chestCash: '{n} coins',
        level_n: 'Level {n}',
        string_n: 'Strings {n}',
       
       
       
        tierFirst: 'Clear stage {s} on all three streets first, up to level {n}',
        stringFirst: 'Clear level 15 first',
        stringNext: 'Clear {m} with {n} strings first',
        levelText: '{t}. Beast health ×{h}, coins ×{c}',
       
        nightsLeft: 'Opens in {n} nights',
        nextNight: 'Opens after the next night',
        needLevels: 'Clear level {n} to open',
        tonight: 'Tonight brings',
        tomorrow: 'After the next night',
        room: 'Practice Hall',
        tab_drill: 'Practice',
        tab_stars: 'Weapon Stars',
        tab_pets: 'Beasts',
        tab_forms: 'Skills',
        drillLead: 'One step at a time, and every step shows',
        stepN: 'Step {n}',
       
       
        buy: 'Learn {n}',
        buyStar: 'Add a star {n}',
        buyPet: 'Raise {n}',
        bringPet: 'Bring along',
       
        petRest: 'Let it rest at home',
        petLv: 'Level {n}',
        petChest: '{n}: a chest!',
        petRise: 'Risen from the fire',
        petUlt: 'Ult',
        petDmg: 'Damage {n}',
       
        allDone: 'All learned',
        backCoins: 'Talents are now Practice. The {n} coins you had spent are back in your purse',
        star1: 'Wider reach',
        star3: 'Evolves at level 4',
        star5: 'A glowing look',
       
        book_how_pet: 'Clear level {n}',
        by_pet: 'Beast',
        o_level: 'Level {n}',
        o_tier: 'Strings {n}',
       
        g_night: '{t}: nights to go, {n}',
        g_level: 'Clear level {n}',
        g_drill: 'Practice: {n}',
        g_star: '{n} to {s} stars',
        g_pet: '{n} to level {s}',
        chestsN: 'Chests opened',
        evoN: 'Weapons evolved',
        pieces: '{n}',
        boxes: '{n}',
        w_chest: 'CHEST',
        b_pets: 'Beasts',
        startCard: 'A card to start with',
       
      }
    }
  };

  const lang = () => (PN.lang === 'en' ? 'en' : 'zh');
  const fill = (s, p) => s.replace(/\{(\w+)\}/g, (all, k) => (p && p[k] !== undefined ? p[k] : all));
  /* A line of the pages, by its key in `ui` */
  W.zh.links = {}; W.en.links = {};
  W.zh.ui.linkKills = '聯動多收 {n} 隻'; W.en.ui.linkKills = 'Extra link kills: {n}';
  PN.linkText = id => W[lang()].links[id] ? '<small class="link-text">'+W[lang()].links[id].text+'</small>' : '';
  Object.assign(W.zh.links, {
  "fire": {
    "name": "重燃",
    "text": "加分關聯動：碰到餘燼，整圈再燒 3 秒"
  },
  "charm": {
    "name": "定身",
    "text": "加分關聯動：圈內的獸被貼中會定住"
  },
  "cracker": {
    "name": "悶炮",
    "text": "加分關聯動：圈裡的鞭炮等引爆時一起炸"
  },
  "spear": {
    "name": "掃進來",
    "text": "加分關聯動：在圈邊橫掃，把外面的獸掃進圈裡"
  }
});
  Object.assign(W.en.links, {
  "fire": {
    "name": "Rekindle",
    "text": "Bonus link: touch the embers and the ring burns 3 seconds more"
  },
  "charm": {
    "name": "Hold Still",
    "text": "Bonus link: talismans freeze beasts inside the ring"
  },
  "cracker": {
    "name": "Slow Fuse",
    "text": "Bonus link: bangers in the ring wait and blow up with it"
  },
  "spear": {
    "name": "Sweep In",
    "text": "Bonus link: sweep by the ring to throw beasts into it"
  }
});
  Object.assign(W.zh.links, {
  "coin": {
    "name": "壓歲",
    "text": "加分關聯動：引爆時，圈內的銅錢往外打"
  },
  "sword": {
    "name": "引線",
    "text": "加分關聯動：揮劍可點亮第二盞燈"
  },
  "lantern": {
    "name": "吃火",
    "text": "加分關聯動：圈內的燈引爆後變大變亮"
  },
  "dragon": {
    "name": "帶火",
    "text": "加分關聯動：餘燼期間，神龍沿路留火"
  },
  "fan": {
    "name": "送客",
    "text": "加分關聯動：把圈外的獸吹進圈裡"
  },
  "bee": {
    "name": "三面開花",
    "text": "加分關聯動：引爆時三盞燈各射 4 發"
  }
});
  Object.assign(W.en.links, {
  "coin": {
    "name": "Payback",
    "text": "Bonus link: coins inside fly out when the ring blows"
  },
  "sword": {
    "name": "Far Light",
    "text": "Bonus link: a slash can light the second lamp"
  },
  "lantern": {
    "name": "Full Flame",
    "text": "Bonus link: lanterns in the ring grow after the blast"
  },
  "dragon": {
    "name": "Fire Run",
    "text": "Bonus link: during embers the dragon leaves fire behind"
  },
  "fan": {
    "name": "This Way In",
    "text": "Bonus link: gusts blow beasts into the ring"
  },
  "bee": {
    "name": "Three Hives",
    "text": "Bonus link: each lamp fires 4 rockets at the blast"
  }
});
  W.zh.luck = {
  "fire": [
    "熟練",
    "威力 +20%。燈陣裡重燃從 3 秒變 5 秒"
  ],
  "charm": [
    "熟練",
    "威力 +20%。燈陣裡定身時間 1.5 倍，精英最多多受 30%"
  ],
  "cracker": [
    "熟練",
    "威力 +20%。燈陣裡最多存 12 串"
  ],
  "coin": [
    "熟練",
    "威力 +20%。燈陣裡最多 18 枚，每枚再彈一次"
  ],
  "sword": [
    "熟練",
    "威力 +20%。燈陣裡劍氣沿燈繩來回各一趟"
  ],
  "lantern": [
    "熟練",
    "威力 +20%。燈陣裡吸飽火的燈彼此連線"
  ],
  "dragon": [
    "熟練",
    "威力 +20%。燈陣裡火帶多留 1 秒，也變寬"
  ],
  "fan": [
    "熟練",
    "威力 +20%。燈陣裡吹進圈的距離 1.5 倍，精英多受 45%"
  ],
  "spear": [
    "熟練",
    "威力 +20%。燈陣邊外 75 內的獸都會被掃進去"
  ],
  "bee": [
    "熟練",
    "威力 +20%。燈陣裡每盞燈 6 支"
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
    "漩渦或盤龍柱放在拉緊的圈裡，冷卻少 5 秒"
  ],
  "joy": [
    "雙喜臨門",
    "每圈成兩次，2 秒後再送一組燈"
  ],
  "stop": [
    "一鑼定街",
    "一圈圈住 12 隻以上，小獸和精英全部停 1 秒"
  ],
  "pair": [
    "成雙成對",
    "第一件法寶每第三次出招，馬上再出一次。仙女棒改成多一朵火靈"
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
  ],
  "swift": ["手腳俐落","所有法寶和放炮快 8%"],
  "broad": ["大開大合","所有法寶範圍 +10%"],
  "feast": ["滿堂紅","手上每件法寶都升 1 級"],
  "table": ["五福臨門","每帶一件法寶，所有傷害 +5%"]
};
  W.en.luck = {
  "fire": [
    "Well Practised",
    "+20% damage. In a ring: burn for 5 seconds"
  ],
  "charm": [
    "Well Practised",
    "+20% damage. In a ring: hold 50% longer, up to 30% bonus"
  ],
  "cracker": [
    "Well Practised",
    "+20% damage. In a ring: store 12 strings"
  ],
  "coin": [
    "Well Practised",
    "+20% damage. In a ring: 18 coins, one more bounce"
  ],
  "sword": [
    "Well Practised",
    "+20% damage. In a ring: sweep both ways"
  ],
  "lantern": [
    "Well Practised",
    "+20% damage. In a ring: connect charged lamps"
  ],
  "dragon": [
    "Well Practised",
    "+20% damage. In a ring: wider trails last 3 seconds"
  ],
  "fan": [
    "Well Practised",
    "+20% damage. In a ring: push 50% farther, +45% vs elites"
  ],
  "spear": [
    "Well Practised",
    "+20% damage. In a ring: sweeps in beasts within 75"
  ],
  "bee": [
    "Well Practised",
    "+20% damage. In a ring: 6 rockets per lamp"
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
    "Whirl or Dragon Pillar inside a tight ring cools down 5 seconds sooner"
  ],
  "joy": [
    "Double Joy",
    "Every second ring brings another set of lamps after 2 seconds"
  ],
  "stop": [
    "Stop the Street",
    "Catch 12 in one ring and the street freezes for 1 second"
  ],
  "pair": [
    "Two by Two",
    "Every third attack of your first weapon repeats at once. Sparkler gains a fire spirit"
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
  ],
  "swift": ["Nimble","Every weapon and the Cannon 8% faster"],
  "broad": ["Wide Swing","Every weapon reaches 10% further"],
  "feast": ["Full House","Every weapon you hold gains a level"],
  "table": ["Five Blessings","+5% damage for every weapon you hold"]
};
  W.zh.helperSays={bee:'每發打中再散出兩顆小星'};
  W.en.helperSays={bee:'Every hit throws two more small stars'};
  /* On cards: what a number is. And on the pause page: where her full health comes from */
  W.zh.gains={dmg:'傷害',n:'數量',size:'範圍',turn:'轉一圈秒數',every:'間隔秒數',fuse:'引爆秒數',stay:'停留秒數',pierce:'穿過',hops:'彈跳',arc:'角度',sweep:'橫掃範圍',bag:'每袋銅錢',speed:'速度',reach:'範圍',life:'生命上限',rest:'間隔',crit:'暴擊率',taken:'受到傷害',magnet:'吸取範圍',more:'每輪多',mend:'機率'};
  W.en.gains={dmg:'Damage',n:'Count',size:'Range',turn:'Seconds a turn',every:'Seconds between',fuse:'Fuse seconds',stay:'Seconds it stays',pierce:'Pierces',hops:'Bounces',arc:'Degrees',sweep:'Sweep radius',bag:'Coins a bag',speed:'Speed',reach:'Range',life:'Max health',rest:'Wait',crit:'Critical',taken:'Damage taken',magnet:'Pickup range',more:'More a round',mend:'Chance'};
  W.zh.health={base:'起始',drill:'練功',mask:'面具',fate:'每日籤',boon:'祈福',peach:'長壽桃',carp:'燈陣獎勵'};
  W.en.health={base:'base',drill:'practice',mask:'mask',fate:'daily stick',boon:'blessing',peach:'peach',carp:'ring bonus'};
  W.zh.helperNames={bee:'滿天星'};
  W.en.helperNames={bee:'Sky of Stars'};
  W.zh.scenes = {
    door: { name: '開門大吉', text: '廟前空地，走過去就能打破年貨甕，裡面有東西' },
    opera: { name: '戲台鑼鼓', text: '站上鑼墊敲一下，周圍的年獸全部定住' },
    snow: { name: '梅林落雪', text: '結冰的地面你滑得快，年獸走得慢' },
    riddle: { name: '燈謎迷宮', text: '燈牆擋路，站上炮架就會往最擠的地方連發九炮' },
    blaze: { name: '火燒年關', text: '地上冒紅圈就是要噴火，引年獸過去燒' },
    open: { name: '夜市開張', text: '攤車之間兩條長巷，路邊的包裹都能打破' },
    rain: { name: '雨夜小吃街', text: '閃電會打在水窪上，水窪裡的年獸也走不快' },
    fair: { name: '套圈圈遊戲場', text: '踩拉炮機就連發九炮，氣球也能戳破' },
    dark: { name: '停電夜', text: '站到發電機旁點亮它，小心花車從中間大路衝過來' },
    feast: { name: '辦桌流水席', text: '敲開席鑼定住年獸，蒸籠冒氣的圓圈會噴熱氣' },
    bridge: { name: '水燈小橋', text: '三座橋連著兩岸，橋上最容易被夾住' },
    quay: { name: '漁港碼頭', text: '大浪會捲上岸邊，把年獸沖走' },
    reeds: { name: '蘆葦沙洲', text: '陣風會吹著大家走，蘆葦叢裡的年獸走不快' },
    ferry: { name: '霧中渡口', text: '霧很濃，點亮火盆照路，靠近的年獸會被燒' },
    altar: { name: '龍舟祭壇', text: '守住中間的祭壇，龍舟會沿河衝過橋上的一切' }
  };
  W.en.scenes = {
    door: { name: 'Open Gates', text: 'An open yard. Walk into the jars to break them, there is something in each' },
    opera: { name: 'Opera Stage', text: 'Stand on the gong mat and every beast around you freezes' },
    snow: { name: 'Snow on Plum Trees', text: 'You slide faster on ice, the beasts walk slower' },
    riddle: { name: 'Riddle Maze', text: 'Lantern walls block the way. Stand on a rack to fire nine shells where they crowd' },
    blaze: { name: 'New Year Blaze', text: 'A red circle means fire is coming. Lead the beasts into it' },
    open: { name: 'Market Opens', text: 'Two long lanes between the stalls. Every parcel can be broken' },
    rain: { name: 'Rainy Food Street', text: 'Lightning strikes the puddles, and beasts in them are slow' },
    fair: { name: 'Ring Toss Fair', text: 'Step on a party popper for nine shells. Balloons pop too' },
    dark: { name: 'Blackout', text: 'Stand by a generator to light it. Watch for the float on the main road' },
    feast: { name: 'Street Banquet', text: 'Hit the dinner gong to freeze them. Steam bursts out of the marked circles' },
    bridge: { name: 'Lantern Bridges', text: 'Three bridges join the banks. They can trap you there' },
    quay: { name: 'Fishing Quay', text: 'Great waves roll over the quay and wash the beasts away' },
    reeds: { name: 'Reed Sandbar', text: 'Gusts push everyone along, and beasts are slow in the reeds' },
    ferry: { name: 'Foggy Ferry', text: 'Light the braziers to see. Beasts that come near them burn' },
    altar: { name: 'Dragon Boat Altar', text: 'Hold the altar. Dragon boats race down the canals over anything on the bridges' }
  };
  Object.assign(W.zh.ui, { levelPick: '換關卡', levelSheet: '選關卡', fateChip: '今日籤', otherLevel: '選別關', onward: '下一關：{n}', by_place: '場景機關', level_s: '第 {n} 關 {s}', gale: '起風了，順著風走', rumble_float: '花車要來了，離開大路', rumble_dragonboat: '龍舟要來了，離開橋面', rumble_wave: '大浪要來了，離開岸邊', killedByPlace: '被場景機關打到' });
  Object.assign(W.en.ui, { levelPick: 'Change', levelSheet: 'Pick a level', fateChip: 'Luck', otherLevel: 'Levels', onward: 'Next: {n}', by_place: 'The place itself', level_s: 'Level {n} {s}', gale: 'A gust! Move with it', rumble_float: 'A float is coming. Leave the main road', rumble_dragonboat: 'A dragon boat is coming. Leave the bridge', rumble_wave: 'A great wave is coming. Leave the edge', killedByPlace: 'Caught by the place itself' });
  W.zh.toys=["打開看看", "踩下去，或引獸來踩", "站著吃點東西，別站太久", "敲一下，全街停兩秒"]; W.zh.ui.by_toy='鞭炮串';
  W.en.toys=["Open it and see", "Step on it, or let the beasts do it", "Stand here to heal. Not for long", "Hit it and the street stops for 2 seconds"]; W.en.ui.by_toy='Firecracker String';
  W.zh.names.jump="撲跳獸"; W.zh.book.jump={"say": "看到紅圈就走開，牠跳完要喘一下", "how": "在第 2 級以上的街道遇見牠"};
  W.zh.names.blow="鼓氣獸"; W.zh.book.blow={"say": "嘴巴鼓滿就要衝了，往旁邊走一步就好", "how": "在第 2 級以上的街道遇見牠"};
  W.zh.names.clump="抱團獸"; W.zh.book.clump={"say": "打散會變兩隻，圈起來就只有一隻", "how": "在第 2 級以上的街道遇見牠"};
  W.en.names.jump="Pouncing Nian"; W.en.book.jump={"say": "Leave the red circle. It needs a rest after every jump", "how": "Meet it on a street of stage 2 or more"};
  W.en.names.blow="Puffing Nian"; W.en.book.blow={"say": "Full cheeks mean it is about to rush. One step aside will do", "how": "Meet it on a street of stage 2 or more"};
  W.en.names.clump="Huddling Nian"; W.en.book.clump={"say": "Break it and you get two. Ring it and you are done", "how": "Meet it on a street of stage 2 or more"};
  W.zh.ui.paste='貼上'; W.en.ui.paste='Paste';
  /* The spells, see spells.js: [name, what it does]. schools: of three spells each. grand: the ultimate of each, and how it grows. */
  W.zh.spells = { s_tree: ['火樹銀花', '三棵火樹在怪最多的地方噴發，燒一片'], s_meteor: ['流星雨', '九顆火流星砸向全街'], s_phoenix: ['鳳凰展翅', '鳳凰從你身後飛出，一路燒過去'], s_five: ['五雷符', '五道天雷劈向怪群，劈中的會僵住'], s_bagua: ['八卦陣', '八卦在腳下轉四秒，踏進來的又慢又痛'], s_scroll: ['萬符齊飛', '二十四張符螺旋飛出，一路穿透'], s_spout: ['水龍捲', '兩道水龍捲追著怪跑，捲進去並蓋上龍印'], s_frost: ['鎮海冰封', '冰晶從腳下炸開，凍住一圈並蓋上龍印'], s_tail: ['神龍擺尾', '青龍從你身後衝過去，掃過的全蓋上龍印'] };
  W.en.spells = { s_tree: ['Trees of Fire', 'Three trees of sparks burst where it is most crowded'], s_meteor: ['Meteor Rain', 'Nine burning stars come down all over the street'], s_phoenix: ['Phoenix Wings', 'A phoenix flies out from behind you and burns its way through'], s_five: ['Five Thunders', 'Five bolts strike the crowd and stun what they hit'], s_bagua: ['Eight Trigrams', 'A circle turns under you for 4 seconds. It slows and hurts'], s_scroll: ['Storm of Talismans', '24 talismans spiral out and pierce everything'], s_spout: ['Waterspouts', 'Two waterspouts chase the beasts, pull them in and seal them'], s_frost: ['Frozen Sea', 'Ice bursts from under you, freezes a circle and seals it'], s_tail: ['Dragon Sweep', 'A jade dragon charges past you and seals all it crosses'] };
  W.zh.schools = { fire: '鳳火法術', thunder: '雷符法術', loong: '喚龍法術' }; W.en.schools = { fire: 'Phoenix Fire', thunder: 'Thunder Charms', loong: 'Dragon Call' };
  W.zh.grand = { fire: ['鳳舞九天', '煙火一圈圈炸開，鳳凰繞著燒。Lv 6 和 Lv 14 各變大一次'], thunder: ['天雷敕令', '天雷追著怪劈，最後蓋下大敕令。Lv 6 和 Lv 14 各變大一次'], loong: ['龍騰四海', '神龍往四面八方衝，最後九龍歸位。Lv 6 和 Lv 14 各變大一次'] };
  W.en.grand = { fire: ['Dance of the Phoenix', 'Ring after ring of fireworks, and a phoenix round them. Grows at Lv 6 and Lv 14'], thunder: ['Edict of Thunder', 'Bolts hunt the crowd, then the great edict falls. Grows at Lv 6 and Lv 14'], loong: ['Four Seas', 'Dragons charge every way, nine more come down at last. Grows at Lv 6 and Lv 14'] };
  Object.assign(W.zh.ui, { w_fire: '鳳舞九天', w_thunder: '天雷敕令', learned: '學會{n}', spellAt: 'Lv {n}', spellUlt: '大招', spellsNow: '法術', grown: '大招變強了' }); Object.assign(W.en.ui, { w_fire: 'PHOENIX', w_thunder: 'THUNDER', learned: 'New spell: {n}', spellAt: 'Lv {n}', spellUlt: 'Ult', spellsNow: 'Spells', grown: 'Your ultimate grew' });
  PN.t3 = (k, p) => { const s = W[lang()].ui[k]; return s === undefined ? k : fill(s, p); };
  PN.fill3 = fill;   // for a sentence that is not one of the page's
  /* A whole section, in the language that is on */
  PN.w3 = (part) => W[lang()][part];
  /* Hangs the words of one section on the data they belong to, as things to be read and never written */
  const hang = (to, path, from) => {
    for (const k in from) {
      const at = path.concat(k), v = from[k]; if (v && typeof v === 'object' && !Array.isArray(v)) { hang(to[k] || (to[k] = {}), at, v); continue; }
      Object.defineProperty(to, k, { configurable: true, enumerable: true, get() { const s = at.reduce((o, q) => o[q], W[lang()]); return typeof s === 'string' ? fill(s) : s; } });
    }
  };
  D.NAMES = {}; const HOME = { weapons: D.WEAPONS, passives: D.PASSIVES, active: D.ACTIVE, fill: D.FILL, maps: D.MAPS, masks: D.MASKS, names: D.NAMES, pets: D.PETS, limbs: D.LIMBS, talents: D.TALENTS, heroes: D.HEROES };
  for (const k in HOME) hang(HOME[k], [k], W.zh[k]);
  for (const d of D.DRILL) for (const k of ['name', 'text']) Object.defineProperty(d, k, { configurable: true, enumerable: true, get: () => W[lang()].drill[d.id][k] });
  D.WAVES.forEach((w, i) => Object.defineProperty(w, 'name', { configurable: true, enumerable: true, get: () => W[lang()].waves[i] }));
})();
