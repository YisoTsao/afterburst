/* 劈哩啪年 V3: the rules. No page, picture or sound in here, and one seeded source of chance, so the same
   seed and the same input always give the same night. Effects only read `events` and the public lists. */
(function () {
  'use strict';
  const PN = globalThis.PN, D = PN.D3, { clamp, TAU } = PN;
  const CELL = 64, COLS = 48, ORG = -CELL * COLS / 2, DT = PN.STEP3 = 1 / 60;
  const cell = (v) => { v = ((v - ORG) / CELL) | 0; return v < 0 ? 0 : v >= COLS ? COLS - 1 : v; };
  /* Where the camera's middle is when she stands at (x, y). V: half of what it shows. */
  PN.camera3 = (x, y, V) => { const X = Math.max(0, D.YARD.w + 110 - V.w), Y = Math.max(0, D.YARD.h + 110 - V.h); return [clamp(x, -X, X), clamp(y, -Y, Y)]; };
  /* Later files add to the rules through here, and may never replace what is already there */
  PN.mix3 = (more, file) => { for (const k in Object.getOwnPropertyDescriptors(more)) if (k in PN.Sim3.prototype) throw new Error(file + ' would replace ' + k); Object.defineProperties(PN.Sim3.prototype, Object.getOwnPropertyDescriptors(more)); };

  PN.Sim3 = class {
    /* opt: seed, main (weapon id), owned: the weapons that may turn up, room: how many she may hold, stars: { weapon: 0 to 5 },
       drill: how many of the twelve steps of practice, talents: the smith's own, who: the character, pet: { id, lv }, map, mask,
       mode: 'std' or 'endless', view: half of what the screen shows, tutor: the first lamps of all stand twice as long, ease: a gentler night after two lost ones */
    constructor(opt) {
      opt = opt || {}; this.who = D.HEROES[opt.who] ? opt.who : (D.WEAPONS[opt.main] || {}).hero || 'girl'; this.kin = D.HEROES[this.who]; this.gifts = PN.tree3.carried(opt.talents, this.who); this.owned = opt.owned || null; this.seed = opt.seed || 1; this.rng = PN.makeRng(this.seed); this.rngDraw = PN.makeRng(this.seed * 31 + 7); this.rngLamp = PN.makeRng(this.seed * 17 + 3); this.runId = opt.runId || 'seed-' + this.seed;
      this.mode = opt.mode || 'std'; this.mask = D.MASKS[opt.mask] ? opt.mask : 'red'; this.scene = opt.scene || PN.scene3(opt.map, opt.tier, this.mode, this.seed); this.street = new PN.Street3(opt.map, this.scene); this.map = this.street.id; this.view = Object.assign({}, opt.view || D.VIEW); this.tutor = !!opt.tutor;
      /* tier: how loud the street is, fate: today's stick, boon: a blessing and its price. All three are only numbers, see keep.js. novice: a first street, not yet cleared */
      this.drill = opt.drill || 0; this.stars = opt.stars || {}; this.room = opt.room || D.HOLD.most; this.turn = null; this.ease = !!opt.ease;
      this.tier = opt.tier || 0; this.fate = opt.fate || null; this.fateDate = opt.fateDate || ''; this.boon = opt.boon || null; this.novice = !!opt.novice; this.mods = PN.mods3(this); this.still = { x: 0, y: 0, t: 0 };
      const hp = Math.round((D.PLAYER.hp + (this.kin.hp || 0) + this.trained('hp1') + this.trained('hp2') + (D.MASKS[this.mask].hp || 0)) * this.mods.hp), [sx, sy] = this.street.map.start; this.phase = 'play'; this.t = 0; this.tick = 0; this.events = []; this.later = [];
      this.p = { x: sx, y: sy, vx: 0, vy: 0, hp, max: hp, inv: 0, face: 1, ax: 0, ay: -1, moving: false };
      this.input = { x: 0, y: 0 }; this.aim = { x: 0, y: -1 }; this.active = { dash: 1, cannon: 1, vortex: 1, ult: 1 }; this.startLuck(); this.initSpells(opt); this.initToys();this.initKin();this.chests = []; this.opened = 0; this.crowdAcc = 0;this.noToys=!!opt.noToys; this.initPlace(); this.noPlace = !!opt.noPlace;
      this.weapons = []; this.passives = {}; this.level = 1; this.xp = 0; this.restUntil = 0; this.offer = null; this.offers = 0; this.again = D.DRAW.again; this.openCards = this.trained('card') ? 1 : 0; this.bans = D.DRAW.bans; this.banned = {};
      this.foes = []; this.ids = 0; this.head = new Int32Array(COLS * COLS); this.next = new Int32Array(4096); this.found = [];
      this.sweeps = []; this.discs = []; this.lamps = []; this.links = []; this.gusts = []; this.patches = [];   // see arms.js
      this.seals = []; this.pillars = []; this.falls = []; this.riding = null; this.sealed = this.run = this.runT = this.bestRun = 0;   // see boy.js
      this.shots = []; this.bombs = []; this.bags = []; this.hazards = []; this.whirl = null; this.spare = { foes: [], shots: [] }; this.initGems();
      this.cd = { dash: 0, cannon: 0, vortex: 0 }; this.dashing = null; this.energy = 0; this.spareDash = this.trained('dash2') ? 1 : 0; this.spareT = 0;
      this.kills = 0; this.bagN = 0; this.score = 0; this.coins = 0; this.streak = 0; this.streakT = 0; this.bestStreak = 0; this.elites = 0; this.dashes = 0; this.dealt = {}; this.took = {}; this.sent = 0; this.skipped = 0; this.firstUp = 0; this.evolvedAt = 0;
      this.king = null; this.giant = null; this.kingDown = false; this.kings = 0; this.kingAt = 0; this.giants = 0;
      this.embers = []; this.shockReady=0; this.linkKills=0; this.signals={}; this.linkRays=[]; this.trails=[]; this.lampSet = null; this.lampId = 0; this.lampNext = D.LAMP.at[0] * 60; this.lampSafe = 0; this.met = {}; this.felled = {}; this.fall = null; this.rings = 0; this.bestCatch = 0; this.caught = 0; this.noLamps = !!(opt.noLamps || opt.empty);
      this.wave = 0; this.waves = 0; this.gifted = false; this.spots = { at: -1, list: [] }; this.free = !!opt.empty; [this.cx, this.cy] = PN.camera3(this.p.x, this.p.y, this.view);   // empty: a yard for tests
      this.gain(this.kin.main || opt.main || 'fire', true); this.main.lv = this.trained('lv3') ? 3 : this.trained('lv2') ? 2 : 1; this.startTwo(); this.energy = this.trained('half') ? this.ultCost / 2 : 0; this.initPet(opt.pet); if (!this.free) this.nextWave(); this.rebuild();
    }
    ev(t, o) { if (this.events.length < 600) { o = o || {}; o.t = t; this.events.push(o); } }
    get main() { return this.weapons[0]; }
    pass(id) { return (this.passives[id] || 0) * D.PASSIVES[id].each; }
    /* How far everything reaches. `turn` is the weapon at work this moment: its first star widens only that one. */
    get wide() { return (1 + this.pass('knot') + (this.luck.broad ? D.LUCK.broad : 0)) * this.mods.wide * (this.turn && this.turn.stars ? D.STAR.reach : 1); }
    get wait() { return Math.max(D.MIN_WAIT, (1 - this.pass('glass') - this.gift('tempo') - this.gift('chant') - (this.luck.swift ? D.LUCK.swift : 0)) * this.mods.wait); }
    get speed() { return this.footing3 * (this.tick<this.fastUntil?D.TOY.mult:1)*D.PLAYER.speed * (1 + this.pass('wheel') + (this.kin.speed || 0) + (D.MASKS[this.mask].speed || 0)) * this.mods.speed; }
    /* The four moves: what the giants' chests have made of them */
    act(id) { return (this.active[id] - 1) * D.ACTIVE[id].each; }
    get dashLen() { return D.DASH.len + this.act('dash'); }
    get cannonDmg() { return D.CANNON.dmg + this.act('cannon'); }
    get whirlR() { return (D.VORTEX.r + this.act('vortex')) * (1 + this.trained('whirl')); }
    get ultCost() { return D.ULT.cost + this.act('ult'); }
    get cannonWait() { return D.CANNON.cd * this.wait; }
    /* How many ultimates she can keep ready */
    get ultRoom() { return this.trained('ult2') ? 2 : 1; }
    spendUlt() { this.energy = this.ultRoom > 1 ? Math.max(0, this.energy - this.ultCost) : 0; this.petJoin(); }
    gainEnergy(n) { this.energy = Math.min(this.ultCost * this.ultRoom, this.energy + n * this.mods.energy); }
    /* How much harder the street and the endless waves make them */
    get tough() { return this.mods.foeHp * this.street.map.hp * (this.wave > 7 ? Math.pow(D.ENDLESS.hp, this.wave - 7) : 1); }
    get dashWait() { return D.DASH.cd * this.mods.dash; }
    get guard() { return Math.min(D.MAX_GUARD, this.pass('bell') + (this.main.branch === 'A' && this.inLamp() ? D.LANTERN.guard : 0)); }
    get crit() { return D.CRIT.rate + this.pass('luck') + this.mods.crit; }
    /* Coins keep their own, shorter reach (slips of experience have D.GEM.r, see gems.js): the lion lives on the bags she leaves */
    get reach() { return D.BAG.r + this.pass('cat'); }

    /* ---- the crowd ---- */
    rebuild() { const F = this.foes, H = this.head, N = this.next; H.fill(-1); for (let i = 0; i < F.length; i++) { const e = F[i], c = cell(e.y) * COLS + cell(e.x); N[i] = H[c]; H[c] = i; } }
    /* The fallen stay listed until the next step begins, so the squares above always point at the right ones */
    sweep() { let n = 0; const F = this.foes; for (const e of F) if (e.dead) this.spare.foes.push(e); else F[n++] = e; F.length = n; }
    get alive() { let n = 0; for (const e of this.foes) if (!e.dead) n++; return n; }
    /* The living ones touching a circle, in a list that the next call reuses */
    around(x, y, r) {
      const out = this.found, F = this.foes, N = this.next, H = this.head, q = r + 28; out.length = 0;
      for (let cy = cell(y - q), y1 = cell(y + q); cy <= y1; cy++) for (let cx = cell(x - q), x1 = cell(x + q); cx <= x1; cx++) for (let i = H[cy * COLS + cx]; i >= 0; i = N[i]) { const e = F[i]; if (e.dead || e === this.king) continue; const dx = e.x - x, dy = e.y - y, m = r + e.r; if (dx * dx + dy * dy < m * m) out.push(e); }
      if (this.king && this.inKing(x, y, r)) out.push(this.king);
      return out;
    }
    /* On the screen, so nothing is ever shot before it has been seen */
    seen(e) { return Math.abs(e.x - this.cx) < this.view.w + e.r * 0.5 && Math.abs(e.y - this.cy) < this.view.h + e.r * 0.5; }
    nearest(range, type) { let best = null, bd = range * range; const p = this.p; for (const e of this.foes) { if (e.dead || (type && !this.strong(e))) continue; const dx = e.x - p.x, dy = e.y - p.y, g = e.type === 'king' || e.type === 'giant' ? this.gap(e) : 0, d = g ? g * g : dx * dx + dy * dy; if ((d < bd || (d === bd && best && e.id < best.id)) && this.seen(e)) { bd = d; best = e; } } return best; }
    /* The fullest squares of 64 units, counted five times a second. Fullest first, then nearest. */
    packed(range) {
      if (this.spots.at < 0 || this.tick - this.spots.at >= 12) {
        const m = new Map(); for (const e of this.foes) { if (e.dead || !this.seen(e)) continue; const k = cell(e.y) * COLS + cell(e.x); let c = m.get(k); if (!c) m.set(k, c = { k, n: 0, sx: 0, sy: 0 }); c.n++; c.sx += e.x; c.sy += e.y; }
        this.spots.list = [...m.values()].map((c) => ({ k: c.k, n: c.n, x: c.sx / c.n, y: c.sy / c.n })); this.spots.at = this.tick;
      }
      const p = this.p, d = (c) => Math.hypot(c.x - p.x, c.y - p.y); return this.spots.list.filter((c) => d(c) <= range).sort((a, b) => b.n - a.n || d(a) - d(b) || a.k - b.k);
    }

    spawn(type, x, y, o) {
      const T = D.FOES[type], e = this.spare.foes.pop() || {}; const hp = Math.round(D.foeHp(clamp(this.wave, 1, 7)) * T.hp * this.tough);
      Object.assign(e, { id: ++this.ids, type, x, y, r: T.r, hp, max: hp, kx: 0, ky: 0, burn: 0, burnAt: 0, burnD: 0, burnBy: '', slow: 0, slowBy: 1, nextTrail:0, coinRing:-1, windRing:-1, variant:null, chest:false, run:null, puff:0, rest:0, land:null, rootUntil: 0, sealRing: -1, seals: 0, patched: -9, mark: 0, markGen: 0, bitten: -9, touched: -9, hurt: -9, roped: 0, dead: false, gone: false, kind: '', part: 1, way: null, wayAt: 0, born: this.t, march: 0, mx: 0, my: 0, off: 0, still: false }, o); this.foes.push(e); this.met[e.kind || e.type] = 1; return e;
    }

    /* ---- waves ---- a minute each, by the clock and never by what is left */
    get plan() { const w = this.wave; return w <= 7 ? D.WAVES[w - 1] : D.WAVES[(w - 8) % 6]; }
    get kingWave() { return this.wave === 7 || (this.wave > 7 && (this.wave - 7) % D.ENDLESS.king === 0); }
    get pace() { return this.wave > 7 ? Math.pow(D.ENDLESS.speed, this.wave - 7) : 1; }
    /* How the crowd comes in and which giant comes when are each place's own */
    get shape() { const i = this.wave <= 7 ? this.wave - 1 : (this.wave - 8) % 6, L = this.scene.shapes; return L ? L[i] : D.WAVES[i].shape; }
    giantOf(w) { const L = this.scene.giants; return L ? L[['lion', 'drum', 'wind'].indexOf(w)] : w; }
    nextWave() {
      if (this.wave) this.waves = this.wave; this.wave++; this.waveT = 0; this.acc = 0; this.quota = 0; this.quickAcc = 0; this.gave = false; this.chestN = 0; this.ev('wave', { n: this.wave, name: this.plan.name }); this.mendPlace(); if (this.kingWave && !this.king) { if (this.giant) this.giant.age = D.GIANTS.stay; this.callKing(); if (this.rule >= 5) this.after(6, () => { if (this.king && !this.giant) this.callGiant(['lion', 'drum', 'wind'][this.rng.int(3)]); }); }
    }
    /* A place just outside the picture. side: -1 or 1 along the long way, `up`: along the short way */
    offscreen(side, up) {
      const V = this.view, m = D.SPAWN.edge + 20, X = D.YARD.w + 60, Y = D.YARD.h + 60, wide = (V.w >= V.h) !== !!up; let x = this.cx, y = this.cy, s = side;
      for (let i = 0; i < 2; i++, s = -s) { if (wide) { x = this.cx + s * (V.w + m); y = this.p.y; if (Math.abs(x) <= X) break; } else { x = this.p.x; y = this.cy + s * (V.h + m); if (Math.abs(y) <= Y) break; } } return this.street.nearby(clamp(x, -X, X), clamp(y, -Y, Y), 20);
    }
    /* Always outside the picture, at least 210 from her, and never on the road to the next lamp */
    place(i) {
      const w = this.plan, r = this.rng, V = this.view, X = V.w + D.SPAWN.edge, Y = V.h + D.SPAWN.edge, land = V.w >= V.h, o = {}; let x, y;
      const side = (s, h) => { x = s * (X + r() * 34); y = this.p.y - this.cy + (r() * 2 - 1) * h; }, end = (s, h) => { y = s * (Y + r() * 30); x = this.p.x - this.cx + (r() * 2 - 1) * h; }, flank = (s, h) => (this.street.id === 'river' && !land ? end(s, h) : side(s, h));
      switch (this.shape) {
        case 'gate': end(-1, D.FRONT.gate); break;                                                                    // one side only: the temple gate
        case 'turns': { const k = (i / 16) | 0; flank(k % 2 ? 1 : -1, D.FRONT.turns); if (land) y += k % 4 < 2 ? -90 : 90; else y += k % 4 < 2 ? -140 : 140; break; }
        case 'arc': { const k = Math.floor(this.waveT / 12), a = k * 2.2 + (r() - 0.5) * Math.PI; x = Math.cos(a) * (X + 30); y = Math.sin(a) * (Y + 30); if (Math.abs(x) < X && Math.abs(y) < Y) { if (Math.abs(x) / X > Math.abs(y) / Y) x = Math.sign(x) * X; else y = Math.sign(y) * Y; } break; }
        case 'cross': { const s = ((i / 8) | 0) % 2 ? 1 : -1; if (land) { end(-1, D.FRONT.cross); x += s * Math.min(V.w * 0.7, 330); o.mx = -s * 0.72; o.my = 0.7; } else { side(s, D.FRONT.file); y -= 210; o.mx = -s * 0.75; o.my = 0.66; } o.march = 6; break; }
        case 'tide': { const a = r() * TAU, c = Math.cos(a), n = Math.sin(a), k = Math.min(X / (Math.abs(c) || 1e-6), Y / (Math.abs(n) || 1e-6)); x = c * k + (r() - 0.5) * 30; y = n * k + (r() - 0.5) * 30; if (Math.abs(x) < X && Math.abs(y) < Y) x < 0 ? x -= 30 : x += 30; break; }
        default: flank(i % 2 ? 1 : -1, 170);
      }
      x += this.cx; y += this.cy; const LX = D.YARD.w + 50, LY = D.YARD.h + 50; if (Math.abs(x) > LX) x = 2 * this.cx - x; if (Math.abs(y) > LY) y = 2 * this.cy - y;
      if (Math.abs(x) > LX || Math.abs(y) > LY) { o.march = 0; x = clamp(x, -LX, LX); y = clamp(y, -LY, LY); if (Math.abs(x - this.cx) < X && Math.abs(y - this.cy) < Y) { const s = this.cx > 0 ? -1 : 1, q = this.cy > 0 ? -1 : 1; if (land) x = this.cx + s * X; else if (Math.abs(this.cx + s * X) < LX) x = this.cx + s * X; else y = this.cy + q * Y; } }
      [x, y] = this.street.nearby(x, y, 10); let dx = x - this.p.x, dy = y - this.p.y, d = Math.hypot(dx, dy) || 1; if (d < D.SPAWN.far) { x = this.p.x + dx / d * D.SPAWN.far; y = this.p.y + dy / d * D.SPAWN.far; }
      const q = this.nextLamp; if (q && PN.segment3(x, y, this.p, q) < D.SPAWN.lane) { dx = q.x - this.p.x; dy = q.y - this.p.y; d = Math.hypot(dx, dy) || 1; const s = (x - this.p.x) * -dy + (y - this.p.y) * dx < 0 ? -1 : 1; x += -dy / d * s * D.SPAWN.lane; y += dx / d * s * D.SPAWN.lane; }
      return [x, y, o];
    }
    /* One beast. Every 25th place in the minute's quota is a strong one from the second wave on; quick ones take the place of
       plain ones. A place brings a small herd, and each of them carries only its share of what a place is worth. */
    enter() {
      const w = this.plan, i = this.quota++, herd = w.herd * this.mods.herd, every = Math.max(2, Math.round(D.ELITE_EVERY * herd / this.mods.elite)); let kind = 'nian'; if (this.wave > 1 && this.quota % every === 0) kind = 'elite'; else if (w.quick && (this.quickAcc += w.quick * every / (every - 1)) >= 1) { this.quickAcc--; kind = 'quick'; }
      this.sent++; if (this.foes.length >= D.MAX_FOES) { this.skipped++; return null; } const [x, y, o] = this.place(i); o.part = kind === 'elite' ? 1 / this.mods.elite : 1 / herd; return this.variant(this.spawn(kind, x, y, o));
    }
    stepWaves(dt) {
      if (this.free) return; if (this.waveT >= D.WAVE_T - 1e-9 && (this.wave < 7 || this.mode === 'endless')) this.nextWave(); const w = this.plan; this.waveT += dt; if (w.giant && !this.gifted && this.waveT >= D.WAVE_T / 2 - D.GIFT.before) this.giveGift(); if (w.giant && !this.gave && this.waveT >= D.WAVE_T / 2) { this.gave = true; this.callGiant(this.giantOf(w.giant)); }
      if (this.wave === 7 && this.t >= D.KING.late) return; this.acc += w.rate * w.herd * this.mods.herd * dt; while (this.acc >= 1 - 1e-9) { this.acc--; this.enter(); } this.stepCrowd(dt);
    }
    /* The tide at this moment: a straight line from the middle of one wave to the middle of the next. The king's wave and the endless run keep to their own number. */
    tide(list) {
      const i = this.wave <= 7 ? this.wave - 1 : Math.min(5, (this.wave - 8) % 6 + 2), u = this.waveT / D.WAVE_T - 0.5; if (this.wave >= 7) return list[i];
      const o = !i && u < 0 ? list[0] * D.CROWD.start : list[clamp(i + (u < 0 ? -1 : 1), 0, 5)]; return list[i] + (o - list[i]) * Math.min(0.5, Math.abs(u));
    }
    /* Before the first giant: a chest that falls beside her, towards the middle of the yard */
    giveGift() { this.gifted = true; const p = this.p, G = D.GIFT, a = Math.hypot(p.x, p.y) > 60 ? Math.atan2(-p.y, -p.x) : -Math.PI / 2; this.ev('gift', {}); for (let i = 0; i < G.n; i++) this.dropChest({ x: p.x + Math.cos(a) * G.away, y: p.y + Math.sin(a) * G.away }, false); }
    /* The tide: never fewer than the wave's least, as fast as its rate allows. And the two beasts with a chest. */
    stepCrowd(dt) {
      const T = D.CROWD, C = D.CHEST;
      if (!this.kingWave && this.chestN < C.at.length && this.waveT >= C.at[this.chestN]) { this.chestN++; const [x, y] = this.place(this.quota), e = this.spawn('elite', x, y); e.hp = e.max = Math.round(e.max * C.hp); e.chest = true; }
      if (this.alive >= Math.min(D.MAX_FOES, this.tide(T.least) * this.mods.herd)) { this.crowdAcc = 0; return; }
      this.crowdAcc += this.tide(T.rate) * dt; while (this.crowdAcc >= 1) { this.crowdAcc--; const e = this.enter(); if (e) e.part *= T.part; }
    }

    stepFoes(dt) {
      const F = this.foes, p = this.p, N = this.next, H = this.head, W = this.whirl, K = this.king, S = this.street, pace = this.pace * this.mods.foeSpeed, rush = 1 + D.REST.speed * this.pressed, bite = 1 + D.REST.hit * this.pressed, wr = W ? W.r : 0, rope = this.tight, A = D.FRONT; this.stepKing(dt);
      for (let i = 0; i < F.length; i++) {
        const e = F[i]; if (e.dead) continue; const T = D.FOES[e.type];
        if (e.burn > 0) { e.burn -= dt; if (this.t >= e.burnAt) { e.burnAt += 0.5; this.hurtFoe(e, e.burnD * 0.5, false, e.burnBy); if (e.dead) continue; } }
        if (e.type === 'king') { if (e.slow > 0) e.slow -= dt; continue; } if (e.type === 'giant') { this.stepGiant(e, dt); if (e.slow > 0) e.slow -= dt; continue; }
        if(e.variant && e.rootUntil<=this.tick && this.stepKin(e,dt))continue;
        let tx = p.x - e.x, ty = p.y - e.y; const near = tx * tx + ty * ty;
        if (e.march > 0) { e.march -= dt; if (e.mx || e.my) { tx = e.mx; ty = e.my; if (near < 8100) e.march = 0; } if (e.march <= 0) e.mx = e.my = 0; } else if (!S.open) { if (this.tick >= e.wayAt) { e.wayAt = this.tick + 10 + (e.id % 7); e.way = S.toward(e, p); } if (e.way) { tx = e.way[0] - e.x; ty = e.way[1] - e.y; if (tx * tx + ty * ty < 36) e.wayAt = 0; } }
        /* A front and not a queue: from afar each heads for its own place beside her, and only the last steps lead to her */
        else if (near > A.near2) { const l = Math.sqrt(near), o = ((e.id * 0.618) % 1 - 0.5) * A.wide * Math.min(1, (l - A.near) / A.over); const ux = tx / l, uy = ty / l; tx -= uy * o; ty += ux * o; }
        if (e.slow > 0) e.slow -= dt;
        if (rope && PN.within3(rope.pts, e.x, e.y)) this.slow(e, D.LAMP.hold, 0.1);
        const d = Math.sqrt(tx * tx + ty * ty) || 1, v = e.still || this.tick < e.rootUntil ? 0 : (e.slow > 0 ? e.slowBy : 1) * Math.min(D.ENDLESS.top, (e.variant?D.KIN[e.variant].speed:T.speed) * pace) * (near > 6400 ? rush : 1); let mx = tx / d * v * dt, my = ty / d * v * dt;
        if (W) { const wx = W.x - e.x, wy = W.y - e.y, wd = Math.sqrt(wx * wx + wy * wy) || 1; if (wd < wr + e.r && wd > 6) { const s = Math.min(wd, D.VORTEX.pull * dt); mx = wx / wd * s; my = wy / wd * s; } }
        if (e.kx || e.ky) { const k = Math.min(1, dt * 12); mx += e.kx * k; my += e.ky * k; e.kx -= e.kx * k; e.ky -= e.ky * k; if (Math.abs(e.kx) + Math.abs(e.ky) < 0.05) e.kx = e.ky = 0; }
        // Shoulder to shoulder: half of them make room each step
        if (((i + this.tick) & 1) === 0) {
          let sx = 0, sy = 0; const q = e.r + 9;
          for (let cy = cell(e.y - q), y1 = cell(e.y + q); cy <= y1; cy++) for (let cx = cell(e.x - q), x1 = cell(e.x + q); cx <= x1; cx++) for (let j = H[cy * COLS + cx]; j >= 0; j = N[j]) {
            if (j === i) continue; const o = F[j], ox = e.x - o.x, oy = e.y - o.y, m = (e.r + o.r) * 0.92, q2 = ox * ox + oy * oy; if (q2 >= m * m || o.dead) continue;
            const od = Math.sqrt(q2) || 0.01, s = (m - od) / m * (o.r / e.r); sx += (q2 ? ox / od : (e.id & 1 ? 1 : -1)) * s; sy += (q2 ? oy / od : 0.3) * s;
          }
          const l = Math.sqrt(sx * sx + sy * sy); if (l > 0) { const s = Math.min(A.room, l * A.part) / l; mx += sx * s; my += sy * s; }
        }
        e.x += mx; e.y += my; if (!S.open) S.keep(e, e.r * 0.7); if (K && this.inKing(e.x, e.y, e.r)) { const R = D.FOES.king, ux = (e.x - K.x) / (R.rx + e.r), uy = (e.y - K.y) / (R.ry + e.r), l = Math.hypot(ux, uy) || 1, s = Math.min(1, dt * 6) * (1 / l - 1); e.x += (e.x - K.x || 1) * s; e.y += (e.y - K.y) * s; }   // the crowd parts around him
        // Against her: it stops at her edge and bites
        const dx = e.x - p.x, dy = e.y - p.y, r = D.PLAYER.r + e.r, q = dx * dx + dy * dy;
        if (q < r * r) { this.hurt(T.hit * bite, e.type); const l = Math.sqrt(q) || 1, m = r - 2; if (l < m && !e.still) { e.x = p.x + dx / l * m; e.y = p.y + dy / l * m; } }
      }
    }
    push(e, x, y, far) { const k = far * D.FOES[e.type].knock, d = Math.hypot(x, y) || 1; e.kx += x / d * k; e.ky += y / d * k; }

    /* ---- damage ---- */
    /* direct: can be critical. by: what the report counts it under. exact: nothing changes the number */
    hurtFoe(e, dmg, direct, by, exact, link=false) {
      if (e.dead) return false;
      if (by==='coin' && !link && this.tight && this.inRing(this.tight.pts,e)) e.coinRing=this.tight.id;
      if (!exact) dmg *= this.mods.power * (by === 'ult' ? this.mods.ult : 1) * this.omened(e); let big = false; if (direct && this.rng() < this.crit) { dmg *= D.CRIT.times; big = true; }
      dmg = Math.max(1, Math.round(dmg)); if (this.roped(e, by) && dmg >= e.hp) { dmg = e.hp - 1; if (dmg <= 0) return false; } this.dealt[by] = (this.dealt[by] || 0) + Math.min(dmg, e.hp); e.hp -= dmg;
      if (direct) e.hurt = this.t; this.ev('hit', { x: e.x, y: e.y - e.r, n: dmg, big, soft: !direct, by, link });
      if (e.hp > 0) return false; this.kill(e, by); return true;
    }
    kill(e, by) {
      const T = D.FOES[e.type]; e.dead = true; if (e.mark) this.sealFell(e); this.breakClump(e,by); this.felled[e.kind || e.type] = 1; if (e.type !== 'king') this.kills++; if (e.type === 'giant') { this.giant = null; this.giants++; this.dropChest(e, true); if(this.giants<=2)this.goldPending++; this.hazards = this.hazards.filter((h) => h.owner !== e); } this.score += T.score; this.streak++; this.streakT = D.STREAK; if (D.MILESTONES.includes(this.streak)) this.ev('streak', { n: this.streak }); this.bestStreak = Math.max(this.bestStreak, this.streak); if (e.type === 'elite') this.elites++; if (e.chest) this.dropChest(e, false);
      this.gainEnergy(T.energy * e.part); this.dropGem(e.x, e.y, T.xp * e.part * D.GAIN * this.mods.xp, e.type === 'nian' || e.type === 'quick' ? 0 : 2); this.ev('kill', { x: e.x, y: e.y, r: e.r, type: e.type, kind: e.kind, id: e.id, by }); if (e === this.king) { this.fellKing(e); return; }
      const luck = this.pass('envelope'); if (luck && this.rng() < luck * e.part) this.heal(2);
      if ((this.bagN += e.part) >= D.BAG.every - 1e-6 && (this.bagN -= D.BAG.every, true)) this.bags.push({ x: clamp(e.x, -D.YARD.w, D.YARD.w), y: clamp(e.y, -D.YARD.h, D.YARD.h), t: 0, n: D.BAG.coins * (1 + this.pass('wealth')) * this.mods.coin });
    }
    heal(n) { const p = this.p, was = p.hp; p.hp = Math.min(p.max, p.hp + n); if (p.hp > was) this.ev('heal', { n: p.hp - was }); return n - (p.hp - was); }
    /* how: which of a giant's or the king's moves it was, when it was one */
    hurt(n, by, how) {
      const p = this.p; if (p.inv > 0 || this.phase !== 'play' || this.safe || this.shelled()) return false; n = Math.max(1, Math.round(n * (1 - this.guard) * this.mods.hurt * (this.novice && this.wave <= D.NOVICE.waves ? D.NOVICE.hurt : 1))); p.hp = Math.max(0, p.hp - n); p.inv = D.PLAYER.inv; this.took[by] = (this.took[by] || 0) + n; if (p.hp <= 0) { this.killer = by; this.fall = { by, how: how || 'touch', crowd: this.around(p.x, p.y, 48).length, still: this.pressed > 0.25, wave: this.wave }; } this.ev('hurt', { n, x: p.x, y: p.y, by }); if (p.hp <= 0 && !this.reborn()) this.standUp(); return true;
    }

    /* ---- weapons ---- one timer each. With nobody in sight a weapon waits, loaded. */
    gain(id, main) { const w = { id, lv: 1, main: !!main, branch: null, fused: false, awake: false, n: 0, cd: 0, a: -Math.PI / 2, t: 0, orbs: [], stars: this.stars[id] || 0 }; w.more = (w.stars >= 2 ? 1 : 0) + (w.stars >= 4 ? 1 : 0); this.weapons.push(w); return w; }
    has(id) { return this.weapons.find((w) => w.id === id); }
    /* Every weapon is as strong as the next. Only what the cards say about one of them, or about a full hand, changes that. */
    power(w) { return (this.luck[w.id] ? D.LUCK.weapon : 1) * (this.luck.table ? 1 + D.LUCK.table * this.weapons.length : 1); }
    stepWeapons(dt) {
      for (const w of this.weapons) { this.turn = w; if (w.id === 'fire') { this.stepFire(w, dt); continue; } w.cd -= dt; if (w.cd <= 0) { if (this[w.id](w)) { w.cd += this.every(w); if(w.main && this.luck.pair && ++this.twins%3===0)this[w.id](w); } else w.cd = 0; } this.keep(w, dt); } this.turn = null;
      this.stepShots(dt); this.stepBombs(dt); this.stepArms(dt); if (this.who === 'boy') this.stepBoy(dt); else this.stepGirl(dt);
    }
    stepFire(w, dt) {
      const T = D.FIRE, k = w.lv - 1, n = T.n[k]+(w.main && this.luck.pair?1:0)+w.more, p = this.p, r = T.r * this.wide; w.t += dt; w.a += TAU / (T.turn[k] * this.wait) * dt;
      const R = (w.lv >= 5 ? PN.lerp(T.R[k], T.far, 0.5 - 0.5 * Math.cos(w.t / T.swing * TAU)) : T.R[k]) * this.wide; w.orbs.length = n;
      for (let i = 0; i < n; i++) {
        const a = w.a + i / n * TAU, o = w.orbs[i] || (w.orbs[i] = {}); o.a = a; o.R = R; o.x = p.x + Math.cos(a) * R; o.y = p.y + Math.sin(a) * R; const list = this.around(o.x, o.y, r);
        for (let j = 0; j < list.length; j++) { const e = list[j]; if (this.t - e.touched < T.again) continue; e.touched = this.t; if (!this.hurtFoe(e, T.dmg[k] * this.power(w), true, 'fire')) { if (w.lv >= 3) this.ignite(e, T.burn * this.power(w), T.burnT, 'fire'); this.push(e, e.x - p.x, e.y - p.y, w.branch === 'A' ? T.shove : T.nudge); } this.ev('singe', { x: e.x, y: e.y }); }
      }
      if (w.branch === 'B' && (w.pt = (w.pt || 0) - dt) <= 0) { w.pt = T.patch.every; const o = w.orbs[w.n++ % n]; this.patches.push({ x: o.x, y: o.y, t: 0, r: T.patch.r * this.wide }); }
      // And one after another they spit a star at whoever is out of their reach, the strong ones first
      if ((w.st = (w.st || 0) - dt) <= 0) { const Q = T.star, e = this.nearest(Q.range, 'elite') || this.nearest(Q.range); w.st = 0; if (e) { w.st = Q.every * this.wait; const m = Q.n[k] + w.more; for (let i = 0; i < m; i++) { const o = w.orbs[i % n]; this.shoot('bee', o.x, o.y, Math.atan2(e.y - o.y, e.x - o.x), Q.speed, Q.range / Q.speed + 0.25, Q.dmg * this.power(w), 0, Q.r * this.wide, 'fire'); } } }
      // Each time the ring starts to open, whatever stands just outside is drawn in
      if (w.fused) { const k = Math.floor(w.t / T.swing); if (k !== w.beat) { w.beat = k; this.ev('draw', { x: p.x, y: p.y, r: R + T.pullR }); for (const e of this.around(p.x, p.y, R + T.pullR)) if (Math.hypot(e.x - p.x, e.y - p.y) > R) this.push(e, p.x - e.x, p.y - e.y, T.pull); } }
    }
    /* seen: a list shared by one volley, so that it never strikes the same beast twice */
    shoot(kind, x, y, a, speed, life, dmg, pierce, r, by, seen) { const s = this.spare.shots.pop() || {}; s.seen = seen || []; s.id = ++this.ids; s.kind = kind; s.x = s.x0 = x; s.y = s.y0 = y; s.a = a; s.vx = Math.cos(a) * speed; s.vy = Math.sin(a) * speed; s.life = life; s.t = 0; s.dmg = dmg; s.pierce = pierce; s.r = r; s.by = by; s.link=false; s.split = 0; s.gain = 0; s.met = 0; s.out = false; this.shots.push(s); return s; }
    charm(w) {
      const T = D.CHARM, k = w.lv - 1, p = this.p, reach = T.speed * T.life, e = (w.branch === 'A' && this.nearest(reach, 'elite')) || this.nearest(reach); if (!e) return false; const n = (w.branch === 'B' ? T.rain : T.n[k]) + this.pass('pouch') + w.more, a = Math.atan2(e.y - p.y, e.x - p.x); this.aim.x = Math.cos(a); this.aim.y = Math.sin(a); const seen = w.branch === 'A' ? null : [];
      for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; let x = p.x, y = p.y, b = a + o * T.fan; if (w.branch === 'B') b = a + i / n * TAU; else if (w.branch === 'A') { x -= Math.sin(a) * o * 13; y += Math.cos(a) * o * 13; b = Math.atan2(e.y - y, e.x - x); }
        const s = this.shoot('charm', x, y, b, T.speed, T.life, T.dmg * this.power(w), T.pierce[k] + this.pass('seal'), T.r * this.wide, 'charm', seen); if (w.lv >= 5) s.split = T.split * this.power(w); if (w.fused) s.gain = T.gain; }
      this.ev('charm', { x: p.x, y: p.y, a, n }); return true;
    }
    stepShots(dt) {
      const born = [];
      for (const s of this.shots) {
        s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; const list = this.around(s.x, s.y, s.r).slice(); if (list.length > 1) list.sort((a, b) => a.id - b.id);
        for (let j = 0; j < list.length; j++) {
          const e = list[j]; if (s.seen.includes(e.id)) continue; s.seen.push(e.id); if (s.by === 'charm') this.charmLink(e); if (this.hurtFoe(e, s.dmg * (1 + Math.min(D.CHARM.most, s.gain * s.met++)), !s.link, s.by,false,s.link) && s.link) this.linkKills++; this.fusedHit(s,e); this.ev('stick', { x: s.x, y: s.y, a: s.a, kind: s.kind });
          if (--s.pierce < 0) { s.out = true; if (s.split) for (const q of [-0.6, 0.6]) born.push([s, q, e.id]); break; }
        }
        if (s.t >= s.life) s.out = true;
      }
      for (const [s, q, id] of born) { const c = this.shoot('slip', s.x, s.y, s.a + q, D.CHARM.speed, 0.5, s.split, 0, s.r, 'charm'); c.seen.push(id); }
      let n = 0; for (const s of this.shots) if (s.out) this.spare.shots.push(s); else this.shots[n++] = s; this.shots.length = n;
    }
    cracker(w) {
      const T = D.CRACKER, k = w.lv - 1, p = this.p, list = this.packed(T.range); if (!list.length) return false; const big = w.branch === 'B', n = (big ? 1 : T.n[k]) + this.pass('pouch') + w.more, took = [];
      for (let i = 0; i < n; i++) { const c = list.find((q) => took.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > 88)) || list[i % list.length]; took.push(c); this.bombs.push({ x0: p.x, y0: p.y, x: c.x, y: c.y, t: 0, wait: T.delay[k], r: (big ? T.big.r : T.r) * this.wide, dmg: (big ? T.big.dmg : T.dmg) * this.power(w), k: this.power(w), lv: w.lv, chance: w.branch === 'A' ? T.chanceA : T.chance, big, mini: w.fused && i === 0 }); }
      this.aim.x = took[0].x - p.x; this.aim.y = took[0].y - p.y; const l = Math.hypot(this.aim.x, this.aim.y) || 1; this.aim.x /= l; this.aim.y /= l; this.ev('toss', { n }); return true;
    }
    stepBombs(dt) {
      const T = D.CRACKER;
      for (const b of this.bombs) {
        b.t += dt; if (b.t < b.wait || this.holdBomb(b)) continue; b.out = true; if (b.kind) { this.land(b); continue; } const list = this.around(b.x, b.y, b.r).slice().sort((a, c) => a.id - c.id), fell = []; this.ev('burst', { x: b.x, y: b.y, r: b.r });
        for (const e of list) if (this.hurtFoe(e, b.dmg, true, 'cracker', false, b.link)) {
          if(b.link) this.linkKills++;
          fell.push(e.x, e.y);
        }
        if (b.lv >= 3) { const a0 = this.rng() * TAU; for (let i = 0; i < T.frags; i++) { const s = this.shoot('frag', b.x, b.y, a0 + i / T.frags * TAU, 260, 0.38, T.frag * b.k, 0, 4, 'cracker'); for (const e of list) s.seen.push(e.id); } }
        // Only what the string itself felled may go off again, and that second bang starts no third
        if (b.lv >= 5) for (let i = 0; i < fell.length; i += 2) if (this.rng() < b.chance) { this.ev('burst', { x: fell[i], y: fell[i + 1], r: T.r2 * this.wide, small: true }); for (const e of this.around(fell[i], fell[i + 1], T.r2 * this.wide).slice()) this.hurtFoe(e, T.dmg2 * b.k, true, 'cracker'); }
        if (b.mini) { const a = this.rng() * TAU; for (let i = 0; i < T.mini.n; i++) this.bombs.push({ kind: 'mini', x0: b.x, y0: b.y, x: b.x + Math.cos(a + i * 2.1) * b.r * 0.8, y: b.y + Math.sin(a + i * 2.1) * b.r * 0.8, t: 0, wait: 0.12 + i * 0.1, r: T.r2 * this.wide, dmg: T.mini.dmg * b.k, by: 'cracker' }); }
      }
      this.bombs = this.bombs.filter((b) => !b.out);
    }

    /* ---- the four moves ---- each returns whether it went off; only then does it cost anything. The cannon and the whirl need nobody: */
    stepHands() { const A = D.AUTO, p = this.p, near = (T) => this.around(p.x, p.y, T.r).length >= T.n; if (this.free) return; if (this.can('cannon') && near(A.cannon)) this.cannon(); if (this.can('vortex') && near(A.vortex)) this.vortex(); }
    can(id) { if (this.phase !== 'play') return false; return id === 'ult' ? this.energy >= this.ultCost - 1e-6 : id === 'dash' ? !this.dashing && (this.cd.dash <= 0 || this.spareDash > 0) : this.cd[id] <= 0; }
    dash() {
      if (!this.can('dash')) return false; const p = this.p, i = this.input, l = Math.hypot(i.x, i.y); if (l > 0.08) { p.ax = i.x / l; p.ay = i.y / l; }
      const to = { x: clamp(p.x + p.ax * this.dashLen, -D.YARD.w, D.YARD.w), y: clamp(p.y + p.ay * this.dashLen, -D.YARD.h, D.YARD.h) }, S = this.street;
      if (!S.open) for (let n = this.dashLen; n > 0 && !S.clear(p.x, p.y, to.x, to.y, D.PLAYER.r - 0.5); n -= 5) { to.x = clamp(p.x + p.ax * n, -D.YARD.w, D.YARD.w); to.y = clamp(p.y + p.ay * n, -D.YARD.h, D.YARD.h); } const x = to.x, y = to.y;
      this.dashing = { x0: p.x, y0: p.y, x, y, t: 0 }; p.inv = Math.max(p.inv, D.DASH.inv); if (this.spareDash > 0) { this.spareDash--; this.spareT = this.dashWait; } else this.cd.dash = this.dashWait; this.dashes++; if (this.who === 'boy') this.cloudstep(); this.ev(this.who === 'boy' ? 'cloudstep' : 'dash', { x: p.x, y: p.y, x1: x, y1: y }); return true;
    }
    /* a: direction she drags to, or nothing for the nearest one */
    cannon(a) {
      if (!this.can('cannon')) return false; if (a === undefined || a === null) { const e = this.nearest(500); if (!e) return false; a = Math.atan2(e.y - this.p.y, e.x - this.p.x); }
      this.cd.cannon = this.cannonWait; this.fireCannon(a, 1); if (this.trained('twin')) this.after(D.PERK.twin.wait, () => this.fireCannon(a, D.PERK.twin.k)); return true;
    }
    fireCannon(a, k) {
      if (this.who === 'boy') { this.pearl(a, k); return; } const p = this.p, T = D.CANNON, c = Math.cos(a), s = Math.sin(a), w = T.w / 2, dmg = this.cannonDmg * k; this.aim.x = c; this.aim.y = s; this.ev('cannon', { x: p.x, y: p.y, a });
      for (const e of this.around(p.x + c * T.len / 2, p.y + s * T.len / 2, T.len / 2 + w).slice()) { const dx = e.x - p.x, dy = e.y - p.y, u = dx * c + dy * s, m = this.half(e, c, s); if (u < -m || u > T.len + m || Math.abs(dy * c - dx * s) > w + this.half(e, -s, c)) continue; if (!this.hurtFoe(e, dmg, true, 'cannon')) this.push(e, c, s, T.push); }
    }
    /* at: { x, y } from her, or nothing for the fullest place in reach */
    vortex(at) {
      if (!this.can('vortex')) return false; const p = this.p, T = D.VORTEX; let x, y;
      if (at) { const d = Math.hypot(at.x, at.y) || 1, k = Math.min(1, T.range / d); x = p.x + at.x * k; y = p.y + at.y * k; } else { const c = this.packed(T.range)[0]; if (!c) return false; x = c.x; y = c.y; }
      [x, y] = [clamp(x, -D.YARD.w, D.YARD.w), clamp(y, -D.YARD.h, D.YARD.h)]; if (this.who === 'boy') return this.pillar(x, y); this.whirl = { x, y, r: this.whirlR, t: 0 }; this.cd.vortex = this.netWait(x,y); this.ev('vortex', { x, y }); return true;
    }
    /* Her school's own, in three stages (see spells.js); a weapon that has no school keeps the ultimate it wakens to */
    ult() { if (!this.can('ult')) return false; return this.main.awake && !D.SCHOOLS.includes(this.main.id) ? this.wakened() : this.grand(); }

    /* ---- levels ---- the night stands still while a card is chosen */
    /* What comes next, in the order that never changes: a giant's gold card, the card she sets out with, levels, evolve, fuse, wake */
    advance() {
      const m = this.main; this.offer = null; this.phase = 'play'; this.restUntil = this.t + D.BREATH; if (this.calm) return;
      if (this.goldPending) return this.goldPage();
      if (this.openCards) { this.openCards--; this.phase = 'levelup'; this.deal(); this.offer.start = true; this.ev('levelup', { n: this.level }); return; }
      if (this.xp >= D.need(this.level) - 1e-6) { this.levelUp(); return; }
      if (m.lv >= 5 && this.level >= this.evolveAt && !m.branch) { this.phase = 'branch'; this.offer = { id: ++this.offers }; this.ev('evolve'); return; }
      if (this.canFuse && !m.later) { this.openFusion(); return; }
      if (m.fused && !m.awake && this.level >= this.wakeAt) { m.awake = true; this.ev('awake', { id: m.id }); }
    }
    get canFuse() { const m = this.main; return !!m.branch && !m.fused && (this.passives[D.WEAPONS[m.id].recipe] || 0) >= 1; }
    get waiting() { const m = this.main; return this.goldPending > 0 || this.openCards > 0 || this.xp >= D.need(this.level) - 1e-6 || (m.lv >= 5 && this.level >= this.evolveAt && !m.branch) || (this.canFuse && !m.later) || (m.fused && !m.awake && this.level >= this.wakeAt); }
    evolve(k, token) { if (this.phase !== 'branch' || token !== this.offer.id || (k !== 'A' && k !== 'B')) return false; this.main.branch = k; this.main.n = 0; this.evolvedAt = this.t; this.ev('picked', { id: this.main.id, kind: 'branch', k }); this.advance(); return true; }
    openFusion() { if (!this.canFuse || this.phase !== 'play') return false; this.phase = 'fusion'; this.offer = { id: ++this.offers }; return true; }
    /* The old attack is replaced, not joined: one weapon, one timer, and the wait already served still counts */
    fuse(yes, token) { if (this.phase !== 'fusion' || token !== this.offer.id) return false; const m = this.main; if (yes) { this.weapons[0] = Object.assign({}, m, { fused: true, beat: Math.floor(m.t / D.FIRE.swing) }); this.ev('fused', { id: m.id }); } else m.later = true; this.advance(); return true; }
    /* All six passives held and none of them the recipe: one is given up for it */
    swap(out, token) {
      if (this.phase !== 'swap' || token !== this.offer.id || !this.passives[out]) return false; const p = this.p; if (out === 'peach') { p.max -= D.PASSIVES.peach.each * this.passives.peach; p.hp = Math.min(p.hp, p.max); }
      delete this.passives[out]; const id = D.WEAPONS[this.main.id].recipe; this.passives[id] = D.STEP; if (id === 'peach') { const n = D.PASSIVES.peach.each * D.STEP; p.max += n; p.hp += n; } this.ev('picked', { id, kind: 'passive', lv: D.STEP }); this.advance(); return true;
    }
    unswap(token) { if (this.phase !== 'swap' || token !== this.offer.id) return false; this.phase = 'levelup'; return true; }
    /* Room for further weapons at her level */
    get slots() { return Math.min(this.room - 1, D.SLOTS.filter((l) => this.level >= l).length); }
    get subs() { return this.weapons.length - 1; }
    levelUp() { this.xp -= D.need(this.level); this.level++; if (!this.firstUp) this.firstUp = this.t; this.pullGems(); this.phase = 'levelup'; this.deal(); if(!this.helperCard())this.blueOffer(); if(this.luck.rise)this.luckBlast(D.LUCK.up,D.LUCK.damage); this.ev('levelup', { n: this.level }); }
    deal() { this.offer = { id: ++this.offers, level: this.level, cards: this.draw([], 3) }; }
    fits(id) { const f = D.PASSIVES[id].fits; return !f || this.weapons.some(w=>PN.recipe3(w.id)===id) || f.some((w) => this.has(w)) || id === D.WEAPONS[this.main.id].recipe; }
    /* Everything that could be on a card now, by kind */
    pool(skip) {
      const no = (k) => this.banned[k] || skip.includes(k), m = this.main, o = { main: [], sub: [], passive: [] }, kinds = Object.keys(this.passives).length, card = (kind, id, was, top) => ({ kind, id, was, lv: Math.min(top, was + D.STEP) });
      if (m.lv < 5 && !no(m.id)) o.main.push(card('main', m.id, m.lv, 5));
      if (this.level >= D.SLOTS[0]) { for (let i = 1; i < this.weapons.length; i++) { const w = this.weapons[i]; if (w.lv < 5 && !no(w.id)) o.sub.push(card('sub', w.id, w.lv, 5)); } if (this.subs < this.slots) for (const id in D.WEAPONS) if (D.mayHold(this.who, id) && (!this.owned || this.owned.includes(id)) && !this.has(id) && !no(id)) o.sub.push(card('sub', id, 0, 5)); }
      for (const id in D.PASSIVES) { const lv = this.passives[id] || 0; if (lv < D.PASSIVE_MAX && (lv || kinds < D.PASSIVE_SLOTS) && this.fits(id) && !no(id)) o.passive.push(card('passive', id, lv, D.PASSIVE_MAX)); }
      return o;
    }
    draw(kept, n) {
      const cards = kept.slice(), skip = cards.map((c) => c.id), add = (c) => { cards.push(c); skip.push(c.id); }, room = () => cards.length < n, any = (a) => a[this.rngDraw.int(a.length)];
      // Promises first: her own weapon early on, a helper for an empty slot, the last empty slot for the missing half of her pair
      let P = this.pool(skip); if (room() && this.level <= D.EARLY && P.main.length) add(P.main[0]);
      if (room() && this.level >= D.SLOTS[0] && this.subs < this.slots && !cards.some((c) => c.kind === 'sub' && !c.was)) { const f = this.pool(skip).sub.filter((c) => !c.was); if (f.length) add(any(f)); }
      // The missing half of whichever weapon is nearly full comes up every other time
      if (room() && this.level > D.EARLY && Object.keys(this.passives).length < D.PASSIVE_SLOTS && this.rngDraw() < D.DRAW.half) { const w = this.weapons.filter((w) => !w.fused && w.lv >= 3 && !this.passives[PN.recipe3(w.id)] && !skip.includes(PN.recipe3(w.id)) && !this.banned[PN.recipe3(w.id)]).sort((a, b) => b.lv - a.lv)[0]; if (w) add({ kind: 'passive', id: PN.recipe3(w.id), was: 0, lv: D.STEP }); }
      const recipe = D.WEAPONS[this.main.id].recipe; if (room() && Object.keys(this.passives).length === D.PASSIVE_SLOTS - 1 && !this.passives[recipe] && !skip.includes(recipe)) add({ kind: 'passive', id: recipe, was: 0, lv: D.STEP });
      if (room() && Object.keys(this.passives).length >= D.PASSIVE_SLOTS && !this.passives[recipe] && !skip.includes(recipe)) add({ kind: 'swap', id: recipe, was: 0, lv: D.STEP });
      while (room()) {
        P = this.pool(skip); const kinds = (this.level <= D.EARLY ? ['passive'] : ['main', 'sub', 'passive']).filter((k) => P[k].length); if (!kinds.length) break;
        let r = this.rngDraw() * kinds.reduce((s, k) => s + D.DRAW[k], 0), kind = kinds[kinds.length - 1]; for (const k of kinds) { r -= D.DRAW[k]; if (r < 0) { kind = k; break; } } add(any(P[kind]));
      }
      for (const id in D.FILL) if (room() && !skip.includes(id)) add({ kind: 'fill', id, lv: 0 });
      return cards;
    }
    /* token: the offer the player was looking at. A second tap on a spent offer does nothing. */
    choose(i, token) {
      const o = this.offer, p = this.p; if (this.phase !== 'levelup' || !o || (token !== undefined && token !== o.id) || !o.cards[i]) return false; const c = o.cards[i]; if(c.kind==='evolution')return this.evolveHelper(c.id); if(c.kind==='gold'||c.kind==='blue')return this.takeLuck(c); if (c.kind === 'swap') { this.phase = 'swap'; return true; } this.offer = null;
      if (c.kind === 'main') this.main.lv = c.lv; else if (c.kind === 'sub') { const w = this.has(c.id); (w || this.gain(c.id)).lv = c.lv; } else if (c.kind === 'passive') { this.passives[c.id] = c.lv; if (c.id === 'peach') { const n = D.PASSIVES.peach.each * (c.lv - c.was); p.max += n; p.hp += n; } } else if (c.id === 'heal') this.coins += this.heal(D.FILL.heal.n); else if (c.id === 'cash') this.coins += D.FILL.cash.n; else { const over = Math.max(0, this.energy + D.FILL.energy.n - this.ultCost); this.gainEnergy(D.FILL.energy.n); this.coins += over; }
      this.ev('picked', { id: c.id, kind: c.kind, lv: c.lv }); this.advance(); return true;
    }
    redraw(token) { if (this.offer?.gold || this.phase !== 'levelup' || this.again <= 0 || (token !== undefined && token !== this.offer.id)) return false; this.again--; this.deal(); return true; }
    canBan(c) { return !['blue','gold','evolution'].includes(c.kind) && this.bans > 0 && c.kind !== 'main' && c.kind !== 'swap' && c.kind !== 'fill' && !this.weapons.some((w) => PN.recipe3(w.id) === c.id); }
    ban(i, token) {
      const o = this.offer; if (this.phase !== 'levelup' || !o || (token !== undefined && token !== o.id)) return false; const c = o.cards[i]; if (!c || !this.canBan(c)) return false; this.bans--; this.banned[c.id] = 1;
      const kept = o.cards.filter((q) => q !== c), all = this.draw(kept, 3), fresh = all.find((q) => !kept.includes(q)); kept.splice(i, 0, fresh); this.offer = { id: ++this.offers, level: o.level, cards: kept }; return true;
    }

    /* 自動升級: her own weapon, the recipe, weapons she holds, passives, then whatever is there. Branches are never picked for her. */
    autoPick() {
      if (this.phase !== 'levelup' || this.offer.gold) return false; const o = this.offer.cards, recipe = D.WEAPONS[this.main.id].recipe, half = this.weapons.map((w) => PN.recipe3(w.id)), rank = (c) => (c.kind==='evolution' ? -2 : c.kind==='blue' ? (this.has(c.id)?-1:3.5) : c.kind === 'main' ? 0 : c.id === recipe && c.kind !== 'swap' ? 1 : c.kind === 'sub' && !c.was ? 1.5 : half.includes(c.id) && !this.passives[c.id] ? 1.8 : c.kind === 'sub' ? 2 : c.kind === 'passive' ? 4 : c.kind === 'swap' ? 6 : 5); let b = 0; for (let i = 1; i < o.length; i++) if (rank(o[i]) < rank(o[b])) b = i; return this.choose(b, this.offer.id);
    }

    /* How hard the crowd leans on her for staying in one place, 0 to 1. Stepping out of the small circle lifts it at once. */
    get pressed() { return clamp((this.still.t - D.REST.grace) / D.REST.grow, 0, this.novice && this.wave <= D.NOVICE.waves ? D.NOVICE.rest : 1); }
    stepStood(dt) {
      const o = this.still, p = this.p; if (this.free || Math.hypot(p.x - o.x, p.y - o.y) > D.REST.r) { if (this.pressed > 0) this.ev('loose'); o.x = p.x; o.y = p.y; o.t = 0; return; }
      const g = this.lampSet, q = g && g.status === 'open' && g.visited.length === 2 ? this.nextLamp : null; if (q && Math.hypot(q.x - p.x, q.y - p.y) < D.REST.lure) return;   // waiting by the third lamp for the crowd to walk in is the game itself
      const was = this.pressed; o.t += dt; if (!was && this.pressed) this.ev('pressed');
    }

    /* ---- one step ---- */
    step() {
      if (this.phase !== 'play') return; const dt = DT, p = this.p, i = this.input; this.tick++; this.t = this.tick * dt; const x0 = p.x, y0 = p.y;
      const l = Math.hypot(i.x, i.y), k = l > 1 ? 1 / l : 1; p.moving = l > 0.08; if (p.moving) { p.ax = i.x / l; p.ay = i.y / l; if (Math.abs(p.ax) > 0.2) p.face = p.ax < 0 ? -1 : 1; }
      if (this.dashing) { const d = this.dashing; d.t = Math.min(1, d.t + dt / D.DASH.time); p.x = PN.lerp(d.x0, d.x, d.t); p.y = PN.lerp(d.y0, d.y, d.t); if (d.t >= 1) { this.dashing = null; if (this.who === 'girl') this.landed = true; } } else if (p.moving) { p.x = clamp(p.x + i.x * k * this.speed * dt, -D.YARD.w, D.YARD.w); p.y = clamp(p.y + i.y * k * this.speed * dt, -D.YARD.h, D.YARD.h); this.street.keep(p, D.PLAYER.r); }
      p.vx = (p.x - x0) / dt; p.vy = (p.y - y0) / dt; this.stepStood(dt);
      [this.cx, this.cy] = PN.camera3(p.x, p.y, this.view); p.inv = Math.max(0, p.inv - dt); for (const c in this.cd) this.cd[c] = Math.max(0, this.cd[c] - dt); if (this.trained('dash2') && !this.spareDash && this.cd.dash <= 0 && (this.spareT -= dt) <= 0) this.spareDash = 1; this.gainEnergy(D.ULT.idle * dt); if ((this.streakT -= dt) <= 0) this.streak = 0;
      this.sweep(); this.stepWaves(dt); this.rebuild(); this.stepToys(); if (!this.noPlace) this.stepPlace(1 / 60); this.stepLinks(); this.stepLamps(x0, y0, p.x, p.y); if (this.later.length) { const now = this.later.filter((q) => q.at <= this.t); if (now.length) { this.later = this.later.filter((q) => q.at > this.t); for (const q of now) q.run(); } } if (this.landed) { this.landed = false; this.landGirl(); } this.stepWeapons(dt); this.stepHands(); this.stepSpells(dt); this.stepPet(dt); this.stepChests(dt); this.stepGems(dt); if (this.whirl && (this.whirl.t += dt) >= D.VORTEX.time) { const w = this.whirl; this.whirl = null; this.endWhirl(w); } this.stepFoes(dt); this.stepHazards(dt);
      for (const b of this.bags) { b.t += dt; if (b.t > D.BAG.life || (b.t > 0.35 && Math.hypot(b.x - p.x, b.y - p.y) < this.reach)) { b.out = true; this.coins += b.n; this.ev('coin', { x: b.x, y: b.y, n: Math.round(b.n) }); } } this.bags = this.bags.filter((b) => !b.out);
      // Losing comes before winning, and both before a level
      if (p.hp <= 0) this.end('lost'); else if (!this.free && this.kingDown && this.mode !== 'endless') this.end('won'); else if (!this.calm && this.t >= this.restUntil && this.waiting) this.advance();
    }
    /* The endless run is over when she says so */
    settle() { if (this.mode !== 'endless' || !this.kings || this.phase === 'lost') return false; this.offer = null; this.end('settled'); return true; }
    /* What walking out now would pay: the purse, and the bags still lying about */
    get purse() { return Math.floor(this.coins + this.bags.reduce((a, b) => a + b.n, 0)); }
    end(how) { this.phase = how; if (how === 'won') this.waves = Math.max(7, this.wave); for (const b of this.bags) this.coins += b.n; this.bags.length = 0; this.coins = Math.floor(this.coins); this.ev(how); }
    /* The few numbers that must match when two nights were the same */
    digest() { let h = 17; const mix = (v) => { h = (Math.imul(h, 31) + Math.round(v * 100)) | 0; }; for (const e of this.foes) if (!e.dead) { mix(e.x); mix(e.y); mix(e.hp); } mix(this.p.x); mix(this.p.y); for (const c in this.cd) mix(this.cd[c]); return { t: +this.t.toFixed(3), hp: this.p.hp, kills: this.kills, energy: +this.energy.toFixed(3), score: this.score, level: this.level, foes: this.alive, hash: h }; }
  };
})();
