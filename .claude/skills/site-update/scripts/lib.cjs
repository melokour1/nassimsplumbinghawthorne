'use strict';
/* Shared helpers for the site-update build-side self-checks.
   Node built-ins only. CommonJS because package.json sets "type":"module". */
const fs = require('fs');
const path = require('path');

/* Confirmed facts, AGENTS.md section 1. Character for character. */
const FACTS = {
  legal: "Nassim's Plumbing LLC",
  street: '4249 W 138th St #B',
  address: '4249 W 138th St #B, Hawthorne, CA 90250',
  phone: '(310) 617-9503',
  tel: 'tel:+13106179503',
  sms: 'sms:+13106179503',
  licence: 'CA Lic. No 1155035',
  licNo: '1155035',
  zip: '90250'
};

/* AGENTS.md section 2, site order. Used when <root>/AGENTS.md is absent. */
const DEFAULT_CITIES = [
  'Torrance', 'Inglewood', 'Gardena', 'El Segundo', 'Lawndale', 'Hawthorne',
  'Manhattan Beach', 'Redondo Beach', 'Hermosa Beach', 'Westchester',
  'Playa del Rey', 'Carson', 'Lomita', 'Harbor City', 'Palos Verdes',
  'Marina del Rey'
];

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/* The city list: AGENTS.md ("In site order: A, B, ... .") when the root has
   one, else the embedded copy. */
function loadCities(root) {
  const f = path.join(root, 'AGENTS.md');
  if (fs.existsSync(f)) {
    const m = fs.readFileSync(f, 'utf8').match(/In site order:\s*([\s\S]*?)\.\s*\n/);
    if (m) {
      const list = m[1].replace(/\s+/g, ' ').split(',').map(s => s.trim()).filter(Boolean);
      if (list.length) return list;
    }
  }
  return DEFAULT_CITIES.slice();
}

const ENT = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"',
  mdash: '—', ndash: '–', middot: '·', copy: '©', hellip: '...'
};
function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (n in ENT ? ENT[n] : m))
    .replace(/[‘’]/g, "'");   // typographic apostrophe == straight for comparison
}

function stripNonVisible(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ');
}

/* Visible text. <br> becomes brSep so "street<br>city" reads "street, city". */
function text(html, brSep) {
  return decode(
    stripNonVisible(html)
      .replace(/<br\s*\/?>/gi, brSep === undefined ? ' ' : brSep)
      .replace(/<[^>]+>/g, ' ')
  ).replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
}

/* Visible text split at block-level boundaries, one string per block, so a
   pattern cannot match across a heading and the card that follows it. */
function blocks(html) {
  return stripNonVisible(html)
    .replace(/\s+/g, ' ')
    .replace(/<\/?(?:p|li|ul|ol|div|section|article|aside|h[1-6]|dt|dd|dl|button|br|header|footer|main|nav|table|tr|td|th|blockquote|address)\b[^>]*>/gi, '\n')
    .split('\n').map(x => text(x)).filter(Boolean);
}

/* Outer HTML of the first <tag ...> through the LAST </tag>. '' if absent. */
function section(html, tag) {
  const open = html.search(new RegExp('<' + tag + '\\b', 'i'));
  if (open < 0) return '';
  const closeTag = '</' + tag + '>';
  const close = html.toLowerCase().lastIndexOf(closeTag);
  if (close < open) return '';
  return html.slice(open, close + closeTag.length);
}

function isNoindex(html) {
  return /<meta\b[^>]*name\s*=\s*["']robots["'][^>]*content\s*=\s*["'][^"']*noindex/i.test(html);
}

/* Public pages under root: root-level *.html, services/*.html, areas/*.html.
   admin.html, operator.html and anything carrying a noindex robots meta are
   not public. Returns [{rel, abs, html}] with forward-slash rel paths. */
function publicPages(root) {
  const pages = [];
  const add = (dir) => {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) return;
    fs.readdirSync(abs).filter(f => f.endsWith('.html')).sort().forEach(f => {
      if (!dir && (f === 'admin.html' || f === 'operator.html')) return;
      const p = path.join(abs, f);
      const html = fs.readFileSync(p, 'utf8');
      if (isNoindex(html)) return;
      pages.push({ rel: (dir ? dir + '/' : '') + f, abs: p, html });
    });
  };
  add(''); add('services'); add('areas');
  return pages;
}

function telLinks(html) {
  const out = [];
  const re = /<a\b[^>]*\bhref\s*=\s*["'](tel:[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) out.push({ href: m[1], text: text(m[2]) });
  return out;
}
function hrefs(html) {
  const out = [];
  const re = /\bhref\s*=\s*["']([^"']*)["']/gi;
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  return out;
}
function hasBookButton(html) {
  return /<(?:button|a)\b[^>]*\sdata-book(?=[\s=>])/i.test(stripNonVisible(html));
}

/* The three fixed elements + licence, for one page. Returns
   [{id, name, pass, detail}]. Build-side completeness only -- not a grade. */
function fixedChecks(html) {
  const res = [];
  const vis = text(html, ', ');
  const push = (id, name, problems) =>
    res.push({ id, name, pass: problems.length === 0, detail: problems.join('; ') });

  /* F1 click-to-call */
  {
    const p = [];
    const tels = telLinks(html);
    if (!tels.some(t => t.href === FACTS.tel && t.text.includes(FACTS.phone)))
      p.push(`no <a href="${FACTS.tel}"> whose text shows ${FACTS.phone}`);
    const all = hrefs(html);
    all.filter(h => /^tel:/i.test(h) && h !== FACTS.tel)
      .forEach(h => p.push(`wrong tel link "${h}"`));
    all.filter(h => /^sms:/i.test(h) && h !== FACTS.sms)
      .forEach(h => p.push(`wrong sms link "${h}"`));
    push('F1', 'click-to-call', p);
  }
  /* F2 booking button */
  {
    const p = [];
    if (!hasBookButton(html)) p.push('no <button> or <a> with a data-book attribute');
    if (!/<script\b[^>]*\bsrc\s*=\s*["'][^"']*assets\/booking\.js["']/i.test(html))
      p.push('assets/booking.js is not loaded, so data-book does nothing');
    push('F2', 'booking button', p);
  }
  /* F3 exact NAP in the footer */
  {
    const p = [];
    const foot = section(html, 'footer');
    if (!foot) p.push('no <footer>');
    else {
      const ft = text(foot, ', ');
      if (!ft.includes(FACTS.legal)) p.push(`footer lacks the name "${FACTS.legal}"`);
      if (!ft.includes(FACTS.address)) p.push(`footer lacks the address "${FACTS.address}"`);
      if (!ft.includes(FACTS.phone)) p.push(`footer lacks the phone "${FACTS.phone}"`);
    }
    push('F3', 'exact NAP in footer', p);
  }
  /* F4 no NAP variant anywhere in the visible text */
  {
    const p = [];
    let m;
    const phoneRe = /(?:\+?1[\s.\-]*)?\(?310\)?[\s.\-]*617[\s.\-]*9503/g;
    while ((m = phoneRe.exec(vis))) {
      if (m[0] !== FACTS.phone) p.push(`phone written as "${m[0]}"`);
    }
    const stRe = /4249[^,<]{0,24}/g;
    while ((m = stRe.exec(vis))) {
      if (!m[0].startsWith(FACTS.street)) p.push(`address written as "${m[0].trim()}"`);
    }
    const zipRe = /.{0,15}90250/g;
    while ((m = zipRe.exec(vis))) {
      if (!m[0].endsWith('Hawthorne, CA 90250')) p.push(`ZIP line written as "${m[0].trim()}"`);
    }
    const nameRe = /Nassim\S*(?:\s+Plumbing)?(?:\s+LLC)?/g;
    while ((m = nameRe.exec(vis))) {
      if (!/^Nassim's( Plumbing( LLC)?)?[.,;:!?)]*$/.test(m[0])) p.push(`name written as "${m[0]}"`);
    }
    push('F4', 'no NAP variant', [...new Set(p)]);
  }
  /* F5 licence */
  {
    const p = [];
    if (!vis.includes(FACTS.licence)) p.push(`"${FACTS.licence}" is not shown`);
    push('F5', 'licence shown', p);
  }
  return res;
}

module.exports = {
  FACTS, DEFAULT_CITIES, parseArgs, slugify, loadCities, decode, stripNonVisible,
  text, blocks, section, publicPages, telLinks, hrefs, hasBookButton, fixedChecks, isNoindex
};
