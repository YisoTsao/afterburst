/* Decoration for V2, and nothing but decoration: it listens to the rules' events and has its own source of
   chance, so switching it off or thinning it out can never change a night. */
(function () {
  'use strict';
  const PN = globalThis.PN;
  /* The most loose pieces, by how many beasts are on the screen: up to 100, 300, 600, 1,000, and beyond */
  const CAPS = PN.FXCAPS = [100, 75, 50, 30, 15], EDGE = [100, 300, 600, 1000], BLASTS = 3, NUMS = 12, MERGE = 0.2;
  const PAPER = ['red', 'red', 'gold', 'cream'];
  PN.Fx2 = class {
    constructor() { this.r = PN.makeRng(99); this.drop = 0; this.calm = false; this.numbers = true; this.good = this.bad = 0; this.clear(); }
    clear() { this.bits = []; this.blasts = []; this.nums = []; this.ghosts = []; this.lanes = []; this.waves = []; this.fallen = []; this.shake = 0; this.crowd = 0; this.red = 0; }
    get tier() { let i = 0; while (i < 4 && this.crowd > EDGE[i]) i++; return Math.min(4, i + this.drop); }
    get cap() { return this.calm ? Math.min(20, CAPS[this.tier]) : CAPS[this.tier]; }
    /* Two seconds under 45 frames thins the decoration; five over 55 bring one step back */
    pace(fps, dt) { this.bad = fps < 45 ? this.bad + dt : 0; this.good = fps > 55 ? this.good + dt : 0; if (this.bad > 2 && this.drop < 4) { this.drop++; this.bad = 0; } if (this.good > 5 && this.drop > 0) { this.drop--; this.good = 0; } }
    bit(k, x, y, v, up, life, size) { if (this.bits.length >= this.cap) return; const a = this.r() * PN.TAU, s = v * (0.4 + this.r() * 0.6); this.bits.push({ k, x, y, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: up * (0.5 + this.r() * 0.5), a: this.r() * 6, va: (this.r() - 0.5) * 16, t: 0, life: life * (0.7 + this.r() * 0.5), size: size || 1 }); }
    spray(n, x, y, v) { for (let i = 0; i < n; i++) this.bit(PAPER[(this.r() * 4) | 0], x, y, v, 90, 0.5); }
    number(x, y, n, rank, look) {
      if (!this.numbers) return; const kx = Math.floor(x / 64), ky = Math.floor(y / 64);
      for (const q of this.nums) if (q.kx === kx && q.ky === ky && q.t < MERGE && q.look !== 'hurt' && look !== 'hurt') { q.n += n; if (rank > q.rank) { q.rank = rank; q.look = look; } return; }
      if (this.nums.length >= NUMS) { let w = -1; for (let i = 0; i < this.nums.length; i++) if (this.nums[i].rank < rank && (w < 0 || this.nums[i].t > this.nums[w].t)) w = i; if (w < 0) return; this.nums.splice(w, 1); }
      this.nums.push({ kx, ky, x, y, n, rank, look, t: 0 });
    }
    handle(e, S) {
      switch (e.t) {
        case 'hit': if (!e.soft) this.number(e.x, e.y, e.n, e.big ? 1 : 0, e.big ? 'big' : 'plain'); break;
        case 'hurt': this.number(e.x, e.y - 34, e.n, 3, 'hurt'); this.red = 0.35; if (!this.calm) this.shake = 0.16; break;
        case 'kill': if (this.fallen.length < 40) this.fallen.push({ x: e.x, y: e.y, type: e.type, id: e.id, t: 0 }); if (e.type === 'elite') this.spray(6, e.x, e.y, 90); else this.bit(PAPER[(this.r() * 4) | 0], e.x, e.y, 60, 80, 0.4); break;
        case 'burst': if (this.blasts.length < BLASTS) this.blasts.push({ x: e.x, y: e.y, r: e.r, t: 0, life: e.small ? 0.2 : 0.32, a: this.r() * 6 }); this.spray(e.small ? 2 : 7, e.x, e.y, 130); break;
        case 'singe': this.bit('ember', e.x, e.y, 30, 60, 0.3); break;
        case 'stick': if (e.kind !== 'frag') this.bit('cream', e.x, e.y, 50, 50, 0.22, 0.7); break;
        case 'dash': for (let i = 0; i < 4; i++) this.ghosts.push({ x: PN.lerp(e.x, e.x1, i / 4), y: PN.lerp(e.y, e.y1, i / 4), t: -i * 0.03 }); break;
        case 'cannon': this.lanes.push({ x: e.x, y: e.y, a: e.a, t: 0 }); for (let i = 0; i < 8; i++) this.spray(1, e.x + Math.cos(e.a) * i * 28, e.y + Math.sin(e.a) * i * 28, 90); if (!this.calm) this.shake = 0.12; break;
        case 'ult': this.waves.push({ x: e.x, y: e.y, r: e.r, id: e.id, t: 0 }); this.spray(24, e.x, e.y, 220); if (!this.calm) this.shake = 0.22; break;
        case 'coin': case 'heal': break;
      }
    }
    step(dt) {
      const go = (list, life) => { let n = 0; for (const q of list) { q.t += dt; if (q.t < (q.life || life)) list[n++] = q; } list.length = n; };
      for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - dt * 3; b.vy *= 1 - dt * 3; b.vz -= 340 * dt; b.z = Math.max(0, b.z + b.vz * dt); b.a += b.va * dt; } const cap = this.cap; if (this.bits.length > cap) this.bits.splice(0, this.bits.length - cap);
      go(this.bits); go(this.blasts); go(this.nums, 0.6); go(this.ghosts, 0.2); go(this.lanes, 0.25); go(this.waves, 0.35); go(this.fallen, 0.16); this.shake = Math.max(0, this.shake - dt); this.red = Math.max(0, this.red - dt);
    }
    get live() { return this.bits.length + this.blasts.length + this.nums.length + this.ghosts.length + this.lanes.length + this.waves.length + this.fallen.length; }
  };
})();
