#!/usr/bin/env node
/* seo-audit — scores every public page of a static site against
   .claude/skills/seo-audit/checklist.md (16 items). Read-only on the site:
   the only files it writes are <out>/<label>.json and <out>/<label>.md.

   Usage: node audit.cjs --root <dir> --label <name> [--out <dir>]
   Exit:  0 all 16 items pass, 1 at least one fails, 2 bad usage.
   Node built-ins only. */
'use strict';
const fs = require('fs');
const path = require('path');

// ---------- constants (mirrored in checklist.md) ----------
const SKIP_DIRS = new Set(['node_modules', 'tools', 'fixtures', 'reports', 'outreach', 'brief',
  'citations', '.claude', '.git', 'websiteinspirationvideo', 'nassimsplumbinginfo']);
const NON_PUBLIC = ['admin.html', 'operator.html'];
const NAP = {
  name: "Nassim's Plumbing LLC",
  streetAddress: '4249 W 138th St #B',
  addressLocality: 'Hawthorne',
  addressRegion: 'CA',
  postalCode: '90250',
};
const PHONES = ['+13106179503', '(310) 617-9503'];
const LIMITS = { titleMin: 30, titleMax: 60, descMin: 70, descMax: 160,
  htmlBytes: 100 * 1024, assetBytes: 1.5 * 1024 * 1024 };
const OG_PROPS = ['og:title', 'og:description', 'og:type', 'og:url', 'og:image'];
const SITE_FLAG = 'SITE_URL unknown — see reports/needs-from-owner.md';
const PLATFORM_PREFIXES = ['/_vercel/']; // injected by the host, absent on disk by design
const ITEM_NAMES = {
  1: 'Unique title within length', 2: 'Unique meta description within length',
  3: 'Exactly one H1', 4: 'H2–H6 in order', 5: 'Alt text on every image',
  6: 'Canonical tag', 7: 'Plumber schema valid and matching the NAP',
  8: 'Service schema on each service page', 9: 'robots.txt correct',
  10: 'sitemap.xml lists every public page', 11: 'admin.html and operator.html not indexable',
  12: 'Internal links between service and city pages', 13: 'No broken internal links',
  14: 'Mobile viewport meta', 15: 'Open Graph tags', 16: 'Page weight within budget',
};

// ---------- args ----------
function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--root' || k === '--label' || k === '--out') a[k.slice(2)] = argv[++i];
    else { console.error('Unknown argument: ' + k); process.exit(2); }
  }
  if (!a.root || !a.label) {
    console.error('Usage: node audit.cjs --root <dir> --label <name> [--out <dir>]');
    process.exit(2);
  }
  return a;
}
const args = parseArgs(process.argv.slice(2));
const ROOT = path.resolve(args.root);
if (!fs.existsSync(ROOT) || !fs.statSync(ROOT).isDirectory()) {
  console.error('Root is not a directory: ' + ROOT); process.exit(2);
}
const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const OUT = path.resolve(args.out || path.join(REPO, 'reports', 'seo-audit'));

// ---------- small helpers ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’',
  lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–',
  hellip: '…', middot: '·', copy: '©', reg: '®', trade: '™',
  bull: '•', rarr: '→', larr: '←', times: '×', deg: '°' };
function decode(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : m;
  });
}
const text = (s) => decode(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const len = (s) => Array.from(s).length;
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

const dirCache = new Map();
function listDir(abs) {
  if (!dirCache.has(abs)) {
    let e = null;
    try { e = new Set(fs.readdirSync(abs)); } catch (_) { /* not a directory */ }
    dirCache.set(abs, e);
  }
  return dirCache.get(abs);
}
// Case-exact existence (the host is case-sensitive even when this disk is not).
function existsExact(rel) {
  let cur = ROOT;
  for (const p of rel.split('/').filter(Boolean)) {
    const l = listDir(cur);
    if (!l || !l.has(p)) return false;
    cur = path.join(cur, p);
  }
  return true;
}
function isDir(rel) {
  try { return fs.statSync(path.join(ROOT, rel)).isDirectory(); } catch (_) { return false; }
}
function size(rel) {
  try { return fs.statSync(path.join(ROOT, rel)).size; } catch (_) { return 0; }
}

// ---------- tolerant HTML scanner ----------
function parseAttrs(s) {
  const out = {};
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(s))) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = decode(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '');
  }
  return out;
}
const pageCache = new Map();
function parsePage(rel) {
  if (pageCache.has(rel)) return pageCache.get(rel);
  const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const jsonld = [];
  const html = raw.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b((?:"[^"]*"|'[^']*'|[^"'>])*)>([\s\S]*?)<\/script\s*>/gi, (m, attrs, content) => {
      if (/type\s*=\s*["']?application\/ld\+json/i.test(attrs)) jsonld.push(content);
      return '<script' + attrs + '></script>';
    })
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '');
  const tags = [];
  const re = /<([a-zA-Z][\w-]*)\b((?:"[^"]*"|'[^']*'|[^"'>])*)>/g;
  let m;
  while ((m = re.exec(html))) tags.push({ name: m[1].toLowerCase(), attrs: parseAttrs(m[2]), pos: m.index });
  const headEnd = html.search(/<\/head\s*>/i);
  const headHtml = headEnd === -1 ? html : html.slice(0, headEnd);
  const titles = [];
  const tre = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/gi;
  while ((m = tre.exec(headHtml))) titles.push(text(m[1]));
  const ids = new Set();
  for (const t of tags) {
    if (t.attrs.id) ids.add(t.attrs.id);
    if (t.name === 'a' && t.attrs.name) ids.add(t.attrs.name);
  }
  const page = { rel, bytes: Buffer.byteLength(raw), tags, titles, jsonld, ids,
    headTags: tags.filter((t) => headEnd === -1 || t.pos < headEnd) };
  pageCache.set(rel, page);
  return page;
}
const metas = (page, key) => page.tags.filter((t) => t.name === 'meta' &&
  ((t.attrs.name || '').toLowerCase() === key || (t.attrs.property || '').toLowerCase() === key));
const relTokens = (t) => (t.attrs.rel || '').toLowerCase().split(/\s+/).filter(Boolean);

// ---------- discovery ----------
function walk(dirRel, out) {
  for (const name of fs.readdirSync(path.join(ROOT, dirRel))) {
    const rel = dirRel ? dirRel + '/' + name : name;
    // statSync, not dirent types: some Windows files are reparse points that
    // dirents report as links although they read as regular files.
    let st;
    try { st = fs.statSync(path.join(ROOT, rel)); } catch (_) { continue; }
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
      walk(rel, out);
    } else if (st.isFile() && /\.html?$/i.test(name)) out.push(rel);
  }
  return out;
}
const allHtml = walk('', []).sort();
const publicPages = allHtml.filter((p) => !NON_PUBLIC.includes(p));
const publicSet = new Set(publicPages);
const servicePages = publicPages.filter((p) => /^services\/[^/]+\.html$/.test(p) && p !== 'services/index.html');
const cityPages = publicPages.filter((p) => /^areas\/[^/]+\.html$/.test(p) && p !== 'areas/index.html');

// ---------- SITE_URL ----------
function findSiteUrl() {
  const gen = path.join(ROOT, 'tools', 'build-services.cjs');
  if (fs.existsSync(gen)) {
    const m = fs.readFileSync(gen, 'utf8').match(/\bconst\s+SITE_URL\s*=\s*(['"`])(.*?)\1/);
    if (m) return { url: m[2].trim().replace(/\/+$/, ''), source: 'tools/build-services.cjs' };
  }
  // No constant: infer from canonicals, only if every canonical agrees on one origin.
  const origins = new Set();
  for (const p of publicPages) {
    for (const t of parsePage(p).tags) {
      if (t.name === 'link' && relTokens(t).includes('canonical')) {
        const m = (t.attrs.href || '').trim().match(/^https?:\/\/[^/?#]+/i);
        if (m) origins.add(m[0]);
      }
    }
  }
  if (origins.size === 1) return { url: [...origins][0], source: 'canonical tags' };
  return { url: '', source: origins.size ? 'canonical tags disagree' : 'not found' };
}
const siteInfo = findSiteUrl();
const SITE = siteInfo.url;

// Accepted absolute URL forms for a public page (see checklist item 6).
function urlForms(rel) {
  const forms = [SITE + '/' + rel];
  if (rel === 'index.html') forms.push(SITE + '/', SITE);
  else if (rel.endsWith('/index.html')) {
    const d = rel.slice(0, -'index.html'.length);
    forms.push(SITE + '/' + d, SITE + '/' + d.slice(0, -1));
  }
  return forms;
}
function pathForms(rel) {
  const forms = ['/' + rel];
  if (rel === 'index.html') forms.push('/');
  else if (rel.endsWith('/index.html')) forms.push('/' + rel.slice(0, -'index.html'.length));
  return forms;
}

// ---------- reference resolution ----------
// -> {kind:'external'|'skip'|'local', file, fragment, exists, why}
function resolveRef(pageRel, ref) {
  let r = String(ref || '').trim();
  if (!r) return { kind: 'skip' };
  if (SITE && (r === SITE || r.startsWith(SITE + '/') || r.startsWith(SITE + '#') || r.startsWith(SITE + '?'))) {
    r = r.slice(SITE.length) || '/';
    if (r[0] !== '/') r = '/' + r;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(r) || r.startsWith('//')) return { kind: 'external' };
  let fragment = '';
  const h = r.indexOf('#');
  if (h !== -1) { fragment = r.slice(h + 1); r = r.slice(0, h); }
  const q = r.indexOf('?');
  if (q !== -1) r = r.slice(0, q);
  try { r = decodeURIComponent(r); } catch (_) { /* keep raw */ }
  try { fragment = decodeURIComponent(fragment); } catch (_) { /* keep raw */ }
  if (PLATFORM_PREFIXES.some((p) => r.startsWith(p))) return { kind: 'skip' };
  let file;
  if (r === '') file = pageRel;
  else if (r.startsWith('/')) file = path.posix.normalize(r.slice(1) || '.');
  else file = path.posix.normalize(path.posix.join(path.posix.dirname(pageRel), r));
  if (file === '.') file = '';
  if (file.startsWith('..')) return { kind: 'local', file, fragment, exists: false, why: 'points outside the site root' };
  if (file === '' || file.endsWith('/') || isDir(file)) {
    file = (file === '' ? '' : file.replace(/\/+$/, '') + '/') + 'index.html';
  }
  let exists = existsExact(file);
  // Serverless routes: /api/<name> is served by api/<name>.js.
  if (!exists && /^api\/[^/.]+$/.test(file) && existsExact(file + '.js')) return { kind: 'skip' };
  return { kind: 'local', file, fragment, exists, why: exists ? '' : 'file does not exist' };
}
function srcsetUrls(v) {
  return String(v || '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean);
}
function pageRefs(page) {
  const links = []; // {ref, tag, isAnchor}
  const assets = []; // refs the browser downloads to render the page
  for (const t of page.tags) {
    const a = t.attrs;
    if ((t.name === 'a' || t.name === 'area') && a.href !== undefined) links.push({ ref: a.href, tag: t.name, isAnchor: true });
    else if (t.name === 'link' && a.href !== undefined) {
      links.push({ ref: a.href, tag: 'link' });
      const rels = relTokens(t);
      if (['stylesheet', 'icon', 'apple-touch-icon', 'preload', 'modulepreload', 'manifest'].some((x) => rels.includes(x))) assets.push(a.href);
    } else if (['script', 'img', 'source', 'video', 'audio', 'iframe', 'embed', 'track'].includes(t.name)) {
      if (a.src !== undefined) { links.push({ ref: a.src, tag: t.name }); if (t.name !== 'iframe') assets.push(a.src); }
      if (a.poster !== undefined) { links.push({ ref: a.poster, tag: t.name }); assets.push(a.poster); }
      for (const u of srcsetUrls(a.srcset)) { links.push({ ref: u, tag: t.name }); assets.push(u); }
    }
  }
  return { links, assets };
}

// ---------- JSON-LD ----------
function ldNodes(page) {
  const errors = []; const top = []; const all = [];
  page.jsonld.forEach((src, i) => {
    let data;
    try { data = JSON.parse(src); } catch (e) {
      errors.push('JSON-LD block ' + (i + 1) + ' is not valid JSON (' + e.message.split('\n')[0] + ')'); return;
    }
    for (const d of Array.isArray(data) ? data : [data]) {
      if (d && typeof d === 'object' && Array.isArray(d['@graph'])) top.push(...d['@graph']); else top.push(d);
    }
    (function rec(v) {
      if (Array.isArray(v)) v.forEach(rec);
      else if (v && typeof v === 'object') { all.push(v); Object.values(v).forEach(rec); }
    })(data);
  });
  return { errors, top, all };
}
const hasType = (n, t) => n && typeof n === 'object' && [].concat(n['@type'] || []).includes(t);

function hoursAllowed() {
  // Hours may go in schema only when AGENTS.md carries a line "Opening hours (schema): <value>".
  try { return /^\s*[-*]?\s*Opening hours \(schema\):\s*\S/mi.test(fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8')); }
  catch (_) { return false; }
}
const HOURS_OK = hoursAllowed();

// ---------- per-page checks ----------
const parsed = publicPages.map(parsePage);
const titleOf = new Map(); const descOf = new Map();
for (const p of parsed) {
  titleOf.set(p.rel, p.titles.length === 1 ? p.titles[0] : null);
  const d = metas({ tags: p.headTags }, 'description');
  descOf.set(p.rel, d.length === 1 ? (d[0].attrs.content || '').replace(/\s+/g, ' ').trim() : null);
}
function dupes(map, rel) {
  const v = map.get(rel);
  if (!v) return [];
  return [...map.entries()].filter(([k, x]) => k !== rel && x && x.toLowerCase() === v.toLowerCase()).map(([k]) => k);
}
const heavy = new Map(); // file -> bytes, across the site

function auditPage(page) {
  const rel = page.rel;
  const res = {};
  const set = (id, flags, na) => { res[id] = { id, name: ITEM_NAMES[id], status: na ? 'na' : flags.length ? 'fail' : 'pass', flags }; };
  const refs = pageRefs(page);
  let f;

  // 1 title
  f = [];
  if (page.titles.length !== 1) f.push('expected exactly 1 <title> in <head>, found ' + page.titles.length);
  else {
    const t = page.titles[0]; const n = len(t);
    if (n < LIMITS.titleMin || n > LIMITS.titleMax) f.push('title is ' + n + ' characters (allowed ' + LIMITS.titleMin + '–' + LIMITS.titleMax + '): "' + t + '"');
    const d = dupes(titleOf, rel);
    if (d.length) f.push('title is also used on: ' + d.join(', '));
  }
  set(1, f);

  // 2 meta description
  f = [];
  const descs = metas({ tags: page.headTags }, 'description');
  if (descs.length !== 1) f.push('expected exactly 1 meta description in <head>, found ' + descs.length);
  else {
    const d = descOf.get(rel); const n = len(d);
    if (n < LIMITS.descMin || n > LIMITS.descMax) f.push('meta description is ' + n + ' characters (allowed ' + LIMITS.descMin + '–' + LIMITS.descMax + ')');
    const du = dupes(descOf, rel);
    if (du.length) f.push('meta description is also used on: ' + du.join(', '));
  }
  set(2, f);

  // 3 one H1, 4 heading order
  const heads = page.tags.filter((t) => /^h[1-6]$/.test(t.name)).map((t) => Number(t.name[1]));
  const h1 = heads.filter((h) => h === 1).length;
  set(3, h1 === 1 ? [] : ['expected exactly 1 <h1>, found ' + h1]);
  f = [];
  let prev = 1;
  heads.forEach((h, i) => {
    if (h > prev + 1) f.push('heading ' + (i + 1) + ' is <h' + h + '> directly after <h' + prev + '> (skips <h' + (prev + 1) + '>)');
    prev = h;
  });
  set(4, f);

  // 5 alt text
  f = [];
  page.tags.filter((t) => t.name === 'img').forEach((t) => {
    const a = t.attrs; const src = a.src || '(no src)';
    if (a.alt === undefined) f.push('<img src="' + src + '"> has no alt attribute');
    else if (a.alt.trim() === '' && !((a['aria-hidden'] || '').toLowerCase() === 'true' || ['presentation', 'none'].includes((a.role || '').toLowerCase()))) {
      f.push('<img src="' + src + '"> has empty alt without aria-hidden="true" or role="presentation"');
    }
  });
  set(5, f);

  // 6 canonical
  f = [];
  if (!SITE) f.push(SITE_FLAG);
  else {
    const c = page.headTags.filter((t) => t.name === 'link' && relTokens(t).includes('canonical'));
    if (c.length !== 1) f.push('expected exactly 1 <link rel="canonical"> in <head>, found ' + c.length);
    else {
      const href = (c[0].attrs.href || '').trim();
      if (!/^https?:\/\//i.test(href)) f.push('canonical is not an absolute URL: "' + href + '"');
      else if (!urlForms(rel).includes(href)) f.push('canonical "' + href + '" is not self-referencing (expected ' + urlForms(rel)[rel.endsWith('index.html') ? 1 : 0] + ')');
    }
  }
  set(6, f);

  // 7 Plumber schema / NAP
  const ld = ldNodes(page);
  f = ld.errors.slice();
  const isHome = rel === 'index.html';
  if (isHome && !ld.top.some((n) => hasType(n, 'Plumber'))) f.push('home page has no top-level JSON-LD node of @type Plumber');
  ld.all.filter((n) => hasType(n, 'Plumber')).forEach((n) => {
    if (n.name !== NAP.name) f.push('Plumber name is ' + JSON.stringify(n.name) + ', must be "' + NAP.name + '"');
    if (!PHONES.includes(n.telephone)) f.push('Plumber telephone is ' + JSON.stringify(n.telephone) + ', must be "' + PHONES[0] + '" or "' + PHONES[1] + '"');
    const ad = n.address && typeof n.address === 'object' && !Array.isArray(n.address) ? n.address : null;
    if (!ad) f.push('Plumber has no address object');
    else for (const k of ['streetAddress', 'addressLocality', 'addressRegion', 'postalCode']) {
      if (ad[k] !== NAP[k]) f.push('Plumber address.' + k + ' is ' + JSON.stringify(ad[k]) + ', must be "' + NAP[k] + '"');
    }
  });
  const banned = ['aggregateRating', 'review', 'reviews'].concat(HOURS_OK ? [] : ['openingHours', 'openingHoursSpecification']);
  const seen = new Set();
  ld.all.forEach((n) => {
    for (const k of banned) if (k in n && !seen.has(k)) { seen.add(k); f.push('JSON-LD has the property "' + k + '", which is not allowed'); }
    for (const t of ['Review', 'AggregateRating']) if (hasType(n, t) && !seen.has(t)) { seen.add(t); f.push('JSON-LD has a node of @type ' + t + ', which is not allowed'); }
  });
  set(7, f, !isHome && page.jsonld.length === 0);

  // 8 Service schema
  const isService = servicePages.includes(rel);
  set(8, isService && !ld.all.some((n) => hasType(n, 'Service')) ? ['no valid JSON-LD node of @type Service'] : [], !isService);

  // 12 service <-> city links
  const isCity = cityPages.includes(rel);
  f = [];
  if (isService || isCity) {
    const targets = new Set(refs.links.filter((l) => l.isAnchor).map((l) => resolveRef(rel, l.ref)).filter((r) => r.kind === 'local').map((r) => r.file));
    const want = isService ? cityPages : servicePages;
    if (!want.some((p) => targets.has(p))) f.push(isService ? 'service page links to no city page (areas/<city-slug>.html)' : 'city page links to no service page (services/<slug>.html)');
  }
  set(12, f, !(isService || isCity));

  // 13 broken internal links
  f = [];
  const reported = new Set();
  for (const l of refs.links) {
    const r = resolveRef(rel, l.ref);
    if (r.kind !== 'local') continue;
    let msg = '';
    if (!r.exists) msg = '<' + l.tag + '> "' + l.ref + '" — ' + r.why;
    else if (r.fragment && /\.html?$/i.test(r.file) && !parsePage(r.file).ids.has(r.fragment)) {
      msg = '<' + l.tag + '> "' + l.ref + '" — no element with id "' + r.fragment + '" in ' + r.file;
    }
    if (msg && !reported.has(msg)) { reported.add(msg); f.push(msg); }
  }
  set(13, f);

  // 14 viewport
  const vp = metas({ tags: page.headTags }, 'viewport');
  set(14, vp.some((t) => /width\s*=\s*device-width/i.test(t.attrs.content || '')) ? [] : ['no <meta name="viewport"> with width=device-width in <head>']);

  // 15 Open Graph
  f = [];
  const og = {};
  for (const k of OG_PROPS) {
    const m = metas({ tags: page.headTags }, k);
    og[k] = m.length ? (m[0].attrs.content || '').trim() : '';
    if (!og[k] && !(k === 'og:url' && !SITE)) f.push('missing ' + k);
  }
  if (!SITE) f.push(SITE_FLAG);
  else {
    if (og['og:url'] && !urlForms(rel).includes(og['og:url'])) f.push('og:url "' + og['og:url'] + '" is not this page\'s absolute URL');
    if (og['og:image']) {
      if (!/^https?:\/\//i.test(og['og:image'])) f.push('og:image is not an absolute URL: "' + og['og:image'] + '"');
      else {
        const r = resolveRef(rel, og['og:image']);
        if (r.kind === 'local' && !r.exists) f.push('og:image "' + og['og:image'] + '" — file does not exist');
      }
    }
  }
  set(15, f);

  // 16 page weight
  f = [];
  if (page.bytes > LIMITS.htmlBytes) f.push('HTML is ' + kb(page.bytes) + ' (budget ' + kb(LIMITS.htmlBytes) + ')');
  heavy.set(rel, page.bytes);
  const files = new Set();
  for (const a of refs.assets) { const r = resolveRef(rel, a); if (r.kind === 'local' && r.exists) files.add(r.file); }
  const sized = [...files].map((x) => [x, size(x)]).sort((a, b) => b[1] - a[1]);
  sized.forEach(([x, n]) => heavy.set(x, n));
  const total = sized.reduce((s, x) => s + x[1], 0);
  if (total > LIMITS.assetBytes) {
    f.push('local assets total ' + kb(total) + ' (budget ' + kb(LIMITS.assetBytes) + '); heaviest: ' + sized.slice(0, 3).map(([x, n]) => x + ' ' + kb(n)).join(', '));
  }
  set(16, f);

  const items = Object.values(res).sort((a, b) => a.id - b.id);
  const applicable = items.filter((i) => i.status !== 'na');
  const passed = applicable.filter((i) => i.status === 'pass').length;
  return { path: rel, htmlBytes: page.bytes, assetBytes: total, assets: sized.map(([x]) => x),
    passed, applicable: applicable.length, passPct: Math.round((passed / applicable.length) * 100), items };
}
const pages = parsed.map(auditPage);

// ---------- site-level checks ----------
const site = [];
const addSite = (id, flags) => site.push({ id, name: ITEM_NAMES[id], status: flags.length ? 'fail' : 'pass', flags });

// 9 robots.txt
(function robots() {
  const f = [];
  if (!existsExact('robots.txt')) { f.push('robots.txt does not exist at the site root'); return addSite(9, f); }
  const groups = []; const sitemaps = [];
  let cur = null; let lastWasAgent = false;
  for (const line of fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8').split(/\r?\n/)) {
    const l = line.replace(/#.*$/, '').trim();
    const m = l.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const k = m[1].toLowerCase(); const v = m[2].trim();
    if (k === 'user-agent') {
      if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(v.toLowerCase()); lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (k === 'sitemap') sitemaps.push(v);
      else if ((k === 'allow' || k === 'disallow') && cur && v) cur.rules.push({ allow: k === 'allow', pat: v });
    }
  }
  const rx = (pat) => new RegExp('^' + pat.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*').replace(/\\\$$/, '$'));
  const blocked = (g, p) => {
    let best = null;
    for (const r of g.rules) {
      if (!rx(r.pat).test(p)) continue;
      if (!best || r.pat.length > best.pat.length || (r.pat.length === best.pat.length && r.allow)) best = r;
    }
    return !!best && !best.allow;
  };
  const star = groups.find((g) => g.agents.includes('*'));
  if (!star) f.push('no "User-agent: *" group');
  const publicPaths = new Set();
  for (const p of pages) { pathForms(p.path).forEach((x) => publicPaths.add(x)); p.assets.forEach((a) => publicPaths.add('/' + a)); }
  for (const g of groups) for (const p of publicPaths) {
    if (blocked(g, p)) f.push('group "' + g.agents.join(', ') + '" disallows the public path ' + p);
  }
  if (star) for (const p of ['/admin.html', '/operator.html', '/api/']) {
    if (!blocked(star, p)) f.push('"User-agent: *" does not disallow ' + p);
  }
  if (!sitemaps.length) f.push('no "Sitemap:" line');
  else for (const s of sitemaps) {
    if (!/^https?:\/\//i.test(s)) f.push('Sitemap line is not an absolute URL: "' + s + '"');
    else if (SITE && s !== SITE + '/sitemap.xml') f.push('Sitemap line "' + s + '" is not ' + SITE + '/sitemap.xml');
  }
  addSite(9, f);
})();

// 10 sitemap.xml
(function sitemap() {
  const f = [];
  if (!SITE) f.push(SITE_FLAG);
  if (!existsExact('sitemap.xml')) { f.push('sitemap.xml does not exist at the site root'); return addSite(10, f); }
  if (!SITE) return addSite(10, f);
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const locs = []; const re = /<loc>\s*([\s\S]*?)\s*<\/loc>/gi; let m;
  while ((m = re.exec(xml))) locs.push(decode(m[1]));
  if (!locs.length) f.push('sitemap.xml has no <loc> entries');
  const formOwner = new Map();
  for (const p of publicPages) urlForms(p).forEach((u) => formOwner.set(u, p));
  const listed = new Set();
  for (const l of locs) {
    if (!/^https?:\/\//i.test(l)) f.push('<loc> is not an absolute URL: "' + l + '"');
    else if (!formOwner.has(l)) f.push('<loc> "' + l + '" is not a public page of this site');
    else listed.add(formOwner.get(l));
  }
  for (const p of publicPages) if (!listed.has(p)) f.push('public page not listed: ' + p);
  addSite(10, f);
})();

// 11 admin / operator noindex
(function noindex() {
  const f = [];
  for (const p of NON_PUBLIC) {
    if (!existsExact(p)) continue;
    const pg = parsePage(p);
    if (!metas(pg, 'robots').some((t) => /\bnoindex\b/i.test(t.attrs.content || ''))) f.push(p + ' has no <meta name="robots"> containing noindex');
  }
  addSite(11, f);
})();

// 12 city pages exist
(function areas() {
  const f = [];
  if (!cityPages.length) f.push('no city pages exist at areas/<city-slug>.html');
  if (!publicSet.has('areas/index.html')) f.push('areas/index.html does not exist');
  addSite(12, f);
})();
site.sort((a, b) => a.id - b.id);

// ---------- roll-up ----------
const items = [];
for (let id = 1; id <= 16; id++) {
  const failedPages = pages.filter((p) => p.items.some((i) => i.id === id && i.status === 'fail')).map((p) => p.path);
  const siteFail = site.some((s) => s.id === id && s.status === 'fail');
  const applies = pages.filter((p) => p.items.some((i) => i.id === id && i.status !== 'na')).length;
  items.push({ id, name: ITEM_NAMES[id], status: failedPages.length || siteFail ? 'fail' : 'pass',
    pagesApplicable: applies, pagesFailed: failedPages.length, failedPages, siteLevelFail: siteFail });
}
const itemsPassed = items.filter((i) => i.status === 'pass').length;
const heaviest = [...heavy.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([file, bytes]) => ({ file, bytes }));
const report = {
  label: args.label,
  date: new Date().toISOString().slice(0, 10),
  root: path.relative(REPO, ROOT).split(path.sep).join('/') || '.',
  siteUrl: SITE || null,
  siteUrlSource: siteInfo.source,
  pages: pages.map((p) => ({ path: p.path, passPct: p.passPct, passed: p.passed, applicable: p.applicable,
    htmlBytes: p.htmlBytes, assetBytes: p.assetBytes, items: p.items })),
  site,
  items,
  summary: { itemsTotal: 16, itemsPassed, score: itemsPassed + '/16', pagesAudited: pages.length,
    averagePagePassPct: pages.length ? Math.round(pages.reduce((s, p) => s + p.passPct, 0) / pages.length) : 0,
    budget: { htmlBytes: LIMITS.htmlBytes, assetBytes: LIMITS.assetBytes }, heaviest },
};

// ---------- markdown ----------
const esc = (s) => String(s).replace(/\|/g, '\\|');
const md = [];
md.push('# SEO audit — ' + report.label, '');
md.push('- Date: ' + report.date);
md.push('- Root: `' + report.root + '`');
md.push('- SITE_URL: ' + (SITE ? '`' + SITE + '` (from ' + siteInfo.source + ')' : 'unknown (' + siteInfo.source + ')'));
md.push('- Public pages audited: ' + pages.length);
md.push('- **Score: ' + report.summary.score + ' items pass** (an item passes only if it passes on every page it applies to)');
md.push('- Average page pass rate: ' + report.summary.averagePagePassPct + '%', '');
md.push('## Checklist', '', '| # | Item | Result | Pages failing |', '| --- | --- | --- | --- |');
for (const i of items) {
  md.push('| ' + i.id + ' | ' + esc(i.name) + ' | ' + (i.status === 'pass' ? 'PASS' : 'FAIL') + ' | ' +
    (i.pagesApplicable ? i.pagesFailed + ' of ' + i.pagesApplicable : 'site-level') + (i.siteLevelFail && i.pagesApplicable ? ' + site-level' : '') + ' |');
}
md.push('', '## Site-level items', '');
for (const s of site) {
  md.push('- **' + s.id + ' ' + s.name + '** — ' + (s.status === 'pass' ? 'PASS' : 'FAIL'));
  s.flags.forEach((x) => md.push('  - ' + x));
}
md.push('', '## Pages', '', '| Page | Pass rate | Failed items | HTML | Local assets |', '| --- | --- | --- | --- | --- |');
for (const p of pages) {
  const failed = p.items.filter((i) => i.status === 'fail').map((i) => i.id);
  md.push('| `' + p.path + '` | ' + p.passPct + '% (' + p.passed + '/' + p.applicable + ') | ' + (failed.join(', ') || 'none') + ' | ' + kb(p.htmlBytes) + ' | ' + kb(p.assetBytes) + ' |');
}
md.push('', '## Flags by page', '');
let anyFlag = false;
for (const p of pages) {
  const failed = p.items.filter((i) => i.status === 'fail');
  if (!failed.length) continue;
  anyFlag = true;
  md.push('### `' + p.path + '`', '');
  for (const i of failed) i.flags.forEach((x) => md.push('- **' + i.id + ' ' + i.name + '** — ' + x));
  md.push('');
}
if (!anyFlag) md.push('No page-level flags.', '');
md.push('## Heaviest files (item 16)', '', 'Budget: HTML ≤ ' + kb(LIMITS.htmlBytes) + ' per page; local assets referenced by a page ≤ ' + kb(LIMITS.assetBytes) + ' in total.', '',
  '| File | Size |', '| --- | --- |');
heaviest.forEach((h) => md.push('| `' + h.file + '` | ' + kb(h.bytes) + ' |'));
md.push('');

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, args.label + '.json'), JSON.stringify(report, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, args.label + '.md'), md.join('\n'));

console.log('seo-audit ' + args.label + ': ' + report.summary.score + ' items pass, ' + pages.length + ' pages audited');
items.filter((i) => i.status === 'fail').forEach((i) => console.log('  FAIL ' + i.id + ' ' + i.name));
console.log('Report: ' + path.join(OUT, args.label + '.md'));
process.exit(itemsPassed === 16 ? 0 : 1);
