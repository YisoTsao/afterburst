/* What a player reads at a glance: writing the right way round, the right giant in the countdown, a hero who is not a giant on a phone, and danger in a colour of its own. */
const test = require('node:test'), assert = require('node:assert/strict'), PN = require('./v3load.js'), { readFileSync } = require('node:fs'), D = PN.D3, src = (f) => readFileSync(__dirname + '/../src/' + f, 'utf8');
for (const f of ['render/atlas', 'render/figures', 'v3/sceneprops']) require('../src/' + f + '.js');

test('everything with writing on it is on the list of what is never turned over', () => {
  const scenery = (n) => !/^r_/.test(n), has = (f) => /\bhan\(/.test(String(f)), got = [...Object.keys(PN.THINGS).filter((n) => scenery(n) && has(PN.THINGS[n].draw)), ...Object.keys(PN.PROPS).filter((n) => has(PN.PROPS[n][2]))], standing = new Set(got);
  assert.ok(standing.size > 10); assert.deepEqual([...standing].filter((n) => !PN.LETTERED.has(n)), []);
  for (const n in PN.MOVING) if (PN.MOVING[n].some((m) => PN.LETTERED.has(m[0]))) assert.ok(PN.LETTERED.has(n), n + ' carries one with writing');
  assert.match(src('render/renderer.js'), /PN\.LETTERED\.has\(q\[0\]\) \? 1/);
});
test('the countdown names the giant that comes, on all fifteen levels', () => {
  const ui = src('v3/ui.js'), body = /\n    ahead\(S\) \{([\s\S]*?)\n    \},/.exec(ui)[1], ahead = new Function('PN', 'D', 'WHO', 'tx', 'clock', 'S', body), say = (S) => ahead(PN, D, (k) => k, (k, o) => o.n, String, S);
  for (const l of PN.levels3()) for (const wave of [2, 4, 6]) {
    const S = new PN.Sim3({ seed: 3, map: l.map, tier: l.tier, empty: true, noLamps: true }), came = []; Object.assign(S, { free: false, gifted: true, wave, waveT: 0, gave: false, giant: null, enter() {}, stepCrowd() {}, callGiant(k) { came.push(k); } });
    const named = say(S); for (let i = 0; i < D.WAVE_T * 60 && !came.length; i++) S.stepWaves(1 / 60); assert.deepEqual([named], came, `${S.scene.id}, wave ${wave}`);
  }
});
test('on a phone a hero stands about twice as tall as a beast, and both heroes the same', () => {
  const k = 390 / (D.SHORT * 1.5), beast = 48 * k; assert.ok(D.READ.hero / beast > 1.7 && D.READ.hero / beast < 2.3); for (const f of ['v3/forge.js', 'v3/boyfx.js']) assert.match(src(f), /READ\.hero/);
});
