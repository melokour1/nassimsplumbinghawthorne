#!/usr/bin/env node
'use strict';
/* site-update: build-side self-check. NOT a grade (design-audit and seo-audit
   grade; the builder never does).

   Confirms every public page still carries click-to-call, the booking button
   and the exact NAP (plus the licence line).

     node .claude/skills/site-update/scripts/verify-fixed-elements.cjs --root . [--json out.json]

   Public pages: <root>/*.html, <root>/services/*.html, <root>/areas/*.html,
   minus admin.html, operator.html and any page with a noindex robots meta.
   Exit 0 = every page complete, 1 = something missing, 2 = usage error. */
const fs = require('fs');
const path = require('path');
const { parseArgs, publicPages, fixedChecks } = require('./lib.cjs');

const args = parseArgs(process.argv);
if (!args.root || args.root === true) {
  console.error('usage: verify-fixed-elements.cjs --root <dir> [--json <file>]');
  process.exit(2);
}
const root = path.resolve(args.root);
if (!fs.existsSync(root)) { console.error('no such directory: ' + root); process.exit(2); }

const pages = publicPages(root);
if (!pages.length) { console.error('no public pages found under ' + root); process.exit(2); }

let failures = 0;
const report = [];
for (const pg of pages) {
  const checks = fixedChecks(pg.html);
  const bad = checks.filter(c => !c.pass);
  failures += bad.length;
  report.push({ page: pg.rel, complete: bad.length === 0, checks });
  if (bad.length === 0) console.log('ok        ' + pg.rel);
  else {
    console.log('MISSING   ' + pg.rel);
    bad.forEach(c => console.log(`            ${c.id} ${c.name}: ${c.detail}`));
  }
}
console.log(`\n${pages.length} public pages, ${report.filter(r => r.complete).length} complete, ` +
  `${failures} missing element(s). Build-side self-check only; not a grade.`);

if (typeof args.json === 'string') {
  fs.writeFileSync(path.resolve(args.json), JSON.stringify({
    tool: 'site-update/verify-fixed-elements', kind: 'build-side self-check (not a grade)',
    root, pages: report
  }, null, 2));
}
process.exit(failures ? 1 : 0);
