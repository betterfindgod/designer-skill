#!/usr/bin/env node
// look.mjs - render a page at several sizes/states/views and report what is really on screen.
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Fail, appendLedger, decodePng, fileUrlToPath, isFile, load, normPath, parseArgs, parseSizes, setViewport, settle, sha256File, sleep, toUrl, verifyViewport, withBrowser } from './lib.mjs';
import { lintReport, protectCheck, protectReport, readProtect, runLint } from './lint.mjs';

const USAGE = 'usage: node look.mjs <file-or-url> --out <dir> [--sizes 390x844,...] [--scale 2] [--views normal,outline,grey,blur,lines] [--query "?lang=ar"] [--state name=js]... [--element sel] [--wait ms] [--guides "x=23,111;y=25"] [--measure "a=.sel,b=.sel2"] [--sweep off] [--covers a,b] [--lint] [--protect file.json]\n       node look.mjs review --out <dir> --judge <file>   (or --blind <file> --critic <file>)\n       node look.mjs unverified --files <a,b> --reason "<text>"';

const STRIP = 1500; // CSS px. One huge screenshot crashes Chrome on tall, image-heavy pages; strips do not.
const MAX_DEVICE_H = 60000; // Provisional limit on one image, in device px. A page cut by it is reported as not OK.

const VIEW_CSS = {
  outline: `
html.__lk,html.__lk body{background:#fff!important}
html.__lk *,html.__lk *::before,html.__lk *::after{background:transparent!important;background-image:none!important;color:transparent!important;-webkit-text-stroke:.5px #000!important;text-shadow:none!important;box-shadow:none!important;border-color:#000!important;filter:none!important;text-decoration-color:#000!important;caret-color:transparent!important;outline-color:#000!important}
html.__lk img,html.__lk video,html.__lk canvas,html.__lk iframe,html.__lk object,html.__lk embed,html.__lk picture{opacity:0!important}
html.__lk svg,html.__lk svg *{fill:none!important;stroke:#000!important;-webkit-text-stroke:0!important}
html.__lk svg text,html.__lk svg tspan{stroke-width:.4px!important}
html.__lk svg image,html.__lk svg foreignObject{opacity:0!important}`,
  grey: `html.__lk{filter:grayscale(1)!important}`,
  blur: `html.__lk{filter:blur(5px)!important}`,
  lines: '', // the normal view with the --guides lines drawn over it, for stills the outline view would blank
};

function parseGuides(s) {
  const g = { x: [], y: [] };
  if (!s) return g;
  for (const part of s.split(';')) {
    const m = /^\s*([xy])\s*=\s*(.+)$/.exec(part);
    if (!m) throw new Fail(`bad --guides segment "${part}"`);
    for (const n of m[2].split(',')) { const v = parseFloat(n); if (!Number.isFinite(v)) throw new Fail(`bad guide value "${n}"`); g[m[1]].push(v); }
  }
  return g;
}
function parseMeasure(s) {
  if (!s) return [];
  return s.split(',').map((p) => {
    const i = p.indexOf('=');
    if (i < 1) throw new Fail(`bad --measure item "${p}", expected name=selector`);
    return { name: p.slice(0, i).trim(), selector: p.slice(i + 1).trim() };
  });
}

// ---- in-page snippets ----
const PAGE_FACTS = `(async()=>{
  await document.fonts.ready;
  const faces=[...document.fonts].map(f=>({family:f.family.replace(/^["']|["']$/g,''),status:f.status}));
  const loaded=[...new Set(faces.filter(f=>f.status==='loaded').map(f=>f.family))].sort();
  const failed=[...new Set(faces.filter(f=>f.status==='error'||f.status==='loading').map(f=>f.family))].sort();
  const generic=new Set(['serif','sans-serif','monospace','cursive','fantasy','system-ui','ui-serif','ui-sans-serif','ui-monospace','ui-rounded','emoji','math','fangsong','inherit','initial']);
  const declared=new Set(faces.map(f=>f.family));
  const firstUsed=new Map();
  for(const el of document.querySelectorAll('body *')){
    if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden')continue;
    const fam=cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g,'');
    if(!generic.has(fam.toLowerCase()))firstUsed.set(fam,(firstUsed.get(fam)||0)+1);
  }
  const lang=document.documentElement.lang, dir=document.documentElement.dir;
  const notLoaded=[...firstUsed.keys()].filter(f=>!loaded.includes(f)).sort();
  return {loaded,failed,notLoaded,declared:[...declared].sort(),
    overflowX:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
    htmlLang:lang,htmlDir:dir,title:document.title,
    docHeight:Math.ceil(Math.max(document.documentElement.scrollHeight,innerHeight))};
})()`;

// Scroll through the page so anything that loads on scroll has loaded, then return to where the state left it.
const SWEEP = (step) => `(async()=>{
  const sx=scrollX,sy=scrollY,wait=(ms)=>new Promise(r=>setTimeout(r,ms));
  const max=()=>Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0);
  let y=0,n=0;
  while(y<max()&&n<600){scrollTo({top:y,left:sx,behavior:'instant'});await wait(90);y+=${step};n++;}
  const reachedEnd=y>=max();
  scrollTo({top:max(),left:sx,behavior:'instant'});await wait(90);
  const waiting=[...document.images].filter(i=>!i.complete);
  await Promise.race([Promise.all(waiting.map(i=>new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true});}))),wait(10000)]);
  scrollTo({top:sy,left:sx,behavior:'instant'});await wait(150);
  return {reachedEnd,stillLoading:[...document.images].filter(i=>!i.complete).length,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length};
})()`;

const rectOf = (sel) => `(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;
  const r=e.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};})()`;

// Page weight: bytes each finished request took over the network (or its decoded size for local files, which report none).
// The browser cache is off, so every size and state is weighed as a first visit.
function weightTracker(page) {
  const type = new Map(), got = new Map(), done = new Map(), inline = new Set();
  page.on('Network.requestWillBeSent', (p) => { if (/^data:/i.test(p.request.url)) inline.add(p.requestId); });
  page.on('Network.responseReceived', (p) => type.set(p.requestId, (p.type || 'Other').toLowerCase()));
  page.on('Network.dataReceived', (p) => got.set(p.requestId, (got.get(p.requestId) || 0) + p.dataLength));
  page.on('Network.loadingFinished', (p) => inline.has(p.requestId) || done.set(p.requestId, p.encodedDataLength > 0 ? p.encodedDataLength : got.get(p.requestId) || 0));
  return {
    reset() { type.clear(); got.clear(); done.clear(); inline.clear(); },
    snap() {
      const byType = {}; let total = 0;
      for (const [id, b] of done) { const t = type.get(id) || 'other'; byType[t] = (byType[t] || 0) + b; total += b; }
      return { bytes: total, requests: done.size, byType };
    },
  };
}
const kb = (b) => (b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : Math.round(b / 1024) + ' KB');
const weightLine = (w) => `${kb(w.bytes)} in ${w.requests} requests (${Object.entries(w.byType).sort((a, b) => b[1] - a[1]).map(([t, b]) => `${t} ${kb(b)}`).join(', ')})`;

async function main() {
  const argv = process.argv.slice(2), doLint = argv.includes('--lint'); // --lint is a switch: it takes no value
  const { pos, opt } = parseArgs(argv.filter((a) => a !== '--lint'), ['state']);
  if (pos.length !== 1 || !opt.out) throw new Fail(USAGE);
  const sizes = parseSizes(opt.sizes || '390x844,820x1100,1440x900');
  const scale = parseFloat(opt.scale || '1');
  if (!(scale > 0)) throw new Fail('bad --scale');
  const views = (opt.views || 'normal,outline,grey,blur').split(',').map((s) => s.trim()).filter(Boolean);
  for (const v of views) if (v !== 'normal' && !Object.hasOwn(VIEW_CSS, v)) throw new Fail(`unknown view "${v}"`);
  const waitMs = parseInt(opt.wait || '0', 10);
  if (opt.sweep && opt.sweep !== 'off') throw new Fail('bad --sweep, the only value is "off"');
  let protect = null;
  if (opt.protect) { try { protect = readProtect(resolve(opt.protect)); } catch (e) { throw new Fail(`bad --protect file ${resolve(opt.protect)}: ${e.message}`); } }
  const covers = (opt.covers || '').split(',').map((s) => s.trim()).filter(Boolean);
  for (const c of covers) if (!isFile(resolve(c))) throw new Fail(`--covers file not found: ${resolve(c)}`);
  const guides = parseGuides(opt.guides);
  const measures = parseMeasure(opt.measure);
  const states = [{ name: 'default', js: null }, ...(opt.state || []).map((s) => {
    const i = s.indexOf('='); if (i < 1) throw new Fail(`bad --state "${s}", expected name=js`);
    return { name: s.slice(0, i), js: s.slice(i + 1) };
  })];
  let url = toUrl(pos[0]); // throws if the file is missing, before anything is written
  if (opt.query) { const h = url.indexOf('#'); const base = h < 0 ? url : url.slice(0, h); const frag = h < 0 ? '' : url.slice(h); url = base.split('?')[0] + (opt.query.startsWith('?') ? opt.query : '?' + opt.query) + frag; }

  const out = resolve(opt.out);
  mkdirSync(out, { recursive: true });
  rmSync(join(out, 'report.json'), { force: true }); rmSync(join(out, 'report.md'), { force: true });

  const report = { ok: false, tool: 'look.mjs', url, date: new Date().toISOString(), scale, element: opt.element || null, guides, sets: [], errors: [], warnings: [] };
  const page_errors = [], failedSets = [], capped = [], loadedFiles = new Set();
  try {
    await withBrowser(async (page) => {
      let cur = null;
      const note = (kind, text) => { (cur ? cur[kind] : (report.pre ||= { consoleErrors: [], pageErrors: [] })[kind]).push(text); };
      page.on('Network.requestWillBeSent', (p) => { const f = fileUrlToPath(p.request.url); if (f && /.(html?|css|m?js)$/i.test(f)) loadedFiles.add(f); });
      await page.send('Page.enable'); await page.send('Runtime.enable'); await page.send('Log.enable'); await page.send('Network.enable');
      await page.send('Network.setCacheDisabled', { cacheDisabled: true });
      const weight = weightTracker(page);
      page.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') note('consoleErrors', p.args.map((a) => a.value ?? a.description ?? '').join(' ')); });
      page.on('Log.entryAdded', (p) => { if (p.entry.level === 'error') note('consoleErrors', `${p.entry.text} ${p.entry.url || ''}`.trim()); });
      page.on('Runtime.exceptionThrown', (p) => { const m = p.exceptionDetails.exception?.description || p.exceptionDetails.text; note('pageErrors', m); page_errors.push(m); });

      for (const size of sizes) for (const st of states) {
        cur = { size: size.label, state: st.name, files: [], consoleErrors: [], pageErrors: [], measurements: {} };
        report.sets.push(cur);
        try {
        await setViewport(page, size.w, size.h, scale);
        weight.reset();
        await load(page, url, waitMs);
        await verifyViewport(page, size.w, size.h, scale);
        if (st.js) { await page.eval(st.js); await sleep(50); await settle(page); if (waitMs) await sleep(waitMs); }
        await settle(page);
        cur.weight = { firstScreen: weight.snap() };
        // A thumbnail of the screen as the state left it, 300 px wide: the size of a post in an Instagram grid.
        try {
          const v = await page.eval('({x:scrollX,y:scrollY})');
          const r = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true, clip: { x: v.x, y: v.y, width: size.w, height: size.h, scale: 300 / (size.w * scale) } });
          const tf = `${size.label}${st.name === 'default' ? '' : '-' + st.name}-thumb-300.png`, tp = Buffer.from(r.data, 'base64');
          writeFileSync(join(out, tf), tp); const td = decodePng(tp);
          cur.thumb = { file: tf, pixelWidth: td.width, pixelHeight: td.height }; // kept out of files: files lists the views
        } catch (e) { if (/DevTools connection/.test(e.message)) throw e; report.warnings.push(`${size.label} / ${st.name}: thumbnail not made: ${e.message.split('\n')[0]}`); }
        if (opt.sweep !== 'off') {
          const sw = await page.eval(SWEEP(Math.max(200, Math.floor(size.h * 0.75))));
          await settle(page);
          const say = (t) => report.warnings.push(`${size.label} / ${st.name}: ${t}`);
          if (!sw.reachedEnd) say('the scroll sweep stopped before the end of the page, so lower parts may not have loaded');
          if (sw.stillLoading) say(`${sw.stillLoading} image(s) had still not loaded when captured`);
          if (sw.broken) say(`${sw.broken} image(s) failed to load`);
        }
        if (opt.sweep !== 'off') cur.weight.afterScroll = weight.snap();
        const facts = await page.eval(PAGE_FACTS);
        Object.assign(cur, { fonts: { loaded: facts.loaded, failedToLoad: facts.failed, usedFirstButNotLoaded: facts.notLoaded }, overflowX: facts.overflowX, htmlLang: facts.htmlLang, htmlDir: facts.htmlDir, title: facts.title });

        // region to capture
        let origin = { x: 0, y: 0 }, region;
        if (opt.element) {
          const r = await page.eval(rectOf(opt.element));
          if (!r) throw new Fail(`selector not found: ${opt.element} (${size.label}, ${st.name})`);
          if (r.w < 1 || r.h < 1) throw new Fail(`selector has no visible size: ${opt.element}`);
          origin = { x: r.x, y: r.y }; region = { x: r.x, y: r.y, width: r.w, height: r.h };
        } else region = { x: 0, y: 0, width: size.w, height: facts.docHeight };
        const fullH = region.height, maxH = Math.floor(MAX_DEVICE_H / scale);
        if (fullH > maxH) {
          region.height = maxH;
          capped.push(`${size.label} / ${st.name}: captured only the top ${maxH}px of ${Math.ceil(fullH)}px. The rest was not seen`);
        }
        cur.region = region;
        for (const [axis, max] of [['x', region.width], ['y', region.height]]) for (const g of guides[axis]) if (g < 0 || g > max) report.warnings.push(`${size.label} / ${st.name}: guide ${axis}=${g} is outside the captured area (0 to ${Math.round(max)} px)`);

        const base = `${size.label}${st.name === 'default' ? '' : '-' + st.name}`;
        const saveShot = async (view) => {
          let png, width, height;
          if (region.height > STRIP) ({ png, width, height } = await page.stitch(region, STRIP));
          else { png = await page.screenshot(region); ({ width, height } = decodePng(png)); }
          const file = `${base}-${view}.png`;
          writeFileSync(join(out, file), png);
          cur.files.push({ file, view, pixelWidth: width, pixelHeight: height });
        };

        // measure (on the normal view): diff of screenshots with the target shown vs hidden
        for (const m of measures) cur.measurements[m.name] = await measure(page, m, origin, guides, scale);

        for (const view of views) {
          if (view === 'normal') { await saveShot('normal'); continue; }
          await page.eval(`(()=>{const s=document.createElement('style');s.id='__lk_style';s.textContent=${JSON.stringify(VIEW_CSS[view])};document.head.appendChild(s);document.documentElement.classList.add('__lk');})()`);
          if (view === 'outline' || view === 'lines') await page.eval(overlayJs(guides, origin, region, view === 'outline'));
          await settle(page);
          await saveShot(view);
          await page.eval(`(()=>{document.documentElement.classList.remove('__lk');document.getElementById('__lk_style')?.remove();document.querySelectorAll('.__lk_ov').forEach(n=>n.remove());})()`);
        }
        // Lint runs after the images, so nothing it does can show in them. Report-only: a broken lint is a warning, never a failed set.
        if (protect) {
          try { cur.protect = await protectCheck(page, protect, size.label, st.name); }
          catch (e) { if (/DevTools connection/.test(e.message)) throw e; report.warnings.push(`${size.label} / ${st.name}: protect did not run: ${e.message.split('\n')[0]}`); }
        }
        if (doLint) {
          try { cur.lint = await runLint(page, { scale }); }
          catch (e) { if (/DevTools connection/.test(e.message)) throw e; cur.lint = { error: e.message }; report.warnings.push(`${size.label} / ${st.name}: lint did not run: ${e.message.split('\n')[0]}`); }
        }
        } catch (e) {
          // One bad size or state must not lose the others. A dead browser ends the run.
          if (!(e instanceof Fail) || /DevTools connection/.test(e.message)) throw e;
          cur.error = e.message;
          failedSets.push(`${size.label} / ${st.name}: ${e.message}`);
        }
      }
    });
    report.errors.push(...failedSets, ...capped);
    if (page_errors.length) throw new Fail('page error: ' + page_errors[0]);
    if (failedSets.length) throw new Fail(failedSets[0]);
    if (capped.length) throw new Fail(capped[0]);
    report.ok = true;
  } catch (e) {
    report.ok = false;
    const msg = e instanceof Fail ? e.message : String(e.stack || e);
    if (!report.errors.includes(msg)) report.errors.push(msg);
    writeReports(out, report);
    throw e;
  }
  writeReports(out, report);
  const target = fileUrlToPath(url);
  const coverPaths = new Map();
  for (const f of [...(target ? [target] : []), ...loadedFiles, ...covers]) if (isFile(resolve(f))) coverPaths.set(normPath(f), f);
  appendLedger('renders', { out: normPath(out), covers: [...coverPaths].map(([path, f]) => ({ path, sha256: sha256File(resolve(f)) })) });
  console.log(`ok: ${report.sets.reduce((n, s) => n + s.files.length, 0)} images, ${report.sets.filter((s) => s.thumb).length} thumbnails + report in ${out}`);
  if ((views.includes('outline') || views.includes('lines')) && !opt.guides) console.log('OUTLINE NOT CHECKED: no --guides lines drawn');
  if (views.includes('outline') && /\.(png|jpe?g|webp|gif|avif)$/i.test(pos[0])) console.log('OUTLINE BLANK: the outline view hides images, so a still shows nothing; use --views lines');
  for (const w of report.warnings) console.log('warning: ' + w);
  for (const s of report.sets) for (const p of s.protect || []) console.log(`protect ${s.size} / ${s.state}: ${p.name} ${p.status}${p.drift ? ` (w ${p.drift.wPct}%, h ${p.drift.hPct}%)` : ''}`);
  if (doLint) for (const s of report.sets) if (s.lint && !s.lint.error) console.log(`lint ${s.size} / ${s.state}: ${s.lint.total} findings${s.lint.total ? ' (' + Object.entries(s.lint.counts).map(([k, v]) => `${k} ${v}`).join(', ') + ')' : ''}`);
}

// The boxes and guides live in one layer clipped to the page width. Unclipped, a box for an image that
// hangs past the left edge widened the page, and on a right-to-left page that moved every pixel
// sideways in the outline image.
function overlayJs(guides, origin, region, boxes) {
  return `(()=>{
  const de=document.documentElement,layer=document.createElement('div');layer.className='__lk_ov';
  layer.style.cssText='position:absolute;left:0;top:0;width:'+de.clientWidth+'px;height:'+Math.max(de.scrollHeight,innerHeight)+'px;overflow:hidden;pointer-events:none;z-index:2147483647;background:transparent!important';
  document.body.appendChild(layer);
  const add=(css)=>{const d=document.createElement('div');d.style.cssText='position:absolute;pointer-events:none;box-sizing:border-box;'+css;layer.appendChild(d);};
  if(${boxes})for(const e of document.querySelectorAll('img,video,canvas,iframe,object,embed')){const r=e.getBoundingClientRect();if(r.width<1||r.height<1)continue;add('left:'+(r.left+scrollX)+'px;top:'+(r.top+scrollY)+'px;width:'+r.width+'px;height:'+r.height+'px;border:1px solid #000');}
  const ox=${origin.x},oy=${origin.y},H=${region.height},W=${region.width};
  for(const x of ${JSON.stringify(guides.x)})add('left:'+(ox+x)+'px;top:'+oy+'px;width:1px;height:'+H+'px;background:#e8342a!important');
  for(const y of ${JSON.stringify(guides.y)})add('left:'+ox+'px;top:'+(oy+y)+'px;width:'+W+'px;height:1px;background:#0aa0ff!important');
  })()`;
}

async function measure(page, m, origin, guides, scale) {
  const r = await page.eval(rectOf(m.selector));
  if (!r) throw new Fail(`measure selector not found: ${m.selector}`);
  const pad = 16;
  const x0 = Math.max(0, Math.floor(r.x - pad)), y0 = Math.max(0, Math.floor(r.y - pad));
  const clip = { x: x0, y: y0, width: Math.ceil(r.x + r.w + pad - x0), height: Math.ceil(r.y + r.h + pad - y0) };
  const hideId = '__lk_hide';
  const before = decodePng(await page.screenshot(clip));
  await page.eval(`(()=>{const s=document.createElement('style');s.id='${hideId}';s.textContent=${JSON.stringify(`${m.selector},${m.selector} *{visibility:hidden!important}`)};document.head.appendChild(s);})()`);
  await settle(page);
  let after;
  try { after = decodePng(await page.screenshot(clip)); }
  finally { await page.eval(`document.getElementById('${hideId}')?.remove()`); await settle(page); }
  if (before.width !== after.width || before.height !== after.height) throw new Fail('measure: screenshots differ in size');
  const W = before.width, H = before.height;
  if (Math.abs(W - clip.width * scale) > 1) throw new Fail(`measure: screenshot is ${W}px wide, expected ${clip.width * scale}`);
  let minC = W, maxC = -1, minR = H, maxR = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const d = Math.abs(before.data[i] - after.data[i]) + Math.abs(before.data[i + 1] - after.data[i + 1]) + Math.abs(before.data[i + 2] - after.data[i + 2]);
    if (d > 30) { if (x < minC) minC = x; if (x > maxC) maxC = x; if (y < minR) minR = y; if (y > maxR) maxR = y; }
  }
  if (maxC < 0) throw new Fail(`measure: "${m.selector}" has no visible ink (invisible, transparent or fully covered)`);
  const edge = {
    left: x0 + minC / scale - origin.x, right: x0 + (maxC + 1) / scale - origin.x,
    top: y0 + minR / scale - origin.y, bottom: y0 + (maxR + 1) / scale - origin.y,
  };
  const round = (n) => Math.round(n * 100) / 100;
  const near = (v, list) => { if (!list.length) return null; let b = list[0]; for (const g of list) if (Math.abs(v - g) < Math.abs(v - b)) b = g; return { guide: b, delta: round(v - b) }; };
  const res = {
    selector: m.selector,
    ink: { left: round(edge.left), right: round(edge.right), top: round(edge.top), bottom: round(edge.bottom), width: round(edge.right - edge.left), height: round(edge.bottom - edge.top) },
    nearestGuide: { left: near(edge.left, guides.x), right: near(edge.right, guides.x), top: near(edge.top, guides.y), bottom: near(edge.bottom, guides.y) },
  };
  if ((minC === 0 && x0 > 0) || (minR === 0 && y0 > 0) || maxC === W - 1 || maxR === H - 1) res.warning = 'ink touches the scan margin (16px around the element box); box may be larger than reported';
  return res;
}

function writeReports(out, r) {
  writeFileSync(join(out, 'report.json'), JSON.stringify(r, null, 2));
  const L = [`# look report - ${r.ok ? 'OK' : 'FAILED'}`, '', `- url: ${r.url}`, `- date: ${r.date}`, `- scale: ${r.scale}`, `- element: ${r.element || '(viewport)'}`];
  if (r.errors.length) { L.push('', '## Errors', ...r.errors.map((e) => '- ' + e.split('\n')[0])); }
  if (r.warnings.length) { L.push('', '## Warnings', ...r.warnings.map((w) => '- ' + w)); }
  for (const s of r.sets) {
    L.push('', `## ${s.size} / ${s.state}`);
    if (!s.fonts) { L.push('(not completed)'); continue; }
    L.push(`- html lang=${JSON.stringify(s.htmlLang)} dir=${JSON.stringify(s.htmlDir)}`);
    L.push(`- fonts loaded: ${s.fonts.loaded.join(', ') || '(none)'}`);
    L.push(`- fonts requested but not loaded: ${[...s.fonts.failedToLoad, ...s.fonts.usedFirstButNotLoaded.map((f) => f + ' (first in a used stack, no loaded face)')].join(', ') || '(none)'}`);
    L.push(`- horizontal overflow: ${s.overflowX}px`);
    if (s.thumb) L.push(`- thumbnail: ${s.thumb.file} (${s.thumb.pixelWidth}x${s.thumb.pixelHeight})`);
    if (s.weight) L.push(`- page weight, before scrolling: ${weightLine(s.weight.firstScreen)}${s.weight.afterScroll ? `; after scrolling the whole page: ${weightLine(s.weight.afterScroll)}` : ''}`);
    L.push(`- console errors: ${s.consoleErrors.length}${s.consoleErrors.map((e) => '\n  - ' + e.split('\n')[0]).join('')}`);
    L.push(`- page errors: ${s.pageErrors.length}${s.pageErrors.map((e) => '\n  - ' + e.split('\n')[0]).join('')}`);
    L.push(`- files: ${s.files.map((f) => `${f.file} (${f.pixelWidth}x${f.pixelHeight})`).join(', ')}`);
    for (const [n, m] of Object.entries(s.measurements)) {
      const g = (k) => (m.nearestGuide[k] ? ` [guide ${m.nearestGuide[k].guide}, delta ${m.nearestGuide[k].delta}]` : '');
      L.push(`- measure ${n} (${m.selector}): left ${m.ink.left}${g('left')}, right ${m.ink.right}${g('right')}, top ${m.ink.top}${g('top')}, bottom ${m.ink.bottom}${g('bottom')}; ${m.ink.width}x${m.ink.height}${m.warning ? ' WARNING: ' + m.warning : ''}`);
    }
    L.push(...protectReport(s.protect));
    L.push(...lintReport(s.lint));
  }
  writeFileSync(join(out, 'report.md'), L.join('\n') + '\n');
}

// review and unverified: a bad argument exits 2 with a plain message and writes nothing.
function ledgerCommand(cmd, argv) {
  const bad = (m) => { console.error('look: ' + m); process.exit(2); };
  let o;
  try { o = parseArgs(argv).opt; } catch (e) { bad(e.message); }
  if (cmd === 'review') {
    // A designer-judge report (--judge) records the review on its own; --blind + --critic is the older pair.
    const keys = o.judge ? ['out', 'judge'] : ['out', 'blind', 'critic'];
    for (const k of keys) if (!o[k]) bad(`--${k} is required (give --judge <file>, or --blind <file> --critic <file>)`);
    if (!existsSync(resolve(o.out))) bad(`--out not found: ${resolve(o.out)}`);
    for (const k of keys.slice(1)) if (!isFile(resolve(o[k]))) bad(`--${k} file not found: ${resolve(o[k])}`);
    appendLedger('reviews', o.judge ? { out: normPath(o.out), judge: normPath(o.judge) } : { out: normPath(o.out), blind: normPath(o.blind), critic: normPath(o.critic) });
  } else {
    const files = (o.files || '').split(',').map((x) => x.trim()).filter(Boolean);
    if (!files.length) bad('--files is required');
    if (!o.reason || !o.reason.trim()) bad('--reason is required and must not be empty');
    appendLedger('reviews', { files: files.map(normPath), unverified: o.reason.trim() });
  }
  console.log('ledger: recorded');
  process.exit(0);
}
if (process.argv[2] === 'review' || process.argv[2] === 'unverified') ledgerCommand(process.argv[2], process.argv.slice(3));
else main().then(() => process.exit(0), (e) => { console.error(e instanceof Fail ? 'look: ' + e.message : e); process.exit(1); });
