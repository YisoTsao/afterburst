/* Every word of V3 exists in both languages, and everything that has to be named is. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), D = PN.D3, HAN = /[\u3400-\u9fff]/;
const walk = (o, at = '', out = {}) => { for (const k in o) { const v = o[k], n = at ? at + '.' + k : k; if (v && typeof v === 'object') walk(v, n, out); else out[n] = v; } return out; };
const zh = walk(PN.STR3.zh), en = walk(PN.STR3.en);

test('V3 words: as many in Chinese as in English, under the same keys', () => {
  assert.equal(Object.keys(en).length, Object.keys(zh).length); assert.deepEqual(Object.keys(zh).filter((k) => !(k in en)), []); assert.deepEqual(Object.keys(en).filter((k) => !(k in zh)), []); assert.ok(Object.keys(zh).length > 500);
});
test('V3 words: nothing empty, no Chinese in the English, and the same blanks to fill in', () => {
  const blanks = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort().join(); for (const k in en) { assert.ok((String(en[k]).length && String(zh[k]).length) || k.endsWith('.unit'), k); assert.ok(!HAN.test(en[k]), `${k}: ${en[k]}`); }
  for (const k in zh) if (!/^ui\.(beasts|times|o_)/.test(k)) for (const b of blanks(en[k]).split(',')) assert.ok(!b || blanks(zh[k]).includes(b), `${k} asks for ${b} in English only`);
});
test('V3 words: every weapon, passive, street, mask, move and talent has its name in the language that is on', () => {
  const was = PN.lang; for (const l of ['zh', 'en']) { PN.lang = l; for (const part of ['WEAPONS', 'PASSIVES', 'ACTIVE', 'FILL', 'MAPS', 'MASKS', 'LIMBS', 'TALENTS', 'HEROES']) for (const k in D[part]) if (typeof D[part][k] === 'object') { const n = D[part][k].name; assert.ok(n && HAN.test(n) === (l === 'zh'), `${part}.${k} ${l}: ${n}`); } for (const w of D.WAVES) assert.ok(w.name); for (const k in D.WEAPONS) { const W = D.WEAPONS[k]; assert.equal(W.lines.length, 5, k); if (W.need) { assert.ok(Array.isArray(W.need)); assert.ok(W.need3); } } } PN.lang = was;
});
test('V3 words: the pages ask only for lines that exist', () => {
  const fs = require('node:fs'), path = require('node:path'), dir = path.join(__dirname, '../src/v3'), used = new Set(); for (const f of fs.readdirSync(dir)) { const s = fs.readFileSync(path.join(dir, f), 'utf8'); for (const m of s.matchAll(/(?:\btx|PN\.t3|\bT)\('(\w+)'(?=[,)])/g)) used.add(m[1]); for (const m of s.matchAll(/data-[wl]="(\w+)"/g)) used.add(m[1]); for (const line of s.split('\n')) if (f !== 'strings.js' && !/^(app|art|boyart|sceneart|sceneprops)\.js$/.test(f) && HAN.test(line.replace(/\/\*[^]*?\*\//g, '').replace(/han\(c, '[^']*'/g, '').replace('<h1>劈哩啪年', '')) && !/^\s*(\/\*|[^']*$)/.test(line)) assert.fail(`${f}: Chinese outside the dictionary: ${line.slice(0, 120)}`); }
  assert.deepEqual([...used].filter((k) => !(k in PN.STR3.zh.ui)), []); assert.ok(used.size > 100);
});
