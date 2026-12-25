// Paints the pictures of the 8–12 book.
//   node paint/render.mjs                     every scene → story/pictures/<id>.webp and pictures.js
//   node paint/render.mjs fire sail           only these
//   node paint/render.mjs --sheet out.png --cell 500 --cols 3 fire sail     a contact sheet for looking at
// Needs Playwright with Chromium. The scenes are code: paint/kit is the engine, paint/scenes the pictures.
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), SITE = join(HERE, '..', 'story', 'pictures');
const args = process.argv.slice(2), opt = {}; const ids = [];
for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[++i]; else ids.push(args[i]); }
const OUT = opt.out ? resolve(opt.out) : SITE;
const kit = ['engine', 'people', 'nature', 'animals', 'things'].map(n => join(HERE, 'kit', n + '.js')).filter(existsSync);
const extra = opt.extra ? opt.extra.split(',').map(f => resolve(f)) : [];
const scenes = readdirSync(join(HERE, 'scenes')).filter(f => f.endsWith('.js')).sort().map(f => join(HERE, 'scenes', f));
const px = +(opt.px || 1200), jobs = +(opt.jobs || 3), q = +(opt.q || 0.8);
const code = [...kit, ...scenes, ...extra].map(f => `/* ${f} */\n` + readFileSync(f, 'utf8').replace(/^'use strict';/m, '')).join('\n;\n');
const browser = await chromium.launch();
async function worker() {
  const page = await browser.newPage(); page.on('console', m => console.log('  [page]', m.text())); page.on('pageerror', e => console.log('  [error]', e.message));
  await page.goto('about:blank'); await page.evaluate(v => { window.PAINT_PX = v; }, px);
  await page.addScriptTag({ content: code + '\n;window.SCENES=SCENES;window.ALT=ALT;window.paint=paint;' });
  return page;
}
const first = await worker();
const all = await first.evaluate(() => Object.keys(SCENES)), alt = await first.evaluate(() => ALT);
const list = ids.length ? ids : all; const missing = list.filter(i => !all.includes(i)); if (missing.length) { console.log('no such scene:', missing.join(', ')); process.exit(1); }
const queue = [...list], made = {};
const run = async page => {
  while (queue.length) {
    const id = queue.shift(), t = Date.now();
    try {
      made[id] = await page.evaluate(async ({ id, q, sheet }) => { const cv = paint(id); if (sheet) { const s = document.createElement('canvas'); s.width = s.height = sheet; const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, sheet, sheet); return s.toDataURL('image/jpeg', .9).split(',')[1]; } const b = await new Promise(r => cv.toBlob(r, 'image/webp', q)); const u = new Uint8Array(await b.arrayBuffer()); let o = ''; for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(o); }, { id, q, sheet: opt.sheet ? +(opt.cell || 500) : 0 });
      const size = made[id].length * .75 / 1024 | 0; if (!opt.quiet) console.log(id.padEnd(26), (Date.now() - t) + ' ms', size + ' KB');
      if (!opt.sheet) { mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, id + '.webp'), Buffer.from(made[id], 'base64')); made[id] = 1; }
    } catch (e) { console.log(id, 'FAILED', e.message.split('\n').slice(0, 4).join(' | ')); }
  }
};
await Promise.all([run(first), ...await Promise.all(Array.from({ length: Math.min(jobs, list.length) - 1 }, async () => run(await worker())))]);
if (opt.sheet) {
  const cell = +(opt.cell || 500), cols = Math.min(+(opt.cols || 3), list.length), rows = Math.ceil(list.length / cols), page = await browser.newPage({ viewport: { width: cols * cell + (cols + 1) * 8, height: rows * (cell + 22) + 8 } });
  await page.setContent('<body style="margin:0;background:#fff;font:14px sans-serif"><div style="display:grid;grid-template-columns:repeat(' + cols + ',' + cell + 'px);gap:0 8px;padding:8px">' + list.map(i => made[i] ? `<div style="height:${cell + 22}px"><img src="data:image/jpeg;base64,${made[i]}" width=${cell} height=${cell} style="display:block;border-radius:${opt.flat ? 0 : cell * .06 | 0}px">${opt.flat ? '' : i}</div>` : `<div>${i} failed</div>`).join('') + '</div>');
  await page.screenshot({ path: opt.sheet }); console.log('sheet', opt.sheet);
} else if (!ids.length || opt.index) {
  const have = all.filter(i => existsSync(join(OUT, i + '.webp')));
  writeFileSync(join(OUT, 'pictures.js'), '/* The painted pictures of the 8–12 book: page id → what the picture shows. Made by paint/render.mjs. */\nwindow.PICTURES = {\n' + have.map(i => '  ' + JSON.stringify(i) + ': ' + JSON.stringify(alt[i])).join(',\n') + '\n};\n'); console.log('index:', have.length, 'pictures');
}
await browser.close();
