'use strict';
// Shared helpers for the outreach-assets scripts. CommonJS on purpose
// (package.json sets "type":"module").
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const SKILL = path.resolve(__dirname, '..');

// The owner's figure rule, verbatim, and the one approved honest line.
const FIGURE_RULE = "Figures come only from this repo's own audit reports.";
const HONEST_LINE = 'Search results are not guaranteed.';
const SAMPLE_BANNER = 'SAMPLE DATA — NOT A REAL RESULT';
const SERP_LABEL = 'Search result preview — illustrative';
const NOT_MEASURED = 'not measured';

// Banned in every outreach asset. HONEST_LINE is removed from the text before
// this list is applied; it is the only place the word "guaranteed" may appear.
const BANNED = [
  { name: 'review', re: /\breview/i },
  { name: 'rated', re: /\brated\b/i },
  { name: 'stars', re: /\bstars?\b/i },
  { name: 'guarantee', re: /guarantee/i },
  { name: '#1', re: /#\s?1(?![0-9A-Za-z])/ },
  { name: 'years of experience', re: /years?\s+of\s+experience/i }
];

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > -1) { out[a.slice(2, eq)] = a.slice(eq + 1); continue; }
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[a.slice(2)] = true;
      else { out[a.slice(2)] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

const posix = p => p.split(path.sep).join('/');

function inside(child, parent) {
  const r = path.relative(parent, child);
  return r === '' || (!r.startsWith('..') && !path.isAbsolute(r));
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018',
  rdquo: '\u201d', ldquo: '\u201c', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7', hellip: '\u2026',
  rarr: '\u2192', times: '\u00d7', copy: '\u00a9', bull: '\u2022'
};
function decodeEntities(s) {
  return String(s)
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (n in NAMED ? NAMED[n] : m));
}

// Text a reader sees: drops <style>, <script>, <head>, comments and tags.
function visibleText(html) {
  let s = String(html);
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<head[\s\S]*?<\/head>/gi, ' ');
  s = s.replace(/<(style|script|title|metadata|defs)\b[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<[^>]+>/g, ' ');
  return decodeEntities(s).replace(/\s+/g, ' ').trim();
}

// Visit every node of a JSON value.
function walk(node, fn, trail = []) {
  fn(node, trail);
  if (Array.isArray(node)) node.forEach((v, i) => walk(v, fn, trail.concat(i)));
  else if (node && typeof node === 'object') for (const k of Object.keys(node)) walk(node[k], fn, trail.concat(k));
}

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('No browser found. Set CHROME_PATH to a Chrome or Edge executable.');
}

function listAssets(outDir) {
  if (!fs.existsSync(outDir)) return [];
  return fs.readdirSync(outDir)
    .filter(f => /\.(html|svg)$/i.test(f) && fs.statSync(path.join(outDir, f)).isFile())
    .sort();
}

module.exports = {
  REPO, SKILL, FIGURE_RULE, HONEST_LINE, SAMPLE_BANNER, SERP_LABEL, NOT_MEASURED, BANNED,
  parseArgs, posix, inside, esc, decodeEntities, visibleText, walk, chromePath, listAssets
};
