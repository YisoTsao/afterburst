/* The forge: photographs every figure in figures.mjs and every effect in effects.mjs and packs them into src/art/.
   node tools/forge/bake.mjs [words in the names to bake, for a look] [file.png to look at]   With no words, all is baked and written.
   BIG=5 with whole names and a folder photographs each of them that much larger, one file each: for covers, never for the game.
   Needs only the Chromium that the page tests use. Nothing here ships with the game; what it writes does. */
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { tmpdir } from 'node:os'; import { FIGURES } from './figures.mjs'; import { EFFECTS } from './effects.mjs';
const { chromium } = createRequire('/')('playwright'), here = new URL('.', import.meta.url), read = (n) => readFileSync(new URL(n + '.glsl', here), 'utf8'), [words, look] = process.argv.slice(2);
const BIG = +process.env.BIG || 1; const list = [...FIGURES, ...EFFECTS].filter((f) => !words || words.split(',').some((w) => (BIG > 1 ? f.name === w : f.name.includes(w)))).map((f) => (BIG > 1 ? { ...f, k: f.k * BIG, box: /^(seg|tail)/.test(f.name) ? [f.box[0], f.box[1] - 16, f.box[2], f.box[3] + 16] : f.box } : f)), stage = read('stage'), src = {};
for (const f of list) { src[f.src] = src[f.src] || read(f.src); const defs = Object.entries(f.def || {}).map(([k, v]) => `#define ${k} ${v}`).join('\n') + '\n'; f.code = (f.fx ? src[f.src].replace('precision highp int;', 'precision highp int;\n' + defs) : stage.replace('//FIGURE', defs + src[f.src])).replaceAll('AA;', '3;').replace('(AA)', '(3)').replaceAll('AA*AA', '9'); f.C = (f.C || []).map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)); }
/* What has been photographed before and has not changed since is taken from the drawer */
const drawer = tmpdir() + '/forge-cache/'; mkdirSync(drawer, { recursive: true }); const key = (f) => drawer + createHash('sha1').update(JSON.stringify([f.code, f.box, f.k, f.dots, f.ph, f.pose, f.yaw, f.pitch, f.ink, f.C, !!(f.flat || look)])).digest('hex') + '.json';
const kept = list.filter((f) => existsSync(key(f))), fresh = list.filter((f) => !kept.includes(f));
/* Four studios at once, one for each processor */
const shoot = async (jobs) => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message));
  await p.evaluate(() => {
    const cv = document.createElement('canvas'), g = cv.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true }), made = {}; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const prog = (f) => { if (made[f]) return made[f]; const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 p; out vec2 q; void main(){ q=p; gl_Position=vec4(p,0.,1.); }'], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h) + s.split('\n').slice(0, 3).join('\n')); g.attachShader(P, h); } g.linkProgram(P); return (made[f] = P); };
    window.shot = (f, pass) => {
      const q = pass ? 0.5 : 1, [w, h] = f.dots || [Math.round(f.box[2] * f.k * q), Math.round(f.box[3] * f.k * q)]; cv.width = w; cv.height = h; g.viewport(0, 0, w, h); const P = prog(f.code), U = (n) => g.getUniformLocation(P, n); g.useProgram(P);
      g.uniform4f(U('box'), f.box[0], -(f.box[1] + f.box[3]), f.box[2], f.box[3]); g.uniform2f(U('px'), f.box[2] / w, f.box[3] / h); for (const n of ['ph', 'pose', 'yaw', 'pitch', 'ink']) g.uniform1f(U(n), f[n] || 0); g.uniform1f(U('pass'), pass); if (f.C.length) g.uniform3fv(U('C[0]') || U('C'), f.C.flat()); g.drawArrays(g.TRIANGLES, 0, 3); return cv.toDataURL();
    };
  });
  const out = []; for (const f of jobs) { const t = Date.now(); out.push([f.name, await p.evaluate((f) => window.shot(f, 0), f), f.flat || look ? null : await p.evaluate((f) => window.shot(f, 1), f)]); if (process.env.TIME) console.log(f.name, Date.now() - t); } await b.close(); return out;
};
const lanes = [[], [], [], []]; [...fresh].sort((a, b) => b.box[2] * b.box[3] * b.k * b.k - a.box[2] * a.box[3] * a.k * a.k).forEach((f, i) => lanes[i % 4].push(f));
const shots = new Map((await Promise.all(lanes.filter((l) => l.length).map(shoot))).flat().map(([n, a, b]) => [n, [a, b]]));
for (const f of fresh) writeFileSync(key(f), JSON.stringify(shots.get(f.name))); for (const f of kept) shots.set(f.name, JSON.parse(readFileSync(key(f), 'utf8')));
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<body></body>');
if (BIG > 1) { mkdirSync(look, { recursive: true }); for (const [n, [a]] of shots) writeFileSync(`${look}/${n.replace(/[~!]/g, (c) => (c === '~' ? '-' : '-x'))}.png`, Buffer.from(a.split(',')[1], 'base64')); }
else if (look) {
  const png = await p.evaluate(async ([L, W, FX]) => { const im = await Promise.all(L.map(async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; })); let x = 6, y = 6, row = 0; const at = im.map((i) => { if (x + i.width > W) { x = 6; y += row + 6; row = 0; } const r = [x, y]; x += i.width + 6; row = Math.max(row, i.height); return r; }); const c = document.createElement('canvas'); c.width = W; c.height = y + row + 6; const g = c.getContext('2d'); g.fillStyle = '#2c6670'; g.fillRect(0, 0, W, c.height); im.forEach((i, k) => { if (!FX[k]) return g.drawImage(i, ...at[k]); const t = document.createElement('canvas'); t.width = i.width; t.height = i.height; const x = t.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, t.width, t.height), D = d.data, R = [[90, 80, 96], [204, 33, 26], [255, 117, 31], [255, 204, 82], [255, 242, 194]]; for (let p = 0; p < D.length; p += 4) { const h = D[p] / 255, s = 0.55 + D[p + 1] / 255 * 0.9, v = Math.min(3.999, h * 4.4), n = v | 0; for (let c = 0; c < 3; c++) D[p + c] = (R[n][c] + (R[n + 1][c] - R[n][c]) * (v - n)) * (h < 0.12 ? s : 1); } x.putImageData(d, 0, 0); g.drawImage(t, ...at[k]); }); return c.toDataURL(); }, [list.map((f) => shots.get(f.name)[0]), +(process.env.W || 1500), list.map((f) => !!f.fx)]);
  writeFileSync(look, Buffer.from(png.split(',')[1], 'base64'));
} else await (await import('./pack.mjs')).pack(p, list, shots);
await b.close();
