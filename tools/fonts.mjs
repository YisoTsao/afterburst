/* Rebuilds fonts/ as subsets that hold only the characters the game uses.
   Run after changing any text: node tools/fonts.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname;
const src = ['src/data/strings.js', 'src/data/stages.js', 'index.html', 'src/ui/ui.js', 'src/render/atlas.js', 'src/render/figures.js', 'src/render/ground.js', 'src/render/nights.js', 'src/dev/preview.js'].map((f) => readFileSync(root + f, 'utf8')).join('');
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const text = [...new Set([...src.replace(/[\x00-\x1f]/g, ''), ...ascii])].sort().join('');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const curl = (url) => execFileSync('curl', ['-sSf', '-A', UA, url], { maxBuffer: 1 << 26 });
for (const w of [900, 700]) {
  const css = curl(`https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@${w}&text=${encodeURIComponent(text)}`).toString();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`${w}: expected one subset, got ${urls.length}`);
  const buf = curl(urls[0]); writeFileSync(`${root}fonts/goround-${w}.woff2`, buf); console.log(w, buf.length);
}
