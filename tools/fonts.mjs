/* Rebuilds fonts/ as subsets that hold only the characters the game uses.
   Run after changing text in src/data/strings.js or surge-strings.js: node tools/fonts.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname;
const src = ['src/data/strings.js', 'src/data/surge-strings.js', 'index.html', 'src/ui/screens.js'].map((f) => readFileSync(root + f, 'utf8')).join('');
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const text = [...new Set([...src.replace(/[\x00-\x1f]/g, ''), ...ascii])].sort().join('');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const curl = (url) => execFileSync('curl', ['-sSf', '-A', UA, url], { maxBuffer: 1 << 26 });
for (const [family, file, chars] of [['Noto+Serif+TC:wght@900', 'serif-tc-900', text], ['Noto+Sans+TC:wght@500', 'sans-tc-500', text], ['Noto+Sans+TC:wght@700', 'sans-tc-700', text], ['Grenze+Gotisch:wght@700', 'gotisch-700', ascii + '×']]) {
  const css = curl(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(chars)}`).toString();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`${file}: expected one subset, got ${urls.length}`);
  const buf = curl(urls[0]); writeFileSync(`${root}fonts/${file}.woff2`, buf); console.log(file, buf.length);
}
