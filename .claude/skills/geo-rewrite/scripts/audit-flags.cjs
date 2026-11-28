#!/usr/bin/env node
/* geo-rewrite / audit-flags.cjs
   Reads a geo-audit result and prints the work list: every page with its
   failing checklist items and where each is fixed. Read-only.

   Usage:
     node .claude/skills/geo-rewrite/scripts/audit-flags.cjs --root <dir> [--label <label>]
   Without --label the newest reports/geo-audit/*.json is used (by its
   `date` field, then by file time). */
'use strict';
const fs = require('fs');
const path = require('path');

function arg(name, def) { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : def; }
const root = path.resolve(arg('--root', '.'));
const label = arg('--label', null);
const dir = path.join(root, 'reports', 'geo-audit');

function latest() {
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => {
    const p = path.join(dir, f);
    let date = '';
    try { date = String(JSON.parse(fs.readFileSync(p, 'utf8')).date || ''); } catch (e) { return null; }
    return { p, date, m: fs.statSync(p).mtimeMs };
  }).filter(Boolean);
  files.sort((a, b) => (a.date === b.date ? b.m - a.m : (a.date < b.date ? 1 : -1)));
  return files.length ? files[0].p : null;
}

const file = label ? path.join(dir, label + '.json') : latest();
if (!file || !fs.existsSync(file)) {
  console.error('audit-flags: no geo-audit result found in ' + dir + (label ? ' for label ' + label : '') +
    '. The auditor runs: node .claude/skills/geo-audit/scripts/audit.cjs --root . --label <label>');
  process.exit(2);
}

const passed = it => it.status === true || /^pass/i.test(String(it.status));

function fixIn(p) {
  const rel = String(p).replace(/\\/g, '/').replace(/^\.?\//, '');
  let m;
  if (rel === 'index.html') return 'hand-edit index.html in its own sections only (never the hero); the date arrives with the pasted tools/footer-root.html';
  if (rel === 'services/index.html') return 'tools/build-services.cjs -> indexPage() template';
  if ((m = rel.match(/^services\/([^/]+)\.html$/))) return "tools/build-services.cjs -> SERVICES entry '" + m[1] + "' (answer, faq, or the flagged existing field)";
  if (rel === 'areas/index.html') return 'tools/build-services.cjs -> the areas index template';
  if ((m = rel.match(/^areas\/([^/]+)\.html$/))) return "tools/build-services.cjs -> CITIES entry '" + m[1] + "' (answer, faq, or the flagged existing field)";
  return 'not a page this skill owns: log it as an open flag';
}

const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const pages = Array.isArray(data.pages) ? data.pages : [];
let open = 0, clean = 0;
console.log('geo-audit result: ' + path.relative(root, file) + '  (label ' + data.label + ', date ' + data.date + ')');
if (data.summary) console.log('summary: ' + JSON.stringify(data.summary));
console.log('');
pages.forEach(pg => {
  const bad = (pg.items || []).filter(it => !passed(it));
  if (!bad.length) { clean++; return; }
  console.log(pg.path + '  [' + pg.type + ', score ' + pg.score + ']');
  console.log('  fix in: ' + fixIn(pg.path));
  bad.forEach(it => {
    open++;
    console.log('  - item ' + it.id + ' ' + it.name + ': ' + it.status);
    (it.flags || []).forEach(fl => console.log('      ' + (typeof fl === 'string' ? fl : JSON.stringify(fl))));
  });
  console.log('');
});
console.log('pages: ' + pages.length + ', with nothing flagged: ' + clean + ', flagged items to fix: ' + open);
