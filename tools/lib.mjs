// Shared helpers for look.mjs and capture.mjs. Node built-ins only.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crc32 as zcrc32, deflateSync, inflateSync } from 'node:zlib';

/** Chrome or Chromium: CHROME_PATH if set, else the usual install places for this platform, else null. */
function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const env = process.env, cands = [];
  if (process.platform === 'win32') {
    for (const base of [env.PROGRAMFILES || 'C:/Program Files', env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)', env.LOCALAPPDATA].filter(Boolean)) {
      cands.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'), join(base, 'Chromium', 'Application', 'chrome.exe'));
    }
  } else if (process.platform === 'darwin') {
    for (const root of ['/Applications', join(homedir(), 'Applications')]) {
      cands.push(join(root, 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'), join(root, 'Chromium.app', 'Contents', 'MacOS', 'Chromium'));
    }
  } else {
    const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
    const dirs = [...(env.PATH || '').split(delimiter).filter(Boolean), '/usr/bin', '/usr/local/bin', '/snap/bin'];
    for (const d of dirs) for (const n of names) cands.push(join(d, n));
  }
  return cands.find((c) => existsSync(c)) || null;
}
export const CHROME = findChrome();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class Fail extends Error {}

/** Minimal argv parser. Flags in `multi` collect into arrays; every flag takes a value. */
export function parseArgs(argv, multi = []) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[++i];
      if (v === undefined) throw new Fail(`--${k} needs a value`);
      if (multi.includes(k)) (opt[k] ||= []).push(v); else opt[k] = v;
    } else pos.push(a);
  }
  return { pos, opt };
}

export function parseSizes(s) {
  return s.split(',').map((t) => {
    const m = /^(\d+)x(\d+)$/.exec(t.trim());
    if (!m) throw new Fail(`bad size "${t}", expected WxH`);
    return { w: +m[1], h: +m[2], label: `${m[1]}x${m[2]}` };
  });
}

/** File path or URL -> URL. Throws Fail if a local file does not exist. */
export function toUrl(target) {
  if (/^(https?|file|data):/i.test(target)) {
    if (/^file:/i.test(target)) {
      const p = new URL(target);
      if (!existsSync(decodeURIComponent(p.pathname.replace(/^\/([A-Za-z]:)/, '$1'))))
        throw new Fail(`file not found: ${target}`);
    }
    return target;
  }
  const p = resolve(target);
  if (!existsSync(p)) throw new Fail(`file not found: ${p}`);
  return pathToFileURL(p).href;
}

// ---------- ledger (a record other tools may read; line shapes are fixed) ----------
/** Absolute path, forward slashes, lower-cased on Windows (Windows paths ignore case, so two spellings are one place). */
export function normPath(p) { const n = resolve(p).replaceAll('\\', '/'); return process.platform === 'win32' ? n.toLowerCase() : n; }
export const sha256File = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
export const ledgerDir = () => resolve(process.env.DESIGNER_LEDGER_DIR || join(homedir(), '.claude', 'designer'));
export const sessionId = () => process.env.CLAUDE_SESSION_ID || process.env.CLAUDE_CODE_SESSION_ID || null;
/** Append one JSON line to <ledger>/<name>.jsonl. time and session are added first. */
export function appendLedger(name, fields) {
  const dir = ledgerDir(); mkdirSync(dir, { recursive: true });
  appendFileSync(join(dir, name + '.jsonl'), JSON.stringify({ time: new Date().toISOString(), session: sessionId(), ...fields }) + '\n');
}
/** Local file URL -> path, or null for anything else (http, data, about). */
export function fileUrlToPath(u) { try { return /^file:/i.test(u) ? fileURLToPath(u.split('#')[0].split('?')[0]) : null; } catch { return null; } }
export const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };

// ---------- PNG decode (8-bit, non-interlaced, colour types 0/2/4/6) ----------
export function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let o = 8, width, height, depth, ctype, idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8);
    const d = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { width = d.readUInt32BE(0); height = d.readUInt32BE(4); depth = d[8]; ctype = d[9]; if (d[12]) throw new Error('interlaced PNG unsupported'); }
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
    o += 12 + len;
  }
  if (depth !== 8) throw new Error('only 8-bit PNG supported');
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[ctype];
  if (!ch) throw new Error('unsupported PNG colour type ' + ctype);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * ch, out = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? out[dst + x - ch] : 0;
      const b = y ? out[dst - stride + x] : 0;
      const c = x >= ch && y ? out[dst - stride + x - ch] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[dst + x] = v & 255;
    }
  }
  // normalise to RGBA
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const s = i * ch;
    if (ch === 4) { rgba[i*4] = out[s]; rgba[i*4+1] = out[s+1]; rgba[i*4+2] = out[s+2]; rgba[i*4+3] = out[s+3]; }
    else if (ch === 3) { rgba[i*4] = out[s]; rgba[i*4+1] = out[s+1]; rgba[i*4+2] = out[s+2]; rgba[i*4+3] = 255; }
    else { rgba[i*4] = rgba[i*4+1] = rgba[i*4+2] = out[s]; rgba[i*4+3] = ch === 2 ? out[s+1] : 255; }
  }
  return { width, height, data: rgba };
}

const CRC_T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { if (zcrc32) return zcrc32(b); let c = 0xffffffff; for (const x of b) c = CRC_T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** Encode RGBA (8-bit) as PNG. No filtering: fine for screenshots. */
export function encodePng(width, height, rgba) {
  const stride = width * 4, raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  const chunk = (type, data) => {
    const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b;
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 3 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------- CDP ----------
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = new Map();
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(typeof e.data === 'string' ? e.data : Buffer.from(e.data).toString());
      if (m.id) {
        const p = this.pending.get(m.id); if (!p) return;
        this.pending.delete(m.id);
        m.error ? p.reject(new Error(`${p.method}: ${m.error.message}`)) : p.resolve(m.result);
      } else for (const h of [...(this.handlers.get(m.method) || [])]) h(m.params); // a copy: handlers may remove themselves
    });
    ws.addEventListener('close', () => { for (const p of this.pending.values()) p.reject(new Fail(`Chrome closed the DevTools connection during ${p.method} (browser or renderer crashed)`)); this.pending.clear(); });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject, method }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  on(ev, fn) { (this.handlers.get(ev) || this.handlers.set(ev, []).get(ev)).push(fn); }
  once(ev, ms = 30000) {
    return new Promise((resolve, reject) => {
      const list = this.handlers.get(ev) || this.handlers.set(ev, []).get(ev);
      const drop = () => { const i = list.indexOf(h); if (i >= 0) list.splice(i, 1); };
      const t = setTimeout(() => { drop(); reject(new Fail(`timeout waiting for ${ev}`)); }, ms);
      const h = (p) => { clearTimeout(t); drop(); resolve(p); };
      list.push(h);
    });
  }
  /** Evaluate in the page. Throws Fail on exception. */
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Fail('page script failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async screenshot(clip) {
    const r = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true, clip: { ...clip, scale: 1 } });
    return Buffer.from(r.data, 'base64');
  }
  /**
   * Full-page capture in horizontal strips stitched into one PNG. One huge captureBeyondViewport
   * request crashes Chrome (software rendering, limited memory) on tall pages; strips do not.
   * Returns { png, width, height }. Height is min(docHeight, maxHeight); the caller records any cap.
   */
  async fullPage(width, docHeight, maxHeight, strip = 1500) {
    const height = Math.min(docHeight, maxHeight);
    if (height <= strip) return { png: await this.screenshot({ x: 0, y: 0, width, height }), width, height };
    return this.stitch({ x: 0, y: 0, width, height }, strip);
  }
  /** Capture a tall region in strips and join them. Works at any device scale. Returns { png, width, height } in device pixels. */
  async stitch(region, strip = 1500) {
    const parts = [];
    let width = 0, height = 0;
    for (let y = region.y; y < region.y + region.height; y += strip) {
      const t = decodePng(await this.screenshot({ x: region.x, y, width: region.width, height: Math.min(strip, region.y + region.height - y) }));
      if (width && t.width !== width) throw new Fail(`strip came back ${t.width}px wide, expected ${width}`);
      width = t.width; height += t.height; parts.push(t.data);
    }
    return { png: encodePng(width, height, Buffer.concat(parts)), width, height };
  }
}

/**
 * Launch headless Chrome with a throwaway profile, run fn(page), and ALWAYS kill Chrome
 * and delete the profile afterwards.
 */
export async function withBrowser(fn) {
  if (!CHROME) throw new Fail('Chrome or Chromium not found. Install Google Chrome, or set CHROME_PATH to the browser executable.');
  if (!existsSync(CHROME)) throw new Fail('Chrome not found at ' + CHROME + ' (from CHROME_PATH). Set CHROME_PATH to the browser executable.');
  const profile = mkdtempSync(join(tmpdir(), 'design-tools-'));
  const child = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
    '--disable-extensions', '--disable-background-networking', '--force-color-profile=srgb', '--disable-lcd-text',
    '--allow-file-access-from-files', 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
  let ws;
  const cleanup = () => {
    try { ws?.close(); } catch {}
    try {
      if (child.pid) { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); else child.kill('SIGKILL'); }
    } catch {}
    for (let i = 0; i < 20; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }
  };
  const onSig = () => { cleanup(); process.exit(130); };
  process.once('SIGINT', onSig); process.once('SIGTERM', onSig);
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      await sleep(100);
      if (child.exitCode !== null) throw new Fail('Chrome exited during startup');
      try { port = +readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
    }
    if (!port) throw new Fail('Chrome did not open a DevTools port');
    const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
    const tab = await res.json();
    ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((ok, bad) => { ws.addEventListener('open', ok); ws.addEventListener('error', () => bad(new Fail('DevTools websocket failed'))); });
    return await fn(new CDP(ws));
  } finally {
    process.removeListener('SIGINT', onSig); process.removeListener('SIGTERM', onSig);
    cleanup();
  }
}

/** Set viewport + device scale via emulation (headless enforces a 500px window minimum) and verify it took. */
export async function setViewport(page, w, h, scale) {
  await page.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false });
}
export async function verifyViewport(page, w, h, scale) {
  const v = await page.eval('({w:innerWidth,h:innerHeight,d:devicePixelRatio})');
  if (v.w !== w || v.h !== h || v.d !== scale) throw new Fail(`viewport override did not take: wanted ${w}x${h}@${scale}, page reports ${v.w}x${v.h}@${v.d}`);
  return v;
}

/** Navigate and wait for load + fonts. Throws Fail if the page does not load. */
export async function load(page, url, waitMs = 0) {
  let status = null;
  page.on('Network.responseReceived', (p) => { if (p.type === 'Document' && status === null) status = p.response.status; });
  const loaded = page.once('Page.loadEventFired');
  loaded.catch(() => {});
  const nav = await page.send('Page.navigate', { url });
  if (nav.errorText) throw new Fail(`page failed to load (${nav.errorText}): ${url}`);
  await loaded;
  if (status !== null && status >= 400 && status !== 0) throw new Fail(`page failed to load (HTTP ${status}): ${url}`);
  await page.eval('document.fonts.ready.then(()=>true)');
  if (waitMs) await sleep(waitMs);
}

export const settle = (page) => page.eval('document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))');
