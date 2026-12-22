/* V2.1 text. Same table as strings.js; every key starts with s_. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  Object.assign(AB.STR.zh, {
    s_name: '光子狂潮', s_play: '光子狂潮', s_cont: '光子狂潮　接續 {id}', s_menu: '練習與紀錄', s_old: '原版 12 關', s_oldGo: '原版　{id}', s_sub: '一筆掃過敵群，收回爆出的光，朝最危險的方向放手。',
    's_l1-1': '第一筆', 's_l1-2': '兩面夾擊', 's_l1-3': '飛蛾',
    's_b1-1': '十二片玻璃已經亮著，把剩下的補完。', 's_b1-2': '整扇全暗。敵人分兩路進場，甲殼登場。', 's_b1-3': '完整敵潮，90 秒一輪。',
    s_left: '未亮', s_energy: '光子', s_ready: '放手可射　{n}', s_full: '滿能　{n}', s_more: '再 {n} 可射',
    s_t0: '<b>按住滑過敵群</b>，手指不用抬起來', s_t1: '敵人爆開會掉光。<b>折返收光</b>', s_t2: '朝敵人多的方向滑，然後<b>放手穿透</b>', s_t3: '敵人倒在哪一片，哪一片就亮。<b>讓牠們走到暗板再掃</b>',
    's_h1-2': '亮板會把光<b>接力</b>到隔壁環，掃亮板上的敵人試試', 's_h1-3': '迅影閃紅時掃牠一下，就能<b>打斷突進</b>',
    s_multi: '一掃 {n} 亮', s_ring: '整環放電',
    s_run: '本局', s_newRun: '開始新的一局', s_contRun: '接續第 {n} 關', s_best: '最高 {n}', s_none: '尚無紀錄', s_practice: '練習', s_practiceBest: '練習最高 {n}', s_rule: '規則 {v}',
    s_test: '測試設定', s_disc: '盤面大小', s_disc_fit: '可用寬 90%', s_disc_original: '原尺寸', s_open: '開場光子', s_oneHit: '撞一次就敗', s_loop: '封閉圈手勢', s_lowFx: '低畫質', s_vibe: '手機震動', s_mute: '靜音',
    s_won: '全亮', s_lost: '爐心熄滅', s_wonAll: '三扇窗都亮了', s_lostSub: '還有 {n} 片未亮', s_total: '本局總分', s_combo: '最高連擊', s_sweep: '單次掃擊新亮板', s_ringT: '最快閉環', s_sec: '{n} <small>秒</small>', s_time: '用時', s_seed: '種子 {n}',
    s_pick: '選模組，前往 {id}', s_again: '整局重試', s_practiceThis: '練習這一關', s_retryPractice: '再練一次', s_back: '回到選單', s_restartLevel: '重練這一關',
    s_draft: '選一個模組', s_draftSub: '保留到這一局結束',
    m_longwave: '長波導體', n_longwave: '接力最多 6 板，每束傷害降到 45', m_hammer: '重錘', n_hammer: '接力只有 2 板，每束傷害升到 100', m_magnet: '磁吸', n_magnet: '拾取範圍加大 40%，場上光子只留 6 秒', m_focus: '聚光', n_focus: '放手傷害加 60，只穿透 1 個敵人', m_reflux: '回流', n_reflux: '發射後留下 25% 能量，傷害變 0.8 倍', m_rescue: '救援環', n_rescue: '閉環擊退加倍，傷害降到 50',
    s_log: '本場紀錄', s_logRow: '掃擊 {a}　拾取每分 {b}　滿能 {c}%　漏防 {d}　越界 {e}　空點 {f}'
  });
  Object.assign(AB.STR.en, {
    s_name: 'Photon Surge', s_play: 'Photon Surge', s_cont: 'Photon Surge: resume {id}', s_menu: 'Practice', s_old: 'Original 12 levels', s_oldGo: 'Original {id}', s_sub: 'Sweep through the swarm, gather the light, let go at the worst of it.',
    's_l1-1': 'First stroke', 's_l1-2': 'Two fronts', 's_l1-3': 'Moths',
    's_b1-1': 'Twelve panes are already lit. Finish the rest.', 's_b1-2': 'All dark. Foes come from two sides, and shells arrive.', 's_b1-3': 'The full tide, in 90-second waves.',
    s_left: 'dark', s_energy: 'Light', s_ready: 'Let go to fire: {n}', s_full: 'Full: {n}', s_more: '{n} more to fire',
    s_t0: '<b>Hold and slide through them.</b> No need to lift', s_t1: 'They burst into light. <b>Turn back and gather it</b>', s_t2: 'Slide at the crowd, then <b>let go to pierce</b>', s_t3: 'A pane lights where a foe falls. <b>Let them walk onto dark panes first</b>',
    's_h1-2': 'Lit panes <b>relay</b> light to the next ring. Sweep a foe on a lit pane', 's_h1-3': 'Sweep a swift while it flashes red to <b>stop its dash</b>',
    s_multi: '{n} panes in one sweep', s_ring: 'Ring discharge',
    s_run: 'Run', s_newRun: 'Start a new run', s_contRun: 'Resume at level {n}', s_best: 'Best {n}', s_none: 'No record yet', s_practice: 'Practise', s_practiceBest: 'Practice best {n}', s_rule: 'Rules {v}',
    s_test: 'Test options', s_disc: 'Disc size', s_disc_fit: '90% of width', s_disc_original: 'Original', s_open: 'Opening light', s_oneHit: 'One hit ends it', s_loop: 'Closed-loop gesture', s_lowFx: 'Low graphics', s_vibe: 'Vibration', s_mute: 'Mute',
    s_won: 'All lit', s_lost: 'The reactor went dark', s_wonAll: 'All three windows are lit', s_lostSub: '{n} panes were still dark', s_total: 'Run total', s_combo: 'Best combo', s_sweep: 'Most panes in one sweep', s_ringT: 'Fastest ring', s_sec: '{n} <small>s</small>', s_time: 'Time', s_seed: 'Seed {n}',
    s_pick: 'Pick a module, then {id}', s_again: 'Restart the run', s_practiceThis: 'Practise this level', s_retryPractice: 'Practise again', s_back: 'Back to menu', s_restartLevel: 'Restart this level',
    s_draft: 'Choose a module', s_draftSub: 'Kept until this run ends',
    m_longwave: 'Longwave', n_longwave: 'Relay through up to 6 panes, 45 damage each', m_hammer: 'Hammer', n_hammer: 'Relay through only 2 panes, 100 damage each', m_magnet: 'Magnet', n_magnet: '40% wider pickup, but field light lasts 6 s', m_focus: 'Focus', n_focus: 'Release hits for 60 more, on one foe only', m_reflux: 'Reflux', n_reflux: 'Keep 25% energy after firing, at 0.8x damage', m_rescue: 'Rescue ring', n_rescue: 'Rings knock back twice as far, for 50 damage',
    s_log: 'This attempt', s_logRow: 'Sweeps {a}, pickups/min {b}, full {c}%, leaks {d}, off-disc {e}, empty taps {f}'
  });
})();
