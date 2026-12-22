/* Photon states: free -> sucked -> held -> proj -> free again (the light you threw can be caught again). */
(function () {
  'use strict';
  const AB = globalThis.AB;

  AB.stepPhotons = function (S, w, s) {
    const C = S.cur, holding = C.down && S.state === 'play';
    const mR2 = S.magnetR * S.magnetR, oR = S.orbitR, cap = S.capacity, arr = S.photons;
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      let gone = false;
      if (p.cd > 0) p.cd -= s;
      if (p.state === 'held') {
        p.a += p.spin * s * 1.3;
        const k = Math.min(1, s * p.follow), ox = p.x, oy = p.y;
        p.x += (C.x + Math.cos(p.a) * (oR + p.off) - p.x) * k;
        p.y += (C.y + Math.sin(p.a) * (oR + p.off) - p.y) * k;
        p.vx = (p.x - ox) / s; p.vy = (p.y - oy) / s;
        continue;
      }
      if (p.state === 'sucked') {
        if (!holding) p.state = 'free';
        else {
          const dx = C.x - p.x, dy = C.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d * 4300 - dy / d * 2100) * s;
          p.vy += (dy / d * 4300 + dx / d * 2100) * s;
          const v = Math.hypot(p.vx, p.vy);
          if (v > 1150) { p.vx *= 1150 / v; p.vy *= 1150 / v; }
          p.x += p.vx * s; p.y += p.vy * s;
          if (d < oR + 18 && S.held < cap) {
            p.state = 'held'; p.a = Math.atan2(-dy, -dx);
            S.held++; S.colors[p.color]++;
            S.emit('catch', { n: S.held, color: p.color });
            if (S.held === cap) S.emit('full', {});
          }
          p.life -= s * 0.4;
          if (p.life <= 0) { arr[i] = arr[arr.length - 1]; arr.pop(); }
          continue;
        }
      }
      if (p.state === 'free') {
        const damp = Math.exp(-(p.stream ? 0.07 : 0.95) * w);
        p.vx *= damp; p.vy *= damp;
        p.x += p.vx * w; p.y += p.vy * w;
        p.life -= w;
        if (S.night && p.x * p.x + p.y * p.y > S.night.r * S.night.r) p.life -= w * 3;
        if (holding && p.color < 3 && !(p.cd > 0)) {
          const dx = C.x - p.x, dy = C.y - p.y;
          if (dx * dx + dy * dy < mR2) p.state = 'sucked';
        }
        gone = p.life <= 0 || Math.abs(p.x) > 900 || Math.abs(p.y) > 900;
      } else {
        gone = stepProjectile(S, p, w);
      }
      if (gone) { arr[i] = arr[arr.length - 1]; arr.pop(); }
    }
  };

  function stepProjectile(S, p, w) {
    p.pt -= w;
    if (p.homing) {
      p.re -= w;
      if (!p.target || p.target.dead || p.re <= 0) {
        p.re = 0.13;
        let best = null, bd = 1e9;
        for (const e of S.foes) {
          if (e.dead || e.enter > 0) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y) + S.rng() * 200;
          if (d < bd) { bd = d; best = e; }
        }
        p.target = best;
      }
      if (p.target) {
        const a = Math.atan2(p.vy, p.vx), want = Math.atan2(p.target.y - p.y, p.target.x - p.x);
        const b = a + AB.clamp(AB.wrapAngle(want - a), -6.4 * w, 6.4 * w), v = Math.max(460, Math.hypot(p.vx, p.vy));
        p.vx = Math.cos(b) * v; p.vy = Math.sin(b) * v;
      }
    }
    p.x += p.vx * w; p.y += p.vy * w;
    // Thrown light soaks into the glass it passes over
    p.dep -= w;
    if (p.dep <= 0) { p.dep = 99; S.lightPane(S.win.paneAt(p.x, p.y), p.color, 0.02); }

    if (!p.bounced) for (const m of S.mirrors) {
      const ux = Math.cos(m.a), uy = Math.sin(m.a), rx = p.x - m.x, ry = p.y - m.y;
      const along = rx * ux + ry * uy, perp = -rx * uy + ry * ux;
      if (Math.abs(along) < m.len / 2 && Math.abs(perp) < 11) {
        const nx = -uy, ny = ux, vn = p.vx * nx + p.vy * ny;
        p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny;
        const side = vn > 0 ? -12 : 12;
        p.x += nx * side; p.y += ny * side;
        p.bounced = true; p.dmg += 0.8 + S.up.mirror; p.pt = Math.max(p.pt, 0.6); p.hit = null;
        S.emit('bounce', { x: p.x, y: p.y });
        break;
      }
    }
    for (const c of S.cores) if (!c.dead && Math.hypot(c.x - p.x, c.y - p.y) < c.r + 6) { S.detonate(c); return true; }
    for (const e of S.foes) {
      if (e.dead || e === p.hit) continue;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
      if (d > e.r + 46) continue;
      if (e.plates && !p.homing && d < e.r + 34 && d > e.r + 8) {
        const a = Math.atan2(dy, dx);
        if (e.plates.some((q) => Math.abs(AB.wrapAngle(a - e.rot - q)) < 0.55)) { S.ricochet(p, e); e.plateFlash = 1; S.emit('bounce', { x: p.x, y: p.y }); return false; }
      }
      if (e.clasps && AB.hitClasp(S, e, p)) return p.pierce-- <= 0;
      if (d > e.r + 5) continue;
      if (e.clasps && e.clasps.some((c) => c.hp > 0)) {
        if (e.sayCd <= 0) { e.sayCd = 1.6; S.emit('clasp', { x: e.x, y: e.y - e.r - 40 }); }
        S.ricochet(p, e); return false;
      }
      p.hit = e;
      S.damage(e, p.dmg, p.vx * 0.3, p.vy * 0.3, p);
      if (p.state !== 'proj') return false;           // it was turned aside by a shield
      S.emit('spark', { x: p.x, y: p.y, color: p.color });
      if (p.pierce-- <= 0) return true;
      break;
    }
    if (p.pt <= 0) {
      if (p.color === 3) return true;
      p.state = 'free'; p.life = 3.2; p.vx *= 0.3; p.vy *= 0.3;
    }
    return Math.abs(p.x) > 900 || Math.abs(p.y) > 900;
  }
})();
