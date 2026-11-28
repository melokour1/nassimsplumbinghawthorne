#!/usr/bin/env node
'use strict';
/* site-update: paste the generator's root partials into index.html.

   index.html is the one page tools/build-services.cjs does not own. It holds
   pasted copies of six partials the generator writes to tools/*-root.html.
   This script replaces exactly those six blocks, found by marker (never by
   line number), and nothing else. It refuses to write if any marker is
   missing or ambiguous, or if the Three.js hero code would change.

     node .claude/skills/site-update/scripts/paste-partials.cjs --root .            (dry run)
     node .claude/skills/site-update/scripts/paste-partials.cjs --root . --write
     ... --only nav,footer       limit to some blocks
                                 (topbar, nav, services-grid, footer, sticky, scripts)

   Run `node tools/build-services.cjs` first so the partials are current.
   Exit 0 = done / nothing to do, 1 = refused, 2 = usage error. */
const fs = require('fs');
const path = require('path');
const { parseArgs } = require('./lib.cjs');

const HERO_START = '<!-- ##### SECTION: JS / THREE LIB ##### -->';
const STICKY_OPEN = '<nav class="sticky-bar"';
const GRID_OPEN = '<div class="idx-grid" data-rev>';
const NP = 'window.NP = {';
const CHAT_TAG = '<script src="assets/chat.js"></script>';

const count = (s, needle) => s.split(needle).length - 1;
const lineOf = (s, idx) => s.slice(0, idx).split('\n').length;
function once(s, needle) {
  const n = count(s, needle);
  if (n !== 1) throw new Error(`marker ${JSON.stringify(needle)} occurs ${n} times in index.html (need exactly 1)`);
  return s.indexOf(needle);
}
function backOverSpace(s, i) { while (i > 0 && /\s/.test(s[i - 1])) i--; return i; }
function fwdOverSpace(s, i) { while (i < s.length && /\s/.test(s[i])) i++; return i; }

/* Each block: partial file, and a finder returning [start, end) in index.html. */
const BLOCKS = {
  topbar: {
    file: 'topbar-root.html',
    find(s) {
      const a = once(s, '<div class="topbar">');
      const b = once(s, '<header class="nav"');
      if (b < a) throw new Error('top bar is not before the nav');
      return [a, backOverSpace(s, b)];
    }
  },
  nav: {
    file: 'nav-root.html',
    find(s) {
      const a = once(s, '<header class="nav"');
      once(s, '</header>');
      return [a, s.indexOf('</header>', a) + '</header>'.length];
    }
  },
  'services-grid': {
    file: 'services-grid-root.html',
    find(s) {
      const g = once(s, GRID_OPEN);
      const a = fwdOverSpace(s, g + GRID_OPEN.length);
      const close = s.indexOf('</div>', a);
      const inner = s.slice(a, close);
      if (/<div\b/.test(inner)) throw new Error('unexpected <div> inside the home services grid');
      return [a, backOverSpace(s, close)];
    }
  },
  footer: {
    file: 'footer-root.html',
    find(s) {
      const a = once(s, '<!-- ##### SECTION: MARKUP / FOOTER ##### -->');
      once(s, '</footer>');
      const b = s.indexOf('</footer>', a);
      if (b < 0) throw new Error('</footer> is not after the footer marker');
      return [a, b + '</footer>'.length];
    }
  },
  sticky: {
    file: 'sticky-root.html',
    find(s) {
      const a = once(s, STICKY_OPEN);
      return [a, s.indexOf('</nav>', a) + '</nav>'.length];
    }
  },
  scripts: {
    file: 'scripts-root.html',
    find(s) {
      const np = once(s, NP);
      const a = s.lastIndexOf('<script>', np);
      const c = once(s, CHAT_TAG);
      if (a < 0 || c < np) throw new Error('scripts block is not in the expected shape');
      if (a < once(s, STICKY_OPEN)) throw new Error('the window.NP <script> is not after the sticky bar');
      return [a, c + CHAT_TAG.length];
    }
  }
};

function heroCode(s) {
  const a = once(s, HERO_START);
  const b = once(s, STICKY_OPEN);
  if (b < a) throw new Error('sticky bar is not after the hero code');
  return s.slice(a, b);
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.root || args.root === true) {
    console.error('usage: paste-partials.cjs --root <dir> [--only a,b] [--write]');
    process.exit(2);
  }
  const root = path.resolve(args.root);
  const indexFile = path.join(root, 'index.html');
  const names = typeof args.only === 'string' ? args.only.split(',').map(x => x.trim()) : Object.keys(BLOCKS);
  const unknown = names.filter(n => !BLOCKS[n]);
  if (unknown.length) { console.error('unknown block(s): ' + unknown.join(', ')); process.exit(2); }

  let html;
  try { html = fs.readFileSync(indexFile, 'utf8'); }
  catch (e) { console.error('cannot read ' + indexFile); process.exit(2); }
  const crlf = /\r\n/.test(html);
  const before = html;
  let changed = 0;

  try {
    const heroBefore = heroCode(html);
    /* validate every finder up front, even for blocks not being pasted */
    Object.values(BLOCKS).forEach(b => b.find(html));

    const original = html;
    for (const name of names) {
      const blk = BLOCKS[name];
      const pf = path.join(root, 'tools', blk.file);
      if (!fs.existsSync(pf)) throw new Error(`tools/${blk.file} is missing -- run node tools/build-services.cjs first`);
      let part = fs.readFileSync(pf, 'utf8').replace(/\r\n/g, '\n').trim();
      if (crlf) part = part.replace(/\n/g, '\r\n');
      const [a, b] = blk.find(html);
      const cur = html.slice(a, b);
      const [oa, ob] = blk.find(original);          /* line numbers as the file is now */
      const range = `index.html:${lineOf(original, oa)}-${lineOf(original, ob)}`;
      if (cur === part) { console.log(`same     ${name.padEnd(14)} ${range}`); continue; }
      changed++;
      console.log(`${args.write ? 'pasted  ' : 'differs '} ${name.padEnd(14)} ${range}  <- tools/${blk.file}`);
      html = html.slice(0, a) + part + html.slice(b);
    }

    if (heroCode(html) !== heroBefore) throw new Error('the Three.js hero code would change -- refusing');
    /* every block must still be findable, exactly once, after the paste */
    Object.values(BLOCKS).forEach(b => b.find(html));
  } catch (e) {
    console.error('REFUSED  ' + e.message + '\nindex.html was not written.');
    process.exit(1);
  }

  if (!changed) { console.log('\nindex.html already matches the partials.'); return; }
  if (args.write) {
    fs.writeFileSync(indexFile, html, 'utf8');
    console.log(`\nwrote index.html (${changed} block(s) replaced; ${before.length} -> ${html.length} chars). Hero code untouched.`);
  } else {
    console.log(`\ndry run: ${changed} block(s) would be replaced. Re-run with --write to apply.`);
  }
}
main();
