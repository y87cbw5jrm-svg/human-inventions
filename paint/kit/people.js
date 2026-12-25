/* People. fig({...}) draws a person from a skeleton, dresses them, and returns where the joints ended up.

   x, y   ground point under the body        h   standing height        d   1 faces right, -1 faces left
   v      'q' three-quarter, 'p' profile, 'f' front, 'b' back
   age    'a' adult, 't' teenager, 'k' child about 10, 'c' small child
   p      a named pose (POSE), any of whose angles can be overridden:
          lean, nod (degrees, + = forward), aN aF (near and far arm) and lN lF (near and far leg),
          each [upper, lower] measured from straight down, + = forward (or outward in 'f' and 'b')
   sk hair hc e look beard hat hatc …        the head (see head())
   top skirt legs shoe belt over neck        the clothes (or use a WEAR preset with w:)
   pN pF                                     things held in the near and far hand: drawn at the hand, upright  */
'use strict';
const SK = { d1: '#3f281a', d2: '#5b3a26', d3: '#7b4f33', m1: '#99683f', m2: '#b5835a', m3: '#cb9a70', l1: '#e0b089', l2: '#eec5a2', l3: '#f5d6bb' };
const HC = { black: '#1f1a1c', dark: '#35231b', brown: '#5d3a24', chest: '#7a4427', red: '#a5502a', blond: '#cfa052', grey: '#a39c94', white: '#e6e1d8' };
const PROP = {
  a: { hd: .172, nk: .032, to: .288, th: .236, sh: .224, ua: .162, fa: .146, hn: .07 },
  t: { hd: .186, nk: .03, to: .282, th: .234, sh: .22, ua: .158, fa: .142, hn: .068 },
  k: { hd: .208, nk: .024, to: .282, th: .222, sh: .208, ua: .15, fa: .134, hn: .066 },
  c: { hd: .25, nk: .014, to: .29, th: .196, sh: .182, ua: .136, fa: .12, hn: .064 }
};
const POSE = {
  stand: { lean: 2, nod: 0, aN: [6, 16], aF: [-6, 8], lN: [-3, -4], lF: [6, 2] },
  walk: { lean: 5, nod: 0, aN: [-24, -4], aF: [24, 44], lN: [24, 4], lF: [-18, -36] },
  run: { lean: 16, nod: -6, aN: [-48, 34], aF: [46, 112], lN: [64, 8], lF: [-26, -86] },
  chair: { lean: 3, nod: 4, aN: [20, 72], aF: [28, 78], lN: [84, 2], lF: [78, 8] },
  floor: { lean: 5, nod: 6, aN: [18, 62], aF: [26, 66], lN: [76, -72], lF: [88, -80] },
  knees: { lean: 10, nod: 2, aN: [40, 78], aF: [48, 82], lN: [126, 10], lF: [116, 16] },
  kneel: { lean: 8, nod: 8, aN: [24, 66], aF: [32, 72], lN: [64, -86], lF: [56, -87] },
  kneel1: { lean: 8, nod: 6, aN: [24, 66], aF: [32, 72], lN: [88, -2], lF: [-2, -84] },
  tall: { lean: 6, nod: 6, aN: [24, 66], aF: [32, 72], lN: [6, -84], lF: [0, -86] },
  squat: { lean: 26, nod: 0, aN: [44, 60], aF: [52, 66], lN: [112, -24], lF: [100, -20] },
  bend: { lean: 58, nod: 10, aN: [14, 8], aF: [26, 14], lN: [10, -6], lF: [-4, -12] },
  work: { lean: 15, nod: 16, aN: [34, 74], aF: [44, 82], lN: [-2, -6], lF: [12, 2] },
  carry: { lean: -4, nod: 0, aN: [26, 90], aF: [34, 94], lN: [-3, -4], lF: [6, 2] },
  up: { lean: 0, nod: -10, aN: [150, 168], aF: [138, 160], lN: [-4, -4], lF: [7, 3] },
  reach: { lean: 8, nod: 0, aN: [84, 96], aF: [74, 88], lN: [-8, -12], lF: [14, 4] },
  point: { lean: 4, nod: 0, aN: [92, 94], aF: [-6, 14], lN: [-3, -4], lF: [6, 2] },
  hips: { lean: 0, nod: 0, aN: [-34, 40], aF: [8, 14], lN: [-4, -4], lF: [7, 3] },
  throw: { lean: -14, nod: 6, aN: [-112, -168], aF: [82, 96], lN: [-26, -40], lF: [40, 6] }
};
/* clothes, as presets to merge: fig({ ...WEAR.robe('#a33'), … }) */
const WEAR = {
  tunic: (c0, o = {}) => ({ top: { c: c0, sl: .8, neck: 'r', ...o }, skirt: { c: c0, len: .46, fl: 1, ...o }, belt: o.belt }),
  robe: (c0, o = {}) => ({ top: { c: c0, sl: 1.9, sw: 1.25, neck: 'r', ...o }, skirt: { c: c0, len: .97, fl: 1.1, ...o }, belt: o.belt }),
  cross: (c0, o = {}) => ({ top: { c: c0, sl: 1.9, sw: 2.1, neck: 'x', ...o }, skirt: { c: o.sk2 || c0, len: .97, fl: 1.15, ...o, hem: o.hem }, belt: o.belt || dk(c0, .4) }),
  dress: (c0, o = {}) => ({ top: { c: c0, sl: 1.6, neck: 'r', ...o }, skirt: { c: c0, len: .92, fl: 1.8, ...o }, belt: o.belt }),
  wrap: (c0, o = {}) => ({ top: null, skirt: { c: c0, len: .44, fl: .9, ...o }, belt: o.belt || dk(c0, .3) }),
  hide: (c0, o = {}) => ({ top: { c: c0, sl: 0, neck: 'one', fur: 1, ...o }, skirt: { c: c0, len: .42, fl: .95, fur: 1, ...o }, belt: o.belt || '#4a3020' }),
  furs: (c0, o = {}) => ({ top: { c: c0, sl: 1.8, sw: 1.25, neck: 'fur', fur: 1, ...o }, skirt: { c: c0, len: .24, fl: 1.15, fur: 1 }, legs: { c: o.lc || dk(c0, .22), w: 1.25, boots: o.bc || dk(c0, .4), bh: .55 }, belt: o.belt }),
  shirt: (c0, c1, o = {}) => ({ top: { c: c0, sl: 2, neck: 'v', ...o }, legs: { c: c1, w: 1.12 }, shoe: o.shoe || '#3a2a22', belt: o.belt }),
  tee: (c0, c1, o = {}) => ({ top: { c: c0, sl: .7, neck: 'r', ...o }, legs: { c: c1, w: 1.1, to: o.to || 1 }, shoe: o.shoe || '#e8e4da' }),
  suit: (c0, o = {}) => ({ top: { c: c0, sl: 2, neck: 'suit', shirt: '#f3eee2', tie: o.tie || '#7c2f2f', ...o }, skirt: o.tail ? { c: c0, len: o.tail, fl: .8 } : { c: c0, len: .1, fl: .9 }, legs: { c: o.lc || c0, w: 1.08 }, shoe: o.shoe || '#241c1a' }),
  coat: (c0, o = {}) => ({ top: { c: c0, sl: 1.95, sw: 1.2, neck: 'suit', shirt: '#f3eee2', tie: '#f3eee2', ...o }, skirt: { c: c0, len: .5, fl: 1.25, ...o }, legs: { c: o.lc || '#e9dfc8', w: .95, sock: o.sock || '#f1ead8' }, shoe: o.shoe || '#2a201c' }),
  lab: (o = {}) => ({ top: { c: '#f4f1ea', sl: 2, neck: 'suit', shirt: o.sh || '#8fb3c9', tie: o.tie || '#3c5a78' }, skirt: { c: '#f4f1ea', len: .42, fl: 1 }, legs: { c: o.lc || '#4a4a58', w: 1.05 }, shoe: '#2a2422' }),
  apron: (c0, c1, o = {}) => ({ ...WEAR.dress(c0, o), over: { k: 'apron', c: c1 } })
};

/* the head: 100 units tall, centred on 0,0, facing right */
const FACE = {
  q: 'M-37 -8C-39 -36 -19 -51 6 -50C30 -49 42 -31 40 -12C40 -5 39 0 38 6C37 24 27 43 11 48C2 51 -9 48 -17 41C-28 31 -36 13 -37 -8Z',
  p: 'M-36 -8C-38 -37 -17 -51 6 -50C24 -49 35 -37 35 -21C35 -15 35 -11 37 -6L45 8C47 12 44 14 38 14C38 17 40 19 38 22C40 25 39 29 35 30C36 35 36 40 31 44C25 50 13 48 4 42C-6 36 -12 27 -14 19C-28 15 -35 4 -36 -8Z',
  f: 'M-39 -8C-41 -36 -22 -50 0 -50C22 -50 41 -36 39 -8C38 14 30 36 14 46C6 50 -6 50 -14 46C-30 36 -38 14 -39 -8Z',
  neander: 'M-42 -8C-45 -30 -26 -44 4 -43C24 -42 37 -33 40 -20C44 -14 43 -8 41 -2C43 8 43 16 42 23C40 38 28 48 12 48C0 48 -12 42 -20 32C-33 22 -41 8 -42 -8Z',
  erectus: 'M-42 -6C-46 -26 -28 -40 2 -40C20 -40 34 -33 39 -22C44 -17 44 -10 42 -4C45 6 48 14 47 24C46 39 32 49 15 48C1 47 -12 40 -21 28C-33 20 -41 8 -42 -6Z',
  austral: 'M-34 -8C-38 -28 -21 -38 0 -38C16 -38 29 -32 34 -20C38 -14 38 -8 38 -2C51 8 56 21 51 33C46 47 26 51 10 48C-4 46 -17 36 -23 23C-30 16 -33 6 -34 -8Z'
};
function eye(x, y, w, col = '#1e1512') { P(el(x, y, 3.9 * w, 5.3), col); P(ci(x + 1.1 * w, y - 1.9, 1.35), '#fff', { op: .9 }); }
const HAIRCAP = {
  q: 'M40 -13C42 -25 35 -33 23 -34C7 -35 -7 -30 -13 -16C-17 -8 -16 -1 -18 5C-23 -5 -31 -3 -30 7C-29 14 -27 18 -25 23C-36 21 -44 8 -45 -10C-47 -44 -21 -61 8 -60C35 -59 49 -38 40 -13Z',
  p: 'M35 -21C33 -30 25 -35 14 -33C0 -31 -8 -24 -10 -12C-11 -5 -12 0 -14 5C-19 -5 -27 -3 -26 7C-25 13 -24 17 -22 22C-35 20 -43 6 -44 -10C-46 -44 -20 -61 6 -60C28 -59 39 -42 35 -21Z',
  f: 'M-41 4C-52 -38 -32 -61 0 -61C32 -61 52 -38 41 4C40 -9 36 -21 28 -31C12 -26 -12 -25 -25 -33C-34 -23 -40 -10 -41 4Z',
  b: 'M-41 14C-52 -36 -32 -61 0 -61C32 -61 52 -36 41 14C36 34 22 42 0 42C-22 42 -36 34 -41 14Z'
};
function blobs(list, col) { list.forEach(([x, y, r]) => P(ci(x, y, r), col)); }

/* hair that falls behind the head and shoulders (drawn before the body) */
function hairBack(o) {
  const hc = o.hc, v = o.v, q = v === 'f' || v === 'b';
  const k = o.hair;
  if (k === 'long' || k === 'longb') G({ r: .12 }, () => P(q ? 'M-42 -20C-58 20 -56 62 -46 92C-20 100 20 100 46 92C56 62 58 20 42 -20Z' : 'M8 -52C-40 -58 -58 -20 -54 24C-54 54 -58 74 -50 94C-30 104 -4 98 8 88C16 60 0 30 -6 10Z', hc));
  if (k === 'mane' || k === 'shag') G({ r: .14 }, () => { const L1 = k === 'mane' ? 34 : 12; P(q ? 'M-46 -20C-52 6 -50 30 -40 44L40 44C50 30 52 6 46 -20Z' : 'M6 -54C-34 -60 -54 -34 -52 -4C-52 16 -50 30 -44 40L-6 42L4 26Z', hc); const n = q ? 9 : 7; for (let i = 0; i < n; i++) { const x = q ? lerp(-42, 42, i / (n - 1)) : lerp(-50, -2, i / (n - 1)), l = L1 + rr(4, 16); T([[x * .92, 14], [x + rr(-4, 2), 36], [x + (q ? x * .12 : -5) + rr(-5, 5), 40 + l]], 19, 1.5, pick([hc, lt(hc, .07), dk(hc, .1)])); } });
  if (k === 'locs') G({ r: .3 }, () => { for (let i = 0; i < 8; i++) { const x = q ? -44 + i * 12.5 : -50 + i * 7.5; L(`M${x * .8} -20C${x} 10 ${x - 2} 40 ${x + rr(-4, 4)} ${66 + rr(0, 20)}`, i % 2 ? hc : lt(hc, .1), 9); } });
  if (k === 'pony') G({ r: .25 }, () => P('M-36 -34C-62 -44 -78 -20 -72 14C-70 34 -76 44 -84 52C-62 54 -50 34 -50 10C-50 -8 -46 -18 -34 -22Z', hc));
  if (k === 'braid') G({ r: .3 }, () => { for (let i = 0; i < 7; i++) P(el(-44 - Math.sin(i * .5) * 5, 4 + i * 15, 10 - i * .6, 9.5, i % 2 ? 24 : -24), i % 2 ? hc : lt(hc, .08)); P(re(-55, 105, 14, 8, 3), o.tie || '#c0483a'); });
}
/* a face and everything on it */
function head(o) {
  const v = o.v || 'q', sk = o.sk || SK.m2, kin = o.kin, hc = o.hc || HC.dark, k = o.hair || 'short', e = o.e || 'smile', dkk = dk(sk, .42), lip = mix(sk, '#8a2a2a', .5);
  const cloth = o.hatc || '#b8452f', W = o.wide || 1;
  if (v === 'b') { // from behind
    G(() => { P(FACE.f, sk); blobs([[-39, 4, 8], [39, 4, 8]], sk); });
    if (k !== 'bald') G({ r: .2 }, () => { if (k === 'afro' || k === 'curly') blobs([[-30, -28, 26], [0, -42, 28], [30, -28, 26], [-36, 0, 22], [36, 0, 22], [0, 0, 40]], hc); else P(HAIRCAP.b, hc); if (k === 'bun' || k === 'top') P(ci(0, k === 'top' ? -66 : -24, 17), lt(hc, .06)); if (k === 'long') P('M-42 -10C-52 30 -50 70 -42 92C-14 100 14 100 42 92C50 70 52 30 42 -10Z', hc); });
    hat(o, v, cloth); return;
  }
  at(0, 0, [W, 1], 0, () => {
    G({ r: .24, s: .4, h: LT.h * .6, g: .38 }, () => {
      P(kin ? FACE[kin] : FACE[v], sk);
      if (v === 'f') blobs([[-39, 3, 8], [39, 3, 8]], sk); else if (!kin) P(el(-22, 5, 7.5, 11, -8), sk); else P(el(-24, 2, 8, 11), sk);
    });
    if (v !== 'f') L('M-25 -1C-20 -4 -17 2 -20 9', dkk, 2, { op: .55 });
    if (kin) { P(kin === 'austral' ? el(30, 22, 23, 21) : el(28, 24, 19, 18), lt(sk, .12), { op: .6 }); G({ s: .5 }, () => P(kin === 'neander' ? 'M-6 -13C8 -25 32 -26 43 -12C36 -10 30 -13 21 -11C12 -10 3 -8 -6 -13Z' : 'M-8 -12C8 -27 34 -27 44 -11C37 -8 30 -12 20 -10C11 -9 2 -6 -8 -12Z', dk(sk, .14))); }
    // cheeks
    const bl = mix(sk, '#d8452f', .45);
    if (v === 'f') { glow(-22, 18, 14, bl, .5, 'source-over'); glow(22, 18, 14, bl, .5, 'source-over'); } else { glow(1, 18, 15, bl, .5, 'source-over'); if (v === 'q') glow(33, 18, 9, bl, .4, 'source-over'); }
    // eyes and brows
    const lk = o.look || [0, 0], ex = v === 'f' ? [-15, 15] : v === 'p' ? [25] : kin ? [9, 29] : [7, 28], ey = (kin ? 1 : -1) + lk[1] * 4, ew = v === 'p' ? [.85] : v === 'f' ? [1, 1] : [1, .82], ox = lk[0] * 4;
    const shut = e === 'sleep' || e === 'laugh' || o.shut;
    ex.forEach((x, i) => {
      if (shut) L(e === 'laugh' ? `M${x - 6 * ew[i]} ${ey + 2}Q${x} ${ey - 6} ${x + 6 * ew[i]} ${ey + 2}` : `M${x - 6 * ew[i]} ${ey - 1}Q${x} ${ey + 5} ${x + 6 * ew[i]} ${ey - 1}`, '#241815', 2.8);
      else { eye(x + ox, ey, ew[i] * (e === 'o' ? 1.12 : 1)); if (lk[1] > .4) L(`M${x + ox - 6 * ew[i]} ${ey - 4}Q${x + ox} ${ey - 8} ${x + ox + 6 * ew[i]} ${ey - 4}`, dk(sk, .5), 2.6); }
      const by = -15 + (e === 'o' ? -5 : 0) + (kin ? 1 : 0), sl = e === 'sad' || e === 'worry' ? (v === 'f' ? (i ? 3 : -3) : i ? 2.5 : -3) : e === 'focus' ? (v === 'f' ? (i ? -3 : 3) : i ? -2 : 2.5) : 0;
      if (!kin) L(`M${x - 7 * ew[i]} ${by + (v === 'f' && i === 0 ? -sl : -sl * -1) * .8}Q${x} ${by - 4.5} ${x + 7 * ew[i]} ${by + (v === 'f' && i === 0 ? sl : -sl) * .8}`, o.brow || dk(hc === HC.white || hc === HC.grey ? '#8d867d' : hc, .1), 3.4);
    });
    // nose
    const nc = dk(sk, .3), ns = o.nose || 1;
    if (v === 'f') { L(`M-1 -2C${3 * ns} 5 ${5 * ns} 9 ${4 * ns} 13C0 16 -4 15 ${-5 * ns} 13`, nc, 2.6); }
    else if (kin) P(kin === 'austral' ? 'M24 2C32 4 38 8 37 13C32 16 22 15 20 12C20 7 22 4 24 2Z' : kin === 'neander' ? 'M20 -6C27 2 38 9 36 16C31 21 18 20 14 16C14 8 18 2 20 -6Z' : 'M21 -3C29 3 38 10 36 15C30 20 18 18 15 14C16 7 19 3 21 -3Z', dk(sk, .16));
    else if (v === 'q') L(`M20 -3C${22 + 3 * ns} 4 ${24 + 5 * ns} 9 ${22 + 5 * ns} 13C${22 + 2 * ns} 16 17 16 15 14`, nc, 2.7);
    // mouth
    const mx = v === 'f' ? 0 : v === 'p' ? 27 : kin ? 24 : 17, my = kin ? 32 : 29, mw = v === 'p' ? 8 : kin ? 13 : 10.5;
    if (e === 'open' || e === 'laugh') { P(`M${mx - mw} ${my - 3}Q${mx} ${my + 1} ${mx + mw} ${my - 4}Q${mx + mw * .6} ${my + 13} ${mx - 1} ${my + 12}Q${mx - mw * .8} ${my + 9} ${mx - mw} ${my - 3}Z`, '#5e1f22'); P(`M${mx - mw * .75} ${my - 2}Q${mx} ${my + 1} ${mx + mw * .8} ${my - 3}L${mx + mw * .6} ${my + 1.5}Q${mx} ${my + 4} ${mx - mw * .6} ${my + 2}Z`, '#fbf5e9'); }
    else if (e === 'talk') P(el(mx, my + 1, mw * .62, 5), '#5e1f22');
    else if (e === 'o') P(el(mx, my + 2, 5, 6.5), '#5e1f22');
    else if (e === 'blow') { P(el(mx + 9, my - 1, 4, 4.5), lip); glow(5, 24, 14, lt(sk, .4), .6, 'source-over'); }
    else if (e === 'sad' || e === 'worry') L(`M${mx - mw * .8} ${my + 3}Q${mx} ${my - 3} ${mx + mw * .8} ${my + 2}`, lip, 3);
    else if (e === 'calm' || e === 'focus' || e === 'sleep') L(`M${mx - mw * .8} ${my}Q${mx} ${my + 2} ${mx + mw * .8} ${my - 1}`, lip, 3);
    else L(`M${mx - mw} ${my - 2}Q${mx} ${my + 7} ${mx + mw} ${my - 4}`, lip, 3.1);
    if (o.lines) { L(v === 'f' ? 'M-32 -4L-26 -2M32 -4L26 -2M-12 20C-15 24 -16 28 -15 32M12 20C15 24 16 28 15 32' : 'M-8 0L-3 1M-8 5L-3 4M7 20C4 25 4 30 6 34', dkk, 1.8, { op: .5 }); }
    if (o.paint) { const pc = o.paintc || '#c04a2c'; if (v === 'q') L('M-6 10L4 14M-6 17L5 20M28 14L36 11M27 20L34 18', pc, 3.6, { op: .9 }); else L('M-30 10L-16 14M-30 17L-16 20M30 10L16 14M30 17L16 20', pc, 3.6, { op: .9 }); }
  });
  // beard
  if (o.beard) {
    const b = o.beard, bc = o.bc || hc;
    G({ r: .16 }, () => {
      if (b === 'full' || b === 'long') P(v === 'f' ? (b === 'long' ? 'M-38 6C-36 24 -28 26 -14 20C-6 17 6 17 14 20C28 26 36 24 38 6C42 44 24 84 0 92C-24 84 -42 44 -38 6Z' : 'M-39 4C-36 22 -28 24 -14 20C-6 17 6 17 14 20C28 24 36 22 39 4C42 36 22 60 0 60C-22 60 -42 36 -39 4Z') : (b === 'long' ? 'M-20 10C-12 24 -4 24 6 20C14 17 26 17 38 14C42 32 38 58 24 88C8 82 -22 52 -20 10Z' : 'M-20 8C-13 24 -4 24 6 21C14 18 26 18 39 13C42 34 34 58 14 60C-6 58 -22 36 -20 8Z'), bc);
      if (b === 'goatee') P(v === 'f' ? 'M-10 36C-4 40 4 40 10 36C10 54 4 62 0 66C-4 62 -10 54 -10 36Z' : 'M6 38C12 41 22 41 28 36C30 50 24 62 18 68C10 62 5 52 6 38Z', bc);
      if (b === 'stache' || b === 'full' || b === 'long') P(v === 'f' ? 'M0 20C-8 17 -18 22 -20 29C-12 27 -4 27 0 25C4 27 12 27 20 29C18 22 8 17 0 20Z' : 'M20 20C12 17 3 21 0 29C8 27 15 27 20 25C24 27 31 26 37 26C35 20 27 17 20 20Z', b === 'stache' ? bc : lt(bc, .12));
      if (b === 'chops') P(v === 'f' ? 'M-40 -4C-38 20 -30 34 -20 38C-24 24 -28 12 -30 -2ZM40 -4C38 20 30 34 20 38C24 24 28 12 30 -2Z' : 'M-22 0C-20 24 -12 38 2 44C0 30 -8 20 -10 0Z', bc);
    });
    if (b === 'full' || b === 'long') { if (e === 'open' || e === 'laugh') P(el(v === 'f' ? 0 : 18, 31, 8, 5), '#5e1f22'); else L(v === 'f' ? 'M-8 29Q0 33 8 29' : 'M10 30Q18 33 27 28', mix(sk, '#8a2a2a', .5), 2.8); }
  }
  // hair on top
  if (k !== 'bald' && k !== 'none') {
    const w = v === 'f' ? 'f' : v === 'p' ? 'p' : 'q';
    G({ r: .2, s: .45 }, () => {
      if (k === 'afro') blobs(v === 'f' ? [[-36, -22, 26], [-18, -46, 28], [18, -46, 28], [36, -22, 26], [-44, 2, 18], [44, 2, 18], [0, -52, 28]] : [[-40, -14, 26], [-30, -42, 28], [0, -56, 30], [26, -44, 22], [-42, 10, 20], [-20, -30, 24]], hc);
      else if (k === 'curly') blobs(v === 'f' ? [[-38, -14, 15], [-32, -36, 17], [-12, -50, 18], [12, -50, 18], [32, -36, 17], [38, -14, 15], [-42, 6, 11], [42, 6, 11], [0, -40, 16]] : [[-40, 4, 14], [-42, -16, 17], [-32, -38, 18], [-10, -51, 19], [14, -51, 17], [32, -36, 14], [-26, -20, 17], [-4, -38, 14], [16, -38, 13], [-32, 18, 11]], hc);
      else if (k === 'fringe') P(v === 'f' ? 'M-41 8C-50 -6 -44 -22 -36 -26C-36 -10 -38 0 -36 10ZM41 8C50 -6 44 -22 36 -26C36 -10 38 0 36 10Z' : 'M-16 0C-20 -10 -30 -6 -30 6C-29 14 -27 18 -25 24C-38 20 -46 4 -42 -18C-34 -16 -22 -14 -16 0Z', hc);
      else if (k === 'bob') P(v === 'f' ? 'M-44 40C-54 0 -50 -60 0 -60C50 -60 54 0 44 40L28 40C32 10 32 -10 28 -22L-28 -22C-32 -10 -32 10 -28 40Z' : 'M41 -10L38 -22C20 -20 0 -20 -10 -20C-10 0 -8 20 -10 42L-46 42C-54 0 -48 -60 6 -60C36 -60 46 -36 41 -10Z', hc);
      else if (k === 'shag' || k === 'mane') { P(HAIRCAP[w], hc); const lock = (a, sw, l) => { const X = -2 + Math.cos(a) * 44, Y = -15 + Math.sin(a) * 43; T([[X * .72, -15 + (Y + 15) * .72], [X + Math.cos(a + sw * .4) * 7, Y + Math.sin(a + sw * .4) * 7], [X + Math.cos(a + sw) * l, Y + Math.sin(a + sw) * l + 4]], 17, 1, pick([hc, lt(hc, .08), dk(hc, .12)])); }; if (v === 'f') for (let i = 0; i < 18; i++) { const a = -PI * (1.06 - 1.12 * i / 17); lock(a, a < -PI / 2 ? -.8 : .8, rr(13, 20)); } else for (let i = 0; i < 17; i++) lock(-PI * (.1 + 1.02 * i / 16), -.85, rr(13, 21)); if (v !== 'f') { T([[4, -46], [26, -40], [40, -22]], 16, 1, lt(hc, .06)); T([[-8, -44], [10, -36], [22, -24]], 14, 1, hc); } else { T([[-6, -46], [-20, -38], [-30, -22]], 14, 1, lt(hc, .06)); T([[4, -46], [14, -36], [16, -24]], 14, 1, hc); } }
      else { P(HAIRCAP[w], hc); if (k === 'long' && v === 'q') P('M-12 -20C-22 -4 -30 30 -24 60C-34 58 -46 30 -44 -6Z', hc); if (k === 'long' && v === 'f') P('M-40 -10C-46 20 -46 50 -40 70C-32 60 -30 20 -32 -14ZM40 -10C46 20 46 50 40 70C32 60 30 20 32 -14Z', hc); }
      if (k === 'bun') P(v === 'f' ? ci(0, -66, 17) : ci(-48, -20, 18), lt(hc, .05)); if (k === 'top') { P(ci(v === 'f' ? 0 : -8, -68, 15), lt(hc, .05)); P(re(v === 'f' ? -9 : -17, -60, 18, 6, 2), o.tie || '#b98b3a'); }
      if (k === 'braids') for (const s of v === 'f' ? [-1, 1] : [0]) for (let i = 0; i < 5; i++) P(el((s || -.62) * 42 + (s ? 0 : -2), 20 + i * 13, 8.5, 8.5, i % 2 ? 25 : -25), i % 2 ? hc : lt(hc, .1));
    });
    if (k === 'afro' || k === 'curly') for (let i = 0; i < 16; i++) { const a = rr(PI * .95, PI * 1.9), r = rr(30, 60); L(`M${f1(-6 + Math.cos(a) * r)} ${f1(-6 + Math.sin(a) * r)}q4 -5 7 1`, lt(hc, .22), 1.8, { op: .55 }); }
    else if (k !== 'shag') L(v === 'f' ? 'M-26 -46C-10 -56 10 -56 26 -46' : 'M-34 -36C-24 -50 0 -56 20 -50', lt(hc, .3), 3, { op: .5 });
    if (o.part) L('M10 -58C6 -48 4 -42 4 -34', dk(hc, .4), 2, { op: .6 });
  }
  if (o.specs) { const sc = o.specs === 1 ? '#3a2c26' : o.specs; if (v === 'f') { L(ci(-16, 0, 12) + ci(16, 0, 12) + 'M-4 -1Q0 -4 4 -1M-28 -2L-38 -4M28 -2L38 -4', sc, 2.6); } else { L(ci(6, 0, 12) + el(29, 0, 9, 11) + 'M18 -1Q19 -3 20 -1M-6 -2L-20 -4', sc, 2.6); } P(v === 'f' ? ci(-16, 0, 11) + ci(16, 0, 11) : ci(6, 0, 11) + el(29, 0, 8, 10), '#dff1ff', { op: .22 }); }
  hat(o, v, cloth);
}
/* headwear, same space as the head */
function hat(o, v, col) {
  const k = o.hat; if (!k) return; const c2 = o.hat2 || lt(col, .35), F = v === 'f' || v === 'b';
  if (typeof k === 'function') { k(v); return; }
  const H = {
    band: () => { L(F ? 'M-42 -22C-20 -30 20 -30 42 -22' : 'M-44 -14C-30 -26 10 -34 41 -22', col, 8); },
    feather: () => { H.band(); P('M-30 -26C-44 -50 -44 -80 -34 -96C-22 -78 -20 -50 -26 -26Z', c2); L('M-28 -26L-34 -92', dk(c2, .3), 2); },
    hood: () => G({ r: .18 }, () => { P((F ? 'M0 -72C-40 -72 -60 -36 -56 10C-52 44 -30 62 0 62C30 62 52 44 56 10C60 -36 40 -72 0 -72Z' + 'M0 -44C22 -44 35 -26 34 2C33 26 18 42 0 42C-18 42 -33 26 -34 2C-35 -26 -22 -44 0 -44Z' : 'M4 -72C-36 -74 -60 -40 -58 4C-58 40 -34 64 -2 62C22 62 44 50 50 22C58 -20 46 -70 4 -72Z' + 'M12 -46C32 -46 42 -28 41 -4C40 20 30 42 12 44C-8 44 -20 24 -20 2C-20 -24 -8 -46 12 -46Z'), col, { eo: 1 }); fuzz(F ? hullPts([[0, -8, 50], [0, 14, 48]]) : hullPts([[8, -4, 50], [2, 10, 48]]), c2, { len: 12, w: 4 }); }),
    turban: () => G({ r: .2 }, () => { P(F ? 'M-46 -14C-60 -60 -20 -84 0 -80C20 -84 60 -60 46 -14C20 -30 -20 -30 -46 -14Z' : 'M44 -16C56 -56 24 -84 -8 -78C-44 -76 -60 -40 -46 -6C-34 -18 10 -34 44 -16Z', col); L(F ? 'M-44 -22C-10 -34 24 -56 34 -66M44 -24C10 -36 -20 -56 -30 -68M-50 -40C-30 -56 -10 -60 6 -78' : 'M-46 -14C-10 -36 26 -44 46 -34M-50 -34C-20 -56 20 -62 40 -56M-40 -58C-20 -70 6 -76 24 -74', dk(col, .22), 3, { op: .7 }); }),
    scarf: () => G({ r: .2 }, () => { P(F ? 'M0 -64C-44 -64 -54 -20 -50 20C-48 52 -56 70 -64 84C-24 96 24 96 64 84C56 70 48 52 50 20C54 -20 44 -64 0 -64ZM0 -38C22 -38 32 -20 31 2C30 24 16 40 0 40C-16 40 -30 24 -31 2C-32 -20 -22 -38 0 -38Z' : 'M8 -64C-40 -66 -56 -20 -50 18C-50 46 -62 64 -74 80C-40 98 10 94 34 78C28 62 44 48 46 18C50 -24 42 -62 8 -64ZM16 -40C34 -38 40 -22 39 0C37 22 26 40 12 42C-4 40 -14 24 -14 2C-14 -20 0 -40 16 -40Z', col, { eo: 1 }); L(F ? 'M-40 50C-10 66 20 62 44 44' : 'M-46 30C-30 58 6 64 30 54', dk(col, .2), 3, { op: .6 }); }),
    kerchief: () => G({ r: .2 }, () => { P(F ? 'M-42 -6C-52 -50 -26 -66 0 -66C26 -66 52 -50 42 -6C26 -26 -26 -26 -42 -6Z' : 'M40 -20C38 -50 20 -66 -6 -64C-42 -62 -54 -28 -46 14C-50 24 -58 30 -64 32C-52 38 -38 32 -34 18C-26 -8 4 -30 40 -20Z', col); }),
    straw: () => G({ r: .2 }, () => { P('M-74 -14C-40 -34 -14 -66 0 -84C14 -66 40 -34 74 -14C40 -2 -40 -2 -74 -14Z', col); L('M0 -82L-44 -14M0 -82L-16 -7M0 -82L16 -7M0 -82L44 -14M-52 -24C-20 -14 20 -14 52 -24M-28 -48C-10 -42 10 -42 28 -48', dk(col, .22), 2, { op: .6 }); }),
    brim: () => G({ r: .2 }, () => { P('M-34 -24C-36 -62 -20 -74 0 -72C20 -74 36 -62 34 -24Z', col); P('M-74 -20C-40 -36 40 -36 74 -20C48 -8 -48 -8 -74 -20Z', col); P('M-35 -34C-14 -26 14 -26 35 -34L34 -23C14 -17 -14 -17 -34 -23Z', c2); }),
    cap: () => G({ r: .2 }, () => { P(F ? 'M-46 -18C-52 -56 -20 -66 0 -66C20 -66 52 -56 46 -18C20 -30 -20 -30 -46 -18Z' : 'M44 -20C36 -54 12 -66 -12 -64C-42 -62 -54 -36 -46 -12C-20 -26 12 -28 44 -20Z', col); P(F ? 'M-34 -22C-14 -12 14 -12 34 -22C20 -32 -20 -32 -34 -22Z' : 'M14 -28C30 -30 50 -24 60 -14C46 -14 28 -16 14 -20Z', dk(col, .2)); }),
    top: () => G({ r: .2 }, () => { P('M-36 -30L-40 -104C-20 -112 20 -112 40 -104L36 -30Z', col); P(el(0, -28, 62, 11), col); P('M-37 -46C-14 -38 14 -38 37 -46L36 -32C14 -24 -14 -24 -36 -32Z', c2); }),
    bowler: () => G({ r: .2 }, () => { P('M-40 -26C-44 -70 -20 -80 0 -80C20 -80 44 -70 40 -26Z', col); P(el(0, -26, 58, 9), col); P('M-41 -38C-14 -30 14 -30 41 -38L40 -28C14 -20 -14 -20 -40 -28Z', c2); }),
    fedora: () => G({ r: .2 }, () => { P('M-38 -28C-40 -66 -24 -76 -6 -68C6 -76 36 -72 38 -28Z', col); P('M-66 -22C-36 -36 36 -36 66 -26C44 -12 -44 -12 -66 -22Z', col); P('M-39 -38C-14 -30 14 -30 39 -38L38 -28C14 -20 -14 -20 -38 -28Z', c2); }),
    bonnet: () => G({ r: .2 }, () => { P(F ? 'M0 -76C-44 -76 -60 -36 -52 10C-46 30 -36 38 -28 42C-38 10 -36 -34 0 -36C36 -34 38 10 28 42C36 38 46 30 52 10C60 -36 44 -76 0 -76Z' : 'M30 -44C40 -30 34 -18 20 -26C2 -34 -12 -12 -14 14C-14 30 -10 40 -4 46C-30 46 -54 20 -54 -14C-54 -52 -26 -76 4 -72C22 -70 40 -60 44 -46Z', col); P(F ? 'M-16 44L0 52L16 44L12 60L0 54L-12 60Z' : 'M-8 42L10 54L20 44L20 62L8 58L-4 62Z', c2); }),
    mob: () => G({ r: .2 }, () => { P(F ? 'M-50 -14C-62 -56 -26 -82 0 -80C26 -82 62 -56 50 -14C20 -24 -20 -24 -50 -14Z' : 'M44 -18C54 -58 20 -82 -10 -78C-46 -74 -64 -34 -48 6C-36 -14 6 -34 44 -18Z', col); L(F ? 'M-48 -18C-20 -30 20 -30 48 -18' : 'M44 -22C6 -38 -34 -18 -46 0', c2, 6); }),
    coif: () => G({ r: .2 }, () => P(F ? 'M0 -62C-40 -62 -50 -30 -46 8C-42 22 -36 30 -30 34C-36 2 -34 -30 0 -34C34 -30 36 2 30 34C36 30 42 22 46 8C50 -30 40 -62 0 -62Z' : 'M36 -30C28 -44 8 -38 -4 -28C-14 -16 -14 8 -12 28C-18 30 -30 28 -36 20C-50 -4 -48 -44 -14 -58C12 -66 34 -52 36 -30Z', col)),
    tricorn: () => G({ r: .2 }, () => { P('M-36 -30C-34 -60 -16 -68 0 -68C16 -68 34 -60 36 -30Z', col); P('M-70 -44C-40 -30 -10 -26 0 -40C10 -26 40 -30 70 -44C56 -14 26 -14 0 -20C-26 -14 -56 -14 -70 -44Z', col); L('M-68 -44C-40 -30 -10 -28 0 -42C10 -28 40 -30 68 -44', c2, 4); }),
    wig: () => G({ r: .2 }, () => { P(F ? HAIRCAP.f : HAIRCAP.q, col); blobs(F ? [[-46, 2, 13], [-47, 22, 12], [46, 2, 13], [47, 22, 12]] : [[-32, 4, 13], [-34, 24, 13], [-46, -4, 12]], c2); if (!F) P('M-48 10C-60 30 -56 50 -60 66C-50 66 -44 44 -40 20Z', col); }),
    beret: () => G({ r: .2 }, () => { P('M-52 -30C-58 -58 -20 -72 10 -66C44 -62 56 -42 46 -24C20 -34 -24 -34 -52 -30Z', col); L('M4 -68L8 -76', col, 4); }),
    crown: () => { G({ r: .2 }, () => P('M-42 -26L-46 -66L-24 -48L0 -74L24 -48L46 -66L42 -26C20 -34 -20 -34 -42 -26Z', col)); blobs([[0, -44, 5], [-22, -38, 4], [22, -38, 4]], c2); },
    white: () => G({ r: .2 }, () => P('M40 -24C30 -44 24 -60 10 -86C2 -100 -8 -112 -18 -110C-30 -108 -30 -96 -26 -84C-26 -60 -40 -40 -46 -8C-20 -24 14 -32 40 -24Z', col)),
    dbl: () => { G({ r: .2 }, () => P('M38 -24C28 -44 22 -58 10 -82C2 -96 -8 -106 -18 -104C-28 -102 -28 -92 -24 -80C-24 -60 -34 -40 -40 -20C-16 -30 14 -32 38 -24Z', '#f4efe2')); G({ r: .2 }, () => { P('M44 -22L42 -48C16 -54 -16 -50 -36 -44L-44 -96L-56 -96L-50 6C-34 -14 8 -34 44 -22Z', '#c2392b'); }); L('M20 -44C34 -58 44 -50 38 -42', '#c2392b', 3.4); P('M38 -28C46 -36 52 -30 48 -20C46 -26 42 -26 38 -28Z', '#e2b13c'); },
    nemes: () => G({ r: .16 }, () => { P(F ? 'M-42 -20C-36 -58 36 -58 42 -20L60 40L46 84L26 84L30 10C32 -4 30 -16 26 -24L-26 -24C-30 -16 -32 -4 -30 10L-26 84L-46 84L-60 40Z' : 'M40 -22C30 -56 -28 -62 -44 -20L-56 34L-40 86L-8 86L-12 20C-14 0 -8 -18 40 -22Z', col); hatch(F ? 'M-42 -20C-36 -58 36 -58 42 -20L60 40L46 84L26 84L30 10C32 -4 30 -16 26 -24L-26 -24C-30 -16 -32 -4 -30 10L-26 84L-46 84L-60 40Z' : 'M40 -22C30 -56 -28 -62 -44 -20L-56 34L-40 86L-8 86L-12 20C-14 0 -8 -18 40 -22Z', c2, { gap: 11, w: 5 }); L(F ? 'M-42 -22C-20 -28 20 -28 42 -22' : 'M40 -24C16 -30 -10 -28 -20 -20', '#e2b13c', 6); }),
    helm: () => G({ r: .2 }, () => { P('M-46 -18C-50 -62 -22 -74 2 -74C28 -74 50 -58 46 -18Z', col); P('M-52 -20C-20 -28 24 -28 60 -20C58 -12 40 -12 24 -14C0 -18 -30 -16 -52 -12Z', dk(col, .12)); L('M-8 -74C-12 -56 -12 -40 -10 -24M14 -74C14 -56 14 -40 14 -24', dk(col, .15), 3); }),
    phryg: () => G({ r: .2 }, () => P('M42 -18C48 -52 26 -76 0 -84C18 -92 30 -84 26 -72C-10 -88 -56 -60 -46 -4C-20 -22 14 -30 42 -18Z', col)),
    pilos: () => G({ r: .2 }, () => { P('M-42 -14C-42 -50 -18 -84 0 -84C18 -84 42 -50 42 -16C20 -28 -20 -28 -42 -14Z', col); L('M-42 -18C-20 -30 20 -30 42 -20', dk(col, .2), 4); }),
    futou: () => G({ r: .2 }, () => { P('M-44 -10C-48 -40 -36 -52 -20 -54C-20 -76 10 -82 22 -68C28 -60 28 -54 26 -50C40 -46 44 -30 42 -18C14 -32 -18 -28 -44 -10Z', col); L('M-42 -20C-64 -20 -76 -10 -84 4', col, 7); }),
    cloth: () => G({ r: .2 }, () => { P(F ? HAIRCAP.f : 'M42 -18C42 -44 24 -62 0 -62C-34 -62 -50 -36 -44 -2C-30 -22 6 -36 42 -18Z', col); P(ci(-6, -64, 13), col); L('M-44 -10C-28 -26 8 -38 42 -22', dk(col, .25), 5); }),
    taq: () => G({ r: .2 }, () => { P(F ? 'M-40 -24C-42 -56 -20 -64 0 -64C20 -64 42 -56 40 -24C20 -32 -20 -32 -40 -24Z' : 'M38 -26C34 -54 16 -64 -6 -62C-34 -60 -46 -40 -42 -16C-20 -30 12 -34 38 -26Z', col); L(F ? 'M-40 -28C-20 -36 20 -36 40 -28' : 'M-42 -20C-20 -34 12 -38 38 -30', c2, 4); }),
    fez: () => G({ r: .2 }, () => { P('M-34 -26L-26 -76C-10 -80 10 -80 24 -76L34 -28C14 -36 -14 -36 -34 -26Z', col); L('M-2 -78C-18 -84 -34 -70 -36 -48', '#2a2224', 4); }),
    laurel: () => { for (let i = 0; i < 7; i++) { const a = PI * (1.08 + i * .13), x = Math.cos(a) * 45, y = -4 + Math.sin(a) * 44; P(el(x, y, 11, 4.6, a / D2R + 60), i % 2 ? '#7d9a3c' : '#5f8233'); } },
    nurse: () => G({ r: .2 }, () => { P('M-30 -48L-38 -74C-14 -82 22 -82 40 -72L34 -48C12 -56 -10 -56 -30 -48Z', col); L('M-33 -57C-12 -66 14 -66 37 -56', '#7f9fd0', 6); }),
    surg: () => G({ r: .2 }, () => P(F ? 'M-44 -14C-52 -52 -28 -68 0 -68C28 -68 52 -52 44 -14C20 -26 -20 -26 -44 -14Z' : 'M42 -18C44 -50 22 -68 -6 -66C-42 -64 -54 -30 -46 6C-34 -14 6 -32 42 -18Z', col)),
    beanie: () => G({ r: .2 }, () => { P(F ? 'M-44 -16C-48 -54 -24 -70 0 -70C24 -70 48 -54 44 -16Z' : 'M42 -20C44 -52 22 -70 -6 -68C-40 -66 -52 -34 -46 0C-30 -16 10 -30 42 -20Z', col); L(F ? 'M-44 -18C-20 -26 20 -26 44 -18' : 'M-46 -4C-30 -20 10 -34 42 -24', c2, 12); P(ci(F ? 0 : -8, -74, 10), c2); }),
    aviator: () => G({ r: .2 }, () => { P(F ? 'M0 -62C-42 -62 -50 -28 -46 12L-34 40L-26 38C-34 4 -34 -26 0 -30C34 -26 34 4 26 38L34 40L46 12C50 -28 42 -62 0 -62Z' : 'M38 -28C28 -40 8 -36 -4 -26C-14 -16 -14 8 -10 34L-26 40C-54 10 -54 -44 -14 -60C14 -68 36 -52 38 -28Z', col); L(F ? 'M-30 -34L30 -34' : 'M-34 -30L36 -36', '#2e2320', 5); P(F ? el(-15, -36, 12, 8) + el(15, -36, 12, 8) : el(8, -40, 12, 8) + el(28, -39, 9, 7), '#cfe6ee'); }),
    phones: () => { L(F ? 'M-42 0C-50 -70 50 -70 42 0' : 'M-20 0C-30 -76 20 -76 10 -60', col, 6); P(F ? re(-50, -12, 14, 28, 6) + re(36, -12, 14, 28, 6) : el(-20, 6, 13, 16), col); },
    mortar: () => G({ r: .2 }, () => { P(F ? 'M-38 -24L-34 -50L34 -50L38 -24C16 -32 -16 -32 -38 -24Z' : 'M38 -26L32 -50L-34 -50L-42 -18C-20 -30 12 -34 38 -26Z', col); P('M0 -74L62 -54L0 -34L-62 -54Z', lt(col, .08)); L('M0 -54L44 -48L46 -20', '#e2b13c', 3); P(el(46, -16, 4, 7), '#e2b13c'); }),
    chef: () => G({ r: .2 }, () => { P(re(-32, -50, 64, 26, 6), col); blobs([[-26, -66, 20], [0, -76, 22], [26, -66, 20], [0, -58, 20]], col); }),
    bow: () => { P('M-36 -48C-52 -64 -56 -40 -40 -40C-54 -30 -40 -22 -32 -36C-22 -22 -12 -36 -24 -42C-12 -52 -24 -64 -32 -50Z', col); }
  };
  if (H[k]) H[k](); else throw new Error('no hat ' + k);
}

/* short hairs along the edge of a shape (points), for fur and rough hide */
function fuzz(pts, col, o = {}) {
  let per = 0; const n = pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n, len = o.len || 8, st = o.step || (o.w || 3) * 1.25; let carry = 0, d = '';
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], q = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!q) continue; for (let t = carry; t < q; t += st) { const x = lerp(a[0], b[0], t / q), y = lerp(a[1], b[1], t / q); let nx = x - cx, ny = y - cy; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m; const l = len * rr(.5, 1.15); d += `M${f1(x - nx * 3)} ${f1(y - ny * 3)}L${f1(x + nx * l + rr(-2, 2))} ${f1(y + ny * l + (o.g == null ? 2.5 : o.g) + rr(-2, 2))}`; } carry = 0; per += q; }
  L(d, col, o.w || 3, o.o);
}
function furIn(pts, cols, n, o = {}) { const d = po(pts), b = pbox(d); clip(d, () => { for (let i = 0; i < n; i++) { const x = rr(b[0], b[2]), y = rr(b[1], b[3]), l = rr(.6, 1.2) * (o.len || 9), a = ((o.a == null ? 90 : o.a) + rr(-22, 22)) * D2R; L(`M${f1(x)} ${f1(y)}l${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}`, pick(cols), o.w || 2, { op: o.op || .55 }); } }); }

/* a hand: wrist at 0,0, fingers towards +y; s = length */
function hand(x, y, ang, s, k, sk, dir = 1) {
  at(x, y, [s / 100 * dir, s / 100], 0, () => { c.rotate(-ang * D2R); if (k === 'fist') { P(re(-32, 8, 64, 62, 24), sk); L('M-14 52L-14 66M4 54L4 68M20 52L20 64', dk(sk, .3), 5, { op: .55 }); P(cap([24, 20], [2, 44], 13, 11), sk); } else if (k === 'point') { P(re(-28, 4, 56, 48, 20), sk); P(cap([-14, 40], [-16, 100], 11, 9), sk); P(cap([22, 18], [30, 44], 11, 9), sk); } else if (k === 'flat') { P(re(-24, 0, 48, 50, 16), sk); [-16, -5, 6, 17].forEach((u, i) => P(cap([u, 40], [u * 1.15, 92 - Math.abs(i - 1.4) * 7], 7.5, 6.5), sk)); P(cap([20, 18], [44, 46], 9, 7), sk); } else { P(re(-26, 0, 52, 52, 20), sk); P(cap([-6, 40], [-2, 80], 23, 16), sk); P(cap([20, 16], [36, 50], 11, 9), sk); L('M-10 60L-8 88M4 62L6 88', dk(sk, .3), 4, { op: .45 }); } });
}
function foot(a, dir, s, col, bare, tilt = 0, fr) { // from the ankle
  at(a[0], a[1], [dir * s / 100, s / 100], tilt, () => { if (fr) { P('M-24 -10C-30 20 -34 40 -28 48L28 48C34 40 30 20 24 -10Z', col); if (bare) L('M-14 38L-14 47M0 38L0 47M14 38L14 47', dk(col, .3), 4, { op: .5 }); return; } P(bare ? 'M-28 -12C-36 12 -40 34 -28 42L76 42C92 42 92 28 78 22C54 14 34 4 26 -16Z' : 'M-28 -18C-36 8 -40 34 -30 44L82 44C98 44 98 26 82 18C58 8 38 2 28 -20Z', col); if (bare) L('M72 26L70 40M80 28L80 40', dk(col, .3), 4, { op: .5 }); else P('M-34 36L96 36C96 44 90 46 82 46L-28 46C-34 46 -35 42 -34 36Z', dk(col, .35)); });
}

function fig(o) {
  const Q = PROP[o.age || 'a'], h = o.h || 460, dir = o.d || 1, v = o.v || 'q', FR = v === 'f' || v === 'b', B = o.bulk || 1;
  const ps = Object.assign({}, POSE.stand, POSE[o.p] || {}); if (o.p && !POSE[o.p]) throw new Error('no pose ' + o.p);
  if (FR && !o.p) Object.assign(ps, { lean: 0, aN: [12, 6], aF: [12, 6], lN: [3, 1], lF: [3, 1] });
  ['lean', 'nod', 'aN', 'aF', 'lN', 'lF'].forEach(k => { if (o[k] != null) ps[k] = o[k]; });
  const V2 = (a, l, s) => [(FR ? s : dir) * Math.sin(a * D2R) * l, Math.cos(a * D2R) * l], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  // skeleton, hip at 0,0
  const up = [(FR ? 1 : dir) * Math.sin(ps.lean * D2R), -Math.cos(ps.lean * D2R)], pel = [0, 0], nk = [up[0] * Q.to * h, up[1] * Q.to * h];
  const na = (ps.lean * .55 + ps.nod * .5) * D2R, nl = (Q.nk + Q.hd * .47) * h, hd = [nk[0] + (FR ? 1 : dir) * (Math.sin(na) * nl + (FR ? 0 : .012 * h)), nk[1] - Math.cos(na) * nl];
  const shw = (v === 'q' ? .036 : v === 'p' ? .008 : .076) * h * (o.fem ? .92 : 1) * (.5 + B * .5), hpw = (v === 'q' ? .022 : v === 'p' ? .006 : .042) * h, sb = [nk[0] - up[0] * (FR ? .046 : .044) * h, nk[1] - up[1] * (FR ? .046 : .044) * h];
  const S1 = FR ? -1 : 1, sN = [sb[0] + (FR ? 1 : -dir) * shw * (FR ? 1 : 1), sb[1]], sF = [sb[0] + (FR ? -1 : dir) * shw, sb[1]];
  const hN = [(FR ? 1 : -dir) * hpw, 0], hF = [(FR ? -1 : dir) * hpw, 0], kN = add(hN, V2(ps.lN[0], Q.th * h, 1)), aN = add(kN, V2(ps.lN[1], Q.sh * h, 1)), kF = add(hF, V2(ps.lF[0], Q.th * h, -1)), aF = add(kF, V2(ps.lF[1], Q.sh * h, -1));
  const low = Math.max(aN[1] + .036 * h, aF[1] + .036 * h, kN[1] + .036 * h, kF[1] + .036 * h, .074 * h * B), dx = o.x || 0, dy = (o.y || 0) - low;
  // tN / tF: a point the near / far hand must reach; the elbow drops unless bN / bF is -1
  const ik = (s, t, b, sd) => { const X = (t[0] - s[0] - dx) * (FR ? sd : dir), Y = t[1] - s[1] - dy, a = Q.ua * h, f = Q.fa * h + Q.hn * h * .52, q = clamp(Math.hypot(X, Y), Math.abs(a - f) + 1, a + f - .5), m = Math.atan2(X, Y), up2 = m - b * Math.acos(clamp((a * a + q * q - f * f) / (2 * a * q), -1, 1)), ex = Math.sin(up2) * a, ey = Math.cos(up2) * a; return [up2 / D2R, Math.atan2(Math.sin(m) * q - ex, Math.cos(m) * q - ey) / D2R]; };
  const aN0 = ps.aN, aF0 = ps.aF; if (o.tN) ps.aN = ik(sN, o.tN, o.bN || 1, 1); if (o.tF) ps.aF = ik(sF, o.tF, o.bF || 1, -1);
  const eN = add(sN, V2(ps.aN[0], Q.ua * h, 1)), wN = add(eN, V2(ps.aN[1], Q.fa * h, 1)), eF = add(sF, V2(ps.aF[0], Q.ua * h, -1)), wF = add(eF, V2(ps.aF[1], Q.fa * h, -1));
  const J = { pel, nk, hd, sN, sF, eN, wN, eF, wF, hN, hF, kN, aN, kF, aF }; Object.values(J).forEach(p => { p[0] += dx; p[1] += dy; });
  const u = h, sk = o.sk || SK.m2, bare = o.bodyc || sk, top = o.top, skirt = o.skirt, legs = o.legs, hs = Q.hn * h, ang = a => (FR ? a : a);
  J.gN = add(J.wN, V2(ps.aN[1], hs * .52, 1)); J.gF = add(J.wF, V2(ps.aF[1], hs * .52, -1)); J.top = [J.hd[0], J.hd[1] - Q.hd * h * .6]; J.mouth = add(J.hd, [dir * Q.hd * h * .3, Q.hd * h * .3]);
  // keep faces clear: a near arm that would cross the face changes places with the far arm; if both are up it rises beside the head (cover: 1 leaves it)
  const sw = o.sw || 0; if (!FR && !o.cover && sw < 2) {
    const r = Q.hd * h * .5, fx = J.hd[0] + dir * r * .34, fy = J.hd[1] + r * .12, near = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((fx - a[0]) * x + (fy - a[1]) * y) / (x * x + y * y || 1), 0, 1); return Math.hypot(fx - a[0] - t * x, fy - a[1] - t * y); };
    if (Math.min(near(J.eN, J.wN), near(J.wN, J.gN)) < r * .6) return fig(sw ? { ...o, tN: null, aN: [186, 196], sw: 3 } : { ...o, aN: aF0, aF: aN0, tN: o.tF, tF: o.tN, bN: o.bF, bF: o.bN, pN: o.pF, pF: o.pN, hkN: o.hkF, hkF: o.hkN, underN: o.underF, underF: o.underN, sw: 1 });
  }
  const view = () => { if (!(sw & 1)) return J; const q = { ...J }; for (const k of ['s', 'e', 'w', 'g']) { q[k + 'N'] = J[k + 'F']; q[k + 'F'] = J[k + 'N']; } return q; }; // the scene still finds the hand it asked for
  const lens = (a, k, n, t) => t <= .5 ? lerpP(a, k, t * 2) : lerpP(k, n, t * 2 - 1);
  const skH = lerp(.34, .75, smooth(.3, .72, lab(bare)[0]));
  const HS = Q.hd * h / 100, HO = Object.assign({}, o, { sk, v });

  const drawHead = () => at(J.hd[0], J.hd[1], [HS * (FR ? 1 : dir), HS], (ps.lean * .3 + ps.nod) * (FR ? 0 : dir), () => head(HO));
  const drawBack = () => at(J.hd[0], J.hd[1], [HS * (FR ? 1 : dir), HS], (ps.lean * .3 + ps.nod) * (FR ? 0 : dir), () => hairBack(Object.assign({ hc: HC.dark, hair: 'short' }, HO)));

  const arm = (s, e, w, a, far, side) => G({ r: .3, s: far ? .62 : LT.s * .92, h: LT.h * (top && top.sl > 1 ? .75 : skH), g: top && top.sl > 1 ? .6 : .42 }, () => {
    const cS = far && !FR ? .12 : 0, skc = cS ? dk(bare, cS) : bare, ub = .034 * u * B, fb = .027 * u * B, wb = .0185 * u * B;
    P(cap(s, e, ub, fb), skc); P(cap(e, w, fb, wb), skc); if (o.hairy) furIn(hullPts([[s[0], s[1], ub], [e[0], e[1], fb]]), [dk(skc, .35), lt(skc, .15)], 26, { len: u * .02, a: Math.atan2(e[1] - s[1], e[0] - s[0]) / D2R, w: u * .005 });
    const pr = far ? o.pF : o.pN, g = far ? J.gF : J.gN, hk = (far ? o.hkF : o.hkN) || (pr ? 'fist' : 'open'), under = far ? o.underF : o.underN;
    if (pr && !under) at(g[0], g[1], () => pr(a, dir));
    hand(w[0], w[1], a, hs, hk, far && cS ? dk(sk, cS) : sk, FR ? side : dir);
    if (under && pr) at(g[0], g[1], () => pr(a, dir));
    if (top && top.sl) {
      const tc = cS ? dk(top.c, cS) : top.c, sl = top.sl, sw = top.sw || 1, r0 = (FR ? .037 : .041) * u * B, trim = top.trim ? (cS ? dk(top.trim, cS) : top.trim) : null;
      const seg = (t0, col) => { if (t0 <= 1) { const m = lerpP(s, e, t0); P(cap(s, m, r0, lerp(r0, .037 * u * B * (.6 + sw * .4), t0)), col); return hullPts([[s[0], s[1], r0], [m[0], m[1], .037 * u * B * sw]]); } const m = lerpP(e, w, t0 - 1); P(cap(s, e, r0, .037 * u * B * (.65 + sw * .35)), col); P(cap(e, m, .037 * u * B * (.65 + sw * .35), .03 * u * B * sw), col); return hullPts([[e[0], e[1], .036 * u * B], [m[0], m[1], .03 * u * B * sw]]); };
      if (trim) { seg(sl, trim); seg(Math.max(.1, sl - .13), tc); } else { const pp = seg(sl, tc); if (top.fur) { fuzz(pp, lt(tc, .2), { len: u * .018, w: u * .007 }); } }
      if (top.fur) furIn(hullPts([[s[0], s[1], r0], [e[0], e[1], r0]]), [dk(tc, .3), lt(tc, .25)], 16, { len: u * .025, w: u * .006 });
      if (top.puff) P(ci(lerp(s[0], e[0], .3), lerp(s[1], e[1], .3), r0 * 1.45), tc);
    }
  });
  const leg = (hp, k, n, far, side, a) => G({ r: .3, s: far ? .62 : LT.s * .92, h: LT.h * (legs ? .75 : skH), g: legs ? .6 : .42 }, () => {
    const cS = far && !FR ? .13 : 0, skc = cS ? dk(bare, cS) : bare, tb = .056 * u * B, kb = .04 * u * B, cb = .036 * u * B, ab = .0215 * u * B, sh = o.shoe, tilt = clamp((90 - Math.abs(a - 90)) > 0 && a < -40 ? (a + 40) * -.9 : a > 30 ? -(a - 30) * .5 : 0, -60, 70) * dir;
    if (o.cut === (far ? 'F' : 'N')) { P(cap(hp, k, tb, kb), skc); const m = lerpP(k, n, .34); P(cap(k, m, kb, cb), skc); G({ r: .3, s: .4 }, () => { P(cap(lerpP(k, m, .35), m, cb * 1.16, cb * 1.12), o.cutc || '#efe2c4'); [.45, .7, .95].forEach(t => { const q = lerpP(k, m, t); L(`M${f1(q[0] - cb * 1.1)} ${f1(q[1] + cb * .2)}L${f1(q[0] + cb * 1.1)} ${f1(q[1] - cb * .3)}`, dk(o.cutc || '#efe2c4', .25), u * .006); }); }); return; }
    foot(n, dir * (FR ? side : 1), .098 * u * (.9 + B * .1), sh ? (cS ? dk(sh, cS) : sh) : legs && legs.boots ? (cS ? dk(legs.boots, cS) : legs.boots) : cS ? dk(sk, cS) : sk, !(sh || (legs && legs.boots)), FR ? 0 : tilt, FR);
    P(cap(hp, k, tb, kb), skc); P(cap(k, lerpP(k, n, .35), kb, cb * 1.02), skc); P(cap(lerpP(k, n, .3), n, cb, ab), skc);
    if (o.hairy) furIn(hullPts([[hp[0], hp[1], tb], [k[0], k[1], kb]]), [dk(skc, .35), lt(skc, .15)], 30, { len: u * .02, a: Math.atan2(k[1] - hp[1], k[0] - hp[0]) / D2R, w: u * .005 });
    if (legs) {
      const lc = cS ? dk(legs.c, cS) : legs.c, w = legs.w || 1, to = legs.to || 1, sc = legs.sock;
      if (sc) P(cap(k, n, kb * 1.04, ab * 1.12), cS ? dk(sc, cS) : sc);
      if (to >= .99 && !sc) { P(cap(hp, k, tb * 1.06, kb * 1.12 * w), lc); P(cap(k, lerpP(k, n, .97), kb * 1.12 * w, ab * 1.5 * w), lc); }
      else { const m = lens(hp, k, n, sc ? .56 : to); P(cap(hp, k, tb * 1.06, kb * 1.14 * w), lc); if ((sc ? .56 : to) > .5) P(cap(k, m, kb * 1.14 * w, kb * 1.12 * w), lc); }
      if (legs.boots) { const m = lerpP(k, n, 1 - (legs.bh || .5)), bc = cS ? dk(legs.boots, cS) : legs.boots; P(cap(m, n, cb * 1.18 * w, ab * 1.7), bc); if (legs.fur !== 0 && top && top.fur) { const cf = hullPts([[m[0] - cb * .9, m[1], u * .012], [m[0] + cb * .9, m[1], u * .012]]); P(po(cf), lt(bc, .35)); fuzz(cf, lt(bc, .35), { len: u * .01, w: u * .006 }); L(`M${f1(m[0] - cb)} ${f1(m[1] + u * .03)}L${f1(n[0] + ab)} ${f1(n[1] - u * .02)}M${f1(m[0] + cb)} ${f1(m[1] + u * .03)}L${f1(n[0] - ab)} ${f1(n[1] - u * .02)}`, lt(bc, .4), u * .006, { op: .8 }); } }
    }
  });
  const torso = () => {
    const cN = J.sN, cF = J.sF, pl = J.pel, w = lerpP(pl, J.nk, .36), sr = (FR ? .04 : .05) * u * (.6 + B * .4), pts = FR ? null : hullPts([[cN[0], cN[1] + sr * .2, sr], [cF[0], cF[1] + sr * .2, sr], [lerpP(pl, J.nk, .62)[0] + dir * .008 * u, lerpP(pl, J.nk, .62)[1], .074 * u * B], [w[0] + dir * (o.belly || 0) * .04 * u, w[1], (.062 + (o.belly || 0) * .03) * u * B], [pl[0], pl[1] - .01 * u, .066 * u * B]]);
    const body = col => { if (pts) P(po(pts), col); else { P(hull([[cN[0], cN[1] + sr * .3, sr], [cF[0], cF[1] + sr * .3, sr], [w[0] - .05 * u * B, w[1], .022 * u], [w[0] + .05 * u * B, w[1], .022 * u]]), col); P(hull([[w[0] - .05 * u * B, w[1], .022 * u], [w[0] + .05 * u * B, w[1], .022 * u], [pl[0] - .046 * u, pl[1], .034 * u], [pl[0] + .046 * u, pl[1], .034 * u]]), col); } };
    const neck = () => P(cap(lerpP(J.nk, J.hd, -.06), lerpP(J.nk, J.hd, .5), .031 * u * (.7 + B * .3), .029 * u), dk(sk, .06));
    const skirtPts = t => { if (!skirt) return []; const e1 = lens(J.hN, J.kN, J.aN, t), e2 = lens(J.hF, J.kF, J.aF, t), fl = (skirt.fl || 1) * .03 * u, base = [[pl[0], pl[1] - .012 * u, .069 * u * B], [J.hN[0], J.hN[1], .058 * u * B], [J.hF[0], J.hF[1], .058 * u * B]], res = []; if (t <= .5) res.push(hullPts(base.concat([[e1[0] - fl, e1[1], .02 * u], [e1[0] + fl, e1[1], .02 * u], [e2[0] - fl, e2[1], .02 * u], [e2[0] + fl, e2[1], .02 * u]]))); else { const kk = [[J.kN[0], J.kN[1], .05 * u], [J.kF[0], J.kF[1], .05 * u]]; res.push(hullPts(base.concat(kk))); res.push(hullPts(kk.concat([[e1[0] - fl, e1[1], .014 * u], [e1[0] + fl, e1[1], .014 * u], [e2[0] - fl, e2[1], .014 * u], [e2[0] + fl, e2[1], .014 * u]]))); if (Math.abs(ps.lN[0]) < 40 && Math.abs(ps.lF[0]) < 40) res.push(hullPts(base.concat([[e1[0] - fl, e1[1], .014 * u], [e1[0] + fl, e1[1], .014 * u], [e2[0] - fl, e2[1], .014 * u], [e2[0] + fl, e2[1], .014 * u]]))); } return res; };
    const drawSkirt = () => {
      const full = skirtPts(skirt.len); if (skirt.hem) { full.forEach(q => P(po(q), skirt.hem)); skirtPts(Math.max(.08, skirt.len - (skirt.hw || .05))).forEach(q => P(po(q), skirt.c)); } else full.forEach(q => P(po(q), skirt.c));
      if (skirt.pat) full.forEach(q => clip(po(q), () => skirt.pat(pbox(po(q)))));
      if (skirt.fur) { full.forEach(q => { fuzz(q, lt(skirt.c, .18), { len: u * .02, w: u * .007 }); furIn(q, [dk(skirt.c, .3), lt(skirt.c, .25)], 46, { len: u * .03, w: u * .006 }); }); }
      else { const e1 = lens(J.hN, J.kN, J.aN, skirt.len * .97), e2 = lens(J.hF, J.kF, J.aF, skirt.len * .97), fl = (skirt.fl || 1) * .03 * u; let d = ''; for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, a = [pl[0] + (t - .5) * .09 * u, pl[1] + .03 * u], b = [lerp(Math.min(e1[0], e2[0]) - fl, Math.max(e1[0], e2[0]) + fl, t), Math.max(e1[1], e2[1])]; if (Math.abs(ps.lN[0]) < 40) d += `M${f1(a[0])} ${f1(a[1])}Q${f1(lerp(a[0], b[0], .4))} ${f1(lerp(a[1], b[1], .5))} ${f1(b[0])} ${f1(b[1])}`; } if (d) L(d, dk(skirt.c, .3), u * .006, { op: .4 }); }
    };
    if (skirt && !top) G({ r: .2 }, drawSkirt);
    if (!top) G({ r: .22, g: .4 }, () => { neck(); body(bare); if (o.hairy) furIn(pts || hullPts([[pl[0], pl[1], .06 * u], [J.nk[0], J.nk[1], .08 * u]]), [dk(bare, .35), lt(bare, .16)], 70, { len: u * .022, w: u * .005 }); });
    else G({ r: .17 }, () => {
      if (skirt) drawSkirt(); neck(); body(top.c);
      const nb = J.nk, D = FR ? 0 : dir;
      if (top.pat) clip(po(pts || hullPts([[cN[0], cN[1], sr], [cF[0], cF[1], sr], [pl[0], pl[1], .07 * u]])), () => top.pat(pbox(po(pts || hullPts([[cN[0], cN[1], sr], [cF[0], cF[1], sr], [pl[0], pl[1], .07 * u]])))));
      if (v !== 'b') {
        const nx = nb[0] + D * .014 * u, ny = nb[1] - .004 * u;
        if (top.neck === 'r') { P(el(nx, ny, .036 * u, .02 * u), sk); if (top.trim) L(`M${f1(nx - .037 * u)} ${f1(ny)}Q${f1(nx)} ${f1(ny + .036 * u)} ${f1(nx + .037 * u)} ${f1(ny)}`, top.trim, u * .009); }
        if (top.neck === 'v') { P(po([[nx - .034 * u, ny - .012 * u], [nx + .034 * u, ny - .012 * u], [nx + D * .008 * u, ny + .07 * u]]), sk); L(po([[nx - .036 * u, ny - .006 * u], [nx + D * .008 * u, ny + .072 * u], [nx + .036 * u, ny - .006 * u]], 1), top.trim || dk(top.c, .22), u * .008); }
        if (top.neck === 'sq') P(re(nx - .036 * u, ny - .01 * u, .072 * u, .04 * u, 3), sk);
        if (top.neck === 'x') { const tc = top.trim || lt(top.c, .5); P(po([[nx - .03 * u, ny - .012 * u], [nx + .03 * u, ny - .012 * u], [nx + D * .004 * u, ny + .05 * u]]), sk); L(`M${f1(nx + .036 * u)} ${f1(ny - .008 * u)}L${f1(nx - .034 * u)} ${f1(ny + .15 * u)}`, tc, u * .017); L(`M${f1(nx - .036 * u)} ${f1(ny - .008 * u)}L${f1(nx + .006 * u)} ${f1(ny + .062 * u)}`, tc, u * .017); }
        if (top.neck === 'one') { P(po([[cF[0] + D * .05 * u, cF[1] - .06 * u], [nx - D * .01 * u, ny - .03 * u], [cN[0] - D * .03 * u, cN[1] - .04 * u], [cF[0] + D * .06 * u, cF[1] + .085 * u]]), sk); }
        if (top.neck === 'fur') fuzz(hullPts([[nx, ny, .036 * u]]), lt(top.c, .4), { len: u * .02, w: u * .009, g: 0 });
        if (top.neck === 'suit') { P(po([[nx - .034 * u, ny - .014 * u], [nx + .036 * u, ny - .014 * u], [nx + D * .012 * u, ny + .135 * u]]), top.shirt); if (top.tie) P(po([[nx - .01 * u + D * .004 * u, ny + .012 * u], [nx + .012 * u + D * .004 * u, ny + .012 * u], [nx + .015 * u + D * .008 * u, ny + .09 * u], [nx + D * .011 * u, ny + .118 * u], [nx - .008 * u + D * .008 * u, ny + .09 * u]]), top.tie); L(po([[nx - .036 * u, ny - .012 * u], [nx + D * .012 * u, ny + .137 * u], [nx + .038 * u, ny - .012 * u]], 1), dk(top.c, .25), u * .012); L(`M${f1(nx + D * .012 * u)} ${f1(ny + .14 * u)}L${f1(pl[0] + D * .02 * u)} ${f1(pl[1])}`, dk(top.c, .28), u * .006); P(ci(nx + D * .006 * u, ny + .17 * u, u * .006) + ci(nx + D * .008 * u, ny + .21 * u, u * .006), top.but || lt(top.c, .5)); }
        if (top.neck === 'polo') { P(po([[nx - .032 * u, ny - .01 * u], [nx + .032 * u, ny - .01 * u], [nx + D * .006 * u, ny + .04 * u]]), sk); P(po([[nx - .046 * u, ny - .012 * u], [nx - .004 * u, ny + .014 * u], [nx - .026 * u, ny + .05 * u]]) + po([[nx + .046 * u, ny - .012 * u], [nx + .004 * u, ny + .014 * u], [nx + .026 * u, ny + .05 * u]]), lt(top.c, .3)); }
        if (top.neck === 'hood') { P(el(nx, ny + .006 * u, .056 * u, .032 * u), dk(top.c, .18)); P(el(nx + D * .006 * u, ny - .002 * u, .036 * u, .02 * u), sk); L(`M${f1(nx - .014 * u)} ${f1(ny + .03 * u)}l${f1(-.004 * u)} ${f1(.07 * u)}M${f1(nx + .016 * u)} ${f1(ny + .03 * u)}l${f1(.002 * u)} ${f1(.06 * u)}`, '#f4efe4', u * .006); }
      }
      if (top.fur) { const q = pts || hullPts([[cN[0], cN[1], sr], [cF[0], cF[1], sr], [pl[0], pl[1], .07 * u]]); furIn(q, [dk(top.c, .3), lt(top.c, .25)], 60, { len: u * .03, w: u * .006 }); }
      if (top.stripe) { const q = po(pts || hullPts([[cN[0], cN[1], sr], [cF[0], cF[1], sr], [pl[0], pl[1], .07 * u]])); hatch(q, top.stripe, { gap: u * .03, w: u * .012 }); }
    });
    if (o.belt) { const bw = lerpP(pl, J.nk, .16), bx = .066 * u * B * (FR ? 1.15 : 1); L(`M${f1(bw[0] - bx)} ${f1(bw[1])}Q${f1(bw[0])} ${f1(bw[1] + .014 * u)} ${f1(bw[0] + bx)} ${f1(bw[1])}`, o.belt, u * .022); }
    if (o.neck) { const q = o.neck, nx = J.nk[0] + (FR ? 0 : dir * .016 * u), ny = J.nk[1] + .012 * u, n = 7; for (let i = 0; i < n; i++) { const t = i / (n - 1) * PI, x = nx - Math.cos(t) * .044 * u, y = ny + Math.sin(t) * (q.len || .045) * u; P(ci(x, y, u * (q.r || .009)), Array.isArray(q.c || q) ? (q.c || q)[i % (q.c || q).length] : q.c || q); } }
  };
  const over = () => { const q = o.over; if (!q) return; const pl = J.pel;
    if (q.k === 'apron') G({ r: .2 }, () => { const e = lerpP(J.kN, J.kF, .5), t = q.len || .75, m = lerpP(pl, e, 1), b = t > .5 ? lerpP(m, lerpP(J.aN, J.aF, .5), (t - .5) * 2) : lerpP(pl, m, t * 2), w = .06 * u, D = FR ? 0 : dir * .02 * u; P(po([[pl[0] - w * .9 + D, pl[1] - .06 * u], [pl[0] + w * .9 + D, pl[1] - .06 * u], [b[0] + w * 1.2 + D, b[1]], [b[0] - w * 1.2 + D, b[1]]]), q.c); if (q.bib) P(po([[J.nk[0] - w * .55 + D, J.nk[1] + .07 * u], [J.nk[0] + w * .55 + D, J.nk[1] + .07 * u], [pl[0] + w * .9 + D, pl[1] - .05 * u], [pl[0] - w * .9 + D, pl[1] - .05 * u]]), q.c); });
    if (q.k === 'shawl') G({ r: .22 }, () => P(hull([[J.sN[0], J.sN[1], .052 * u], [J.sF[0], J.sF[1], .052 * u], [lerpP(J.sN, J.eN, .6)[0], lerpP(J.sN, J.eN, .6)[1], .044 * u], [lerpP(pl, J.nk, .5)[0], lerpP(pl, J.nk, .5)[1], .05 * u]]), q.c));
    if (q.k === 'sash') L(`M${f1(J.sF[0])} ${f1(J.sF[1] - .03 * u)}L${f1(pl[0] - (FR ? 1 : dir) * .06 * u)} ${f1(pl[1] - .02 * u)}`, q.c, u * .04);
    if (q.k === 'vest') G({ r: .22 }, () => P(hull([[J.sN[0], J.sN[1], .046 * u], [lerpP(pl, J.nk, .5)[0] - dir * .03 * u, lerpP(pl, J.nk, .5)[1], .04 * u], [pl[0] - dir * .03 * u, pl[1], .045 * u]]), q.c));
  };
  const cloak = front => { const q = o.cloak; if (!q) return; G({ r: .2 }, () => { const e = lens(J.hN, J.kN, J.aN, q.len || .8), D = FR ? 0 : -dir; const pts = front ? hullPts([[J.sN[0], J.sN[1], .056 * u], [J.sF[0], J.sF[1], .054 * u], [J.nk[0], J.nk[1], .05 * u]]) : hullPts([[J.sN[0], J.sN[1], .058 * u], [J.sF[0], J.sF[1], .058 * u], [e[0] + D * .1 * u - (FR ? .1 * u : 0), e[1], .02 * u], [e[0] + (FR ? .1 * u : D * .01 * u), e[1], .02 * u]]); P(po(pts), front ? lt(q.c, .06) : q.c); if (q.fur) { fuzz(pts, lt(q.c, .25), { len: u * .022, w: u * .008 }); furIn(pts, [dk(q.c, .3), lt(q.c, .3)], 60, { len: u * .032, w: u * .006 }); } }); };

  const all = () => {
    if (v !== 'b') { drawBack(); cloak(false); }
    if (!FR) arm(J.sF, J.eF, J.wF, ps.aF[1], true, -1);
    if (o.mid) o.mid(view());                                   // something between the far arm and the body
    leg(J.hF, J.kF, J.aF, true, -1, ps.lF[1]); leg(J.hN, J.kN, J.aN, false, 1, ps.lN[1]);
    torso(); over(); if (v !== 'b') cloak(true);
    if (o.front) o.front(view());                               // something in front of the body, behind the near arm
    if (v === 'b') { arm(J.sF, J.eF, J.wF, ps.aF[1], false, -1); arm(J.sN, J.eN, J.wN, ps.aN[1], false, 1); cloak(false); cloak(true); drawHead(); return; }
    if (o.handsUnder) { arm(J.sN, J.eN, J.wN, ps.aN[1], false, 1); if (FR) arm(J.sF, J.eF, J.wF, ps.aF[1], true, -1); drawHead(); }
    else { drawHead(); if (FR) arm(J.sF, J.eF, J.wF, ps.aF[1], true, -1); arm(J.sN, J.eN, J.wN, ps.aN[1], false, 1); }
  };
  if (o.cast) G({ raw: 1, cast: Object.assign({ y: o.y || 0 }, o.cast === 1 ? {} : o.cast) }, all); else { if (o.sh !== 0) shadow((o.x || 0) + (J.aN[0] + J.aF[0] + J.kN[0] + J.kF[0] - 4 * dx) / 4, (o.y || 0) - .004 * h, .15 * h, .03 * h, o.sh || .45); all(); }
  return view();
}
/* a very small distant person: a few brush marks */
function baby(x, y, s, d = 1, o = {}) { at(x, y, [d * s, s], o.rot || 0, () => { G({ s: .45, r: .28 }, () => { P(hull([[-20, 0, 32], [10, 6, 34], [66, 16, 18]]), o.c || '#e9d7b0'); L('M-34 24Q10 44 70 26M-6 -24Q20 10 14 36', dk(o.c || '#e9d7b0', .2), 3, { op: .6 }); }); at(-34, -20, .42, o.nod == null ? -14 : o.nod, () => head({ sk: o.sk || SK.m2, hair: o.hair || 'short', hc: o.hc || HC.black, e: o.e || 'sleep', v: o.v || 'q' })); }); }
function tiny(x, y, h, col, o = {}) { const sk = o.sk || SK.m1, d = o.d || 1; P(hull([[x, y - h * .74, h * .1], [x - h * .1, y - h * (o.leg || .34), h * .05], [x + h * .1, y - h * (o.leg || .34), h * .05]]), col); L(`M${f1(x - h * .05)} ${f1(y - h * .36)}L${f1(x - h * (o.w ? .16 : .06))} ${f1(y)}M${f1(x + h * .05)} ${f1(y - h * .36)}L${f1(x + h * (o.w ? .16 : .07))} ${f1(y)}`, o.lc || dk(col, .35), h * .1); L(`M${f1(x)} ${f1(y - h * .72)}L${f1(x + d * h * (o.ax == null ? .2 : o.ax))} ${f1(y - h * (o.ay == null ? .5 : o.ay))}`, dk(col, .12), h * .075); P(ci(x + d * h * .02, y - h * .92, h * .105), sk); P(`M${f1(x - h * .115)} ${f1(y - h * .9)}A${f1(h * .115)} ${f1(h * .115)} 0 0 1 ${f1(x + h * .115)} ${f1(y - h * .94)}Z`, o.hat || o.hc || HC.black); }
