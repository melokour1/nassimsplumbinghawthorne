#!/usr/bin/env node
'use strict';
/*
 * build.cjs — renders the templates in ../templates from <out>/data.json ONLY.
 *
 * THE FIGURE RULE: Figures come only from this repo's own audit reports.
 * This script reads no audit report, no page and no git history: if a figure
 * is not in data.json it renders "not measured", never a number. Every figure
 * is wrapped in <span class="fig" data-src="..."> and has a "Source: ..."
 * footnote under it.
 *
 * Usage:
 *   node .claude/skills/outreach-assets/scripts/build.cjs [options]
 *     --out <dir>     output folder (default: outreach/)
 *     --data <file>   data file (default: <out>/data.json)
 *     --only <name>   seo-audit-summary | serp-before-after | pitch-one-pager | social
 *     --assets <dir>  folder holding logo.png and mark.png (default: assets/)
 *     --max-flags <n> --max-pages <n> --max-fixed <n> --max-needs <n>
 *                     list caps (defaults 5, 24, 5, 6). Lower them when
 *                     verify.cjs check J reports content outside the page.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const L = require('./lib.cjs');

const args = L.parseArgs(process.argv.slice(2));
const outDir = path.resolve(args.out || path.join(L.REPO, 'outreach'));
const dataFile = path.resolve(typeof args.data === 'string' ? args.data : path.join(outDir, 'data.json'));
const assetsDir = path.resolve(typeof args.assets === 'string' ? args.assets : path.join(L.REPO, 'assets'));
const TPL = path.join(L.SKILL, 'templates');
const MARKER = '<meta name="generator" content="outreach-assets/build.cjs">';
const esc = L.esc;
const cap = (name, dflt) => (Number(args[name]) > 0 ? Math.floor(Number(args[name])) : dflt);
const CAPS = { flags: cap('max-flags', 5), pages: cap('max-pages', 24), fixed: cap('max-fixed', 5), needs: cap('max-needs', 6) };
const NM = `<span class="nm">${L.NOT_MEASURED}</span>`;

// ------------------------------------------------------------ primitives
const isNum = n => n && typeof n.value === 'number' && typeof n.source === 'string' && n.source !== '';
const fig = n => (isNum(n) ? `<span class="fig" data-src="${esc(n.source)}">${esc(String(n.value))}</span>` : NM);
const t = x => (x && typeof x.text === 'string' ? esc(x.text) : '');
const srcNote = list => {
  const seen = [...new Set(list.filter(Boolean))];
  return seen.length ? `<p class="src">Source: ${seen.map(esc).join(' · ')}</p>` : '';
};
const auditSource = r => (r.found ? r.source : `${r.source} (not found)`);

function render(tpl, ctx) {
  const get = key => key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
  // one pass: {{{raw}}} is inserted as HTML, {{text}} is escaped
  return tpl.replace(/\{\{\{\s*([\w.]+)\s*\}\}\}|\{\{\s*([\w.]+)\s*\}\}/g, (_, raw, text) => {
    const v = get(raw || text);
    if (v == null) return '';
    return raw ? String(v) : esc(String(v));
  });
}
const tpl = name => fs.readFileSync(path.join(TPL, name), 'utf8');

function assetHref(file) {
  const abs = path.join(assetsDir, file);
  const r = path.relative(outDir, abs);
  return path.isAbsolute(r) ? pathToFileURL(abs).href : L.posix(r);
}

const AUDITS = [['design', 'Design'], ['seo', 'SEO'], ['geo', 'GEO']];

// ---------------------------------------------------------------- blocks
function scoreCards(data) {
  return AUDITS.map(([kind, title]) => {
    const a = data.audits[kind];
    const side = (r, cls, label) => `
        <div class="${cls}">
          <span class="k">${label}</span>
          <b class="v">${isNum(r.itemsPassed) && isNum(r.itemsTotal) ? `${fig(r.itemsPassed)}/${fig(r.itemsTotal)}` : NM}</b>
          <span class="s">${isNum(r.itemsPassed) && isNum(r.itemsTotal) ? `${fig(r.itemsPassed)} of ${fig(r.itemsTotal)} items passed` : ''}</span>
        </div>`;
    // The big figure is always items passed / items total, so the three cards read the same way.
    // A report that also gives a numeric score (geo-audit: percent of items passed) gets its own line.
    const hasAvg = isNum(a.before.averagePageScore) || isNum(a.after.averagePageScore);
    const hasScore = isNum(a.before.score) || isNum(a.after.score);
    const extra = (hasScore ? `<p class="extra">Report score: before ${fig(a.before.score)} · after ${fig(a.after.score)}</p>` : '') +
      (hasAvg || kind === 'geo' ? `<p class="extra">Average page score: before ${fig(a.before.averagePageScore)} · after ${fig(a.after.averagePageScore)}</p>` : '');
    return `<article class="card score">
      <h3 class="eyebrow plain">${title} score</h3>
      <div class="ba">${side(a.before, 'before', 'Before')}
        <div class="arrow" aria-hidden="true"></div>${side(a.after, 'after', 'After')}
      </div>
      ${extra}
      ${srcNote([auditSource(a.before), auditSource(a.after)])}
    </article>`;
  }).join('\n      ');
}

const STATUS = { fixed: 'Fixed', passing: 'Passing', open: 'Open' };
function statusCell(s) {
  if (!STATUS[s]) return NM;
  return `<i class="dot ${s}" aria-hidden="true"></i>${STATUS[s]}`;
}
// A counted item shows passes of pages checked. A site-wide check has no page count: it shows its result in words.
const ratio = x => {
  if (!x) return NM;
  if (isNum(x.passed) && isNum(x.total)) return `${fig(x.passed)} of ${fig(x.total)}`;
  return typeof x.allPass === 'boolean' ? (x.allPass ? 'site check: pass' : 'site check: fail') : NM;
};

function seoTable(data) {
  const a = data.audits.seo;
  if (!a.items.length) {
    return `<p>SEO checklist items: ${NM}.</p>${srcNote([auditSource(a.before), auditSource(a.after)])}`;
  }
  const rows = a.items.map(it => `
        <tr><td class="n">${it.id && 'value' in it.id ? fig(it.id) : t(it.id)}</td><td class="c">${t(it.label)}</td><td class="num">${ratio(it.before)}</td><td class="num">${ratio(it.after)}</td><td class="st">${statusCell(it.status)}</td></tr>`).join('');
  return `<table class="items">
        <thead><tr><th>No.</th><th>Checklist item</th>
          <th class="num">Before<small>passes, of pages checked</small></th>
          <th class="num">After<small>passes, of pages checked</small></th>
          <th class="st">Result</th></tr></thead>
        <tbody>${rows}
        </tbody>
      </table>
      ${srcNote([auditSource(a.before), auditSource(a.after)])}`;
}

function groupPages(list, cap) {
  const shown = list.slice(0, cap);
  const groups = new Map();
  for (const p of shown) {
    const s = p.text;
    const i = s.lastIndexOf('/');
    const dir = i > -1 ? s.slice(0, i + 1) : '';
    const name = (i > -1 ? s.slice(i + 1) : s).replace(/\.html$/i, '');
    if (!groups.has(dir)) groups.set(dir, []);
    groups.get(dir).push(name);
  }
  const parts = [...groups.entries()].map(([dir, names]) => `${dir ? `<span class="dir">${esc(dir)}</span> ` : ''}${names.map(esc).join(', ')}`);
  return parts.join('; ') + (list.length > cap ? '; and more' : '');
}

function pagesBlock(data) {
  const p = data.pages;
  if (!p) return `<p class="pagelist">Page lists: not available.</p>`;
  const line = (label, list) => `<p class="pagelist"><b>${label}:</b> ${list.length ? groupPages(list, CAPS.pages) : 'none'}</p>`;
  const basis = p.basis === 'git'
    ? `Public HTML pages that differ from the &ldquo;before&rdquo; state.`
    : 'New in the after report, or checklist results differ from the before report.';
  return `${line('Added', p.added)}${line('Changed', p.changed)}<p class="src">${basis} Source: ${esc(p.source)}</p>`;
}

function flagsBlock(data) {
  const sources = AUDITS.map(([k]) => auditSource(data.audits[k].after));
  const missing = AUDITS.filter(([k]) => !data.audits[k].after.found).map(([, title]) => title);
  const CAP = CAPS.flags;
  const label = k => AUDITS.find(a => a[0] === k)[1];
  let html = '';
  if (data.flags.length) {
    html += `<ul class="list flags">${data.flags.slice(0, CAP).map(f =>
      `<li><b>${label(f.audit)}</b> · ${t(f.label)} <span class="sub">${isNum(f.failing) && isNum(f.total) ? `fails on ${fig(f.failing)} of ${fig(f.total)} pages checked` : 'fails a site-wide check'}</span></li>`).join('')}</ul>`;
    if (data.flags.length > CAP) html += `<p class="pagelist" style="color:var(--steel)">More open items are listed in the after reports.</p>`;
  } else if (missing.length < AUDITS.length) {
    html += `<p class="pagelist">No checklist item is failing in the after reports that were found.</p>`;
  }
  if (missing.length) html += `<p class="pagelist">${missing.map(esc).join(', ')} open flags: ${NM}.</p>`;
  return html + srcNote(sources);
}

function auditedBlock(data) {
  const li = AUDITS.map(([k, title]) => {
    const r = data.audits[k].after;
    const meta = [r.label ? t(r.label) : '', r.date ? esc(r.date) : ''].filter(Boolean).join(' · ');
    return `<li><b>${title}</b> — ${fig(r.pagesAudited)} pages checked against ${fig(r.itemsTotal)} checklist items${meta ? `<span class="sub">Report: ${meta}</span>` : ''}</li>`;
  }).join('');
  return `<ul class="list">${li}</ul>${srcNote(AUDITS.map(([k]) => auditSource(data.audits[k].after)))}`;
}

function fixedBlock(data) {
  const CAP = CAPS.fixed;
  const fixed = [];
  for (const [k, title] of AUDITS) for (const it of data.audits[k].items) if (it.status === 'fixed') fixed.push({ title, it });
  const pairs = AUDITS.filter(([k]) => data.audits[k].before.found && data.audits[k].after.found);
  const sources = AUDITS.flatMap(([k]) => [auditSource(data.audits[k].before), auditSource(data.audits[k].after)]);
  if (!pairs.length) return `<p class="pagelist">Items fixed: ${NM} (a before and an after report are both needed).</p>${srcNote(sources)}`;
  if (!fixed.length) return `<p class="pagelist">No checklist item moved from failing to passing between the before and after reports.</p>${srcNote(sources)}`;
  const li = fixed.slice(0, CAP).map(({ title, it }) =>
    `<li><b>${title}</b> · ${t(it.label)} <span class="sub">${it.after && isNum(it.after.total) ? `passes before ${ratio(it.before)} · now ${ratio(it.after)} pages checked` : `before ${ratio(it.before)} · now ${ratio(it.after)}`}</span></li>`).join('');
  const more = fixed.length > CAP ? `<p class="pagelist" style="color:var(--steel)">More fixed items are listed in the after reports.</p>` : '';
  return `<ul class="list">${li}</ul>${more}${srcNote(sources)}`;
}

function needsBlock(data) {
  const n = data.needs;
  if (!n || !n.found) return `<p class="pagelist">Owner list: not available (${esc(n ? n.source : 'reports/needs-from-owner.md')} not found).</p>`;
  const CAP = CAPS.needs;
  const banned = s => L.BANNED.some(b => b.re.test(s));
  const usable = n.items.filter(i => i.heading && !banned(`${i.heading.text} ${i.unlocks ? i.unlocks.text : ''}`));
  const shown = usable.slice(0, CAP);
  const li = shown.map(i => `<li><b>${t(i.heading)}</b>${i.unlocks ? `<span class="sub">Unlocks: ${t(i.unlocks)}</span>` : ''}</li>`).join('');
  const more = n.items.length > shown.length ? `<p class="pagelist" style="color:var(--steel);margin-top:2px">The full list, in priority order, is in ${esc(n.source)}.</p>` : '';
  return `<ol class="needs" style="columns:2;column-gap:26px">${li}</ol>${more}${srcNote([n.source])}`;
}

function serpPages(data, ctx) {
  const host = data.siteUrl && data.siteUrl.text ? data.siteUrl.text.replace(/^https?:\/\//i, '') : 'your-domain';
  const display = p => `${host}/${p === 'index.html' ? '' : p}`;
  const card = (side, tag, right, pagePath, missingText) => {
    const head = `<p class="tag"><span>${tag}</span><span>${esc(right)}</span></p>`;
    if (!side) return `<div class="result">${head}<p class="none">${esc(missingText)}</p></div>`;
    return `<div class="result">${head}
          <div class="site"><span class="chip"><img src="${esc(ctx.mark)}" alt=""></span><span class="url"><b>${esc(data.business.name.text)}</b>${esc(display(pagePath))}</span></div>
          <p class="t">${side.title ? t(side.title) : 'No title tag on this page'}</p>
          <p class="d">${side.description ? t(side.description) : 'No meta description on this page'}</p>
        </div>`;
  };
  const rows = data.serp.map(e => {
    const same = e.before && e.after && JSON.stringify([e.before.title, e.before.description].map(x => x && x.text)) === JSON.stringify([e.after.title, e.after.description].map(x => x && x.text));
    const afterSource = e.after && (e.after.title || e.after.description) ? (e.after.title || e.after.description).source : e.path;
    return `<section class="serp-row">
      <h2>Page <b>${esc(e.path)}</b></h2>
      <div class="cols">
        ${card(e.before, 'Before', data.beforeRef, e.path, `This page did not exist in the "before" state (${data.beforeRef}).`)}
        ${card(e.after, same ? 'Now — unchanged' : 'Now', 'working copy', e.path, 'This page is not in the repo now.')}
      </div>
      ${srcNote([e.beforeSource, afterSource])}
    </section>`;
  });
  const urlNote = data.siteUrl && data.siteUrl.text
    ? `The display address comes from SITE_URL in ${data.siteUrl.source}.`
    : `The display address reads "your-domain" because the live site URL is not known yet (SITE_URL is empty or absent in ${data.siteUrl ? data.siteUrl.source : 'tools/build-services.cjs'}).`;
  const chunks = [];
  for (let i = 0; i < Math.max(rows.length, 1); i += 4) chunks.push(rows.slice(i, i + 4));
  const pageTpl = tpl('serp-page.html');
  return chunks.map(rs => render(pageTpl, { ...ctx, rows: rs.length ? rs.join('\n  ') : '<p class="note">No pages were selected.</p>', urlNote })).join('\n');
}

// ------------------------------------------------------------------ main
function main() {
  if (!fs.existsSync(dataFile)) throw new Error(`${dataFile} not found. Run collect.cjs first.`);
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  L.walk(data, (node, trail) => {
    if (typeof node === 'number' && trail[trail.length - 1] !== 'value') throw new Error(`data.json holds a number without a source at ${trail.join('.')}`);
    if (node && typeof node === 'object' && typeof node.value === 'number' && !node.source) throw new Error(`data.json figure without a source at ${trail.join('.')}`);
  });
  if (data.sample && path.resolve(outDir) === path.resolve(L.REPO, 'outreach')) {
    throw new Error('data.json is SAMPLE DATA. Sample data is never built into outreach/. Use --out <temp dir>.');
  }

  const b = data.business;
  const ctx = {
    css: fs.readFileSync(path.join(TPL, 'brand.css'), 'utf8'),
    logo: assetHref('logo.png'),
    mark: assetHref('mark.png'),
    biz: {
      name: b.name.text, address: b.address.text, phone: b.phone.text, licence: b.licence.text,
      serviceArea: b.serviceArea.text, tagline: b.tagline.text, source: b.name.source
    },
    prepared: data.prepared,
    honestLine: L.HONEST_LINE,
    figureRule: L.FIGURE_RULE,
    serpLabel: L.SERP_LABEL,
    sampleBanner: data.sample ? `<div class="sample">${esc(L.SAMPLE_BANNER)}</div>` : ''
  };

  fs.mkdirSync(outDir, { recursive: true });
  const written = [];
  const write = (name, html) => {
    const out = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n${MARKER}`);
    fs.writeFileSync(path.join(outDir, name), out);
    written.push(name);
  };
  const only = typeof args.only === 'string' ? args.only : null;
  const want = name => !only || only === name;

  if (want('seo-audit-summary')) {
    write('seo-audit-summary.html', render(tpl('seo-audit-summary.html'), {
      ...ctx, scoreCards: scoreCards(data), seoTable: seoTable(data), pagesBlock: pagesBlock(data), flagsBlock: flagsBlock(data)
    }));
  }
  if (want('serp-before-after')) {
    write('serp-before-after.html', render(tpl('serp-before-after.html'), { ...ctx, pages: serpPages(data, ctx) }));
  }
  if (want('pitch-one-pager')) {
    write('pitch-one-pager.html', render(tpl('pitch-one-pager.html'), {
      ...ctx, scoreCards: scoreCards(data), auditedBlock: auditedBlock(data), fixedBlock: fixedBlock(data), needsBlock: needsBlock(data)
    }));
  }
  if (want('social')) {
    // remove social files from an earlier build so a changed service list leaves nothing stale
    for (const f of fs.readdirSync(outDir)) {
      if (/^social-.*\.html$/.test(f) && fs.readFileSync(path.join(outDir, f), 'utf8').includes(MARKER)) fs.unlinkSync(path.join(outDir, f));
    }
    for (const svc of data.social || []) {
      const name = svc.name.text;
      const size = (a, bb, c) => (name.length <= 16 ? a : name.length <= 24 ? bb : c);
      write(`social-1080x1080-${svc.slug}.html`, render(tpl('social-1080x1080.html'), { ...ctx, service: name, h1Size: size(118, 100, 84) }));
      write(`social-1200x630-${svc.slug}.html`, render(tpl('social-1200x630.html'), { ...ctx, service: name, h1Size: size(80, 66, 56) }));
    }
  }
  console.log(`build: wrote ${written.length} file(s) to ${outDir}`);
  for (const w of written) console.log(`  ${w}`);
  if (data.sample) console.log('  note: SAMPLE DATA banner rendered on every asset.');
}

try { main(); } catch (e) { console.error(`build: ${e.message}`); process.exit(1); }
