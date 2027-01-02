/* Pictures made beforehand by tools/forge: heroes, beasts and lamps as painted figures with their normals, and effects filmed
   frame by frame. They travel inside scripts (src/art/*.js) because a page opened from disk may not hand image files to
   WebGL. `PN.unbake()` turns them into sheets; until then, or if a browser cannot read them, everything is drawn by code.
   The scripts are asked for only then, so the page opens before they have come and the classic game never fetches them. */
(function () {
  'use strict';
  const PN = globalThis.PN, el = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
  /* Grey sheets back into the channels of one picture */
  const join = (greys, w, h) => { const [c, g] = el(w, h); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); greys.forEach((im, i) => { const [t, x] = el(w, h); x.drawImage(im, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = ['#f00', '#0f0', '#00f'][i]; x.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.drawImage(t, 0, 0); }); return c; };
  const fetchArt = (n) => (PN['ART_' + n.toUpperCase()] ? null : new Promise((ok, no) => { const t = document.createElement('script'); t.src = `src/art/${n}.js`; t.onload = ok; t.onerror = () => no(new Error(t.src)); document.head.append(t); }));
  let started = null;
  PN.unbake = () => started || (started = (async () => {
    // Keep the original sheet available if this optional WebP cannot decode.
    const girlReady = Promise.resolve(fetchArt('girl')).then(() => load(PN.ART_GIRL.url)).catch(() => null);
    await Promise.all(['figures', 'effects', 'festival'].map(fetchArt)); const F = PN.ART_FIGURES, E = PN.ART_EFFECTS; if (!F || !E) return null;
    const [sheet, nx, ny, heat, light, cover] = await Promise.all([...F.planes, ...E.planes].map(load)), bump = join([nx, ny], F.w / 2, F.h / 2), film = join([heat, light, cover], E.w, E.h); F.planes = E.planes = null;
    const girl = await girlReady;
    /* There is one girl. Another mask only dyes the red cloth of her picture: skin, hair and ink are less saturated, and stay. */
    const DYE = { blue: 212, gold: 42 }, vats = {}, dyed = (k) => vats[k] || (vats[k] = k === 'red' ? girl : (() => {
      const [c, x] = el(girl.width, girl.height); x.drawImage(girl, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), a = im.data, H = DYE[k] / 60, lift = k === 'gold' ? 1.16 : 1;
      for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2], lo = Math.min(g, b); if (!a[i + 3] || r < 84 || g > r || b > r || (r - lo) / r < 0.66 || (g - b) / (r - lo) > 0.42) continue; const V = Math.min(255, r * lift), C = V * (r - lo) / r * 0.94, X = C * (1 - Math.abs(H % 2 - 1)), m = V - C, [p, q, s] = H < 1 ? [C, X, 0] : H < 4 ? [0, X, C] : [X, 0, C]; a[i] = p + m; a[i + 1] = q + m; a[i + 2] = s + m; }
      x.putImageData(im, 0, 0); return c;
    })());
    const frames = { s0: 0, s1: 7, s2: 3, s3: 1, r0: 4, r1: 4, r2: 5, r3: 5, r4: 6, r5: 6, r6: 2, r7: 2, c0: 8 };
    const [flat, normal] = el(336, 240);
    normal.fillStyle = '#808000'; normal.fillRect(0, 0, flat.width, flat.height);
    const extra = Object.create(null);
    await Promise.all(Object.entries(PN.ART_FESTIVAL || {}).map(async ([name,[h,url]]) => {
      const im = await load(url), w = h * im.width / im.height;
      extra[name] = { x:0, y:0, width:im.width, height:im.height, box:[-w/2,-h,w,h], sheet:im, bump:flat };
    }));
    const has = (n) => n in F.spots || n in extra, spot = (n) => {
      if (extra[n]) return extra[n];
      const g = girl && /^mask_(red|blue|gold)~(..)$/.exec(n); if (g) {
        const i = frames[g[2]];
        if (i !== undefined) {
          const [x, y, width, height, ...box] = PN.ART_GIRL.spots[i];
          return { x, y, width, height, box, sheet: dyed(g[1]), bump: flat };
        }
      }
      const [x, y, width, height, ...box] = F.spots[n]; return { x, y, width, height, box, sheet, bump }; };
    const picture = (n) => { const q = spot(n), [c, g] = el(q.width, q.height); g.drawImage(q.sheet, q.x, q.y, q.width, q.height, 0, 0, q.width, q.height); return c; }, X = {};
    for (const n in E.spots) { const [x, y, w, h] = E.spots[n], m = 0.5; X[n] = PN.spot((x + m) / E.w, (y + m) / E.h, (x + w - m) / E.w, (y + h - m) / E.h, 1, 1, 0.5, 0.5); }
    // films: name, take (0, 1), frame
    const films = {}; for (const n in E.frames) films[n] = ['a', 'b'].filter((t) => X[n + t + 0]).map((t) => Array.from({ length: E.frames[n] }, (_, i) => X[n + t + i]));
    /* What goes into the game's own sheet tonight: one hero in one outfit, and every beast and thing */
    const dress = (who, bake, S) => {
      for (const name in extra) bake(name);
      const worn = who.outfit + '~'; for (const n in F.spots) { if (/^(mask|smith)_/.test(n)) { if (n.startsWith(worn)) bake('hero~' + n.slice(worn.length), n); } else if (n !== 'hammer' && n !== 'anvil') bake(n); }
      const alias = (a, b) => { if (S[b]) S[a] = S[b]; }; ['r1', 's0', 'r5'].forEach((f, i) => { alias('kid' + i, 'hero~' + f); }); ['r1', 's0', 'r4'].forEach((f, i) => { alias('pet' + i, 'cub~' + f); }); for (const n in F.spots) if (n.endsWith('~0')) { alias(n.slice(0, -2), n); if (PN.pics && n.slice(0, -2) in PN.pics) PN.pics[n.slice(0, -2)] = picture(n); }
    };
    return (PN.baked = { girlHD: !!girl, has, spot, picture, dress, words: { barrel: ['春', 0, -28, 22, '#7a1420'] }, film, films });
  })().catch((e) => { console.warn('baked art not used', e); return null; }));
})();
