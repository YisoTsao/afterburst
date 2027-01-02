/* Rebuilds fonts/ as subsets that hold only the characters the game uses.
   Run after changing any text: node tools/fonts.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname;
const read = (list) => list.map((f) => readFileSync(root + f, 'utf8')).join(''), chars = (s) => new Set(s.replace(/[\x00-\x1f]/g, ''));
const src = read(['src/data/strings.js', 'src/data/stages.js', 'index.html', 'src/ui/ui.js', 'src/render/atlas.js', 'src/render/figures.js', 'src/render/ground.js', 'src/render/nights.js', 'src/dev/preview.js']) + '擇';   // 自動選擇升級: kept in this pair, so that the other one need not change for a single character
// V3's extra characters go into a second pair of files: the service answers only so many at a time
const more = read(['data', 'talents', 'art', 'fx', 'ui', 'hall', 'app', 'mei', 'boy', 'boyfig', 'boyart', 'boyfx', 'scenes', 'places', 'sceneart', 'sceneprops', 'strings', 'spellfx', 'more'].map((f) => `src/v3/${f}.js`));
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const base = chars(src + ascii), extra = [...chars(more)].filter((c) => !base.has(c)).sort();
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const curl = (url) => execFileSync('curl', ['-sSf', '-A', UA, url], { maxBuffer: 1 << 26 });
for (const [name, text] of [['goround', [...base].sort().join('')], ['goround-v3', extra.join('')]]) for (const w of [900, 700]) {
  const css = curl(`https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@${w}&text=${encodeURIComponent(text)}`).toString();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`${name} ${w}: expected one subset, got ${urls.length}`);
  const buf = curl(urls[0]); writeFileSync(`${root}fonts/${name}-${w}.woff2`, buf); console.log(name, w, text.length, buf.length);
}
// The page has to know which characters live in the second pair
const css = root + 'css/v3.css', range = extra.map((c) => 'U+' + c.codePointAt(0).toString(16)).join(', '), faces = [900, 700].map((w) => `@font-face { font-family: "GoRound TC"; font-weight: ${w}; font-display: swap; src: url(../fonts/goround-v3-${w}.woff2) format("woff2"); unicode-range: ${range}; }`).join('\n');
writeFileSync(css, readFileSync(css, 'utf8').replace(/\/\* fonts:start[^]*?fonts:end \*\//, `/* fonts:start, written by tools/fonts.mjs */\n${faces}\n/* fonts:end */`)); console.log('extra', extra.join(''));
