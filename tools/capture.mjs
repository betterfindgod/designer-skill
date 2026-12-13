#!/usr/bin/env node
// capture.mjs - study a reference page: screenshots + typography/colour facts. Page content is treated as data only.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Fail, decodePng, parseArgs, parseSizes, setViewport, settle, sleep, toUrl, verifyViewport, withBrowser } from './lib.mjs';

const MAX_H = 16000;
const ONE_COLOUR_WARN = 90; // provisional: a first screen this % one colour is probably a preloader or an undrawn frame
const USAGE = 'usage: node capture.mjs <url> --out <dir> [--sizes 1440x900,390x844] [--wait-for "<css selector>"] [--wait <ms>] [--frames 0,3000,8000] [--timeout <ms>]';

const FACTS = `(()=>{
  const top=(m,n)=>[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n);
  const fam=new Map(),size=new Map(),fg=new Map(),bg=new Map();
  const bump=(m,k)=>m.set(k,(m.get(k)||0)+1);
  let maxW=0,minL=Infinity,maxR=-Infinity;
  for(const el of document.querySelectorAll('body, body *')){
    const cs=getComputedStyle(el); if(cs.display==='none')continue;
    const r=el.getBoundingClientRect();
    if(cs.backgroundColor&&!/rgba\\(\\d+, \\d+, \\d+, 0\\)|transparent/.test(cs.backgroundColor)&&r.width>0&&r.height>0)bump(bg,cs.backgroundColor);
    const hasText=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if(!hasText||cs.visibility==='hidden'||r.width===0)continue;
    bump(fam,cs.fontFamily.split(',').map(s=>s.trim().replace(/^["']|["']$/g,'')).join(', '));
    bump(size,cs.fontSize); bump(fg,cs.color);
    if(r.width>maxW)maxW=r.width;
    if(r.left<minL)minL=r.left; if(r.right>maxR)maxR=r.right;
  }
  return {
    title:document.title,
    fontFamilies:top(fam,50).map(([family,uses])=>({family,uses})),
    topFontSizes:top(size,8).map(([size,uses])=>({size,uses})),
    topTextColours:top(fg,8).map(([colour,uses])=>({colour,uses})),
    topBackgroundColours:top(bg,8).map(([colour,uses])=>({colour,uses})),
    maxContentWidth:Math.round(maxW*10)/10,
    textExtent:isFinite(minL)?{left:Math.round(minL),right:Math.round(maxR),width:Math.round(maxR-minL)}:null,
    images:document.querySelectorAll('img').length,
    videos:document.querySelectorAll('video').length,
    docHeight:Math.ceil(Math.max(document.documentElement.scrollHeight,innerHeight)),
    overflowX:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
  };
})()`;

// True when the selector matches an element with a size that is not hidden.
const SHOWN = (sel) => `(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0;})()`;

/** Share (0-100) of pixels in the most common colour, colours grouped in steps of 16 per channel. */
function oneColourPct(png) {
  const { width, height, data } = decodePng(png), n = width * height, count = new Map();
  let best = 0;
  for (let i = 0; i < n; i++) {
    const k = ((data[i * 4] >> 4) << 8) | ((data[i * 4 + 1] >> 4) << 4) | (data[i * 4 + 2] >> 4);
    const c = (count.get(k) || 0) + 1; count.set(k, c); if (c > best) best = c;
  }
  return Math.round((best / n) * 1000) / 10;
}

const num = (v, name, def) => { if (v === undefined) return def; const n = Number(v); if (!Number.isFinite(n) || n < 0) throw new Fail(`bad --${name} "${v}", expected milliseconds`); return n; };

async function main() {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  if (pos.length !== 1 || !opt.out) throw new Fail(USAGE);
  const sizes = parseSizes(opt.sizes || '1440x900,390x844');
  const timeout = num(opt.timeout, 'timeout', 30000);
  const waitMs = num(opt.wait, 'wait', 0);
  const frames = opt.frames ? opt.frames.split(',').map((t) => num(t.trim(), 'frames', 0)).sort((a, b) => a - b) : [];
  const url = toUrl(pos[0]);
  const out = resolve(opt.out);
  mkdirSync(out, { recursive: true });
  const data = { url, capturedAt: new Date().toISOString(), title: null, waitFor: opt['wait-for'] || null, wait: waitMs, timeout, sizes: {}, files: [] };
  const pageErrors = [], warn = (t) => (data.warnings ||= []).push(t);

  await withBrowser(async (page) => {
    await page.send('Page.enable'); await page.send('Runtime.enable'); await page.send('Network.enable');
    page.on('Runtime.exceptionThrown', (p) => pageErrors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
    let status = null;
    page.on('Network.responseReceived', (p) => { if (p.type === 'Document' && status === null) status = p.response.status; });
    for (const s of sizes) {
      const rec = data.sizes[s.label] = { ready: {} };
      await setViewport(page, s.w, s.h, 1);
      status = null;
      // A slow or never-ending load (WebGL sites, long preloaders) is not a failure: wait up to --timeout, then capture what is there.
      const loaded = page.once('Page.loadEventFired', timeout).then(() => true, () => false);
      const t0 = Date.now();
      const nav = await Promise.race([page.send('Page.navigate', { url }), sleep(timeout).then(() => null)]);
      if (!nav) throw new Fail(`the server did not answer within ${timeout} ms: ${url}`);
      if (nav.errorText) throw new Fail(`page failed to load (${nav.errorText}): ${url}`);
      if (status !== null && status >= 400) throw new Fail(`page failed to load (HTTP ${status}): ${url}`);
      // Frames over time, timed from the moment the page was asked for.
      if (frames.length) {
        rec.frames = [];
        for (const t of frames) {
          const left = t - (Date.now() - t0); if (left > 0) await sleep(left);
          // Just after navigating, the new page may not be ready for a screenshot yet: retry for up to a second.
          let png = null, err = null;
          for (let i = 0; i < 10 && !png; i++) {
            try { png = await page.screenshot({ x: 0, y: 0, width: s.w, height: s.h }); }
            catch (e) { if (/DevTools connection/.test(e.message)) throw e; err = e; await sleep(100); }
          }
          if (!png) { rec.frames.push({ ms: t, error: err.message.split('\n')[0] }); continue; }
          const file = `${s.label}-at-${String(t).padStart(5, '0')}ms.png`;
          writeFileSync(join(out, file), png); data.files.push(file);
          rec.frames.push({ file, ms: t, tookAtMs: Date.now() - t0, oneColourPct: oneColourPct(png) });
        }
      }
      const didLoad = await loaded;
      rec.ready.loadEvent = didLoad;
      if (!didLoad) warn(`${s.label}: the load event had not fired after ${timeout} ms; captured what was on screen`);
      if (status !== null && status >= 400) throw new Fail(`page failed to load (HTTP ${status}): ${url}`);
      await verifyViewport(page, s.w, s.h, 1);
      await Promise.race([page.eval('document.fonts.ready.then(()=>true)'), sleep(5000)]);
      if (opt['wait-for']) {
        const sel = opt['wait-for'], end = t0 + timeout;
        let found = false;
        while (!(found = await page.eval(SHOWN(sel)).catch(() => false)) && Date.now() < end) await sleep(250);
        rec.ready.waitFor = { selector: sel, found, ms: Date.now() - t0 };
        if (!found) warn(`${s.label}: "${sel}" was not shown within ${timeout} ms of opening the page; captured what was on screen`);
      }
      if (waitMs) await sleep(waitMs);
      // scroll through once so lazy content loads, then return to top
      const h0 = await page.eval('document.documentElement.scrollHeight');
      for (let y = 0; y < Math.min(h0, 20000); y += s.h) { await page.eval(`scrollTo(0,${y})`); await sleep(80); }
      await page.eval('scrollTo(0,0)'); await sleep(500); await Promise.race([settle(page), sleep(5000)]);
      rec.ready.msBeforeCapture = Date.now() - t0;
      const facts = await page.eval(FACTS);
      data.title = facts.title;
      Object.assign(rec, (({ title, ...rest }) => rest)(facts));
      const first = `${s.label}-first-screen.png`, full = `${s.label}-full-page.png`;
      const firstPng = await page.screenshot({ x: 0, y: 0, width: s.w, height: s.h });
      writeFileSync(join(out, first), firstPng);
      rec.firstScreenOneColourPct = oneColourPct(firstPng);
      if (rec.firstScreenOneColourPct >= ONE_COLOUR_WARN) warn(`${s.label}: the first screen is ${rec.firstScreenOneColourPct}% one colour. It may be a preloader or an undrawn frame. Look at it; try --wait-for on an element of the real page, a longer --wait, or --frames`);
      const fp = await page.fullPage(s.w, facts.docHeight, MAX_H);
      writeFileSync(join(out, full), fp.png);
      data.files.push(first, full);
      const capped = facts.docHeight > MAX_H;
      rec.fullPage = { width: fp.width, height: fp.height, pageHeight: facts.docHeight, capped, cappedAt: capped ? MAX_H : null };
      if (capped) warn(`${s.label}: full-page capture capped at ${MAX_H}px; page is ${facts.docHeight}px tall, the rest was not captured`);
    }
  });
  if (pageErrors.length) data.pageErrors = pageErrors;
  writeFileSync(join(out, 'data.json'), JSON.stringify(data, null, 2));
  const clean = (t) => String(t ?? '').replace(/\s+/g, ' ').slice(0, 200);
  // A person may have written in notes.md, so a later capture of the same folder never replaces it.
  const notesKept = existsSync(join(out, 'notes.md'));
  if (!notesKept) writeFileSync(join(out, 'notes.md'), `# Reference notes\n\n- Source: ${clean(url)}\n- Title (page data): ${clean(data.title)}\n- Captured: ${data.capturedAt}\n\n## Why saved\n\n\n## Its job\n\n\n## What to take\n\n\n## Where it would be wrong\n\n\n`);
  console.log(`ok: ${data.files.length} images, data.json, notes.md ${notesKept ? 'kept as it was' : 'written'} in ${out}`);
  for (const w of data.warnings || []) console.log('warning: ' + w);
}

main().then(() => process.exit(0), (e) => { console.error(e instanceof Fail ? 'capture: ' + e.message : e); process.exit(1); });
