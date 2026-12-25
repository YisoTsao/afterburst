/* A bot plays the holidays in order, spending its lucky money after each night.
   node tests/career.js [skill] [seed] [beast] */
const PN = require('./load.js'), skill = +(process.argv[2] || 0.2), seed = +(process.argv[3] || 1), beast = process.argv[4];
const d = { money: 0, tracks: {}, pets: { lion: 1 }, pet: 'lion', outfits: { red: true }, outfit: 'red', stages: {} }, order = ['dmg', 'hp', 'pet', 'quick', 'ult', 'hp', 'pet', 'dmg', 'feet', 'purse'];
let turn = 0, night = 0;
for (const st of PN.STAGES.filter((s) => !s.endless)) for (let tries = 1; tries < 7; tries++) {
  const S = new PN.Sim(st, { seed: seed * 100 + night++, meta: PN.meta(d) }), b = new PN.Bot(S, skill, seed + night); let low = 100;
  while (S.state === 'play' && S.t < 600) { b.step(1 / 60); S.step(1 / 60); S.events.length = 0; low = Math.min(low, S.p.hp / S.p.max * 100); }
  const got = PN.earn(S, S.state === 'won' ? S.seals().filter(Boolean).length : 0); d.money += got;
  console.log(`k${skill} ${st.id} try ${tries} ${S.state} ${Math.round(S.t)}s left ${S.left} low ${Math.round(low)}% ult ${S.bestUlt} loop ${S.bestLoop} money +${got} pet ${d.pet}${d.pets[d.pet]} tracks ${JSON.stringify(d.tracks)}`);
  if (S.state === 'won') for (const id in PN.PETS) if (PN.PETS[id].need === st.id) d.pets[id] = 1;
  if (beast && d.pets[beast]) d.pet = beast;
  for (let miss = 0; miss < order.length;) { const id = order[turn % order.length]; if (id === 'pet' ? PN.buy(d, 'pet', d.pet) : PN.buy(d, 'track', id)) miss = 0; else miss++; turn++; }
  if (S.state === 'won') break;
}
