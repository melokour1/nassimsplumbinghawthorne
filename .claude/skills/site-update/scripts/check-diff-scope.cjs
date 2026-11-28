#!/usr/bin/env node
'use strict';
/* site-update: confirm the working tree touches only what site-update may touch.
   Build-side self-check, not a grade.

     node .claude/skills/site-update/scripts/check-diff-scope.cjs --root . [--base HEAD] [--allow a,b]

   Compares the working tree (tracked changes + untracked files) with --base.
   FORBIDDEN (always a failure): api/, supabase/, admin.html, operator.html,
     assets/booking.js, assets/chat.js, and any change to the inline Three.js
     hero code in index.html (from the "JS / THREE LIB" marker to the sticky bar).
   IN SCOPE: index.html, assets/site.css, assets/ui.css,
     tools/build-services.cjs, services/*.html, areas/*.html,
     reports/needs-from-owner.md, reports/site-update/**.
   Anything else is listed as OUT OF SCOPE and fails unless named in --allow
   (comma-separated path prefixes), e.g. files another skill changed in the
   same uncommitted tree.
   Exit 0 = in scope, 1 = something to undo or explain, 2 = usage / git error. */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { parseArgs } = require('./lib.cjs');

const args = parseArgs(process.argv);
if (!args.root || args.root === true) {
  console.error('usage: check-diff-scope.cjs --root <repo> [--base HEAD] [--allow a,b]');
  process.exit(2);
}
const root = path.resolve(args.root);
const base = typeof args.base === 'string' ? args.base : 'HEAD';
const allow = typeof args.allow === 'string' ? args.allow.split(',').map(s => s.trim()).filter(Boolean) : [];
const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

let files;
try {
  const tracked = git('diff', '--name-only', base).split('\n');
  const untracked = git('ls-files', '--others', '--exclude-standard').split('\n');
  files = [...new Set([...tracked, ...untracked].map(s => s.trim()).filter(Boolean))].sort();
} catch (e) {
  console.error('git failed: ' + String(e.message).split('\n')[0]);
  process.exit(2);
}

const FORBIDDEN = [/^api\//, /^supabase\//, /^admin\.html$/, /^operator\.html$/, /^assets\/booking\.js$/, /^assets\/chat\.js$/];
const IN_SCOPE = [/^index\.html$/, /^assets\/site\.css$/, /^assets\/ui\.css$/, /^tools\/build-services\.cjs$/,
  /^services\/[^/]+\.html$/, /^areas\/[^/]+\.html$/, /^reports\/needs-from-owner\.md$/, /^reports\/site-update\//];

let bad = 0;
for (const f of files) {
  if (FORBIDDEN.some(r => r.test(f))) { console.log('FORBIDDEN     ' + f); bad++; }
  else if (IN_SCOPE.some(r => r.test(f))) console.log('in scope      ' + f);
  else if (allow.some(a => f === a || f.startsWith(a))) console.log('allowed       ' + f);
  else { console.log('OUT OF SCOPE  ' + f); bad++; }
}
if (!files.length) console.log('no changes against ' + base);

/* hero code must be byte-identical to the base */
const START = '<!-- ##### SECTION: JS / THREE LIB ##### -->';
const END = '<nav class="sticky-bar"';
const hero = s => { const a = s.indexOf(START), b = s.indexOf(END); return a >= 0 && b > a ? s.slice(a, b) : null; };
if (files.includes('index.html')) {
  let old = null;
  try { old = git('show', base + ':index.html'); } catch (e) { /* new file */ }
  const cur = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  if (old !== null) {
    const h0 = hero(old), h1 = hero(cur);
    if (h0 === null || h1 === null) { console.log('FORBIDDEN     index.html: hero markers not found, cannot prove the hero code is unchanged'); bad++; }
    else if (h0.replace(/\r\n/g, '\n') !== h1.replace(/\r\n/g, '\n')) { console.log('FORBIDDEN     index.html: the Three.js hero code changed'); bad++; }
    else console.log('hero code     unchanged');
  }
}
console.log(`\n${files.length} changed file(s), ${bad} problem(s). Build-side self-check only; not a grade.`);
process.exit(bad ? 1 : 0);
