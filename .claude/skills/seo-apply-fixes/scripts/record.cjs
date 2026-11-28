#!/usr/bin/env node
/* seo-apply-fixes / record.cjs

   Records the before / after of an SEO fix loop. It does not audit and does
   not grade: every status and score in its output is copied from the JSON the
   auditor produced with the seo-audit skill.

   Reads   reports/seo-audit/before.json, after.json and any round-<n>.json
   Writes  reports/seo-audit/before-after.md
           (score before, score after, per-item table, rounds, open flags)

   Usage:
     node .claude/skills/seo-apply-fixes/scripts/record.cjs --root . --snapshot reports/seo-audit/<label>.json
         copy that audit to reports/seo-audit/before.json, ONLY if before.json
         does not exist yet (the first baseline is never overwritten)
     node .claude/skills/seo-apply-fixes/scripts/record.cjs --root .
         write reports/seo-audit/before-after.md
   Options:
     --root <dir>      repo root (default: current directory)
     --before <file>   default <root>/reports/seo-audit/before.json
     --after <file>    default <root>/reports/seo-audit/after.json
     --out <file>      default <root>/reports/seo-audit/before-after.md
     --compare <file>  default <root>/.claude/skills/seo-audit/scripts/compare.cjs
                       (its table is appended when it exists and runs; when it
                       is missing or fails, this script's own table stands alone)
   Exit codes: 0 written, 2 usage or missing / unreadable input. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function parseArgs(argv) {
  const o = { root: process.cwd() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') o.root = argv[++i];
    else if (a === '--before') o.before = argv[++i];
    else if (a === '--after') o.after = argv[++i];
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--compare') o.compare = argv[++i];
    else if (a === '--snapshot') o.snapshot = argv[++i];
    else if (a === '-h' || a === '--help') o.help = true;
    else die('unknown argument: ' + a);
  }
  if (!o.root) die('--root needs a directory');
  o.root = path.resolve(o.root);
  const dir = path.join(o.root, 'reports', 'seo-audit');
  o.dir = dir;
  const abs = (p, d) => path.resolve(o.root, p || d);
  o.before = abs(o.before, path.join(dir, 'before.json'));
  o.after = abs(o.after, path.join(dir, 'after.json'));
  o.out = abs(o.out, path.join(dir, 'before-after.md'));
  o.compare = abs(o.compare, path.join(o.root, '.claude', 'skills', 'seo-audit', 'scripts', 'compare.cjs'));
  if (o.snapshot) o.snapshot = path.resolve(o.root, o.snapshot);
  return o;
}

function die(msg) { console.error('record.cjs: ' + msg); process.exit(2); }

function loadAudit(file, what) {
  if (!fs.existsSync(file)) die(what + ' audit not found: ' + file + '\n  The auditor writes it: node .claude/skills/seo-audit/scripts/audit.cjs --root . --label ' + path.basename(file, '.json'));
  let j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); }
  catch (e) { die(what + ' audit is not valid JSON (' + file + '): ' + e.message); }
  if (!j || typeof j !== 'object' || (!Array.isArray(j.pages) && !Array.isArray(j.site))) {
    die(what + ' audit has neither "pages" nor "site" (' + file + ')');
  }
  return j;
}

const isFail = s => /^\s*fail/i.test(String(s == null ? '' : s));
const isPass = s => /^\s*pass/i.test(String(s == null ? '' : s));

function flagText(f) {
  if (f == null) return '';
  if (typeof f === 'string') return f;
  if (typeof f === 'object') return String(f.message || f.flag || f.text || f.detail || JSON.stringify(f));
  return String(f);
}

/* One entry per checklist item id: overall status plus every failing place. */
function collect(audit) {
  const items = new Map();
  const add = (it, where) => {
    if (!it || it.id == null) return;
    const id = String(it.id);
    if (!items.has(id)) items.set(id, { id, name: it.name || '', pass: 0, fail: 0, fails: [] });
    const rec = items.get(id);
    if (!rec.name && it.name) rec.name = it.name;
    if (isFail(it.status)) {
      rec.fail++;
      const flags = (Array.isArray(it.flags) ? it.flags : (it.flags ? [it.flags] : [])).map(flagText).filter(Boolean);
      rec.fails.push({ where, flags });
    } else if (isPass(it.status)) rec.pass++;
  };
  (audit.pages || []).forEach(p => (p.items || []).forEach(it => add(it, p.path || '(page)')));
  (audit.site || []).forEach(s => {
    if (s && Array.isArray(s.items)) s.items.forEach(it => add(it, 'site'));
    else add(s, 'site');
  });
  for (const rec of items.values()) rec.status = rec.fail ? 'fail' : (rec.pass ? 'pass' : 'n/a');
  return items;
}

function summary(audit, items) {
  const s = audit.summary || {};
  const computedTotal = items.size;
  const computedPassed = [...items.values()].filter(r => r.status !== 'fail').length;
  const total = Number.isFinite(s.itemsTotal) ? s.itemsTotal : computedTotal;
  const passed = Number.isFinite(s.itemsPassed) ? s.itemsPassed : computedPassed;
  const score = s.score != null ? s.score : null;
  const mismatch = Number.isFinite(s.itemsPassed) && s.itemsPassed !== computedPassed
    ? 'summary says ' + s.itemsPassed + ' passed, the item rows give ' + computedPassed
    : null;
  return { total, passed, score, mismatch, fromSummary: Number.isFinite(s.itemsPassed) };
}

const idOrder = (a, b) => {
  const na = parseFloat(a), nb = parseFloat(b);
  if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
  return String(a).localeCompare(String(b));
};
const cell = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const scoreText = s => s.score == null ? s.passed + ' / ' + s.total : String(s.score);
const signed = n => (n > 0 ? '+' : '') + n;

function siteUrlState(root) {
  const gen = path.join(root, 'tools', 'build-services.cjs');
  if (!fs.existsSync(gen)) return 'unknown';
  const m = fs.readFileSync(gen, 'utf8').match(/^[ \t]*const\s+SITE_URL\s*=\s*(['"])([^'"\r\n]*)\1\s*;/m);
  if (!m) return 'missing';
  return m[2] === '' ? 'empty' : 'set';
}

function runCompare(o) {
  if (!fs.existsSync(o.compare)) return { text: null, why: 'seo-audit compare.cjs not found' };
  try {
    const out = execFileSync(process.execPath, [o.compare, o.before, o.after], { encoding: 'utf8', cwd: o.root, timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
    if (!out.trim()) return { text: null, why: 'seo-audit compare.cjs printed nothing' };
    return { text: out.trim(), why: null };
  } catch (e) {
    return { text: null, why: 'seo-audit compare.cjs failed (exit ' + (e.status == null ? 'unknown' : e.status) + ')' };
  }
}

function rounds(o) {
  if (!fs.existsSync(o.dir)) return [];
  return fs.readdirSync(o.dir)
    .map(f => ({ f, m: f.match(/^round-(\d+)\.json$/) }))
    .filter(x => x.m)
    .map(x => ({ n: Number(x.m[1]), file: x.f }))
    .sort((a, b) => a.n - b.n)
    .map(r => {
      try {
        const a = JSON.parse(fs.readFileSync(path.join(o.dir, r.file), 'utf8').replace(/^﻿/, ''));
        const s = summary(a, collect(a));
        return Object.assign(r, { passed: s.passed, total: s.total, score: s.score, date: a.date || '' });
      } catch (e) { return Object.assign(r, { error: 'unreadable' }); }
    });
}

function build(o) {
  const before = loadAudit(o.before, 'before');
  const after = loadAudit(o.after, 'after');
  const bi = collect(before), ai = collect(after);
  const bs = summary(before, bi), as = summary(after, ai);
  const ids = [...new Set([...bi.keys(), ...ai.keys()])].sort(idOrder);
  const urlState = siteUrlState(o.root);
  const rel = p => path.relative(o.root, p).replace(/\\/g, '/');
  const L = [];

  L.push('# SEO audit: before and after');
  L.push('');
  L.push('Written by `.claude/skills/seo-apply-fixes/scripts/record.cjs`. Every status and');
  L.push('score below is copied from the auditor\'s `seo-audit` output; the builder did not');
  L.push('grade anything.');
  L.push('');
  L.push('| | Before | After | Change |');
  L.push('| --- | --- | --- | --- |');
  L.push('| Audit file | `' + rel(o.before) + '` | `' + rel(o.after) + '` | |');
  L.push('| Audit date | ' + cell(before.date || 'not recorded') + ' | ' + cell(after.date || 'not recorded') + ' | |');
  L.push('| Pages checked | ' + (before.pages || []).length + ' | ' + (after.pages || []).length + ' | ' + signed((after.pages || []).length - (before.pages || []).length) + ' |');
  L.push('| Items passed | ' + bs.passed + ' / ' + bs.total + ' | ' + as.passed + ' / ' + as.total + ' | ' + signed(as.passed - bs.passed) + ' |');
  if (bs.score != null || as.score != null) {
    const d = (typeof bs.score === 'number' && typeof as.score === 'number') ? signed(Math.round((as.score - bs.score) * 100) / 100) : '';
    L.push('| Score | ' + cell(scoreText(bs)) + ' | ' + cell(scoreText(as)) + ' | ' + d + ' |');
  }
  L.push('');
  [['before', bs], ['after', as]].forEach(([w, s]) => {
    if (s.mismatch) L.push('> Note (' + w + '): ' + s.mismatch + '. The summary figure is the one reported above.');
  });
  if (bs.mismatch || as.mismatch) L.push('');

  L.push('## Per item');
  L.push('');
  L.push('| # | Item | Before | After | Result | Places failing before → after |');
  L.push('| --- | --- | --- | --- | --- | --- |');
  const fixed = [], open = [], regressed = [];
  ids.forEach(id => {
    const b = bi.get(id), a = ai.get(id);
    const bst = b ? b.status : 'not checked', ast = a ? a.status : 'not checked';
    let result = 'unchanged';
    if (bst === 'fail' && ast === 'pass') { result = 'fixed'; fixed.push(id); }
    else if (ast === 'fail' && bst === 'fail') { result = 'still open'; open.push(id); }
    else if (ast === 'fail') { result = bst === 'pass' ? 'REGRESSED' : 'open'; (bst === 'pass' ? regressed : open).push(id); }
    else if (bst === 'pass' && ast === 'pass') result = 'held';
    L.push('| ' + cell(id) + ' | ' + cell((a && a.name) || (b && b.name) || '') + ' | ' + bst + ' | ' + ast + ' | ' + result + ' | ' + (b ? b.fail : 0) + ' → ' + (a ? a.fail : 0) + ' |');
  });
  L.push('');
  L.push('Fixed: ' + (fixed.length ? fixed.join(', ') : 'none') + '. Still open: ' + (open.length ? open.join(', ') : 'none') + '. Regressed: ' + (regressed.length ? regressed.join(', ') : 'none') + '.');
  L.push('');

  const rs = rounds(o);
  if (rs.length) {
    L.push('## Rounds');
    L.push('');
    L.push('| Round | Audit file | Items passed | Score |');
    L.push('| --- | --- | --- | --- |');
    L.push('| before | `' + rel(o.before) + '` | ' + bs.passed + ' / ' + bs.total + ' | ' + cell(bs.score == null ? '' : bs.score) + ' |');
    let best = null;
    rs.forEach(r => {
      if (r.error) { L.push('| ' + r.n + ' | `reports/seo-audit/' + r.file + '` | unreadable | |'); return; }
      if (!best || r.passed >= best.passed) best = r;
      L.push('| ' + r.n + ' | `reports/seo-audit/' + r.file + '` | ' + r.passed + ' / ' + r.total + ' | ' + cell(r.score == null ? '' : r.score) + ' |');
    });
    L.push('| after | `' + rel(o.after) + '` | ' + as.passed + ' / ' + as.total + ' | ' + cell(as.score == null ? '' : as.score) + ' |');
    L.push('');
    if (best) {
      L.push('Best round: ' + best.n + ' (' + best.passed + ' / ' + best.total + ').' +
        (as.passed < best.passed ? ' WARNING: the final audit passes fewer items than this round; the kept version is not the best one.' : ''));
      L.push('');
    }
  }

  L.push('## Open flags (after)');
  L.push('');
  const failing = ids.filter(id => ai.get(id) && ai.get(id).status === 'fail');
  if (!failing.length) {
    L.push('None. Every checklist item passes in the final audit.');
    L.push('');
  } else {
    const CAP = 30;
    failing.forEach(id => {
      const a = ai.get(id);
      L.push('### ' + id + '. ' + (a.name || 'item ' + id));
      L.push('');
      if (urlState === 'empty' && (id === '6' || id === '10')) {
        L.push('Blocked on the owner: `SITE_URL` in `tools/build-services.cjs` is empty, so this item is left failing by rule. See `reports/needs-from-owner.md`, item 1.');
        L.push('');
      }
      a.fails.slice(0, CAP).forEach(f => {
        if (!f.flags.length) L.push('- `' + f.where + '`: failed (no flag text in the audit)');
        else f.flags.forEach(t => L.push('- `' + f.where + '`: ' + t.replace(/\r?\n/g, ' ')));
      });
      if (a.fails.length > CAP) L.push('- … and ' + (a.fails.length - CAP) + ' more places; see `' + rel(o.after) + '`.');
      L.push('');
    });
  }

  const cmp = runCompare(o);
  L.push('## seo-audit comparison');
  L.push('');
  if (cmp.text) {
    L.push('Output of `node ' + rel(o.compare) + ' ' + rel(o.before) + ' ' + rel(o.after) + '`, unedited:');
    L.push('');
    L.push(cmp.text);
  } else {
    L.push('Not included: ' + cmp.why + '. The per-item table above was built directly from the two audit files.');
  }
  L.push('');

  fs.mkdirSync(path.dirname(o.out), { recursive: true });
  fs.writeFileSync(o.out, L.join('\n'), 'utf8');
  console.log('wrote ' + rel(o.out));
  console.log('items passed: ' + bs.passed + ' / ' + bs.total + ' -> ' + as.passed + ' / ' + as.total +
    (as.score != null || bs.score != null ? '   score: ' + scoreText(bs) + ' -> ' + scoreText(as) : ''));
  console.log('fixed: ' + (fixed.join(', ') || 'none') + '   open: ' + (open.join(', ') || 'none') + '   regressed: ' + (regressed.join(', ') || 'none'));
  if (!cmp.text) console.log('note: ' + cmp.why + '; own table used');
}

function snapshot(o) {
  if (fs.existsSync(o.before)) {
    console.log('kept: ' + path.relative(o.root, o.before).replace(/\\/g, '/') + ' already exists; the first baseline is never overwritten.');
    return;
  }
  loadAudit(o.snapshot, 'snapshot source');
  if (path.resolve(o.snapshot) === path.resolve(o.before)) return;
  fs.mkdirSync(path.dirname(o.before), { recursive: true });
  fs.copyFileSync(o.snapshot, o.before);
  console.log('snapshot: ' + path.relative(o.root, o.snapshot).replace(/\\/g, '/') + ' -> ' + path.relative(o.root, o.before).replace(/\\/g, '/'));
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log('usage: node .claude/skills/seo-apply-fixes/scripts/record.cjs --root <repo> [--snapshot <audit.json>] [--before f] [--after f] [--out f] [--compare f]');
  process.exit(0);
}
if (opts.snapshot) snapshot(opts); else build(opts);
