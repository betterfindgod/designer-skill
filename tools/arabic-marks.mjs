// arabic-marks.mjs: find text lines whose ink touches or overlaps the ink of another line, at least one of them Arabic
// (a dot, shadda, hamza or vowel mark running into the line above or below, or into a neighbouring block of text).
// Report only: it never fails because of a finding; exit 2 on bad input, 1 if the page cannot be checked.
//
// node arabic-marks.mjs <file-or-url> --out <dir> [--sizes 390x844,1440x900] [--setup "<js>"] [--query "?lang=ar"]
//                       [--within "h1,h2"] [--gap 1] [--ink 40] [--label name] [--keep 1]
// --keep 1 also writes the picture of each group (only that group's text, in black).
//
// How: every word is wrapped in a span, words are grouped into line units (one line of one block), and units that sit near
// each other get different groups. The page is drawn once per group with only that group's text visible, in black, on
// white, with every picture, background and border hidden (paint only; the layout is not changed). Ink of two different
// line units within --gap px of each other is a collision. Ink = darkness over --ink (0-255, provisional 40).
// Only the screen as it is after --setup is checked (scroll there in --setup to check text further down): a full-page
// capture came back blank on a right-to-left test page, and scrolled strips would repeat fixed bars.
// Limits: marks colliding with letters of their own line (inside one word or between neighbouring words on one line) are
// not checked; nor text in pictures, canvas, SVG text, form fields or ::before/::after; nor collisions with pictures.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { decodePng, encodePng, Fail, load, parseArgs, parseSizes, settle, sleep, toUrl, withBrowser } from './lib.mjs';

const usage = 'usage: node arabic-marks.mjs <file-or-url> --out <dir> [--sizes 390x844,1440x900] [--setup js] [--query ?x] [--within sel] [--gap 1] [--ink 40] [--label name]';
let pos, a;
try { ({ pos, opt: a } = parseArgs(process.argv.slice(2))); } catch (e) { console.error(e.message + '\n' + usage); process.exit(2); }
if (pos.length !== 1 || !a.out) { console.error(usage); process.exit(2); }
let sizes, url;
try { sizes = parseSizes(a.sizes || '390x844,1440x900'); url = toUrl(pos[0]); } catch (e) { console.error(e.message); process.exit(2); }
if (a.query) url = url.replace(/[?#].*$/, '') + a.query + (url.match(/#.*$/)?.[0] || '');
const gap = +(a.gap ?? 1), inkMin = +(a.ink ?? 40), label = a.label || 'arabic-marks';
if (!(gap >= 0 && gap <= 4) || !(inkMin > 0 && inkMin < 255)) { console.error('--gap 0-4, --ink 1-254'); process.exit(2); }
const out = resolve(a.out); mkdirSync(out, { recursive: true });

// In the page: hide all paint but text, wrap words, group into line units, colour the units into groups.
const PREP = (within) => `(()=>{
  const st=document.createElement('style');st.id='__am';st.textContent=\`*,*::before,*::after,*::marker{color:transparent!important;-webkit-text-fill-color:transparent!important;
    background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;outline-color:transparent!important;
    text-shadow:none!important;text-decoration-color:transparent!important;-webkit-text-stroke-color:transparent!important;caret-color:transparent!important;column-rule-color:transparent!important}
    img,svg,video,canvas,picture,iframe,object,embed,input,textarea,select{visibility:hidden!important}
    html{background:#fff!important}
    span[data-am].am-on{color:#000!important;-webkit-text-fill-color:#000!important}\`;
  document.getAnimations().forEach(x=>{try{x.finish()}catch{x.pause()}});
  const AR=/[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/;
  const scope=${within ? `[...document.querySelectorAll(${JSON.stringify(within)})]` : 'null'};
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||!n.data.trim()||p.closest('script,style,noscript,textarea,select,option,svg,[data-am]'))return 2;return 1}});
  const nodes=[];while(tw.nextNode())nodes.push(tw.currentNode);
  for(const n of nodes){const parts=n.data.split(/(\\s+)/);if(parts.length===1&&!parts[0])continue;const fr=document.createDocumentFragment();
    for(const p of parts){if(!p)continue;if(/^\\s+$/.test(p)){fr.appendChild(document.createTextNode(p));continue}const s=document.createElement('span');s.dataset.am='';s.textContent=p;fr.appendChild(s)}n.replaceWith(fr)}
  const block=e=>{for(let x=e.parentElement;x;x=x.parentElement){if(!getComputedStyle(x).display.startsWith('inline'))return x}return document.body};
  const desc=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;const c=[...e.classList].slice(0,2);if(c.length)s+='.'+c.join('.');const p=e.parentElement;return p&&p!==document.body?(p.tagName.toLowerCase()+(p.classList[0]?'.'+p.classList[0]:''))+'>'+s:s};
  const units=[],sx=0,sy=0;
  for(const s of document.querySelectorAll('span[data-am]')){const cs=getComputedStyle(s);if(cs.visibility!=='visible')continue;
    const rs=[...s.getClientRects()].filter(r=>r.width>0&&r.height>0);if(!rs.length)continue;const b=block(s);
    for(const r of rs){const top=r.top+sy,bot=r.bottom+sy;
      let u=units.find(u=>u.b===b&&Math.min(u.y1,bot)-Math.max(u.y0,top)>.5*Math.min(u.y1-u.y0,bot-top));
      if(!u){u={b,x0:1e9,y0:top,x1:-1e9,y1:bot,spans:new Set(),text:[],ar:false,inScope:!scope||scope.some(e=>e.contains(s))};units.push(u)}
      u.x0=Math.min(u.x0,r.left+sx);u.x1=Math.max(u.x1,r.right+sx);u.y0=Math.min(u.y0,top);u.y1=Math.max(u.y1,bot);
      if(!u.spans.has(s)){u.spans.add(s);u.text.push(s.textContent)}if(AR.test(s.textContent))u.ar=true}}
  // text under another layer (a sheet over the menu, a bar over a heading) is not seen, so it is not drawn: a word counts
  // as seen when the top element at the middle of its box is the word itself (or inside it)
  for(const u of units){u.seen=[...u.spans].filter(s=>{const r=s.getClientRects()[0];if(!r)return false;const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>=innerWidth||y>=innerHeight)return false;const e=document.elementFromPoint(x,y);return !!e&&(s===e||s.contains(e)||e.contains(s)&&e.tagName!=='BODY'&&e.tagName!=='HTML'&&getComputedStyle(e).display.startsWith('inline'))});u.spans=new Set(u.seen)}
  for(let i=units.length-1;i>=0;i--)if(!units[i].spans.size)units.splice(i,1);
  // neighbours: boxes within half a line height of each other get different groups (greedy colouring)
  const near=(p,q)=>{const m=.6*Math.max(p.y1-p.y0,q.y1-q.y0);return p.x0-m<q.x1&&q.x0-m<p.x1&&p.y0-m<q.y1&&q.y0-m<p.y1};
  units.forEach((u,i)=>{const used=new Set(units.slice(0,i).filter(v=>near(u,v)).map(v=>v.g));let g=0;while(used.has(g))g++;u.g=g});
  units.forEach((u,i)=>{u.id=i;for(const s of u.spans)s.dataset.amU=i});
  window.__amU=units;document.head.appendChild(st); // hide paint only after the hit test, which must see pictures
  return {groups:Math.max(0,...units.map(u=>u.g))+1,units:units.map(u=>({id:u.id,g:u.g,ar:u.ar,inScope:u.inScope,box:[u.x0,u.y0,u.x1-u.x0,u.y1-u.y0].map(Math.round),el:desc(u.b),text:u.text.join(' ').slice(0,60)})),spans:document.querySelectorAll('span[data-am]').length,
    page:innerHeight}})()`;
const SHOW = (g) => `(()=>{for(const u of window.__amU)for(const s of u.spans)s.classList.toggle('am-on',u.g===${g});const on=document.querySelectorAll('span.am-on'),c=on[0]&&getComputedStyle(on[0]);return {n:on.length,fill:c?c.webkitTextFillColor+' '+c.color+' '+c.visibility+' '+c.opacity:''}})()`;

const report = { url, gap, ink: inkMin, sets: [] };
await withBrowser(async (page) => {
  await page.send('Page.enable'); await page.send('Runtime.enable');
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const sz of sizes) {
    const set = { size: sz.label, findings: [], units: 0, groups: 0 };
    report.sets.push(set);
    try {
      await page.send('Emulation.setDeviceMetricsOverride', { width: sz.w, height: sz.h, deviceScaleFactor: 1, mobile: sz.w < 700 });
      await load(page, 'about:blank');
      await load(page, url, 600);
      if (a.setup) { await page.eval(`(async()=>{${a.setup}})()`); await sleep(400); }
      await settle(page);
      const info = await page.eval(PREP(a.within));
      set.units = info.units.length; set.groups = info.groups;
      const H = info.page;
      const W = sz.w;
      // one picture per group: dilated ink as a bit per group, plus the plain ink
      const ink = new Uint8Array(W * H), dil = new Uint8Array(W * H), comp = Buffer.alloc(W * H * 4, 255);
      const owner = []; // group -> units
      for (let g = 0; g < info.groups; g++) {
        const on = await page.eval(SHOW(g)); if (!on.n) continue;
        if (!on.fill.startsWith('rgb(0, 0, 0) rgb(0, 0, 0)')) throw new Fail('shown text is not black: ' + on.fill);
        await settle(page);
        const shot = Buffer.from((await page.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'); if (a.keep === '1') writeFileSync(join(out, `${label}-${sz.label}-group${g}.png`), shot);
        const img = decodePng(shot);
        if (img.width !== W) throw new Fail(`capture came back ${img.width}px wide, expected ${W}`);
        const bit = 1 << (g % 8);
        if (g >= 8) throw new Fail('more than 8 neighbour groups; narrow the check with --within');
        const col = [[0, 0, 0], [0, 90, 200], [0, 140, 60], [150, 60, 0], [120, 0, 140], [0, 120, 140], [110, 110, 0], [90, 90, 90]][g];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4, d = 255 - (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3;
          if (d <= inkMin) continue;
          ink[y * W + x] |= bit;
          comp.set(col, i);
          for (let yy = Math.max(0, y - gap); yy <= Math.min(H - 1, y + gap); yy++) for (let xx = Math.max(0, x - gap); xx <= Math.min(W - 1, x + gap); xx++) dil[yy * W + xx] |= bit;
        }
        owner[g] = info.units.filter((u) => u.g === g);
      }
      const left = await page.eval('document.querySelectorAll("span[data-am]").length');
      if (left !== info.spans) throw new Fail(`the page redrew itself during the check (${info.spans} word spans, then ${left})`);
      // collisions: ink of group a within gap of ink of another group; give each pixel to the nearest unit of its group
      const dist = (u, x, y) => Math.hypot(Math.max(u.box[0] - x, 0, x - u.box[0] - u.box[2]), Math.max(u.box[1] - y, 0, y - u.box[1] - u.box[3]));
      const nearest = (g, x, y) => { let best = null, bd = 1e9; for (const u of owner[g] || []) { const d = dist(u, x, y); if (d < bd) { bd = d; best = u; } } return best; };
      const pairs = new Map();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const m = ink[y * W + x]; if (!m) continue;
        const other = dil[y * W + x] & ~m; if (!other) continue;
        for (let ga = 0; ga < 8; ga++) if (m & (1 << ga)) for (let gb = 0; gb < 8; gb++) if (other & (1 << gb)) {
          const ua = nearest(ga, x, y), ub = nearest(gb, x, y);
          if (!ua || !ub || !(ua.ar || ub.ar) || !(ua.inScope || ub.inScope)) continue;
          const [p, q] = ua.id < ub.id ? [ua, ub] : [ub, ua], k = p.id + '|' + q.id;
          let f = pairs.get(k); if (!f) pairs.set(k, f = { p, q, n: 0, x0: x, y0: y, x1: x, y1: y });
          f.n++; f.x0 = Math.min(f.x0, x); f.y0 = Math.min(f.y0, y); f.x1 = Math.max(f.x1, x); f.y1 = Math.max(f.y1, y);
          comp.set([230, 0, 0], (y * W + x) * 4);
        }
      }
      set.findings = [...pairs.values()].sort((p, q) => q.n - p.n).map((f) => ({
        check: 'arabic-marks', size: sz.label, touchingPixels: f.n, at: [f.x0, f.y0, f.x1 - f.x0 + 1, f.y1 - f.y0 + 1],
        lines: [f.p, f.q].map((u) => ({ el: u.el, text: u.text, box: u.box, arabic: u.ar })),
      }));
      if (set.findings.length) writeFileSync(join(out, `${label}-${sz.label}.png`), encodePng(W, H, comp));
    } catch (e) { set.error = e.message; }
  }
});
const md = [`# Arabic marks: lines whose ink touches`, '', `${url}. Touch = ink within ${gap} px; ink = darkness over ${inkMin}. Report only: look at each place before acting.`, ''];
for (const s of report.sets) {
  md.push(`## ${s.size}`, '', s.error ? `Could not check: ${s.error}` : `${s.units} line units in ${s.groups} groups; ${s.findings.length} touching pair(s).${s.findings.length ? ` Picture: ${label}-${s.size}.png (touching ink in red).` : ''}`, '');
  for (const f of s.findings) md.push(`- ${f.touchingPixels} px touching at x ${f.at[0]} y ${f.at[1]} (${f.at[2]}x${f.at[3]}): "${f.lines[0].text}" (${f.lines[0].el}, box ${f.lines[0].box.join(',')}) and "${f.lines[1].text}" (${f.lines[1].el}, box ${f.lines[1].box.join(',')})`);
  md.push('');
}
writeFileSync(join(out, `${label}.json`), JSON.stringify(report, null, 1));
writeFileSync(join(out, `${label}.md`), md.join('\n'));
for (const s of report.sets) console.log(`${s.size}: ${s.error ? 'could not check: ' + s.error : `${s.findings.length} touching pair(s) among ${s.units} line units`}`);
for (const s of report.sets) for (const f of s.findings.slice(0, 8)) console.log(`  ${s.size} ${f.touchingPixels} px at ${f.at.join(',')}: "${f.lines[0].text.slice(0, 30)}" / "${f.lines[1].text.slice(0, 30)}"`);
console.log('report: ' + join(out, label + '.md'));
process.exit(report.sets.some((s) => s.error) ? 1 : 0);
