/* 劈哩啪年 V3: fifteen places for fifteen levels, five on each street. Each has its own walls and ways, something in it that answers when
   she steps there (see places.js), its own order of giants and its own way for the crowd to come in. What they look like is in sceneart.js.
   solids: boxes nobody walks through, `look`: what stands on them. things: what she can use, by stepping on it or breaking it.
   zones: patches of ground that change how one walks. beats: what the place does by itself. safe: lamp triangles worked out beforehand
   by tests/scenes.make.js, which prints them again when a layout changes. All numbers are in the rules' own units. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, M = D.MAPS;
  const box = (x, y, w, h, look) => ({ kind: look === 'water' ? 'water' : 'block', look, x, y, w, h }), each = (list, f) => list.map(([x, y, ...o]) => f(x, y, ...o)), mirror = (list) => list.flatMap(([x, y, ...o]) => (x ? [[x, y, ...o], [-x, y, ...o]] : [[x, y, ...o]])), put = (kind, list, o) => mirror(list).map(([x, y]) => Object.assign({ kind, x, y }, o));
  const zone = (kind, x, y, rx, ry) => ({ kind, x, y, rx, ry });

  /* What the place does. Times in seconds. foe: in lives of a small beast at this wave. dmg: to her. */
  D.PLACE = {
    jar: { r: 22, xp: 5, coins: 2, heal: 3, chance: 0.22, back: 0.5 },                                                   // touched: breaks, and something is in it
    gong: { r: 34, hold: 0.45, every: 16, reach: 300, foe: 0.8, stun: 1.8 },                                              // stood on: everything around stands still
    rack: { r: 34, hold: 0.4, every: 15, n: 9, gap: 0.09, blast: 54, foe: 1.5, range: 430 },                              // stood on: nine shells into the fullest places
    fire: { r: 34, hold: 0.4, every: 18, life: 11, reach: 130, foe: 0.16, tick: 0.4 },                                    // stood on: burns what comes near, and lights the dark
    flare: { first: 9, every: 6, n: 3, r: 58, wait: 1.3, dmg: 10, foe: 1.6, near: 420 },                                  // fire, steam or lightning at marked places
    cart: { first: 14, every: 15, w: 96, wait: 1.7, dmg: 14, foe: 3, run: 1.1, push: 46 },                                // something large comes down a lane
    wave: { first: 12, every: 17, wait: 1.8, dmg: 7, foe: 0.7, run: 1.2, push: 60 },                                      // the sea comes over the quay
    wind: { first: 10, every: 14, life: 3.6, foes: 46, her: 26 },                                                         // everybody is pushed one way
    zone: { ice: { foe: 0.72, her: 1.14 }, puddle: { foe: 0.7, her: 1 }, reed: { foe: 0.62, her: 0.94 } }
  };

  const stalls = M.market.solids, river = M.river.solids;
  D.SCENES = {
    temple: [
      { id: 'door', solids: [], things: put('jar', [[300, -60], [300, 190], [560, 60], [170, -300], [470, -300], [170, 380], [470, 400]]) },
      { id: 'opera', start: [0, 190], giants: ['drum', 'lion', 'wind'], shapes: ['both', 'gate', 'turns', 'cross', 'arc', 'tide', 'both'],
        solids: [box(0, -430, 440, 130, 'stage'), ...each(mirror([[250, -215], [250, -85], [520, -215], [520, -85], [385, 330], [385, 450]]), (x, y) => box(x, y, 150, 26, 'bench'))], things: put('gong', [[690, 90], [0, 420]]) },
      { id: 'snow', start: [0, 60], giants: ['wind', 'lion', 'drum'], shapes: ['gate', 'turns', 'arc', 'both', 'tide', 'cross', 'both'],
        solids: [box(0, -300, 170, 90, 'pavilion'), ...each(mirror([[190, -140], [330, 80], [230, 300], [520, -60], [600, 250], [470, 430], [690, -260], [420, -380], [790, 60]]), (x, y) => box(x, y, 40, 30, 'snowplum'))], zones: [zone('ice', -430, 190, 150, 90), zone('ice', 430, 190, 150, 90), zone('ice', 0, 430, 190, 90), zone('ice', -560, -330, 140, 80), zone('ice', 560, -330, 140, 80)], things: put('jar', [[130, 180], [610, 90], [330, -250], [0, 300]], { look: 'snowman' }) },
      { id: 'riddle', start: [0, 60], giants: ['lion', 'wind', 'drum'], shapes: ['both', 'cross', 'turns', 'gate', 'arc', 'tide', 'both'],
        solids: [...each(mirror([[350, -170], [350, 190], [0, -330], [0, 340], [600, -360], [600, 390]]), (x, y) => box(x, y, 210, 26, 'screen')), ...each(mirror([[620, 10], [250, -450], [250, 470]]), (x, y) => box(x, y, 28, 170, 'screenv'))], things: put('rack', [[350, 10], [0, -190]], { look: 'rockets' }) },
      { id: 'blaze', start: [0, 60], giants: ['drum', 'wind', 'lion'], shapes: ['tide', 'both', 'turns', 'arc', 'cross', 'tide', 'both'], own: 'market',
        solids: each(mirror([[260, -310, 150, 54], [600, -200, 54, 150], [430, 250, 160, 54], [760, 130, 110, 54], [0, 410, 190, 54], [650, 430, 54, 110]]), (x, y, w, h) => box(x, y, w, h, w > h ? 'ruin' : 'ruinv')), beats: [{ kind: 'flare', look: 'blaze', at: mirror([[0, -150], [210, 60], [430, -60], [210, 280], [400, -380], [620, 20], [0, 250], [620, 300]]) }] }
    ],
    market: [
      { id: 'open', solids: stalls, things: put('jar', [[160, -110], [480, -110], [160, 110], [480, 110], [320, -330], [320, 330], [0, -440]], { look: 'parcel' }) },
      { id: 'rain', start: [0, 120], giants: ['lion', 'wind', 'drum'], shapes: ['turns', 'both', 'gate', 'cross', 'arc', 'tide', 'both'], own: 'river',
        solids: [...each(mirror([[0, -260], [310, -260], [620, -260], [160, 290], [470, 290], [770, 290]]), (x, y) => box(x, y, 124, 62, 'parasol')), ...each(mirror([[400, 10]]), (x, y) => box(x, y, 190, 70, 'noodle'))], zones: each(mirror([[170, -90], [620, 130], [310, 430], [470, -420], [0, 440]]), (x, y) => zone('puddle', x, y, 84, 50)), beats: [{ kind: 'flare', look: 'bolt', every: 7, n: 2, at: mirror([[170, -90], [620, 130], [310, 430], [470, -420], [0, 440]]) }] },
      { id: 'fair', start: [0, 110], giants: ['wind', 'drum', 'lion'], shapes: ['both', 'arc', 'gate', 'turns', 'cross', 'tide', 'both'],
        solids: [box(0, -130, 120, 80, 'doll'), ...each(mirror([[250, -400], [590, -330], [730, 40], [590, 370], [250, 430]]), (x, y) => box(x, y, 180, 66, 'toss'))], things: [...put('rack', [[340, 20], [0, -330]], { look: 'popper' }), ...put('jar', [[180, 250], [480, -180], [470, 210], [150, -260]], { look: 'balloon' })] },
      { id: 'dark', start: [0, 130], giants: ['lion', 'drum', 'wind'], shapes: ['gate', 'both', 'cross', 'turns', 'arc', 'tide', 'both'], dark: true,
        solids: each(mirror([[190, -250], [560, -250], [190, 330], [560, 330]]), (x, y) => box(x, y, 210, 92, 'shutter')), things: put('fire', [[375, -120], [375, 200], [0, -400], [0, 460]], { look: 'genset' }), beats: [{ kind: 'cart', look: 'float', lanes: [{ x: -960, y: 30, a: 0, len: 1920 }] }] },
      { id: 'feast', start: [0, 90], giants: ['drum', 'lion', 'wind'], shapes: ['turns', 'gate', 'both', 'arc', 'tide', 'cross', 'both'],
        solids: [...each(mirror([[190, -120], [490, -120], [340, -330], [0, -330], [680, -330], [190, 300], [490, 300], [760, 110]]), (x, y) => box(x, y, 104, 74, 'banquet')), ...each([[0, 460]], (x, y) => box(x, y, 220, 60, 'steamer'))], things: put('gong', [[340, 90]], { look: 'dinner' }), beats: [{ kind: 'flare', look: 'steam', every: 7, at: mirror([[0, 330], [340, -20], [340, 200], [620, -210], [170, -430], [620, 210]]) }] }
    ],
    river: [
      { id: 'bridge', solids: river, bridges: M.river.bridges, things: put('jar', [[150, 130], [420, 150], [150, -130], [420, -150], [650, 330], [300, 420], [300, -420]], { look: 'waterlamp' }) },
      { id: 'quay', start: [0, 160], giants: ['wind', 'lion', 'drum'], shapes: ['both', 'turns', 'gate', 'tide', 'cross', 'arc', 'both'], own: 'temple',
        solids: [...each(mirror([[240, -470], [700, -470]]), (x, y) => box(x, y, x === 700 || x === -700 ? 380 : 330, 250, 'water')), ...each(mirror([[300, 60], [620, 250]]), (x, y) => box(x, y, 130, 66, 'creel')), ...each([[0, 400]], (x, y) => box(x, y, 250, 74, 'boat'))], piers: [-455, 0, 455], things: put('jar', [[180, -90], [480, -90], [450, 180], [200, 330]], { look: 'barrelfish' }), beats: [{ kind: 'wave', x: -960, y: -345, len: 1920, w: 300 }] },
      { id: 'reeds', start: [0, 60], giants: ['lion', 'drum', 'wind'], shapes: ['tide', 'gate', 'turns', 'both', 'arc', 'cross', 'both'], own: 'river',
        solids: [box(0, -310, 90, 60, 'mill'), ...each(mirror([[420, -220]]), (x, y) => box(x, y, 300, 150, 'water')), ...each(mirror([[400, 290]]), (x, y) => box(x, y, 260, 130, 'water'))], zones: [zone('reed', -210, 110, 110, 70), zone('reed', 210, 110, 110, 70), zone('reed', -690, 60, 130, 90), zone('reed', 690, 60, 130, 90), zone('reed', 0, 420, 150, 70), zone('reed', -200, -420, 110, 60), zone('reed', 200, -420, 110, 60)], beats: [{ kind: 'wind' }] },
      { id: 'ferry', start: [0, 100], giants: ['drum', 'wind', 'lion'], shapes: ['arc', 'both', 'turns', 'gate', 'cross', 'tide', 'both'], own: 'temple', dark: 0.72, fog: true,
        solids: [...each(mirror([[330, -450], [330, 0], [330, 450]]), (x, y) => box(x, y, 150, y ? 300 : 300, 'water')), ...each(mirror([[620, -250], [640, 260]]), (x, y) => box(x, y, 44, 34, 'deadwood')), box(0, -350, 190, 70, 'hut')], things: put('fire', [[0, -150], [150, 330], [600, 20]], { look: 'brazier' }) },
      { id: 'altar', start: [0, 90], giants: ['wind', 'drum', 'lion'], shapes: ['turns', 'both', 'arc', 'gate', 'tide', 'cross', 'both'], own: 'river',
        solids: [...each(mirror([[275, -270], [275, 290]]), (x, y) => box(x, y, 410, 100, 'water')), ...each(mirror([[520, -140], [520, 160]]), (x, y) => box(x, y, 96, 160, 'water')), box(0, -90, 130, 70, 'altar')], things: [...put('gong', [[240, 10]], { look: 'wardrum' }), ...put('fire', [[720, 10], [0, 460]], { look: 'brazier' })], beats: [{ kind: 'cart', look: 'dragonboat', every: 13, w: 120, lanes: [{ x: -960, y: -270, a: 0, len: 1920 }, { x: 960, y: 290, a: Math.PI, len: 1920 }] }] }
    ]
  };
  for (const map in D.SCENES) D.SCENES[map].forEach((s, i) => { s.n = i; s.map = map; s.things = s.things || []; s.zones = s.zones || []; s.beats = s.beats || []; s.safe = i ? [] : M[map].safe; s.start = s.start || M[map].start; });
  /* SAFE: printed by tests/scenes.make.js */
  const SAFE = {
    opera: [[[-150, 190], [40, 100], [60, 370]], [[770, -560], [870, -370], [580, -410]], [[-720, -300], [-810, -530], [-590, -510]], [[-850, 520], [-800, 320], [-610, 380]], [[780, 200], [850, 470], [580, 410]], [[-310, -20], [-480, 140], [-600, -50]], [[110, -340], [30, -100], [-200, -280]], [[590, 120], [380, -130], [650, -110]]],
    snow: [[[100, -20], [130, 140], [-150, 80]], [[770, -560], [870, -370], [580, -410]], [[-720, -300], [-810, -530], [-590, -510]], [[-850, 520], [-800, 320], [-610, 380]], [[780, 200], [850, 470], [580, 410]], [[240, -550], [220, -310], [10, -530]], [[-360, -160], [-400, 110], [-580, -60]], [[590, 120], [380, -130], [650, -110]]],
    riddle: [[[20, -60], [70, 200], [-130, 60]], [[690, -440], [840, -510], [800, -230]], [[-850, -360], [-630, -320], [-750, -100]], [[650, 190], [810, 340], [580, 350]], [[-660, 100], [-620, 340], [-860, 240]], [[30, -510], [190, -530], [210, -300]], [[-420, -300], [-340, -490], [-210, -200]], [[570, -190], [550, 40], [350, -110]]],
    blaze: [[[100, -20], [130, 140], [-150, 80]], [[770, -560], [870, -370], [580, -410]], [[-720, -300], [-810, -530], [-590, -510]], [[560, 230], [780, 210], [760, 440]], [[-450, 300], [-360, 540], [-590, 510]], [[-120, -320], [-230, -550], [20, -500]], [[-360, -160], [-400, 110], [-580, -60]], [[380, -270], [510, -170], [290, -40]]],
    rain: [[[20, -30], [40, 230], [-180, 80]], [[770, -560], [870, -370], [580, -410]], [[-840, -500], [-600, -440], [-860, -270]], [[860, 370], [750, 550], [630, 370]], [[-840, 340], [-580, 330], [-670, 560]], [[240, -550], [220, -310], [10, -530]], [[-320, -560], [-170, -350], [-400, -360]], [[530, 80], [490, -150], [670, -50]]],
    fair: [[[100, -20], [130, 140], [-150, 80]], [[770, -560], [870, -370], [580, -410]], [[-810, -340], [-730, -550], [-520, -420]], [[-760, 360], [-750, 150], [-520, 180]], [[770, 90], [760, 270], [580, 190]], [[-10, -450], [180, -540], [110, -290]], [[-410, -270], [-230, -110], [-430, -30]], [[370, -300], [620, -200], [410, -40]]],
    dark: [[[110, 180], [-130, 200], [-70, 0]], [[770, -560], [870, -370], [580, -410]], [[-720, -300], [-810, -530], [-590, -510]], [[-760, 100], [-560, 170], [-730, 340]], [[720, 200], [450, 240], [540, 10]], [[-120, -320], [-230, -550], [20, -500]], [[-260, -180], [-470, 0], [-530, -190]], [[260, -530], [440, -510], [240, -330]]],
    feast: [[[100, -20], [130, 140], [-150, 80]], [[770, -560], [870, -370], [580, -410]], [[-850, 520], [-800, 320], [-610, 380]], [[-770, -540], [-530, -570], [-510, -360]], [[610, 420], [730, 260], [870, 460]], [[240, -550], [220, -310], [10, -530]], [[-310, -20], [-480, 140], [-600, -50]], [[-250, 570], [-400, 420], [-160, 380]]],
    quay: [[[110, 180], [-130, 200], [-70, 0]], [[840, -280], [810, -80], [640, -240]], [[-620, -220], [-830, 0], [-830, -300]], [[580, 310], [710, 540], [490, 520]], [[-850, 520], [-800, 320], [-610, 380]], [[0, -190], [-40, -430], [150, -270]], [[-370, -30], [-380, -300], [-190, -140]], [[490, -210], [460, 20], [240, -50]]],
    reeds: [[[100, -20], [130, 140], [-150, 80]], [[770, -560], [870, -370], [580, -410]], [[-720, -300], [-810, -530], [-590, -510]], [[-850, 520], [-800, 320], [-610, 380]], [[780, 200], [850, 470], [580, 410]], [[240, -550], [220, -310], [10, -530]], [[-310, -20], [-480, 140], [-600, -50]], [[590, 120], [380, -130], [650, -110]]],
    ferry: [[[20, -30], [40, 230], [-180, 80]], [[770, -560], [870, -370], [580, -410]], [[-840, -500], [-600, -440], [-860, -270]], [[860, 370], [750, 550], [630, 370]], [[-850, 520], [-800, 320], [-610, 380]], [[240, -550], [220, -310], [10, -530]], [[680, 50], [450, 110], [460, -140]], [[-680, -10], [-440, -50], [-510, 170]]],
    altar: [[[100, -20], [130, 140], [-150, 80]], [[640, -450], [850, -550], [790, -260]], [[-840, -500], [-600, -440], [-860, -270]], [[-850, 520], [-800, 320], [-610, 380]], [[860, 370], [750, 550], [630, 370]], [[-300, -490], [-20, -490], [-240, -340]], [[420, -350], [220, -350], [230, -510]], [[-250, 570], [-400, 420], [-160, 380]]]
  };
  for (const map in D.SCENES) for (const s of D.SCENES[map]) if (SAFE[s.id]) s.safe = SAFE[s.id];
  /* Which of the five a night is played in: the level's own; the strings of firecrackers and the endless run go round all five */
  PN.scene3 = (map, tier, mode, seed) => { const L = D.SCENES[D.SCENES[map] ? map : 'temple']; return L[(mode === 'endless' ? seed || 0 : tier || 0) % L.length]; };
  /* The place as the walking rules want it: the street's own record with this level's walls in it */
  PN.place3 = (map, scene) => Object.assign({}, M[map], { solids: scene.solids, safe: scene.safe, start: scene.start, bridges: scene.bridges || [], scene });
})();
