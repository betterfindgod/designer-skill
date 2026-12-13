// lint.mjs - the --lint checks of look.mjs. Each finding is a fact with coordinates, never a verdict:
// it is written to report.json / report.md and never fails the run. The eye decides.
// Node built-ins only. lintPage runs inside the page (it is sent as source), so it must not use anything from this module.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng, settle } from './lib.mjs';

// Provisional numbers (not the owner's rules): 48 px is a common site tap size, 24 px is WCAG 2.2 (2.5.8).
// nearGap 4 px, bigText 28 px (text measured for occlusion), occludedReport 2 % and the caps are working numbers, not standards.
// monoCapsPx 14, monoCapsTrackEm 0.05 and setTolPx 2 (for the owner's bans) are working numbers too, not the owner's.
export const LIMITS = { tapSite: 48, tapWcag: 24, nearGap: 4, bigText: 28, occludedReport: 0.02, maxPixelTargets: 40, maxFocus: 60, monoCapsPx: 14, monoCapsTrackEm: 0.05, setTolPx: 2 };

function lintPage(O) {
  const vw = innerWidth, vh = innerHeight, sx = scrollX, sy = scrollY;
  const F = [];
  const r1 = (n) => Math.round(n * 10) / 10;
  const box = (r) => ({ x: r1(r.left + sx), y: r1(r.top + sy), w: r1(r.width), h: r1(r.height) });
  const vis = (e) => !!e && (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : e.getClientRects().length > 0);
  const off = (e) => !!e.closest('[inert],[data-lint-ok]');
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const short = (s, n = 60) => { s = clean(s); return s.length > n ? s.slice(0, n - 3) + '...' : s; };
  const nm = (e) => {
    if (e.id) return '#' + CSS.escape(e.id);
    let s = e.tagName.toLowerCase();
    for (const a of ['data-act', 'data-f', 'data-id', 'data-form', 'name', 'role', 'type']) if (e.hasAttribute(a)) { s += `[${a}="${e.getAttribute(a)}"]`; break; }
    const c = [...e.classList].filter((x) => !x.startsWith('__')).slice(0, 2);
    return c.length ? s + '.' + c.map((x) => CSS.escape(x)).join('.') : s;
  };
  const sel = (e) => { const p = []; for (let n = e, i = 0; n && n.nodeType === 1 && n !== document.body && i < 3; n = n.parentElement, i++) { const s = nm(n); p.unshift(s); if (s.startsWith('#')) break; } return p.join(' > '); };
  const add = (check, e, extra) => F.push({ check, selector: e ? sel(e) : null, ...extra });
  const rangeOf = (t, a = 0, b = t.textContent.length) => { const r = document.createRange(); r.setStart(t, a); r.setEnd(t, b); return r; };
  const rectsOf = (t) => [...rangeOf(t).getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
  const area = (r) => Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
  const meet = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
  const styleCache = new Map();
  const css = (e) => { let s = styleCache.get(e); if (!s) { s = getComputedStyle(e); styleCache.set(e, s); } return s; };
  const isInline = (e) => { const d = css(e).display; return d.startsWith('inline') || d === 'contents'; };
  const blockOf = (n, root) => { let e = n.nodeType === 1 ? n : n.parentElement; while (e && e !== root && isInline(e)) e = e.parentElement; return e || root; };
  const deco = (e) => !!e.closest('[aria-hidden="true"]') || undefined;
  const transparent = (bg) => bg === 'transparent' || /^rgba\(.*[,\/]\s*0\)$/.test(bg);
  const filled = (e) => { const c = css(e); return !transparent(c.backgroundColor) || c.backgroundImage !== 'none' || c.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(c['border' + k + 'Width']) > 0 && c['border' + k + 'Style'] !== 'none' && !transparent(c['border' + k + 'Color'])); };
  const graphemes = (s) => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)];

  // Visible text nodes.
  const SKIPTAG = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TEXTAREA|OPTION|TITLE)$/;
  const texts = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = tw.nextNode());) {
    const p = t.parentElement;
    if (!p || SKIPTAG.test(p.tagName) || !t.textContent.trim() || !vis(p) || off(p)) continue;
    texts.push(t);
  }

  // ---- clipped: text cut by an overflow box or the screen edge ----
  const chainCache = new Map();
  const chain = (e) => {
    if (!e || e === document.body || e === document.documentElement) return [];
    if (chainCache.has(e)) return chainCache.get(e);
    const cs = css(e);
    let up = cs.position === 'fixed' ? [] : chain(e.parentElement);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') up = [e, ...up];
    chainCache.set(e, up);
    return up;
  };
  const inner = (a) => {
    const r = a.getBoundingClientRect(), k = a.offsetWidth ? r.width / a.offsetWidth : 1;
    const L = r.left + a.clientLeft * k, T = r.top + a.clientTop * k;
    return { left: L, top: T, right: L + a.clientWidth * k, bottom: T + a.clientHeight * k };
  };
  // How much of the text lies outside the box, after a tolerance (line boxes are taller than the ink).
  const cut = (rects, b, cx, cy) => {
    let total = 0, hidden = 0, seen = 0;
    for (const r of rects) {
      const ty = Math.max(2, r.height * 0.2), tx = 1.5;
      const loose = { left: cx ? b.left - tx : -1e9, right: cx ? b.right + tx : 1e9, top: cy ? b.top - ty : -1e9, bottom: cy ? b.bottom + ty : 1e9 };
      const tight = { left: cx ? b.left : -1e9, right: cx ? b.right : 1e9, top: cy ? b.top : -1e9, bottom: cy ? b.bottom : 1e9 };
      total += area(r); hidden += area(r) - area(meet(r, loose)); seen += area(meet(r, tight));
    }
    return { total, hidden, seen };
  };
  const shows = (t, b) => {
    if (t.textContent.length > 160) return null;
    let out = '', i = 0;
    for (const g of graphemes(t.textContent)) {
      const r = rangeOf(t, g.index, g.index + g.segment.length).getBoundingClientRect(); i++;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (r.width && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom && x >= 0 && x <= vw) out += g.segment;
    }
    return clean(out);
  };
  for (const t of texts) {
    const rects = rectsOf(t);
    if (!rects.length) continue;
    let found = false;
    for (const a of chain(t.parentElement)) {
      const cs = css(a), cx = cs.overflowX !== 'visible', cy = cs.overflowY !== 'visible';
      const b = inner(a);
      if (b.right - b.left <= 2 || b.bottom - b.top <= 2) break; // a screen-reader-only box, never seen
      const c = cut(rects, b, cx, cy);
      if (c.seen > 0.5 && c.hidden > 0.5) {
        const scroll = /auto|scroll/.test(cx ? cs.overflowX : cs.overflowY);
        add('clipped', t.parentElement, { text: short(t.textContent), shows: shows(t, b), by: (scroll ? 'scroll box edge: ' : 'overflow box: ') + sel(a), hiddenPct: Math.round(100 * c.hidden / c.total), decorative: deco(t.parentElement), ellipsis: css(t.parentElement).textOverflow === 'ellipsis' || undefined, box: box(rects[0]) });
        found = true; break;
      }
    }
    if (found) continue;
    const c = cut(rects, { left: 0, right: vw, top: 0, bottom: vh }, true, false);
    if (c.seen > 0.5 && c.hidden > 0.5) add('clipped', t.parentElement, { text: short(t.textContent), shows: shows(t, { left: 0, right: vw, top: -1e9, bottom: 1e9 }), by: 'screen edge', hiddenPct: Math.round(100 * c.hidden / c.total), decorative: deco(t.parentElement), box: box(rects[0]) });
  }

  // ---- sticky-cover: text or controls under a fixed or sticky bar, at the current scroll ----
  let bars = [];
  for (const e of document.body.querySelectorAll('*')) {
    const cs = css(e);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    if (!vis(e) || off(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    if (r.height > vh * 0.5 && r.width > vw * 0.5) continue; // a sheet, page layer or backdrop, not a bar
    bars.push({ e, r });
  }
  bars = bars.filter((b) => !bars.some((o) => o !== b && o.e.contains(b.e)));
  const CTRL = 'input:not([type=hidden]),select,textarea,button,a[href],[role=button]';
  const cand = new Map();
  for (const t of texts) { const p = t.parentElement; (cand.get(p) || cand.set(p, []).get(p)).push(...rectsOf(t)); }
  for (const e of document.body.querySelectorAll(CTRL)) if (vis(e) && !off(e)) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) cand.set(e, [r]); }
  const solidAt = (top, B) => {
    for (let n = top; n; n = n.parentElement) {
      if (n instanceof SVGElement || /^(IMG|VIDEO|CANVAS|PICTURE|INPUT|BUTTON|TEXTAREA|SELECT)$/.test(n.tagName)) return true;
      const cs = css(n);
      if (!transparent(cs.backgroundColor) || cs.backgroundImage !== 'none' || (cs.backdropFilter && cs.backdropFilter !== 'none')) return true;
      if ([...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return true;
      if (n === B) break;
    }
    return false;
  };
  const view = { left: 0, top: 0, right: vw, bottom: vh };
  for (const { e: B, r: br } of bars) {
    for (const [c, rects] of cand) {
      if (B.contains(c) || c.contains(B)) continue;
      let pts = 0, hit = 0;
      for (const r0 of rects) {
        const r = meet(r0, view);
        if (area(r) < 1 || area(meet(r, br)) < 1) { pts += Math.max(1, Math.round(area(r0) / 36)); continue; }
        const step = Math.max(3, Math.sqrt(area(r) / 300));
        for (let y = r.top + step / 2; y < r.bottom; y += step) for (let x = r.left + step / 2; x < r.right; x += step) {
          pts++;
          if (x < br.left || x > br.right || y < br.top || y > br.bottom) continue;
          const st = document.elementsFromPoint(x, y);
          if (!st.length || !B.contains(st[0]) || !solidAt(st[0], B)) continue;
          const k = st.findIndex((n) => !B.contains(n));
          if (k >= 0 && (st[k] === c || c.contains(st[k]))) hit++;
        }
      }
      if (hit) add('sticky-cover', c, { text: short(c.innerText || c.value || c.getAttribute('aria-label') || c.getAttribute('placeholder') || ''), under: sel(B), coveredPct: Math.round(100 * hit / Math.max(pts, 1)), box: box(rects[0]), bar: box(br) });
    }
  }

  // ---- lone-word: a button or link whose label wraps leaving one word alone on a line ----
  for (const e of document.body.querySelectorAll('a[href],button,[role=button],[role=link],[role=tab],summary')) {
    if (!vis(e) || off(e)) continue;
    const groups = new Map();
    const w2 = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let t; (t = w2.nextNode());) {
      if (!t.parentElement || !vis(t.parentElement)) continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(t.textContent))) {
        const rs = [...rangeOf(t, m.index, m.index + m[0].length).getClientRects()].filter((r) => r.width > 0.5);
        if (!rs.length) continue;
        const g = blockOf(t, e); (groups.get(g) || groups.set(g, []).get(g)).push({ w: m[0], top: rs[0].top, h: rs[0].height, broken: rs.length > 1 && Math.abs(rs[1].top - rs[0].top) > rs[0].height / 2 });
      }
    }
    for (const [g, words] of groups) {
      if (words.length < 2) continue;
      const lines = [];
      for (const w of words) { const L = lines[lines.length - 1]; if (L && Math.abs(w.top - L.top) < w.h / 2) L.words.push(w.w); else lines.push({ top: w.top, words: [w.w] }); }
      if (lines.length < 2 || !lines.some((l) => l.words.length === 1)) continue;
      add(filled(e) ? 'lone-word' : 'lone-word-plain', e, { text: short(e.innerText), lines: lines.map((l) => l.words.join(' ')), block: g === e ? undefined : sel(g), box: box(e.getBoundingClientRect()) });
    }
  }

  // ---- tap-24 / tap-48: tap targets smaller than WCAG 2.2 minimum / the site's own size ----
  const TAP = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=menuitem]';
  const docW = document.documentElement.scrollWidth;
  const targets = [];
  for (const e of document.body.querySelectorAll(TAP)) {
    if (off(e)) continue;
    const rs = [];
    if (vis(e)) rs.push(e.getBoundingClientRect());
    if (e.labels) for (const l of e.labels) if (vis(l)) rs.push(l.getBoundingClientRect());
    const ok = rs.filter((r) => r.width > 0 && r.height > 0);
    if (!ok.length) continue;
    const u = { left: Math.min(...ok.map((r) => r.left)), top: Math.min(...ok.map((r) => r.top)), right: Math.max(...ok.map((r) => r.right)), bottom: Math.max(...ok.map((r) => r.bottom)) };
    if (u.right + sx <= 0 || u.left + sx >= docW) continue;
    if (e.tagName === 'A' && css(e).display === 'inline' && e.parentElement && [...e.parentElement.childNodes].some((n) => n !== e && n.nodeType === 3 && n.textContent.trim())) continue; // a link inside a sentence: WCAG's inline exception
    if (targets.some((t) => t.e.contains(e) && Math.abs(t.u.left - u.left) < 1 && Math.abs(t.u.right - u.right) < 1 && Math.abs(t.u.top - u.top) < 1 && Math.abs(t.u.bottom - u.bottom) < 1)) continue;
    targets.push({ e, u, cx: (u.left + u.right) / 2, cy: (u.top + u.bottom) / 2 });
  }
  for (const t of targets) {
    const w = t.u.right - t.u.left, h = t.u.bottom - t.u.top, m = Math.min(w, h);
    if (m >= O.tapSite) continue;
    let near = Infinity;
    for (const o of targets) if (o !== t && !o.e.contains(t.e) && !t.e.contains(o.e)) near = Math.min(near, Math.hypot(o.cx - t.cx, o.cy - t.cy));
    add(m < O.tapWcag ? 'tap-24' : 'tap-48', t.e, { text: short(t.e.innerText || t.e.value || t.e.getAttribute('aria-label') || t.e.getAttribute('title') || (t.e.labels && t.e.labels[0] ? t.e.labels[0].innerText : '')), w: r1(w), h: r1(h), nearestTargetCentre: Number.isFinite(near) ? r1(near) : null, wcagSpacingOk: m < O.tapWcag ? near >= O.tapWcag : undefined, box: box({ left: t.u.left, top: t.u.top, width: w, height: h }) });
  }

  // ---- digits: Arabic-Indic and Western digits mixed on the page or in one block; ranges shown reversed in right-to-left text ----
  const AR = /[٠-٩۰-۹]/g, WE = /[0-9]/g;
  const page = { ar: 0, we: 0, arEx: [], weEx: [] }, blocks = new Map();
  for (const t of texts) {
    const s = t.textContent, a = (s.match(AR) || []).length, w = (s.match(WE) || []).length;
    if (!a && !w) continue;
    page.ar += a; page.we += w;
    if (a && page.arEx.length < 3) page.arEx.push(short(s, 30));
    if (w && page.weEx.length < 3) page.weEx.push(short(s, 30));
    const b = blockOf(t, document.body), x = blocks.get(b) || blocks.set(b, { a: 0, w: 0, s: [] }).get(b);
    x.a += a; x.w += w; x.s.push(s);
  }
  if (page.ar && page.we) add('digits-page', null, { arabicIndic: page.ar, western: page.we, arabicExamples: page.arEx, westernExamples: page.weEx });
  for (const [b, x] of blocks) if (x.a && x.w) add('digits-line', b, { text: short(x.s.join(' ')), arabicIndic: x.a, western: x.w, box: box(b.getBoundingClientRect()) });
  const D = '[0-9\\u0660-\\u0669\\u06F0-\\u06F9]+(?:[.,\\u066B][0-9\\u0660-\\u0669\\u06F0-\\u06F9]+)?';
  const RNG = new RegExp(`(${D})\\s*([-\\u2010-\\u2015\\u2212~])\\s*(${D})`, 'g');
  for (const t of texts) {
    if (css(t.parentElement).direction !== 'rtl') continue;
    const s = t.textContent; let m; RNG.lastIndex = 0;
    while ((m = RNG.exec(s))) {
      const a = rangeOf(t, m.index, m.index + m[1].length).getBoundingClientRect();
      const bStart = m.index + m[0].length - m[3].length, b = rangeOf(t, bStart, bStart + m[3].length).getBoundingClientRect();
      if (Math.abs(a.top - b.top) > a.height / 2) continue;
      if (a.left > b.left + 1) add('range-flipped', t.parentElement, { text: short(s), written: m[0], readsLeftToRight: `${m[3]}${m[2]}${m[1]}`, box: box(a) });
    }
  }

  // ---- near: text closer than O.nearGap px to a picture or a control (side by side or stacked), with the gap ----
  const PIC = 'img,svg,video,canvas,picture';
  const okOverlap = (e) => !!e.closest('[data-overlap-ok]');
  const textBoxes = [];
  for (const [e, rects] of cand) {
    if (!rects.length || okOverlap(e) || !texts.some((t) => t.parentElement === e)) continue;
    const eb = e.getBoundingClientRect(); if (eb.width <= 2 || eb.height <= 2) continue; // screen-reader-only text
    textBoxes.push({ e, r: { left: Math.min(...rects.map((r) => r.left)), top: Math.min(...rects.map((r) => r.top)), right: Math.max(...rects.map((r) => r.right)), bottom: Math.max(...rects.map((r) => r.bottom)) } });
  }
  const others = [];
  for (const e of document.body.querySelectorAll(PIC + ',' + CTRL)) {
    if (e.parentElement && e.parentElement.closest('svg')) continue;
    if (!vis(e) || off(e) || okOverlap(e)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    others.push({ e, r, ctrl: e.closest('a[href],button,label,[role=button]') });
  }
  for (const t of textBoxes) {
    const tc = t.e.closest('a[href],button,label,[role=button]');
    for (const o of others) {
      if (o.e.contains(t.e) || t.e.contains(o.e) || (tc && (tc === o.ctrl || tc.contains(o.e) || o.e.contains(tc)))) continue;
      const dx = Math.max(o.r.left - t.r.right, t.r.left - o.r.right), dy = Math.max(o.r.top - t.r.bottom, t.r.top - o.r.bottom);
      const ovX = Math.min(o.r.right, t.r.right) - Math.max(o.r.left, t.r.left), ovY = Math.min(o.r.bottom, t.r.bottom) - Math.max(o.r.top, t.r.top);
      let gap = null;
      if (ovY > 2 && dx >= 0 && dx < O.nearGap) gap = dx; else if (ovX > 2 && dy >= 0 && dy < O.nearGap) gap = dy;
      if (gap === null) continue;
      add('near', t.e, { text: short(t.e.innerText), to: sel(o.e), gap: r1(gap), side: gap === dx && ovY > 2 ? 'beside' : 'above or below', box: box({ left: t.r.left, top: t.r.top, width: t.r.right - t.r.left, height: t.r.bottom - t.r.top }) });
    }
  }

  // ---- right-to-left pages: physical-side CSS on layout, and arrows that point the reading-wrong way ----
  if (getComputedStyle(document.body).direction === 'rtl') {
    const PAIRS = [['margin-left', 'margin-right'], ['padding-left', 'padding-right'], ['border-left-width', 'border-right-width'], ['left', 'right']];
    const rules = [];
    const walk = (list) => { for (const r of list) { if (r.selectorText !== undefined) rules.push(r); else if (r.cssRules) walk(r.cssRules); } };
    let unread = 0;
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { unread++; } }
    for (const r of rules) {
      const st = r.style, seltext = r.selectorText;
      if (/dir|rtl|ltr|\[lang/i.test(seltext)) continue; // already scoped to a direction or language
      const hits = [];
      for (const [a, b] of PAIRS) {
        const va = st.getPropertyValue(a), vb = st.getPropertyValue(b);
        if (a === 'left' && /^(calc\()?50%/.test(va || vb)) continue; // centring from 50%, same either way
        if ((va || vb) && va !== vb) hits.push(`${va ? a + ':' + va : ''}${va && vb ? '; ' : ''}${vb ? b + ':' + vb : ''}`); }
      for (const p of ['text-align', 'float', 'clear']) { const v = st.getPropertyValue(p); if (/^(left|right)$/.test(v)) hits.push(`${p}:${v}`); }
      if (!hits.length) continue;
      let els = []; try { els = [...document.querySelectorAll(seltext)].filter((e) => vis(e) && !off(e)); } catch { continue; }
      if (!els.length) continue;
      const pos = hits.filter((h) => /^(left|right):/.test(h) || /; (left|right):/.test(h));
      if (pos.length === hits.length && !els.some((e) => css(e).position !== 'static')) continue; // left/right do nothing on static boxes
      if (pos.length === hits.length && els.every((e) => e.offsetParent && e.offsetWidth >= e.offsetParent.clientWidth - 1)) continue; // full width: the side does not show
      add('rtl-physical', els[0], { rule: seltext.slice(0, 120), declarations: hits, matches: els.length });
    }
    if (unread) add('rtl-physical', null, { rule: `${unread} stylesheet(s) could not be read (cross-origin)`, declarations: [], matches: 0 });
    const RIGHT = /[→⇒➔➜➡⟶▶►›»]/, LEFT = /[←⇐⟵◀◄‹«⬅]/;
    const mirrored = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const m = /matrix\(([-\d.e]+)/.exec(css(n).transform); if (m && +m[1] < 0) return true; } return false; };
    for (const t of texts) {
      if (css(t.parentElement).direction !== 'rtl') continue;
      const g = (t.textContent.match(RIGHT) || t.textContent.match(LEFT) || [])[0];
      if (!g) continue;
      const pointsRight = RIGHT.test(g) !== mirrored(t.parentElement);
      const ctl = t.parentElement.closest('a,button,[role=button]') || t.parentElement;
      if (/back|prev|return|رجوع|ارجع|السابق|عودة|الرجوع/i.test(`${ctl.innerText} ${ctl.getAttribute('aria-label') || ''} ${ctl.className}`)) continue; // back points right in right-to-left
      if (pointsRight) add('rtl-arrow', t.parentElement, { text: short(t.textContent), glyph: g, drawn: 'points right', note: 'forward in right-to-left reading is to the left; right is right only for back or previous', box: box(t.parentElement.getBoundingClientRect()) });
    }
    for (const e of document.body.querySelectorAll('svg,img,i,span')) {
      const name = `${e.getAttribute('class') || ''} ${e.id} ${e.getAttribute('aria-label') || ''} ${e.tagName === 'IMG' ? e.getAttribute('src') : ''}`;
      if (!/arrow|chevron|caret|next|forward/i.test(name) || /left|prev|back/i.test(name) || !vis(e) || off(e) || e.textContent.trim()) continue;
      if (css(e).direction !== 'rtl' || mirrored(e)) continue;
      add('rtl-arrow', e, { text: short(name), glyph: e.tagName.toLowerCase(), drawn: 'icon not mirrored', note: 'check which way it points', box: box(e.getBoundingClientRect()) });
    }
  }

  // The owner's standing bans as checks. Report-only, like the rest.
  // text-arrow: a drawn text arrow in a button or link ("buttons are words only").
  const ARROW = /[←-⇿⟰-⟿⤀-⥿⬅-⬇⭠-⭯➔-➿›‹»«▶◀►◄]|-+>|<-+|=>/u;
  for (const e of document.body.querySelectorAll('a,button,[role=button],input[type=submit],input[type=button]')) {
    if (!vis(e) || off(e)) continue;
    const own = e.tagName === 'INPUT' ? e.value : e.innerText;
    const pseudo = [getComputedStyle(e, '::before').content, getComputedStyle(e, '::after').content].filter((c) => c && c !== 'none' && c !== 'normal').join(' ');
    const m = ARROW.exec(own || '') || ARROW.exec(pseudo);
    if (m) add('text-arrow', e, { text: short(own), glyph: m[0], box: box(e.getBoundingClientRect()) });
  }
  // mono-caps: small, wide-spaced monospaced capitals ("eyebrows").
  const MONO = /mono|courier|consolas|menlo|monaco|code|typewriter|fixed/i;
  for (const e of document.body.querySelectorAll('*')) {
    if (!vis(e) || off(e) || ['SCRIPT', 'STYLE'].includes(e.tagName)) continue;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (!/[A-Za-z]{2}/.test(own)) continue;
    const c = css(e), fs = parseFloat(c.fontSize), ls = parseFloat(c.letterSpacing) || 0;
    const first = c.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (!MONO.test(first)) continue;
    const caps = c.textTransform === 'uppercase' || (own === own.toUpperCase() && /[A-Z]{3}/.test(own));
    if (caps && fs <= O.monoCapsPx && ls >= O.monoCapsTrackEm * fs) add('mono-caps', e, { text: short(own), font: first, fontSize: r1(fs), letterSpacingEm: Math.round(ls / fs * 100) / 100, box: box(e.getBoundingClientRect()) });
  }
  // hover-unguarded: a :hover rule outside @media (hover: hover) and (pointer: fine) also fires on a tap.
  {
    let unreadH = 0;
    const walk = (rules, guarded, out) => {
      for (const r of rules) {
        if (r.media && r.conditionText !== undefined && r.cssRules) { const t = r.conditionText.replace(/\s+/g, ' '); walk(r.cssRules, guarded || (/hover: ?hover/.test(t) && /pointer: ?fine/.test(t)), out); }
        else if (r.selectorText !== undefined) { if (!guarded && /:hover/.test(r.selectorText)) out.push(r.selectorText.slice(0, 80)); if (r.cssRules && r.cssRules.length) walk(r.cssRules, guarded, out); }
        else if (r.cssRules) walk(r.cssRules, guarded, out);
      }
    };
    for (const s of document.styleSheets) {
      let rules; try { rules = s.cssRules; } catch { unreadH++; continue; }
      const out = []; walk(rules, false, out);
      if (out.length) add('hover-unguarded', null, { sheet: s.href ? s.href.split('/').pop() : 'inline <style>', count: out.length, examples: out.slice(0, 6) });
    }
    if (unreadH) add('hover-unguarded', null, { sheet: unreadH + ' stylesheet(s) could not be read (cross-origin)', count: 0, examples: [] });
  }
  // set-unequal: boxes of one set (same tag and class, same parent, filled or holding a picture) with different sizes.
  {
    const media = (e) => !!e.querySelector('img,picture,svg,video,canvas');
    for (const p of document.body.querySelectorAll('*')) {
      if (p.children.length < 2 || !vis(p) || off(p)) continue;
      const groups = new Map();
      for (const ch of p.children) {
        if (!vis(ch) || off(ch) || typeof ch.className !== 'string' || !ch.className.trim()) continue;
        if (!(filled(ch) || media(ch))) continue;
        const k = ch.tagName + '.' + [...ch.classList].sort().join('.');
        (groups.get(k) || groups.set(k, []).get(k)).push(ch);
      }
      for (const [k, list] of groups) {
        const rs = list.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
        if (rs.length < 2) continue;
        const ws = rs.map((r) => r.width), hs = rs.map((r) => r.height);
        const dw = Math.max(...ws) - Math.min(...ws), dh = Math.max(...hs) - Math.min(...hs);
        if (dw > O.setTolPx || dh > O.setTolPx) add('set-unequal', list[0], { set: k.toLowerCase().slice(0, 80), members: rs.length, widths: [r1(Math.min(...ws)), r1(Math.max(...ws))], heights: [r1(Math.min(...hs)), r1(Math.max(...hs))], box: box(rs[0]) });
      }
    }
  }

  const counts = {};
  for (const f of F) counts[f.check] = (counts[f.check] || 0) + 1;
  return { total: F.length, counts, scroll: { x: sx, y: sy }, viewport: { w: vw, h: vh }, findings: F };
}

// In the page: mark the text to measure in pixels and what may cover it. Viewport only, at the current scroll.
// data-lk-t on large text (occlusion) and on text over pictures (contrast); data-lk-occ on pictures that are not around or inside them.
function markPixels(O) {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => !!e && (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : e.getClientRects().length > 0);
  const nm = (e) => e.id ? '#' + CSS.escape(e.id) : e.tagName.toLowerCase() + [...e.classList].slice(0, 2).map((c) => '.' + CSS.escape(c)).join('');
  const sel = (e) => { const p = []; for (let n = e, i = 0; n && n !== document.body && i < 3; n = n.parentElement, i++) { const s = nm(n); p.unshift(s); if (s.startsWith('#')) break; } return p.join(' > '); };
  const isPic = (n) => /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(n.tagName) || (n.tagName === 'svg' && !n.parentElement.closest('svg')) || /url\(/.test(getComputedStyle(n).backgroundImage);
  const seen = new Set(), T = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = tw.nextNode());) {
    const e = t.parentElement;
    if (!e || seen.has(e) || !t.textContent.trim() || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TEXTAREA|OPTION)$/.test(e.tagName) || !vis(e) || e.closest('[inert],[data-lint-ok]')) continue;
    seen.add(e);
    const rg = document.createRange(); rg.selectNodeContents(e);
    const rs = [...rg.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rs.length) continue;
    const r = { left: Math.max(0, Math.min(...rs.map((x) => x.left))), top: Math.max(0, Math.min(...rs.map((x) => x.top))), right: Math.min(vw, Math.max(...rs.map((x) => x.right))), bottom: Math.min(vh, Math.max(...rs.map((x) => x.bottom))) };
    if (r.right - r.left < 2 || r.bottom - r.top < 2) continue;
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), big = fs >= O.bigText;
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, st = document.elementsFromPoint(cx, cy), k = st.indexOf(e);
    const overPic = k >= 0 && st.slice(k + 1).some((n) => isPic(n));
    if (!big && !overPic) continue;
    T.push({ e, i: T.length, sel: sel(e), text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 60), rect: { x: r.left, y: r.top, w: r.right - r.left, h: r.bottom - r.top }, color: cs.color, fontSize: fs, bold: parseInt(cs.fontWeight, 10) >= 700, big, overPic });
    if (T.length >= O.maxPixelTargets) break;
  }
  for (const t of T) t.e.setAttribute('data-lk-t', String(t.i));
  let occ = 0;
  for (const n of document.body.querySelectorAll('*')) {
    if (!isPic(n) || !vis(n) || n.closest('[data-lk-t]') || n.querySelector('[data-lk-t]')) continue;
    const r = n.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    n.setAttribute('data-lk-occ', ''); occ++;
  }
  return { targets: T.map(({ e, ...x }) => x), occluders: occ };
}

// In the page: which controls show no change at all when they take keyboard focus. Runs last; it moves focus and restores it.
function focusPage(O) {
  const vw = innerWidth, vh = innerHeight, sx = scrollX, sy = scrollY, prev = document.activeElement, F = [];
  const vis = (e) => !!e && (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : e.getClientRects().length > 0);
  const nm = (e) => e.id ? '#' + CSS.escape(e.id) : e.tagName.toLowerCase() + [...e.attributes].filter((a) => a.name === 'data-act' || a.name === 'data-f').map((a) => `[${a.name}="${a.value}"]`).join('') + [...e.classList].slice(0, 2).map((c) => '.' + CSS.escape(c)).join('');
  const sel = (e) => { const p = []; for (let n = e, i = 0; n && n !== document.body && i < 3; n = n.parentElement, i++) { const s = nm(n); p.unshift(s); if (s.startsWith('#')) break; } return p.join(' > '); };
  const P = ['outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset', 'boxShadow', 'borderTopColor', 'borderBottomColor', 'borderTopWidth', 'backgroundColor', 'color', 'textDecorationLine', 'transform', 'opacity'];
  const snap = (e) => [[e, null], [e, '::before'], [e, '::after'], [e.parentElement, null]].filter(([n]) => n).map(([n, ps]) => { const c = getComputedStyle(n, ps); return P.map((p) => c[p]).join('|'); }).join('#');
  const kill = document.createElement('style'); kill.textContent = '*,*::before,*::after{transition:none!important;animation-play-state:paused!important}'; document.head.appendChild(kill);
  let n = 0;
  try {
    for (const e of document.body.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"])')) {
      if (n >= O.maxFocus) break;
      if (!vis(e) || e.closest('[inert],[data-lint-ok]') || e.disabled) continue;
      const r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
      const a = snap(e); e.focus({ preventScroll: true, focusVisible: true });
      if (document.activeElement !== e) continue;
      n++;
      const b = snap(e), fv = e.matches(':focus-visible'); e.blur();
      if (a === b) F.push({ check: 'focus-none', selector: sel(e), text: (e.innerText || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60), focusVisibleMatched: fv, box: { x: Math.round(r.left + sx), y: Math.round(r.top + sy), w: Math.round(r.width), h: Math.round(r.height) } });
    }
  } finally { kill.remove(); if (prev && prev.focus) prev.focus({ preventScroll: true }); scrollTo(sx, sy); }
  return { tested: n, findings: F };
}

const AXE = join(dirname(fileURLToPath(import.meta.url)), 'vendor', 'axe.min.js');
const call = (fn, o) => `(${fn.toString()})(${JSON.stringify(o)})`;
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = Math.max(a, b), y = Math.min(a, b); return (x + 0.05) / (y + 0.05); };
const rgbOf = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); return p.length >= 3 && (p[3] === undefined || p[3] >= 0.99) ? p.slice(0, 3) : null; };

/**
 * Run every lint check on the page as it stands. Returns { total, counts, findings, errors }.
 * A part that breaks is recorded in errors and the others still run. A dead browser still throws.
 */
export async function runLint(page, { scale = 1 } = {}) {
  const errors = [];
  const part = async (name, fn) => { try { return await fn(); } catch (e) { if (/DevTools connection/.test(e.message)) throw e; errors.push(`${name}: ${e.message.split('\n')[0]}`); return null; } };
  const base = await page.eval(call(lintPage, LIMITS));
  const F = base.findings;
  const px = await part('pixels', () => pixelChecks(page, scale));
  if (px) F.push(...px);
  const ax = await part('axe', () => axeChecks(page));
  if (ax) F.push(...ax);
  // A real key press first, so Chrome treats the following focus as keyboard focus and :focus-visible styles apply.
  const fo = await part('focus', async () => {
    for (const type of ['keyDown', 'keyUp']) await page.send('Input.dispatchKeyEvent', { type, key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
    return page.eval(call(focusPage, LIMITS));
  });
  if (fo) F.push(...fo.findings);
  const counts = {};
  for (const f of F) counts[f.check] = (counts[f.check] || 0) + 1;
  return { ...base, total: F.length, counts, findings: F, focusTested: fo ? fo.tested : null, errors: errors.length ? errors : undefined };
}

// occluded and contrast-image, from four viewport screenshots:
// S1 as is, S2 marked text made transparent, S3 pictures hidden, S4 both. Ink of a text = S3 vs S4; covered ink = ink where S1 differs from S3.
// Visible ink = S1 vs S2; its background = S2 under it.
async function pixelChecks(page, scale) {
  const m = await page.eval(call(markPixels, LIMITS));
  const out = [];
  if (!m.targets.length) return out;
  const style = (css) => page.eval(`(()=>{let s=document.getElementById('__lk_px');if(!s){s=document.createElement('style');s.id='__lk_px';document.head.appendChild(s);}s.textContent=${JSON.stringify(css)};return true})()`);
  const HIDE_T = '[data-lk-t]{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important;transition:none!important}';
  const HIDE_O = '[data-lk-occ],[data-lk-occ] *{visibility:hidden!important;transition:none!important}';
  const shot = async (css) => { await style(css); await settle(page); return decodePng(Buffer.from((await page.send('Page.captureScreenshot', { format: 'png', fromSurface: true })).data, 'base64')); };
  let S1, S2, S3, S4;
  try { S1 = await shot(''); S2 = await shot(HIDE_T); S3 = await shot(HIDE_O); S4 = await shot(HIDE_T + HIDE_O); }
  finally { await page.eval(`(()=>{document.getElementById('__lk_px')?.remove();document.querySelectorAll('[data-lk-t]').forEach(n=>n.removeAttribute('data-lk-t'));document.querySelectorAll('[data-lk-occ]').forEach(n=>n.removeAttribute('data-lk-occ'));return true})()`); await settle(page); }
  const d = (A, B, i) => Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]);
  const r1 = (n) => Math.round(n * 10) / 10;
  for (const t of m.targets) {
    const x0 = Math.max(0, Math.floor(t.rect.x * scale)), y0 = Math.max(0, Math.floor(t.rect.y * scale));
    const x1 = Math.min(S1.width, Math.ceil((t.rect.x + t.rect.w) * scale)), y1 = Math.min(S1.height, Math.ceil((t.rect.y + t.rect.h) * scale));
    let ink = 0, covered = 0; const ratios = []; const fg = rgbOf(t.color);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * S1.width + x) * 4;
      if (t.big && d(S3, S4, i) > 60) { ink++; if (d(S1, S3, i) > 60) covered++; }
      if (t.overPic && d(S1, S2, i) > 60) {
        const f = fg || [S1.data[i], S1.data[i + 1], S1.data[i + 2]];
        ratios.push(ratio(lum(...f), lum(S2.data[i], S2.data[i + 1], S2.data[i + 2])));
      }
    }
    const where = { x: r1(t.rect.x), y: r1(t.rect.y), w: r1(t.rect.w), h: r1(t.rect.h), viewport: true };
    const minInk = 30 * scale * scale;
    if (t.big && ink >= minInk && covered / ink >= LIMITS.occludedReport) out.push({ check: 'occluded', selector: t.sel, text: t.text, inkPx: ink, coveredPct: Math.round(100 * covered / ink), box: where });
    if (t.overPic && ratios.length >= minInk) {
      ratios.sort((a, b) => a - b);
      const med = ratios[Math.floor(ratios.length / 2)], low = ratios[Math.floor(ratios.length * 0.1)];
      const large = t.fontSize >= 24 || (t.fontSize >= 18.66 && t.bold), need = large ? 3 : 4.5; // WCAG 2 AA
      if (med < need) out.push({ check: 'contrast-image', selector: t.sel, text: t.text, medianRatio: r1(med), worstTenthRatio: r1(low), needs: need, fontSize: r1(t.fontSize), colour: fg ? `rgb(${fg.join(',')})` : 'not a plain colour, read from pixels', box: where });
    }
  }
  return out;
}

// axe-core (MPL-2.0, vendored unmodified): color-contrast and target-size only.
async function axeChecks(page) {
  if (!existsSync(AXE)) throw new Error('vendor/axe.min.js not found');
  const has = await page.eval('typeof window.axe');
  if (has !== 'object') await page.eval(readFileSync(AXE, 'utf8') + '\n;true');
  const res = await page.eval(`axe.run(document,{runOnly:{type:'rule',values:['color-contrast','target-size']},resultTypes:['violations','incomplete']}).then(r=>({v:r.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>({t:n.target.join(' '),h:n.html.slice(0,80),d:(n.any[0]||n.all[0]||n.none[0]||{}).data||null,m:n.failureSummary||''}))})),i:r.incomplete.map(x=>({id:x.id,nodes:x.nodes.map(n=>({t:n.target.join(' '),r:((n.any[0]||{}).data||{}).messageKey||''}))}))}))`);
  const out = [];
  for (const v of res.v) for (const n of v.nodes) {
    if (v.id === 'color-contrast') out.push({ check: 'axe-contrast', selector: n.t, text: n.h, ratio: n.d?.contrastRatio, needs: n.d?.expectedContrastRatio, fg: n.d?.fgColor, bg: n.d?.bgColor, fontSize: n.d?.fontSize });
    else out.push({ check: 'axe-target-size', selector: n.t, text: n.h, detail: n.m.split('\n').slice(1).join(' ').trim().slice(0, 160) });
  }
  for (const v of res.i) if (v.nodes.length) {
    const why = {}; for (const n of v.nodes) why[n.r || 'unknown'] = (why[n.r || 'unknown'] || 0) + 1;
    out.push({ check: v.id === 'color-contrast' ? 'axe-contrast-unsure' : 'axe-target-unsure', selector: null, count: v.nodes.length, reasons: why, examples: v.nodes.slice(0, 4).map((n) => n.t) });
  }
  return out;
}

/** --protect: measure each protected item (union of its visible matches, page px) and its drift from the stated size. */
export async function protectCheck(page, spec, size, state) {
  const res = [];
  for (const it of spec.items) {
    if ((it.states || ['default']).indexOf(state) < 0) continue;
    const want = it.expect && it.expect[size];
    const got = await page.eval(`(()=>{const L=[...document.querySelectorAll(${JSON.stringify(it.selector)})].filter(e=>e.checkVisibility?e.checkVisibility({opacityProperty:true,visibilityProperty:true}):e.getClientRects().length).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
      if(!L.length)return null;const l=Math.min(...L.map(r=>r.left)),t=Math.min(...L.map(r=>r.top)),r=Math.max(...L.map(r=>r.right)),b=Math.max(...L.map(r=>r.bottom));
      return {x:Math.round((l+scrollX)*10)/10,y:Math.round((t+scrollY)*10)/10,w:Math.round((r-l)*10)/10,h:Math.round((b-t)*10)/10,matches:L.length}})()`);
    const tol = it.tolerancePct ?? spec.tolerancePct;
    const row = { name: it.name, selector: it.selector, expected: want || null, measured: got, tolerancePct: tol };
    if (!got) row.status = 'not found';
    else if (!want) row.status = 'no expected size for this screen size';
    else {
      const pct = (a, b) => Math.round(1000 * (a - b) / b) / 10;
      row.drift = { wPct: pct(got.w, want.w), hPct: pct(got.h, want.h), ratioPct: pct(got.w / got.h, want.w / want.h) };
      row.status = Object.values(row.drift).some((v) => Math.abs(v) > tol) ? 'DRIFT' : 'within tolerance';
    }
    res.push(row);
  }
  return res;
}
export function readProtect(file) {
  const spec = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(spec.items) || !spec.items.length) throw new Error('needs an "items" list');
  for (const it of spec.items) {
    if (!it.name || !it.selector) throw new Error('every item needs "name" and "selector"');
    if (!Number.isFinite(it.tolerancePct ?? spec.tolerancePct)) throw new Error(`item "${it.name}": state "tolerancePct" (on the item or the file)`);
  }
  return spec;
}
export function protectReport(rows) {
  if (!rows) return [];
  return rows.map((r) => `- protect ${r.name} (${r.selector}): ${r.status}${r.measured ? `; measured ${r.measured.w}x${r.measured.h} at ${r.measured.x},${r.measured.y}` : ''}${r.expected ? `; expected ${r.expected.w}x${r.expected.h}` : ''}${r.drift ? `; drift w ${r.drift.wPct}%, h ${r.drift.hPct}%, ratio ${r.drift.ratioPct}% (tolerance ${r.tolerancePct}%)` : ''}`);
}

/** One readable line per finding, for report.md. */
export function lintLine(f) {
  const q = (s) => JSON.stringify(s);
  const at = f.box ? ` at ${f.box.x},${f.box.y} ${f.box.w}x${f.box.h}` : '';
  const who = f.selector ? `${f.selector}${f.text ? ' ' + q(f.text) : ''}` : '';
  switch (f.check) {
    case 'sticky-cover': return `${who} is ${f.coveredPct}% under ${f.under}${at}`;
    case 'clipped': return `${who} cut by ${f.by}: shows ${q(f.shows)}, ${f.hiddenPct}% hidden${f.ellipsis ? ' (ellipsis set)' : ''}${f.decorative ? ' (aria-hidden)' : ''}${at}`;
    case 'lone-word': case 'lone-word-plain': return `${who} wraps to ${f.lines.map(q).join(' / ')}${at}`;
    case 'tap-24': case 'tap-48': return `${who} is ${f.w}x${f.h}px; nearest other target centre ${f.nearestTargetCentre ?? 'none'}px${f.wcagSpacingOk ? ' (WCAG spacing exception may apply)' : ''}${at}`;
    case 'digits-page': return `page mixes ${f.arabicIndic} Arabic-Indic and ${f.western} Western digits; e.g. ${f.arabicExamples.map(q).join(', ')} / ${f.westernExamples.map(q).join(', ')}`;
    case 'digits-line': return `${who} mixes ${f.arabicIndic} Arabic-Indic and ${f.western} Western digits${at}`;
    case 'range-flipped': return `${who}: range written ${q(f.written)} reads ${q(f.readsLeftToRight)} left to right in right-to-left text${at}`;
    case 'near': return `${who} is ${f.gap}px from ${f.to} (${f.side})${at}`;
    case 'rtl-physical': return f.declarations.length ? `rule ${q(f.rule)} sets ${f.declarations.join('; ')} on ${f.matches} element(s), first ${f.selector}` : f.rule;
    case 'rtl-arrow': return `${who}: ${f.glyph} ${f.drawn} in right-to-left text; ${f.note}${at}`;
    case 'occluded': return `${who}: ${f.coveredPct}% of its ${f.inkPx} ink px covered by a picture above it${at} (viewport px)`;
    case 'contrast-image': return `${who}: contrast over the picture median ${f.medianRatio}:1, worst tenth ${f.worstTenthRatio}:1, needs ${f.needs}:1 (${f.fontSize}px, ${f.colour})${at} (viewport px)`;
    case 'axe-contrast': return `${f.selector} ${q(f.text)}: ${f.ratio}:1, needs ${f.needs} (fg ${f.fg}, bg ${f.bg}, ${f.fontSize})`;
    case 'axe-target-size': return `${f.selector} ${q(f.text)}: ${f.detail}`;
    case 'axe-contrast-unsure': case 'axe-target-unsure': return `axe could not decide ${f.count} element(s): ${Object.entries(f.reasons).map(([k, v]) => `${k} ${v}`).join(', ')}; e.g. ${f.examples.join(', ')}`;
    case 'focus-none': return `${who} shows no change when focused${f.focusVisibleMatched ? '' : ' (:focus-visible did not match)'}${at}`;
    case 'text-arrow': return `${who}: arrow ${q(f.glyph)} in a button or link (buttons are words only)${at}`;
    case 'mono-caps': return `${who}: monospaced capitals in ${f.font} at ${f.fontSize}px, spacing ${f.letterSpacingEm}em${at}`;
    case 'hover-unguarded': return f.count ? `${f.sheet}: ${f.count} :hover rule(s) outside @media (hover: hover) and (pointer: fine), e.g. ${f.examples.map(q).join(', ')}` : f.sheet;
    case 'set-unequal': return `${who}: set ${q(f.set)} of ${f.members}: widths ${f.widths.join('-')}px, heights ${f.heights.join('-')}px${at}`;
    default: return `${who} ${JSON.stringify(f)}`;
  }
}

/** The report.md lines for one set's lint block. */
export function lintReport(lint, max = 25) {
  if (!lint) return [];
  if (lint.error) return [`- lint: did not run (${lint.error.split('\n')[0]})`];
  const L = [`- lint: ${lint.total} findings${lint.total ? ' (' + Object.entries(lint.counts).map(([k, v]) => `${k} ${v}`).join(', ') + ')' : ''}, at scroll ${lint.scroll.x},${lint.scroll.y}`];
  for (const e of lint.errors || []) L.push(`  - lint part did not run: ${e}`);
  const by = new Map();
  for (const f of lint.findings) (by.get(f.check) || by.set(f.check, []).get(f.check)).push(f);
  for (const [k, list] of by) {
    for (const f of list.slice(0, max)) L.push(`  - [${k}] ${lintLine(f)}`);
    if (list.length > max) L.push(`  - [${k}] and ${list.length - max} more in report.json`);
  }
  return L;
}
