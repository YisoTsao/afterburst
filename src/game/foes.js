/* Foe behaviour: walkers head for the reactor, moths eat lit glass, three bosses. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;

  AB.stepFoes = function (S, w, dt) {
    const C = S.cur, holding = C.down;
    for (const e of S.foes) {
      if (e.dead) continue;
      const f = AB.FOES[e.type];
      e.age += w;
      e.flash = Math.max(0, e.flash - dt * 6);
      e.grazeCd = Math.max(0, e.grazeCd - dt);
      e.sayCd = Math.max(0, e.sayCd - dt);
      e.ringCd = Math.max(0, e.ringCd - dt);
      const d = Math.hypot(e.x, e.y) || 1, tx = -e.x / d, ty = -e.y / d;
      let gx = tx * e.speed, gy = ty * e.speed;

      if (e.type === 'moth') [gx, gy] = mothGoal(S, e, w);
      else if (e.type === 'queen') [gx, gy] = queenGoal(S, e, w, dt);
      else if (e.type === 'prism') [gx, gy] = prismGoal(S, e, w, dt);
      else if (e.type === 'eclipse') eclipseTick(S, e, w, dt);
      else {
        const wob = Math.sin(e.age * 2.1 + e.seed) * (e.type === 'needle' ? 0 : 12);
        gx += -ty * wob; gy += tx * wob;
      }
      if (e.surge > 0) { e.surge -= w; gx *= 5; gy *= 5; }
      const b = Math.min(1, w * 2.6);
      e.vx += (gx - e.vx) * b; e.vy += (gy - e.vy) * b;

      if (holding) {
        const px = C.x - e.x, py = C.y - e.y, pd = Math.hypot(px, py) || 1;
        // Suction drags foes too: that is the price of gathering
        if (!f.boss && pd < 185) { const k = 250 * (1 - pd / 185) * Math.min(1, pd / 60) * w; e.vx += px / pd * k; e.vy += py / pd * k; }
        if (S.held > 6 && S.breakCd <= 0 && pd < e.r + 11 && !e.enter) S.breakRing(e);
        else if (pd < e.r + 56 && pd > e.r + 11 && e.grazeCd <= 0 && S.vel.speed > 140) {
          e.grazeCd = 0.7; S.stats.grazes++;
          S.burst(e.x, e.y, 5 + S.up.graze * 5, e.color, 80, 220, 5);
          S.addScore(25 * (1 + S.up.graze), e.x, e.y - e.r - 8, true);
          if (S.chain) S.comboT = Math.min(S.comboWindow, S.comboT + 0.6);
          S.emit('graze', { x: e.x, y: e.y, r: e.r });
        }
        if (S.up.thorn && S.held > 8 && e.ringCd <= 0 && Math.abs(pd - S.orbitR) < e.r + 14) {
          e.ringCd = 0.4;
          S.damage(e, 0.8 * S.up.thorn, -px * 2, -py * 2, null);
          S.emit('spark', { x: e.x, y: e.y, color: 0 });
          if (e.dead) continue;
        }
      }
      e.x += e.vx * w; e.y += e.vy * w;
      if (!(e.eat > 0)) e.a += AB.wrapAngle(Math.atan2(e.vy, e.vx) - e.a) * Math.min(1, w * 9);
      if (e.enter > 0 && Math.hypot(e.x, e.y) < 455) e.enter = 0;
      if (S.night && !f.boss && Math.hypot(e.x, e.y) > S.night.r && S.night.phase) {
        e.hp -= w * 0.35; e.burn = 1;
        if (e.hp <= 0) { S.kill(e, e.color); continue; }
      } else e.burn = 0;
      if (Math.hypot(e.x, e.y) < 50 + e.r * 0.35) S.hitReactor(e);
    }
  };

  function litPane(S, near) {
    let best = null, bd = 1e9;
    for (const p of S.win.panes) {
      if (!p.on || p.locked || p.eater && !p.eater.dead && p.eater !== near) continue;
      const d = Math.hypot(p.cx - near.x, p.cy - near.y) + S.rng() * 160;
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  function mothGoal(S, e, w) {
    if (e.eat > 0) {
      e.eat -= w;
      if (e.eat <= 0) {
        e.eat = 0;
        if (S.win.darken(e.pane)) S.emit('eaten', { pane: e.pane });
        e.pane.eater = null; e.pane = null;
      }
      return [0, 0];
    }
    if (e.pane && (!e.pane.on || e.pane.locked)) { if (e.pane.eater === e) e.pane.eater = null; e.pane = null; }
    if (!e.pane) { e.pane = litPane(S, e); if (e.pane) e.pane.eater = e; }
    if (e.pane) {
      const dx = e.pane.cx - e.x, dy = e.pane.cy - e.y, d = Math.hypot(dx, dy) || 1;
      if (d < 12) { e.eat = 2.8; S.emit('nibble', { pane: e.pane }); return [0, 0]; }
      const flit = Math.sin(e.age * 5 + e.seed) * 45;
      return [dx / d * e.speed - dy / d * flit, dy / d * e.speed + dx / d * flit];
    }
    // Nothing to eat: circle the window, then fall on the reactor
    const a = Math.atan2(e.y, e.x), r = Math.hypot(e.x, e.y), inward = e.age > 14 ? 1 : (r - 200) / 60;
    return [-Math.sin(a) * e.speed - Math.cos(a) * e.speed * AB.clamp(inward, -1, 1), Math.cos(a) * e.speed - Math.sin(a) * e.speed * AB.clamp(inward, -1, 1)];
  }

  /* Moth Queen: circles, lands on lit glass and devours it. Landed = double damage. */
  function queenGoal(S, e, w) {
    e.t1 -= w; e.t2 -= w;
    if (e.t2 <= 0) {
      e.t2 = e.hp < e.maxHp / 2 ? 6 : 8.5;
      for (let i = 0; i < 2; i++) { const m = S.dir.put('moth', e.x + (i ? 30 : -30), e.y, S.rng.int(3)); m.age = 1; }
      S.emit('summon', { x: e.x, y: e.y });
    }
    if (e.eat > 0) {
      e.eat -= w;
      if (e.eat <= 0) {
        e.eat = 0; e.t1 = e.hp < e.maxHp / 2 ? 2.2 : 3.6;
        let ate = 0;
        for (const p of S.win.panes) if (Math.hypot(p.cx - e.pane.cx, p.cy - e.pane.cy) < 95 && S.win.darken(p)) { ate++; S.emit('eaten', { pane: p }); }
        if (ate) e.hp = Math.min(e.maxHp, e.hp + ate * 3);
        e.pane = null;
      }
      return [0, 0];
    }
    if (e.t1 <= 0) {
      if (!e.pane || !e.pane.on) e.pane = litPane(S, e) || S.rng.pick(S.win.panes.filter((p) => p.ring > 0));
      const dx = e.pane.cx - e.x, dy = e.pane.cy - e.y, d = Math.hypot(dx, dy) || 1;
      if (d < 14) { e.eat = 3.2; S.emit('nibble', { pane: e.pane, big: true }); return [0, 0]; }
      return [dx / d * e.speed * 2, dy / d * e.speed * 2];
    }
    const a = Math.atan2(e.y, e.x) + 0.35, tx = Math.cos(a) * 265 - e.x, ty = Math.sin(a) * 265 - e.y, d = Math.hypot(tx, ty) || 1;
    return [tx / d * e.speed * 1.4, ty / d * e.speed * 1.4];
  }

  /* Kaleidoscope: three spinning mirror plates; fires needle fans at the reactor. */
  function prismGoal(S, e, w) {
    const rage = e.hp < e.maxHp / 2;
    e.rot += w * (rage ? 1.35 : 0.8);
    e.plateFlash = Math.max(0, (e.plateFlash || 0) - w * 5);
    e.t1 -= w;
    e.aim = e.t1 < 1.1 ? 1 - Math.max(0, e.t1) / 1.1 : 0;
    if (e.t1 <= 0) {
      e.t1 = rage ? 5.2 : 7;
      const n = rage ? 5 : 3, a = Math.atan2(-e.y, -e.x);
      for (let i = 0; i < n; i++) {
        const b = a + (i - (n - 1) / 2) * 0.42;
        const m = S.dir.put('needle', e.x + Math.cos(b) * 62, e.y + Math.sin(b) * 62, S.rng.int(3));
        m.vx = Math.cos(b) * 170; m.vy = Math.sin(b) * 170; m.a = b;
      }
      S.emit('summon', { x: e.x, y: e.y });
    }
    const a = Math.atan2(e.y, e.x) + 0.3, tx = Math.cos(a) * 235 - e.x, ty = Math.sin(a) * 235 - e.y, d = Math.hypot(tx, ty) || 1;
    return [tx / d * e.speed * 1.6, ty / d * e.speed * 1.6];
  }

  /* Eclipse: grinds towards the reactor. Break both clasps before the heart can be hurt. */
  function eclipseTick(S, e, w, dt) {
    e.rot += w * 0.55;
    e.t1 -= w; e.t2 -= dt;
    if (e.t1 <= 0) { e.t1 = 3.4; const a = Math.atan2(-e.y, -e.x) + S.rng.range(-1.2, 1.2); S.dir.put('needle', e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, S.rng.int(3)); }
    if (e.t2 <= 0) { e.t2 = 15; e.surge = 1.6; S.emit('surge', { x: e.x, y: e.y }); }
  }
  AB.claspPos = (e, c) => [e.x + Math.cos(e.rot + c.a) * (e.r + 14), e.y + Math.sin(e.rot + c.a) * (e.r + 14)];
  AB.hitClasp = function (S, e, p) {
    for (const c of e.clasps) {
      if (c.hp <= 0) continue;
      const [x, y] = AB.claspPos(e, c);
      if (Math.hypot(x - p.x, y - p.y) > 30 || p.hit === c) continue;
      p.hit = c; c.hp -= p.dmg; c.flash = 1;
      S.emit('spark', { x: p.x, y: p.y, color: p.color });
      if (S.chain) S.comboT = Math.max(S.comboT, 1.6);
      if (c.hp <= 0) {
        S.addChain(3); S.addScore(1500, x, y - 30, true);
        S.burst(x, y, 40, S.rng.int(3), 80, 380, 6);
        S.emit('claspdown', { x, y, left: e.clasps.filter((q) => q.hp > 0).length });
      }
      return true;
    }
    return false;
  };
})();
