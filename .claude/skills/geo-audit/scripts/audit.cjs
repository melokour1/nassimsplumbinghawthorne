#!/usr/bin/env node
'use strict';
/*
 * geo-audit: scores how quotable each public page is for AI answer engines.
 * Checks the seven items in ../checklist.md and nothing else. Read-only on
 * the site: it writes two report files and touches nothing else.
 *
 *   node .claude/skills/geo-audit/scripts/audit.cjs --root <dir> --label <name>
 *        [--out <dir>] [--overrides <file.json>] [--date YYYY-MM-DD]
 *
 * Exit 0: all seven site items pass. Exit 1: at least one fails.
 * Exit 2: bad arguments or no pages found.
 * Node built-ins only.
 */
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const TERMS = JSON.parse(fs.readFileSync(path.join(__dirname, 'site-terms.json'), 'utf8'));
const FILLER = JSON.parse(fs.readFileSync(path.join(__dirname, 'filler-phrases.json'), 'utf8')).phrases;
/* Item 5: hours wording the site already states, which the owner's Hours rule
   permits. Read from design-audit's own file so the two skills cannot drift. */
const PERMITTED_FILE = path.join(__dirname, '..', '..', 'design-audit', 'scripts', 'permitted-wording.json');

const ITEM_NAMES = {
  1: 'Direct answer in the first two sentences',
  2: 'Business, service and city named plainly',
  3: 'FAQ section with real customer questions',
  4: 'FAQ schema matches the visible FAQ',
  5: 'No unsourced statistic',
  6: 'Visible last-updated date',
  7: 'No vague filler',
};

const SKIP_DIRS = new Set(['node_modules', 'tools', 'fixtures', 'reports', 'outreach', 'brief',
  'citations', '.claude', '.git', 'websiteinspirationvideo', 'nassimsplumbinginfo']);
const SKIP_FILES = new Set(['admin.html', 'operator.html']);

/* ---------- arguments ---------- */
function parseArgs(argv) {
  const a = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) fail(`Unexpected argument: ${k}`);
    if (!['--root', '--label', '--out', '--overrides', '--date'].includes(k)) fail(`Unknown option: ${k}`);
    const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) fail(`Missing value for ${k}`);
    a[k.slice(2)] = v; i++;
  }
  return a;
}
function fail(msg) {
  console.error(`geo-audit: ${msg}`);
  console.error('Usage: node audit.cjs --root <dir> --label <name> [--out <dir>] [--overrides <file.json>] [--date YYYY-MM-DD]');
  process.exit(2);
}

/* ---------- text helpers ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018',
  rdquo: '\u201d', ldquo: '\u201c', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7', hellip: '\u2026',
  copy: '\u00a9', reg: '\u00ae', trade: '\u2122', times: '\u00d7', bull: '\u2022', deg: '\u00b0', percnt: '%', dollar: '$' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return Object.prototype.hasOwnProperty.call(ENT, e.toLowerCase()) ? ENT[e.toLowerCase()] : m;
  });
}
const squash = (s) => s.replace(/[\u00a0\s]+/g, ' ').trim();
/* straight quotes, one space: used for every comparison */
const norm = (s) => squash(String(s).replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"'));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function termRe(term, flags) {
  return new RegExp('(?<![A-Za-z0-9])' + esc(norm(term)).replace(/ /g, '\\s+') + '(?![A-Za-z0-9])', flags);
}
const hasTerm = (text, term) => termRe(term, 'i').test(norm(text));
const hasExact = (text, term) => termRe(term, '').test(norm(text));
const words = (s) => (norm(s).match(/[A-Za-z0-9][A-Za-z0-9'&/-]*/g) || []).length;

const ABBR = /\b(Lic|No|St|Ave|Blvd|Rd|Dr|Mr|Mrs|Ms|Inc|Co|Corp|vs|etc|approx|e\.g|i\.e|U\.S)\./g;
function sentences(text) {
  const t = squash(text).replace(ABBR, (m) => m.slice(0, -1) + '\u0001');
  return t.split(/(?<=[.!?]["')\]\u2019\u201d]*)\s+(?=["'(\[\u201c\u2018]?[A-Z0-9])/)
    .map((s) => s.replace(/\u0001/g, '.').trim()).filter(Boolean);
}

/* ---------- small HTML reader ---------- */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const BLOCK = new Set(['address', 'article', 'aside', 'blockquote', 'body', 'dd', 'details', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'html', 'li',
  'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'thead', 'tr', 'td', 'th', 'ul']);
const TOKEN = /<!--[\s\S]*?-->|<(script|style|noscript|template|svg|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?[a-zA-Z][^>]*>|[^<]+|</g;

/* Main content: what is left of <main> (or <body> when there is no <main>)
   after these are removed. */
const MAIN_SKIP_TAGS = new Set(['nav', 'header', 'footer', 'aside', 'dialog', 'form', 'button', 'select', 'iframe', 'canvas']);
const MAIN_SKIP_CLASS = /^(topbar|nav|sticky-bar|crumbs|breadcrumbs?|modal[\w-]*|chat[\w-]*|loader|btn|cta|scroll-hint|foot[\w-]*|bk-[\w-]*|np-[\w-]*)$/;
/* Whole visible page (item 6 only): keep nav and footer, drop only overlays. */
const PAGE_SKIP_TAGS = new Set(['dialog', 'select', 'iframe', 'canvas']);
const PAGE_SKIP_CLASS = /^(modal[\w-]*|chat[\w-]*|loader)$/;

function attr(tag, name) {
  const m = tag.match(new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
  return m ? decode(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4]) : null;
}
function parseBlocks(html, skipTags, skipClass) {
  const blocks = [];
  const stack = [];
  let skipDepth = 0;
  let cur = null;
  const blockTag = () => { for (let i = stack.length - 1; i >= 0; i--) if (BLOCK.has(stack[i].tag)) return stack[i].tag; return 'body'; };
  const open = () => { cur = { tag: blockTag(), parts: [], links: [], cite: false, times: [], inline: [] }; };
  const flush = () => {
    if (cur) {
      const text = squash(cur.parts.join(''));
      if (text) blocks.push({ tag: cur.tag, text, links: cur.links, cite: cur.cite, times: cur.times, inline: cur.inline });
    }
    open();
  };
  /* whole text of an inline element that opened and closed inside the current block (item 5's permitted wording) */
  const inlineText = (e) => {
    if (e.cur !== cur || e.skip || skipDepth) return;
    const t = squash(cur.parts.slice(e.start).join(''));
    if (t) cur.inline.push(t);
  };
  const pop = () => { const e = stack.pop(); if (e.skip) skipDepth--; return e; };
  open();
  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(html))) {
    const tok = m[0];
    if (tok.startsWith('<!--') || m[1]) continue;
    if (tok[0] !== '<' || tok === '<') { if (!skipDepth) cur.parts.push(decode(tok)); continue; }
    const name = tok.match(/^<\/?([a-zA-Z][\w-]*)/)[1].toLowerCase();
    if (tok[1] === '/') {
      let idx = -1;
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === name) { idx = i; break; }
      if (idx === -1) continue;
      let hadBlock = false;
      while (stack.length > idx) {
        const top = stack[stack.length - 1];
        if (BLOCK.has(top.tag)) { pop(); hadBlock = true; } else { inlineText(top); pop(); }
      }
      if (hadBlock) flush(); else if (!skipDepth) cur.parts.push(name === 'a' || name === 'span' || name === 'b' ? ' ' : '');
      continue;
    }
    const top = stack.length ? stack[stack.length - 1].tag : '';
    if ((name === 'p' || BLOCK.has(name)) && top === 'p') { pop(); flush(); }
    if ((name === 'li' && top === 'li') || ((name === 'dt' || name === 'dd') && (top === 'dt' || top === 'dd'))) { pop(); flush(); }
    const cls = (attr(tok, 'class') || '').split(/\s+/).concat(attr(tok, 'id') || '').filter(Boolean);
    const hidden = /\shidden(\s|=|>|\/)/i.test(tok) || attr(tok, 'aria-hidden') === 'true' || /display\s*:\s*none/i.test(attr(tok, 'style') || '');
    let skip = skipTags.has(name) || hidden || cls.some((c) => skipClass.test(c));
    if (name === 'br') { if (!skipDepth) cur.parts.push(' '); continue; }
    if (VOID.has(name) || /\/>$/.test(tok)) continue;
    const isBlock = BLOCK.has(name);
    if (isBlock) flush();
    /* count-up numbers: the page shows data-count (plus data-suffix), not the "0" in the markup */
    const count = attr(tok, 'data-count');
    if (count !== null && !skipDepth && !skip) { cur.parts.push(' ' + count + (attr(tok, 'data-suffix') || '') + ' '); skip = true; }
    stack.push({ tag: name, skip, cur: isBlock ? null : cur, start: cur.parts.length });
    if (skip) skipDepth++;
    if (isBlock) open();
    if (!skipDepth) {
      if (name === 'a') { const h = attr(tok, 'href'); if (h) cur.links.push(h); }
      if (name === 'cite') cur.cite = true;
      if (name === 'time') cur.times.push(attr(tok, 'datetime') || '');
    }
  }
  flush();
  return blocks;
}
function mainHtml(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i);
  if (m) return m[1];
  const b = html.match(/<body\b[^>]*>([\s\S]*)/i);
  return b ? b[1] : html;
}
function bodyHtml(html) {
  const b = html.match(/<body\b[^>]*>([\s\S]*)/i);
  return b ? b[1] : html;
}
const headingLevel = (tag) => (/^h[1-6]$/.test(tag) ? Number(tag[1]) : 0);

/* ---------- discovery and page type ---------- */
function discover(root) {
  const out = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !e.name.startsWith('.')) walk(full); }
      else if (/\.html?$/i.test(e.name) && !SKIP_FILES.has(e.name)) out.push(path.relative(root, full).split(path.sep).join('/'));
    }
  })(root);
  return out;
}
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function classify(rel) {
  if (rel === 'index.html') return { type: 'home' };
  if (rel === 'services/index.html') return { type: 'services-index' };
  if (rel === 'areas/index.html') return { type: 'areas-index' };
  let m = rel.match(/^services\/([^/]+)\.html$/);
  if (m) return { type: 'service', slug: m[1] };
  m = rel.match(/^areas\/([^/]+)\.html$/);
  if (m) return { type: 'city', slug: m[1] };
  return { type: 'other' };
}

/* ---------- item 1 ---------- */
function introSentences(blocks) {
  const h1 = blocks.findIndex((b) => b.tag === 'h1');
  // the "Last updated <date>" line (item 6) is a date stamp, not a sentence of the answer
  const isDateStamp = (b) => /^(?:last\s+)?updated\b/i.test(norm(b.text).trim()) && words(b.text) <= 8;
  const after = blocks.slice(h1 + 1).filter((b) => !headingLevel(b.tag) && !isDateStamp(b));
  let cand = after.filter((b) => b.tag === 'p');
  if (!cand.length) cand = after.filter((b) => words(b.text) >= 6);
  const out = [];
  for (const b of cand) { for (const s of sentences(b.text)) { out.push(s); if (out.length === 2) return out; } }
  return out;
}
function item1(page) {
  const two = page.intro;
  const flags = [];
  const text = two.join(' ');
  const wc = words(text);
  let topicOk; let whoText = norm(text); let topicLabel;
  if (page.type === 'service') {
    topicLabel = `the service ("${page.serviceNames[0]}")`;
    topicOk = page.serviceNames.some((n) => hasTerm(text, n));
    for (const n of page.serviceNames) whoText = whoText.replace(termRe(n, 'gi'), ' ');
  } else if (page.type === 'city') {
    topicLabel = `the city ("${page.city}")`;
    topicOk = hasExact(text, page.city);
  } else {
    topicLabel = `a served city or "${TERMS.serviceArea}"`;
    topicOk = TERMS.cities.concat(TERMS.serviceArea).some((c) => hasExact(text, c));
  }
  const bizOk = hasExact(whoText, TERMS.business);
  const whoOk = bizOk || new RegExp(TERMS.whoStem, 'i').test(whoText);
  const notDeclarative = two.filter((s) => !/\.["')\]\u2019\u201d]*$/.test(s));
  let misses = 0;
  if (!two.length) { flags.push('No sentence found in the main content after the H1.'); misses = 4; }
  else {
    const quote = () => (flags.length ? '' : ` First two sentences: "${text}"`);
    if (!topicOk) { flags.push(`The first two sentences do not name ${topicLabel}.${quote()}`); misses++; }
    if (!whoOk) { flags.push(`The first two sentences name neither "${TERMS.business}" nor a "${TERMS.whoStem}…" word${page.type === 'service' ? ' (apart from the service name)' : ''}.${quote()}`); misses++; }
    if (notDeclarative.length) { flags.push(`Not declarative (does not end with a full stop): "${notDeclarative.join('" / "')}"`); misses++; }
    if (wc > 60) { flags.push(`The first two sentences total ${wc} words (limit 60).${quote()}`); misses++; }
  }
  const status = flags.length ? 'fail' : 'pass';
  let borderline = null;
  if (status === 'fail' && misses === 1) borderline = 'fails one of the four proxy conditions only';
  else if (status === 'pass' && !bizOk) borderline = `passes on a "${TERMS.whoStem}…" word without the business name`;
  else if (status === 'pass' && wc >= 50) borderline = `passes at ${wc} words, close to the 60-word limit`;
  return { status, flags, borderline };
}

/* ---------- item 2 ---------- */
function item2(page) {
  const flags = [];
  const body = page.blocks.map((b) => b.text).join('\n');
  if (!hasExact(body, TERMS.business)) flags.push(`"${TERMS.business}" does not appear in the main content (the nav, footer and NAP block do not count).`);
  if (page.type === 'service' && !page.serviceNames.some((n) => hasTerm(body, n))) flags.push(`The service name "${page.serviceNames[0]}" does not appear in the main content.`);
  if (page.type === 'city') {
    if (!hasExact(body, page.city)) flags.push(`The page's city "${page.city}" does not appear in the main content.`);
  } else if (!TERMS.cities.some((c) => hasExact(body, c))) {
    flags.push(`No served city (for example "Hawthorne") appears in the main content; "${TERMS.serviceArea}" alone is not a city.`);
  }
  return { status: flags.length ? 'fail' : 'pass', flags };
}

/* ---------- items 3 and 4 ---------- */
const FAQ_HEADING = /\bFAQs?\b|frequently\s+asked|common\s+questions|questions\s+(we|people|customers|homeowners)\s+(get|ask)|questions\s+about|questions\s*(,|and|&)\s*answer/i;
const CUSTOMER_OPENER = /^(how|what|what's|why|when|where|who|which|can|could|do|does|did|is|are|am|should|will|would|have|has|must|may)\b/i;
const CUSTOMER_PRONOUN = /\b(i|my|me|we|our|you|your)\b/i;
function visibleFaq(blocks) {
  const start = blocks.findIndex((b) => headingLevel(b.tag) >= 2 && FAQ_HEADING.test(b.text));
  if (start === -1) return null;
  const level = headingLevel(blocks[start].tag);
  const pairs = [];
  for (let i = start + 1; i < blocks.length; i++) {
    const b = blocks[i]; const lv = headingLevel(b.tag);
    if (lv && lv <= level) break;
    const isQ = lv > level || b.tag === 'summary' || b.tag === 'dt' || (b.tag !== 'dd' && /\?["')\u2019\u201d]*$/.test(b.text) && sentences(b.text).length === 1);
    if (isQ) pairs.push({ q: b.text, a: [] });
    else if (pairs.length) pairs[pairs.length - 1].a.push(b.text);
  }
  return { heading: blocks[start].text, pairs: pairs.map((p) => ({ q: p.q, a: p.a.join(' ') })) };
}
function item3(page) {
  const faq = page.faq;
  const applies = page.type === 'service' || page.type === 'city' || !!faq;
  if (!applies) return { status: 'n/a', flags: [] };
  const flags = [];
  if (!faq) return { status: 'fail', flags: ['No visible FAQ heading (for example "Frequently asked questions") in the main content.'] };
  const answered = faq.pairs.filter((p) => p.a);
  if (answered.length < 3) flags.push(`The FAQ under "${faq.heading}" has ${answered.length} question/answer pair(s); at least 3 are needed.`);
  let onPhrasingOnly = 0; let wording = 0;
  for (const p of faq.pairs) {
    const q = norm(p.q);
    if (!p.a) flags.push(`Question has no visible answer: "${p.q}"`);
    if (!/\?$/.test(q)) { flags.push(`Does not end with a question mark: "${p.q}"`); wording++; continue; }
    const onTopic = page.topicTerms.some((t) => q.toLowerCase().includes(t.toLowerCase()));
    const customer = CUSTOMER_OPENER.test(q) || CUSTOMER_PRONOUN.test(q);
    if (!onTopic && !customer) { flags.push(`Neither mentions the page's topic nor reads as a customer's question: "${p.q}"`); wording++; }
    else if (!onTopic) onPhrasingOnly++;
  }
  const status = flags.length ? 'fail' : 'pass';
  let borderline = null;
  if (status === 'fail' && answered.length >= 3 && wording === flags.length) borderline = 'has 3 or more pairs and fails on question wording only';
  else if (status === 'pass' && onPhrasingOnly) borderline = `${onPhrasingOnly} question(s) pass on customer phrasing without a topic word`;
  return { status, flags, borderline };
}
function schemaFaq(html) {
  const found = []; let broken = 0;
  const re = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = re.exec(html))) {
    let data;
    try { data = JSON.parse(m[1]); } catch (e) { if (/FAQPage/.test(m[1])) broken++; continue; }
    (function visit(n) {
      if (Array.isArray(n)) return n.forEach(visit);
      if (!n || typeof n !== 'object') return;
      const t = [].concat(n['@type'] || []);
      if (t.includes('FAQPage')) found.push(n);
      if (n['@graph']) visit(n['@graph']);
    })(data);
  }
  const pairs = [];
  for (const f of found) {
    for (const q of [].concat(f.mainEntity || [])) {
      const ans = [].concat((q && q.acceptedAnswer) || [])[0] || {};
      pairs.push({ q: String((q && q.name) || ''), a: decode(String(ans.text || '').replace(/<[^>]+>/g, ' ')) });
    }
  }
  return { count: found.length, broken, pairs };
}
function item4(page, i3) {
  if (i3.status === 'n/a') return { status: 'n/a', flags: [] };
  const flags = [];
  const sch = page.schema; const vis = page.faq ? page.faq.pairs : [];
  if (!sch.count) {
    flags.push(sch.broken ? 'A JSON-LD block that mentions FAQPage does not parse as JSON.' : 'No FAQPage JSON-LD on the page.');
    return { status: 'fail', flags };
  }
  if (!vis.length) { flags.push('FAQPage JSON-LD is present but the page has no visible FAQ to match it.'); return { status: 'fail', flags }; }
  const key = (s) => norm(s);
  const byQ = new Map(sch.pairs.map((p) => [key(p.q), p]));
  for (const v of vis) {
    const s = byQ.get(key(v.q));
    if (!s) flags.push(`Visible question is missing from the FAQPage schema: "${v.q}"`);
    else if (key(s.a) !== key(v.a)) flags.push(`Schema answer differs from the visible answer for "${v.q}". Visible: "${v.a}" Schema: "${s.a}"`);
  }
  const visQ = new Set(vis.map((v) => key(v.q)));
  for (const s of sch.pairs) if (!visQ.has(key(s.q))) flags.push(`Schema question is not in the visible FAQ: "${s.q}"`);
  return { status: flags.length ? 'fail' : 'pass', flags };
}

/* ---------- item 5 ---------- */
const MONTHS = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?';
const DATE_PATTERNS = [
  `${MONTHS}\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4}`,
  `\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTHS},?\\s+\\d{4}`,
  '\\d{4}-\\d{2}-\\d{2}',
  '\\d{1,2}/\\d{1,2}/\\d{2,4}',
  `${MONTHS}\\s+\\d{4}`,
];
const DATE_RE = new RegExp('\\b(?:' + DATE_PATTERNS.join('|') + ')\\b', 'gi');
const EXEMPT = [
  /4249\s+W\.?\s+138th\s+St\.?\s*(?:#\s*B)?/gi,          // address
  /(?:\+?1[\s.-]?)?\(?\b310\)?[\s.-]?617[\s.-]?9503\b/g,  // phone
  /\b1155035\b/g,                                          // licence number
  /\b90250\b/g,                                            // ZIP
  DATE_RE,                                                 // dates
  /\b(?:19|20)\d{2}\b(?!\s*(?:gallons?|years?|minutes?|hours?|homes|customers|jobs|calls|%|percent))/gi, // a bare year
];
const NUMWORD = '(?:\\d[\\d,]*|one|two|three|four|five|six|seven|eight|nine|ten)';
const STAT_PATTERNS = [
  /\d[\d,]*(?:\.\d+)?\s?(?:%|percent\b|per\s?cent\b)/gi,
  new RegExp(`\\b${NUMWORD}(?:\\s+times)?\\s+(?:out\\s+of|in)\\s+(?:every\\s+)?(?:\\d[\\d,]*|two|three|four|five|six|seven|eight|nine|ten|a\\s+hundred)\\b`, 'gi'),
  /\$\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:dollars|bucks)\b/gi,
  /(?<![\w/])24\s*\/\s*7(?![\w/])/g,                                   // "24/7" (owner's Hours rule)
  /(?<![\w/#.-])\d[\d,]*(?:\.\d+)?\+?(?:\s?(?:-|to|\u2013)\s?\d[\d,]*(?:\.\d+)?)?(?:\s|-)?(?:gallons?|gal|years?|yrs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|seconds?|degrees|psi|gpm|feet|ft|homes|households|homeowners|customers|clients|jobs|calls|times|thousand|million|billion)\b/gi,
];
const SOURCE_TEXT = /\bsources?\s*:\s*\S|\baccording\s+to\s+(?:the\s+|a\s+)?[A-Z]/;
/* Permitted wording (design-audit/scripts/permitted-wording.json). Only "page
   text" entries apply here; geo-audit reads no meta tags. An entry exempts its
   `string` only where one element's whole text (a block, or an inline element
   inside it) equals `context` when set, else `string`, on a page its `pages`
   globs match. Nothing wider. */
let PERMITTED = null;
function readPermitted() {
  let j;
  try { j = JSON.parse(fs.readFileSync(PERMITTED_FILE, 'utf8')); } catch (e) { fail(`cannot read ${PERMITTED_FILE} (item 5 permitted wording, owned by design-audit): ${e.message}`); }
  if (!j || !Array.isArray(j.entries)) fail(`no "entries" array in ${PERMITTED_FILE}`);
  const str = (v) => typeof v === 'string' && v.trim() !== '';
  return j.entries.map((e, i) => {
    if (!e || !str(e.id) || !str(e.string) || !Array.isArray(e.pages) || !e.pages.length || !e.pages.every(str)) fail(`entry ${i + 1} of ${PERMITTED_FILE} needs "id", "string" and a "pages" list`);
    if (e.context !== undefined && !str(e.context)) fail(`entry ${i + 1} of ${PERMITTED_FILE}: "context" must be text`);
    return { id: e.id, in: e.in, string: norm(e.string), context: e.context === undefined ? null : norm(e.context), pages: e.pages };
  });
}
const globOk = (pat, p) => new RegExp('^' + String(pat).split('*').map(esc).join('[^/]*') + '$').test(p);
const PERMITTED_MARK = '[permitted wording]';
function permitBlock(b, entries, used) {
  let text = norm(b.text);
  const units = [text].concat(b.inline.map(norm));
  for (const e of entries) {
    const target = e.context || e.string;
    let n = units.filter((u) => u === target).length;
    while (n-- > 0) {
      const at = text.indexOf(target);
      if (at === -1) break;
      used.add(e.id);
      text = text.slice(0, at) + target.replace(e.string, PERMITTED_MARK) + text.slice(at + target.length);
    }
  }
  return text;
}
function item5(page) {
  const flags = [];
  if (!PERMITTED) PERMITTED = readPermitted();
  const entries = PERMITTED.filter((e) => e.in === 'page text' && e.pages.some((g) => globOk(g, page.path)));
  const used = new Set();
  for (const b of page.blocks) {
    const sourced = b.cite || b.links.some((h) => /^https?:\/\//i.test(h)) || SOURCE_TEXT.test(b.text);
    if (sourced) continue;
    const text = entries.length ? permitBlock(b, entries, used) : b.text;
    for (const s of sentences(text)) {
      let t = norm(s);
      for (const re of EXEMPT) t = t.replace(re, ' ');
      const hits = [];
      for (const re of STAT_PATTERNS) { t = t.replace(re, (m) => { hits.push(m.trim()); return ' '; }); }
      if (hits.length) flags.push(`Unsourced figure "${hits.join('", "')}" in: "${s}"`);
    }
  }
  const r = { status: flags.length ? 'fail' : 'pass', flags };
  if (used.size) r.detail = `permitted wording not counted (design-audit/scripts/permitted-wording.json): ${PERMITTED.filter((e) => used.has(e.id)).map((e) => `"${e.string}" (${e.id})`).join(', ')}`;
  return r;
}

/* ---------- item 6 ---------- */
function parseDate(s) {
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const mon = (w) => MON.indexOf(w.slice(0, 3).toLowerCase()) + 1;
  let y; let mo; let d = 1; let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) { mo = +m[1]; d = +m[2]; y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; }
  else if ((m = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/))) { mo = mon(m[1]); d = +m[2]; y = +m[3]; }
  else if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\.?,?\s+(\d{4})$/))) { d = +m[1]; mo = mon(m[2]); y = +m[3]; }
  else if ((m = s.match(/^([A-Za-z]+)\.?\s+(\d{4})$/))) { mo = mon(m[1]); y = +m[2]; }
  else return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (!mo || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}
function item6(page) {
  const re = new RegExp('\\b(?:last\\s+)?updated\\b\\s*(?:on\\b)?\\s*[:\\u2013\\u2014-]?\\s*(' + DATE_PATTERNS.join('|') + ')(?![A-Za-z0-9])', 'i');
  for (const b of page.visibleBlocks) {
    const m = norm(b.text).match(re);
    if (!m) continue;
    const iso = parseDate(m[1]);
    if (iso) return { status: 'pass', flags: [], detail: `"${m[0]}" (${iso})${b.times.length ? ', in a <time datetime> element' : ', not in a <time datetime> element'}` };
    return { status: 'fail', flags: [`"${m[0]}" is shown but "${m[1]}" is not a real date.`] };
  }
  return { status: 'fail', flags: ['No visible "Last updated <date>" or "Updated <date>" text on the page.'] };
}

/* ---------- item 7 ---------- */
const fillerNorm = (s) => norm(s).toLowerCase().replace(/[-\u2010-\u2015]/g, ' ').replace(/\s+/g, ' ');
const FILLER_RES = FILLER.map((p) => fillerNorm(p)).sort((a, b) => b.length - a.length)
  .map((p) => ({ p, re: new RegExp('(?<![a-z0-9])' + esc(p) + '(?![a-z0-9])', 'g') }));
function item7(page) {
  const flags = [];
  for (const b of page.blocks) {
    for (const s of sentences(b.text)) {
      let t = fillerNorm(s);
      const hits = [];
      for (const f of FILLER_RES) t = t.replace(f.re, () => { hits.push(f.p); return ' | '; });
      if (hits.length) flags.push(`Filler "${hits.join('", "')}" in: "${s}"`);
    }
  }
  return { status: flags.length ? 'fail' : 'pass', flags };
}

/* ---------- one page ---------- */
function auditPage(root, rel) {
  const html = fs.readFileSync(path.join(root, rel), 'utf8');
  const c = classify(rel);
  const blocks = parseBlocks(mainHtml(html), MAIN_SKIP_TAGS, MAIN_SKIP_CLASS);
  const page = { path: rel, type: c.type, blocks };
  page.visibleBlocks = parseBlocks(bodyHtml(html), PAGE_SKIP_TAGS, PAGE_SKIP_CLASS);
  const h1 = (blocks.find((b) => b.tag === 'h1') || {}).text || '';
  if (c.type === 'service') {
    const s = TERMS.services[c.slug];
    page.serviceNames = s ? s.names : [h1 || c.slug.replace(/-/g, ' ')];
    page.topicTerms = (s ? s.names.concat(s.topic) : page.serviceNames).concat(TERMS.whoStem);
  } else if (c.type === 'city') {
    page.city = TERMS.cities.find((x) => slugify(x) === c.slug) || TERMS.cities.find((x) => hasExact(h1, x)) || c.slug.replace(/-/g, ' ');
    page.topicTerms = [page.city, TERMS.whoStem];
  } else {
    page.topicTerms = [TERMS.whoStem, TERMS.serviceArea].concat(TERMS.cities);
  }
  page.intro = introSentences(blocks);
  page.faq = visibleFaq(blocks);
  page.schema = schemaFaq(html);
  const r1 = item1(page); const r2 = item2(page); const r3 = item3(page); const r4 = item4(page, r3);
  const results = [r1, r2, r3, r4, item5(page), item6(page), item7(page)];
  const items = results.map((r, i) => {
    const it = { id: i + 1, name: ITEM_NAMES[i + 1], status: r.status, flags: r.flags };
    if (r.detail) it.detail = r.detail;
    if (r.borderline) it.borderline = r.borderline;
    return it;
  });
  return {
    path: rel, type: c.type, score: 0, items,
    evidence: {
      firstTwoSentences: page.intro,
      firstTwoSentencesWords: words(page.intro.join(' ')),
      faqQuestions: page.faq ? page.faq.pairs.map((p) => p.q) : [],
    },
  };
}
function scorePage(p) {
  const applicable = p.items.filter((i) => i.status !== 'n/a');
  p.score = applicable.length ? Math.round((applicable.filter((i) => i.status === 'pass').length / applicable.length) * 100) : 100;
}

/* ---------- overrides (judgment step: items 1 and 3 only) ---------- */
function applyOverrides(pages, file) {
  let list;
  try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { fail(`Cannot read overrides file ${file}: ${e.message}`); }
  if (!Array.isArray(list)) fail('Overrides file must be a JSON array.');
  for (const o of list) {
    if (o.id !== 1 && o.id !== 3) fail(`Override for item ${o.id} refused: only items 1 and 3 may be overturned.`);
    if (o.status !== 'pass' && o.status !== 'fail') fail('Override status must be "pass" or "fail".');
    if (!o.reason || String(o.reason).trim().length < 10) fail(`Override for ${o.path} item ${o.id} needs a written reason.`);
    const page = pages.find((p) => p.path === o.path);
    if (!page) fail(`Override names a page that was not audited: ${o.path}`);
    const item = page.items[o.id - 1];
    if (item.status === 'n/a') fail(`Override refused: item ${o.id} is n/a on ${o.path}.`);
    if (item.status === o.status) continue;
    item.overturned = { scriptStatus: item.status, by: 'auditor', reason: String(o.reason).trim() };
    item.status = o.status;
  }
}

/* ---------- report ---------- */
function toMarkdown(r) {
  const L = [];
  L.push(`# GEO audit: ${r.label}`, '');
  L.push(`Date: ${r.date}  `, `Root: \`${r.root}\`  `, `Pages audited: ${r.pages.length}`, '');
  L.push(`**Site score: ${r.summary.itemsPassed}/${r.summary.itemsTotal} checklist items pass (${r.summary.score}%). Average page quotability: ${r.summary.averagePageScore}%.**`, '');
  L.push('A site item passes only if it passes on every page where it applies. Checked against `.claude/skills/geo-audit/checklist.md`; nothing outside that checklist is reported.', '');
  L.push('## Checklist items', '', '| # | Item | Site result | Pages failing |', '| --- | --- | --- | --- |');
  for (const s of r.summary.items) L.push(`| ${s.id} | ${s.name} | ${s.status} | ${s.failing.length ? s.failing.length + ' of ' + s.applies : s.applies ? '0 of ' + s.applies : 'applies to no page'} |`);
  L.push('', '## Pages', '', '| Page | Type | Score | 1 | 2 | 3 | 4 | 5 | 6 | 7 |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const p of r.pages) L.push(`| \`${p.path}\` | ${p.type} | ${p.score}% | ${p.items.map((i) => i.status + (i.overturned ? '*' : '')).join(' | ')} |`);
  if (r.pages.some((p) => p.items.some((i) => i.overturned))) L.push('', '\\* overturned by the auditor in the judgment step; see the page\'s flags.');
  const flagged = r.pages.filter((p) => p.items.some((i) => i.status === 'fail' || i.overturned));
  if (flagged.length) {
    L.push('', '## Flags');
    for (const p of flagged) {
      L.push('', `### \`${p.path}\` (${p.type}, ${p.score}%)`, '');
      for (const i of p.items) {
        if (i.overturned) L.push(`- **${i.id}. ${i.name}**: ${i.status}. Overturned by the auditor (script said ${i.overturned.scriptStatus}): ${i.overturned.reason}`);
        if (i.status !== 'fail' && !i.overturned) continue;
        if (i.status === 'fail' && !i.overturned) L.push(`- **${i.id}. ${i.name}**: fail`);
        for (const f of i.flags) L.push(`  - ${f}`);
      }
    }
  }
  L.push('', '## For the judgment step (items 1 and 3 only)', '');
  const border = r.pages.filter((p) => p.items.some((i) => i.borderline));
  if (!border.length) L.push('No page is marked borderline.');
  for (const p of border) {
    L.push(`### \`${p.path}\``, '');
    for (const i of p.items.filter((x) => x.borderline)) L.push(`- Item ${i.id} (${i.overturned ? i.overturned.scriptStatus : i.status} by script): ${i.borderline}.`);
    L.push(`- First two sentences (${p.evidence.firstTwoSentencesWords} words): ${p.evidence.firstTwoSentences.length ? '"' + p.evidence.firstTwoSentences.join(' ') + '"' : 'none found'}`);
    L.push(`- FAQ questions: ${p.evidence.faqQuestions.length ? p.evidence.faqQuestions.map((q) => '"' + q + '"').join('; ') : 'none found'}`, '');
  }
  return L.join('\n').replace(/\n+$/, '') + '\n';
}

/* ---------- main ---------- */
function main() {
  const a = parseArgs(process.argv);
  if (!a.root || !a.label) fail('--root and --label are required.');
  if (!/^[\w.-]+$/.test(a.label)) fail('--label may contain letters, digits, dot, dash and underscore only.');
  const root = path.resolve(a.root);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) fail(`--root is not a directory: ${a.root}`);
  const outDir = path.resolve(a.out || path.join(REPO, 'reports', 'geo-audit'));
  const d = new Date();
  const date = a.date || `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const files = discover(root);
  if (!files.length) fail(`No public HTML pages found under ${a.root}`);
  const pages = files.map((f) => auditPage(root, f));
  if (a.overrides) applyOverrides(pages, path.resolve(a.overrides));
  pages.forEach(scorePage);

  const items = [1, 2, 3, 4, 5, 6, 7].map((id) => {
    const on = pages.filter((p) => p.items[id - 1].status !== 'n/a');
    const failing = on.filter((p) => p.items[id - 1].status === 'fail').map((p) => p.path);
    return { id, name: ITEM_NAMES[id], status: failing.length ? 'fail' : 'pass', applies: on.length, failing };
  });
  const itemsPassed = items.filter((i) => i.status === 'pass').length;
  const report = {
    label: a.label, date,
    root: path.relative(REPO, root).split(path.sep).join('/') || '.',
    pages,
    summary: {
      itemsTotal: 7, itemsPassed,
      score: Math.round((itemsPassed / 7) * 100),
      averagePageScore: Math.round(pages.reduce((s, p) => s + p.score, 0) / pages.length),
      items,
    },
  };
  fs.mkdirSync(outDir, { recursive: true });
  const jsonPath = path.join(outDir, `${a.label}.json`);
  const mdPath = path.join(outDir, `${a.label}.md`);
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n');
  fs.writeFileSync(mdPath, toMarkdown(report));

  console.log(`geo-audit ${a.label}: ${itemsPassed}/7 items pass (${report.summary.score}%), average page quotability ${report.summary.averagePageScore}%, ${pages.length} page(s).`);
  for (const i of items) console.log(`  ${i.id}. ${i.name}: ${i.status}${i.failing.length ? ` (${i.failing.length} of ${i.applies} pages fail)` : ''}`);
  console.log(`Reports: ${path.relative(process.cwd(), jsonPath)} and ${path.relative(process.cwd(), mdPath)}`);
  process.exit(itemsPassed === 7 ? 0 : 1);
}
main();
