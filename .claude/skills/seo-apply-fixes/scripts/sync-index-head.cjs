#!/usr/bin/env node
/* seo-apply-fixes / sync-index-head.cjs

   Rewrites the marked, generated blocks in index.html from values read out of
   tools/build-services.cjs. index.html is the one page the generator does not
   own, so this is how its URL-dependent head tags stay in step with SITE_URL.

   Blocks (exact marker strings, each at most once, inside <head>):

     <!-- seo:head:start -->      REQUIRED
     <!-- seo:head:end -->
         canonical, og:url and og:image for the home page.
         SITE_URL empty  -> no canonical, no og:url, og:image stays relative.
         SITE_URL filled -> canonical, og:url and an absolute og:image.

     <!-- seo:plumber:start -->   OPTIONAL
     <!-- seo:plumber:end -->
         the Plumber JSON-LD. name, telephone, address and identifier are set
         from BIZ in the generator; "url" exists only while SITE_URL is filled;
         rating and review keys are removed; every other key
         already in the block is kept as it is.

   Safety: the script changes NOTHING and exits 1 when
     - the seo:head markers are missing, duplicated, out of order or not in <head>
     - a tag it owns (canonical, og:url, og:image, a second Plumber JSON-LD)
       also exists outside its block
     - SITE_URL is not declared exactly once, or is not '' / https://host
     - the rewritten file would differ from the original anywhere outside the
       marked blocks.
   It never executes the generator; it only reads its source text.

   Usage:
     node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root .
     node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root . --check
   Options:
     --root <dir>        repo root (default: current directory)
     --index <file>      default <root>/index.html
     --generator <file>  default <root>/tools/build-services.cjs
     --check             report what would change, write nothing
                         (exit 0 = in sync, 3 = would change)
     --owner-confirmed-vercel-app
                         accept a *.vercel.app SITE_URL. Only when the owner has
                         said in writing that this is the live address.
   Exit codes: 0 done / in sync, 1 refused (nothing changed), 2 usage,
               3 --check found a difference. */
'use strict';
const fs = require('fs');
const path = require('path');

const SELF = '.claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs';
const HEAD_START = '<!-- seo:head:start -->';
const HEAD_END = '<!-- seo:head:end -->';
const PL_START = '<!-- seo:plumber:start -->';
const PL_END = '<!-- seo:plumber:end -->';

/* Used only when the plumber block is empty or unreadable. Both strings are
   confirmed facts in AGENTS.md section 1. */
const DEFAULT_SLOGAN = 'Quality Work. Honest Service.';
const DEFAULT_AREA = 'South Bay, Los Angeles County, CA';
/* Opening hours were confirmed by the owner on 2026-11-28 (AGENTS.md section 2,
   "Opening hours (schema)"), so the hours keys are kept. */
const FORBIDDEN_KEYS = ['aggregateRating', 'review', 'reviews'];

class Refusal extends Error {}
function refuse(msg) { throw new Refusal(msg); }

function parseArgs(argv) {
  const o = { root: process.cwd(), check: false, vercelOk: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') o.root = argv[++i];
    else if (a === '--index') o.index = argv[++i];
    else if (a === '--generator') o.generator = argv[++i];
    else if (a === '--check') o.check = true;
    else if (a === '--owner-confirmed-vercel-app') o.vercelOk = true;
    else if (a === '-h' || a === '--help') o.help = true;
    else { console.error('unknown argument: ' + a); process.exit(2); }
  }
  if (!o.root) { console.error('--root needs a directory'); process.exit(2); }
  o.root = path.resolve(o.root);
  o.index = path.resolve(o.index || path.join(o.root, 'index.html'));
  o.generator = path.resolve(o.generator || path.join(o.root, 'tools', 'build-services.cjs'));
  return o;
}

function readUtf8Strict(file, label) {
  if (!fs.existsSync(file)) refuse(label + ' not found: ' + file);
  const buf = fs.readFileSync(file);
  const text = buf.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(buf)) refuse(label + ' is not valid UTF-8; refusing to rewrite it: ' + file);
  return text;
}

function countOf(hay, needle) {
  let n = 0, i = 0;
  while ((i = hay.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
  return n;
}

function decodeEntities(s) {
  return s.replace(/&rsquo;/g, "'").replace(/&amp;/g, '&').replace(/&mdash;/g, '-');
}

/* ------------------------------------------------------- read the generator */
function readGenerator(file, vercelOk) {
  const src = readUtf8Strict(file, 'generator');

  const decl = src.match(/^[ \t]*(?:const|let|var)\s+SITE_URL\s*=/gm) || [];
  if (decl.length === 0) refuse("generator has no SITE_URL constant. Add `const SITE_URL = '';` near the top of tools/build-services.cjs first.");
  if (decl.length > 1) refuse('generator declares SITE_URL ' + decl.length + ' times; it must be ONE constant.');
  const m = src.match(/^[ \t]*const\s+SITE_URL\s*=\s*(['"])([^'"\r\n]*)\1\s*;/m);
  if (!m) refuse("SITE_URL must be a plain string constant: const SITE_URL = ''; or const SITE_URL = 'https://example.com';");
  const siteUrl = m[2];
  if (siteUrl !== '') {
    if (!/^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(siteUrl)) {
      refuse('SITE_URL "' + siteUrl + '" must be https://host with no trailing slash and no path.');
    }
    if (/\.vercel\.app$/i.test(siteUrl) && !vercelOk) {
      refuse('SITE_URL is a vercel.app address. Never guess the live URL. If the owner confirmed it in writing, re-run with --owner-confirmed-vercel-app.');
    }
  }

  const og = src.match(/^[ \t]*const\s+OG_IMAGE\s*=\s*(['"])([^'"\r\n]*)\1\s*;/m);
  const ogImage = og ? og[2] : 'assets/logo.png';
  if (/^[a-z]+:|^\/\//i.test(ogImage) || ogImage.startsWith('/') || ogImage.includes('..')) {
    refuse('OG_IMAGE must be a path inside the repo, relative to its root (for example assets/logo.png).');
  }

  const bizBlock = src.match(/const\s+BIZ\s*=\s*\{([\s\S]*?)\n\};/);
  if (!bizBlock) refuse('generator has no `const BIZ = { ... };` block.');
  const biz = {};
  const re = /^\s*([A-Za-z0-9_]+)\s*:\s*(["'])((?:(?!\2)[^\\\r\n]|\\.)*)\2\s*,?\s*$/gm;
  let k;
  while ((k = re.exec(bizBlock[1])) !== null) biz[k[1]] = k[3];
  for (const key of ['legal', 'tel', 'addr1', 'addr2', 'lic']) {
    if (!biz[key]) refuse('BIZ.' + key + ' not found in the generator.');
  }
  const a2 = biz.addr2.match(/^(.+),\s*([A-Z]{2})\s+(\d{5})$/);
  if (!a2) refuse('BIZ.addr2 "' + biz.addr2 + '" is not "City, ST 12345".');
  if (!/^\+1\d{10}$/.test(biz.tel)) refuse('BIZ.tel "' + biz.tel + '" is not +1 followed by ten digits.');

  return {
    siteUrl, ogImage,
    nap: {
      name: decodeEntities(biz.legal),
      telephone: biz.tel,
      street: biz.addr1, city: a2[1], region: a2[2], zip: a2[3],
      identifier: 'CA Lic. No ' + biz.lic
    }
  };
}

/* --------------------------------------------------------------- the blocks */
function locate(text, start, end, required, headOpen, headClose) {
  const ns = countOf(text, start), ne = countOf(text, end);
  if (ns === 0 && ne === 0) {
    if (required) refuse('markers ' + start + ' / ' + end + ' are not in index.html. Add them by hand first (SKILL.md step 6); this script never inserts markers.');
    return null;
  }
  if (ns !== 1 || ne !== 1) refuse('expected exactly one ' + start + ' and one ' + end + '; found ' + ns + ' and ' + ne + '.');
  const s = text.indexOf(start), e = text.indexOf(end);
  if (e < s + start.length) refuse(end + ' comes before ' + start + '.');
  if (s < headOpen || e > headClose) refuse(start + ' / ' + end + ' must both be inside <head>.');
  return { innerStart: s + start.length, innerEnd: e, start, end };
}

function headLines(gen) {
  const by = '<!-- generated by ' + SELF + ' from SITE_URL in tools/build-services.cjs. Do not hand-edit. -->';
  if (gen.siteUrl === '') {
    return [
      by,
      '<!-- SITE_URL is empty: no canonical tag, no og:url, og:image stays relative. See reports/needs-from-owner.md, item 1. -->',
      '<meta property="og:image" content="' + gen.ogImage + '">'
    ];
  }
  return [
    by,
    '<link rel="canonical" href="' + gen.siteUrl + '/">',
    '<meta property="og:url" content="' + gen.siteUrl + '/">',
    '<meta property="og:image" content="' + gen.siteUrl + '/' + gen.ogImage + '">'
  ];
}

function plumberLines(gen, currentInner, notes) {
  let existing = null;
  const m = currentInner.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
  if (m) {
    try { existing = JSON.parse(m[1]); } catch (e) { refuse('the JSON-LD inside the seo:plumber block does not parse: ' + e.message); }
    if (Array.isArray(existing) || existing === null || typeof existing !== 'object') refuse('the JSON-LD inside the seo:plumber block must be one object.');
    if (existing['@type'] !== 'Plumber') refuse('the JSON-LD inside the seo:plumber block is @type ' + JSON.stringify(existing['@type']) + ', not "Plumber".');
  } else if (currentInner.trim() !== '') {
    refuse('the seo:plumber block holds something other than one JSON-LD script. Fix it by hand.');
  }
  const src = existing || { '@context': 'https://schema.org', '@type': 'Plumber', slogan: DEFAULT_SLOGAN, areaServed: DEFAULT_AREA };
  const image = gen.siteUrl === '' ? gen.ogImage : gen.siteUrl + '/' + gen.ogImage;
  const address = {
    '@type': 'PostalAddress',
    streetAddress: gen.nap.street,
    addressLocality: gen.nap.city,
    addressRegion: gen.nap.region,
    postalCode: gen.nap.zip,
    addressCountry: 'US'
  };
  const fixed = { name: gen.nap.name, image, telephone: gen.nap.telephone, address, identifier: gen.nap.identifier };

  const out = {};
  out['@context'] = src['@context'] || 'https://schema.org';
  out['@type'] = 'Plumber';
  out.name = fixed.name;
  for (const key of Object.keys(src)) {
    if (key === '@context' || key === '@type' || key === 'name' || key === 'url') continue;
    if (FORBIDDEN_KEYS.includes(key)) { notes.push('removed "' + key + '" from the Plumber JSON-LD (not allowed: AGENTS.md sections 2 and 3)'); continue; }
    out[key] = Object.prototype.hasOwnProperty.call(fixed, key) ? fixed[key] : src[key];
    if (key === 'image' && gen.siteUrl !== '') out.url = gen.siteUrl + '/';
  }
  for (const key of ['image', 'telephone', 'address', 'identifier']) {
    if (!Object.prototype.hasOwnProperty.call(out, key)) {
      out[key] = fixed[key];
      if (key === 'image' && gen.siteUrl !== '') out.url = gen.siteUrl + '/';
    }
  }
  const json = JSON.stringify(out, null, 2).replace(/</g, '\\u003c');
  return ['<script type="application/ld+json">'].concat(json.split('\n'), ['</script>']);
}

/* Everything outside the marked blocks, as one string. Two files with the same
   skeleton differ only inside the blocks. */
function skeleton(text, pairs) {
  let out = text;
  for (const [start, end] of pairs) {
    const s = out.indexOf(start), e = out.indexOf(end);
    if (s === -1 || e === -1) continue;
    out = out.slice(0, s + start.length) + out.slice(e);
  }
  return out;
}

function run(o) {
  const original = readUtf8Strict(o.index, 'index.html');
  const gen = readGenerator(o.generator, o.vercelOk);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const notes = [];

  const headOpenM = original.match(/<head[\s>]/i);
  const headClose = original.search(/<\/head>/i);
  if (!headOpenM || headClose === -1) refuse('index.html has no <head>...</head>.');
  const headOpen = headOpenM.index;

  const headBlock = locate(original, HEAD_START, HEAD_END, true, headOpen, headClose);
  const plBlock = locate(original, PL_START, PL_END, false, headOpen, headClose);
  if (plBlock && !(plBlock.innerEnd < headBlock.innerStart || plBlock.innerStart > headBlock.innerEnd)) {
    refuse('the seo:head and seo:plumber blocks overlap.');
  }

  /* Tags this script owns must not also exist outside its blocks. */
  const pairs = [[HEAD_START, HEAD_END], [PL_START, PL_END]];
  const outside = skeleton(original, pairs);
  const dup = [];
  if (/<link[^>]+rel=["']?canonical/i.test(outside)) dup.push('a rel=canonical link');
  if (/<meta[^>]+property=["']og:url["']/i.test(outside)) dup.push('an og:url meta tag');
  if (/<meta[^>]+property=["']og:image["']/i.test(outside)) dup.push('an og:image meta tag');
  if (dup.length) refuse('index.html has ' + dup.join(', ') + ' outside the seo:head block. Move or delete it by hand so the block is the only place it lives.');
  if (plBlock) {
    const scripts = outside.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) || [];
    if (scripts.some(s => /"@type"\s*:\s*"Plumber"/.test(s) && !/"@type"\s*:\s*"Service"/.test(s))) {
      refuse('index.html has a second Plumber JSON-LD outside the seo:plumber block.');
    }
  }

  /* Rewrite back to front so earlier offsets stay valid. */
  const jobs = [{ b: headBlock, lines: headLines(gen) }];
  if (plBlock) jobs.push({ b: plBlock, lines: plumberLines(gen, original.slice(plBlock.innerStart, plBlock.innerEnd), notes) });
  jobs.sort((x, y) => y.b.innerStart - x.b.innerStart);
  let next = original;
  for (const j of jobs) {
    next = next.slice(0, j.b.innerStart) + eol + j.lines.join(eol) + eol + next.slice(j.b.innerEnd);
  }

  /* The guarantee: nothing outside the markers may differ. */
  if (skeleton(next, pairs) !== outside) refuse('internal check failed: the rewrite would change text outside the marked blocks. Nothing written.');
  for (const [start, end] of pairs) {
    if (countOf(next, start) !== countOf(original, start) || countOf(next, end) !== countOf(original, end)) {
      refuse('internal check failed: marker count changed. Nothing written.');
    }
  }

  const state = gen.siteUrl === '' ? "SITE_URL is empty" : 'SITE_URL = ' + gen.siteUrl;
  const blocks = plBlock ? 'seo:head and seo:plumber' : 'seo:head';
  notes.forEach(n => console.log('note: ' + n));
  if (next === original) {
    console.log('in sync: ' + blocks + ' in ' + o.index + ' already match the generator (' + state + ').');
    return 0;
  }
  if (o.check) {
    console.log('would change: ' + blocks + ' in ' + o.index + ' (' + state + '). Nothing written (--check).');
    return 3;
  }
  fs.writeFileSync(o.index, next, 'utf8');
  const back = fs.readFileSync(o.index, 'utf8');
  if (back !== next) {
    fs.writeFileSync(o.index, original, 'utf8');
    refuse('write verification failed; index.html restored to its previous content.');
  }
  console.log('updated: ' + blocks + ' in ' + o.index + ' (' + state + ').');
  if (gen.siteUrl === '') console.log('open: canonical and og:url stay absent until the owner supplies the live site URL.');
  return 0;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log('usage: node ' + SELF + ' --root <repo> [--check] [--index <file>] [--generator <file>] [--owner-confirmed-vercel-app]');
  process.exit(0);
}
try {
  process.exit(run(opts));
} catch (e) {
  if (e instanceof Refusal) {
    console.error('REFUSED, nothing changed: ' + e.message);
    process.exit(1);
  }
  throw e;
}
