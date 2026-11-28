#!/usr/bin/env node
'use strict';
/*
 * collect.cjs — builds <out>/data.json, the ONLY input build.cjs reads.
 *
 * THE FIGURE RULE: Figures come only from this repo's own audit reports.
 * Every number written here is { "value": n, "source": "<file path>" }.
 * Every text taken from a file is { "text": "...", "source": "<file path>" }.
 * A figure that is missing from a report is written as null and is rendered
 * later as "not measured". Nothing is estimated, rounded or filled in.
 *
 * Usage:
 *   node .claude/skills/outreach-assets/scripts/collect.cjs [options]
 *     --out <dir>              output folder (default: outreach/)
 *     --reports <dir>          reports folder (default: reports/)
 *     --design-before <file>   override reports/design-audit/before.json
 *     --design-after <file>    (same for --seo-before, --seo-after,
 *     --geo-before <file>       --geo-after)
 *     --needs <file>           default: <reports>/needs-from-owner.md
 *     --before-ref <git ref>   "before" state for titles and page lists
 *                              (default: origin/main)
 *     --serp-pages <a,b,c>     pages for the search-result mockups
 *     --social-services <a,b>  service slugs for the social graphics
 *     --pages-from git|audit   where the added/changed page lists come from
 *                              (default: git, falls back to audit)
 *     --date <YYYY-MM-DD>      "prepared" date (default: today)
 *     --sample                 mark the data as SAMPLE DATA
 *     --repo <dir>             repo root (default: this repo)
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib.cjs');

const args = L.parseArgs(process.argv.slice(2));
const repo = path.resolve(args.repo || L.REPO);
const reportsDir = path.resolve(args.reports || path.join(repo, 'reports'));
const outDir = path.resolve(args.out || path.join(repo, 'outreach'));
const beforeRef = String(args['before-ref'] || 'origin/main');
const warnings = [];

// Path label used as "source": repo-relative when the file is in the repo.
function rel(p) {
  const abs = path.resolve(p);
  if (L.inside(abs, repo)) return L.posix(path.relative(repo, abs));
  const base = path.dirname(reportsDir);
  if (L.inside(abs, base)) return L.posix(path.relative(base, abs));
  return L.posix(abs);
}
const num = (v, source) => (typeof v === 'number' && Number.isFinite(v) ? { value: v, source } : null);
const txt = (v, source) => (v === undefined || v === null || String(v).trim() === '' ? null : { text: String(v).trim(), source });

function git(gitArgs) {
  return execFileSync('git', gitArgs, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 32 * 1024 * 1024 });
}

// ---------------------------------------------------------------- business
function readBusiness() {
  const file = path.join(repo, 'AGENTS.md');
  const source = rel(file);
  if (!fs.existsSync(file)) throw new Error('AGENTS.md not found: business facts cannot be read. Nothing is invented; stopping.');
  const md = fs.readFileSync(file, 'utf8');
  const row = label => {
    const m = md.match(new RegExp('^\\|\\s*' + label.replace(/[()]/g, '\\$&') + '\\s*\\|\\s*`([^`]+)`\\s*\\|', 'm'));
    return m ? m[1] : null;
  };
  const line = label => {
    const m = md.match(new RegExp('^- ' + label + ':\\s*(.+)$', 'm'));
    return m ? m[1].trim() : null;
  };
  const biz = {
    name: txt(row('Business name'), source),
    address: txt(row('Address'), source),
    phone: txt(row('Phone (display)'), source),
    phoneLink: txt(row('Phone (link)'), source),
    licence: txt(row('License'), source),
    serviceArea: txt((line('Service area') || '').replace(/\.$/, ''), source),
    tagline: txt(line('Tagline'), source)
  };
  for (const k of Object.keys(biz)) if (!biz[k]) throw new Error(`AGENTS.md: could not read "${k}". Nothing is invented; stopping.`);
  const services = [];
  const sec = md.split(/^### Services.*$/m)[1];
  if (sec) {
    const body = sec.split(/^#{2,3} /m)[0];
    for (const m of body.matchAll(/^\|\s*([^|`]+?)\s*\|\s*([a-z0-9-]+)\s*\|\s*$/gm)) {
      if (/^-+$/.test(m[2]) || /^Service name$/i.test(m[1])) continue;
      services.push({ name: txt(m[1], source), slug: m[2] });
    }
  }
  return { ...biz, services };
}

// ------------------------------------------------------------------ audits
const pageId = p => String((p && (p.path || p.page || p.file || p.url || p.id || p.name)) || '').replace(/\\/g, '/');
const itemsOf = p => (p && (Array.isArray(p.items) ? p.items : Array.isArray(p.checks) ? p.checks : Array.isArray(p.results) ? p.results : [])) || [];
function itemPass(it) {
  if (typeof it.pass === 'boolean') return it.pass;
  if (typeof it.passed === 'boolean') return it.passed;
  if (typeof it.status === 'string') {
    const s = it.status.toLowerCase();
    if (s === 'pass' || s === 'passed') return true;
    if (s === 'fail' || s === 'failed') return false;
  }
  if (typeof it.result === 'string') {
    const s = it.result.toLowerCase();
    if (s === 'pass') return true;
    if (s === 'fail') return false;
  }
  return null; // not applicable / unknown: not counted
}

function loadReport(kind, when) {
  const override = args[`${kind}-${when}`];
  const file = typeof override === 'string' ? path.resolve(override) : path.join(reportsDir, `${kind}-audit`, `${when}.json`);
  const source = rel(file);
  if (!fs.existsSync(file)) {
    warnings.push(`${source} not found: ${kind} "${when}" figures will render as "${L.NOT_MEASURED}".`);
    return { source, found: false };
  }
  let report;
  try { report = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    warnings.push(`${source} is not valid JSON (${e.message}): rendered as "${L.NOT_MEASURED}".`);
    return { source, found: false };
  }
  const s = report.summary || {};
  const pages = Array.isArray(report.pages) ? report.pages : null;
  const order = [];
  const agg = new Map();
  const perPage = {};
  // The three audit scripts write:
  //   pages[].items[]   one result per page and item  -> counted (passes, of pages checked)
  //   site[]            seo-audit: site-wide checks    -> pass/fail, never counted as a page
  //   items[] (seo-audit) / summary.items[] (design-audit, geo-audit)
  //                     the audit's own verdict per item -> decides pass/fail, never counted
  // Item fields are {id, name, status: pass|fail|na|n/a, flags}. Flags are not read here.
  const visit = (items, pid, mode) => {
    items.forEach((it, i) => {
      const rawId = it.id ?? it.n ?? it.number ?? i + 1;
      const key = String(rawId);
      const pass = itemPass(it);
      if (!agg.has(key)) {
        order.push(key);
        agg.set(key, { rawId, label: it.label || it.title || it.name || it.item || it.check || `Item ${key}`, passed: 0, total: 0, site: null, verdict: null });
      }
      if (pass === null) return;
      const a = agg.get(key);
      if (mode === 'site') { a.site = pass; return; }
      if (mode === 'verdict') { a.verdict = pass; return; }
      a.total += 1;
      if (pass) a.passed += 1;
      if (pid) (perPage[pid] = perPage[pid] || {})[key] = pass;
    });
  };
  (pages || []).forEach(p => visit(itemsOf(p), pageId(p), 'count'));
  if (Array.isArray(report.site)) visit(report.site, null, 'site');
  if (pages) {
    const verdicts = Array.isArray(report.items) ? report.items : Array.isArray(s.items) ? s.items : [];
    visit(verdicts, null, 'verdict');
  } else if (Array.isArray(report.items)) visit(report.items, null, 'count'); // a flat report: one result per item
  if (order.every(k => /^\d+$/.test(k))) order.sort((x, y) => Number(x) - Number(y));
  const items = order.map(key => {
    const a = agg.get(key);
    const counted = a.total > 0;
    // allPass: the audit's own verdict when it gives one, else worked out from the results read above.
    const derived = counted ? a.passed === a.total && a.site !== false : a.site;
    return {
      key,
      id: typeof a.rawId === 'number' ? num(a.rawId, source) : txt(a.rawId, source),
      label: txt(a.label, source),
      passed: counted ? num(a.passed, source) : null,
      total: counted ? num(a.total, source) : null,
      siteWide: !counted && a.site !== null,
      allPass: a.verdict !== null ? a.verdict : derived
    };
  });
  if (typeof s.score === 'string' && s.score.trim() !== `${s.itemsPassed}/${s.itemsTotal}`) {
    warnings.push(`${source}: summary.score is "${s.score}", which is not itemsPassed/itemsTotal; the page shows items passed of items total only.`);
  }
  return {
    source, found: true,
    label: txt(report.label, source),
    date: typeof report.date === 'string' ? report.date : null,
    itemsTotal: num(s.itemsTotal, source),
    itemsPassed: num(s.itemsPassed, source),
    score: num(s.score, source),
    averagePageScore: num(s.averagePageScore ?? report.averagePageScore, source),
    pagesAudited: pages ? num(pages.length, source) : null,
    pageIds: (pages || []).map(pageId).filter(Boolean),
    items, perPage
  };
}

function mergeItems(before, after) {
  const keys = [];
  for (const r of [after, before]) for (const it of (r.items || [])) if (!keys.includes(it.key)) keys.push(it.key);
  const find = (r, k) => (r.items || []).find(i => i.key === k) || null;
  return keys.map(k => {
    const b = find(before, k), a = find(after, k);
    const measured = x => !!x && typeof x.allPass === 'boolean';
    let status;
    if (!measured(a)) status = L.NOT_MEASURED;
    else if (a.allPass) status = measured(b) && !b.allPass ? 'fixed' : 'passing';
    else status = 'open';
    // passed/total are null for a site-wide check: it has a pass/fail result, not a page count.
    const side = x => (measured(x) ? { passed: x.passed, total: x.total, allPass: x.allPass, siteWide: x.siteWide, source: x.label.source } : null);
    return { id: (a || b).id, label: (a || b).label, before: side(b), after: side(a), status };
  });
}

function readAudit(kind) {
  const before = loadReport(kind, 'before');
  const after = loadReport(kind, 'after');
  const strip = r => { const { items, perPage, pageIds, ...rest } = r; return rest; };
  return { before: strip(before), after: strip(after), items: mergeItems(before, after), _raw: { before, after } };
}

// ------------------------------------------------------------------- pages
const PUBLIC_HTML = f => /\.html$/i.test(f) &&
  !/^(admin|operator)\.html$/i.test(f) &&
  !/^(tools|outreach|fixtures|reports|node_modules|\.claude|citations|brief|nassimsplumbinginfo|websiteinspirationvideo)\//.test(f);

function pagesFromGit() {
  const source = `git diff --name-status ${beforeRef}`;
  const out = git(['diff', '--name-status', '--no-renames', beforeRef, '--', '*.html']);
  const added = [], changed = [];
  for (const lineRaw of out.split('\n')) {
    const m = lineRaw.trim().match(/^([AMD])\s+(.+)$/);
    if (!m) continue;
    const f = m[2].replace(/\\/g, '/');
    if (!PUBLIC_HTML(f)) continue;
    if (m[1] === 'A') added.push(f);
    else if (m[1] === 'M') changed.push(f);
  }
  const untracked = git(['ls-files', '--others', '--exclude-standard', '--', '*.html']).split('\n').map(s => s.trim()).filter(Boolean);
  for (const f of untracked) if (PUBLIC_HTML(f) && !added.includes(f)) added.push(f);
  return { source, added: added.sort().map(f => txt(f, source)), changed: changed.sort().map(f => txt(f, source)) };
}

function pagesFromAudit(audits) {
  for (const kind of ['seo', 'design', 'geo']) {
    const { before, after } = audits[kind]._raw;
    if (!before.found || !after.found || !after.pageIds.length) continue;
    const source = `${before.source}, ${after.source}`;
    const added = after.pageIds.filter(p => !before.pageIds.includes(p));
    const changed = after.pageIds.filter(p => before.pageIds.includes(p) &&
      JSON.stringify(before.perPage[p] || {}) !== JSON.stringify(after.perPage[p] || {}));
    return { source, basis: 'audit', added: added.map(f => txt(f, source)), changed: changed.map(f => txt(f, source)) };
  }
  return null;
}

function readPages(audits) {
  const want = args['pages-from'] === 'audit' ? 'audit' : 'git';
  if (want === 'git') {
    try { return { basis: 'git', ...pagesFromGit() }; } catch (e) {
      warnings.push(`git diff against ${beforeRef} failed; page lists fall back to the audit reports.`);
    }
  }
  const a = pagesFromAudit(audits);
  if (a) return a;
  warnings.push('No page list available (no git ref and no before/after audit pair).');
  return null;
}

// ------------------------------------------------------------------- flags
function readFlags(audits) {
  const flags = [];
  for (const kind of ['design', 'seo', 'geo']) {
    for (const it of audits[kind].items) {
      if (it.status !== 'open' || !it.after) continue;
      // failing is null when no page fails but a site-wide check does (or the item is site-wide only).
      const failing = it.after.total ? it.after.total.value - it.after.passed.value : 0;
      flags.push({ audit: kind, id: it.id, label: it.label, failing: failing > 0 ? num(failing, it.after.total.source) : null, total: failing > 0 ? it.after.total : null });
    }
  }
  return flags;
}

// -------------------------------------------------------------------- serp
function headOf(html) {
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const d = html.match(/<meta\s+[^>]*name=["']description["'][^>]*>/i);
  const c = d && d[0].match(/content=("([^"]*)"|'([^']*)')/i);
  const clean = s => L.decodeEntities(s).replace(/\s+/g, ' ').trim();
  return { title: t ? clean(t[1]) : null, description: c ? clean(c[2] ?? c[3] ?? '') : null };
}

function readSiteUrl() {
  const file = path.join(repo, 'tools', 'build-services.cjs');
  const source = rel(file);
  if (!fs.existsSync(file)) return { text: '', source };
  const m = fs.readFileSync(file, 'utf8').match(/\bSITE_URL\s*=\s*(['"`])([^'"`]*)\1/);
  return { text: m ? m[2].trim().replace(/\/+$/, '') : '', source };
}

function readSerp() {
  const list = typeof args['serp-pages'] === 'string'
    ? args['serp-pages'].split(',').map(s => s.trim()).filter(Boolean)
    : ['index.html', 'services/drain-cleaning.html', 'services/water-heaters.html', 'services/water-leak-detection.html'];
  return list.map(p => {
    const entry = { path: p, before: null, after: null, beforeSource: `git show ${beforeRef}:${p}` };
    try {
      const h = headOf(git(['show', `${beforeRef}:${p}`]));
      entry.before = { title: txt(h.title, entry.beforeSource), description: txt(h.description, entry.beforeSource) };
    } catch (e) { /* the page did not exist at the before ref */ }
    const file = path.join(repo, p);
    if (fs.existsSync(file)) {
      const h = headOf(fs.readFileSync(file, 'utf8'));
      entry.after = { title: txt(h.title, rel(file)), description: txt(h.description, rel(file)) };
    } else warnings.push(`${p} not found in the working tree: no "now" search-result card.`);
    return entry;
  });
}

// ------------------------------------------------------------------- needs
function readNeeds() {
  const file = typeof args.needs === 'string' ? path.resolve(args.needs) : path.join(reportsDir, 'needs-from-owner.md');
  const source = rel(file);
  if (!fs.existsSync(file)) { warnings.push(`${source} not found: the owner list will read "not available".`); return { source, found: false, items: [] }; }
  const md = fs.readFileSync(file, 'utf8');
  const clean = s => s.replace(/`/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  const items = [];
  const parts = md.split(/^## /m).slice(1);
  for (const part of parts) {
    const [headLine, ...rest] = part.split('\n');
    const heading = clean(headLine.replace(/^\d+\.\s*/, ''));
    const body = rest.join('\n');
    const bullet = name => {
      const m = body.match(new RegExp('^- ' + name + ':\\s*([\\s\\S]*?)(?=^- |^\\s*$|^#|^\\|)', 'm'));
      return m ? clean(m[1]) : null;
    };
    items.push({ heading: txt(heading, source), missing: txt(bullet('Missing'), source), unlocks: txt(bullet('Unlocks'), source) });
  }
  return { source, found: true, items };
}

// -------------------------------------------------------------------- main
function main() {
  const business = readBusiness();
  const audits = { design: readAudit('design'), seo: readAudit('seo'), geo: readAudit('geo') };
  const pages = readPages(audits);
  const flags = readFlags(audits);
  const labels = ['design', 'seo', 'geo'].flatMap(k => [audits[k].before.label, audits[k].after.label]).filter(Boolean).map(l => l.text);
  const sample = args.sample === true || labels.some(l => /sample/i.test(l));

  const socialSlugs = typeof args['social-services'] === 'string'
    ? args['social-services'].split(',').map(s => s.trim()).filter(Boolean)
    : ['drain-cleaning', 'water-heaters', 'water-leak-detection'];
  const social = [];
  for (const slug of socialSlugs) {
    const svc = business.services.find(s => s.slug === slug);
    if (svc) social.push(svc);
    else warnings.push(`Social graphic skipped: "${slug}" is not a service slug in AGENTS.md.`);
  }

  for (const k of Object.keys(audits)) delete audits[k]._raw;
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const data = {
    figureRule: L.FIGURE_RULE,
    sample,
    prepared: typeof args.date === 'string' ? args.date : iso,
    beforeRef,
    business,
    siteUrl: readSiteUrl(),
    audits,
    pages,
    flags,
    serp: readSerp(),
    needs: readNeeds(),
    social,
    warnings
  };

  // Self-check before writing: no bare number may exist in data.json.
  L.walk(data, (node, trail) => {
    if (typeof node === 'number' && trail[trail.length - 1] !== 'value') {
      throw new Error(`data.json would hold a number without a source at ${trail.join('.')}`);
    }
  });

  if (sample && path.resolve(outDir) === path.resolve(L.REPO, 'outreach')) {
    throw new Error('these are SAMPLE reports. Sample data is never written into outreach/. Use --out <temp dir>.');
  }
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, 'data.json');
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  console.log(`collect: wrote ${file}`);
  for (const k of ['design', 'seo', 'geo']) {
    const a = audits[k];
    const show = r => (!r.found ? 'missing'
      : `${r.itemsPassed && r.itemsTotal ? `${r.itemsPassed.value}/${r.itemsTotal.value} items passed` : `items passed ${L.NOT_MEASURED}`}${r.score ? `, score ${r.score.value}` : ''}`);
    console.log(`  ${k.padEnd(6)} before: ${show(a.before)} (${a.before.source}) | after: ${show(a.after)} (${a.after.source})`);
  }
  console.log(`  pages: ${pages ? `${pages.added.length} added, ${pages.changed.length} changed (${pages.source})` : 'none'}; open flags: ${flags.length}; sample: ${sample}`);
  for (const w of warnings) console.log(`  warning: ${w}`);
}

try { main(); } catch (e) { console.error(`collect: ${e.message}`); process.exit(1); }
