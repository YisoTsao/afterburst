/* Works out the lamp triangles of every level's layout and prints them for SAFE in src/v3/scenes.js:  node tests/scenes.make.js
   Eight for each, as far apart as can be, every one of them good by the rules' own test. */
'use strict';
const PN = require('./v3load.js'), D = PN.D3, out = {};
for (const map in D.SCENES) for (const s of D.SCENES[map]) {
  if (!s.n) continue; const S = new PN.Sim3({ map, tier: s.n, empty: true }), r = PN.makeRng(7), all = [];
  for (let i = 0; i < 60000 && all.length < 260; i++) { const cx = (r() - 0.5) * 1600, cy = (r() - 0.5) * 1000, z = r() * PN.TAU, q = [0, 1, 2].map((j) => { const b = z + j * PN.TAU / 3 + (r() - 0.5) * 0.8, R = 110 + r() * 70; return { x: Math.round((cx + Math.cos(b) * R) / 10) * 10, y: Math.round((cy + Math.sin(b) * R) / 10) * 10 }; }); if (S.goodLamps(q, q[0]) && Math.abs(cx) < 820) all.push({ q, cx, cy }); }
  const pick = [all.sort((a, b) => Math.hypot(a.cx - s.start[0], a.cy - s.start[1]) - Math.hypot(b.cx - s.start[0], b.cy - s.start[1]))[0]]; while (pick.length < 8 && pick.length < all.length) pick.push(all.reduce((b, a) => { const d = Math.min(...pick.map((p) => Math.hypot(p.cx - a.cx, p.cy - a.cy))); return d > b.d ? { d, a } : b; }, { d: -1 }).a);
  out[s.id] = pick.map((p) => p.q.map((o) => [o.x, o.y])); console.error(s.id, all.length);
}
console.log(Object.keys(out).map((k) => `    ${k}: ${JSON.stringify(out[k]).replace(/,/g, ', ')}`).join(',\n'));
