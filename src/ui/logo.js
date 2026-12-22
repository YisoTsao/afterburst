/* The logotype: glyphs cut out of leaded glass. */
(function () {
  'use strict';
  const AB = globalThis.AB;
  AB.drawLogo = function (cv, text) {
    const wide = /[^\x00-\x7f]/.test(text), size = 230, W = wide ? size * text.length + 60 : 1560, H = wide ? 300 : 270, r = AB.makeRng(12);
    cv.width = W; cv.height = H; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', text);
    const font = wide ? `900 ${size}px ${AB.SERIF}` : `700 236px "AB Gotisch", Georgia, serif`;
    const g = cv.getContext('2d'), m = AB.canvas(W, H), q = m.getContext('2d');
    const put = (c, f) => { c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; f(c); };
    // shards: jittered grid of quads in glass colours, warm at the centre
    const nx = wide ? 13 : 16, ny = 4, pts = [];
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) pts.push([x / nx * W + (r() - 0.5) * W / nx * 0.7, y / ny * H + (r() - 0.5) * H / ny * 0.7]);
    const at = (x, y) => pts[y * (nx + 1) + x], cols = ['#ff3d55', '#ffb13d', '#ffd487', '#2fe58c', '#4a86ff', '#ff6a3d', '#7fb0ff', '#ffe9b8'];
    put(q, (c) => c.fillText(text, W / 2, H / 2)); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffb13d'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-atop';
    let last = -1;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const p = [at(x, y), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)];
      for (const tri of [[0, 1, 2], [0, 2, 3]]) {
        let k; do k = r.int(cols.length); while (k === last); last = k;
        const a = p[tri[0]], b = p[tri[1]], c = p[tri[2]], gr = q.createLinearGradient(a[0], a[1], c[0], c[1]);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, cols[k]); gr.addColorStop(1, cols[k]);
        q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.lineTo(...c); q.closePath(); q.fillStyle = gr; q.fill(); q.strokeStyle = '#120c14'; q.lineWidth = 5; q.stroke();
      }
    }
    put(g, (c) => { c.shadowColor = 'rgba(255,150,50,.55)'; c.shadowBlur = 26; c.strokeStyle = '#0a0810'; c.lineWidth = 22; c.strokeText(text, W / 2, H / 2); c.shadowBlur = 0; c.strokeStyle = '#d9a24e'; c.lineWidth = 11; c.strokeText(text, W / 2, H / 2); c.strokeStyle = '#120c14'; c.lineWidth = 6; c.strokeText(text, W / 2, H / 2); });
    g.drawImage(m, 0, 0);
  };
})();
