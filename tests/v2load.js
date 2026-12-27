/* Loads the V2 rules into Node the way index.html loads them into a page */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
for (const f of ['core/util', 'v2/data', 'v2/sim', 'v2/bot', 'v2/profile', 'v2/fx']) { const p = path.join(__dirname, '..', 'src', f + '.js'); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p }); }
module.exports = globalThis.PN;
