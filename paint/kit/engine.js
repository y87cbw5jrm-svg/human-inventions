/* The painting engine for the 8–12 book. Runs in a browser page (see ../render.mjs) and paints on a canvas.

   Every scene is drawn in a 1000 × 1000 space. The look comes from four things:
     - flat shapes in a small, hand-picked palette (no outlines);
     - grainy shading that follows the scene's light: G(...) shades everything drawn inside it as one form,
       darker on the side away from the light, with a warm rim on the side that faces it;
     - layers of air (haze, glow) between near and far;
     - a paper finish: slightly wobbly edges, grain, a soft vignette.                                         */
'use strict';
const SIZE = 1000, PX = window.PAINT_PX || 1200, K = PX / SIZE;
const TAU = Math.PI * 2, PI = Math.PI, D2R = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const f1 = v => Math.round(v * 100) / 100;

/* ---------- colour (mixed in OKLab, so blends stay clean) ---------- */
const HEX = new Map();
function rgb(h) {
  if (Array.isArray(h)) return h;
  let v = HEX.get(h);
  if (!v) {
    let s = h.replace('#', '');
    if (s.length === 3) s = s.replace(/./g, '$&$&');
    v = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    if (v.some(isNaN)) throw new Error('bad colour ' + h);
    HEX.set(h, v);
  }
  return v;
}
const toLin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
const toS = v => Math.round(255 * clamp(v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055));
function lab(h) {
  const [r, g, b] = rgb(h).map(toLin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function unlab([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => toS(v).toString(16).padStart(2, '0')).join('');
}
const MIX = new Map();
function mix(a, b, t = .5) {
  const k = a + b + t; let v = MIX.get(k);
  if (!v) { const p = lab(a), q = lab(b); v = unlab([0, 1, 2].map(i => lerp(p[i], q[i], t))); MIX.set(k, v); }
  return v;
}
let DARK = '#1d1238', LITE = '#fff1cf';
const dk = (c, t = .25) => mix(c, DARK, t);
const lt = (c, t = .25) => mix(c, LITE, t);
const al = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
function sat(c, k) { const [L, a, b] = lab(c); return unlab([L, a * k, b * k]); }
function lum(c, d) { const [L, a, b] = lab(c); return unlab([clamp(L + d), a, b]); }

/* ---------- chance and noise ---------- */
let RS = 1;
function seed(n) { RS = (n * 2654435761) >>> 0 || 1; }
function rnd() { RS = (RS + 0x6D2B79F5) >>> 0; let t = RS; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const rr = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const h2 = (x, y, s) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function nz(x, y = 0, s = 1) { // smooth value noise, 0..1
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(h2(xi, yi, s), h2(xi + 1, yi, s), a), lerp(h2(xi, yi + 1, s), h2(xi + 1, yi + 1, s), a), b);
}
const fbm = (x, y = 0, s = 1, o = 4) => { let v = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { v += a * nz(x, y, s + i * 17); t += a; x *= 2.03; y *= 2.03; a *= .5; } return v / t; };

const TN = 512, GRAIN = new Float32Array(TN * TN), BLOT = new Float32Array(TN * TN);
(function () { // two tiling textures: fine even grain, and soft blotches
  let r = 12345; const q = () => (r = (Math.imul(r, 1103515245) + 12345) >>> 0) / 4294967296;
  const a = new Float32Array(TN * TN); for (let i = 0; i < a.length; i++) a[i] = q();
  const b = new Float32Array(TN * TN), at = (x, y) => a[((y + TN) % TN) * TN + (x + TN) % TN];
  for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) b[y * TN + x] = at(x, y) * .4 + (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) * .15;
  const ix = Array.from(b.keys()).sort((i, j) => b[i] - b[j]); ix.forEach((i, n) => { GRAIN[i] = n / ix.length; });
  for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { // tiling fbm
    let v = 0, am = .5, t = 0;
    for (let o = 0, f = 8; o < 4; o++, f *= 2) { const X = x / TN * f, Y = y / TN * f, xi = Math.floor(X), yi = Math.floor(Y), u = X - xi, w = Y - yi, c = u * u * (3 - 2 * u), d = w * w * (3 - 2 * w), g = (i, j) => h2(i % f, j % f, 7 + o); v += am * lerp(lerp(g(xi, yi), g(xi + 1, yi), c), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), c), d); t += am; am *= .55; }
    BLOT[y * TN + x] = v / t;
  }
})();

/* ---------- canvases and groups ---------- */
let c = null, MAIN = null, BOX = null; const POOL = [], STACK = [];
function newCanvas() { const cv = document.createElement('canvas'); cv.width = cv.height = PX; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.lineCap = cx.lineJoin = 'round'; return { cv, cx }; }
const take = () => POOL.pop() || newCanvas();
function start(n = 1) { MAIN = take(); c = MAIN.cx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.clearRect(0, 0, PX, PX); c.setTransform(K, 0, 0, K, 0, 0); BOX = null; STACK.length = 0; seed(n); DARK = '#1d1238'; LITE = '#fff1cf'; light(); }
function touch(x0, y0, x1, y1, pad = 0) { // grow the open group's box by a local rectangle
  if (!BOX) return;
  const m = c.getTransform(), g = (x, y) => { const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < BOX[0]) BOX[0] = X; if (X > BOX[2]) BOX[2] = X; if (Y < BOX[1]) BOX[1] = Y; if (Y > BOX[3]) BOX[3] = Y; };
  g(x0 - pad, y0 - pad); g(x1 + pad, y0 - pad); g(x0 - pad, y1 + pad); g(x1 + pad, y1 + pad);
}

/* the light: x,y point towards it; p = a lamp or fire at [x, y] with reach `far` */
let LT;
function light(o = {}) { LT = Object.assign({ x: -.55, y: -.83, warm: '#ffe7b8', cool: '#5a4a86', s: .5, h: .3, p: null, far: 520, amb: null, g: .62 }, o); const q = Math.hypot(LT.x, LT.y) || 1; LT.x /= q; LT.y /= q; return LT; }

function shadeImage(off, b, o) {
  const L = o.lt ? Object.assign({}, LT, o.lt) : LT; const S0 = o.s == null ? L.s : o.s, H0 = o.h == null ? L.h : o.h;
  const w = b[2] - b[0], h = b[3] - b[1]; if (w < 1 || h < 1) return;
  const tex = o.tx || 0; if (!S0 && !H0 && !tex && !L.p) return;
  const img = off.cx.getImageData(b[0], b[1], w, h), d = img.data;
  let lx = L.x, ly = L.y, fall = 1;
  if (L.p) { const dx = L.p[0] * K - (b[0] + w / 2), dy = L.p[1] * K - (b[1] + h / 2), q = Math.hypot(dx, dy) || 1; lx = dx / q; ly = dy / q; const t = q / K / L.far; fall = 1 / (1 + t * t * 1.6); }
  const m = Math.min(w, h), R = clamp(m * (o.r || .17), 1.6, 52 * K), off1 = R * .95, off2 = R * .5;
  // alpha, shrunk and blurred
  const f = Math.max(1, Math.round(R / 3)), pad = 6, sw = Math.ceil(w / f) + pad * 2 + 1, sh = Math.ceil(h / f) + pad * 2 + 1;
  let A = new Float32Array(sw * sh);
  const eL = b[0] <= 0, eT = b[1] <= 0, eR = b[2] >= PX, eB = b[3] >= PX;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    let x = (i - pad) * f, y = (j - pad) * f;
    if (x < 0) { if (eL) x = 0; else continue; } if (y < 0) { if (eT) y = 0; else continue; }
    if (x >= w) { if (eR) x = w - 1; else continue; } if (y >= h) { if (eB) y = h - 1; else continue; }
    A[j * sw + i] = d[(y * w + x) * 4 + 3] / 255;
  }
  const br = Math.max(1, Math.round(R / f * .55)), T = new Float32Array(sw * sh);
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < sh; j++) { let sum = 0; const o0 = j * sw; for (let i = -br; i <= br; i++) sum += A[o0 + clamp(i, 0, sw - 1)]; for (let i = 0; i < sw; i++) { T[o0 + i] = sum / (br * 2 + 1); sum += A[o0 + Math.min(sw - 1, i + br + 1)] - A[o0 + Math.max(0, i - br)]; } }
    for (let i = 0; i < sw; i++) { let sum = 0; for (let j = -br; j <= br; j++) sum += T[clamp(j, 0, sh - 1) * sw + i]; for (let j = 0; j < sh; j++) { A[j * sw + i] = sum / (br * 2 + 1); sum += T[Math.min(sh - 1, j + br + 1) * sw + i] - T[Math.max(0, j - br) * sw + i]; } }
  }
  const samp = (x, y) => { x = x / f + pad; y = y / f + pad; if (x < 0) x = 0; if (y < 0) y = 0; if (x > sw - 1.01) x = sw - 1.01; if (y > sh - 1.01) y = sh - 1.01; const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * sw + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + sw] * (1 - u) + A[k + sw + 1] * u) * v; };
  const cool = rgb(o.cool || L.cool), warm = rgb(o.warm || L.warm), mx = Math.max(cool[0], cool[1], cool[2]) || 1, cm = cool.map(v => v / mx * .62 + .02);
  const amb = L.amb ? rgb(L.amb).map(v => v / 255) : null, ox = (h2(b[0] | 0, b[1] | 0, 3) * TN) | 0, oy = (h2(b[1] | 0, b[0] | 0, 5) * TN) | 0, G = o.g == null ? L.g : o.g;
  const S = S0, H = H0 * (L.p ? .35 + 1.25 * fall : 1), dim = L.p && amb ? 1 - clamp(fall * 1.25) : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4; if (!d[k + 3]) continue;
    const n = GRAIN[((y + oy) & 511) * TN + ((x + ox) & 511)];
    let r = d[k], g = d[k + 1], bl = d[k + 2];
    if (tex) { const q = BLOT[((y * 2 + ox) & 511) * TN + ((x * 2 + oy) & 511)], v = 1 + (q - .5) * tex * 1.7 + (n - .5) * tex * .5; r *= v; g *= v; bl *= v; }
    if (S) { let t = 1 - samp(x - lx * off1, y - ly * off1); t = smooth(.18, .98, t); const e = clamp((t * 1.12 - n) * 2.6 + .5), a = (t * (1 - G) + e * G * smooth(0, .12, t)) * S; r *= 1 - a * (1 - cm[0]); g *= 1 - a * (1 - cm[1]); bl *= 1 - a * (1 - cm[2]); }
    if (H) { let t = 1 - samp(x + lx * off2, y + ly * off2); t = smooth(.3, .95, t); const e = clamp((t * 1.05 - n) * 2.4 + .5), a = (t * (1 - G) + e * G * smooth(0, .12, t)) * H; r += (warm[0] - r) * a; g += (warm[1] - g) * a; bl += (warm[2] - bl) * a; }
    if (dim) { r *= 1 - dim * (1 - amb[0]); g *= 1 - dim * (1 - amb[1]); bl *= 1 - dim * (1 - amb[2]); }
    d[k] = r; d[k + 1] = g; d[k + 2] = bl;
  }
  off.cx.putImageData(img, b[0], b[1]);
}

/* draw a group, shade it as one form, then lay it down
   o: s shade 0..1, h highlight, r roundness, tx blotchy texture, op opacity, cm blend mode, blur,
      cast {y, kx, ky, a, blur} a shadow thrown on ground level y, raw = no shading */
function G(o, fn) {
  if (typeof o === 'function') { fn = o; o = {}; }
  const parent = c, box = BOX, off = take(); off.cx.globalAlpha = 1; off.cx.globalCompositeOperation = 'source-over'; off.cx.filter = 'none';
  c = off.cx; c.setTransform(parent.getTransform()); BOX = [1e9, 1e9, -1e9, -1e9];
  fn();
  const e = 3, b = [Math.max(0, Math.floor(BOX[0] - e)), Math.max(0, Math.floor(BOX[1] - e)), Math.min(PX, Math.ceil(BOX[2] + e)), Math.min(PX, Math.ceil(BOX[3] + e))];
  c = parent; BOX = box; const w = b[2] - b[0], h = b[3] - b[1];
  if (w > 0 && h > 0) {
    if (!o.raw) shadeImage(off, b, o);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (o.cast) {
      const q = o.cast, t = take(); t.cx.setTransform(1, 0, 0, 1, 0, 0); t.cx.globalAlpha = 1; t.cx.filter = 'none'; t.cx.globalCompositeOperation = 'source-over'; t.cx.drawImage(off.cv, 0, 0); t.cx.globalCompositeOperation = 'source-in'; t.cx.fillStyle = q.c || DARK; t.cx.fillRect(0, 0, PX, PX);
      const gy = parentY(parent, q.y), kx = q.kx == null ? .6 : q.kx, ky = q.ky == null ? -.22 : q.ky;
      c.save(); c.globalAlpha = q.a == null ? .28 : q.a; c.globalCompositeOperation = 'multiply'; c.filter = `blur(${(q.blur == null ? 3 : q.blur) * K}px)`; c.setTransform(1, 0, -kx, -ky, kx * gy, gy + ky * gy); c.drawImage(t.cv, 0, 0); c.restore();
      t.cx.globalCompositeOperation = 'source-over'; t.cx.clearRect(0, 0, PX, PX); POOL.push(t);
    }
    if (o.op != null) c.globalAlpha = o.op; if (o.cm) c.globalCompositeOperation = o.cm; if (o.blur) c.filter = `blur(${o.blur * K}px)`;
    c.drawImage(off.cv, b[0], b[1], w, h, b[0], b[1], w, h); c.restore();
    if (BOX) { BOX[0] = Math.min(BOX[0], b[0]); BOX[1] = Math.min(BOX[1], b[1]); BOX[2] = Math.max(BOX[2], b[2]); BOX[3] = Math.max(BOX[3], b[3]); }
  }
  off.cx.setTransform(1, 0, 0, 1, 0, 0); off.cx.clearRect(0, 0, PX, PX); POOL.push(off);
}
function parentY(cx, y) { const m = cx.getTransform(); return m.d * y + m.f; }

/* place a drawing: move, scale (number or [sx, sy]), turn (degrees) */
function at(x, y, s, rot, fn) {
  if (typeof s === 'function') { fn = s; s = 1; rot = 0; } else if (typeof rot === 'function') { fn = rot; rot = 0; }
  c.save(); c.translate(x, y); if (rot) c.rotate(rot * D2R); if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s); fn(); c.restore();
}

/* ---------- path makers (all return SVG path strings) ---------- */
const ci = (x, y, r) => `M${f1(x - r)} ${f1(y)}A${f1(r)} ${f1(r)} 0 1 1 ${f1(x + r)} ${f1(y)}A${f1(r)} ${f1(r)} 0 1 1 ${f1(x - r)} ${f1(y)}Z`;
function el(x, y, a, b, rot = 0) { const C = Math.cos(rot * D2R) * a, S = Math.sin(rot * D2R) * a; return `M${f1(x - C)} ${f1(y - S)}A${f1(a)} ${f1(b)} ${rot} 1 1 ${f1(x + C)} ${f1(y + S)}A${f1(a)} ${f1(b)} ${rot} 1 1 ${f1(x - C)} ${f1(y - S)}Z`; }
function re(x, y, w, h, r = 0) { r = Math.min(r, w / 2, h / 2); return r ? `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}Q${f1(x + w)} ${f1(y)} ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}Q${f1(x + w)} ${f1(y + h)} ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}Q${f1(x)} ${f1(y + h)} ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}Q${f1(x)} ${f1(y)} ${f1(x + r)} ${f1(y)}Z` : `M${f1(x)} ${f1(y)}H${f1(x + w)}V${f1(y + h)}H${f1(x)}Z`; }
const po = (p, open) => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + (open ? '' : 'Z');
function sm(p, closed = true, t = .5) { // smooth curve through points
  const n = p.length, g = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; let s = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), k = t / 3 * 1; s += `C${f1(b[0] + (d[0] - a[0]) * k)} ${f1(b[1] + (d[1] - a[1]) * k)} ${f1(d[0] - (e[0] - b[0]) * k)} ${f1(d[1] - (e[1] - b[1]) * k)} ${f1(d[0])} ${f1(d[1])}`; }
  return s + (closed ? 'Z' : '');
}
function hullPts(cs) { const pts = []; cs.forEach(([x, y, r]) => { const n = r > 40 ? 40 : 26; for (let i = 0; i < n; i++) pts.push([x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]); }); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } up.pop(); lo.pop(); return lo.concat(up); }
const hull = cs => po(hullPts(cs)); // the skin stretched round some circles [x, y, r]
const spiral = (x, y, r, n = 2.6, a0 = 0, d = 1) => { const p = []; for (let i = 0; i <= n * 22; i++) { const t = i / (n * 22), a = a0 + d * t * n * TAU; p.push([x + Math.cos(a) * r * t, y + Math.sin(a) * r * t]); } return po(p, true); }; // a carved spiral, for L()
const cap = (a, b, ra, rb = ra) => hull([[a[0], a[1], ra], [b[0], b[1], rb]]); // a limb: tapered capsule from a to b

/* bounding box of a path string (control points are close enough) */
const PB = new Map();
function pbox(d) {
  let b = PB.get(d); if (b) return b; b = [1e9, 1e9, -1e9, -1e9];
  const g = (x, y) => { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; };
  const re = /([a-zA-Z])([^a-zA-Z]*)/g; let m, x = 0, y = 0, X = 0, Y = 0;
  while ((m = re.exec(d))) {
    const C = m[1].toUpperCase(), rel = C !== m[1], n = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number); let i = 0;
    if (C === 'Z') { x = X; y = Y; continue; }
    const step = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7 }[C];
    for (let first = true; i < n.length; i += step, first = false) {
      const a = n.slice(i, i + step), dx = rel ? x : 0, dy = rel ? y : 0;
      if (C === 'H') x = a[0] + dx; else if (C === 'V') y = a[0] + dy;
      else if (C === 'A') { const nx = a[5] + dx, ny = a[6] + dy, r = Math.max(Math.abs(a[0]), Math.abs(a[1])), mxx = (x + nx) / 2, my = (y + ny) / 2, q = Math.min(r, Math.hypot(nx - x, ny - y) / 2 + r); g(mxx - q, my - q); g(mxx + q, my + q); x = nx; y = ny; }
      else { for (let j = 0; j < step; j += 2) g(a[j] + dx, a[j + 1] + dy); x = a[step - 2] + dx; y = a[step - 1] + dy; if (C === 'M' && first) { X = x; Y = y; } }
      g(x, y);
    }
  }
  if (PB.size > 20000) PB.clear(); PB.set(d, b); return b;
}

/* ---------- brushes ---------- */
// P: a flat filled shape. o: op opacity, cm blend mode, eo even-odd
function P(d, fill, o) { const b = pbox(d); touch(b[0], b[1], b[2], b[3], 1); if (o) { c.save(); if (o.op != null) c.globalAlpha *= o.op; if (o.cm) c.globalCompositeOperation = o.cm; if (o.blur) c.filter = `blur(${o.blur * K}px)`; } c.fillStyle = fill; c.fill(new Path2D(d), o && o.eo ? 'evenodd' : 'nonzero'); if (o) c.restore(); }
// V: a single shape shaded as a solid form
function V(d, fill, o = {}) { G(o, () => P(d, fill)); }
// L: a stroke
function L(d, col, w = 3, o) { const b = pbox(d); touch(b[0], b[1], b[2], b[3], w); c.save(); if (o) { if (o.op != null) c.globalAlpha *= o.op; if (o.cm) c.globalCompositeOperation = o.cm; if (o.dash) c.setLineDash(o.dash); if (o.cap) c.lineCap = o.cap; if (o.blur) c.filter = `blur(${o.blur * K}px)`; } c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); c.restore(); }
// taper: a brush stroke through points that thins from w0 to w1
function taperPath(p, w0, w1 = 0, n = 14) {
  const at0 = t => { const k = t * (p.length - 1), i = Math.min(p.length - 2, k | 0), u = k - i, g = j => p[clamp(j, 0, p.length - 1)], a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), q = j => .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u * u * u); return [q(0), q(1)]; };
  const l = [], r = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = at0(t), b = at0(Math.min(1, t + .02)), z = at0(Math.max(0, t - .02)), dx = b[0] - z[0], dy = b[1] - z[1], q = Math.hypot(dx, dy) || 1, w = (typeof w0 === 'function' ? w0(t) : lerp(w0, w1, t)) / 2; l.push([a[0] - dy / q * w, a[1] + dx / q * w]); r.push([a[0] + dy / q * w, a[1] - dx / q * w]); }
  return po(l.concat(r.reverse()));
}
const T = (p, w0, w1, col, o) => P(taperPath(p, w0, w1), col, o);
function clip(d, fn) { c.save(); c.clip(new Path2D(d)); fn(pbox(d)); c.restore(); }
// scatter short dabs of colour inside a shape
function dabs(d, cols, n, o = {}) { const b = pbox(d), q = Array.isArray(cols) ? cols : [cols]; clip(d, () => { for (let i = 0; i < n; i++) { const r = rr(...(o.r || [3, 7])), x = rr(b[0], b[2]), y = rr(b[1], b[3]); c.globalAlpha = o.op == null ? 1 : o.op; c.fillStyle = pick(q); c.beginPath(); c.ellipse(x, y, r, r * (o.asp || .5), ((o.a || 0) + rr(-1, 1) * (o.ja == null ? 40 : o.ja)) * D2R, 0, TAU); c.fill(); } }); }
// ruled strokes inside a shape
function hatch(d, col, o = {}) { const b = pbox(d), a = (o.a || 0) * D2R, g = o.gap || 10, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 4; clip(d, () => { c.save(); if (o.op != null) c.globalAlpha = o.op; c.strokeStyle = col; c.lineWidth = o.w || 2; c.translate(cx, cy); c.rotate(a); for (let y = -R; y < R; y += g) { const j = (o.j || 0) * g; c.beginPath(); let yy = y + rr(-j, j); c.moveTo(-R, yy); for (let x = -R; x <= R; x += R / 5) c.lineTo(x, yy + rr(-j, j) * .6); c.stroke(); } c.restore(); }); }

/* gradients in the current space */
function lg(x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(clamp(s[0]), s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
function rg(x, y, r, st, r0 = 0) { const g = c.createRadialGradient(x, y, r0, x, y, r); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(clamp(s[0]), s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }

/* ---------- air and light ---------- */
const FULL = re(-20, -20, 1040, 1040);
const fill = (col, o) => P(FULL, col, o);
function glow(x, y, r, col, a = .6, cm = 'screen') { P(ci(x, y, r), rg(x, y, r, [[0, al(col, a)], [.35, al(col, a * .45)], [1, al(col, 0)]]), { cm }); }
function haze(y0, y1, col, a0 = 0, a1 = .6, cm) { P(re(-20, y0, 1040, y1 - y0), lg(0, y0, 0, y1, [al(col, a0), al(col, a1)]), cm ? { cm } : undefined); }
function shadow(x, y, rx, ry = rx * .22, a = .4, col = DARK) { c.save(); c.translate(x, y); c.scale(1, ry / rx); touch(-rx, -rx, rx, rx); c.globalCompositeOperation = 'multiply'; c.fillStyle = rg(0, 0, rx, [[0, al(col, a)], [.55, al(col, a * .7)], [1, al(col, 0)]]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
function beam(pts, col, a = .4, dir = [0, 1], cm = 'screen', soft = 14) { const b = pbox(po(pts)); P(po(pts), lg(b[0], b[1], b[0] + (b[2] - b[0]) * dir[0], b[1] + (b[3] - b[1]) * dir[1], [al(col, a), al(col, 0)]), { cm, blur: soft }); }

/* ---------- the finish: wobbly edges, grain, tone, vignette ---------- */
function finish(o = {}) {
  const w = PX, src = MAIN.cx.getImageData(0, 0, w, w), s = src.data, out = MAIN.cx.createImageData(w, w), d = out.data;
  const am = (o.wob == null ? 1.5 : o.wob) * K, sc = 1 / (26 * K), gr = o.grain == null ? .03 : o.grain, vg = o.vig == null ? .22 : o.vig, sh = rgb(o.sh || '#2a1a4a'), hi = rgb(o.hi || '#fff0cc'), ta = o.tone == null ? .10 : o.tone;
  const N = 128, wx = new Float32Array(N * N), wy = new Float32Array(N * N), cell = w / (N - 2);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { wx[j * N + i] = (fbm(i * cell * sc, j * cell * sc, 91, 2) - .5) * 2 * am; wy[j * N + i] = (fbm(i * cell * sc + 50, j * cell * sc, 47, 2) - .5) * 2 * am; }
  const sat1 = o.sat == null ? 1.06 : o.sat;
  for (let y = 0; y < w; y++) {
    const gy = y / cell, j = gy | 0, v = gy - j;
    for (let x = 0; x < w; x++) {
      const gx = x / cell, i = gx | 0, u = gx - i, k0 = j * N + i;
      const dx = lerp(lerp(wx[k0], wx[k0 + 1], u), lerp(wx[k0 + N], wx[k0 + N + 1], u), v), dy = lerp(lerp(wy[k0], wy[k0 + 1], u), lerp(wy[k0 + N], wy[k0 + N + 1], u), v);
      let X = x + dx, Y = y + dy; X = X < 0 ? 0 : X > w - 1.01 ? w - 1.01 : X; Y = Y < 0 ? 0 : Y > w - 1.01 ? w - 1.01 : Y;
      const xi = X | 0, yi = Y | 0, a = X - xi, b = Y - yi, p = (yi * w + xi) * 4, q = p + w * 4, k = (y * w + x) * 4;
      const n = GRAIN[(y & 511) * TN + (x & 511)] - .5, n2 = BLOT[(y & 511) * TN + (x & 511)] - .5;
      const ux = x / w - .5, uy = y / w - .5, vv = 1 - vg * smooth(.32, .78, Math.hypot(ux, uy)), gg = 1 + n * gr * 2 + n2 * gr * .6;
      const R = (s[p] * (1 - a) + s[p + 4] * a) * (1 - b) + (s[q] * (1 - a) + s[q + 4] * a) * b, Gc = (s[p + 1] * (1 - a) + s[p + 5] * a) * (1 - b) + (s[q + 1] * (1 - a) + s[q + 5] * a) * b, B = (s[p + 2] * (1 - a) + s[p + 6] * a) * (1 - b) + (s[q + 2] * (1 - a) + s[q + 6] * a) * b;
      const l = (R * .3 + Gc * .59 + B * .11), t = l / 255, ts = ta * (1 - t) * (1 - t), th = ta * t * t * .8;
      let r = l + (R - l) * sat1, g = l + (Gc - l) * sat1, bb = l + (B - l) * sat1;
      r = r * (1 - ts - th) + sh[0] * ts + hi[0] * th; g = g * (1 - ts - th) + sh[1] * ts + hi[1] * th; bb = bb * (1 - ts - th) + sh[2] * ts + hi[2] * th;
      d[k] = r * vv * gg; d[k + 1] = g * vv * gg; d[k + 2] = bb * vv * gg; d[k + 3] = 255;
    }
  }
  MAIN.cx.putImageData(out, 0, 0);
}

/* ---------- scenes ---------- */
const SCENES = {}, ALT = {};
function scene(id, alt, fn, opt) { SCENES[id] = { fn, opt: opt || {}, n: Object.keys(SCENES).length + 11 }; ALT[id] = alt; }
function paint(id) { const s = SCENES[id]; if (!s) throw new Error('no scene ' + id); start(s.n); s.fn(); finish(s.opt); return MAIN.cv; }
