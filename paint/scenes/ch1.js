/* Chapter 1: Before people like us. Early human relatives had no clothes (the book says clothing came ~120,000 years ago),
   so they are drawn with short body hair and no detail. */
'use strict';
const ERE = { kin: 'erectus', sk: '#7a5038', bodyc: '#5a3a28', hairy: 1, hair: 'shag', hc: '#211815' };
const AUS = { kin: 'austral', sk: '#6b4c3a', bodyc: '#44302a', hairy: 1, hair: 'shag', hc: '#2a1f1c' };
const NEA = { kin: 'neander', sk: SK.l1, hair: 'shag', hc: '#7a4022', bulk: 1.12 };

scene('chapter-1', 'Dawn over the East African savanna: a small family of our distant ancestors walks past a lake, with acacia trees, giraffes and a smoking volcano behind them.', () => {
  sky(['#c4504a', '#ee8a58', '#fbc983', '#fdeebf'], 600); sun(330, 505, 62, '#fff7d8', 1.25, '#ffc36a'); wisps(70, 380, '#fff0cf', 12, .55); wisps(120, 420, '#d9605a', 7, .35);
  smoke(792, 330, 250, 62, '#8a6a78', { lean: -.5, op: .7 });
  light({ x: -.5, y: -.5, warm: '#ffd08a', cool: '#5a3a7a', s: .55, h: .45 });
  ridge(560, { a: 40, f: 1.4, s: 4, col: '#c07a80' });
  G({ s: .5, h: .4, r: .1, tx: .1 }, () => P('M500 590C600 540 690 420 752 336C776 326 812 326 836 338C890 420 950 520 1030 570V600H500Z', lg(0, 330, 0, 600, ['#8a5068', '#c98a84']))); glow(794, 334, 60, '#ff8a4a', .5);
  haze(420, 620, '#ffd59a', 0, .6);
  const a = ridge(610, { a: 14, f: 2, s: 9, col: '#cf9a4c', grad: '#a86f38' }); giraffe(560, a(560) + 4, 130); giraffe(626, a(626) + 6, 104, -1); [[120, 220], [920, 170], [430, 80], [700, 70]].forEach(([x, h]) => tree('acacia', x, a(x) + 5, h, '#75802f'));
  water(655, 735, ['#fbcf95', '#b57f98'], { n: 60 }); glitter(330, 658, 735, '#fff3c8', 80, 60); for (let i = 0; i < 26; i++) { const x = rr(560, 960), y = rr(668, 700); heron(x, y, rr(17, 24), rnd() < .5 ? 1 : -1, { c: '#f29a92', lc: '#c8605a' }); }
  const g = ridge(752, { a: 16, f: 2, s: 12, col: '#94652f', grad: '#3d2a30', hl: .5 }); tufts(g, 130, ['#c48a3c', '#7a5628', '#e0a850'], { h: [14, 46] });
  const cast = { kx: 1.3, ky: .24, a: .3, blur: 4 };
  fig({ x: 250, y: 838, h: 268, p: 'walk', ...AUS, pN: TOOL.stone(17), e: 'calm', cast }); fig({ x: 400, y: 846, h: 246, p: 'walk', ...AUS, fem: 1, aF: [30, 20], e: 'smile', cast }); fig({ x: 486, y: 846, h: 150, age: 'k', p: 'walk', ...AUS, aN: [-60, -120], e: 'open', cast }); fig({ x: 640, y: 842, h: 276, p: 'walk', ...AUS, e: 'calm', look: [.4, -.4], pN: TOOL.stick(230, '#5a3a28', 8, .7, 12), cast });
  grass(1016, 90, ['#4a3426', '#6e4c28', '#2f2229'], { h: [60, 190], seed: .35, sc: '#c98f4a' }); flock(520, 250, 9, 15, '#6a3448', { v: 1 });
});

scene('stone-tools', 'By a lake in Kenya 3.3 million years ago, a human ancestor strikes one stone against another. Sharp flakes fly off while a youngster watches closely.', () => {
  sky(['#6fb3c4', '#bfe0d2', '#f9eecb'], 470); sun(800, 150, 40, '#fffbe6', .9, '#ffe9a8'); cloud(240, 170, 230); cloud(520, 110, 150);
  light({ x: .6, y: -.8, warm: '#ffe6a6', cool: '#4f4a8a' });
  ridge(430, { a: 60, f: 1.6, s: 5, col: '#9fb0a8' }); ridge(462, { a: 34, f: 2, s: 7, col: '#b7a878' }); haze(330, 500, '#fbf0cd', 0, .5);
  water(470, 620, ['#8fd0cc', '#3f93a0'], { n: 90 }); glitter(800, 478, 600, '#fffbe0', 90, 46); reeds(70, 640, 16, 190, '#6f8a3c'); reeds(150, 632, 9, 130, '#86a04a'); heron(905, 600, 120, -1, { c: '#e9eef0' }); L('M860 600h90', '#dff3ee', 3, { op: .5 });
  const g = ridge(628, { a: 10, f: 2, s: 3, col: '#cfae74', grad: '#a37848', tx: .1 }); pebbles(660, 960, 120, ['#b7a994', '#8f8474', '#d6cab2', '#9a7a62']);
  rock(560, 820, 210, 74, '#7d776f'); // anvil
  fig({ x: 330, y: 846, h: 590, p: 'kneel', ...AUS, aN: [50, 84], aF: [56, 82], lean: 18, nod: 16, look: [.3, .9], e: 'focus', front: J => { at(J.gN[0] + 36, J.gN[1] - 4, () => V(sm([[-66, 10], [-52, -44], [4, -62], [58, -38], [66, 14], [24, 46], [-34, 44]]), '#8c7f72', { r: .22, tx: .16, h: .5 })); } });
  for (let i = 0; i < 9; i++) flake(560 + rr(-120, 130), 742 - rr(0, 170), rr(16, 34), rr(0, 360), '#a39687'); [[466, 752, 440, 744], [482, 724, 462, 706], [676, 744, 704, 734], [664, 716, 686, 694]].forEach(q => T([[q[0], q[1]], [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], [q[2], q[3]]], 7, 1, '#fff6d8', { op: .9 }));
  fig({ x: 790, y: 880, h: 420, age: 'k', d: -1, p: 'squat', ...AUS, aN: [50, 96], aF: [56, 104], look: [.2, .3], e: 'o' });
  for (let i = 0; i < 16; i++) flake(rr(430, 740), rr(842, 900), rr(20, 44), rr(-90, 90), pick(['#a39687', '#8a7d70', '#c0b4a2'])); grass(1012, 34, ['#8d8a3f', '#6d7436', '#b3a452'], { h: [40, 120], x0: 640 });
});

scene('homo', 'A family album of our genus: an early human mother and child in Ethiopia in the middle, and around them cousins who lived later, from Homo erectus and Neanderthals to the small people of Flores.', () => {
  P(FULL, lg(0, 0, 0, 1000, ['#3a2a3e', '#6a4640'])); for (let i = 0; i < 40; i++) P(el(rr(0, 1000), rr(0, 1000), rr(40, 150), rr(20, 70), rr(-30, 30)), pick(['#7a5448', '#33243a', '#5a3c48']), { op: .16 });
  const frame = (x, y, r, bg, who) => { P(ci(x + 6, y + 12, r + 12), DARK, { op: .4, cm: 'multiply', blur: 10 }); clip(ci(x, y, r), () => { bg(x, y, r); light({ x: -.5, y: -.8 }); who(x, y, r); P(ci(x, y, r), rg(x, y, r, [[.7, al(DARK, 0)], [1, al(DARK, .32)]]), { cm: 'multiply' }); }); G({ s: .5, h: .6, r: .4 }, () => L(ci(x, y, r + 4), '#d9b27a', r * .07 + 4)); };
  const bust = (x, y, r, o) => fig({ x, y: y + r * 3.35, h: r * 4.2, sh: 0, ...o });
  frame(200, 205, 152, (x, y, r) => { P(ci(x, y, r), lg(0, y - r, 0, y + r, ['#f2a25a', '#fbe3a4'])); tree('acacia', x + 80, y + 120, 170); }, (x, y, r) => bust(x - 10, y, r, { ...ERE, p: 'stand', e: 'calm' }));
  frame(800, 205, 152, (x, y, r) => { P(ci(x, y, r), lg(0, y - r, 0, y + r, ['#8fb6cf', '#eef3f2'])); for (let i = 0; i < 5; i++) tree('pine', x - 130 + i * 62, y + 130, 130, '#4a6f6a', { snow: 1 }); }, (x, y, r) => { bust(x + 8, y, r, { ...NEA, d: -1, ...WEAR.furs('#8a6a4c'), beard: 'full', e: 'smile' }); snow(24, { y0: 60, y1: 350 }); });
  frame(182, 800, 138, (x, y, r) => { P(ci(x, y, r), lg(0, y - r, 0, y + r, ['#5a4a6a', '#c98a6a'])); P(sm([[x - 160, y + 150], [x - 90, y - 60], [x - 10, y + 40], [x + 60, y - 90], [x + 170, y + 150]]), '#4a3a58'); }, (x, y, r) => bust(x - 6, y, r, { kin: 'neander', sk: SK.m1, hair: 'long', hc: HC.black, ...WEAR.furs('#6f5442'), fem: 1, e: 'smile' }));
  frame(822, 800, 138, (x, y, r) => { P(ci(x, y, r), lg(0, y - r, 0, y + r, ['#4f9a7a', '#cfe6a0'])); for (let i = 0; i < 9; i++) T([[x - 150 + i * 36, y + 150], [x - 150 + i * 38, y], [x - 130 + i * 32, y - 130]], 26, 2, pick(['#2f6f50', '#3f8a5a', '#246048'])); elephant(x + 74, y + 122, 92, -1); }, (x, y, r) => bust(x - 24, y, r, { ...ERE, sk: '#8a5c3c', age: 'k', hc: '#2a1c16', h: r * 3.7, y: y + r * 2.78, e: 'smile' }));
  frame(500, 505, 262, (x, y, r) => { P(ci(x, y, r), lg(0, y - r, 0, y + r, ['#4f9fb8', '#cfe8d8', '#f6e2a8'])); cloud(x - 110, y - 130, 170); ridge(y + 60, { a: 40, f: 2.4, s: 3, col: '#b3a46a' }); tree('acacia', x + 170, y + 130, 210); ridge(y + 130, { a: 14, f: 2, s: 6, col: '#cda85a', grad: '#9a7238' }); }, (x, y, r) => { const J = fig({ x: x - 20, y: y + 760, h: 1010, sh: 0, ...ERE, sk: '#7f5438', fem: 1, hair: 'mane', p: 'stand', aN: [40, 118], nod: 12, look: [.6, .5], e: 'smile' }); at(x + 108, y + 118, () => { G({ r: .24, s: .45, g: .4 }, () => { P(hull([[0, 60, 74], [20, 150, 90], [-60, 150, 70]]), '#5a3a28'); }); at(-4, -30, [-1.28, 1.28], -8, () => head({ ...ERE, sk: '#8a5c40', hc: '#2a1c18', hair: 'shag', v: 'q', look: [.5, -.6], e: 'open' })); }); });
  sparks(500, 960, 20, 460, 900, ['#ffdf9a', '#ffc46a']);
}, { vig: .3 });

scene('hand-axes', 'How to make a hand axe: from a rough stone to a sharp teardrop, laid out in a row. Behind, a Homo erectus toolmaker shows two children the finished tool.', () => {
  sky(['#efb56a', '#f8dc9e', '#fdf1ce'], 560); sun(180, 170, 50, '#fffbe2', 1); light({ x: -.6, y: -.75, warm: '#ffe3a0', cool: '#5c3f80' });
  ridge(470, { a: 70, f: 1.5, s: 14, col: '#d9a36a' }); cliff('M640 520L690 330L760 300L840 316L920 280L1020 300V640H620Z', '#c98358', { n: 7 }); haze(300, 560, '#fbe3ae', 0, .55); tree('acacia', 90, 560, 230, '#8a8a3c');
  ridge(556, { a: 16, f: 2, s: 16, col: '#d8a95c', grad: '#a06a3c', tx: .08 }); tufts(566, 50, ['#b9883e', '#8f6a34'], { dy: [0, 60] });
  fig({ x: 470, y: 770, h: 560, p: 'floor', ...ERE, aN: [54, 128], aF: [36, 92], lean: 4, look: [.6, .2], e: 'smile', pN: () => handAxe(0, 34, 96, 10, '#9a938c') });
  fig({ x: 700, y: 772, h: 360, age: 'k', d: -1, p: 'kneel', ...ERE, aN: [72, 118], aF: [80, 122], look: [0, -.5], e: 'open' }); fig({ x: 836, y: 790, h: 330, age: 'k', d: -1, p: 'squat', ...ERE, hc: '#3a221a', hair: 'mane', look: [0, -.3], e: 'o' });
  G({ s: .3, h: .3, r: .08, tx: .12 }, () => P('M-20 830C200 800 800 800 1020 830V1020H-20Z', '#8a5a3c')); pebbles(850, 990, 40, ['#a5785a', '#77503c']);
  const y = 930; shadow(150, y, 92, 18); V(sm([[70, y - 10], [58, y - 80], [100, y - 138], [170, y - 146], [236, y - 100], [240, y - 30], [190, y]]), '#8f867b', { r: .2, tx: .18, h: .5 });
  shadow(368, y, 84, 18); G({ s: .55, h: .5, r: .16, tx: .14 }, () => { const d = sm([[296, y - 8], [282, y - 74], [316, y - 142], [378, y - 168], [434, y - 120], [446, y - 46], [420, y]]); P(d, '#948b80'); clip(d, () => { [[320, -150, 40], [410, -140, 38], [440, -70, 34], [290, -90, 30], [360, -30, 40]].forEach(([a, b, r]) => P(ci(a, y + b, r), lt('#948b80', .24), { op: .8 })); L(`M330 ${y - 110}L370 ${y - 90}L404 ${y - 104}M370 ${y - 90}L356 ${y - 52}`, '#5c534c', 3, { op: .5 }); }); });
  shadow(590, y, 76, 16); handAxe(590, y, 196, -5, '#9c948a'); shadow(812, y, 80, 17); handAxe(812, y, 232, 7, '#a9a197'); glow(812, y - 120, 200, '#fff0c0', .22);
  for (let i = 0; i < 34; i++) flake(rr(230, 900), rr(918, 968), rr(10, 26), rr(-90, 90), pick(['#b5ab9e', '#8a8076', '#cdc3b4']));
});

scene('bone-tools', 'At Olduvai Gorge in Tanzania, an early human chips a sharp edge onto a huge elephant bone with a stone. Red cliffs show layer upon layer of time.', () => {
  sky(['#58a6c9', '#b6dbd8', '#f8eccb'], 420); cloud(720, 120, 260); cloud(430, 180, 150); light({ x: -.6, y: -.8, warm: '#ffeab8', cool: '#5a4688' });
  G({ s: .4, h: .4, r: .04, tx: .12 }, () => { const d = 'M-20 330L70 262L190 268L250 230L380 246L420 300L560 330L640 296L700 220L860 206L1020 236V640H-20Z'; P(d, '#cf8a5c'); clip(d, () => { [['#e0b07a', 250, 40], ['#a8503a', 300, 34], ['#d99a68', 340, 30], ['#8f4236', 384, 44], ['#d7a878', 430, 26], ['#b1604a', 462, 40], ['#e4bd8c', 506, 30], ['#9a5444', 540, 60]].forEach(([cc, y, h], i) => { const p = []; for (let x = -20; x <= 1020; x += 40) p.push([x, y + nz(x / 90, i, 3) * 26]); const q = p.map(r => [r[0], r[1] + h]).reverse(); P(po(p.concat(q)), cc, { op: .85 }); }); }); });
  for (let i = 0; i < 9; i++) bush(rr(0, 1000), rr(570, 610), rr(40, 90), '#8a9a4a'); haze(260, 620, '#f7d9ae', 0, .35);
  ridge(606, { a: 12, f: 2, s: 5, col: '#dcae78', grad: '#a86a44', tx: .12 }); pebbles(640, 960, 80, ['#c99a72', '#a06a4c', '#e6c8a0']);
  G({ s: .5, h: .5, r: .24 }, () => { for (let i = 0; i < 6; i++) { const x = 640 + i * 54; T([[x, 760 + i * 3], [x + 26, 640 - i * 6], [x + 92, 560 + i * 6], [x + 132, 600 + i * 12]], 19, 5, i % 2 ? '#eadfc6' : '#ddd0b4'); } P(cap([640, 764], [930, 790], 15, 13), '#d6c8aa'); }); G({ s: .5, h: .5, r: .24 }, () => { P(taperPath([[950, 838], [860, 872], [748, 852], [690, 764]], 27, 5), '#f4ecd8'); P(taperPath([[984, 800], [900, 838], [800, 824], [752, 752]], 22, 4), '#e2d6ba'); });
  G({ s: .55, h: .5, r: .3 }, () => { at(500, 838, 1, -8, () => { P(cap([-150, 0], [110, 0], 24, 22), '#efe6d0'); blobs([[-158, -20, 26], [-160, 18, 28], [118, -18, 24], [122, 16, 26]], '#f4ecd8'); P('M96 -26L150 -16L170 4L150 22L98 26Z', '#d8c8a8'); L('M104 -20L128 -6L112 6L140 12M150 -14L136 2', '#a08c70', 3, { op: .7 }); }); }); shadow(500, 872, 190, 20, .35);
  fig({ x: 330, y: 872, h: 590, p: 'kneel', ...ERE, aN: [70, 40], aF: [40, 30], lean: 24, nod: 14, look: [.5, .9], e: 'focus', pN: TOOL.stone(30, '#77706a') });
  [[600, 800], [628, 776], [576, 782]].forEach(([x, y]) => P(po([[x, y], [x + 16, y - 7], [x + 11, y + 9]]), '#fff7e2')); [[640, 900, 100, -60], [716, 916, 84, -72], [790, 906, 96, -66]].forEach(([x, y, l, r]) => at(x, y, 1, r, () => V('M0 0C-12 -20 -11 -70 0 -100C11 -70 12 -20 0 0Z', '#efe5cc', { r: .3 })));
  gull(560, 170, 60, -1, { c: '#5a4a44', w: '#6a5850' }); gull(660, 130, 44, 1, { c: '#5a4a44', w: '#6a5850' }); grass(1016, 26, ['#a08a44', '#7a7038'], { h: [40, 110], x0: 660 });
});

scene('fire', 'Night in Wonderwerk Cave, a million years ago: a family of Homo erectus sits close around a fire. Outside in the dark, the eyes of hyenas glint, but they stay away.', () => {
  sky(['#0b1030', '#1b2658', '#3b4a86'], 640); stars(170, 520); milky(.32, 60, 420); moon(500, 262, 32, { ph: .32 }); ridge(560, { a: 40, f: 2, s: 3, col: '#1a2350' }); ridge(620, { a: 18, f: 2, s: 6, col: '#141a3e', grad: '#0e1230' }); tree('acacia', 420, 600, 160, '#141c40', { t: '#10163a', sh: 0 });
  [[560, 588], [712, 600], [800, 578]].forEach(([x, y]) => { glow(x + 9, y, 22, '#ffe27a', .55); P(el(x, y, 4.4, 3.4) + el(x + 18, y - 1, 4.4, 3.4), '#ffe88a'); });
  light({ p: [520, 760], far: 420, amb: '#3b3560', warm: '#ffc070', cool: '#3a2050', s: .62, h: .62 });
  caveFrame('M250 660C190 470 270 250 420 180C560 110 760 130 840 250C920 370 900 540 850 660Z', '#8a5440', { r: .04 });
  G({ s: .3, h: .2, r: .04 }, () => P('M-20 652C200 630 800 630 1020 652V1020H-20Z', lg(0, 640, 0, 1000, ['#8f573c', '#3a2230']))); glow(520, 770, 520, '#ff8f3a', .5); pebbles(700, 960, 40, ['#a0674a', '#6a4238'], {});
  P(sm([[60, 540], [110, 300], [190, 250], [230, 360], [200, 560]]), '#2a1420', { op: .3, blur: 10 }); P(sm([[860, 560], [900, 320], [980, 300], [1010, 560]]), '#2a1420', { op: .3, blur: 10 });
  fig({ x: 330, y: 806, h: 470, p: 'knees', ...ERE, fem: 1, hair: 'mane', aN: [46, 86], e: 'smile', mid: J => {} }); fig({ x: 188, y: 850, h: 500, p: 'floor', ...ERE, hc: '#8d867d', beard: 'full', bc: '#8d867d', aN: [40, 88], e: 'smile' });
  fig({ x: 712, y: 806, h: 480, d: -1, p: 'kneel', ...ERE, aN: [66, 52], pN: TOOL.stick(210, '#6b4430', 11, .3, 58), look: [.2, .6], e: 'calm' });
  fig({ x: 850, y: 872, h: 330, age: 'k', d: -1, p: 'knees', ...ERE, aN: [74, 98], aF: [80, 104], e: 'laugh' }); fig({ x: 392, y: 900, h: 300, age: 'c', p: 'floor', ...ERE, hair: 'mane', aN: [70, 110], aF: [78, 112], look: [.4, 0], e: 'open' });
  fire(540, 838, 1.4, { seed: 4 });
}, { vig: .34 });

scene('cooking', 'Evening at a lake in today’s Israel, 780,000 years ago. Fish roast on hot stones beside the fire, and a parent hands a piece to a hungry child.', () => {
  sky(['#3f5a8a', '#b2799a', '#f3a98a', '#fbd9a0'], 520); wisps(60, 330, '#fbc6a4', 11, .6); sun(210, 432, 40, '#fff0c4', 1.1, '#ffb27a');
  light({ x: -.7, y: -.5, warm: '#ffc890', cool: '#3f3a7a' }); peaks(470, { n: 4, h: 170, col: '#6a6496', col2: '#b98aa4', snow: null }); haze(320, 500, '#f7b79a', 0, .5);
  water(468, 710, ['#f0b39c', '#6a7aa4', '#33527e'], { n: 130 }); glitter(210, 474, 660, '#fff0c8', 80, 60); reeds(60, 700, 18, 230, '#4f6a4a'); reeds(940, 690, 20, 250, '#486448'); reeds(850, 690, 8, 150, '#58744e'); heron(760, 600, 90, -1, { c: '#e0d6de' });
  light({ p: [500, 800], far: 460, amb: '#5a5a92', warm: '#ffbe78', cool: '#3a2a5c', s: .55, h: .55 });
  G({ s: .3, h: .2, r: .05, tx: .08 }, () => P('M-20 690C240 660 760 664 1020 692V1020H-20Z', lg(0, 670, 0, 1000, ['#a87a58', '#5a3f48']))); glow(500, 810, 430, '#ff9a4a', .4); pebbles(720, 970, 60, ['#b58a6a', '#7f5f58']);
  fig({ x: 250, y: 852, h: 520, p: 'floor', ...ERE, fem: 1, hair: 'mane', aN: [48, 70], look: [.4, .6], e: 'smile', pN: () => at(6, 0, 1, 58, () => { V(cap([0, -120], [0, 40], 4, 5), '#6b4a34'); at(0, -110, 1, -90, () => fish(0, 0, 92, 1, '#b8763c', { b: '#e0a860' })); }) });
  fig({ x: 866, y: 852, h: 530, d: -1, p: 'kneel', ...ERE, tN: [726, 642], tF: [738, 672], look: [.4, .5], e: 'smile', pN: () => at(-22, -6, 1, 8, () => fish(0, 0, 104, -1, '#c07d3e', { b: '#ecb869' })) });
  fig({ x: 622, y: 908, h: 300, age: 'c', p: 'stand', ...ERE, tN: [692, 670], tF: [698, 652], look: [.3, -.6], e: 'laugh' });
  fire(480, 838, .95, { seed: 9 }); [[402, 872], [474, 890], [552, 876]].forEach(([x, y], i) => { rock(x, y + 16, 90, 24, '#6f625e', { sh: 0 }); fish(x, y - 12, 82, i % 2 ? -1 : 1, '#b8763c', { b: '#e6b066' }); steam(x, y - 26, 80, 9, '#fff0dc', .45); });
  at(156, 926, 1, 0, () => { fish(280, 24, 120, 1, '#7f98a4', { b: '#dfe6e0' }); });
});

scene('spears', 'Early morning on the South African grassland. A team of hunters with long wooden spears crouches in the tall grass, planning together, while a herd grazes in the mist.', () => {
  sky(['#7f9ec4', '#f2c3a4', '#fce7b8'], 480); sun(720, 330, 54, '#fffbe6', 1.3, '#ffd890'); light({ x: .55, y: -.6, warm: '#ffe0a0', cool: '#4f4a86', s: .55, h: .5 });
  ridge(420, { a: 36, f: 1.7, s: 21, col: '#b39ab0' }); haze(330, 560, '#fdeac4', 0, .85); const r = ridge(500, { a: 12, f: 2, s: 9, col: '#dcb878' }); tree('acacia', 170, r(170) + 4, 150, '#9a9a62');
  [[470, 540, 104, 1, 1], [560, 556, 112, -1, 0], [660, 540, 100, 1, 1], [772, 560, 120, 1, 1], [880, 546, 104, -1, 0], [380, 552, 92, -1, 1]].forEach(([x, y, h, d, g]) => { deer(x, y, h, d, { k: 'gaz', c: '#a8764a', graze: g }); }); haze(460, 640, '#fdeccc', .2, .75);
  field(590, 760, '#d6ab54', { n: 5, h0: 40, h1: 90, g0: 9, g1: 14, plain: 1 });
  const H = { ...ERE, sk: '#6a432e', bodyc: '#553826', bulk: 1.05 };
  fig({ x: 610, y: 880, h: 510, p: 'squat', ...H, aF: [92, 100], pN: TOOL.spear(600, 26, .62), look: [.6, 0], e: 'focus' });
  fig({ x: 390, y: 910, h: 530, p: 'squat', ...H, hc: '#3a241c', pN: TOOL.spear(620, 20, .6), look: [.6, 0], e: 'focus' }); fig({ x: 190, y: 930, h: 540, p: 'squat', ...H, beard: 'full', pN: TOOL.spear(640, 14, .6), look: [.6, .1], e: 'calm' });
  field(850, 1010, '#c9983e', { n: 5, h0: 110, h1: 210, g0: 14, g1: 20, plain: 1 }); grass(1020, 120, ['#a5762c', '#7d5626', '#d9a94c', '#553c2a'], { h: [120, 250], seed: .5, sc: '#efcf84' });
});

scene('shelters', 'At Kalambo Falls in Zambia, 476,000 years ago, early humans lift a notched log into place on top of another. It is the oldest known woodwork in the world.', () => {
  sky(['#79bcc4', '#dcefd8'], 300); light({ x: -.5, y: -.85, warm: '#fff0b8', cool: '#2f5a70' });
  G({ s: .4, h: .35, r: .04, tx: .14 }, () => P('M-20 160C120 120 260 150 340 150L360 640H-20Z', '#6f7d62')); G({ s: .4, h: .35, r: .04, tx: .14 }, () => P('M600 150C740 120 900 130 1020 170V640H580Z', '#64735c'));
  P('M350 146H606V640H344Z', lg(0, 140, 0, 640, ['#f4fbf8', '#b9dfe2', '#e9f6f3'])); for (let i = 0; i < 70; i++) { const x = rr(350, 604), y = rr(150, 520); T([[x, y], [x + rr(-3, 3), y + rr(50, 170)]], rr(3, 11), .6, pick(['#ffffff', '#8fc9d4', '#d6eff0', '#6fb4c4']), { op: .7 }); } for (let i = 0; i < 12; i++) puff(350 + i * 24, 616 + rr(-14, 14), rr(26, 48), '#eef8f6', { op: .8 });
  for (let i = 0; i < 26; i++) { const s = i % 2, x = s ? rr(620, 1010) : rr(-10, 340), y = rr(150, 560); bush(x, y, rr(70, 170), pick(['#3f7a4a', '#5a9450', '#2f6646', '#74a658'])); } tree('palm', 80, 560, 380, '#3f8450', { b: .1 }); tree('palm', 930, 560, 420, '#4a8f50', { b: -.14 }); haze(300, 640, '#e6f5ec', 0, .5);
  water(630, 760, ['#a9dcd8', '#3f8f94'], { n: 80 }); G({ s: .3, h: .3, r: .05, tx: .1 }, () => P('M-20 730C240 700 700 706 1020 738V1020H-20Z', lg(0, 710, 0, 1000, ['#9a7a4c', '#5c4636']))); tufts(748, 80, ['#6f9a44', '#8fb352', '#4f7a3c'], { dy: [0, 230], h: [14, 40] });
  const log = (p, q, r, cc) => { shadow((p[0] + q[0]) / 2, Math.max(p[1], q[1]) + r, Math.abs(q[0] - p[0]) * .55, 18, .35); G({ s: .6, h: .45, r: .3, tx: .12 }, () => { P(cap(p, q, r, r * .92), cc); for (let i = 0; i < 9; i++) { const t = rr(.05, .9), y = rr(-.6, .6) * r; L(`M${f1(lerp(p[0], q[0], t))} ${f1(lerp(p[1], q[1], t) + y)}l${f1((q[0] - p[0]) * .12)} ${f1((q[1] - p[1]) * .12)}`, dk(cc, .35), 3, { op: .6 }); } }); P(el(q[0], q[1], r * .5, r * .92), '#e2bd86'); L(el(q[0], q[1], r * .28, r * .56), '#b98a54', 3); };
  log([230, 876], [560, 868], 34, '#8a6040'); log([470, 930], [860, 906], 38, '#7a5438');
  P('M600 872h88l-10 34h-68Z', '#e2bd86'); L('M606 876l10 28M682 876l-8 26', '#a87c4a', 3);
  fig({ x: 408, y: 890, h: 560, p: 'carry', ...ERE, aN: [22, 74], aF: [30, 78], lean: 10, look: [.4, .5], e: 'focus' }); fig({ x: 884, y: 900, h: 570, d: -1, p: 'carry', ...ERE, hc: '#3a241c', aN: [22, 74], aF: [30, 78], lean: 10, look: [.4, .5], e: 'focus' });
  log([448, 604], [856, 600], 33, '#94683f'); P('M612 636h76l-8 -26h-58Z', '#e2bd86');
  fig({ x: 150, y: 930, h: 520, p: 'kneel', ...ERE, fem: 1, hair: 'mane', aN: [66, 30], look: [.4, .9], e: 'focus', pN: () => handAxe(8, 60, 84, 186) }); for (let i = 0; i < 22; i++) P(el(rr(200, 330), rr(900, 950), rr(5, 12), 3, rr(-60, 60)), '#eccb98');
});

scene('levallois', 'A Neanderthal toolmaker plans several steps ahead. Glowing lines show the picture in her mind: shape the stone like a tortoise shell, then strike off one perfect flake.', () => {
  caveWall(['#c98a5e', '#5a3a44'], 420, 620, 820); light({ x: -.5, y: -.8, warm: '#ffdca0', cool: '#4a2f66' });
  beam([[-20, -20], [330, -20], [760, 1000], [120, 1000]], '#ffe7b0', .36); G({ s: .3, h: .3, r: .04, tx: .1 }, () => P('M-20 780C260 750 760 754 1020 786V1020H-20Z', '#7a4f3e'));
  glow(690, 250, 330, '#ffd27a', .3); const go = '#ffe3a0';
  const core = (x, y, s, n) => at(x, y, s, 0, () => { const p = sm([[-90, 10], [-70, -46], [0, -66], [72, -44], [92, 12], [50, 52], [-50, 52]]); glow(0, 0, 130, '#ffc86a', .3); L(p, go, 6); if (n > 0) L('M-90 10L-46 -8M-70 -46L-34 -30M0 -66L4 -42M72 -44L40 -26M92 12L50 4M50 52L28 28M-50 52L-26 28', go, 4, { op: .9 }); if (n > 1) { P(sm([[-46, -6], [-30, -30], [6, -42], [42, -26], [50, 6], [26, 28], [-26, 28]]), go, { op: .3 }); L(sm([[-46, -6], [-30, -30], [6, -42], [42, -26], [50, 6], [26, 28], [-26, 28]]), '#fff6d8', 5); } });
  core(420, 150, .82, 0); core(630, 118, .9, 1); core(846, 176, 1, 2); L('M512 134q22 -16 42 -14M738 126q24 2 40 16', go, 5); L('M546 112l12 8l-10 11M768 128l10 15l-17 3', go, 5);
  at(872, 380, 1, 14, () => { glow(0, 0, 150, '#ffd27a', .5); V(sm([[-62, 8], [-40, -40], [8, -58], [56, -36], [66, 10], [34, 40], [-34, 40]]), '#d9c3a0', { r: .2, h: .6 }); L('M-30 -20L6 -2L40 -16M6 -2L4 32', '#9a8468', 3, { op: .6 }); }); L('M856 268v44M846 300l10 15l11 -14', go, 5);
  for (let i = 0; i < 9; i++) P(ci(560 - i * 15, 320 + i * 22, 13 - i * .9), go, { op: .5 });
  fig({ x: 370, y: 890, h: 680, p: 'floor', ...NEA, fem: 1, hair: 'long', hc: '#8a4a26', ...WEAR.furs('#8f6c4c'), aN: [50, 104], aF: [40, 96], nod: 6, look: [.6, -.2], e: 'smile', front: J => at(J.gN[0] + 22, J.gN[1] + 20, () => V(sm([[-58, 14], [-48, -34], [2, -52], [52, -32], [62, 14], [26, 40], [-32, 40]]), '#8f857a', { r: .18, tx: .16, h: .5 })) });
  fig({ x: 760, y: 900, h: 500, age: 't', d: -1, p: 'kneel', ...NEA, ...WEAR.furs('#73584a'), hc: '#5a3420', look: [.4, -.4], e: 'o', aN: [30, 80] });
  for (let i = 0; i < 26; i++) flake(rr(470, 720), rr(880, 960), rr(12, 34), rr(-90, 90), pick(['#a8a096', '#8a8178', '#c4bbae']));
}, { vig: .3 });

scene('fire-making', 'By a pond in a dark English forest, 400,000 years ago, an early Neanderthal strikes flint against pyrite. Sparks shower onto dry fungus, and a tiny flame begins.', () => {
  sky(['#0d1a2e', '#1f3a4c', '#48676a'], 620); stars(70, 320); moon(170, 150, 34, { ph: .62, gc: '#bfe0e8' }); light({ p: [560, 790], far: 330, amb: '#33506a', warm: '#ffc268', cool: '#22304e', s: .62, h: .7 });
  for (let i = 0; i < 16; i++) { const x = i * 68 + rr(-20, 20); T([[x, 640], [x + rr(-8, 8), 300], [x + rr(-14, 14), -30]], rr(18, 44), rr(8, 18), pick(['#1c3444', '#16293a', '#244250'])); } canopy(190, '#1b3644', 26);
  water(600, 700, ['#4f7480', '#203a4c'], { n: 50 }); glitter(170, 604, 690, '#dff0f0', 40, 26); reeds(900, 700, 14, 150, '#2c4a48'); G({ s: .3, h: .2, r: .05 }, () => P('M-20 690C250 664 760 668 1020 694V1020H-20Z', lg(0, 680, 0, 1000, ['#3f5a4c', '#1a2632']))); glow(560, 800, 330, '#ff9a3c', .45); tufts(716, 90, ['#4a6a4c', '#6a7a4a', '#2c4438'], { dy: [0, 250], h: [16, 50] });
  fig({ x: 330, y: 930, h: 760, p: 'kneel', ...NEA, beard: 'full', cloak: { c: '#7a5a42', len: .5, fur: 1 }, ...WEAR.hide('#8a6a4a'), aN: [58, 66], aF: [68, 74], lean: 20, nod: 14, look: [.5, .8], e: 'focus', pN: () => V(sm([[-22, 8], [-16, -24], [16, -28], [28, -2], [10, 22]]), '#4a4a55', { r: .3, h: .6 }), pF: () => V(sm([[-20, 12], [-18, -16], [8, -26], [26, -6], [14, 20]]), '#c9a24a', { r: .3, h: .6 }) });
  fig({ x: 830, y: 930, h: 560, age: 'k', d: -1, p: 'knees', ...NEA, bulk: 1, cloak: { c: '#6a4c3a', len: .6, fur: 1 }, ...WEAR.hide('#7a5c42'), hc: '#a5582a', aN: [60, 96], look: [.2, .6], e: 'o' });
  const sx = 578, sy = 726; glow(sx, sy, 130, '#fff0b0', .8); for (let i = 0; i < 44; i++) { const a = rr(.15, .95) * PI * .9 + .1, l = rr(26, 130), x = sx + Math.cos(a) * l * .9, y = sy + Math.sin(a) * l; L(`M${f1(sx + Math.cos(a) * l * .4)} ${f1(sy + Math.sin(a) * l * .4)}L${f1(x)} ${f1(y)}`, pick(['#ffe9a0', '#ffc04a', '#ff9a34']), rr(1.6, 4)); P(ci(x, y, rr(1.6, 4)), '#fff6d0'); } twinkle(sx, sy, 15, '#fff6d0');
  G({ r: .2 }, () => { for (let i = 0; i < 70; i++) { const a = rr(-1, 1); T([[580 + a * 90, 896], [580 + a * 74 + rr(-10, 10), 870 - rr(0, 14)], [580 + a * 50 + rr(-26, 26), 846 - rr(0, 24)]], 5, 1, pick(['#c9a05a', '#a87e42', '#e2c27c'])); } }); fire(584, 868, .34, { logs: 0, stones: 0, sparks: 0, seed: 7 }); smoke(590, 826, 230, 26, '#c9d4d2', { lean: .16, op: .35 });
}, { vig: .34 });
