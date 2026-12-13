// diff.mjs: pixel difference between two captures, for before/after boards and "nothing else changed" proof.
// Report only: it never fails because pictures differ; it exits 2 only on bad input.
//
// node diff.mjs <before.png|dir> <after.png|dir> --out <dir> [--threshold 0.1] [--grid 3x3] [--regions "name=x,y,w,h;..."] [--aa 1]
// Two folders: every PNG with the same name in both is compared. Writes <name>-diff.png (changes in red over a faded
// copy of the after image), diff.json and diff.md (changed pixels, share, box around the changes, share per region).
// Pixel matching: pixelmatch 8.0.0 (ISC, vendor/pixelmatch.mjs). Anti-aliased edge pixels are ignored unless --aa 1.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { decodePng, encodePng, parseArgs } from './lib.mjs';
import pixelmatch from './vendor/pixelmatch.mjs';

const usage = 'usage: node diff.mjs <before.png|dir> <after.png|dir> --out <dir> [--threshold 0.1] [--grid 3x3] [--regions "name=x,y,w,h;..."] [--aa 1]';
let pos, a;
try { ({ pos, opt: a } = parseArgs(process.argv.slice(2))); } catch (e) { console.error(e.message + '\n' + usage); process.exit(2); }
const bad = (m) => { console.error(m + '\n' + usage); process.exit(2); };
if (pos.length !== 2 || !a.out) bad('give two images or two folders, and --out');
const [A, B] = pos.map((p) => resolve(p));
for (const p of [A, B]) if (!existsSync(p)) bad('not found: ' + p);
const threshold = a.threshold === undefined ? 0.1 : +a.threshold;
if (!(threshold >= 0 && threshold <= 1)) bad('--threshold is 0 to 1');
const grid = /^(\d+)x(\d+)$/.exec(a.grid || '3x3'); if (!grid || +grid[1] < 1 || +grid[2] < 1) bad('--grid is CxR, e.g. 3x3');
const named = [];
for (const r of (a.regions || '').split(';').filter((s) => s.trim())) {
  const m = /^\s*([^=]+)=(\d+),(\d+),(\d+),(\d+)\s*$/.exec(r); if (!m) bad('bad region "' + r + '", expected name=x,y,w,h');
  named.push({ name: m[1].trim(), x: +m[2], y: +m[3], w: +m[4], h: +m[5] });
}
const isDir = (p) => statSync(p).isDirectory();
if (isDir(A) !== isDir(B)) bad('give two files or two folders, not one of each');
const pairs = isDir(A)
  ? readdirSync(A).filter((n) => /\.png$/i.test(n) && !/-diff\.png$/i.test(n) && existsSync(join(B, n))).sort().map((n) => [join(A, n), join(B, n), n.replace(/\.png$/i, '')])
  : [[A, B, basename(B).replace(/\.png$/i, '')]];
if (!pairs.length) bad('no PNG has the same name in both folders');
const out = resolve(a.out); mkdirSync(out, { recursive: true });

const crop = (img, w, h) => { if (img.width === w && img.height === h) return img.data; const d = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) img.data.copy(d, y * w * 4, y * img.width * 4, (y * img.width + w) * 4); return d; };
const results = [];
for (const [pa, pb, name] of pairs) {
  let ia, ib;
  try { ia = decodePng(readFileSync(pa)); ib = decodePng(readFileSync(pb)); } catch (e) { results.push({ name, before: pa, after: pb, error: e.message }); continue; }
  // different sizes: compare the shared top-left area and say so
  const w = Math.min(ia.width, ib.width), h = Math.min(ia.height, ib.height);
  const da = crop(ia, w, h), db = crop(ib, w, h), diff = Buffer.alloc(w * h * 4);
  const changed = pixelmatch(da, db, diff, w, h, { threshold, includeAA: a.aa === '1', alpha: 0.15, diffColor: [255, 0, 0], diffColorAlt: [0, 120, 255] });
  // where the changes are: a changed pixel is drawn pure red or blue by pixelmatch
  const regions = [];
  const [C, R] = [+grid[1], +grid[2]];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const x = Math.floor(c * w / C), y = Math.floor(r * h / R); regions.push({ name: `r${r + 1}c${c + 1}`, x, y, w: Math.floor((c + 1) * w / C) - x, h: Math.floor((r + 1) * h / R) - y, n: 0 }); }
  for (const g of named) regions.push({ ...g, w: Math.max(0, Math.min(g.w, w - g.x)), h: Math.max(0, Math.min(g.h, h - g.y)), n: 0 });
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, red = diff[i] === 255 && diff[i + 1] === 0 && diff[i + 2] === 0, blue = diff[i] === 0 && diff[i + 1] === 120 && diff[i + 2] === 255;
    if (!red && !blue) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const g of regions) if (x >= g.x && x < g.x + g.w && y >= g.y && y < g.y + g.h) g.n++;
  }
  const pct = (n, area) => (area ? Math.round(10000 * n / area) / 100 : 0);
  const dp = join(out, `${name}-diff.png`); writeFileSync(dp, encodePng(w, h, diff));
  results.push({
    name, before: pa, after: pb, diffImage: dp, width: w, height: h,
    sizeNote: ia.width !== ib.width || ia.height !== ib.height ? `sizes differ: before ${ia.width}x${ia.height}, after ${ib.width}x${ib.height}; compared the top-left ${w}x${h}` : null,
    changedPixels: changed, changedShare: pct(changed, w * h), changedBox: x1 >= 0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : null,
    regions: regions.map((g) => ({ name: g.name, box: [g.x, g.y, g.w, g.h], changedPixels: g.n, changedShare: pct(g.n, g.w * g.h) })),
  });
}
const md = ['# Pixel diff', '', `Threshold ${threshold}${a.aa === '1' ? ', anti-aliased pixels counted' : ', anti-aliased pixels ignored'}. Red: changed; blue: changed and darker in the after image. Report only.`, ''];
for (const r of results) {
  if (r.error) { md.push(`## ${r.name}`, '', `Could not read: ${r.error}`, ''); continue; }
  md.push(`## ${r.name}`, '', `${r.changedPixels} of ${r.width * r.height} px changed (${r.changedShare} %)${r.changedBox ? `, all inside x ${r.changedBox[0]} y ${r.changedBox[1]} ${r.changedBox[2]}x${r.changedBox[3]}` : ''}. Diff image: ${r.diffImage}`);
  if (r.sizeNote) md.push('', r.sizeNote);
  md.push('', '| region | box x,y,w,h | changed px | share |', '|---|---|---|---|', ...r.regions.map((g) => `| ${g.name} | ${g.box.join(',')} | ${g.changedPixels} | ${g.changedShare} % |`), '');
}
writeFileSync(join(out, 'diff.json'), JSON.stringify({ threshold, includeAA: a.aa === '1', results }, null, 1));
writeFileSync(join(out, 'diff.md'), md.join('\n'));
for (const r of results) console.log(r.error ? `${r.name}: could not read (${r.error})` : `${r.name}: ${r.changedPixels} px changed (${r.changedShare} %)${r.changedBox ? ' in ' + r.changedBox.join(',') : ''}${r.sizeNote ? '; ' + r.sizeNote : ''}`);
console.log('report: ' + join(out, 'diff.md'));
