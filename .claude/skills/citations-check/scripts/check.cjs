#!/usr/bin/env node
/* citations-check: scores directory-listing drafts against checklist.md.
 *
 *   node .claude/skills/citations-check/scripts/check.cjs <draft.md> [--out <dir>]
 *   node .claude/skills/citations-check/scripts/check.cjs --all [<draftsDir>] [--out <dir>]
 *
 * Options:
 *   --all [dir]        score the latest round of every writer in every directory
 *                      folder under dir (default: citations/drafts) and print a table
 *   --out <dir>        where score files go (default: citations/scores)
 *   --judgment <file>  JSON from SKILL.md step 5: { "<slug>/<writer>-r<round>": ["flag", ...] }
 *                      Each flag fails item 4 for that draft.
 *   --agents <file>    AGENTS.md to read the facts from (default: repo root)
 *
 * Exit: 0 = every scored draft is 8 or higher, 1 = at least one is below 8,
 *       2 = usage or input error (nothing scored).
 * Read-only for drafts. Node built-ins only. CommonJS (package.json is "type": "module").
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_DIR = path.resolve(__dirname, '..');
const REPO = path.resolve(SKILL_DIR, '..', '..', '..');
const DIRS = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'directories.json'), 'utf8'));
const CLAIMS = JSON.parse(fs.readFileSync(path.join(__dirname, 'claims.json'), 'utf8'));
const KW = JSON.parse(fs.readFileSync(path.join(__dirname, 'keywords.json'), 'utf8'));

const PASS_AT = 8;
const GATE_CAP = 4;
const ITEMS = [
  { id: 1, name: 'NAP matches AGENTS.md character for character', gate: true, weight: 0 },
  { id: 2, name: "Within the directory's character limits", gate: false, weight: 3 },
  { id: 3, name: 'Correct categories', gate: false, weight: 3 },
  { id: 4, name: 'Natural keywords', gate: false, weight: 3 },
  { id: 5, name: 'Unique description per directory', gate: false, weight: 3 },
  { id: 6, name: 'No unverifiable claims', gate: true, weight: 0 },
  { id: 7, name: 'No missing required field except those logged as unknown', gate: false, weight: 3 },
];
const UNIQUE = { shingleSize: 5, maxShared: 0.6, identicalSentenceWords: 8 };

const HEADINGS = {
  'business name': 'name', name: 'name',
  address: 'address',
  phone: 'phone',
  licence: 'licence', license: 'licence',
  website: 'website',
  email: 'email',
  hours: 'hours',
  'primary category': 'primaryCategory',
  'secondary categories': 'secondaryCategories',
  'short description': 'shortDescription',
  'long description': 'longDescription',
  services: 'services',
};
const LIST_FIELDS = new Set(['secondaryCategories', 'services']);
const LABEL = {
  name: 'Business name', address: 'Address', phone: 'Phone', licence: 'Licence',
  website: 'Website', email: 'Email', hours: 'Hours', primaryCategory: 'Primary category',
  secondaryCategories: 'Secondary categories', shortDescription: 'Short description',
  longDescription: 'Long description', services: 'Services',
};

function die(msg) { console.error('citations-check: ' + msg); process.exit(2); }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const len = (s) => Array.from(s).length;
const q = (s) => '"' + s + '"';

/* ---------- facts from AGENTS.md ---------- */
function loadFacts(file) {
  if (!fs.existsSync(file)) die('AGENTS.md not found at ' + file);
  const t = fs.readFileSync(file, 'utf8');
  const row = (label) => {
    const m = t.match(new RegExp('^\\|\\s*' + esc(label) + '\\s*\\|\\s*`([^`]+)`\\s*\\|', 'm'));
    return m ? m[1] : null;
  };
  const street = (t.match(/street `([^`]+)`/) || [])[1] || null;
  const hours = t.match(/Hours may be stated only as `([^`]+)` and\s+`([^`]+)`/);
  const facts = {
    name: row('Business name'),
    address: row('Address'),
    phone: row('Phone (display)'),
    licence: row('License'),
    street,
    hoursLines: hours ? [hours[1], hours[2]] : null,
    websiteUnknown: /^###\s+Live site URL\s+—\s+UNKNOWN/m.test(t),
    emailNone: /^###\s+Email\s+—\s+NONE/m.test(t),
    text: t,
  };
  for (const k of ['name', 'address', 'phone', 'licence', 'street', 'hoursLines']) {
    if (!facts[k]) die('could not read "' + k + '" from ' + file + ' (the NAP table or hours rule changed shape)');
  }
  return facts;
}

/* ---------- draft parsing ---------- */
function parseDraft(file) {
  const m = file.replace(/\\/g, '/').match(/([^/]+)\/([ab])-r(\d+)\.md$/);
  if (!m) die('draft path must end in <directory-slug>/<a|b>-r<round>.md: ' + file);
  const [, directory, writer, round] = m;
  if (!DIRS.directories[directory]) {
    die('unknown directory slug "' + directory + '". Known: ' + Object.keys(DIRS.directories).join(', '));
  }
  let text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  text = text.replace(/<!--[\s\S]*?-->/g, '');
  const fields = {};
  const duplicates = [];
  let cur = null;
  for (const line of text.split('\n')) {
    const h = line.match(/^##\s+(.+?)\s*:?\s*$/);
    if (h) {
      const key = HEADINGS[h[1].toLowerCase()];
      if (key && fields[key] !== undefined) duplicates.push(LABEL[key]);
      cur = key || null;
      if (cur) fields[cur] = [];
      continue;
    }
    if (/^#\s/.test(line)) { cur = null; continue; }
    if (cur) fields[cur].push(line);
  }
  const out = { directory, writer, round: Number(round), file, duplicates, raw: {}, list: {} };
  for (const k of Object.keys(fields)) {
    const body = fields[k].join('\n').trim();
    out.raw[k] = body;
    if (LIST_FIELDS.has(k)) {
      const lines = body.split('\n').map((l) => l.trim()).filter(Boolean);
      const items = lines.map((l) => l.replace(/^[-*]\s+/, '').trim()).filter(Boolean);
      out.list[k] = items.length === 1 && /^none\.?$/i.test(items[0]) ? [] : items;
    }
  }
  return out;
}
const isUnknown = (v) => /^UNKNOWN\b/.test(v || '');

/* ---------- text helpers ---------- */
const tokens = (s) => (s.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+/g) || []);
function stripNap(s, facts, repl) {
  const r = repl || { name: ' ', address: ' ', street: ' ', phone: ' ', licence: ' ' };
  return s.split(facts.address).join(r.address).split(facts.street).join(r.street)
    .split(facts.name).join(r.name).split(facts.phone).join(r.phone).split(facts.licence).join(r.licence);
}
function context(s, index, length) {
  const a = Math.max(0, index - 20), b = Math.min(s.length, index + length + 20);
  return (a > 0 ? '…' : '') + s.slice(a, b).replace(/\s+/g, ' ') + (b < s.length ? '…' : '');
}
function freeText(d) {
  const parts = [];
  if (d.raw.shortDescription) parts.push(['Short description', d.raw.shortDescription]);
  if (d.raw.longDescription) parts.push(['Long description', d.raw.longDescription]);
  (d.list.services || []).forEach((s, i) => parts.push(['Services entry ' + (i + 1), s]));
  return parts;
}

/* ---------- item 1: NAP ---------- */
function item1(d, facts) {
  const flags = [];
  const exact = [['name', facts.name], ['address', facts.address], ['phone', facts.phone], ['licence', facts.licence]];
  for (const [k, want] of exact) {
    const got = d.raw[k];
    if (got === undefined || got === '') continue; // missing is item 7
    if (got !== want) {
      let why = '';
      if (/[‘’]/.test(got)) why = ' The apostrophe must be the straight one.';
      else if (k === 'address' && !got.includes('#B')) why = ' The unit "#B" is missing.';
      else if (k === 'name' && !/LLC$/.test(got)) why = ' "LLC" is part of the name.';
      else if (k === 'name' && !got.includes("'")) why = ' The apostrophe is missing.';
      else if (k === 'phone') why = ' Use the display format with brackets, a space and one hyphen.';
      flags.push(LABEL[k] + ' field is ' + q(got) + '; AGENTS.md has ' + q(want) + ' — copy it character for character.' + why);
    }
  }
  for (const [where, text] of freeText(d)) {
    let m;
    const nameRe = /nass?im\S{0,3}\s+plumbing(?:,?\s+(?:llc\b|l\.l\.c\.))?/gi;
    while ((m = nameRe.exec(text))) {
      if (m[0] !== facts.name) {
        flags.push(where + ': business name written as ' + q(m[0]) + '; every mention must be exactly ' + q(facts.name) + '.');
      }
    }
    const phoneRe = /(?<![\d(])(?:\+?1[\s.\-]?)?\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4}(?!\d)/g;
    while ((m = phoneRe.exec(text))) {
      if (m[0] !== facts.phone) {
        flags.push(where + ': phone written as ' + q(m[0]) + '; every mention must be exactly ' + q(facts.phone) + '.');
      }
    }
    const noAddr = text.split(facts.address).join(' ').split(facts.street).join(' ');
    const a = noAddr.match(/4249|138th|\bW\.?\s+138\b/);
    if (a) {
      flags.push(where + ': address written differently near ' + q(context(noAddr, a.index, a[0].length)) +
        '; every mention must be exactly ' + q(facts.address) + ' (or the street line ' + q(facts.street) + ').');
    }
    const noLic = text.split(facts.licence).join(' ');
    const num = facts.licence.match(/\d+/)[0];
    const l = noLic.match(new RegExp(num + '|\\b(?:lic(?:ense|ence)?\\.?|cslb)\\s*(?:no\\.?|number|num\\.?)?\\s*[:#]?\\s*#?\\d{5,9}', 'i'));
    if (l) {
      flags.push(where + ': licence written differently near ' + q(context(noLic, l.index, l[0].length)) +
        '; every mention must be exactly ' + q(facts.licence) + '.');
    }
  }
  return flags;
}

/* ---------- item 2: limits ---------- */
function item2(d, dir) {
  const flags = [];
  const L = dir.limits;
  const check = (key, label) => {
    const v = d.raw[key];
    if (!v) return;
    const n = len(v), max = L[key].max;
    if (n > max) {
      flags.push(label + ' is ' + n + ' characters; the ' + dir.displayName + ' limit in directories.json is ' + max +
        ' — cut at least ' + (n - max) + '.');
    }
  };
  check('name', 'Business name');
  check('shortDescription', 'Short description');
  check('longDescription', 'Long description');
  const services = d.list.services || [];
  if (services.length > L.servicesMax.max) {
    flags.push('Services has ' + services.length + ' entries; the limit is ' + L.servicesMax.max + ' — remove ' +
      (services.length - L.servicesMax.max) + '.');
  }
  services.forEach((s, i) => {
    if (len(s) > L.serviceItem.max) {
      flags.push('Services entry ' + (i + 1) + ' ' + q(s) + ' is ' + len(s) + ' characters; the limit per entry is ' +
        L.serviceItem.max + '.');
    }
  });
  return flags;
}

/* ---------- item 3: categories ---------- */
function item3(d, dir) {
  const flags = [];
  const C = dir.categories;
  const p = d.raw.primaryCategory;
  if (p && !isUnknown(p) && !C.primary.includes(p)) {
    flags.push('Primary category ' + q(p) + ' is not an accepted primary category for ' + dir.displayName +
      '. Accepted (directories.json): ' + C.primary.map(q).join(', ') + '.');
  }
  const sec = d.list.secondaryCategories || [];
  const seen = new Set();
  for (const s of sec) {
    if (s === p) flags.push('Secondary category ' + q(s) + ' repeats the primary category.');
    else if (seen.has(s)) flags.push('Secondary category ' + q(s) + ' is listed twice.');
    else if (!C.secondary.includes(s)) {
      flags.push('Secondary category ' + q(s) + ' is not an accepted secondary category for ' + dir.displayName +
        '. Accepted (directories.json): ' + (C.secondary.length ? C.secondary.map(q).join(', ') : 'none — write None') + '.');
    }
    seen.add(s);
  }
  const max = dir.limits.secondaryCategoriesMax.max;
  if (sec.length > max) {
    flags.push('Secondary categories has ' + sec.length + ' entries; ' + dir.displayName + ' takes at most ' + max + '.');
  }
  return flags;
}

/* ---------- item 4: natural keywords ---------- */
const PHRASES = [];
for (const [group, forms] of Object.entries(KW.serviceGroups)) {
  for (const f of forms) PHRASES.push({ type: 'service', group, toks: tokens(f) });
}
for (const p of KW.placeTerms) PHRASES.push({ type: 'place', group: p, toks: tokens(p) });
PHRASES.sort((a, b) => b.toks.length - a.toks.length);

/* Returns the token list with keyword phrases collapsed to {type, group}. */
function markKeywords(text, facts) {
  const toks = tokens(stripNap(text, facts));
  const out = [];
  for (let i = 0; i < toks.length;) {
    let hit = null;
    for (const p of PHRASES) {
      if (p.toks.every((t, j) => toks[i + j] === t)) { hit = p; break; }
    }
    if (hit) { out.push({ type: hit.type, group: hit.group }); i += hit.toks.length; } else { out.push({ type: 'word', word: toks[i] }); i++; }
  }
  return { toks, marked: out };
}
function longestRun(marked, type) {
  const seps = new Set(KW.runSeparators);
  let best = 0, run = 0;
  for (const t of marked) {
    if (t.type === type) { run++; best = Math.max(best, run); } else if (t.type === 'word' && seps.has(t.word) && run > 0) { /* separator keeps the run */ } else run = 0;
  }
  return best;
}
function item4(d, facts) {
  const flags = [];
  const T = KW.thresholds;
  for (const [key, label] of [['shortDescription', 'Short description'], ['longDescription', 'Long description']]) {
    const text = d.raw[key];
    if (!text || isUnknown(text)) continue;
    const { toks, marked } = markKeywords(text, facts);
    const words = tokens(text).length;
    const allowed = T.maxPerHundredWords * Math.max(1, Math.ceil(words / 100));
    const counts = {};
    for (const t of marked) if (t.type !== 'word') counts[t.type + '|' + t.group] = (counts[t.type + '|' + t.group] || 0) + 1;
    const has = (type) => Object.keys(counts).some((k) => k.startsWith(type + '|'));
    if (!has('service')) {
      flags.push(label + ' names no service keyword from AGENTS.md (the business name does not count). Name at least one service the business offers.');
    }
    if (!has('place')) {
      flags.push(label + ' names no place from AGENTS.md (a served city, "South Bay" or "Los Angeles County"; the address does not count). Name at least one.');
    }
    for (const [k, n] of Object.entries(counts)) {
      if (n > allowed) {
        flags.push(label + ' uses the keyword ' + q(k.split('|')[1]) + ' ' + n + ' times in ' + words + ' words; the limit is ' +
          allowed + ' — remove ' + (n - allowed) + ' use' + (n - allowed > 1 ? 's' : '') + '.');
      }
    }
    // exact repeated phrases of 3-5 words; report the longest form only
    const reported = [];
    for (let n = T.repeatedPhraseMaxWords; n >= T.repeatedPhraseMinWords; n--) {
      const seen = {};
      for (let i = 0; i + n <= toks.length; i++) {
        const g = toks.slice(i, i + n).join(' ');
        seen[g] = (seen[g] || 0) + 1;
      }
      for (const [g, c] of Object.entries(seen)) {
        if (c > allowed && !reported.some((r) => r.includes(g))) {
          reported.push(g);
          flags.push(label + ' repeats the exact phrase ' + q(g) + ' ' + c + ' times in ' + words + ' words; the limit is ' + allowed + '.');
        }
      }
    }
    const pr = longestRun(marked, 'place');
    if (pr > T.maxPlaceRun) {
      flags.push(label + ' has a list of ' + pr + ' place names in a row; the limit is ' + T.maxPlaceRun + ' — shorten the list.');
    }
    const sr = longestRun(marked, 'service');
    if (sr > T.maxServiceRun) {
      flags.push(label + ' has a list of ' + sr + ' service keywords in a row; the limit is ' + T.maxServiceRun +
        ' — the full list belongs in the Services field.');
    }
  }
  return flags;
}

/* ---------- item 5: uniqueness ---------- */
function normForCompare(text, facts) {
  return stripNap(text, facts, { name: ' bizname ', address: ' bizaddress ', street: ' bizstreet ', phone: ' bizphone ', licence: ' bizlicence ' });
}
function shingles(toks, n) {
  const s = new Set();
  for (let i = 0; i + n <= toks.length; i++) s.add(toks.slice(i, i + n).join(' '));
  return s;
}
function sentences(text) {
  return text.split(/(?<=[.!?])\s+|\n+/).map((s) => tokens(s)).filter((t) => t.length >= UNIQUE.identicalSentenceWords).map((t) => t.join(' '));
}
function latestDrafts(draftsDir) {
  const out = [];
  if (!fs.existsSync(draftsDir)) return out;
  for (const slug of fs.readdirSync(draftsDir).sort()) {
    const dir = path.join(draftsDir, slug);
    if (!DIRS.directories[slug] || !fs.statSync(dir).isDirectory()) continue;
    const best = {};
    for (const f of fs.readdirSync(dir)) {
      const m = f.match(/^([ab])-r(\d+)\.md$/);
      if (m && (!best[m[1]] || Number(m[2]) > best[m[1]].round)) best[m[1]] = { round: Number(m[2]), file: path.join(dir, f) };
    }
    for (const w of Object.keys(best).sort()) out.push({ directory: slug, writer: w, round: best[w].round, file: best[w].file });
  }
  return out;
}
function item5(d, facts, comparedWith) {
  const flags = [];
  const draftsDir = path.dirname(path.dirname(d.file));
  const others = latestDrafts(draftsDir).filter((o) => o.writer === d.writer && o.directory !== d.directory);
  for (const o of others) {
    const od = parseDraft(o.file);
    const ref = o.directory + '/' + o.writer + '-r' + o.round;
    comparedWith.push(ref);
    for (const [key, label] of [['longDescription', 'Long description'], ['shortDescription', 'Short description']]) {
      const a = d.raw[key], b = od.raw[key];
      if (!a || !b) continue;
      const na = normForCompare(a, facts), nb = normForCompare(b, facts);
      const ta = tokens(na), tb = tokens(nb);
      if (ta.join(' ') === tb.join(' ')) {
        flags.push(label + ' is identical to the ' + label.toLowerCase() + ' in ' + ref + '. Each directory needs its own wording.');
        continue;
      }
      const sa = shingles(ta, UNIQUE.shingleSize), sb = shingles(tb, UNIQUE.shingleSize);
      if (sa.size && sb.size) {
        let shared = 0;
        for (const s of sa) if (sb.has(s)) shared++;
        const share = shared / Math.min(sa.size, sb.size);
        if (share > UNIQUE.maxShared) {
          flags.push(label + ' shares ' + Math.round(share * 100) + '% of its 5-word sequences with ' + ref + '; the limit is ' +
            Math.round(UNIQUE.maxShared * 100) + '%. Reword it so it is not a copy.');
          continue;
        }
      }
      const theirs = new Set(sentences(nb));
      const orig = a.split(/(?<=[.!?])\s+|\n+/);
      for (const s of orig) {
        const t = tokens(normForCompare(s, facts));
        if (t.length >= UNIQUE.identicalSentenceWords && theirs.has(t.join(' '))) {
          flags.push(label + ' has a sentence identical to one in ' + ref + ': ' + q(s.trim()) + '. Reword it.');
        }
      }
    }
  }
  return flags;
}

/* ---------- item 6: claims ---------- */
function item6(d, facts) {
  const flags = [];
  for (const [where, text0] of freeText(d)) {
    let text = text0;
    for (const p of CLAIMS.permittedExact) text = text.split(p).join(' ');
    for (const p of CLAIMS.patterns) {
      const re = new RegExp(p.regex, 'gi');
      const seen = new Set();
      let m;
      while ((m = re.exec(text))) {
        if (m[0] === '') { re.lastIndex++; continue; }
        const key = m[0].toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        flags.push(where + ': ' + q(context(text, m.index, m[0].length)) + ' — ' + p.label + ' (' + q(m[0]) + '; ' + p.rule + '). Remove the claim.');
      }
    }
  }
  const serviceForms = PHRASES.filter((p) => p.type === 'service');
  (d.list.services || []).forEach((s, i) => {
    const t = tokens(s);
    const ok = serviceForms.some((p) => t.some((_, j) => p.toks.every((x, k) => t[j + k] === x)));
    if (!ok) flags.push('Services entry ' + (i + 1) + ' ' + q(s) + ' is not one of the services in AGENTS.md §1. Remove it or use a listed service.');
  });
  const w = d.raw.website;
  if (w && !isUnknown(w)) {
    if (facts.websiteUnknown) flags.push('Website is ' + q(w) + ' but AGENTS.md logs the site URL as unknown. Write the UNKNOWN line from draft-format.md.');
    else if (!facts.text.includes(w)) flags.push('Website ' + q(w) + ' does not appear in AGENTS.md. Use the URL exactly as AGENTS.md gives it.');
  }
  const e = d.raw.email;
  if (e && !isUnknown(e)) {
    if (facts.emailNone) flags.push('Email is ' + q(e) + ' but AGENTS.md says there is no contact email. Write the UNKNOWN line from draft-format.md.');
    else if (!facts.text.includes(e)) flags.push('Email ' + q(e) + ' does not appear in AGENTS.md.');
  }
  const h = d.raw.hours;
  if (h && !isUnknown(h)) {
    const lines = h.split('\n').map((l) => l.replace(/^[-*]\s+/, '').trim()).filter(Boolean);
    const ok = lines.length === 2 && lines[0] === facts.hoursLines[0] && lines[1] === facts.hoursLines[1];
    if (!ok) {
      flags.push('Hours is ' + q(lines.join(' / ')) + '. AGENTS.md §2 permits only the two footer lines, exactly, or the UNKNOWN line from draft-format.md.');
    }
  }
  return flags;
}

/* ---------- item 7: required fields ---------- */
function item7(d, dir) {
  const flags = [];
  for (const k of dir.requiredFields) {
    const present = d.raw[k] !== undefined;
    if (!present) { flags.push('The "## ' + LABEL[k] + '" section is missing. Add it (see draft-format.md).'); continue; }
    if (LIST_FIELDS.has(k)) {
      if (d.raw[k] === '') flags.push('"## ' + LABEL[k] + '" is empty.' + (k === 'secondaryCategories' ? ' Write None if there are none.' : ' List at least one service.'));
      else if (k === 'services' && d.list.services.length === 0) flags.push('"## Services" lists no service. List at least one service from AGENTS.md.');
      else if (isUnknown(d.raw[k])) flags.push('"## ' + LABEL[k] + '" is UNKNOWN, but it is not logged as unknown in AGENTS.md. Fill it in.');
      continue;
    }
    if (d.raw[k] === '') flags.push('"## ' + LABEL[k] + '" is empty.');
    else if (isUnknown(d.raw[k]) && !DIRS.unknownAllowed.includes(k)) {
      flags.push('"## ' + LABEL[k] + '" is UNKNOWN, but it is not logged as unknown in AGENTS.md. Only Website, Hours and Email may be UNKNOWN.');
    }
  }
  for (const k of d.duplicates) flags.push('The "## ' + k + '" section appears more than once. Keep one.');
  return flags;
}

/* ---------- scoring ---------- */
function scoreDraft(file, facts, judgment) {
  const d = parseDraft(file);
  const dir = DIRS.directories[d.directory];
  const comparedWith = [];
  const flagsById = {
    1: item1(d, facts), 2: item2(d, dir), 3: item3(d, dir), 4: item4(d, facts),
    5: item5(d, facts, comparedWith), 6: item6(d, facts), 7: item7(d, dir),
  };
  const key = d.directory + '/' + d.writer + '-r' + d.round;
  // a draft the judgment file does not list was not read aloud: "not recorded", never "pass"
  const recorded = !!judgment && Object.prototype.hasOwnProperty.call(judgment, key);
  if (recorded && !Array.isArray(judgment[key])) die('--judgment: the value for "' + key + '" must be a list of flags (an empty list for a pass)');
  const j = recorded ? judgment[key] : [];
  for (const f of j) flagsById[4].push('Read-aloud test (auditor): ' + f);
  const items = ITEMS.map((it) => ({ id: it.id, name: it.name, status: flagsById[it.id].length ? 'fail' : 'pass', flags: flagsById[it.id] }));
  let score = 10;
  for (const it of ITEMS) if (flagsById[it.id].length) score -= it.weight;
  const gateFailed = ITEMS.filter((it) => it.gate && flagsById[it.id].length).map((it) => it.id);
  if (gateFailed.length) score = Math.min(score, GATE_CAP);
  score = Math.max(1, score);
  return {
    directory: d.directory, writer: d.writer, round: d.round, score, pass: score >= PASS_AT, items,
    draft: path.relative(REPO, path.resolve(file)).replace(/\\/g, '/'),
    gatesFailed: gateFailed, comparedWith, readAloudJudgment: j.length ? 'fail' : (recorded ? 'pass' : 'not recorded'),
  };
}

function reportMd(r) {
  const dir = DIRS.directories[r.directory];
  const lines = [];
  lines.push('# citations-check — ' + dir.displayName + ', writer ' + r.writer.toUpperCase() + ', round ' + r.round, '');
  lines.push('- Draft: `' + r.draft + '`');
  lines.push('- Score: **' + r.score + ' / 10** — ' + (r.pass ? 'PASS' : 'FAIL') + ' (pass at ' + PASS_AT + ')');
  if (r.gatesFailed.length) lines.push('- Gate failed: item ' + r.gatesFailed.join(' and item ') + ' — score capped at ' + GATE_CAP);
  lines.push('- Uniqueness compared with: ' + (r.comparedWith.length ? r.comparedWith.join(', ') : 'no other directory drafts by this writer yet'));
  lines.push('- Read-aloud judgment (SKILL.md step 5): ' + r.readAloudJudgment, '');
  lines.push('| # | Item | Result | Flags |', '| --- | --- | --- | --- |');
  for (const it of r.items) lines.push('| ' + it.id + ' | ' + it.name + ' | ' + it.status.toUpperCase() + ' | ' + it.flags.length + ' |');
  lines.push('', '## Flags', '');
  const failed = r.items.filter((it) => it.flags.length);
  if (!failed.length) lines.push('None. Every checklist item passes.');
  for (const it of failed) {
    lines.push('### Item ' + it.id + ' — ' + it.name, '');
    for (const f of it.flags) lines.push('- ' + f.replace(/\n/g, ' '));
    lines.push('');
  }
  lines.push('', 'Scored against `.claude/skills/citations-check/checklist.md` only. The draft was not edited. ' +
    'The writer revises only what is flagged above.', '');
  return lines.join('\n');
}

function writeReport(r, outDir) {
  const dir = path.join(outDir, r.directory);
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(dir, r.writer + '-r' + r.round);
  fs.writeFileSync(base + '.json', JSON.stringify(r, null, 2) + '\n');
  fs.writeFileSync(base + '.md', reportMd(r));
  return base;
}

/* ---------- CLI ---------- */
function main() {
  const argv = process.argv.slice(2);
  let all = false, allDir = null, out = path.join(REPO, 'citations', 'scores'), draft = null, judgmentFile = null;
  let agents = path.join(REPO, 'AGENTS.md');
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') { all = true; if (argv[i + 1] && !argv[i + 1].startsWith('--')) allDir = argv[++i]; }
    else if (a === '--out') out = path.resolve(argv[++i] || die('--out needs a directory'));
    else if (a === '--judgment') judgmentFile = argv[++i] || die('--judgment needs a file');
    else if (a === '--agents') agents = path.resolve(argv[++i] || die('--agents needs a file'));
    else if (a === '-h' || a === '--help') { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n/, '') + '*/'); process.exit(0); }
    else if (a.startsWith('--')) die('unknown option ' + a);
    else draft = a;
  }
  if (!all && !draft) die('usage: check.cjs <draft.md> | --all [draftsDir]  [--out dir] [--judgment file.json]');
  let judgment = null;
  if (judgmentFile) {
    try { judgment = JSON.parse(fs.readFileSync(judgmentFile, 'utf8')); } catch (e) { die('cannot read --judgment file: ' + e.message); }
  }
  const facts = loadFacts(agents);
  let files;
  if (all) {
    const dir = path.resolve(allDir || path.join(REPO, 'citations', 'drafts'));
    if (!fs.existsSync(dir)) die('drafts directory not found: ' + dir);
    files = latestDrafts(dir).map((x) => x.file);
    if (!files.length) die('no drafts named <directory-slug>/<a|b>-r<round>.md under ' + dir);
  } else {
    if (!fs.existsSync(draft)) die('draft not found: ' + draft);
    files = [path.resolve(draft)];
  }
  const results = files.map((f) => scoreDraft(f, facts, judgment));
  for (const r of results) writeReport(r, out);
  const rel = path.relative(process.cwd(), out).replace(/\\/g, '/') || '.';
  if (all) {
    const rows = results.map((r) => [r.directory, r.writer, 'r' + r.round, String(r.score), r.pass ? 'PASS' : 'FAIL',
      r.items.filter((i) => i.status === 'fail').map((i) => i.id).join(',') || '-']);
    const head = ['directory', 'writer', 'round', 'score', 'result', 'failed items'];
    const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
    const fmt = (r) => r.map((c, i) => c.padEnd(w[i])).join('  ');
    console.log(fmt(head));
    console.log(w.map((n) => '-'.repeat(n)).join('  '));
    rows.forEach((r) => console.log(fmt(r)));
    const scored = new Set(results.map((r) => r.directory));
    const none = Object.keys(DIRS.directories).filter((s) => !scored.has(s));
    if (none.length) console.log('\nNo draft yet for: ' + none.join(', '));
    console.log('\n' + results.filter((r) => r.pass).length + ' of ' + results.length + ' drafts pass (score ' + PASS_AT + ' or higher). Reports: ' + rel + '/<directory-slug>/<writer>-r<round>.{json,md}');
  } else {
    const r = results[0];
    console.log(r.directory + ' ' + r.writer + '-r' + r.round + ': ' + r.score + '/10 ' + (r.pass ? 'PASS' : 'FAIL'));
    for (const it of r.items) {
      console.log('  ' + it.id + '. ' + it.status.toUpperCase().padEnd(4) + ' ' + it.name);
      for (const f of it.flags) console.log('       - ' + f);
    }
    console.log('Report: ' + rel + '/' + r.directory + '/' + r.writer + '-r' + r.round + '.{json,md}');
  }
  if (judgment) {
    const unread = results.filter((r) => r.readAloudJudgment === 'not recorded').map((r) => r.directory + '/' + r.writer + '-r' + r.round);
    if (unread.length) console.log('\nRead-aloud judgment not recorded for: ' + unread.join(', ') + ' (add each key to the --judgment file; an empty list is a pass)');
  }
  process.exit(results.every((r) => r.pass) ? 0 : 1);
}
main();
