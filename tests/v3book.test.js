const test = require('node:test');
const assert = require('node:assert/strict');
const PN = require('./v3load.js'), P = PN.profile3;

test('39 book pages render locked and unlocked in both languages', t => {
  const lang = PN.lang, ui = PN.ui3, doc = globalThis.document;
  t.after(() => { PN.lang = lang; PN.ui3 = ui; globalThis.document = doc; });
  const nodes = {};
  globalThis.document = { querySelector: key => nodes[key] ||= {} };
  PN.ui3 = {};
  require('../src/v3/more.js');
  PN.ui3.photo = () => '';
  const leaves = P.book();
  assert.equal(leaves.length, 39);
  for (const language of ['zh', 'en']) {
    PN.lang = language;
    for (const on of [true, false]) {
      const profile = Object.create(P);
      profile.book = () => leaves.map(e => ({ ...e, on }));
      for (const {part, id} of leaves) {
        PN.ui3.leaf = part + id;
        PN.ui3.book(profile);
        const page = PN.w3('book')[part === 'fused' ? 'f_' + id : id], pet = part === 'pets' && PN.D3.PETS[id];
        const copy = pet ? (on ? pet.say : /<p>([^<]+)<\/p>/.exec(nodes['#v3 .tale'].innerHTML)?.[1]) : on ? page.say : page.how;
        assert.ok(copy && nodes['#v3 .tale'].innerHTML.includes('<p>' + copy + '</p>'), id);
      }
    }
  }
});

test('the settings of before go on, the one-hand switch is gone with the aiming it was for, and new ones survive', () => {
  const old = { ...P.data, settings: { onehand: true, calm: true } };
  const next = P.migrate(old);
  assert.ok(!('onehand' in next.settings));
  assert.equal(next.settings.calm, true);
  assert.equal(next.settings.leftHand, false);
  assert.equal(next.settings.shake, true);
  Object.assign(next.settings, { leftHand: true, shake: false });
  assert.deepEqual(P.migrate(next).settings, next.settings);
});

test('camera shake switch suppresses both impact and recoil', () => {
  require('../src/render/atlas.js');
  require('../src/render/blasts.js');
  require('../src/render/fx.js');
  const fx = new PN.Fx();
  fx.jolt(1, 1);
  fx.push(1, 1, 100);
  fx.camera(1 / 60);
  assert.ok(Math.hypot(fx.sx, fx.sy) > 0);
  fx.shake = false;
  fx.camera(1 / 60);
  assert.deepEqual([fx.sx, fx.sy], [0, 0]);
});
