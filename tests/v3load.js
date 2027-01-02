/* Loads the V3 rules the way index.html does, without a page. */
for (const f of ['core/util', 'v3/data', 'v3/keep', 'v3/balance', 'v3/scenes', 'v3/street', 'v3/sim', 'v3/arms', 'v3/beasts', 'v3/lamps', 'v3/links', 'v3/luck', 'v3/evolution', 'v3/chests', 'v3/toys', 'v3/gems', 'v3/places', 'v3/kin', 'v3/pets', 'v3/talents', 'v3/boy', 'v3/mei', 'v3/spells', 'v3/strings', 'v3/bot', 'v3/profile', 'v3/gains']) require('../src/' + f + '.js');
module.exports = globalThis.PN;
