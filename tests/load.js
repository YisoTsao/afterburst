/* Loads the rules into Node the same way index.html loads them into a page */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
for (const f of ['core/util', 'core/save', 'data/foes', 'data/stages', 'data/nights', 'data/bosses', 'data/upgrades', 'data/strings', 'data/growth', 'game/string', 'game/sim', 'game/nights', 'game/boss', 'game/bot']) {
  const p = path.join(__dirname, '..', 'src', f + '.js');
  if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
module.exports = globalThis.PN;
