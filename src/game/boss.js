/* How the great Nian fights. Which moves come when is in data/bosses.js. Same rules as sim.js: no DOM, and every
   random choice comes from the night's own generator. These are methods of PN.Sim.
   Every move is announced on the ground before it hurts, can be outrun, and can be dashed through. */
(function () {
  'use strict';
  const PN = globalThis.PN, { clamp, TAU } = PN, HALF = PN.HALF, B = PN.BOSS;
  const ARMOUR = 3, ARMOUR_TIME = 20;
  /* What her own hand set off. Only this cracks the golden shell. */
  const BY_HAND = { string: 1, dash: 1, vortex: 1, collapse: 1, ult: 1, relic: 1 };
  const LEAP = 1.25, LEAP_R = 130, RUSH = 620, AIM = 0.95, AIM_NEXT = 0.6;
  const RAIN_R = 72, RAIN_FUSE = 1.05, CROSS_L = 640, CROSS_W = 66, CROSS_FUSE = 1.1;
  const SHOCK_V = 285, SHOCK_MAX = 470, SHOCK_W = 13, GAP = 0.42;
  const BEAM = PN.BEAM = { L: 440, W: 27, warm: 1, turn: 1.12, time: 2.7 }, PULL = PN.PULL = { R: 470, v: 160, time: 2.3, bite: 165 };
  const turnTo = (a, b) => { const d = (a - b) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };

  Object.defineProperties(PN.Sim.prototype, Object.getOwnPropertyDescriptors({
    get acts() { const s = this.stage; return s.acts || PN.ACTS[s.endless ? PN.ACTS_ENDLESS[(this.round - 1) % 4] : s.id]; },
    get bossHit() { return B.hit * PN.foeHit(this.boss ? this.boss.lv : this.foeLevel); },
    callBoss() {
      const [x, y] = this.edge(), hp = PN.FOES.boss.hp * this.stage.boss * (1 + (this.round - 1) * 0.9); this.bossSent = true; this.zones.length = 0;
      const e = this.boss = this.spawn('boss', x, y, { hp, top: hp, mode: 'roam', mt: 1.6, turn: 0, act: 1, chain: 0, guard: 0, left: 0, beam: null, move: '', segs: [] }); for (let i = 0; i < 7; i++) e.segs.push({ x, y }); this.ev('boss', {});
    },
    bossDown(e) { this.boss = null; this.zones.length = this.blobs.length = 0; this.ev('bossdown', { x: e.x, y: e.y, segs: e.segs }); this.drop('peach', e.x, e.y, 50); for (let i = 0; i < 8; i++) this.drop('coin', e.x + this.rng.range(-80, 80), e.y + this.rng.range(-80, 80), 20); },

    /* How much of a blow gets through */
    shell(e, src) {
      if (e.guard > 0) return 0; if (!e.armour) return e.mode === 'dizzy' ? B.open : B.hide;
      if (BY_HAND[src] && this.t - e.crackAt > 0.7) { e.crackAt = this.t; e.armour--; this.ev('shellhit', { x: e.x, y: e.y, left: e.armour }); if (!e.armour) { this.ev('shellbreak', { x: e.x, y: e.y }); this.tire(e, 4); return 1; } } return 0.12;
    },
    /* The next act, once its health is low enough. It stops there however hard the blow was, throws the crowd
       back, leaves a peach, and opens with the move that names the act. */
    nextAct(e) {
      const at = e.top * B.at[e.act - 1]; if (e.act >= this.acts.length || e.hp > at) return false;
      e.hp = at; e.act++; e.guard = B.shift; e.mode = 'shift'; e.mt = B.shift; e.turn = 0; e.chain = B.chain[e.act - 1]; e.beam = null; e.air = 0; e.armour = 0; e.vx = e.vy = 0; this.zones.length = 0;
      const trick = this.stage.endless ? ['ring', 'douse', 'gold', 'spiral'][(this.round - 1) % 4] : this.stage.trick, kind = e.act === 2 && trick ? trick : 'last'; if (kind === 'gold') { e.armour = ARMOUR; e.armourT = ARMOUR_TIME; e.crackAt = -9; }
      for (const q of this.around(e.x, e.y, 250)) if (q.r < 40) { const dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy) || 1; q.kx = dx / d * 520; q.ky = dy / d * 520; q.stun = Math.max(q.stun, 0.8); }
      this.drop('peach', e.x, e.y, 25); this.ev('rage', { x: e.x, y: e.y, kind, act: e.act }); return true;
    },
    /* Out of breath: it stands still, sees stars and takes far more. This is when to hit it. */
    tire(e, s) { e.beam = null; e.left = 0; e.chain = B.chain[e.act - 1]; this.dizzy(e, s); },
    /* A move is over. In the last act it may go straight into another. */
    spent(e, k) { e.beam = null; if (e.chain > 0) { e.chain--; e.mode = 'roam'; e.mt = 0.3; } else this.tire(e, B.tired[e.act - 1] * (k || 1)); },

    begin(e) {
      const list = this.acts[Math.min(e.act, this.acts.length) - 1], [move, n] = list[e.turn++ % list.length].split(':'); e.left = +n || 1; e.shot = 0; e.move = move; e.count = e.left;
      this.ev('move', { x: e.x, y: e.y, move, n: e.left });
      if (move === 'charge') this.aim(e, AIM); else if (move === 'slam') this.leapAt(e); else {
        e.mode = move; e.spin = this.rng() * TAU; e.mt = { roar: 0.9, douse: 1.1, ring: 0.9, spiral: 4.1, rain: 0.5, cross: 0.35, sweep: BEAM.warm + BEAM.time, pull: PULL.time }[move]; this.ev(move, { x: e.x, y: e.y, boss: true });
        if (move === 'sweep') this.breathe(e); if (move === 'rain') e.left = 7 + e.act * 3; if (move === 'pull') this.zones.push({ k: 'disc', x: e.x, y: e.y, r: PULL.bite, t: 0, dur: PULL.time, bite: true });
      }
    },
    aim(e, s) { const p = this.p, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; e.mode = 'aim'; e.mt = e.aimT = s; e.ax = dx / d; e.ay = dy / d; this.ev('aim', { x: e.x, y: e.y, boss: true }); },
    leapAt(e) { const p = this.p; e.mode = 'slam'; e.mt = LEAP; e.sx = e.x; e.sy = e.y; e.tx = clamp(p.x + p.vx * 0.45, -HALF, HALF); e.ty = clamp(p.y + p.vy * 0.45, -HALF, HALF); this.ev('slam', { x: e.x, y: e.y, boss: true }); },
    breathe(e) { const p = this.p, dir = this.rng() < 0.5 ? 1 : -1; e.mode = 'sweep'; e.mt = BEAM.warm + BEAM.time; e.beam = { a: Math.atan2(p.y - e.y, p.x - e.x) - dir * 0.95, dir, on: false, u: 0 }; },
    spit(e, a, v) { const x = e.x + Math.cos(a) * 44, y = e.y - 14 + Math.sin(a) * 40; this.blobs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, hit: this.bossHit * 0.8 }); },

    stepBoss(e, dt) {
      const p = this.p, dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; let vx = 0, vy = 0, k = 3; e.mt -= dt; if (e.guard > 0) e.guard -= dt;
      switch (e.mode) {
        case 'roam': {
          const s = Math.sin(e.age * 1.7) * 0.7, c = Math.cos(s), n = Math.sin(s), v = e.speed * (1 + 0.12 * (e.act - 1)); vx = (dx * c - dy * n) / d * v; vy = (dx * n + dy * c) / d * v; if (e.mt < 0) this.begin(e); break;
        }
        case 'shift': if (e.mt < 0) this.begin(e); break;
        case 'dizzy': if (e.mt < 0) { e.mode = 'roam'; e.mt = B.wait[e.act - 1]; } break;
        case 'aim': if (e.mt < 0) { e.mode = 'rush'; e.mt = 0.95; this.ev('rush', { x: e.x, y: e.y }); } break;
        case 'rush':
          vx = e.ax * RUSH; vy = e.ay * RUSH; k = 14;
          // Leading it into a wall ends the whole string of charges, and hurts it most
          if ((Math.abs(e.x) >= HALF - 2 || Math.abs(e.y) >= HALF - 2) && e.mt < 0.8) { this.ev('wall', { x: e.x, y: e.y }); this.tire(e, 3.4); } else if (e.mt < 0) { if (--e.left > 0) this.aim(e, AIM_NEXT); else this.spent(e, 0.8); } break;
        case 'slam': {
          const u = clamp(1 - e.mt / LEAP, 0, 1); e.air = Math.sin(u * Math.PI); e.x = PN.lerp(e.sx, e.tx, u); e.y = PN.lerp(e.sy, e.ty, u);
          if (e.mt < 0) { e.air = 0; this.ev('land', { x: e.x, y: e.y, r: LEAP_R }); if (Math.hypot(p.x - e.x, p.y - e.y) < LEAP_R) this.hurt(this.bossHit * 1.4, 'slam'); if (e.act > 1) this.shock(e); if (--e.left > 0) this.leapAt(e); else this.spent(e); } break;
        }
        case 'roar': if (e.mt < 0) { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; this.spawn('quick', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, { stun: 0.6 }); } this.sent -= 26; this.spent(e, 0.8); } break;
        case 'ring': if (e.mt < 0) { if (e.shot >= e.left) { this.spent(e); break; } const gap = e.spin += 1.3 + this.rng() * 2, n = 26; for (let i = 0; i < n; i++) this.spit(e, gap + 0.5 + i / (n - 1) * (TAU - 1), 172); e.shot++; e.mt = e.shot < e.left ? 0.8 : 0.7; this.ev('spray', { x: e.x, y: e.y }); } break;
        case 'spiral': { const arms = e.count > 1 ? e.count : 2; if (e.mt < 3.2) { e.shot += dt * (arms > 2 ? 11 : 14); while (e.shot >= 1) { e.shot--; e.spin += 0.23; for (let i = 0; i < arms; i++) this.spit(e, e.spin + i / arms * TAU, 158); } } if (e.mt < 0) this.spent(e); break; }
        case 'douse':
          if (e.mt < 0) { const g = this.goal; if (g && g.lamps && !g.done) for (const q of g.lamps) if (q.fuel > 0) { q.fuel = 0; this.ev('lampout', { x: q.x, y: q.y }); } for (let w = 0; w < e.act - 1; w++) for (let i = 0; i < 18; i++) this.spit(e, (i + w * 0.5) / 18 * TAU, 140 + w * 55); this.ev('spray', { x: e.x, y: e.y, wind: true }); this.spent(e); } break;
        // Lanterns come down: one where she is heading, the next somewhere around her
        case 'rain': if (e.mt < 0) { if (e.left-- <= 0) { this.spent(e); break; } e.mt = 0.24; const own = e.left % 2, a = this.rng() * TAU, q = own ? 0 : 70 + this.rng() * 170; this.zones.push({ k: 'disc', x: clamp(p.x + p.vx * (own ? 0.55 : 0.2) + Math.cos(a) * q, -HALF, HALF), y: clamp(p.y + p.vy * (own ? 0.55 : 0.2) + Math.sin(a) * q, -HALF, HALF), r: RAIN_R, t: 0, dur: RAIN_FUSE }); } break;
        // The ground splits along four lines, the first of them at her; then along the four between
        case 'cross': if (e.mt < 0) { if (e.shot >= e.left + 1) { this.spent(e); break; } const a0 = e.shot % 2 ? e.spin + Math.PI / 4 : (e.spin = Math.atan2(dy, dx)); for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2; this.zones.push({ k: 'lane', x: e.x, y: e.y, ax: Math.cos(a), ay: Math.sin(a), L: CROSS_L, w: CROSS_W, t: 0, dur: CROSS_FUSE }); } e.shot++; e.mt = e.shot > e.left ? CROSS_FUSE : 0.75; this.ev('crackle', { x: e.x, y: e.y }); } break;
        case 'sweep': {
          const b = e.beam; b.u = clamp(1 - (e.mt - BEAM.time) / BEAM.warm, 0, 1);
          if (e.mt < BEAM.time) { if (!b.on) { b.on = true; this.ev('breath', { x: e.x, y: e.y }); } b.a += b.dir * BEAM.turn * dt; e.face = Math.sign(Math.cos(b.a)) || 1; if (this.inBeam(e, p.x, p.y, 8)) this.hurt(this.bossHit * 1.1, 'beam'); }
          if (e.mt < 0) { if (--e.left > 0) this.breathe(e); else this.spent(e); } break;
        }
        case 'pull': {
          // It breathes in. Running straight away wins slowly, a dash wins at once
          if (d < PULL.R && this.dashT <= 0 && this.ultT <= 0 && this.state === 'play') { const v = Math.min(d, PULL.v * dt); p.x -= dx / d * v; p.y -= dy / d * v; }
          for (const q of this.around(e.x, e.y, 330)) if (q.r < 40) { const ex = e.x - q.x, ey = e.y - q.y, l = Math.hypot(ex, ey) || 1; if (l > 70) { q.x += ex / l * 120 * dt; q.y += ey / l * 120 * dt; } }
          if (e.mt < 0) { this.shock(e); this.spent(e); } break;
        }
      }
      if (e.armour && (e.armourT -= dt) <= 0) { e.armour = 0; this.ev('shellbreak', { x: e.x, y: e.y }); }
      this.stepZones(dt); if (this.boss !== e) return;
      e.vx += (vx - e.vx) * Math.min(1, dt * k); e.vy += (vy - e.vy) * Math.min(1, dt * k); if (Math.abs(e.vx) > 8) e.face = Math.sign(e.vx); else if (e.mode === 'aim') e.face = Math.sign(e.ax) || 1;
      e.x = clamp(e.x + e.vx * dt, -HALF, HALF); e.y = clamp(e.y + e.vy * dt, -HALF, HALF);
      let q = e; for (const s of e.segs) { const sx = s.x - q.x, sy = s.y - q.y, sd = Math.hypot(sx, sy) || 1, g = q === e ? 46 : 34; if (sd > g) { s.x = q.x + sx / sd * g; s.y = q.y + sy / sd * g; } q = s; }
    },

    /* ---- marks on the ground that go off ----
       disc: all of it at once. lane: a strip from (x, y) along (ax, ay). shock: a ring running outward with two gaps */
    shock(e) { this.zones.push({ k: 'shock', x: e.x, y: e.y, R: 70, gap: this.rng() * TAU, t: 0, dur: (SHOCK_MAX - 70) / SHOCK_V }); this.ev('shock', { x: e.x, y: e.y }); },
    stepZones(dt) {
      const p = this.p, Z = this.zones; let n = 0;
      for (const z of Z) {
        z.t += dt;
        if (z.k === 'shock') { z.R += SHOCK_V * dt; if (this.inZone(z, p.x, p.y, 0)) this.hurt(this.bossHit, 'shock'); if (z.t < z.dur) Z[n++] = z; continue; }
        if (z.t < z.dur) { Z[n++] = z; continue; }
        if (this.inZone(z, p.x, p.y, 0)) this.hurt(this.bossHit * (z.bite ? 1.6 : 1), z.k);
        if (z.k === 'disc') this.ev('strike', { x: z.x, y: z.y, r: z.r, bite: !!z.bite }); else this.ev('split', { x: z.x, y: z.y, ax: z.ax, ay: z.ay, L: z.L, w: z.w });
      }
      Z.length = n;
    },
    inZone(z, x, y, pad) {
      const dx = x - z.x, dy = y - z.y; if (z.k === 'disc') return dx * dx + dy * dy < (z.r + pad) * (z.r + pad);
      if (z.k === 'lane') { const u = dx * z.ax + dy * z.ay; return u > -10 && u < z.L + pad && Math.abs(dy * z.ax - dx * z.ay) < z.w / 2 + pad; }
      const d = Math.hypot(dx, dy); if (Math.abs(d - z.R) > SHOCK_W + pad) return false; const a = Math.atan2(dy, dx); return Math.abs(turnTo(a, z.gap)) > GAP && Math.abs(turnTo(a, z.gap + Math.PI)) > GAP;
    },
    inBeam(e, x, y, pad) { const c = Math.cos(e.beam.a), s = Math.sin(e.beam.a), dx = x - e.x, dy = y - e.y, u = dx * c + dy * s; return u > 0 && u < BEAM.L + pad && Math.abs(dy * c - dx * s) < BEAM.W + pad; },
    /* How dangerous a spot is about to be, for the bots: 0 is safe, 1 will hurt */
    danger(x, y) {
      const e = this.boss; let s = 0; for (const z of this.zones) if (z.k === 'shock' ? this.inZone(z, x, y, 26) : this.inZone(z, x, y, 14)) s++;
      for (const b of this.blobs) { const dx = b.x + b.vx * 0.3 - x, dy = b.y + b.vy * 0.3 - y; if (dx * dx + dy * dy < 1600) s += 0.7; }
      if (!e) return s; if (e.mode === 'aim' || e.mode === 'rush') { const dx = x - e.x, dy = y - e.y, u = dx * e.ax + dy * e.ay; if (u > -40 && u < 640 && Math.abs(dy * e.ax - dx * e.ay) < 72) s++; } else if (e.mode === 'slam') { if (Math.hypot(x - e.tx, y - e.ty) < LEAP_R + 15) s++; } else if (e.beam && this.inBeam(e, x, y, 30)) s += 1.5;
      if (e.mode !== 'dizzy' && Math.hypot(x - e.x, y - e.y) < 95) s += 0.8; return s;
    }
  }));
})();
