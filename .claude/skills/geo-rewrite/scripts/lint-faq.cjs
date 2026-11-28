#!/usr/bin/env node
/* geo-rewrite / lint-faq.cjs
   Build-side self-check of the generator's data tables. NOT a grade: the
   auditor runs geo-audit for that. This only stops the builder handing over
   copy that breaks the owner's FAQ rules.

   Usage:
     node .claude/skills/geo-rewrite/scripts/lint-faq.cjs --root <dir>
          [--generator tools/build-services.cjs] [--allow-missing]
          [--max-shared 4]

   --allow-missing is for a round whose audit flagged only some pages or
   some items: an entry with neither field is skipped, an entry with only
   `answer` or only `faq` is checked for the field it has, and a generator
   with no LAST_UPDATED at all is accepted. Whatever is present is still
   checked in full (a computed LAST_UPDATED still fails).

   How the tables are read (never by running the generator for real):
     1. If the generator source has a `require.main === module` guard AND
        `module.exports`, it is require()d and SERVICES / CITIES /
        LAST_UPDATED are taken from its exports.
     2. Otherwise the source is evaluated in a `vm` sandbox whose `fs` has
        every write call stubbed out, and the top-level constants are read
        back. Nothing is written to disk in either mode.

   Exit code: 0 = no failures, 1 = failures, 2 = could not load the tables. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* ------------------------------------------------------------------ args */
function parseArgs(argv) {
  const a = { root: '.', generator: 'tools/build-services.cjs', allowMissing: false, maxShared: 4 };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--root') a.root = argv[++i];
    else if (k === '--generator') a.generator = argv[++i];
    else if (k === '--allow-missing') a.allowMissing = true;
    else if (k === '--max-shared') a.maxShared = Number(argv[++i]);
    else if (k === '--help' || k === '-h') a.help = true;
    else { console.error('unknown argument: ' + k); process.exit(2); }
  }
  return a;
}

/* ---------------------------------------------------------------- loader */
function loadBySandbox(genPath, src) {
  const dir = path.dirname(genPath);
  const WRITE = /^(write|append|mkdir|mkdtemp|rm|rmdir|unlink|copy|cp|rename|truncate|ftruncate|chmod|chown|lchown|symlink|link|utimes|futimes|open|createWriteStream)/;
  const fsStub = new Proxy(fs, {
    get(t, k) {
      if (k === 'promises') return undefined;
      if (typeof k === 'string' && WRITE.test(k)) return function () { return undefined; };
      const v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    }
  });
  const BLOCKED = new Set(['child_process', 'net', 'http', 'https', 'http2', 'dgram', 'tls', 'cluster', 'worker_threads']);
  const sandboxRequire = function (id) {
    const bare = String(id).replace(/^node:/, '');
    if (bare === 'fs') return fsStub;
    if (bare === 'fs/promises' || BLOCKED.has(bare)) throw new Error('lint-faq sandbox: require("' + id + '") is blocked');
    if (bare.startsWith('.')) return require(path.resolve(dir, bare));
    return require(bare);
  };
  sandboxRequire.main = {}; // never === module, so a require.main guard stays closed
  const quiet = { log() {}, info() {}, warn() {}, error() {}, debug() {} };
  const mod = { exports: {} };
  const ctx = vm.createContext({
    require: sandboxRequire, module: mod, exports: mod.exports,
    __dirname: dir, __filename: genPath, console: quiet, Buffer, URL,
    process: { argv: ['node', genPath], env: {}, cwd: () => dir, exit() {}, platform: process.platform, exitCode: 0 }
  });
  const capture = '\n;globalThis.__geoTables = {' +
    ['SERVICES', 'CITIES', 'LAST_UPDATED'].map(n => n + ": typeof " + n + " === 'undefined' ? undefined : " + n).join(', ') + '};';
  vm.runInContext(src + capture, ctx, { filename: genPath });
  const t = ctx.__geoTables || {};
  const ex = mod.exports || {};
  return {
    SERVICES: t.SERVICES || ex.SERVICES,
    CITIES: t.CITIES || ex.CITIES,
    LAST_UPDATED: t.LAST_UPDATED || ex.LAST_UPDATED
  };
}

function loadTables(genPath) {
  const src = fs.readFileSync(genPath, 'utf8');
  const guarded = /require\.main\s*===?\s*module/.test(src) && /module\.exports/.test(src);
  if (guarded) {
    try {
      delete require.cache[require.resolve(genPath)];
      const m = require(genPath);
      if (m && Array.isArray(m.SERVICES)) return { mode: 'require', src, tables: m };
    } catch (e) { /* fall through to the sandbox */ }
  }
  return { mode: 'sandbox', src, tables: loadBySandbox(genPath, src) };
}

/* ------------------------------------------------------------------ text */
const ENT = { '&rsquo;': "'", '&lsquo;': "'", '&#39;': "'", '&apos;': "'", '&ldquo;': '"', '&rdquo;': '"', '&quot;': '"',
  '&mdash;': ' — ', '&ndash;': '–', '&amp;': '&', '&middot;': '·', '&nbsp;': ' ', '&lt;': '<', '&gt;': '>' };
function plain(s) {
  return String(s == null ? '' : s)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, m => (ENT[m.toLowerCase()] !== undefined ? ENT[m.toLowerCase()] : ' '))
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ').trim();
}
function words(s) { return plain(s).split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)); }
function sentences(s) {
  /* Protect the abbreviations that appear in the confirmed facts so
     "CA Lic. No 1155035" and "W 138th St #B" do not end a sentence. */
  const guarded = plain(s).replace(/\b(Lic|No|St|Inc|Co|Ave|Blvd|Dr|Mr|Mrs|Ms|vs|e\.g|i\.e)\./g, '$1\u0000');
  return guarded.split(/(?<=[.!?])["')\]]*\s+(?=[A-Z"'(])/).map(x => x.replace(/\u0000/g, '.').trim()).filter(Boolean);
}
function normQ(s) { return plain(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

/* The only business facts that may carry digits. Removed before digit checks. */
const ALLOWED_FACTS = [
  /CA Lic\. No\.? 1155035/g, /\b1155035\b/g,
  /\(310\) 617-9503/g, /\+?1?[- ]?310[- ]617[- ]9503/g,
  /4249 W 138th St #B/g, /\b90250\b/g
];
function stripFacts(s) { let t = plain(s); ALLOWED_FACTS.forEach(re => { t = t.replace(re, ' '); }); return t; }

const NUMWORD = '(?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|eighteen|twenty|thirty|forty|fifty|sixty|ninety|hundred|thousand|half|few|several|couple of|many|dozen)';
const UNIT = '(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|decades?|gallons?|percent|dollars?|times as|degrees?|inch(?:es)?|feet|foot|psi)';

/* [label, regex] -- applied to the direct answer and to every FAQ question and answer. */
const BANNED = [
  ['dollar sign / price', /\$/],
  ['percent sign', /%|\bper\s?cent\b/i],
  ['price claim', /\b(price range|starting at|starts at|as low as|as little as|costs? (?:about|around|between|from|roughly|only)|affordable|cheap(?:er|est)?|lowest prices?|low prices?|discounts?|coupons?|financing|free (?:estimate|quote|inspection|consultation)s?|no trip charge|flat[- ](?:rate|quote|fee|price|number)|upfront pricing|honest pricing)\b/i],
  ['24/7 or 24-hour wording', /24\s*\/\s*7|\b24[- ]?h(?:ou)?rs?\b|\btwenty[- ]four\b|\b(?:a)?round[- ]the[- ]clock\b|\balways open\b|\bopen (?:late|all night|every day|seven days)\b|\bany ?time\b|\bday or night\b|\bnights? and weekends?\b/i],
  ['response-time claim', /\b(same[- ]day|next[- ]day|within (?:the|an|one) hour|within minutes|in minutes|in no time|fast(?:est)? (?:response|service|arrival)|rapid response|quick(?:ly)? (?:response|arrival)|on[- ]time|prompt(?:ly)?|right away|immediate(?:ly)? (?:response|dispatch|service))\b/i],
  ['years-in-business / experience claim', /\b(years? (?:of|in) (?:experience|business|service|the trade)|decades?|since (?:the )?(?:nineteen|twenty|\d)|established in|founded in|experienced|veteran|seasoned|generations?)\b/i],
  ['review / rating claim', /\b(reviews?|testimonials?|(?:star|customer|google|yelp) ratings?|(?:top|highly|best)[- ]rated|five[- ]star|stars?|customers? (?:love|say|trust|rave)|satisfied customers?|happy customers?)\b/i],
  ['award / ranking claim', /\b(awards?|award[- ]winning|#\s?1|number one|no\.\s?1|top[- ]rated|best (?:plumber|plumbers|plumbing|in|service)|leading (?:plumber|plumbers|plumbing|provider|company|contractor)|premier|voted|ranked|finest)\b/i],
  ['guarantee / warranty claim', /\b(guarantee[sd]?|guaranteed|warrant(?:y|ies|ied)|money[- ]back|risk[- ]free|satisfaction)\b/i],
  ['unconfirmed business claim', /\b(insured|bonded|family[- ]owned|locally owned|owner[- ]operated|background[- ]checked|certified technicians?|our team|our technicians?|team of|fleet|trucks? stocked)\b/i],
  ['code-section citation', /§|\b(CPC|UPC|IPC|CBC|CRC|NFPA|ANSI|ASSE)\b|\b(?:section|chapter|title|ordinance) (?:no\.? )?[0-9A-Z]{1,6}\b/],
  ['duration / quantity stated as a number word', new RegExp('\\b' + NUMWORD + '(?:\\s+(?:to|or|and)\\s+' + NUMWORD + ')?[- ]' + UNIT + '\\b', 'i')],
  ['vague filler', /\b(state[- ]of[- ]the[- ]art|world[- ]class|top[- ]notch|second to none|one[- ]stop|look no further|cutting[- ]edge|best[- ]in[- ]class|unparalleled|unmatched|pride ourselves|committed to excellence|go the extra mile|your trusted|trusted (?:plumber|partner|experts?)|peace of mind|hassle[- ]free|wide range of|all your plumbing needs|when it comes to|in today's world|needless to say|it goes without saying|rest assured|high[- ]quality|quality service|exceptional|superior|expert(?:s|ise)?|professionals? you can)\b/i]
];
const FIRST_PERSON = /\b(?:we|we're|we'll|we've|we'd|our|ours)\b/i;
const FIRST_PERSON_US = /\bus\b/; // lowercase only, so "US" the country is fine

/* ----------------------------------------------------------------- checks */
function lintEntry(kind, e, fails, allowMissing) {
  const id = kind + '/' + (e.slug || e.name || '?');
  const f = msg => fails.push(id + ': ' + msg);

  /* direct answer */
  if (e.answer === undefined && allowMissing) {
    /* --allow-missing: the audit flagged the FAQ on this page but not the answer */
  } else if (typeof e.answer !== 'string' || !e.answer.trim()) {
    f('no `answer` (two-sentence direct answer rendered straight after the H1)');
  } else {
    if (/<[a-z/][^>]*>|&[a-z#0-9]+;/i.test(e.answer)) f('answer: contains HTML markup or an entity; write plain text (straight apostrophe), the template escapes it');
    const sents = sentences(e.answer);
    const firstTwo = words(sents.slice(0, 2).join(' ')).length;
    const total = words(e.answer).length;
    if (sents.length < 2) f('answer: needs two sentences (definition, then the business sentence); found ' + sents.length);
    if (sents.length > 2) f('answer: more than two sentences (' + sents.length + '); keep it to the two-sentence direct answer');
    if (firstTwo > 60) f('answer: first two sentences are ' + firstTwo + ' words (max 60)');
    if (total > 60) f('answer: ' + total + ' words in total (max 60)');
    const p = plain(e.answer);
    if (!/Nassim's Plumbing/.test(p)) f("answer: does not name the business (`Nassim's Plumbing`)");
    if (!/Hawthorne/.test(p)) f('answer: does not name the city (`Hawthorne`)');
    if (/\d/.test(stripFacts(e.answer))) f('answer: digit outside the confirmed facts (licence, phone, address)');
    BANNED.forEach(([label, re]) => { const m = stripFacts(e.answer).match(re); if (m) f('answer: ' + label + ' ("' + m[0] + '")'); });
  }

  /* FAQ */
  if (e.faq === undefined && allowMissing) return;
  if (!Array.isArray(e.faq)) { f('no `faq` array of {q, a}'); return; }
  if (e.faq.length < 3) f('faq: ' + e.faq.length + ' questions (min 3)');
  if (e.faq.length > 6) f('faq: ' + e.faq.length + ' questions (max 6)');
  e.faq.forEach((x, i) => {
    const n = 'faq[' + i + ']';
    if (!x || typeof x.q !== 'string' || typeof x.a !== 'string' || !x.q.trim() || !x.a.trim()) { f(n + ': needs string `q` and `a`'); return; }
    if (/<[a-z/][^>]*>|&[a-z#0-9]+;/i.test(x.q + ' ' + x.a)) f(n + ': contains HTML markup or an entity; write plain text, the template escapes it');
    if (!/\?$/.test(plain(x.q))) f(n + ': question does not end with "?"');
    const wc = words(x.a).length;
    if (wc < 40 || wc > 90) f(n + ': answer is ' + wc + ' words (must be 40-90)');
    const both = stripFacts(x.q) + ' \n ' + stripFacts(x.a);
    const d = both.match(/\S*\d\S*/);
    if (d) f(n + ': digit-bearing figure ("' + d[0] + '"); say it without a number');
    BANNED.forEach(([label, re]) => { const m = both.match(re); if (m) f(n + ': ' + label + ' ("' + m[0] + '")'); });
    const a = stripFacts(x.a);
    const fp = a.match(FIRST_PERSON) || a.match(FIRST_PERSON_US);
    if (fp) f(n + ': first-person wording ("' + fp[0] + '") reads as a claim about this business; answer in general terms');
  });
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) { console.log('usage: lint-faq.cjs --root <dir> [--generator tools/build-services.cjs] [--allow-missing] [--max-shared 4]'); return 0; }
  const root = path.resolve(args.root);
  const genPath = path.resolve(root, args.generator);
  if (!fs.existsSync(genPath)) { console.error('lint-faq: generator not found: ' + genPath); return 2; }

  let loaded;
  try { loaded = loadTables(genPath); }
  catch (e) { console.error('lint-faq: could not load the generator tables: ' + (e && e.message)); return 2; }
  const T = loaded.tables;
  if (!Array.isArray(T.SERVICES)) { console.error('lint-faq: no SERVICES array found in ' + genPath); return 2; }

  const fails = [];
  const skipped = [];
  const groups = [['services', T.SERVICES]];
  if (Array.isArray(T.CITIES)) groups.push(['areas', T.CITIES]);

  const seenQ = new Map();
  const skeletons = new Map();
  let entries = 0, faqs = 0;

  groups.forEach(([kind, list]) => list.forEach(e => {
    const id = kind + '/' + (e.slug || e.name || '?');
    if (args.allowMissing && e.answer === undefined && e.faq === undefined) { skipped.push(id); return; }
    entries++;
    lintEntry(kind, e, fails, args.allowMissing);

    (Array.isArray(e.faq) ? e.faq : []).forEach(x => {
      if (!x || typeof x.q !== 'string') return;
      faqs++;
      const k = normQ(x.q);
      if (seenQ.has(k)) fails.push(id + ': duplicate question, also on ' + seenQ.get(k) + ' ("' + plain(x.q) + '")');
      else seenQ.set(k, id);
    });

    /* template-swap check on the business sentence of the direct answer */
    if (typeof e.answer === 'string') {
      const biz = sentences(e.answer).find(s => /Nassim's Plumbing/.test(s));
      if (biz) {
        let sk = biz.toLowerCase();
        const nm = plain(e.name || '').toLowerCase();
        if (nm) sk = sk.split(nm).join('{name}');
        sk = sk.replace(/[^a-z0-9{}]+/g, ' ').trim();
        if (!skeletons.has(sk)) skeletons.set(sk, []);
        skeletons.get(sk).push(id);
      }
    }
  }));

  /* Optional alignment with the sibling check skill's own word lists, when
     they exist under <root>. Same lists the auditor's script reads, so the
     builder does not hand over copy that is bound to be flagged. */
  const auditDir = path.join(root, '.claude', 'skills', 'geo-audit', 'scripts');
  const loose = s => plain(s).toLowerCase().replace(/&/g, ' and ').replace(/[-‐-―]/g, ' ').replace(/\s+/g, ' ');
  let aligned = [];
  try {
    const terms = JSON.parse(fs.readFileSync(path.join(auditDir, 'site-terms.json'), 'utf8'));
    aligned.push('site-terms.json');
    T.SERVICES.forEach(e => {
      const t = terms.services && terms.services[e.slug];
      if (!t) return;
      const id = 'services/' + e.slug;
      const names = (t.names || []).map(loose);
      const topic = (t.topic || []).map(loose).concat(names);
      if (typeof e.answer === 'string' && names.length && !names.some(n => loose(e.answer).includes(n)))
        fails.push(id + ': answer: does not name the service in a form geo-audit recognises (' + (t.names || []).join(' / ') + ')');
      (Array.isArray(e.faq) ? e.faq : []).forEach((x, i) => {
        if (x && typeof x.q === 'string' && topic.length && !topic.some(n => loose(x.q).includes(n)))
          fails.push(id + ': faq[' + i + ']: question does not mention the service topic (' + (t.topic || []).join(' / ') + ')');
      });
    });
  } catch (e) { /* list not there yet: skip */ }
  try {
    const fill = JSON.parse(fs.readFileSync(path.join(auditDir, 'filler-phrases.json'), 'utf8'));
    aligned.push('filler-phrases.json');
    const phrases = (fill.phrases || []).map(loose).filter(Boolean);
    groups.forEach(([kind, list]) => list.forEach(e => {
      const texts = [['answer', e.answer]].concat((Array.isArray(e.faq) ? e.faq : []).map((x, i) => ['faq[' + i + ']', x && (x.q + ' ' + x.a)]));
      texts.forEach(([where, txt]) => {
        if (typeof txt !== 'string') return;
        const l = ' ' + loose(txt).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
        phrases.forEach(p => { if (l.includes(' ' + p + ' ')) fails.push(kind + '/' + e.slug + ': ' + where + ': filler phrase on the geo-audit list ("' + p + '")'); });
      });
    }));
  } catch (e) { /* list not there yet: skip */ }

  skeletons.forEach((ids, sk) => {
    if (ids.length > args.maxShared) fails.push('answers: the same business sentence is reused on ' + ids.length + ' pages (max ' + args.maxShared + '): ' + ids.join(', ') + ' -- vary the wording so the intros are not one template');
  });

  /* LAST_UPDATED: a hand-set ISO literal, never build time */
  const lit = loaded.src.match(/\b(?:const|let|var)\s+LAST_UPDATED\s*=\s*(['"])(\d{4}-\d{2}-\d{2})\1/);
  const declared = /\b(?:const|let|var)\s+LAST_UPDATED\b/.test(loaded.src);
  if (!lit && !declared && args.allowMissing) {
    /* --allow-missing: the date (audit item 6) is not part of this round */
  } else if (!lit) fails.push('generator: no `const LAST_UPDATED = \'YYYY-MM-DD\'` string literal (it must be set by hand, not computed)');
  else {
    const d = new Date(lit[2] + 'T00:00:00Z');
    if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== lit[2]) fails.push('generator: LAST_UPDATED "' + lit[2] + '" is not a real date');
    if (!/<time\s+datetime=/.test(loaded.src)) fails.push('generator: LAST_UPDATED is not rendered in a <time datetime> element');
  }

  console.log('lint-faq (build-side self-check, not a grade)');
  console.log('generator: ' + genPath);
  console.log('tables read by: ' + loaded.mode + (loaded.mode === 'sandbox' ? ' (vm, fs writes stubbed)' : ' (module.exports)'));
  console.log('entries checked: ' + entries + ' (' + groups.map(g => g[0] + ' ' + g[1].length).join(', ') + '), FAQ items: ' + faqs + (skipped.length ? ', skipped (no answer/faq yet): ' + skipped.length : ''));
  console.log('geo-audit word lists also applied: ' + (aligned.length ? aligned.join(', ') : 'none found under --root'));
  if (fails.length) {
    console.log('\nFAIL ' + fails.length);
    fails.forEach(x => console.log('  - ' + x));
    return 1;
  }
  console.log('\nPASS');
  return 0;
}

process.exitCode = main();
