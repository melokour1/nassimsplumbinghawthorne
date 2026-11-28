#!/usr/bin/env node
/* =====================================================================
   design-audit / audit.cjs

   Serves a directory over local HTTP, loads every public HTML page at the
   brief's desktop and mobile widths, saves a full-page screenshot of each,
   and decides the 11 items of ../checklist.md from computed styles.

   Usage:
     node .claude/skills/design-audit/scripts/audit.cjs --root <dir> --label <name>
          [--out <dir>] [--brief <file>] [--shots <dir>] [--only <path|substr>]
          [--concurrency <n>]

   Exit code: 0 every item passes, 1 at least one item fails, 2 the run
   itself could not be done (bad arguments, no browser, no pages).

   Item 11 exempts only the exact strings listed in permitted-wording.json
   (next to this file), each in the one place that file names.

   Read-only: it never writes inside --root. The only things it changes are
   in the browser tab (see "instrumentation" below) and its own report and
   screenshot files.
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');

/* ---------- fixed rules that the brief states in prose, not in its JSON ---------- */

// Viewport heights used for "above the fold" (item 7). Widths come from the brief.
const VIEWPORT_HEIGHT = { desktop: 900, mobile: 844 };

// Colour tolerance (item 1): each of R, G, B may differ by this much from a
// recorded colour. Covers rounding only.
const COLOR_TOLERANCE = 2;

// Logo placements, brief section 5.2. `file` is a key of tokens.logo.
// rendered = image box in CSS px; `required` placements must be on every page.
const LOGO_PLACEMENTS = [
  { container: '.brand-chip', file: 'mark', rendered: [42, 28.2], required: true, whiteTile: true },
  { container: '.foot-brand-card', file: 'full', rendered: [144, 115.2], required: false, whiteTile: true },
  { container: '.chat-head .avatar', file: 'mark', rendered: [28, 18.8], required: false, alt: '', whiteTile: true },
  { container: '.loader-in', file: 'mark', rendered: [86, 57.7], required: false, alt: '', whiteTile: false }
];
const LOGO_SIZE_TOLERANCE = 1; // px

// Spacing, brief sections 3.1 and 3.2. A value is {min, vw, max, add} = clamp(min px, vw, max px) + add px,
// or a plain number of px. The gutter and the .sec padding are read from the brief's JSON.
const SPACING = {
  container: '.wrap',
  gutterAlso: ['.topbar', '.nav'],
  blocks: [
    { selector: '.sec', top: ['$sectionPadding', 0], bottom: ['$sectionPadding'] },
    { selector: '.cta-band', top: [{ min: 80, vw: 9, max: 140 }], bottom: [{ min: 80, vw: 9, max: 140 }] },
    { selector: '.svc-hero', top: [{ min: 88, vw: 11, max: 150, add: 78 }], bottom: [{ min: 64, vw: 8, max: 110 }] },
    { selector: '.svc-band > .wrap', top: [{ min: 26, vw: 3.4, max: 42 }], bottom: [{ min: 26, vw: 3.4, max: 42 }] },
    { selector: '.foot-tg > .wrap', top: [{ min: 56, vw: 7, max: 92 }], bottom: [30] }
  ],
  // <section> elements that carry no padding of their own in the brief
  sectionNoPadding: ['#hero', '.svc-band'],
  tolerance: 0.6
};

const SKIP_DIRS = new Set(['node_modules', 'tools', 'fixtures', 'reports', 'outreach', 'brief', 'citations',
  '.claude', '.git', 'websiteinspirationvideo', 'nassimsplumbinginfo', '.vercel']);
const SKIP_FILES = new Set(['admin.html', 'operator.html']);

// Item 11: exact wording the site already states (AGENTS.md section 2), which the
// owner's hours rule permits. Nothing else is exempt.
const PERMITTED_FILE = path.join(__dirname, 'permitted-wording.json');
function readPermitted(file) {
  let j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { die('cannot read ' + file + ': ' + (e && e.message)); }
  if (!j || !Array.isArray(j.entries)) die('no "entries" array in ' + file);
  const str = v => typeof v === 'string' && v.trim() !== '';
  const one = s => s.replace(/\s+/g, ' ').trim();
  return j.entries.map((e, i) => {
    const at = 'entry ' + (i + 1) + ' of ' + file;
    if (!e || !str(e.id) || !str(e.string) || !str(e.source)) die(at + ' needs "id", "string" and "source"');
    if (e.in !== 'page text' && e.in !== 'og:description') die(at + ': "in" must be "page text" or "og:description"');
    if (!Array.isArray(e.pages) || !e.pages.length || !e.pages.every(str)) die(at + ' needs a "pages" list');
    if (e.context !== undefined && (!str(e.context) || e.in !== 'page text')) die(at + ': "context" must be text and only goes with "page text"');
    return { id: e.id, string: one(e.string), in: e.in, pages: e.pages, context: e.context === undefined ? null : one(e.context) };
  });
}

const ITEM_NAMES = {
  1: 'Colours match the brief tokens',
  2: 'Fraunces headings and Inter body, per the type scale',
  3: 'Contrast meets WCAG AA',
  4: 'No clipped or overflowing text',
  5: 'Logo per the brief',
  6: 'Consistent spacing',
  7: 'One clear call to action above the fold',
  8: 'Phone shown as (310) 617-9503 and linked to tel:+13106179503',
  9: 'Licence number shown as CA Lic. No 1155035',
  10: 'No placeholder text',
  11: 'No invented figures'
};

/* ---------- arguments ---------- */

function parseArgs(argv) {
  const a = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
    a[k.slice(2)] = v;
  }
  return a;
}

function die(msg) { console.error('design-audit: ' + msg); process.exit(2); }

/* ---------- brief ---------- */

function readBrief(file) {
  const md = fs.readFileSync(file, 'utf8');
  const at = md.indexOf('## Tokens (machine-readable)');
  if (at < 0) die('no "## Tokens (machine-readable)" section in ' + file);
  const m = md.slice(at).match(/```json\s*([\s\S]*?)```/);
  if (!m) die('no JSON block under "## Tokens (machine-readable)" in ' + file);
  const tokens = JSON.parse(m[1]);

  // Allowed colours. opaque:true = may be used at any alpha, including solid.
  // opaque:false = recorded only as a translucent colour (shadows, scrims, hairlines).
  const allowed = [];
  const add = (r, g, b, opaque, name) => {
    const hit = allowed.find(c => c.r === r && c.g === g && c.b === b);
    if (hit) { hit.opaque = hit.opaque || opaque; return; }
    allowed.push({ r, g, b, opaque, name });
  };
  const addHex = (hex, name) => {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    add(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), true, name);
  };
  const addRgba = (str, name) => {
    const n = str.match(/[\d.]+/g);
    if (n && n.length >= 3) add(+n[0], +n[1], +n[2], false, name);
  };
  for (const [k, v] of Object.entries(tokens.colors || {})) addHex(v, 'token ' + k);
  for (const [k, v] of Object.entries(tokens.colorsUntokenized || {})) addHex(v, 'brief literal ' + k);
  for (const [k, v] of Object.entries(tokens.colorsRgba || {})) addRgba(v, 'token ' + k);

  // Literals and gradient stops recorded in brief sections 1.1 to 1.3.
  const s = md.indexOf('## 1. Colour');
  const e = md.indexOf('### 1.4');
  if (s >= 0 && e > s) {
    let sec = md.slice(s, e);
    // The paragraph about the Three.js scene palette says it is outside the brief.
    sec = sec.replace(/The Three\.js hero in[\s\S]*?\n\s*\n/, '\n');
    for (const hx of sec.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []) addHex(hx.toLowerCase(), 'brief literal');
    for (const rg of sec.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/g) || []) addRgba(rg, 'brief literal');
  }
  return { tokens, allowed };
}

/* ---------- page discovery and static server ---------- */

function discover(root) {
  const out = [];
  (function walk(dir, rel) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.isDirectory()) {
        if (SKIP_DIRS.has(ent.name)) continue;
        walk(path.join(dir, ent.name), rel ? rel + '/' + ent.name : ent.name);
      } else if (/\.html?$/i.test(ent.name)) {
        if (!rel && SKIP_FILES.has(ent.name)) continue;
        out.push(rel ? rel + '/' + ent.name : ent.name);
      }
    }
  })(root, '');
  // index.html first, then by path
  return out.sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm'
};

function serve(root) {
  const server = http.createServer((req, res) => {
    let p;
    try { p = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]); } catch (_) { p = '/'; }
    let file = path.normalize(path.join(root, p));
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
    fs.stat(file, (err, st) => {
      if (!err && st.isDirectory()) file = path.join(file, 'index.html');
      fs.readFile(file, (err2, buf) => {
        if (err2) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(buf);
      });
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function findBrowser() {
  const c = [process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  return c.find(p => { try { return fs.existsSync(p); } catch (_) { return false; } });
}

/* =====================================================================
   In-page code. Runs inside the browser tab; must be self-contained.
   phase 'fold' : item 7 only, at scroll position 0, before anything moves.
   phase 'full' : items 1-6 and 8-11.
   ===================================================================== */
function inPage(cfg, phase) {
  const T = cfg.tokens;
  // the configured viewport, not window.innerWidth: a phone browser zooms out when content overflows
  const vw = cfg.viewport.width, vh = cfg.viewport.height;
  const out = {};
  const flag = (id, message, selector) => {
    (out[id] = out[id] || { flags: [], notes: [] }).flags.push(selector ? { message, selector } : { message });
  };
  const note = (id, message) => { (out[id] = out[id] || { flags: [], notes: [] }).notes.push(message); };
  for (const id of cfg.ids) out[id] = { flags: [], notes: [] };

  /* ----- helpers ----- */
  const csCache = new WeakMap();
  const cs = el => { let s = csCache.get(el); if (!s) { s = getComputedStyle(el); csCache.set(el, s); } return s; };

  function parseColor(str) {
    if (!str) return null;
    str = String(str).trim();
    if (str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    let m = str.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const n = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
      if (n.length < 3 || n.some(isNaN)) return null;
      return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 };
    }
    m = str.match(/^color\(srgb\s+([^)]+)\)$/);
    if (m) {
      const n = m[1].split(/[\s\/]+/).filter(Boolean).map(parseFloat);
      if (n.length < 3 || n.some(isNaN)) return null;
      return { r: n[0] * 255, g: n[1] * 255, b: n[2] * 255, a: n.length > 3 ? n[3] : 1 };
    }
    return null;
  }
  const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const show = c => (c.a < 0.995 ? hex(c) + ' at ' + Math.round(c.a * 100) + '%' : hex(c));
  const near = (c, d, tol) => Math.abs(c.r - d.r) <= tol && Math.abs(c.g - d.g) <= tol && Math.abs(c.b - d.b) <= tol;
  function colorsIn(str) {
    const res = [];
    const re = /rgba?\([^)]+\)|color\(srgb[^)]+\)/g; let m;
    while ((m = re.exec(str))) { const c = parseColor(m[0]); if (c) res.push(c); }
    return res;
  }

  const opCache = new WeakMap();
  function cumOpacity(el) {
    if (!el || el.nodeType !== 1) return 1;
    if (opCache.has(el)) return opCache.get(el);
    const v = (parseFloat(cs(el).opacity) || 0) * cumOpacity(el.parentElement);
    opCache.set(el, v); return v;
  }
  const visCache = new WeakMap();
  function visible(el) {
    if (!el || el.nodeType !== 1) return false;
    if (visCache.has(el)) return visCache.get(el);
    let v = true;
    const s = cs(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') v = false;
    else if (cumOpacity(el) < 0.05) v = false;
    else {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) v = el.getClientRects().length > 0 && s.display === 'contents';
      else {
        const dw = Math.max(document.documentElement.scrollWidth, vw);
        const left = r.left + window.scrollX, top = r.top + window.scrollY;
        if (left + r.width <= 0 || top + r.height <= 0 || left >= dw + 4000) v = false;
      }
    }
    if (v && el.parentElement && el.parentElement !== document.documentElement) {
      // an ancestor with display:none gives empty rects already; visibility is inherited
    }
    visCache.set(el, v); return v;
  }
  function sel(el) {
    const parts = []; let e = el;
    for (let i = 0; i < 3 && e && e.nodeType === 1 && e !== document.documentElement; i++) {
      let s = e.tagName.toLowerCase();
      if (e.id) s += '#' + e.id;
      else if (e.classList && e.classList.length) s += '.' + Array.from(e.classList).slice(0, 2).join('.');
      parts.unshift(s); e = e.parentElement;
    }
    return parts.join(' > ');
  }
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const clip = (s, n) => { s = norm(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  function resolveLen(v) {
    if (typeof v === 'number') return v;
    if (v && typeof v === 'object') {
      const mid = v.vw * vw / 100;
      return Math.min(Math.max(v.min, mid), v.max) + (v.add || 0);
    }
    v = String(v).trim();
    let m = v.match(/^clamp\(\s*([\d.]+)px\s*,\s*([\d.]+)vw\s*,\s*([\d.]+)px\s*\)$/);
    if (m) return Math.min(Math.max(+m[1], +m[2] * vw / 100), +m[3]);
    m = v.match(/^([\d.]+)px$/); if (m) return +m[1];
    return NaN;
  }
  const matches = (el, selector) => { try { return !!selector && el.matches(selector); } catch (_) { return false; } };
  const closest = (el, selector) => { try { return selector ? el.closest(selector) : null; } catch (_) { return null; } };
  const aquaTok = parseColor('rgb(' + parseInt(T.colors.aqua.slice(1, 3), 16) + ',' + parseInt(T.colors.aqua.slice(3, 5), 16) + ',' + parseInt(T.colors.aqua.slice(5, 7), 16) + ')');
  const whiteTok = parseColor('rgb(' + parseInt(T.colors.white.slice(1, 3), 16) + ',' + parseInt(T.colors.white.slice(3, 5), 16) + ',' + parseInt(T.colors.white.slice(5, 7), 16) + ')');

  /* ===== item 7: one clear call to action above the fold ===== */
  if (phase === 'fold') {
    const found = [];
    for (const el of document.querySelectorAll('a, button, [role="button"], input[type="submit"], input[type="button"]')) {
      if (!visible(el)) continue;
      const bg = parseColor(cs(el).backgroundColor);
      if (!bg || bg.a < 0.9 || !near(bg, aquaTok, cfg.colorTolerance)) continue;
      const label = norm(el.innerText || el.value || '');
      if (label.length < 2) continue; // icon-only round buttons are not a call to action
      const r = el.getBoundingClientRect();
      const iw = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
      const ih = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (iw * ih < 0.75 * r.width * r.height) continue; // not in the first viewport
      const top = document.elementFromPoint(Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), Math.min(vh - 1, Math.max(0, r.top + r.height / 2)));
      if (top && top !== el && !el.contains(top) && !top.contains(el)) continue; // covered
      const href = el.getAttribute('href') || '';
      let action;
      if (matches(el, T.bookingSelector)) action = 'book';
      else if (href === T.phoneHref) action = 'call';
      else if (href === T.smsHref) action = 'text';
      else if (href) action = 'link ' + href;
      else action = 'button "' + label + '"';
      found.push({ action, label, selector: sel(el) });
    }
    const actions = Array.from(new Set(found.map(f => f.action)));
    if (found.length === 0) flag(7, 'no primary call to action (solid aqua button with a label) in the first ' + vw + ' × ' + vh + ' viewport');
    else if (actions.length > 1) flag(7, actions.length + ' competing primary calls to action in the first viewport: ' + found.map(f => '"' + f.label + '" (' + f.action + ')').join(', '), found[0].selector);
    else note(7, 'primary call to action: ' + found.map(f => '"' + f.label + '"').join(', ') + ' (' + actions[0] + ')');
    return out;
  }

  /* ===== shared: every visible element that directly holds text ===== */
  const SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, OPTION: 1, TEXTAREA: 1, SELECT: 1, TITLE: 1 };
  const textEls = []; // {el, text, node}
  const textMap = new Map();
  {
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      if (!/\S/.test(n.nodeValue)) continue;
      const p = n.parentElement;
      if (!p || SKIP_TAGS[p.tagName] || closest(p, 'svg defs, select, template')) continue;
      if (!visible(p)) continue;
      // every ancestor must be rendered too
      let a = p.parentElement, ok = true;
      while (a && a !== document.documentElement) { const s = cs(a); if (s.display === 'none') { ok = false; break; } a = a.parentElement; }
      if (!ok || cs(p).visibility === 'hidden') continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const rr = range.getBoundingClientRect();
      if (rr.width < 2 || rr.height < 2) continue;
      let rec = textMap.get(p);
      if (!rec) { rec = { el: p, text: '', node: n }; textMap.set(p, rec); textEls.push(rec); }
      rec.text += (rec.text ? ' ' : '') + norm(n.nodeValue);
    }
  }
  const textRect = rec => { const r = document.createRange(); r.selectNodeContents(rec.node); const rects = r.getClientRects(); return rects.length ? rects[0] : r.getBoundingClientRect(); };
  const fullTextRect = rec => { const r = document.createRange(); r.selectNodeContents(rec.node); return r.getBoundingClientRect(); };

  /* ===== item 1: colours ===== */
  if (out[1]) {
    const offenders = new Map();
    const check = (c, usage, el, pseudo) => {
      if (!c || c.a <= 0.01) return;
      const hit = cfg.allowed.find(a => near(c, a, cfg.colorTolerance) && (a.opaque || c.a < 0.995));
      if (hit) return;
      const key = show(c);
      let o = offenders.get(key);
      if (!o) { o = { color: key, usages: {}, count: 0, selector: sel(el) + (pseudo || '') }; offenders.set(key, o); }
      o.count++; o.usages[usage] = (o.usages[usage] || 0) + 1;
    };
    const boxColors = (s, el, pseudo, hasText) => {
      if (hasText) check(parseColor(s.color), 'text', el, pseudo);
      check(parseColor(s.backgroundColor), 'background', el, pseudo);
      for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
        if (parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none' && s['border' + side + 'Style'] !== 'hidden') {
          check(parseColor(s['border' + side + 'Color']), 'border', el, pseudo);
        }
      }
      const bi = s.backgroundImage;
      if (bi && bi.indexOf('gradient') >= 0) for (const c of colorsIn(bi)) check(c, 'gradient', el, pseudo);
    };
    // a single straight segment has no area, so its fill (black by default) paints nothing
    const noFillArea = el => {
      const t = el.tagName.toLowerCase();
      const nums = v => (String(v || '').match(/-?[\d.]+/g) || []).length;
      if (t === 'line') return true;
      if (t === 'path') { const d = (el.getAttribute('d') || '').trim(); return /^[Mm][^A-Za-z]*[LlHhVv][^A-Za-z]*$/.test(d) && nums(d) <= 4; }
      if (t === 'polyline') return nums(el.getAttribute('points')) <= 4;
      return false;
    };
    const SHAPES = { path: 1, circle: 1, rect: 1, line: 1, polyline: 1, polygon: 1, ellipse: 1, text: 1, tspan: 1 };
    const all = [document.body].concat(Array.from(document.body.querySelectorAll('*')));
    for (const el of all) {
      if (SKIP_TAGS[el.tagName] || !visible(el)) continue;
      const s = cs(el);
      if (el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg') {
        if (SHAPES[el.tagName.toLowerCase()]) {
          if (s.fill && s.fill.indexOf('url(') < 0 && s.fill !== 'none' && !noFillArea(el)) { const c = parseColor(s.fill); if (c) { c.a *= parseFloat(s.fillOpacity) || 0; check(c, 'svg fill', el); } }
          if (s.stroke && s.stroke.indexOf('url(') < 0 && s.stroke !== 'none' && parseFloat(s.strokeWidth) > 0) { const c = parseColor(s.stroke); if (c) { c.a *= parseFloat(s.strokeOpacity) || 0; check(c, 'svg stroke', el); } }
        }
        continue;
      }
      boxColors(s, el, '', textMap.has(el));
      for (const pseudo of ['::before', '::after']) {
        const ps = getComputedStyle(el, pseudo);
        if (!ps.content || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') continue;
        boxColors(ps, el, pseudo, /[^"'\s]/.test(ps.content.replace(/^["']|["']$/g, '')));
      }
    }
    for (const o of offenders.values()) {
      const u = Object.keys(o.usages).map(k => k + ' ×' + o.usages[k]).join(', ');
      flag(1, 'colour ' + o.color + ' is not in the brief (' + u + ')', o.selector);
    }
  }

  /* ===== item 2: fonts ===== */
  if (out[2]) {
    const first = s => norm((s.fontFamily || '').split(',')[0]).replace(/^["']|["']$/g, '');
    const H = T.fonts.heading, B = T.fonts.body;
    const headSel = (T.headingSelectors || []).join(','), exSel = (T.headingSelectorExceptions || []).join(','),
      serifSel = (T.serifNonHeadingSelectors || []).join(',');
    const seen = new Map();
    for (const rec of textEls) {
      const el = rec.el, fam = first(cs(el));
      let expect, role;
      if (exSel && closest(el, exSel)) { expect = [B]; role = 'body'; }
      else if (headSel && closest(el, headSel)) { expect = [H]; role = 'heading'; }
      else if (serifSel && closest(el, serifSel)) { expect = [H, B]; role = 'serif label'; }
      else { expect = [B]; role = 'body'; }
      if (expect.some(f => f.toLowerCase() === fam.toLowerCase())) continue;
      const key = role + '|' + fam + '|' + sel(el);
      if (seen.has(key)) { seen.get(key).n++; continue; }
      seen.set(key, { n: 1, role, fam, selector: sel(el), text: clip(rec.text, 40) });
    }
    for (const v of seen.values()) flag(2, v.role + ' text is set in "' + v.fam + '", brief says ' + (v.role === 'heading' ? H : B) + (v.n > 1 ? ' (×' + v.n + ')' : '') + ': "' + v.text + '"', v.selector);

    // the type scale: size and weight of each recorded role
    const seenScale = new Set();
    for (const [name, sc] of Object.entries(T.typeScale || {})) {
      let els; try { els = document.querySelectorAll(sc.selector); } catch (_) { continue; }
      const want = resolveLen(sc.size);
      for (const el of els) {
        if (!visible(el) || !norm(el.textContent)) continue;
        const s = cs(el), got = parseFloat(s.fontSize), w = parseInt(s.fontWeight, 10);
        const bad = [];
        if (!isNaN(want) && Math.abs(got - want) > 0.6) bad.push('size ' + (+got.toFixed(2)) + 'px, scale says ' + (+want.toFixed(2)) + 'px');
        if (sc.weight && w !== sc.weight) bad.push('weight ' + w + ', scale says ' + sc.weight);
        if (!bad.length) continue;
        const key = name + '|' + bad.join(';') + '|' + sel(el);
        if (seenScale.has(key)) continue; seenScale.add(key);
        flag(2, 'type scale "' + name + '" (' + sc.selector + '): ' + bad.join('; ') + ': "' + clip(el.textContent, 40) + '"', sel(el));
      }
    }

    // are the web fonts really there?
    const loaded = fam => Array.from(document.fonts).some(f => f.family.replace(/["']/g, '') === fam && f.status === 'loaded');
    const linked = fam => Array.from(document.querySelectorAll('link[rel~="stylesheet"][href]')).some(l => l.href.indexOf('family=') >= 0 && decodeURIComponent(l.href).replace(/\+/g, ' ').indexOf(fam) >= 0)
      || Array.from(document.fonts).some(f => f.family.replace(/["']/g, '') === fam);
    for (const fam of [H, B]) {
      if (loaded(fam)) continue;
      if (linked(fam)) note(2, fam + ' is linked but did not load (offline?): item 2 was decided from the declared font-family stack, not the rendered font');
      else flag(2, fam + ' is named in the brief but the page neither links nor loads it');
    }
  }

  /* ===== item 4: clipped or overflowing text (measured before any scrolling in this phase) ===== */
  if (out[4]) {
    const docW = document.documentElement.scrollWidth;
    if (docW > vw + 1) flag(4, 'page scrolls sideways: content is ' + docW + 'px wide in a ' + vw + 'px viewport');
    const bodyW = document.body.scrollWidth;
    if (docW <= vw + 1 && bodyW > vw + 1 && /hidden|clip/.test(cs(document.body).overflowX + cs(document.documentElement).overflowX)) {
      note(4, 'body content is ' + bodyW + 'px wide and cut off by overflow-x:hidden; text past the edge is flagged below if any');
    }
    const seen = new Set();
    const isFixed = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) if (cs(e).position === 'fixed') return true; return false; };
    for (const rec of textEls) {
      const el = rec.el, r = fullTextRect(rec), fs = parseFloat(cs(el).fontSize) || 16;
      const sx = isFixed(el) ? 0 : window.scrollX;
      // (a) past the viewport edge
      let scrollsX = false;
      for (let a = el; a && a !== document.body; a = a.parentElement) { const o = cs(a).overflowX; if (o === 'auto' || o === 'scroll') { scrollsX = true; break; } }
      if (!scrollsX) {
        const L = r.left + sx, R = r.right + sx;
        if ((L < vw && R > vw + 1) || (L < -1 && R > 0)) {
          const k = 'vp|' + sel(el);
          if (!seen.has(k)) { seen.add(k); flag(4, 'text runs past the ' + vw + 'px viewport edge (' + Math.round(L) + ' to ' + Math.round(R) + 'px): "' + clip(rec.text, 40) + '"', sel(el)); }
        }
      }
      // (b) cut off by a clipping ancestor
      for (let a = el; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
        const s = cs(a);
        const ox = s.overflowX, oy = s.overflowY;
        if (ox === 'auto' || ox === 'scroll' || oy === 'auto' || oy === 'scroll') break;
        const cx = ox === 'hidden' || ox === 'clip', cy = oy === 'hidden' || oy === 'clip';
        if (!cx && !cy) continue;
        const b = a.getBoundingClientRect();
        const box = { left: b.left + a.clientLeft, top: b.top + a.clientTop, right: b.left + a.clientLeft + a.clientWidth, bottom: b.top + a.clientTop + a.clientHeight };
        let why = '';
        if (cx && (r.right > box.right + 2 || r.left < box.left - 2)) why = 'sideways by ' + Math.round(Math.max(r.right - box.right, box.left - r.left)) + 'px';
        else if (cy && (r.bottom > box.bottom + fs * 0.3 || r.top < box.top - fs * 0.3)) why = 'vertically by ' + Math.round(Math.max(r.bottom - box.bottom, box.top - r.top)) + 'px';
        if (why) {
          const k = 'clip|' + sel(el);
          if (!seen.has(k)) { seen.add(k); flag(4, 'text is cut off ' + why + ' by ' + sel(a) + ' (overflow hidden): "' + clip(rec.text, 40) + '"', sel(el)); }
          break;
        }
      }
      // (c) the element itself holds more than it shows
      const s = cs(el);
      if ((s.overflowX === 'hidden' || s.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
        const k = 'clip|' + sel(el);
        if (!seen.has(k)) { seen.add(k); flag(4, 'text is cut off: scrollWidth ' + el.scrollWidth + 'px in a ' + el.clientWidth + 'px box with overflow hidden: "' + clip(rec.text, 40) + '"', sel(el)); }
      }
    }
  }

  /* ===== item 5: logo ===== */
  if (out[5]) {
    const apos = s => String(s == null ? '' : s).replace(/[\u2018\u2019\u02bc]/g, "'");
    const fileOf = img => { try { return new URL(img.currentSrc || img.src, location.href).pathname; } catch (_) { return ''; } };
    const claimed = new Set();
    for (const pl of cfg.logoPlacements) {
      const spec = T.logo[pl.file];
      let imgs; try { imgs = Array.from(document.querySelectorAll(pl.container + ' img')); } catch (_) { imgs = []; }
      imgs.forEach(i => claimed.add(i));
      const shown = imgs.filter(visible);
      if (!shown.length) { if (pl.required) flag(5, 'no visible logo image in ' + pl.container + ' (brief: ' + spec.src + ')'); continue; }
      for (const img of shown) {
        const where = sel(img);
        if (!fileOf(img).endsWith('/' + spec.src)) flag(5, pl.container + ' image is ' + (img.getAttribute('src') || '(none)') + ', brief says ' + spec.src, where);
        if (!img.complete || !img.naturalWidth) { flag(5, pl.container + ' image did not load: ' + (img.getAttribute('src') || ''), where); continue; }
        if (img.naturalWidth !== spec.width || img.naturalHeight !== spec.height) flag(5, pl.container + ' image file is ' + img.naturalWidth + ' × ' + img.naturalHeight + ', brief says ' + spec.width + ' × ' + spec.height, where);
        const wantAlt = pl.alt !== undefined ? pl.alt : spec.alt;
        if (apos(img.getAttribute('alt')) !== apos(wantAlt) || img.getAttribute('alt') === null) flag(5, pl.container + ' image alt is ' + JSON.stringify(img.getAttribute('alt')) + ', brief says ' + JSON.stringify(wantAlt), where);
        const r = img.getBoundingClientRect();
        if (Math.abs(r.width - pl.rendered[0]) > cfg.logoSizeTolerance || Math.abs(r.height - pl.rendered[1]) > cfg.logoSizeTolerance) {
          flag(5, pl.container + ' image renders at ' + (+r.width.toFixed(1)) + ' × ' + (+r.height.toFixed(1)) + 'px, brief says ' + pl.rendered[0] + ' × ' + pl.rendered[1] + 'px', where);
        }
        if (pl.whiteTile) {
          const tile = closest(img, pl.container);
          const bg = tile ? parseColor(cs(tile).backgroundColor) : null;
          if (!bg || bg.a < 0.99 || !near(bg, whiteTok, cfg.colorTolerance)) flag(5, pl.container + ' is not a ' + T.colors.white + ' tile (background ' + (bg ? show(bg) : 'none') + '); the logo is dark artwork', where);
        }
      }
    }
    // any other use of a logo file
    const logoFiles = Object.values(T.logo).map(l => '/' + l.src);
    for (const img of document.querySelectorAll('img')) {
      if (claimed.has(img) || !visible(img)) continue;
      const f = fileOf(img);
      if (logoFiles.some(l => f.endsWith(l))) flag(5, 'logo image ' + (img.getAttribute('src') || '') + ' is used in a place the brief does not record', sel(img));
    }
  }

  /* ===== item 6: spacing ===== */
  if (out[6]) {
    const tol = cfg.spacing.tolerance;
    const gutter = resolveLen(T.layout.gutter);
    const val = v => (v === '$sectionPadding' ? resolveLen(T.layout.sectionPadding) : resolveLen(v));
    const seen = new Set();
    const once = (msg, el) => { const k = msg + '|' + sel(el); if (seen.has(k)) return; seen.add(k); flag(6, msg, sel(el)); };
    let containers = 0;
    for (const el of document.querySelectorAll(cfg.spacing.container)) {
      if (!visible(el)) continue; containers++;
      const s = cs(el), pl = parseFloat(s.paddingLeft), pr = parseFloat(s.paddingRight);
      if (Math.abs(pl - gutter) > tol || Math.abs(pr - gutter) > tol) once('container gutter is ' + (+pl.toFixed(1)) + ' / ' + (+pr.toFixed(1)) + 'px, brief says ' + (+gutter.toFixed(1)) + 'px at ' + vw + 'px', el);
      if (el.getBoundingClientRect().width > T.layout.maxWidth + tol) once('container is ' + Math.round(el.getBoundingClientRect().width) + 'px wide, brief max is ' + T.layout.maxWidth + 'px', el);
    }
    if (!containers) flag(6, 'no ' + cfg.spacing.container + ' container on the page, so no content sits on the brief gutter');
    for (const g of cfg.spacing.gutterAlso) {
      for (const el of document.querySelectorAll(g)) {
        if (!visible(el)) continue;
        const s = cs(el), pl = parseFloat(s.paddingLeft), pr = parseFloat(s.paddingRight);
        if (Math.abs(pl - gutter) > tol || Math.abs(pr - gutter) > tol) once(g + ' side padding is ' + (+pl.toFixed(1)) + ' / ' + (+pr.toFixed(1)) + 'px, brief says ' + (+gutter.toFixed(1)) + 'px at ' + vw + 'px', el);
      }
    }
    const ruled = new Set();
    for (const b of cfg.spacing.blocks) {
      let els; try { els = document.querySelectorAll(b.selector); } catch (_) { continue; }
      for (const el of els) {
        ruled.add(el);
        if (!visible(el)) continue;
        const s = cs(el), pt = parseFloat(s.paddingTop), pb = parseFloat(s.paddingBottom);
        const tops = b.top.map(val), bots = b.bottom.map(val);
        if (!tops.some(t => Math.abs(pt - t) <= tol)) once(b.selector + ' top padding is ' + (+pt.toFixed(1)) + 'px, brief says ' + tops.map(t => +t.toFixed(1)).join(' or ') + 'px at ' + vw + 'px', el);
        if (!bots.some(t => Math.abs(pb - t) <= tol)) once(b.selector + ' bottom padding is ' + (+pb.toFixed(1)) + 'px, brief says ' + bots.map(t => +t.toFixed(1)).join(' or ') + 'px at ' + vw + 'px', el);
      }
    }
    for (const el of document.querySelectorAll('section')) {
      if (ruled.has(el) || !visible(el)) continue;
      if (cfg.spacing.sectionNoPadding.some(q => matches(el, q))) continue;
      if (closest(el.parentElement, 'section')) continue; // nested, not a page band
      const s = cs(el);
      once('section is not one of the brief\'s bands (.sec, .cta-band, .svc-hero, .svc-band): padding ' + (+parseFloat(s.paddingTop).toFixed(1)) + ' / ' + (+parseFloat(s.paddingBottom).toFixed(1)) + 'px', el);
    }
  }

  /* ===== text units for items 8-11 ===== */
  const units = []; // {text, el}
  const joinedOf = new Map(); // element -> the text of its direct text-holding children (and its own), joined
  {
    const seen = new Set();
    const push = (text, el, joined) => { text = norm(text); if (!text || seen.has(text)) return; seen.add(text); units.push({ text, el, joined: !!joined }); };
    const byParent = new Map();
    for (const rec of textEls) {
      push(rec.text, rec.el);
      const p = rec.el.parentElement;
      if (p && p !== document.documentElement) { if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(rec); }
    }
    // one level up, so "15" + "Years on the tools" in sibling elements read as one line
    for (const [p, recs] of byParent) {
      const own = textMap.get(p);
      const parts = Array.from(new Set(recs.concat(own ? [own] : [])));
      parts.sort((a, b) => (a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      const joined = parts.map(r => r.text).join(' ');
      joinedOf.set(p, norm(joined));
      if (joined.length <= 200) push(joined, p, true);
    }
  }
  const headUnits = [];
  {
    const add = (label, v) => { v = norm(v); if (v) headUnits.push({ label, text: v }); };
    add('<title>', document.title);
    for (const m of document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"]')) add('<meta ' + (m.getAttribute('name') || m.getAttribute('property')) + '>', m.getAttribute('content'));
  }
  const attrUnits = [];
  for (const el of document.body.querySelectorAll('[alt], [title], [placeholder], [aria-label]')) {
    for (const a of ['alt', 'title', 'placeholder', 'aria-label']) { const v = norm(el.getAttribute(a)); if (v) attrUnits.push({ label: a + ' attribute', text: v, el }); }
  }

  /* ===== item 8: phone ===== */
  if (out[8]) {
    const disp = T.phoneDisplay, href = T.phoneHref;
    const re = /(?:\+?1[\s.\-]?)?\(?\b\d{3}\)?[\s.\-]{0,2}\d{3}[\s.\-]{1,2}\d{4}\b/g;
    let good = 0; const seen = new Set();
    for (const rec of textEls) {
      const t = rec.text; let m; re.lastIndex = 0;
      while ((m = re.exec(t))) {
        const shown = m[0];
        if (shown !== disp) { const k = 'fmt|' + shown; if (!seen.has(k)) { seen.add(k); flag(8, 'phone is written "' + shown + '", must be "' + disp + '"', sel(rec.el)); } continue; }
        const a = rec.el.closest('a[href]');
        const h = a ? a.getAttribute('href') : null;
        if (h === href) good++;
        else if (h === T.smsHref) { /* the text line, recorded in the brief */ }
        else { const k = 'link|' + sel(rec.el) + '|' + h; if (!seen.has(k)) { seen.add(k); flag(8, '"' + disp + '" is shown but ' + (h ? 'linked to "' + h + '"' : 'not a link') + '; must link to ' + href + ': "' + clip(t, 40) + '"', sel(rec.el)); } }
      }
    }
    for (const a of document.querySelectorAll('a[href^="tel:"]')) {
      const h = a.getAttribute('href');
      if (h !== href) { const k = 'href|' + h; if (!seen.has(k)) { seen.add(k); flag(8, 'tel link is "' + h + '", must be "' + href + '"', sel(a)); } }
    }
    if (!good) flag(8, '"' + disp + '" linked to ' + href + ' is not visible anywhere on the page at ' + vw + 'px');
  }

  /* ===== item 9: licence ===== */
  if (out[9]) {
    const lic = norm(T.license), num = T.licenseNumber;
    if (!units.some(u => u.text.indexOf(lic) >= 0)) flag(9, 'the line "' + lic + '" is not visible on the page at ' + vw + 'px');
    const re = /\blic(?:ense|ence)?\.?\s*(?:no\.?|number|#)?\s*:?\s*#?\s*(\d{5,9})\b/gi; const seen = new Set();
    for (const u of units) { let m; re.lastIndex = 0; while ((m = re.exec(u.text))) if (m[1] !== num && !seen.has(m[1])) { seen.add(m[1]); flag(9, 'a different licence number is shown: "' + m[0] + '" (confirmed number is ' + num + ')', sel(u.el)); } }
  }

  /* ===== item 10: placeholder text ===== */
  if (out[10]) {
    const pats = [
      ['lorem ipsum', /lorem\s+ipsum|dolor\s+sit\s+amet/i],
      ['TODO', /\bTODO\b/],
      ['TBD', /\bTBD\b/],
      ['[BRACKETS]', /\[[A-Z][A-Z0-9 _\-\/,.'’&]{1,60}\]/],
      ['{{token}}', /\{\{[^{}]*\}\}/],
      ['"your text here"', /\b(?:your|insert|add)\s+(?:text|copy|content|headline|heading|title|tagline|name|logo|description)\s+here\b/i]
    ];
    const seen = new Set();
    const scan = (text, where, el) => {
      for (const [name, re] of pats) {
        const m = text.match(re); if (!m) continue;
        const k = name + '|' + m[0] + '|' + where; if (seen.has(k)) continue; seen.add(k);
        flag(10, 'placeholder ' + name + ' in ' + where + ': "' + clip(text, 60) + '"', el ? sel(el) : undefined);
      }
    };
    for (const rec of textEls) scan(rec.text, 'page text', rec.el);
    for (const u of headUnits) scan(u.text, u.label);
    for (const u of attrUnits) scan(u.text, u.label, u.el);
  }

  /* ===== item 11: invented figures ===== */
  if (out[11]) {
    const pats = [
      ['years in business', /\b\d{1,3}\s*\+\s*(?:years?|yrs?)\b|\b\d{1,3}\s*(?:years?|yrs?)\s+(?:of\s+(?:experience|service|plumbing|work)|in\s+(?:business|the\s+(?:trade|business|industry)|plumbing)|on\s+the\s+tools|serving|experience|combined|strong)|\b(?:over|more\s+than|nearly|almost)\s+\d{1,3}\s+(?:years?|yrs?)\b|\b(?:since|est\.?|established(?:\s+in)?|founded(?:\s+in)?)\s+(?:19|20)\d\d\b/i],
      ['award', /\baward(?:s|[- ]winning)?\b|\b(?:voted|rated|ranked)\s+(?:#\s?1|number\s+one|best|top)\b|#\s?1\b|\btop[- ]rated\b|\bbest\s+of\s+(?:19|20)\d\d\b/i],
      ['team size', /\b(?:team|crew|staff|fleet)\s+of\s+\d+\b|\b\d+\s*\+?\s+(?:licensed\s+|certified\s+|full[- ]time\s+)?(?:plumbers|technicians|techs|employees|trucks|vans|crews|team\s+members)\b/i],
      ['response time', /\b24\s*\/\s*7\b|\b\d+\s*[- ]?\s*(?:minutes?|mins?|hours?|hrs?)\b|\bwithin\s+(?:an|one|two|the)\s+hour\b/i],
      ['price', /[$€£]\s?\d[\d,.]*|\b\d+\s?(?:dollars|usd)\b|\b\d+\s?%\s?off\b/i],
      ['rating or review', /\b[1-5](?:\.\d)?\s*(?:\/\s*5\b|out\s+of\s+(?:5|five)\b|[- ]?stars?\b)|★|\b\d[\d,.]*\s*[k+]?\s*\+?\s*(?:reviews?|ratings?|testimonials?|(?:happy\s+|satisfied\s+)?(?:customers?|clients?|homeowners?)|jobs|projects|homes|installs?|installations)\b/i],
      ['percentage', /\b\d+(?:\.\d+)?\s?%/]
    ];
    // confirmed strings are removed before the patterns run
    const confirmed = [T.phoneDisplay, T.license, T.licenseNumber, T.nap && T.nap.street, T.nap && T.nap.cityStateZip].filter(Boolean);
    const strip = t => { for (const c of confirmed) t = t.split(c).join(' '); return t; };
    // permitted wording (permitted-wording.json): an exact string in a recorded place, nothing wider
    const globOk = (pat, p) => new RegExp('^' + String(pat).split('*').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$').test(p);
    const permitted = (cfg.permitted || []).filter(e => e.pages.some(g => globOk(g, cfg.page || '')));
    const noted = new Set();
    const allow = (e, where) => { if (!noted.has(e.id)) { noted.add(e.id); note(11, 'permitted wording "' + e.string + '" in ' + where + ' (permitted-wording.json: ' + e.id + ') is not counted as a figure'); } return true; };
    const permitEl = rec => { // one element's whole text
      const t = norm(rec.text);
      for (const e of permitted) {
        if (e.in !== 'page text' || t !== e.string) continue;
        if (e.context && joinedOf.get(rec.el.parentElement) !== e.context) continue;
        return allow(e, 'page text');
      }
      return false;
    };
    const permitJoined = u => { // a parent's children read together
      for (const e of permitted) {
        if (e.in !== 'page text') continue;
        if (e.context ? u.text === e.context : u.text === e.string) return allow(e, 'page text');
      }
      return false;
    };
    const permitHead = u => { // returns the text still to be checked
      if (u.label !== '<meta og:description>') return u.text;
      for (const e of permitted) {
        if (e.in !== 'og:description' || u.text.indexOf(e.string) !== 0) continue;
        if (/[A-Za-z0-9]/.test(u.text.charAt(e.string.length))) continue;
        allow(e, u.label);
        return u.text.slice(e.string.length);
      }
      return u.text;
    };
    const seen = new Set(), found = new Set();
    const scan = (text, where, el, joined, rest) => {
      const t = strip(rest === undefined ? text : rest);
      for (const [name, re] of pats) {
        const m = t.match(re); if (!m) continue;
        const hit = name + '|' + norm(m[0]).toLowerCase();
        if (joined && found.has(hit)) continue; // already reported on the element itself
        found.add(hit);
        const k = hit + '|' + clip(text, 60); if (seen.has(k)) continue; seen.add(k);
        flag(11, name + ' figure "' + norm(m[0]) + '" in ' + where + ': "' + clip(text, 70) + '"', el ? sel(el) : undefined);
      }
    };
    // every element, not the de-duplicated units: the same words can be permitted in one place and not in another
    for (const rec of textEls) if (!permitEl(rec)) scan(rec.text, 'page text', rec.el);
    for (const u of units.filter(x => x.joined)) if (!permitJoined(u)) scan(u.text, 'page text', u.el, true);
    for (const u of headUnits) scan(u.text, u.label, undefined, false, permitHead(u));
  }

  /* ===== item 3: contrast (last, because it scrolls) ===== */
  if (out[3]) {
    const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
    const MEDIA = { CANVAS: 1, IMG: 1, VIDEO: 1, PICTURE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1 };
    const mediaEls = Array.from(document.querySelectorAll('canvas, img, video, iframe, object, embed')).filter(visible);
    const fixedOf = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) if (cs(e).position === 'fixed') return true; return false; };

    function backgroundFor(el, x, y) {
      // paint stack under the point: the element's own ancestors first, then whatever lies beneath
      const stack = document.elementsFromPoint(x, y);
      const chain = []; let joinAt = -1;
      for (let e = el; e; e = e.parentElement) { const i = stack.indexOf(e); if (i >= 0) { joinAt = i; break; } chain.push(e); }
      const layersEls = joinAt >= 0 ? chain.concat(stack.slice(joinAt)) : chain;
      const layers = []; let opaqueEl = null, unmeasurable = '';
      for (const L of layersEls) {
        if (L !== el && !L.contains(el) && (MEDIA[L.tagName] || L.tagName.toLowerCase() === 'svg')) { unmeasurable = 'over ' + L.tagName.toLowerCase(); break; }
        const s = cs(L), op = cumOpacity(L);
        const bi = s.backgroundImage || '';
        if (bi.indexOf('url(') >= 0) { unmeasurable = 'over a background image'; break; }
        const bg = parseColor(s.backgroundColor);
        let stops = null;
        if (bi.indexOf('gradient') >= 0) stops = colorsIn(bi).map(c => ({ r: c.r, g: c.g, b: c.b, a: c.a * op }));
        const layer = { color: bg && bg.a > 0 ? { r: bg.r, g: bg.g, b: bg.b, a: bg.a * op } : null, stops };
        if (layer.color || (stops && stops.length)) layers.push(layer);
        const solid = (layer.color && layer.color.a >= 0.995) || (stops && stops.length && stops.every(c => c.a >= 0.995));
        if (solid) { opaqueEl = L; break; }
      }
      if (!unmeasurable) {
        // media that does not take pointer events is missing from the stack: check by position
        for (const m of mediaEls) {
          if (m === el || m.contains(el) || el.contains(m)) continue;
          const r = m.getBoundingClientRect();
          if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
          if (!opaqueEl || opaqueEl.contains(m)) { unmeasurable = 'over ' + m.tagName.toLowerCase(); break; }
        }
      }
      if (unmeasurable) return { unmeasurable };
      let cands = [{ r: 255, g: 255, b: 255, a: 1 }];
      for (let i = layers.length - 1; i >= 0; i--) {
        const L = layers[i];
        if (L.color) cands = cands.map(c => over(L.color, c));
        if (L.stops && L.stops.length) {
          const next = [];
          for (const c of cands) for (const st of L.stops) next.push(over(st, c));
          const uniq = new Map(); for (const c of next) uniq.set(hex(c), c);
          cands = Array.from(uniq.values()).slice(0, 24);
        }
      }
      return { cands };
    }

    const prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    const failures = new Map(); let measured = 0, skipped = 0; const skippedWhy = {};
    const fixedRecs = textEls.filter(r => fixedOf(r.el)), flowRecs = textEls.filter(r => !fixedOf(r.el));
    const measure = rec => {
      const el = rec.el, s = cs(el);
      let r = textRect(rec);
      const x = Math.min(vw - 1, Math.max(0, r.left + Math.min(r.width / 2, 40))), y = r.top + r.height / 2;
      if (y < 0 || y > vh - 1 || r.left > vw - 1 || r.right < 0) { skipped++; skippedWhy['off screen'] = (skippedWhy['off screen'] || 0) + 1; return; }
      const fg = parseColor(s.color); if (!fg) return;
      const res = backgroundFor(el, x, y);
      if (res.unmeasurable) { skipped++; skippedWhy[res.unmeasurable] = (skippedWhy[res.unmeasurable] || 0) + 1; return; }
      measured++;
      const fga = { r: fg.r, g: fg.g, b: fg.b, a: fg.a * cumOpacity(el) };
      let worst = Infinity, worstBg = null;
      for (const c of res.cands) { const q = ratio(over(fga, c), c); if (q < worst) { worst = q; worstBg = c; } }
      const size = parseFloat(s.fontSize), weight = parseInt(s.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      if (worst + 0.005 >= need) return;
      const key = sel(el) + '|' + worst.toFixed(2);
      if (failures.has(key)) { failures.get(key).n++; return; }
      failures.set(key, { n: 1, ratio: worst, need, fg: show(fga), bg: hex(worstBg), size, selector: sel(el), text: clip(rec.text, 40) });
    };
    window.scrollTo(0, 0);
    fixedRecs.forEach(measure);
    for (const rec of flowRecs) {
      const r = textRect(rec);
      const target = Math.max(0, window.scrollY + r.top + r.height / 2 - vh / 2);
      if (Math.abs(target - window.scrollY) > 1) window.scrollTo(0, target);
      measure(rec);
    }
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = prev;
    for (const f of failures.values()) flag(3, 'contrast ' + f.ratio.toFixed(2) + ':1, needs ' + f.need + ':1 (' + f.fg + ' on ' + f.bg + ', ' + (+f.size.toFixed(1)) + 'px)' + (f.n > 1 ? ' ×' + f.n : '') + ': "' + f.text + '"', f.selector);
    out[3].measured = measured; out[3].notMeasurable = skipped;
    if (skipped) note(3, skipped + ' text element(s) not measurable (' + Object.keys(skippedWhy).map(k => k + ' ×' + skippedWhy[k]).join(', ') + '): neither passed nor failed');
  }

  return out;
}

/* =====================================================================
   Node side
   ===================================================================== */

const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);

async function auditOne(browser, base, rel, vp, cfg, shotFile) {
  const page = await browser.newPage();
  const result = { error: null, items: {} };
  try {
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile });
    page.setDefaultTimeout(30000);
    // instrumentation: motion is made instant from the first paint, so nothing is ever
    // measured half-way through a fade. A transition that has started cannot be shortened later.
    const STILL = '*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:.001s!important;animation-delay:0s!important}html{scroll-behavior:auto!important}';
    await page.evaluateOnNewDocument(css => {
      const add = () => { if (!document.documentElement || document.getElementById('__da_still')) return !!document.documentElement; const s = document.createElement('style'); s.id = '__da_still'; s.textContent = css; document.documentElement.appendChild(s); return true; };
      if (!add()) { const mo = new MutationObserver(() => { if (add()) mo.disconnect(); }); mo.observe(document, { childList: true }); }
    }, STILL);
    const settle = () => page.evaluate(() => { try { document.getAnimations().forEach(a => { try { a.finish(); } catch (_) {} }); } catch (_) {} }).catch(() => {});
    // A page that never finishes loading (WebGL hero, blocked CDN) is still audited.
    try { await page.goto(base + '/' + rel.split('/').map(encodeURIComponent).join('/'), { waitUntil: 'load', timeout: 25000 }); }
    catch (e) { if (!/timeout/i.test(String(e && e.message))) throw e; }
    await withTimeout(page.evaluate(() => document.fonts && document.fonts.ready.then(() => true)).catch(() => null), 6000, null);

    const sn = cfg.tokens.screenshotNotes || {};
    if (sn.loaderSelector) {
      await withTimeout(page.waitForFunction((s, c) => { const l = document.querySelector(s); return !l || l.classList.contains(c) || getComputedStyle(l).display === 'none'; },
        { timeout: (sn.loaderTimeoutMs || 2600) + 2500 }, sn.loaderSelector, sn.loaderDoneClass || 'done').catch(() => null), (sn.loaderTimeoutMs || 2600) + 3000, null);
    }
    await sleep(350);
    // reveal-on-enter content that is already in the first viewport counts as shown;
    // do not race the page's IntersectionObserver for it
    if (sn.revealSelector && sn.revealClass) {
      await page.evaluate((s, c, h) => document.querySelectorAll(s).forEach(el => { const r = el.getBoundingClientRect(); if (r.top < h && r.bottom > 0) el.classList.add(c); }),
        sn.revealSelector, sn.revealClass, vp.height).catch(() => {});
      await sleep(100);
    }
    await settle();

    const fold = await page.evaluate(inPage, Object.assign({}, cfg, { ids: [7], viewport: { width: vp.width, height: vp.height } }), 'fold');

    // scroll through once so scroll-triggered reveals and counters run, then return to the top
    await withTimeout(page.evaluate(async () => {
      const step = Math.max(200, Math.round(window.innerHeight * 0.7));
      // at each stop wait for two painted frames, so IntersectionObserver callbacks have run
      const frames = () => new Promise(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 500); });
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo(0, y); await frames(); await new Promise(r => setTimeout(r, 40)); }
      window.scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 150));
      window.scrollTo(0, 0);
    }).catch(() => null), 30000, null);
    if (sn.revealSelector && sn.revealClass) {
      await page.evaluate((s, c) => document.querySelectorAll(s).forEach(el => el.classList.add(c)), sn.revealSelector, sn.revealClass).catch(() => {});
    }
    await sleep(1800); // count-up runs 1400ms
    await settle();

    if (shotFile) {
      try { await withTimeout(page.screenshot({ path: shotFile, fullPage: true }), 45000, null); }
      catch (e) { result.shotError = String(e && e.message || e); }
      await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
      await sleep(200);
    }

    const full = await page.evaluate(inPage, Object.assign({}, cfg, { ids: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11], page: rel, viewport: { width: vp.width, height: vp.height } }), 'full');
    result.items = Object.assign({}, full, fold);
  } catch (e) {
    result.error = String(e && e.message || e);
  } finally {
    await page.close().catch(() => {});
  }
  return result;
}

function mergeFlags(perWidth, widths) {
  // identical message at several widths becomes one flag listing the widths
  const map = new Map();
  for (const w of widths) {
    for (const f of (perWidth[w] || [])) {
      const key = f.message.replace(/\b\d+(?:\.\d+)?px\b/g, m => m) + '|' + (f.selector || '');
      if (map.has(key)) map.get(key).widths.push(w);
      else map.set(key, Object.assign({ widths: [w] }, f));
    }
  }
  return Array.from(map.values());
}

function toMarkdown(rep) {
  const L = [];
  L.push('# Design audit: ' + rep.label);
  L.push('');
  L.push('Date ' + rep.date + ' · ' + rep.pages.length + ' page(s) · widths ' + rep.widths.join(' and ') + ' px · checklist `.claude/skills/design-audit/checklist.md`');
  L.push('');
  L.push('**Score: ' + rep.summary.score + ' items pass on every page at both widths.** Average page: ' + rep.summary.pagePassPercent + '% of items.');
  L.push('');
  L.push('| # | Item | Result | Pages failing |');
  L.push('| --- | --- | --- | --- |');
  for (const it of rep.summary.items) L.push('| ' + it.id + ' | ' + it.name + ' | ' + it.status.toUpperCase() + ' | ' + (it.pagesFailed.length ? it.pagesFailed.length + ' of ' + rep.pages.length : '0') + ' |');
  L.push('');
  L.push('| Page | Items passed | Failed items |');
  L.push('| --- | --- | --- |');
  for (const p of rep.summary.perPage) L.push('| ' + p.path + ' | ' + p.itemsPassed + '/' + rep.summary.itemsTotal + ' (' + p.percent + '%) | ' + (p.failed.length ? p.failed.join(', ') : 'none') + ' |');
  L.push('');
  L.push('## Flags');
  L.push('');
  let any = false;
  for (const p of rep.pages) {
    const failing = p.items.filter(i => i.status === 'fail');
    if (!failing.length) continue;
    any = true;
    L.push('### ' + p.path);
    L.push('');
    for (const it of failing) {
      L.push('**' + it.id + '. ' + it.name + '**');
      L.push('');
      const cap = 12;
      it.flags.slice(0, cap).forEach(f => L.push('- [' + f.widths.join(', ') + '] ' + f.message + (f.selector ? ' — `' + f.selector + '`' : '')));
      if (it.flags.length > cap) L.push('- … ' + (it.flags.length - cap) + ' more in the JSON report');
      L.push('');
    }
  }
  if (!any) { L.push('None. Every item passes on every page.'); L.push(''); }
  const notes = [];
  for (const p of rep.pages) for (const it of p.items) for (const n of (it.notes || [])) if (it.id !== 7) notes.push('- ' + p.path + ', item ' + it.id + ' [' + n.widths.join(', ') + ']: ' + n.message);
  if (notes.length) {
    L.push('## Notes (not flags)');
    L.push('');
    const cap = 30;
    notes.slice(0, cap).forEach(n => L.push(n));
    if (notes.length > cap) L.push('- … ' + (notes.length - cap) + ' more in the JSON report');
    L.push('');
  }
  L.push('Screenshots: `' + rep.screenshots + '` (one full-page PNG per page per width, not versioned).');
  L.push('');
  return L.join('\n');
}

(async function main() {
  const args = parseArgs(process.argv);
  if (!args.root || !args.label || args.root === 'true' || args.label === 'true') {
    die('usage: node audit.cjs --root <dir> --label <name> [--out <dir>] [--brief <file>] [--shots <dir>] [--only <path|substr>] [--concurrency <n>]');
  }
  if (!/^[\w.\-]+$/.test(args.label)) die('--label may only contain letters, digits, dot, dash and underscore');
  const root = path.resolve(args.root);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) die('--root is not a directory: ' + root);
  const briefFile = path.resolve(args.brief || path.join(REPO, 'brief', 'design-brief.md'));
  if (!fs.existsSync(briefFile)) die('brief not found: ' + briefFile);
  const outDir = path.resolve(args.out || path.join(REPO, 'reports', 'design-audit'));
  const shotDir = path.resolve(args.shots || path.join(REPO, 'reports', 'screenshots', args.label));
  const concurrency = Math.max(1, Math.min(8, parseInt(args.concurrency, 10) || 4));

  const { tokens, allowed } = readBrief(briefFile);
  const permitted = readPermitted(PERMITTED_FILE);
  const widths = [
    { name: 'desktop', width: tokens.desktopWidth || 1440, height: VIEWPORT_HEIGHT.desktop, mobile: false },
    { name: 'mobile', width: tokens.mobileWidth || 390, height: VIEWPORT_HEIGHT.mobile, mobile: true }
  ];
  let pages = discover(root);
  if (!pages.length) die('no public HTML pages found under ' + root);
  if (args.only && args.only !== 'true') {
    // an exact page path selects that one page (so 'index.html' is the home page only);
    // anything else is a substring filter
    const want = String(args.only).split('\\').join('/').replace(/^\.\//, '');
    const exact = pages.filter(p => p === want);
    pages = exact.length ? exact : pages.filter(p => p.indexOf(want) >= 0);
    if (!pages.length) die('--only ' + args.only + ' matches no public page under ' + root);
  }

  const exe = findBrowser();
  if (!exe) die('no Chrome or Edge found; set CHROME_PATH');
  let puppeteer;
  try { puppeteer = require('puppeteer-core'); } catch (e) { die('puppeteer-core is not installed (npm install)'); }

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(shotDir, { recursive: true });

  const t0 = Date.now();
  const { server, port } = await serve(root);
  const base = 'http://127.0.0.1:' + port;
  // one browser per worker: every tab is then the foreground tab, so timers and
  // requestAnimationFrame (count-up figures, reveals) run at full speed
  const launch = () => puppeteer.launch({
    executablePath: exe, headless: true,
    args: ['--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--mute-audio', '--no-first-run']
  });

  const cfg = { tokens, allowed, colorTolerance: COLOR_TOLERANCE, logoPlacements: LOGO_PLACEMENTS, logoSizeTolerance: LOGO_SIZE_TOLERANCE, spacing: SPACING, permitted };
  const jobs = [];
  for (const rel of pages) for (const vp of widths) jobs.push({ rel, vp });
  const raw = {}; // rel -> width -> result
  let next = 0, done = 0;
  const browsers = [];
  async function worker() {
    const browser = await launch(); browsers.push(browser);
    while (next < jobs.length) {
      const job = jobs[next++];
      const slug = job.rel.replace(/\.html?$/i, '').replace(/[\\/]/g, '__');
      const shot = path.join(shotDir, slug + '-' + job.vp.width + '.png');
      let res = await auditOne(browser, base, job.rel, job.vp, cfg, shot);
      if (res.error) res = await auditOne(browser, base, job.rel, job.vp, cfg, shot); // one retry
      (raw[job.rel] = raw[job.rel] || {})[job.vp.width] = res;
      done++;
      process.stderr.write('  [' + done + '/' + jobs.length + '] ' + job.rel + ' @' + job.vp.width + (res.error ? '  ERROR ' + res.error : '') + '\n');
    }
  }
  try { await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker)); }
  finally { await Promise.all(browsers.map(b => b.close().catch(() => {}))); server.close(); }

  const W = widths.map(w => w.width);
  const ids = Object.keys(ITEM_NAMES).map(Number);
  const report = {
    label: args.label,
    date: new Date().toISOString().slice(0, 10),
    root: path.relative(REPO, root).replace(/\\/g, '/') || '.',
    brief: path.relative(REPO, briefFile).replace(/\\/g, '/'),
    widths: W,
    viewports: widths.map(w => w.width + ' × ' + w.height),
    screenshots: path.relative(REPO, shotDir).replace(/\\/g, '/') + '/',
    pages: [],
    summary: null
  };
  for (const rel of pages) {
    const items = [];
    for (const id of ids) {
      const flagsBy = {}, notesBy = {}; let measured = 0, notMeasurable = 0;
      for (const w of W) {
        const r = raw[rel][w];
        if (r.error) { flagsBy[w] = [{ message: 'page could not be audited: ' + r.error }]; continue; }
        const it = r.items[id] || { flags: [{ message: 'item was not evaluated' }], notes: [] };
        flagsBy[w] = it.flags; notesBy[w] = (it.notes || []).map(m => ({ message: m }));
        measured += it.measured || 0; notMeasurable += it.notMeasurable || 0;
      }
      const flags = mergeFlags(flagsBy, W);
      let status = flags.length ? 'fail' : 'pass';
      const entry = { id, name: ITEM_NAMES[id], status, flags, notes: mergeFlags(notesBy, W) };
      if (id === 3) {
        entry.measured = measured; entry.notMeasurable = notMeasurable;
        if (!flags.length && measured === 0) entry.status = 'n/a';
      }
      items.push(entry);
    }
    report.pages.push({ path: rel, items });
  }
  const sumItems = ids.map(id => {
    const st = report.pages.map(p => p.items.find(i => i.id === id).status);
    const failed = report.pages.filter(p => p.items.find(i => i.id === id).status === 'fail').map(p => p.path);
    return { id, name: ITEM_NAMES[id], status: failed.length ? 'fail' : (st.every(s => s === 'n/a') ? 'n/a' : 'pass'), pagesFailed: failed };
  });
  const perPage = report.pages.map(p => {
    const failed = p.items.filter(i => i.status === 'fail').map(i => i.id);
    return { path: p.path, itemsPassed: ids.length - failed.length, percent: Math.round(100 * (ids.length - failed.length) / ids.length), failed };
  });
  const passed = sumItems.filter(i => i.status !== 'fail').length;
  report.summary = {
    itemsTotal: ids.length,
    itemsPassed: passed,
    score: passed + '/' + ids.length,
    pagePassPercent: Math.round(perPage.reduce((a, p) => a + p.percent, 0) / perPage.length),
    perPage,
    items: sumItems,
    seconds: Math.round((Date.now() - t0) / 1000)
  };

  const jsonFile = path.join(outDir, args.label + '.json'), mdFile = path.join(outDir, args.label + '.md');
  fs.writeFileSync(jsonFile, JSON.stringify(report, null, 2) + '\n');
  fs.writeFileSync(mdFile, toMarkdown(report));

  console.log('design-audit ' + args.label + ': ' + report.summary.score + ' items pass, average page ' + report.summary.pagePassPercent + '% (' + pages.length + ' pages, ' + report.summary.seconds + 's)');
  for (const it of sumItems) console.log('  ' + String(it.id).padStart(2) + '. ' + it.status.toUpperCase().padEnd(4) + ' ' + it.name + (it.pagesFailed.length ? '  (' + it.pagesFailed.length + ' page(s))' : ''));
  console.log('  report: ' + path.relative(process.cwd(), mdFile).replace(/\\/g, '/') + ', ' + path.relative(process.cwd(), jsonFile).replace(/\\/g, '/'));
  process.exit(passed === ids.length ? 0 : 1);
})().catch(e => { console.error('design-audit: ' + (e && e.stack || e)); process.exit(2); });
