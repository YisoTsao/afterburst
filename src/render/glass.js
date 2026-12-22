/* Paints stained glass: single panes into a cached layer, and small windows for the map screen. */
(function () {
  'use strict';
  const AB = globalThis.AB, TAU = AB.TAU;
  const DEEP = [[120, 8, 26], [6, 84, 52], [14, 34, 128], [150, 130, 90]];

  AB.panePath = (g, pane) => { g.beginPath(); pane.poly.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };

  AB.paintPane = function (g, pane, seed) {
    const r = AB.makeRng((seed || 1) * 977 + pane.id * 131), c = pane.on ? pane.color : pane.target;
    const ang = Math.atan2(pane.cy, pane.cx), size = 60;
    g.save();
    AB.panePath(g, pane); g.clip();
    g.fillStyle = '#08090f'; g.fill();
    const shift = r.range(-26, 26), rgb = AB.RGB[c].map((v) => AB.clamp(v + shift, 0, 255) | 0), deep = DEEP[c];
    const gr = g.createLinearGradient(pane.cx - size * 0.7, pane.cy - size * 0.8, pane.cx + size * 0.6, pane.cy + size * 0.8);
    if (pane.on) {
      gr.addColorStop(0, `rgba(${rgb},.86)`); gr.addColorStop(0.55, `rgba(${rgb.map((v, i) => (v + deep[i]) >> 1)},.82)`); gr.addColorStop(1, `rgba(${deep},.95)`);
    } else {
      gr.addColorStop(0, `rgba(${rgb},.2)`); gr.addColorStop(1, `rgba(${deep},.16)`);
    }
    g.fillStyle = gr; g.fill();
    // Hand-blown streaks and seeds
    g.translate(pane.cx, pane.cy); g.rotate(ang + r.range(-0.5, 0.5));
    for (let i = 0; i < 6; i++) {
      const y = r.range(-46, 46), w = r.range(2, 9);
      g.fillStyle = pane.on ? `rgba(255,255,255,${r.range(0.03, 0.11)})` : `rgba(255,255,255,${r.range(0.006, 0.02)})`;
      g.beginPath(); g.moveTo(-70, y); g.bezierCurveTo(-20, y + r.range(-12, 12), 20, y + r.range(-12, 12), 70, y + r.range(-8, 8));
      g.lineTo(70, y + w); g.bezierCurveTo(20, y + w + 4, -20, y + w - 6, -70, y + w); g.fill();
    }
    if (pane.on) for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(r.range(-34, 34), r.range(-34, 34), r.range(0.6, 1.7), 0, TAU); g.fill(); }
    g.restore();
    // Lead came, gilded once the pane is tuned
    g.save();
    AB.panePath(g, pane); g.clip(); g.lineJoin = 'round';
    AB.panePath(g, pane);
    if (pane.on && pane.locked) { g.strokeStyle = '#ffd487'; g.lineWidth = 11; g.stroke(); }
    else if (pane.on) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 9; g.stroke(); }
    g.strokeStyle = '#0a0a10'; g.lineWidth = 7; g.stroke();
    g.strokeStyle = 'rgba(233,220,195,.2)'; g.lineWidth = 1.2; g.stroke();
    g.restore();
  };
  AB.paintHub = function (g) {
    g.beginPath(); g.arc(0, 0, AB.R_HUB, 0, TAU);
    const gr = g.createRadialGradient(0, 0, 8, 0, 0, AB.R_HUB);
    gr.addColorStop(0, '#3a2210'); gr.addColorStop(1, '#0d0a0c');
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#0a0a10'; g.lineWidth = 8; g.stroke();
    g.strokeStyle = 'rgba(233,220,195,.32)'; g.lineWidth = 1.4; g.stroke();
  };
  /* A small finished or dark window. litFrac 0..1 of its panes are lit. */
  AB.miniWindow = function (canvasEl, design, litFrac, px) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1), w = new AB.Rosette(design), g = canvasEl.getContext('2d'), r = AB.makeRng(5);
    canvasEl.width = canvasEl.height = px * dpr;
    g.scale(px * dpr / 680, px * dpr / 680); g.translate(340, 340);
    const order = w.panes.map((p) => p).sort(() => r() - 0.5), n = Math.round(litFrac * order.length);
    order.forEach((p, i) => { if (i < n) { p.on = true; p.locked = i % 3 === 0; p.color = p.target; } });
    g.beginPath(); g.arc(0, 0, 334, 0, TAU); g.fillStyle = '#0a0a10'; g.fill(); g.strokeStyle = 'rgba(233,220,195,.4)'; g.lineWidth = 5; g.stroke();
    w.panes.forEach((p) => AB.paintPane(g, p, 3));
    AB.paintHub(g);
    const s = AB.glowSprites[4]; g.globalCompositeOperation = 'lighter';
    if (litFrac > 0) g.drawImage(s, -120, -120, 240, 240);
  };
})();
