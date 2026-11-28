#!/usr/bin/env node
'use strict';
/*
 * verify.cjs — build-side self-check of the outreach assets. NOT a grade:
 * it gives no score. It answers one question for the builder before handing
 * over: "did the build do what the build is supposed to do?" Grading is the
 * auditor's job (design-audit), in a fresh context.
 *
 * Checks (each PASS or FAIL):
 *   A  data.json: every number carries a source
 *   B  every number rendered in the HTML is in data.json with a source
 *      (exempt: phone, address, ZIP, licence, pixel sizes, dates)
 *   C  every figure has its "Source: ..." footnote
 *   D  no banned words (review, rated, stars, guarantee, #1, years of experience)
 *   E  required lines present (honest line, figure rule, preview label, NAP)
 *   F  sample data is labelled, and never sits in outreach/
 *   G  every export exists, is non-empty, is not older than its source
 *   H  PNG sizes: social exact, Letter pages at 2x
 *   I  one-pager PDFs are exactly one page
 *   J  export manifest: fonts loaded, no broken image, nothing clipped
 *   K  the headline figures in data.json still equal the figures in the
 *      audit report each one names as its source (catches a hand-edited value)
 *
 * Usage:
 *   node .claude/skills/outreach-assets/scripts/verify.cjs [--out <dir>] [--data <file>] [--reports <dir>] [--no-exports]
 *     --reports <dir>  the reports folder collect.cjs was given, when it was not reports/
 * Exit code 0 when every check passes, 1 otherwise.
 */
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');

const args = L.parseArgs(process.argv.slice(2));
const outDir = path.resolve(args.out || path.join(L.REPO, 'outreach'));
const dataFile = path.resolve(typeof args.data === 'string' ? args.data : path.join(outDir, 'data.json'));
const checkExports = args['no-exports'] !== true;

const results = [];
const check = (id, name, problems) => results.push({ id, name, problems: problems.filter(Boolean) });

const TOKEN = /(?<![A-Za-z0-9])\d+(?:[.,]\d+)*%?(?![A-Za-z0-9])/g;
const tokens = s => String(s).match(TOKEN) || [];
const metaOf = (src, name) => { const m = src.match(new RegExp(`<meta\\s+name=["']outreach:${name}["']\\s+content=["']([^"']+)["']`, 'i')); return m ? m[1] : null; };

function main() {
  if (!fs.existsSync(dataFile)) { console.error(`verify: ${dataFile} not found.`); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const files = L.listAssets(outDir);

  // ---- A: data.json numbers all carry a source; build the allowed sets
  const aProblems = [];
  const figures = [];          // { value, source }
  const allowed = new Set();   // number tokens that may be rendered
  const sources = new Set();
  L.walk(data, (node, trail) => {
    if (typeof node === 'number' && trail[trail.length - 1] !== 'value') aProblems.push(`bare number at ${trail.join('.')}`);
    if (node && typeof node === 'object' && !Array.isArray(node)) {
      if (typeof node.source === 'string' && node.source) sources.add(node.source);
      if (typeof node.value === 'number') {
        if (typeof node.source !== 'string' || !node.source) aProblems.push(`figure without a source at ${trail.join('.')}`);
        else { figures.push(node); allowed.add(String(node.value)); }
      }
      if (typeof node.text === 'string') {
        if (typeof node.source !== 'string' || !node.source) aProblems.push(`text without a source at ${trail.join('.')}`);
        else for (const tk of tokens(node.text)) { allowed.add(tk); allowed.add(tk.replace(/%$/, '')); }
      }
      if (typeof node.beforeSource === 'string') sources.add(node.beforeSource);
    }
  });
  if (data.figureRule !== L.FIGURE_RULE) aProblems.push('data.json does not carry the figure rule verbatim');
  check('A', 'data.json: every number and text carries a source', aProblems);

  // ---- K: headline figures still equal the figures in their source report
  const kProblems = [];
  const sourceBase = typeof args.reports === 'string' ? path.dirname(path.resolve(args.reports)) : L.REPO;
  for (const kind of Object.keys(data.audits || {})) {
    for (const when of ['before', 'after']) {
      const r = data.audits[kind][when];
      if (!r || !r.found) continue;
      // collect.cjs writes a source relative to the repo when the report is in the repo,
      // otherwise relative to the parent of the --reports folder.
      const file = [path.resolve(L.REPO, r.source), path.resolve(sourceBase, r.source)].find(f => fs.existsSync(f)) || path.resolve(sourceBase, r.source);
      if (!fs.existsSync(file)) { kProblems.push(`${kind} ${when}: source report ${r.source} not found (pass --reports <dir> if collect.cjs was given one)`); continue; }
      let rep;
      try { rep = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { kProblems.push(`${kind} ${when}: ${r.source} is not valid JSON`); continue; }
      const s = rep.summary || {};
      const want = {
        itemsTotal: s.itemsTotal, itemsPassed: s.itemsPassed, score: s.score,
        averagePageScore: s.averagePageScore ?? rep.averagePageScore,
        pagesAudited: Array.isArray(rep.pages) ? rep.pages.length : null
      };
      for (const [k, v] of Object.entries(want)) {
        const inReport = typeof v === 'number' && Number.isFinite(v) ? v : null;
        const inData = r[k] && typeof r[k].value === 'number' ? r[k].value : null;
        if (inData !== inReport) kProblems.push(`${kind} ${when}: ${k} is ${inData === null ? 'absent' : inData} in data.json but ${inReport === null ? 'not a number' : inReport} in ${r.source} (re-run collect.cjs; never edit data.json)`);
      }
    }
  }
  check('K', 'headline figures equal the figures in their source report', kProblems);

  // exempt strings: phone, address (with ZIP), licence, dates, source paths
  const b = data.business || {};
  const exempt = [b.phone, b.address, b.licence, b.phoneLink].filter(Boolean).map(x => x.text);
  if (b.licence) { const d = b.licence.text.match(/\d{5,}/); if (d) exempt.push(d[0]); }
  if (data.prepared) exempt.push(String(data.prepared));
  L.walk(data, node => { if (node && typeof node === 'object' && typeof node.date === 'string') exempt.push(node.date); });
  const strip = text => {
    let s = text;
    for (const x of [...sources, ...exempt].sort((p, q) => q.length - p.length)) s = s.split(x).join(' ');
    return s
      .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ')                 // dates
      .replace(/\d+\s?[x×]\s?\d+(\s?px)?/gi, ' ')              // pixel sizes
      .replace(/\b\d+(\.\d+)?\s?px\b/gi, ' ')
      .replace(/\(\d{3}\)\s?\d{3}-\d{4}/g, ' ')                // phone
      .replace(/\+?1?[-\s]?\d{3}[-\s]\d{3}[-\s]\d{4}/g, ' ');
  };

  const bProblems = [], cProblems = [], dProblems = [], eProblems = [], fProblems = [];
  const inOutreach = path.resolve(outDir) === path.resolve(L.REPO, 'outreach');
  if (data.sample && inOutreach) fProblems.push('data.json is sample data but the output folder is outreach/');
  if (!files.length) bProblems.push('no .html or .svg asset found');

  const kinds = {};
  for (const file of files) {
    const src = fs.readFileSync(path.join(outDir, file), 'utf8');
    const isSvg = /\.svg$/i.test(file);
    const kind = isSvg ? 'social' : (metaOf(src, 'kind') || 'page');
    kinds[file] = { kind, onePage: metaOf(src, 'onepage') === 'true', size: metaOf(src, 'size') };
    const text = L.visibleText(src);

    // B: rendered numbers
    for (const tk of new Set(tokens(strip(text)))) {
      if (!allowed.has(tk) && !allowed.has(tk.replace(/%$/, ''))) bProblems.push(`${file}: "${tk}" is rendered but is not in data.json`);
    }
    // B: every tagged figure matches a data.json figure with that source
    const figs = [...src.matchAll(/<span class="fig" data-src="([^"]*)">([^<]*)<\/span>/g)];
    const notes = [...src.matchAll(/<p class="src">([\s\S]*?)<\/p>/g)].map(m => L.decodeEntities(m[1].replace(/<[^>]+>/g, '')));
    for (const [, s, v] of figs) {
      const source = L.decodeEntities(s), value = L.decodeEntities(v);
      if (!source) { bProblems.push(`${file}: figure "${value}" has no source`); continue; }
      if (!figures.some(f => f.source === source && String(f.value) === value)) bProblems.push(`${file}: figure "${value}" (${source}) is not in data.json`);
      // C
      if (!notes.some(n => /^Source:/.test(n.trim()) && n.includes(source))) cProblems.push(`${file}: figure "${value}" has no "Source: ${source}" footnote`);
    }
    if (kind === 'page' && /seo-audit-summary|pitch-one-pager/.test(file) && !figs.length && !text.includes(L.NOT_MEASURED)) {
      cProblems.push(`${file}: shows neither a sourced figure nor "${L.NOT_MEASURED}"`);
    }

    // D: banned words (the approved honest line is taken out first)
    const scan = text.split(L.HONEST_LINE).join(' ');
    for (const bw of L.BANNED) { const m = scan.match(bw.re); if (m) dProblems.push(`${file}: banned wording "${bw.name}" near "${scan.slice(Math.max(0, m.index - 25), m.index + 30).trim()}"`); }

    // E: required lines
    if (kind === 'page') {
      if (!text.includes(L.HONEST_LINE)) eProblems.push(`${file}: honest line missing ("${L.HONEST_LINE}")`);
      for (const k of ['name', 'address', 'phone', 'licence']) if (b[k] && !text.includes(b[k].text)) eProblems.push(`${file}: ${k} missing or altered`);
    }
    if (/seo-audit-summary|pitch-one-pager/.test(file) && !text.includes(L.FIGURE_RULE)) eProblems.push(`${file}: figure rule line missing`);
    if (/^serp-/.test(file)) {
      if (!text.includes(L.SERP_LABEL)) eProblems.push(`${file}: label "${L.SERP_LABEL}" missing`);
      if (/google|\bbing\b|duckduckgo|yahoo|★|☆|\brank/i.test(text)) eProblems.push(`${file}: names a search engine, shows a star glyph or mentions rank`);
      if (!(data.siteUrl && data.siteUrl.text) && !/your-domain[\s\S]*live site URL is not known/.test(text)) eProblems.push(`${file}: "your-domain" placeholder or its visible note is missing`);
    }
    if (kind === 'social') {
      for (const k of ['name', 'tagline', 'phone', 'licence']) if (b[k] && !text.includes(b[k].text)) eProblems.push(`${file}: ${k} missing or altered`);
      if (!(data.social || []).some(s => text.includes(s.name.text))) eProblems.push(`${file}: no service name from data.json`);
      if (figs.length) eProblems.push(`${file}: social graphics carry no figures`);
    }
    if (/\{\{|\}\}/.test(src)) eProblems.push(`${file}: unfilled template token`);

    // F: sample labelling
    const hasBanner = text.includes(L.SAMPLE_BANNER);
    if (data.sample && !hasBanner) fProblems.push(`${file}: sample data without the "${L.SAMPLE_BANNER}" banner`);
    if (!data.sample && hasBanner) fProblems.push(`${file}: sample banner on non-sample data`);
  }
  check('B', 'every rendered number is in data.json with a source', bProblems);
  check('C', 'every figure has its "Source: ..." footnote', cProblems);
  check('D', 'no banned words', dProblems);
  check('E', 'required lines present (honest line, figure rule, preview label, NAP)', eProblems);
  check('F', 'sample data is labelled and is not in outreach/', fProblems);

  if (checkExports) {
    const gProblems = [], hProblems = [], iProblems = [], jProblems = [];
    const manifestFile = path.join(outDir, 'export-manifest.json');
    const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : null;
    if (!manifest) jProblems.push('export-manifest.json not found (run export.cjs)');
    for (const file of files) {
      const base = file.replace(/\.(html|svg)$/i, '');
      const png = path.join(outDir, 'png', `${base}.png`), pdf = path.join(outDir, 'pdf', `${base}.pdf`);
      const srcTime = fs.statSync(path.join(outDir, file)).mtimeMs;
      for (const f of [png, pdf]) {
        const label = L.posix(path.relative(outDir, f));
        if (!fs.existsSync(f)) { gProblems.push(`${label} missing`); continue; }
        const st = fs.statSync(f);
        if (!st.size) gProblems.push(`${label} is empty`);
        if (st.mtimeMs + 1000 < srcTime) gProblems.push(`${label} is older than ${file} (re-run export.cjs)`);
      }
      if (fs.existsSync(png) && fs.statSync(png).size > 24) {
        const buf = fs.readFileSync(png);
        const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
        const k = kinds[file];
        if (k.kind === 'social') {
          const want = (k.size || (base.match(/(\d+x\d+)/) || [])[1] || '').split('x').map(Number);
          if (want.length === 2 && (w !== want[0] || h !== want[1])) hProblems.push(`png/${base}.png is ${w}x${h}px, expected ${want[0]}x${want[1]}px`);
        } else if (w !== 1632 || h % 2112 !== 0) hProblems.push(`png/${base}.png is ${w}x${h}px, expected Letter at 2x (1632px wide, 2112px per page)`);
      }
      if (kinds[file].onePage && fs.existsSync(pdf)) {
        const raw = fs.readFileSync(pdf).toString('latin1');
        const pages = (raw.match(/\/Type\s*\/Page(?![A-Za-z])/g) || []).length;
        if (pages !== 1) iProblems.push(`pdf/${base}.pdf has ${pages} pages, expected exactly 1`);
      }
      const m = manifest && manifest.files.find(x => x.file === file);
      if (manifest && !m) jProblems.push(`${file} is not in export-manifest.json (re-run export.cjs)`);
      if (m) {
        if (!m.fraunces || !m.inter) jProblems.push(`${file}: Fraunces/Inter did not load at export (fallback fonts in the PNG/PDF)`);
        for (const img of m.brokenImages || []) jProblems.push(`${file}: image did not load: ${img}`);
        for (const o of m.overflow || []) jProblems.push(`${file}: ${o}`);
      }
    }
    check('G', 'every export exists, is non-empty and is current', gProblems);
    check('H', 'PNG sizes: social exact, Letter pages at 2x', hProblems);
    check('I', 'one-pager PDFs are exactly one page', iProblems);
    check('J', 'export manifest: fonts loaded, images loaded, nothing clipped', jProblems);
  }

  let failed = 0;
  console.log(`verify: ${files.length} asset(s) in ${outDir}  (build-side self-check, not a grade)`);
  for (const r of results) {
    const ok = r.problems.length === 0;
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name}`);
    for (const p of r.problems.slice(0, 25)) console.log(`        - ${p}`);
    if (r.problems.length > 25) console.log(`        - and ${r.problems.length - 25} more`);
  }
  console.log(failed ? `verify: ${failed} check(s) failed. Fix and re-run.` : 'verify: all checks passed.');
  process.exit(failed ? 1 : 0);
}

main();
