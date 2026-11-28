#!/usr/bin/env node
/* seo-audit compare — prints a before/after markdown table from two audit
   JSON files written by audit.cjs. Read-only; prints to stdout.

   Usage: node compare.cjs <before.json> <after.json>
   Exit:  0 printed, 2 bad usage or unreadable input. */
'use strict';
const fs = require('fs');

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
  console.error('Usage: node compare.cjs <before.json> <after.json>');
  process.exit(2);
}
function load(p) {
  try {
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!Array.isArray(j.items) || !j.summary) throw new Error('not a seo-audit report');
    return j;
  } catch (e) {
    console.error('Cannot read ' + p + ': ' + e.message);
    process.exit(2);
  }
}
const before = load(beforePath);
const after = load(afterPath);
const cell = (i) => {
  if (!i) return '—';
  if (i.status === 'pass') return 'PASS';
  const where = [];
  if (i.pagesFailed) where.push(i.pagesFailed + ' of ' + i.pagesApplicable + ' pages');
  if (i.siteLevelFail) where.push('site-level');
  return 'FAIL' + (where.length ? ' (' + where.join(', ') + ')' : '');
};
const change = (b, a) => {
  if (!b || !a) return '';
  if (b.status === a.status) return b.status === 'fail' && a.pagesFailed < b.pagesFailed ? 'fewer pages failing' : 'no change';
  return a.status === 'pass' ? 'fixed' : 'REGRESSED';
};

const out = [];
out.push('## SEO audit — before / after', '');
out.push('- Before: `' + before.label + '` (' + before.date + '), ' + before.summary.pagesAudited + ' pages');
out.push('- After: `' + after.label + '` (' + after.date + '), ' + after.summary.pagesAudited + ' pages', '');
out.push('| # | Item | Before | After | Change |', '| --- | --- | --- | --- | --- |');
for (let id = 1; id <= 16; id++) {
  const b = before.items.find((i) => i.id === id);
  const a = after.items.find((i) => i.id === id);
  out.push('| ' + id + ' | ' + ((a || b || {}).name || '') + ' | ' + cell(b) + ' | ' + cell(a) + ' | ' + change(b, a) + ' |');
}
out.push('| | **Score (items passing)** | **' + before.summary.score + '** | **' + after.summary.score + '** | ' +
  (after.summary.itemsPassed - before.summary.itemsPassed >= 0 ? '+' : '') + (after.summary.itemsPassed - before.summary.itemsPassed) + ' |');
out.push('| | Average page pass rate | ' + before.summary.averagePagePassPct + '% | ' + after.summary.averagePagePassPct + '% | |');
console.log(out.join('\n'));
