#!/usr/bin/env node
'use strict';
/* site-update: build-side self-check for the generated city pages.
   NOT a grade (design-audit / seo-audit grade; the builder never does).

     node .claude/skills/site-update/scripts/check-city-copy.cjs --root . \
          [--max-share 0.40] [--min-unique 8] [--allow-partial] [--json out.json]

   City pages are <root>/areas/<city-slug>.html (everything in areas/ except
   index.html). The rule set this enforces is in ../SKILL.md, "City copy rules".

   C1  fixed elements: click-to-call, booking button, exact NAP, licence
       (same checks as verify-fixed-elements) AND, inside <main>, a
       tel:+13106179503 link showing (310) 617-9503 and a data-book button.
   C2  one <h1> naming the city; <title> names the city; titles and meta
       descriptions unique across city pages; the page names no other
       listed city in its <h1> or <title>.
   C3  no banned pattern in <main>, <title> or the meta description.
   C4  no digit in <main> other than the phone, the address and the licence.
   C5  uniqueness: with every listed city name replaced by one token, no two
       city pages share more than --max-share of their body sentences
       (shared / the smaller page's count), and each page has at least
       --min-unique body sentences found on no other city page.
   C6  no body sentence of 8+ words copied from a services/<slug>.html page.
   C7  links: 3+ service pages and 2+ other city pages linked from <main>,
       all resolving; a link to the areas index.
   C8  site wiring: areas/index.html links every city page; every city page
       is linked from at least one services/*.html <main>; every public page
       has an areas/index.html link in its nav and in its footer.
   C9  one page per listed city, no page for an unlisted name
       (skipped with --allow-partial, for fixtures).

   A "body sentence" is a sentence of 5+ words inside a <p>, <li>, <dt> or
   <dd> in <main>. Headings, buttons and link cards do not count.

   Exit 0 = nothing found, 1 = at least one failure, 2 = usage error. */
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');

const args = L.parseArgs(process.argv);
if (!args.root || args.root === true) {
  console.error('usage: check-city-copy.cjs --root <dir> [--max-share 0.40] [--min-unique 8] [--allow-partial] [--json <file>]');
  process.exit(2);
}
const root = path.resolve(args.root);
const MAX_SHARE = args['max-share'] !== undefined ? Number(args['max-share']) : 0.40;
const MIN_UNIQUE = args['min-unique'] !== undefined ? Number(args['min-unique']) : 8;
if (!(MAX_SHARE >= 0 && MAX_SHARE <= 1) || !(MIN_UNIQUE >= 0)) {
  console.error('--max-share must be 0..1 and --min-unique a number'); process.exit(2);
}
const areasDir = path.join(root, 'areas');
const servicesDir = path.join(root, 'services');

const CITIES = L.loadCities(root);
const bySlug = Object.fromEntries(CITIES.map(c => [L.slugify(c), c]));
const cityAlt = CITIES.slice().sort((a, b) => b.length - a.length)
  .map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')).join('|');
const cityRe = new RegExp('\\b(?:' + cityAlt + ')\\b', 'gi');

const failures = [];
const fail = (page, id, msg) => failures.push({ page, id, msg });

/* ------------------------------------------------------------ banned */
const C = '\\{city\\}';
const BANNED = [
  ['digits + distance/time unit', /\b\d+(?:[.,]\d+)?\s*-?\s*(?:miles?|mi|km|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?|yrs?|blocks?)\b/i],
  ['dollar sign', /\$/],
  ['percent sign', /%|\bpercent\b/i],
  ['review / rating wording', /\b(?:reviews?|reviewed|testimonials?|top-rated|highly rated|best-rated|\w+-star|stars?|customers? (?:say|said|tell|told|love|rave)|clients? (?:say|said|love)|recommended by|trusted by|voted|award(?:s|ed|-winning)?|number one|best plumber)\b|#1\b/i],
  ['distance, drive time or response time', /\b(?:(?:minutes?|miles?|blocks?|moments?) (?:away|from)|short (?:drive|trip|hop)|drive time|driving distance|response times?|arrival times?|around the corner|next door to|down the (?:road|street) from|(?:north|south|east|west) of|neighbou?ring (?:city|cities|town|towns|area|areas)|nearby (?:city|cities|town|towns|area|areas)|close to (?:our|the) shop)\b/i],
  ['unconfirmed business claim', /\b(?:24\/7|24-hour|24 hours?|same[- ]day|same[- ]week|insured|bonded|trip charge|flat (?:quote|quotes|rate|number|price|fee)|free (?:estimate|estimates|quote|quotes)|guarantee[ds]?|warranty|warranties|discount|coupon|financing|years? (?:of experience|in business|on the tools)|since (?:19|20)\d\d|family[- ](?:owned|run)|locally owned|decades?|our (?:team|crew|technicians|plumbers) of)\b/i],
  ['local detail about the city', /\b(?:neighbou?rhoods?|landmarks?|population|residents|zip codes?|downtown|boulevard|avenue|pier|airport|freeway|built in the|older homes|housing stock|water hardness|hard water in|grains per gallon)\b/i],
  ['claim about the city', new RegExp('\\b(?:homes?|houses?|housing|pipes?|piping|water|soil|streets?|properties|buildings|customers|clients|jobs|calls)\\s+(?:in|of|around|across|throughout)\\s+' + C + '|' + C + "(?:'s)?\\s+(?:homes?|houses?|housing|pipes?|piping|water|soil|streets?|properties|buildings|customers|clients|residents|homeowners|neighbou?rhoods?)\\b", 'i')]
];

function normCity(s) { return s.replace(cityRe, '{city}'); }

function bodySentences(mainHtml) {
  const out = [];
  const vis = L.stripNonVisible(mainHtml);
  const re = /<(p|li|dt|dd)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(vis))) {
    const t = L.text(m[2]);
    t.split(/(?<=[.?!])\s+(?=[A-Z("'])/).forEach(s => {
      s = s.trim();
      if (s.split(/\s+/).length >= 5) out.push(s);
    });
  }
  return out;
}
const key = s => normCity(s).toLowerCase().replace(/[^a-z0-9{} ]+/g, ' ').replace(/\s+/g, ' ').trim();

/* ------------------------------------------------------------ load */
if (!fs.existsSync(areasDir)) {
  console.error('FAIL  no areas/ directory under ' + root);
  process.exit(1);
}
const cityPages = fs.readdirSync(areasDir)
  .filter(f => f.endsWith('.html') && f !== 'index.html').sort()
  .map(f => {
    const html = fs.readFileSync(path.join(areasDir, f), 'utf8');
    const slug = f.replace(/\.html$/, '');
    const main = L.section(html, 'main');
    const sentences = bodySentences(main);
    return {
      rel: 'areas/' + f, slug, city: bySlug[slug] || null, html, main,
      sentences, keys: new Set(sentences.map(key))
    };
  });
if (!cityPages.length) { console.error('FAIL  no city pages in ' + areasDir); process.exit(1); }

/* service-page sentences (for C6) and link targets */
const servicePages = fs.existsSync(servicesDir)
  ? fs.readdirSync(servicesDir).filter(f => f.endsWith('.html')).sort().map(f => {
      const html = fs.readFileSync(path.join(servicesDir, f), 'utf8');
      return { rel: 'services/' + f, file: f, html, main: L.section(html, 'main') };
    })
  : [];
const serviceLong = new Map();
servicePages.filter(s => s.file !== 'index.html').forEach(s => {
  bodySentences(s.main).filter(x => x.split(/\s+/).length >= 8)
    .forEach(x => serviceLong.set(key(x), s.rel));
});

/* ------------------------------------------------------------ per page */
const titles = new Map(), descs = new Map();
for (const pg of cityPages) {
  /* C9 (name known) */
  if (!pg.city) fail(pg.rel, 'C9', `"${pg.slug}" is not the slug of a city in the AGENTS.md list`);
  const cityName = pg.city || pg.slug;

  /* C1 */
  L.fixedChecks(pg.html).filter(c => !c.pass)
    .forEach(c => fail(pg.rel, 'C1', `${c.name}: ${c.detail}`));
  if (!pg.main) fail(pg.rel, 'C1', 'no <main> element');
  else {
    if (!L.telLinks(pg.main).some(t => t.href === L.FACTS.tel && t.text.includes(L.FACTS.phone)))
      fail(pg.rel, 'C1', `<main> has no ${L.FACTS.tel} link showing ${L.FACTS.phone}`);
    if (!L.hasBookButton(pg.main)) fail(pg.rel, 'C1', '<main> has no data-book button');
  }

  /* C2 */
  const h1s = [...L.stripNonVisible(pg.html).matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => L.text(m[1]));
  const title = L.text((pg.html.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1]);
  const desc = L.decode((pg.html.match(/<meta\b[^>]*name\s*=\s*["']description["'][^>]*content\s*=\s*"([^"]*)"/i) || [, ''])[1]);
  if (h1s.length !== 1) fail(pg.rel, 'C2', `${h1s.length} <h1> elements (need exactly 1)`);
  else if (!h1s[0].toLowerCase().includes(cityName.toLowerCase())) fail(pg.rel, 'C2', `<h1> "${h1s[0]}" does not name ${cityName}`);
  if (!title.toLowerCase().includes(cityName.toLowerCase())) fail(pg.rel, 'C2', `<title> "${title}" does not name ${cityName}`);
  if (!desc) fail(pg.rel, 'C2', 'no meta description');
  for (const [label, val] of [['<h1>', h1s[0] || ''], ['<title>', title]]) {
    const others = (val.match(cityRe) || []).filter(c => c.toLowerCase() !== cityName.toLowerCase());
    if (others.length) fail(pg.rel, 'C2', `${label} names another city: ${others.join(', ')}`);
  }
  if (titles.has(title)) fail(pg.rel, 'C2', `<title> duplicates ${titles.get(title)}`); else titles.set(title, pg.rel);
  if (desc) { if (descs.has(desc)) fail(pg.rel, 'C2', `meta description duplicates ${descs.get(desc)}`); else descs.set(desc, pg.rel); }
  if (desc && key(desc) && cityPages.some(o => o !== pg && o._descKey === key(desc)))
    fail(pg.rel, 'C2', 'meta description differs from another city page only by the city name');
  pg._descKey = desc ? key(desc) : '';

  /* C3 */
  const mainText = L.text(pg.main);
  const scan = [['<title>', title], ['meta description', desc], ...L.blocks(pg.main).map(b => ['<main>', b])];
  const seen = new Set();
  for (const [where, raw] of scan) {
    const t = normCity(raw);
    for (const [name, re] of BANNED) {
      const m = t.match(re);
      if (!m) continue;
      const at = Math.max(0, m.index - 40);
      const msg = `${name} in ${where}: "${(at ? '...' : '') + t.slice(at, m.index + m[0].length + 40).trim()}"`;
      if (!seen.has(msg)) { seen.add(msg); fail(pg.rel, 'C3', msg); }
    }
  }

  /* C4 */
  const allowed = [L.FACTS.phone, L.FACTS.address, L.FACTS.street, L.FACTS.licence, L.FACTS.licNo, 'Hawthorne, CA ' + L.FACTS.zip];
  let rest = mainText;
  allowed.forEach(a => { rest = rest.split(a).join(' '); });
  const dm = rest.match(/.{0,30}\d+.{0,30}/);
  if (dm) fail(pg.rel, 'C4', `figure in <main> that is not the phone, address or licence: "...${dm[0].trim()}..."`);

  /* C6 */
  pg.sentences.filter(s => s.split(/\s+/).length >= 8).forEach(s => {
    const src = serviceLong.get(key(s));
    if (src) fail(pg.rel, 'C6', `sentence copied from ${src}: "${s.slice(0, 90)}"`);
  });

  /* C7 */
  const links = L.hrefs(pg.main).map(h => h.split('#')[0].split('?')[0]);
  const svc = [...new Set(links.filter(h => /^\.\.\/services\/[a-z0-9-]+\.html$/.test(h) && !/\/index\.html$/.test(h)))];
  const sib = [...new Set(links.filter(h => /^[a-z0-9-]+\.html$/.test(h) && h !== 'index.html' && h !== pg.slug + '.html'))];
  if (svc.length < 3) fail(pg.rel, 'C7', `${svc.length} service-page links in <main> (need 3 or more)`);
  if (sib.length < 2) fail(pg.rel, 'C7', `${sib.length} links to other city pages in <main> (need 2 or more)`);
  if (!L.hrefs(pg.html).some(h => h === 'index.html')) fail(pg.rel, 'C7', 'no link to the areas index (index.html)');
  [...svc, ...sib].forEach(h => {
    if (!fs.existsSync(path.resolve(areasDir, h))) fail(pg.rel, 'C7', `link target does not exist: ${h}`);
  });
}

/* ------------------------------------------------------------ C5 pairwise */
for (let i = 0; i < cityPages.length; i++) {
  const a = cityPages[i];
  if (a.keys.size === 0) { fail(a.rel, 'C5', 'no body sentences in <main>'); continue; }
  const elsewhere = new Set();
  cityPages.forEach((o, j) => { if (j !== i) o.keys.forEach(k => elsewhere.add(k)); });
  const unique = [...a.keys].filter(k => !elsewhere.has(k)).length;
  a.unique = unique;
  if (unique < MIN_UNIQUE) fail(a.rel, 'C5', `${unique} body sentences unique to this page (need ${MIN_UNIQUE} or more)`);
  for (let j = i + 1; j < cityPages.length; j++) {
    const b = cityPages[j];
    if (b.keys.size === 0) continue;
    const shared = [...a.keys].filter(k => b.keys.has(k)).length;
    const share = shared / Math.min(a.keys.size, b.keys.size);
    if (share > MAX_SHARE) {
      const only = shared === a.keys.size && shared === b.keys.size ? ' -- the pages differ only by the city name' : '';
      fail(a.rel, 'C5', `shares ${shared} of ${Math.min(a.keys.size, b.keys.size)} body sentences ` +
        `(${Math.round(share * 100)}%, limit ${Math.round(MAX_SHARE * 100)}%) with ${b.rel}${only}`);
    }
  }
}

/* ------------------------------------------------------------ C8 wiring */
const idxFile = path.join(areasDir, 'index.html');
if (!fs.existsSync(idxFile)) fail('areas/index.html', 'C8', 'areas/index.html does not exist');
else {
  const idx = fs.readFileSync(idxFile, 'utf8');
  const hs = new Set(L.hrefs(L.section(idx, 'main')));
  cityPages.forEach(p => { if (!hs.has(p.slug + '.html')) fail('areas/index.html', 'C8', `does not link ${p.slug}.html`); });
  L.fixedChecks(idx).filter(c => !c.pass).forEach(c => fail('areas/index.html', 'C1', `${c.name}: ${c.detail}`));
}
if (servicePages.length) {
  const linked = new Set();
  servicePages.forEach(s => L.hrefs(s.main).forEach(h => {
    const m = h.match(/^\.\.\/areas\/([a-z0-9-]+)\.html$/); if (m) linked.add(m[1]);
  }));
  cityPages.forEach(p => { if (!linked.has(p.slug)) fail(p.rel, 'C8', 'no services/*.html page links to this city page from its <main>'); });
}
for (const pg of L.publicPages(root)) {
  const navHtml = L.section(pg.html, 'header');
  const footHtml = L.section(pg.html, 'footer');
  const hasAreas = h => L.hrefs(h).some(x => /(^|\/)areas\/index\.html$/.test(x) || (pg.rel.startsWith('areas/') && x === 'index.html'));
  if (!hasAreas(navHtml)) fail(pg.rel, 'C8', 'nav has no "Areas" link to areas/index.html');
  if (!hasAreas(footHtml)) fail(pg.rel, 'C8', 'footer has no "Areas" link to areas/index.html');
}

/* ------------------------------------------------------------ C9 coverage */
if (!args['allow-partial']) {
  const have = new Set(cityPages.map(p => p.slug));
  CITIES.forEach(c => { if (!have.has(L.slugify(c))) fail('areas/' + L.slugify(c) + '.html', 'C9', `no page for ${c}`); });
}

/* ------------------------------------------------------------ report */
cityPages.forEach(p => {
  const n = failures.filter(f => f.page === p.rel).length;
  console.log(`${n ? 'FAIL' : 'ok  '}  ${p.rel}  (${p.keys.size} body sentences, ${p.unique === undefined ? 0 : p.unique} unique)`);
});
if (failures.length) {
  console.log('');
  failures.forEach(f => console.log(`FAIL  ${f.id}  ${f.page}: ${f.msg}`));
}
console.log(`\n${cityPages.length} city pages, ${failures.length} failure(s). ` +
  `Limits: max shared ${Math.round(MAX_SHARE * 100)}%, min unique ${MIN_UNIQUE}. Build-side self-check only; not a grade.`);
if (typeof args.json === 'string') {
  fs.writeFileSync(path.resolve(args.json), JSON.stringify({
    tool: 'site-update/check-city-copy', kind: 'build-side self-check (not a grade)',
    root, maxShare: MAX_SHARE, minUnique: MIN_UNIQUE,
    pages: cityPages.map(p => ({ page: p.rel, city: p.city, bodySentences: p.keys.size, unique: p.unique || 0 })),
    failures
  }, null, 2));
}
process.exit(failures.length ? 1 : 0);
