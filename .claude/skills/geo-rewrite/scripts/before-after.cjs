#!/usr/bin/env node
/* geo-rewrite / before-after.cjs
   Writes reports/geo-audit/before-after.md from two geo-audit results. It
   copies the auditor's numbers; it computes no score of its own.

   Usage:
     node .claude/skills/geo-rewrite/scripts/before-after.cjs --root <dir>
          --before <label> --after <label> [--rounds "r1,r2,r3"] [--out <file>]
   --rounds: labels of the intermediate re-checks, listed in the summary table. */
'use strict';
const fs = require('fs');
const path = require('path');

function arg(name, def) { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : def; }
const root = path.resolve(arg('--root', '.'));
const dir = path.join(root, 'reports', 'geo-audit');
const before = arg('--before', null);
const after = arg('--after', null);
const rounds = String(arg('--rounds', '') || '').split(',').map(s => s.trim()).filter(Boolean);
const out = path.resolve(root, arg('--out', path.join('reports', 'geo-audit', 'before-after.md')));
if (!before || !after) { console.error('usage: before-after.cjs --root <dir> --before <label> --after <label> [--rounds "a,b"]'); process.exit(2); }

function load(label) {
  const p = path.join(dir, label + '.json');
  if (!fs.existsSync(p)) { console.error('before-after: missing ' + p); process.exit(2); }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
/* "n/a" (item does not apply to that page type) is not a failure and not an open flag. */
const passed = it => it.status === true || /^(pass|n\/?a)/i.test(String(it.status));
const failing = pg => (pg && pg.items ? pg.items.filter(it => !passed(it)).map(it => it.id) : []);
const val = v => (v === undefined || v === null ? '-' : String(v));

const B = load(before), A = load(after);
const bPages = new Map((B.pages || []).map(p => [p.path, p]));
const aPages = new Map((A.pages || []).map(p => [p.path, p]));
const paths = Array.from(new Set([...bPages.keys(), ...aPages.keys()])).sort();

const L = [];
L.push('# GEO audit: before and after');
L.push('');
L.push('Numbers are copied from the auditor\'s geo-audit results in `reports/geo-audit/`. The builder did not score anything.');
L.push('');
L.push('| Run | Label | Date | Items passed | Score | Average page score |');
L.push('| --- | --- | --- | --- | --- | --- |');
const row = (name, d) => {
  const s = d.summary || {};
  L.push('| ' + name + ' | `' + val(d.label) + '` | ' + val(d.date) + ' | ' + val(s.itemsPassed) + ' / ' + val(s.itemsTotal) + ' | ' + val(s.score) + ' | ' + val(s.averagePageScore) + ' |');
};
row('Before', B);
rounds.forEach((r, i) => row('Round ' + (i + 1), load(r)));
row('After (kept)', A);
L.push('');
L.push('## Pages');
L.push('');
L.push('| Page | Type | Score before | Score after | Items failing before | Items still failing |');
L.push('| --- | --- | --- | --- | --- | --- |');
let stillOpen = 0;
paths.forEach(p => {
  const b = bPages.get(p), a = aPages.get(p);
  const fb = failing(b), fa = failing(a);
  stillOpen += fa.length;
  L.push('| `' + p + '` | ' + val((a || b).type) + ' | ' + (b ? val(b.score) : 'new page') + ' | ' + (a ? val(a.score) : 'removed') + ' | ' + (fb.join(', ') || 'none') + ' | ' + (fa.join(', ') || 'none') + ' |');
});
L.push('');
L.push('## Open flags after the last round');
L.push('');
if (!stillOpen) L.push('None. Every item passes on every page.');
else {
  paths.forEach(p => {
    const a = aPages.get(p);
    if (!a) return;
    (a.items || []).filter(it => !passed(it)).forEach(it => {
      const fl = (it.flags || []).map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join('; ');
      L.push('- `' + p + '` item ' + it.id + ' ' + it.name + (fl ? ': ' + fl : ''));
    });
  });
  L.push('');
  L.push('These are also logged in `reports/PROGRESS.md`.');
}
L.push('');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, L.join('\n'), 'utf8');
console.log('wrote ' + out + ' (' + paths.length + ' pages, ' + stillOpen + ' open flags)');
