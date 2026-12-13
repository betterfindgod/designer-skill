#!/usr/bin/env node
// tools-check.mjs: one check per fixed tool fault. Each check failed on an earlier version of the tools.
// Usage: node tests/tools-check.mjs [--tools <dir>] [--only <text>]   (default: the skill's own tools folder, ../tools). Node built-ins only.
// Needs Google Chrome or Chromium (set CHROME_PATH if it is not in the usual place).
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argTools = process.argv.indexOf('--tools');
const tools = resolve(argTools > 0 ? process.argv[argTools + 1] : join(here, '..', 'tools'));
const { decodePng, encodePng } = await import(pathToFileURL(join(tools, 'lib.mjs')).href);
const work = mkdtempSync(join(tmpdir(), 'tools-check-'));
// Older checks also capture; keep their ledger lines out of the real ledger.
const run = (tool, ...a) => spawnSync(process.execPath, [join(tools, tool), ...a], { encoding: 'utf8', timeout: 240000, env: { ...process.env, DESIGNER_LEDGER_DIR: join(work, 'ledger-other') } });
const page = (name, body) => { const f = join(work, name); writeFileSync(f, `<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#fff}</style>${body}`); return f; };
const solid = (name, r, g, b) => { const w = 40, h = 40, d = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i++) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; } writeFileSync(join(work, name), encodePng(w, h, d)); return name; };
const px = (img, x, y) => [...img.data.subarray((y * img.width + x) * 4, (y * img.width + x) * 4 + 3)];
// Ledger checks: every run gets its own DESIGNER_LEDGER_DIR and a fixed session id.
const newLedger = (name) => { const ledger = join(work, 'ledger-' + name); return { ledger, env: { ...process.env, DESIGNER_LEDGER_DIR: ledger, CLAUDE_SESSION_ID: 'check-session', CLAUDE_CODE_SESSION_ID: '' } }; };
const run2 = (env, tool, ...a) => spawnSync(process.execPath, [join(tools, tool), ...a], { encoding: 'utf8', timeout: 240000, env });
const lines = (ledger, name) => { const p = join(ledger, name + '.jsonl'); return existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x)) : []; };
const norm = (p) => { const n = resolve(p).replaceAll('\\', '/'); return process.platform === 'win32' ? n.toLowerCase() : n; };
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const isRed =([r, g, b]) => r > 200 && g < 60 && b < 60;
const isGreen = ([r, g, b]) => g > 200 && r < 60 && b < 60;

const checks = [
  ['capture.mjs keeps a human-written notes.md on a second run', () => {
    const f = page('c.html', '<h1>x</h1>'), out = join(work, 'c');
    let r = run('capture.mjs', f, '--out', out, '--sizes', '500x500'); if (r.status) return 'first capture failed: ' + r.stderr;
    appendFileSync(join(out, 'notes.md'), 'HUMAN LINE\n');
    r = run('capture.mjs', f, '--out', out, '--sizes', '500x500'); if (r.status) return 'second capture failed: ' + r.stderr;
    return readFileSync(join(out, 'notes.md'), 'utf8').includes('HUMAN LINE') ? null : 'the human line was lost';
  }],
  ['look.mjs loads images that only load on scroll', () => {
    solid('red.png', 230, 20, 20);
    let html = '<div style="height:900px"></div>'; const tops = [];
    for (let i = 0; i < 12; i++) { const lazyNative = i % 2 === 0; tops.push(900 + i * 700 + 100); html += `<div style="height:700px;padding-top:100px;box-sizing:border-box">${lazyNative ? '<img loading=lazy src=red.png width=200 height=200 style="display:block">' : '<img class=io data-src=red.png width=200 height=200 style="display:block;background:#ddd">'}</div>`; }
    html += `<script>const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.src=e.target.dataset.src;o.unobserve(e.target)}}));document.querySelectorAll('.io').forEach(i=>o.observe(i))</script>`;
    const f = page('lazy.html', html), out = join(work, 'lazy');
    const r = run('look.mjs', f, '--out', out, '--sizes', '390x844', '--views', 'normal'); if (r.status) return 'look failed: ' + r.stderr;
    const img = decodePng(readFileSync(join(out, '390x844-normal.png')));
    const blank = tops.filter((t) => !isRed(px(img, 100, t + 100)));
    return blank.length ? `${blank.length} of ${tops.length} images blank in the capture` : null;
  }],
  ['look.mjs survives a tall image-heavy page (a long menu of large photos, opened by a state)', () => {
    // Thirty different 1200x800 pictures in a page over 20000 px tall; one huge screenshot used to crash Chrome here.
    const w = 1200, h = 800; let items = '';
    for (let k = 0; k < 30; k++) {
      const d = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; d[o] = (x + k * 37) & 255; d[o + 1] = (y + k * 53) & 255; d[o + 2] = (x ^ y ^ k) & 255; d[o + 3] = 255; }
      writeFileSync(join(work, `menu-${k}.png`), encodePng(w, h, d));
      items += `<figure style="margin:0 0 40px"><img src="menu-${k}.png" width=1200 height=800 style="display:block;width:100%;height:auto"><figcaption>Dish ${k + 1}</figcaption></figure>`;
    }
    const f = page('heavy.html', `<div id=hero style="height:900px;background:#c33"></div><main id=menu style="display:none;max-width:1200px;margin:0 auto">${items}</main><script>addEventListener('hashchange',()=>{menu.style.display=location.hash==='#/menu'?'block':'none'})</script>`);
    const out = join(work, 'heavy');
    const r = run('look.mjs', f, '--out', out, '--sizes', '1440x900', '--views', 'normal', '--wait', '1500', '--state', "menu=location.hash='#/menu'");
    if (/DevTools connection/.test(r.stderr)) return 'Chrome crashed: ' + r.stderr.trim();
    const p = join(out, '1440x900-menu-normal.png');
    if (!existsSync(p)) return 'no menu image written. ' + r.stderr;
    const rep = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).sets.find((s) => s.state === 'menu');
    return rep.files[0].pixelHeight > 3000 ? null : 'menu image is only ' + rep.files[0].pixelHeight + 'px tall';
  }],
  ['look.mjs captures past 16000 px, and at scale 2', () => {
    const body = (h) => `<div style="height:${h - 100}px;background:#eee"></div><div style="height:100px;background:rgb(10,230,10)"></div>`;
    const a = page('tall.html', body(24000)), outA = join(work, 'tall');
    let r = run('look.mjs', a, '--out', outA, '--sizes', '390x844', '--views', 'normal'); if (r.status) return 'look failed: ' + r.stderr;
    let img = decodePng(readFileSync(join(outA, '390x844-normal.png')));
    if (img.height !== 24000) return `image is ${img.height}px tall, page is 24000`;
    if (!isGreen(px(img, 50, 23950))) return 'the end of the page is not in the image';
    const b = page('tall2.html', body(9000)), outB = join(work, 'tall2');
    r = run('look.mjs', b, '--out', outB, '--sizes', '390x844', '--views', 'normal', '--scale', '2'); if (r.status) return 'look at scale 2 failed: ' + r.stderr;
    img = decodePng(readFileSync(join(outB, '390x844-normal.png')));
    if (img.height !== 18000 || img.width !== 780) return `scale 2 image is ${img.width}x${img.height}, expected 780x18000`;
    return isGreen(px(img, 100, 17900)) ? null : 'the end of the scale 2 page is not in the image';
  }],
  ['look.mjs carries on to the remaining sizes after a page error, and does not report OK', () => {
    const f = page('err.html', '<h1>x</h1><script>throw new Error("boom")</script>'), out = join(work, 'err');
    const r = run('look.mjs', f, '--out', out, '--sizes', '390x844,1440x900', '--views', 'normal');
    const both = ['390x844-normal.png', '1440x900-normal.png'].filter((n) => !existsSync(join(out, n)));
    if (both.length) return 'not written: ' + both.join(', ');
    const rep = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'));
    if (rep.ok || r.status === 0) return 'the run reported OK despite the page error';
    return rep.sets.every((s) => s.pageErrors.length) ? null : 'a size lost its page error';
  }],
  ['look.mjs outline view lines up with the normal view on a right-to-left page with an image past the left edge', () => {
    // An image hanging past the left edge used to shift the outline view sideways on right-to-left pages.
    solid('red2.png', 230, 20, 20);
    const f = page('rtl.html', `<script>document.documentElement.dir='rtl'</script><section style="position:relative;overflow:clip;height:300px"><img src=red2.png width=200 height=200 style="position:absolute;top:20px;left:-60px"></section><div style="position:absolute;top:340px;left:100px;width:80px;height:40px;border:4px solid #000;box-sizing:border-box"></div>`), out = join(work, 'rtl');
    const r = run('look.mjs', f, '--out', out, '--sizes', '500x600', '--scale', '2', '--views', 'normal,outline'); if (r.status) return 'look failed: ' + r.stderr;
    const firstDark = (name) => { const img = decodePng(readFileSync(join(out, name))); for (let x = 0; x < img.width; x++) { const [a, b, c] = px(img, x, 2 * 360); if (a + b + c < 150) return x; } return -1; };
    const n = firstDark('500x600-normal.png'), o = firstDark('500x600-outline.png');
    if (n !== 200) return `normal view: box edge at device x ${n}, expected 200`;
    return o === n ? null : `outline view: box edge at device x ${o}, normal view at ${n}`;
  }],
  ['look.mjs writes one renders line: the page, its local stylesheet and their hashes', () => {
    const { ledger, env } = newLedger('r1'); writeFileSync(join(work, 'r1.css'), 'h1{color:#123}');
    const f = page('r1.html', '<link rel=stylesheet href=r1.css><h1>x</h1>'), out = join(work, 'r1');
    const r = run2(env, 'look.mjs', f, '--out', out, '--sizes', '400x300', '--views', 'normal', '--sweep', 'off'); if (r.status) return 'look failed: ' + r.stderr;
    const L = lines(ledger, 'renders'); if (L.length !== 1) return `${L.length} renders lines, expected 1`;
    const l = L[0], keys = Object.keys(l).join(',');
    if (keys !== 'time,session,out,covers') return 'line has keys ' + keys;
    if (l.session !== 'check-session' || Number.isNaN(Date.parse(l.time)) || l.out !== norm(out)) return 'bad time, session or out: ' + JSON.stringify(l);
    for (const p of [f, join(work, 'r1.css')]) { const c = l.covers.find((x) => x.path === norm(p)); if (!c) return 'covers lacks ' + norm(p) + ' in ' + JSON.stringify(l.covers); if (c.sha256 !== sha(p)) return 'wrong hash for ' + p; }
    return l.covers.length === 2 ? null : `covers has ${l.covers.length} entries, expected 2`;
  }],
  ['look.mjs says OUTLINE NOT CHECKED when the outline view has no --guides, and is silent when guides are given or no outline is drawn', () => {
    const LINE = 'OUTLINE NOT CHECKED: no --guides lines drawn';
    const f = page('og.html', '<h1>x</h1>'), go = (name, ...a) => run('look.mjs', f, '--out', join(work, name), '--sizes', '400x300', '--sweep', 'off', ...a);
    let r = go('og1', '--views', 'normal,outline'); if (r.status) return 'look failed: ' + r.stderr;
    if (r.stdout.split('\n').filter((x) => x === LINE).length !== 1) return 'the line is not printed exactly once without --guides: ' + r.stdout;
    r = go('og2', '--views', 'normal,outline', '--guides', 'x=10;y=10'); if (r.status) return 'look failed: ' + r.stderr;
    if (r.stdout.includes('OUTLINE NOT CHECKED')) return 'the line is printed although --guides was given';
    r = go('og3', '--views', 'normal,grey'); if (r.status) return 'look failed: ' + r.stderr;
    return r.stdout.includes('OUTLINE NOT CHECKED') ? 'the line is printed although no outline view was drawn' : null;
  }],
  ['look.mjs lines view draws the guides over the picture, warns on a blank outline of a still and on a guide off the page', () => {
    solid('ln.png', 0, 255, 0);
    const f = page('ln.html', '<img src=ln.png style="position:absolute;left:0;top:0;width:200px;height:200px">');
    const go = (name, target, ...a) => run('look.mjs', target, '--out', join(work, name), '--sizes', '400x300', '--sweep', 'off', ...a);
    let r = go('ln1', f, '--views', 'outline,lines', '--guides', 'x=100'); if (r.status) return 'look failed: ' + r.stderr;
    const L = decodePng(readFileSync(join(work, 'ln1', '400x300-lines.png'))), O = decodePng(readFileSync(join(work, 'ln1', '400x300-outline.png')));
    if (!isRed(px(L, 100, 50))) return 'no red guide at x=100 in the lines view: ' + px(L, 100, 50);
    if (!isGreen(px(L, 50, 50))) return 'the picture is not visible in the lines view: ' + px(L, 50, 50);
    if (isGreen(px(O, 50, 50))) return 'the outline view showed the picture';
    if (r.stdout.includes('OUTLINE BLANK') || r.stdout.includes('outside the captured area')) return 'a warning was printed for an HTML page with guides on it: ' + r.stdout;
    r = go('ln2', join(work, 'ln.png'), '--views', 'normal,outline', '--guides', 'x=10'); if (r.status) return 'look failed: ' + r.stderr;
    if (!r.stdout.includes('OUTLINE BLANK')) return 'no OUTLINE BLANK for the outline view of a still: ' + r.stdout;
    r = go('ln3', f, '--views', 'lines'); if (r.status) return 'look failed: ' + r.stderr;
    if (!r.stdout.includes('OUTLINE NOT CHECKED')) return 'no OUTLINE NOT CHECKED for the lines view without --guides';
    r = go('ln4', f, '--views', 'outline', '--guides', 'x=99999'); if (r.status) return 'look failed: ' + r.stderr;
    return r.stdout.includes('guide x=99999 is outside the captured area') ? null : 'no warning for a guide off the page: ' + r.stdout;
  }],
  ['look.mjs --covers adds a path, lower-cases it on Windows and does not list a file twice', () => {
    const { ledger, env } = newLedger('r2'); writeFileSync(join(work, 'r2.txt'), 'brief');
    const f = page('r2.html', '<h1>x</h1>'), extra = join(work, 'r2.txt'), shout = process.platform === 'win32' ? f.toUpperCase() : f;
    const r = run2(env, 'look.mjs', f, '--out', join(work, 'r2'), '--sizes', '400x300', '--views', 'normal', '--sweep', 'off', '--covers', `${extra},${shout}`); if (r.status) return 'look failed: ' + r.stderr;
    const l = lines(ledger, 'renders')[0]; if (!l) return 'no renders line';
    const paths = l.covers.map((c) => c.path);
    if (paths.length !== 2 || !paths.includes(norm(f)) || !paths.includes(norm(extra))) return 'covers are ' + JSON.stringify(paths);
    return process.platform !== 'win32' || paths.every((p) => p === p.toLowerCase()) ? null : 'a path is not lower-case: ' + paths;
  }],
  ['look.mjs review and unverified write their lines, and refuse bad input with exit 2 and no line', () => {
    const { ledger, env } = newLedger('r3'); const out = join(work, 'r3out'); mkdirSync(out);
    writeFileSync(join(work, 'blind.md'), 'b'); writeFileSync(join(work, 'critic.md'), 'c');
    let r = run2(env, 'look.mjs', 'review', '--out', out, '--blind', join(work, 'blind.md'), '--critic', join(work, 'critic.md')); if (r.status) return 'review failed: ' + r.stderr;
    r = run2(env, 'look.mjs', 'unverified', '--files', `${join(work, 'a.html')},${join(work, 'b.css')}`, '--reason', 'no Chrome here'); if (r.status) return 'unverified failed: ' + r.stderr;
    const L = lines(ledger, 'reviews'); if (L.length !== 2) return `${L.length} reviews lines, expected 2`;
    if (Object.keys(L[0]).join(',') !== 'time,session,out,blind,critic' || L[0].out !== norm(out) || L[0].blind !== norm(join(work, 'blind.md')) || L[0].critic !== norm(join(work, 'critic.md'))) return 'bad review line ' + JSON.stringify(L[0]);
    if (Object.keys(L[1]).join(',') !== 'time,session,files,unverified' || L[1].session !== 'check-session' || L[1].unverified !== 'no Chrome here' || L[1].files.join() !== [norm(join(work, 'a.html')), norm(join(work, 'b.css'))].join()) return 'bad unverified line ' + JSON.stringify(L[1]);
    const { ledger: l2, env: e2 } = newLedger('r3b');
    const bad = [['review', '--out', out, '--blind', join(work, 'blind.md'), '--critic', join(work, 'nope.md')], ['review', '--out', join(work, 'nope'), '--blind', join(work, 'blind.md'), '--critic', join(work, 'critic.md')], ['unverified', '--files', 'a.html', '--reason', '  '], ['unverified', '--files', 'a.html', '--reason', '']];
    for (const a of bad) { r = run2(e2, 'look.mjs', ...a); if (r.status !== 2) return `${a.join(' ')} exited ${r.status}, expected 2`; }
    return existsSync(join(l2, 'reviews.jsonl')) ? 'a bad call wrote a line' : null;
  }],
  ['look.mjs keeps its options working (regression guard, passes on both versions)', () => {
    const f = page('opt.html', `<div id=a style="margin:40px;width:120px;height:60px;background:#000"></div><button id=b onclick="document.title='clicked'">go</button><script>document.documentElement.lang=location.search.includes('ar')?'ar':'en'</script>`), out = join(work, 'opt');
    const r = run('look.mjs', f, '--out', out, '--sizes', '500x600', '--scale', '2', '--views', 'normal,outline,grey,blur', '--query', '?lang=ar', '--wait', '50', '--guides', 'x=40;y=40', '--measure', 'box=#a', '--state', "open=document.querySelector('#b').click()");
    if (r.status) return 'look failed: ' + r.stderr;
    const rep = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'));
    if (rep.sets.length !== 2 || rep.sets[0].files.length !== 4) return 'wrong number of sets or images';
    if (rep.sets[0].htmlLang !== 'ar') return '--query did not apply';
    if (rep.sets[1].title !== 'clicked') return '--state did not apply';
    const ink = rep.sets[0].measurements.box.ink;
    if (ink.left !== 40 || ink.width !== 120) return `--measure read ${JSON.stringify(ink)}`;
    const e = run('look.mjs', f, '--out', join(work, 'opt2'), '--sizes', '500x600', '--views', 'normal', '--element', '#a');
    if (e.status) return '--element failed: ' + e.stderr;
    const img = decodePng(readFileSync(join(work, 'opt2', '500x600-normal.png')));
    return img.width === 120 && img.height === 60 ? null : `--element image is ${img.width}x${img.height}`;
  }],
  // ---------- look.mjs --lint (faults that reviewers had found by hand on real pages) ----------
  ['look.mjs --lint flags a bar over a field, a cut tab, a one-word wrap, small targets, mixed digits and a reversed range; quiet on clean ones', () => {
    const f = page('lint.html', `<style>body{font:16px/1.3 sans-serif}.bar{position:fixed;left:0;right:0;bottom:0;height:80px;background:#222;color:#fff}
      .pill{position:absolute;left:10px;top:10px;width:240px;background:#0a0;color:#fff;padding:8px;border-radius:20px;font-size:20px;text-decoration:none}
      .tabs{position:absolute;left:10px;top:120px;width:150px;overflow-x:auto;white-space:nowrap}.tabs a{display:inline-block;padding:14px 6px}
      .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style>
      <a id=ask class=pill href=#>Ask about your order by email</a>
      <nav class=tabs><a href=#>Fiction</a><a href=#>Poetry</a><a href=#>Travel</a></nav>
      <button id=tiny style="position:absolute;left:10px;top:200px;width:20px;height:20px">x</button>
      <button id=mid style="position:absolute;left:60px;top:200px;width:100px;height:40px">Go</button>
      <button id=plain style="position:absolute;left:220px;top:200px;width:110px;height:60px;background:none;border:0;padding:0;font-size:20px">Wild Garden Sage Plant</button>
      <p id=mix style="position:absolute;left:10px;top:260px;margin:0">Total 30 units, ٣٠ وحدة</p>
      <p id=flip dir=rtl style="position:absolute;left:10px;top:300px;width:300px;margin:0">يصلك خلال ٢٠–٣٥ دقيقة</p>
      <p id=noflip dir=rtl style="position:absolute;left:10px;top:330px;width:300px;margin:0">خلال <span dir=ltr>٢٠–٣٥</span> دقيقة</p>
      <span class=vh>Only for screen readers</span>
      <button id=ok style="position:absolute;left:10px;top:380px;width:300px;height:56px">Send order</button>
      <label style="position:absolute;left:10px;top:525px">Name <input id=name style="height:50px;width:300px"></label><div class=bar>Send</div>`), out = join(work, 'lint');
    const r = run('look.mjs', f, '--out', out, '--sizes', '400x600', '--views', 'normal', '--sweep', 'off', '--lint'); if (r.status) return 'look failed: ' + r.stderr;
    const L = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).sets[0].lint;
    if (!L || L.error) return 'no lint block: ' + JSON.stringify(L);
    const want = [['sticky-cover', '#name'], ['clipped', 'nav.tabs'], ['lone-word', '#ask'], ['lone-word-plain', '#plain'], ['tap-24', '#tiny'], ['tap-48', '#mid'], ['digits-page', ''], ['digits-line', '#mix'], ['range-flipped', '#flip']];
    const miss = want.filter(([c, s]) => !L.findings.some((x) => x.check === c && (x.selector || '').includes(s)));
    if (miss.length) return 'not flagged: ' + miss.map((x) => x.join(' ')).join(', ') + ' in ' + JSON.stringify(L.counts);
    const noisy = L.findings.filter((x) => /#ok|#noflip|vh/.test(x.selector || '')); if (noisy.length) return 'false alarms: ' + JSON.stringify(noisy);
    if (!readFileSync(join(out, 'report.md'), 'utf8').includes('[lone-word] #ask')) return 'report.md lacks the lint lines';
    const r0 = run('look.mjs', f, '--out', join(work, 'lint0'), '--sizes', '400x600', '--views', 'normal', '--sweep', 'off'); if (r0.status) return 'look without --lint failed: ' + r0.stderr;
    return JSON.parse(readFileSync(join(work, 'lint0', 'report.json'), 'utf8')).sets[0].lint === undefined ? null : 'lint ran without --lint';
  }],
  ['look.mjs --lint measures near boxes, a covered headline, pale print on a photo, axe contrast and a missing focus style; --protect reports drift', () => {
    const svg = (c) => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Crect width='10' height='10' fill='%23${c}'/%3E%3C/svg%3E`;
    const f = page('lint2.html', `<style>body{font:16px/1.3 sans-serif}.a{position:absolute}#nofocus:focus{outline:none}</style>
      <p id=cap class=a style="left:10px;top:10px;margin:0;width:100px;text-align:right">Caption text</p><img id=pic class=a style="left:112px;top:10px;width:60px;height:40px" src="${svg('336')}">
      <h1 id=head class=a style="left:10px;top:80px;margin:0;font-size:48px;color:#c00">SUNLIGHT</h1><img class=a style="left:10px;top:70px;width:120px;height:80px" src="${svg('ea0')}">
      <div class=a style="left:10px;top:170px;width:300px;height:60px;background:url(&quot;${svg('ffeeaa')}&quot;)"><p id=pale style="margin:0;padding:10px;color:#fff;font-size:14px">Thin print on the pale photo</p></div>
      <div class=a style="left:10px;top:240px;width:300px;height:60px;background:url(&quot;${svg('111')}&quot;)"><p id=strong style="margin:0;padding:10px;color:#fff;font-size:14px">Clear print on a dark photo</p></div>
      <p id=grey class=a style="left:10px;top:310px;margin:0;color:#bbb">Faint grey words</p>
      <button id=nofocus class=a style="left:10px;top:350px;width:120px;height:50px;border:0;background:#eee">No ring</button><button id=ring class=a style="left:150px;top:350px;width:120px;height:50px">Ring</button>
      <div id=hero class=a style="left:10px;top:420px;width:200px;height:100px;background:#0a0"></div>`);
    const pj = join(work, 'protect.json');
    writeFileSync(pj, JSON.stringify({ tolerancePct: 2, items: [{ name: 'same', selector: '#hero', expect: { '400x600': { w: 200, h: 100 } } }, { name: 'old', selector: '#hero', expect: { '400x600': { w: 150, h: 100 } } }] }));
    const out = join(work, 'lint2');
    const r = run('look.mjs', f, '--out', out, '--sizes', '400x600', '--views', 'normal', '--sweep', 'off', '--lint', '--protect', pj); if (r.status) return 'look failed: ' + r.stderr;
    const s = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).sets[0], L = s.lint;
    if (L.errors) return 'lint parts failed: ' + L.errors.join('; ');
    const one = (c, id) => L.findings.find((x) => x.check === c && (x.selector || '').includes(id));
    const miss = [['near', '#cap'], ['occluded', '#head'], ['contrast-image', '#pale'], ['axe-contrast', '#grey'], ['focus-none', '#nofocus']].filter(([c, id]) => !one(c, id));
    if (miss.length) return 'not flagged: ' + miss.map((x) => x.join(' ')).join(', ') + ' in ' + JSON.stringify(L.counts);
    const oc = one('occluded', '#head').coveredPct; if (oc < 30 || oc > 55) return `occluded ${oc}%, expected about 42`;
    if (one('contrast-image', '#strong') || one('focus-none', '#ring')) return 'false alarm on the dark photo or the default focus ring';
    const p = s.protect || []; if (p.length !== 2 || p[0].status !== 'within tolerance' || p[1].status !== 'DRIFT' || p[1].drift.wPct !== 33.3) return 'protect rows: ' + JSON.stringify(p);
    const bad = run('look.mjs', f, '--out', join(work, 'lint2b'), '--sizes', '400x600', '--views', 'normal', '--protect', f);
    return bad.status === 1 && /bad --protect/.test(bad.stderr) ? null : 'a bad --protect file did not stop the run: ' + bad.stderr;
  }],
  ['look.mjs --lint on a right-to-left page flags physical-side CSS and a forward arrow pointing right, not scoped rules or a back arrow', () => {
    const f = page('rtl-lint.html', `<script>document.documentElement.dir='rtl'</script><style>.card{margin-left:24px}.even{margin-left:10px;margin-right:10px}[dir=rtl] .scoped{margin-right:30px}
      .pin{position:absolute;left:12px;top:200px}.mid{position:absolute;left:calc(50% - 20px);top:240px}.flip{display:inline-block;transform:scaleX(-1)}</style>
      <div class=card id=card>بطاقة</div><div class=even id=even>متساوي</div><div class=scoped id=scoped>مضبوط</div><div class=pin id=pin>مثبت</div><div class=mid id=mid>وسط</div>
      <a href=# id=next>التالي →</a> <a href=# id=back>رجوع <span class=flip>←</span></a>`), out = join(work, 'rtl-lint');
    const r = run('look.mjs', f, '--out', out, '--sizes', '400x600', '--views', 'normal', '--sweep', 'off', '--lint'); if (r.status) return 'look failed: ' + r.stderr;
    const F = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).sets[0].lint.findings;
    const got = (c) => F.filter((x) => x.check === c).map((x) => x.selector).sort().join(',');
    if (got('rtl-physical') !== '#card,#pin') return 'rtl-physical on: ' + got('rtl-physical');
    return got('rtl-arrow') === '#next' ? null : 'rtl-arrow on: ' + got('rtl-arrow');
  }],
  ['diff.mjs counts a changed 20x20 block, places it in its region, and finds identical images unchanged', () => {
    const w = 90, h = 60, img = (block) => { const d = Buffer.alloc(w * h * 4, 255); if (block) for (let y = 40; y < 60; y++) for (let x = 65; x < 85; x++) d.set([20, 20, 200, 255], (y * w + x) * 4); return encodePng(w, h, d); };
    mkdirSync(join(work, 'da')); mkdirSync(join(work, 'db'));
    writeFileSync(join(work, 'da', 's.png'), img(false)); writeFileSync(join(work, 'db', 's.png'), img(true));
    writeFileSync(join(work, 'da', 'same.png'), img(true)); writeFileSync(join(work, 'db', 'same.png'), img(true));
    const r = run('diff.mjs', join(work, 'da'), join(work, 'db'), '--out', join(work, 'dout'), '--grid', '3x3', '--regions', 'corner=60,30,30,30');
    if (r.status) return 'diff failed: ' + r.stderr;
    const res = JSON.parse(readFileSync(join(work, 'dout', 'diff.json'), 'utf8')).results, s = res.find((x) => x.name === 's'), same = res.find((x) => x.name === 'same');
    if (!s || !same) return 'missing results: ' + res.map((x) => x.name);
    if (same.changedPixels !== 0) return `identical images: ${same.changedPixels} px changed`;
    if (s.changedPixels !== 400 || s.changedBox.join() !== '65,40,20,20') return `block: ${s.changedPixels} px in ${s.changedBox}`;
    const reg = (n) => s.regions.find((g) => g.name === n);
    if (reg('r3c3').changedPixels !== 400 || reg('r1c1').changedPixels !== 0 || reg('corner').changedPixels !== 400) return 'regions: ' + JSON.stringify(s.regions);
    if (!isRed(px(decodePng(readFileSync(s.diffImage)), 70, 45)) && px(decodePng(readFileSync(s.diffImage)), 70, 45).join() !== '0,120,255') return 'diff image not marked at the block';
    return run('diff.mjs', join(work, 'da'), '--out', join(work, 'dout2')).status === 2 ? null : 'one input did not exit 2';
  }],
  ['arabic-marks.mjs flags Arabic lines whose marks run into the line above, and is quiet when the lines have room', () => {
    const T = 'بِسْمِ اللّٰهِ يَتَعَلَّمُ شُرْبُ قَهْوَةٍ مَعَ الأَصْدِقَاءِ فِي المَسَاءِ الجَمِيلِ';
    const res = {};
    for (const [name, lh] of [['tight', '.75'], ['roomy', '2']]) {
      const f = page(`am-${name}.html`, `<div dir=rtl lang=ar style="margin:20px;width:340px;font:40px/${lh} serif"><h1 style="font:inherit;margin:0">${T}</h1></div>`);
      const r = run('arabic-marks.mjs', f, '--out', join(work, 'am-' + name), '--sizes', '800x600');
      if (r.status) return `arabic-marks (${name}) failed: ` + r.stderr + r.stdout;
      res[name] = JSON.parse(readFileSync(join(work, 'am-' + name, 'arabic-marks.json'), 'utf8')).sets[0];
    }
    if (res.roomy.findings.length) return 'roomy lines flagged: ' + JSON.stringify(res.roomy.findings[0]);
    const f = res.tight.findings[0];
    return f && f.touchingPixels > 10 && f.lines.every((l) => l.arabic) ? null : 'tight lines not flagged: ' + JSON.stringify(res.tight);
  }],
  ['capture.mjs --wait-for waits for a preloader to go, and a plain capture warns on the one-colour preloader', () => {
    const f = page('pre.html', '<style>#pre{position:fixed;inset:0;background:#111;z-index:9}#real{display:none}</style><div id=pre></div><div id=real><div style="width:300px;height:300px;background:#e33"></div></div><script>setTimeout(()=>{pre.remove();real.style.display="block"},3000)</script>');
    const a = join(work, 'pre-a'), b = join(work, 'pre-b');
    let r = run('capture.mjs', f, '--out', a, '--sizes', '500x500'); if (r.status) return 'plain capture failed: ' + r.stderr;
    if (!/one colour/.test(r.stdout)) return 'no one-colour warning on the preloader frame';
    r = run('capture.mjs', f, '--out', b, '--sizes', '500x500', '--wait-for', '#real'); if (r.status) return 'capture with --wait-for failed: ' + r.stderr;
    return isRed(px(decodePng(readFileSync(join(b, '500x500-first-screen.png'))), 100, 100)) ? null : 'first screen still shows the preloader after --wait-for';
  }],
  ['capture.mjs --frames shows the page changing over time', () => {
    const f = page('pre2.html', '<style>#pre{position:fixed;inset:0;background:#111;z-index:9}#real{display:none}</style><div id=pre></div><div id=real><div style="width:300px;height:300px;background:#e33"></div></div><script>setTimeout(()=>{pre.remove();real.style.display="block"},3000)</script>');
    const b = join(work, 'pre-f');
    const r = run('capture.mjs', f, '--out', b, '--sizes', '500x500', '--frames', '0,4500'); if (r.status) return 'capture failed: ' + r.stderr;
    const fr = JSON.parse(readFileSync(join(b, 'data.json'), 'utf8')).sizes['500x500'].frames || [];
    if (fr.length !== 2 || fr.some((x) => !x.file)) return 'frames missing: ' + JSON.stringify(fr);
    const at = (i) => px(decodePng(readFileSync(join(b, fr[i].file))), 100, 100);
    if (isRed(at(0))) return 'the 0 ms frame already shows the page';
    return isRed(at(1)) ? null : 'the 4500 ms frame does not show the page';
  }],
  ['capture.mjs: a load that never ends is a warning for that size only; a silent server and a 404 fail cleanly', () => {
    const srv = join(work, 'srv.mjs'), portFile = join(work, 'srv.port');
    writeFileSync(srv, `import http from 'node:http'; import { writeFileSync } from 'node:fs';
let slowSeen = 0; const png = Buffer.from(${JSON.stringify(readFileSync(join(work, solid('s.png', 20, 20, 230))).toString('base64'))}, 'base64');
const s = http.createServer((q, r) => {
  if (q.url === '/slow.png') { if (slowSeen++ === 0) return; r.writeHead(200, { 'content-type': 'image/png' }); return r.end(png); }
  if (q.url === '/hang.html') return;
  if (q.url === '/404.html') { r.writeHead(404, { 'content-type': 'text/html' }); return r.end('<h1>no</h1>'); }
  r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><h1>x</h1><img src="/slow.png">');
});
s.listen(0, '127.0.0.1', () => writeFileSync(process.argv[2], String(s.address().port)));
setTimeout(() => process.exit(0), 200000);`);
    const child = spawn(process.execPath, [srv, portFile], { stdio: 'ignore' });
    try {
      let port; for (let i = 0; i < 50 && !port; i++) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); try { port = readFileSync(portFile, 'utf8'); } catch {} }
      if (!port) return 'test server did not start';
      const base = 'http://127.0.0.1:' + port, o1 = join(work, 'slow');
      let r = run('capture.mjs', base + '/p.html', '--out', o1, '--sizes', '500x500,600x500', '--timeout', '3000'); if (r.status) return 'never-ending load failed the run: ' + r.stderr;
      const sz = JSON.parse(readFileSync(join(o1, 'data.json'), 'utf8')).sizes;
      if (sz['500x500'].ready.loadEvent !== false) return 'first size: expected loadEvent false';
      if (sz['600x500'].ready.loadEvent !== true) return 'second size wrongly reported the load as not fired (stale handler)';
      const t = Date.now(); r = run('capture.mjs', base + '/hang.html', '--out', join(work, 'hang'), '--sizes', '500x500', '--timeout', '3000');
      if (r.status !== 1 || !/did not answer/.test(r.stderr)) return 'silent server: expected exit 1 "did not answer", got ' + r.status + ' ' + r.stderr;
      if (Date.now() - t > 60000) return 'silent server took over 60 s';
      const o4 = join(work, 'c404'); r = run('capture.mjs', base + '/404.html', '--out', o4, '--sizes', '500x500', '--frames', '0,500');
      if (r.status !== 1 || !/HTTP 404/.test(r.stderr)) return '404: expected exit 1 HTTP 404, got ' + r.status + ' ' + r.stderr;
      return existsSync(join(o4, '500x500-at-00000ms.png')) ? '404: frames were written before the status was checked' : null;
    } finally { child.kill(); }
  }],
  ['look.mjs reports page weight (matches the file sizes) and writes a 300 px thumbnail', () => {
    const img = solid('w.png', 20, 200, 20), bytes = readFileSync(join(work, img)).length;
    const f = page('weight.html', '<img src=w.png width=40 height=40><img width=40 height=40 src="data:image/png;base64,' + readFileSync(join(work, img)).toString('base64') + '">'), out = join(work, 'weight');
    const r = run('look.mjs', f, '--out', out, '--sizes', '600x500,390x844', '--views', 'normal'); if (r.status) return 'look failed: ' + r.stderr;
    const sets = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).sets;
    for (const st of sets) {
      const w = st.weight && st.weight.firstScreen;
      if (!w) return st.size + ': no weight in report.json';
      if (w.byType.image !== bytes) return `${st.size}: image weight ${w.byType.image}, file is ${bytes} bytes (second size must not come from cache; a data: image must not count twice)`;
      const t = st.thumb;
      if (!t || t.pixelWidth !== 300) return st.size + ': no 300 px thumbnail: ' + JSON.stringify(t);
    }
    return /page weight, before scrolling/.test(readFileSync(join(out, 'report.md'), 'utf8')) ? null : 'no weight line in report.md';
  }],
];

let failed = 0;
const argOnly = process.argv.indexOf('--only'), only = argOnly > 0 ? process.argv[argOnly + 1] : null; // run only checks whose name contains this text
if (only) checks.splice(0, checks.length, ...checks.filter(([name]) => name.includes(only)));
for (const [name, fn] of checks) {
  const t = Date.now(); let res;
  try { res = fn(); } catch (e) { res = 'threw: ' + e.message; }
  if (res) failed++;
  console.log(`${res ? 'FAIL' : 'PASS'}  ${name}  (${Math.round((Date.now() - t) / 1000)}s)${res ? '\n      ' + res : ''}`);
}
rmSync(work, { recursive: true, force: true });
console.log(failed ? `${failed} of ${checks.length} checks failed` : `all ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
