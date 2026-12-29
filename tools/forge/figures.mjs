/* What the forge makes. box: [left, top, width, height] around the feet in picture units, y down, as everywhere in the game.
   k: dots for one unit. frames: how many pictures a turn of `ph` is cut into. */
const RED = '#e2322d', DEEP = '#a81c25', GOLD = '#ffc23d', AMBER = '#f08a1d', INK = '#2a1420', CREAM = '#fff3d9';
const nian = (R, o) => ({ src: 'nian', def: { R: R.toFixed(1), CURLS: (o.curls || 11).toFixed(1), HORN: { one: 1, two: 2, tuft: 3 }[o.horn] || 0, MOUTH: o.mouth === undefined ? '0.' : o.mouth.toFixed(2), EARS: o.ears ? '1.' : '0.', EXTRA: o.extra || '', MORE: o.more || 'vec4(C[8],.4)', PAWS: o.paws === false ? '0.' : '1.', KING: o.king ? '1.' : '0.', FACE: (o.big || 1).toFixed(2) }, C: [o.mane, o.mane2, o.face, o.brow || INK, o.tusk || GOLD, o.nose || RED, o.swirl || CREAM, o.iris || '#e2322d', o.c8 || GOLD, o.mane3 || GOLD], yaw: -0.36, pitch: 0.1, box: o.box || [-R * 1.85 - 3, -R * 3 - 4, R * 3.7 + 6, R * 3 + 12], ink: o.ink || 0.85, k: o.k || 2.8 });
const beast = (name, R, o, n = 4) => { const f = nian(R, o); return [...Array.from({ length: n }, (_, i) => ({ ...f, name: name + '~' + i, ph: i / n, pose: o.pose || 0 })), { ...f, name: name + '!', ph: 0.12, pose: 1 }]; };

export const FIGURES = [
  ...beast('little0', 12, { big: 1.22, curls: 9, mane: '#7f35dc', mane2: '#bd66ff', face: '#ffcfe2', horn: 'one', iris: '#d9286a', brow: '#3a1668' }),
  ...beast('little1', 12, { big: 1.22, curls: 9, mane: '#d8246a', mane2: '#ff7aa2', face: '#ffe3d6', horn: 'one', iris: '#c2185b', brow: '#6b0f38' }),
  ...beast('little2', 12, { big: 1.22, curls: 9, mane: '#c42a1a', mane2: '#ff8a2a', face: '#ffd45e', horn: 'two', tusk: '#fff0c8', iris: '#d9261f', brow: '#5a1010' }),
  ...beast('little3', 12, { big: 1.22, curls: 9, mane: '#2c1840', mane2: '#6a3f94', face: '#ff5a48', horn: 'two', tusk: GOLD, iris: '#ffb01f', brow: GOLD, swirl: GOLD }),
  ...beast('quick', 12, { big: 1.22, curls: 9, mane: '#22944a', mane2: '#8fe04a', face: '#f2ffc4', horn: 'tuft', mouth: 0.7, iris: '#1b8f3f', brow: '#0f4a28' }),
  ...beast('fat', 25, { mane: '#e2561e', mane2: '#ffab3a', face: '#ffe6b8', horn: 'tuft', curls: 14, mouth: 0.9, iris: '#e2322d', brow: '#7a1d10', ears: true, k: 2.4, ink: 1.1 })
];

/* ---- the three giants and the king ---- each is known by its outline alone: a plinth and grey curls, drums on its back, a head of clouds */
const G_BOX = [-96, -152, 192, 168], GIANT = { box: G_BOX, k: 2.2, ink: 1.4, curls: 13, mouth: 1 };
const giants = [
  ['g_lion', 46, { ...GIANT, mane: '#6d7b8a', mane2: '#a9b5c0', face: '#d5dde3', brow: '#33404d', horn: 'one', iris: '#e2322d', nose: '#c4303a', swirl: '#eef3f6',
    extra: 'ADD(bx(p-vec3(0,.02,.0),vec3(1.08,.13,.72),.05),11.); ADD(bx(p-vec3(0,.2,.0),vec3(.96,.08,.62),.04),12.); for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(bent(h,vec3(0,.36,1.02),vec3(s*.4,.22,1.02),vec3(s*.84,.5,.7),.075,.075),13.); } ADD(ball(h-vec3(0,.28,1.1),.17),10.);', more: '(m < 11.5 ? vec4(.36,.42,.49,.2) : m < 12.5 ? vec4(.55,.61,.68,.25) : vec4(.88,.18,.16,.5))' }],
  ['g_drum', 44, { ...GIANT, mane: '#17698c', mane2: '#4ec3dd', face: '#ffe6b8', horn: 'two', brow: '#12324a', iris: '#e2322d', swirl: GOLD,
    extra: 'for(int i=0;i<2;i++){ float s = float(i)*2.-1.; vec3 z = h-vec3(s*1.36,1.16,-.18); z.xz = rot(-s*.25)*z.xz; ADD(cyl(z.xzy,.24,.64,.05),11.); ADD(cyl(z.xzy,.27,.55,.02),12.); ADD(limb(h,vec3(s*.3,1.9,-.35),vec3(s*.86,2.72,-.3),.075,.065),9.); ADD(ball(h-vec3(s*.88,2.78,-.3),.17),13.); }', more: '(m < 11.5 ? vec4(mix(vec3(.72,.12,.16),vec3(1.,.76,.24),smoothstep(.055,.04,length(vec2((fract(atan(h.y-1.16,abs(h.x)-1.36)/TAU*12.)-.5)*.29,length(vec2(abs(h.x)-1.36,h.y-1.16))-.59)))),.5) : m < 12.5 ? vec4(mix(mix(vec3(1.,.93,.78),vec3(.94,.54,.11),smoothstep(.05,.03,abs(length(vec2(abs(h.x)-1.36,h.y-1.16))-.36))),vec3(.88,.18,.16),smoothstep(.17,.14,length(vec2(abs(h.x)-1.36,h.y-1.16)))),.3) : vec4(.9,.2,.17,.8))' }],
  ['g_wind', 44, { ...GIANT, curls: 15, mane: '#66c9b2', mane2: '#dcfff2', face: '#f6fffb', horn: 'tuft', brow: '#127a69', iris: '#18a58c', nose: '#1b8f7d', swirl: '#ffffff',
    extra: 'for(int i=0;i<8;i++){ float s = i%2 == 0 ? 1. : -1., k = float(i/2); vec3 c = k < .5 ? vec3(1.26,1.5,-.2) : k < 1.5 ? vec3(1.12,.62,-.1) : k < 2.5 ? vec3(.74,2.18,-.2) : vec3(1.5,1.02,-.3); c.x *= s; c.x += .05*sin(ph*TAU+k*2.); vec3 z = h-c; float R1 = .4-.03*k; float d = ell(z,vec3(R1,R1,.3)); d += .03*sin(s*atan(z.y,z.x)+length(z.xy)*22.); ADD(d,11.+k*.1); }', more: 'vec4(mix(vec3(.62,.92,.84),vec3(.95,1.,.98),smoothstep(.0,.5,n.y+.3)),.2)' }]
];
for (const [name, R, o] of giants) FIGURES.push(...Array.from({ length: 4 }, (_, i) => ({ ...nian(R, o), name: name + '~' + i, ph: i / 4, pose: 2 })), { ...nian(R, o), name: name + '!', ph: 0.12, pose: 1 });
const KING = nian(54, { king: true, paws: false, box: [-90, -152, 180, 172], k: 2.3, ink: 1.6, curls: 15, mane: RED, mane2: '#ffb92e', mane3: '#12a187', face: '#ffcf56', brow: '#0f9a80', horn: 'two', tusk: GOLD, iris: '#e2322d', nose: RED, swirl: CREAM, mouth: 1,
  extra: 'ADD(ball(h-vec3(0,1.52,.62),.2),11.); ADD(tor((h-vec3(0,1.52,.68)).xzy,.2,.05),10.); for(int k=-3;k<=3;k++){ float x = float(k); ADD(bent(h,vec3(x*.12,.3+.014*x*x,.92),vec3(x*.16,.1,1.04),vec3(x*.19+.05*sin(ph*TAU+x),-.12+.03*x*x,.94),.085,.02),abs(x) < .5 || abs(x) == 2. ? 1. : 0.); } for(int i=0;i<2;i++){ float s = float(i)*2.-1.; ADD(ball(h-vec3(s*.72,.78,.62),.13),12.); }', more: '(m < 11.5 ? vec4(.31,.9,.87,1.) : vec4(1.,.42,.3,.6))' });
FIGURES.push(...[0, 1, 2, 3].map((i) => ({ ...KING, name: 'boss~' + i, ph: i / 4, pose: 0 })), { ...KING, name: 'boss!', ph: 0.1, pose: 1 });

/* ---- things ---- one drawer of small shapes, picked by number */
const thing = (name, n, box, k, o = {}) => ({ name, src: 'things', def: { SHAPE: n }, box, k, C: o.C || [RED, GOLD, CREAM], yaw: o.yaw || 0, pitch: o.pitch === undefined ? 0.22 : o.pitch, ink: o.ink || 1.1, pose: o.pose || 0, ph: 0 });
FIGURES.push(thing('post0', 0, [-26, -114, 52, 118], 2.4, { C: ['#1b5a64', '#6fd6d0', '#23757c'] }), thing('post1', 0, [-26, -114, 52, 118], 2.4, { C: ['#ff8a1e', GOLD, '#c42a1e'], pose: 1 }), thing('lantern', 1, [-26, -58, 52, 74], 2.4, { C: ['#ff3f26', GOLD, '#c42a1e'], pose: 1 }),
  thing('barrel', 2, [-34, -86, 68, 94], 2.4, { yaw: 0 }), thing('coin', 3, [-9, -9, 18, 18], 4.5, { pitch: 0, yaw: -0.35, ink: 0.7 }), thing('woodsword', 4, [-15, -44, 30, 90], 3, { pitch: 0, ink: 1 }), thing('hammer', 5, [-31, -75, 62, 85], 2.8, { pitch: 0.18, yaw: -0.25 }), thing('anvil', 6, [-64, -58, 110, 66], 2.3, { yaw: 0.12 }),
  thing('ball0', 7, [-26, -26, 52, 52], 2.4, { C: ['#6c7a8c', '#aab6c6', CREAM] }), thing('ball1', 7, [-26, -26, 52, 52], 2.4, { C: ['#ff5a14', '#ffd257', CREAM], pose: 1 }), thing('rocket', 8, [-7, -14, 14, 34], 3.4, { pitch: 0, ink: 0.8 }), thing('cracker', 9, [-8, -13, 16, 26], 3.6, { pitch: 0.2, ink: 0.9 }), thing('cracker2', 9, [-8, -13, 16, 26], 3.6, { pitch: 0.2, ink: 0.9, C: ['#ff9e1f', RED, CREAM] }),
  thing('dragon', 10, [-78, -56, 156, 94], 2.4, { pitch: 0.12, yaw: -0.25, ink: 1.3 }), thing('seg0', 11, [-42, -58, 84, 66], 2.3, { ink: 1.5, C: [RED, GOLD, '#ffb92e'] }), thing('seg1', 11, [-42, -58, 84, 66], 2.3, { ink: 1.5, C: ['#12a187', CREAM, '#ffb92e'] }), thing('tail', 12, [-50, -68, 100, 74], 2.3, { ink: 1.5 }));

/* ---- the two heroes, in the colours of the three lions ---- run: 8 pictures, standing: 4, casting: 1 */
const walk = (name, f, run = 8, idle = 4) => [...Array.from({ length: run }, (_, i) => ({ ...f, name: `${name}~r${i}`, ph: i / run, pose: 1 })), ...Array.from({ length: idle }, (_, i) => ({ ...f, name: `${name}~s${i}`, ph: i / idle, pose: 0 }))];
const girl = (robe, dark, line, sash, shoe) => ({ src: 'girl', C: [robe, dark, '#fff6e6', line, sash, shoe, '#14a58a', '#2b1a33'], yaw: -0.5, pitch: 0.1, box: [-34, -82, 74, 88], k: 3.2, ink: 0.95 });
const smith = (cloth, deep) => ({ src: 'smith', C: [cloth, deep], yaw: -0.5, pitch: 0.1, box: [-40, -82, 76, 88], k: 3.2, ink: 0.95 });
for (const [id, g, s] of [['red', girl('#e02a2a', '#a3182a', GOLD, '#ffb52e', '#7a1420'), smith('#e2322d', '#a81c25')], ['blue', girl('#2b86d8', '#1b4fa4', '#cdefff', '#ffb52e', '#143a78'), smith('#2b86d8', '#1b4f94')], ['gold', girl('#ffb21e', '#e8622a', '#d3222a', '#d3222a', '#b0261e'), smith('#ffb21e', '#e8622a')]]) FIGURES.push(...walk('mask_' + id, g), { ...g, name: `mask_${id}~c0`, ph: 0, pose: 2 }, ...walk('smith_' + id, s));
FIGURES.push(...walk('cub', { src: 'cub', C: ['#2f86dc', '#a8e4ff', '#fff8ea'], yaw: -0.1, pitch: 0.1, box: [-46, -64, 84, 70], k: 2.6, ink: 0.95 }, 6, 2));
FIGURES.push(...[0, 1, 2, 3].map((i) => ({ name: 'bird~' + i, src: 'phoenix', C: [RED], box: [-86, -112, 150, 122], k: 2.3, yaw: -0.35, pitch: 0.12, ink: 1.3, ph: i / 4, pose: 0 })));
