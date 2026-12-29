/* Lays the pictures out on sheets and writes them as scripts the page can load from disk: src/art/figures.js and src/art/effects.js.
   Every channel that is not a colour (normals, heat, light, cover) goes on a grey sheet of its own, because WebP blurs one
   colour channel into the next. The game puts them together again, see src/render/baked.js. */
import { writeFileSync, mkdirSync } from 'node:fs'; import { FRAMES } from './effects.mjs';
const lay = (items, W) => { let x = 2, y = 2, row = 0; for (const q of [...items].sort((a, b) => b.h - a.h || (a.name < b.name ? -1 : 1))) { if (x + q.w + 2 > W) { x = 2; y += row + 4; row = 0; } q.x = x; q.y = y; x += q.w + 4; row = Math.max(row, q.h); } return Math.ceil((y + row + 2) / 4) * 4; };
export async function pack(p, list, shots) {
  const all = list.map((f) => ({ name: f.name, fx: !!f.fx, box: f.box, w: f.dots ? f.dots[0] : Math.round(f.box[2] * f.k), h: f.dots ? f.dots[1] : Math.round(f.box[3] * f.k) })), out = new URL('../../src/art/', import.meta.url); mkdirSync(out, { recursive: true });
  for (const [file, W, items] of [['figures', 4096, all.filter((q) => !q.fx)], ['effects', 2048, all.filter((q) => q.fx)]]) {
    const H = lay(items, W), planes = await p.evaluate(async ([items, W, H, fx]) => {
      const el = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }, load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
      const [c, g] = el(W, H), h = fx ? 1 : 0.5, [n, m] = el(W * h, H * h);
      const grey = (src, w, k, pick) => { const [q, x] = el(src.width, src.height), D = src.getContext('2d').getImageData(0, 0, src.width, src.height), d = D.data; for (let i = 0; i < d.length; i += 4) { const v = pick(d, i); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } x.putImageData(D, 0, 0); return q.toDataURL('image/webp', k); };
      if (fx) { for (const q of items) m.drawImage(await load(q.a), q.x, q.y); return [0, 1, 2].map((i) => grey(n, 0, i === 2 ? 0.86 : 0.8, i === 2 ? (d, o) => d[o + 3] : (d, o) => d[o + i] * d[o + 3] / 255)); }
      for (const q of items) { g.drawImage(await load(q.a), q.x, q.y); if (q.b) m.drawImage(await load(q.b), q.x / 2, q.y / 2, q.w / 2, q.h / 2); }
      return [c.toDataURL('image/webp', 0.88), ...[0, 1].map((i) => grey(n, 0, 0.72, (d, o) => d[o + 3] ? 128 + (d[o + i] - 128) * d[o + 3] / 255 : 128))];
    }, [items.map((q) => ({ ...q, a: shots.get(q.name)[0], b: shots.get(q.name)[1] })), W, H, file === 'effects']);
    const spots = Object.fromEntries(items.map((q) => [q.name, file === 'effects' ? [q.x, q.y, q.w, q.h] : [q.x, q.y, q.w, q.h, ...q.box.map((v) => +v.toFixed(2))]]));
    writeFileSync(new URL(file + '.js', out), `/* Made by tools/forge/bake.mjs. Do not edit: change the forge and bake again. */\n(globalThis.PN = globalThis.PN || {}).ART_${file.toUpperCase()} = ${JSON.stringify({ w: W, h: H, frames: file === 'effects' ? FRAMES : undefined, spots, planes })};\n`);
    console.log(file, W + 'x' + H, items.length, 'pictures', planes.map((u) => (u.length / 1024 | 0) + ' KB').join(' + '));
  }
}
