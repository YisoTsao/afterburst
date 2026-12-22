/* Loads the browser scripts into Node: the simulation has no DOM dependency. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
['core/util', 'core/save', 'game/rosette', 'data/foes', 'data/levels', 'data/upgrades', 'game/photons', 'game/foes', 'game/director', 'game/sim', 'game/bot', 'data/surge', 'game/surge-spawner', 'game/surge-sim', 'game/surge-run', 'game/surge-bot']
  .forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(root, 'src', f + '.js'), 'utf8'), { filename: f + '.js' }));
module.exports = globalThis.AB;
