'use strict';
// Shared helpers for scaffold.cjs and finalize.cjs. Node built-ins only.
// Facts come from AGENTS.md; directory forms, limits and categories come from
// .claude/skills/citations-check/directories.json. Nothing is hard-coded here
// except the field names of the draft contract.

const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const DEFAULT_AGENTS = path.join(REPO, 'AGENTS.md');
const DEFAULT_DIRECTORIES = path.join(REPO, '.claude', 'skills', 'citations-check', 'directories.json');
const DEFAULT_BASE = path.join(REPO, 'citations');

const UNKNOWN = 'UNKNOWN — see reports/needs-from-owner.md';
const TODO = 'TODO(writer)';
const PASS = 8;
const MAX_ROUNDS = 4;
const WRITERS = ['a', 'b'];

// The draft contract: key, heading, kind.
const FIELDS = [
  { key: 'business_name', heading: 'Business name', kind: 'text' },
  { key: 'address', heading: 'Address', kind: 'text' },
  { key: 'phone', heading: 'Phone', kind: 'text' },
  { key: 'licence', heading: 'Licence', kind: 'text' },
  { key: 'website', heading: 'Website', kind: 'text' },
  { key: 'hours', heading: 'Hours', kind: 'text' },
  { key: 'primary_category', heading: 'Primary category', kind: 'text' },
  { key: 'secondary_categories', heading: 'Secondary categories', kind: 'list' },
  { key: 'short_description', heading: 'Short description', kind: 'text' },
  { key: 'long_description', heading: 'Long description', kind: 'text' },
  { key: 'services', heading: 'Services', kind: 'list' },
];
const FIELD_BY_KEY = Object.fromEntries(FIELDS.map((f) => [f.key, f]));

const ALIASES = {
  name: 'business_name', businessname: 'business_name', business: 'business_name',
  license: 'licence', license_number: 'licence', licence_number: 'licence',
  telephone: 'phone', phone_number: 'phone',
  url: 'website', site: 'website', website_url: 'website',
  opening_hours: 'hours',
  category: 'primary_category', primary: 'primary_category',
  categories: 'secondary_categories', additional_categories: 'secondary_categories',
  secondary: 'secondary_categories', secondary_category: 'secondary_categories',
  description: 'long_description', long: 'long_description', about: 'long_description',
  business_description: 'long_description',
  short: 'short_description', tagline: 'short_description', summary: 'short_description',
  service_list: 'services', services_list: 'services',
};

function canonKey(raw) {
  const k = String(raw).trim().replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  if (FIELD_BY_KEY[k]) return k;
  return ALIASES[k] || k;
}

function fail(msg) {
  process.stderr.write('ERROR: ' + msg + '\n');
  process.exit(1);
}

function parseArgs(argv, flags) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) fail('Unexpected argument: ' + a);
    const name = a.slice(2);
    if (!(name in flags)) fail('Unknown option --' + name + '. Options: ' + Object.keys(flags).map((f) => '--' + f).join(', '));
    if (flags[name] === 'bool') out[name] = true;
    else {
      if (i + 1 >= argv.length) fail('Option --' + name + ' needs a value.');
      out[name] = argv[++i];
    }
  }
  return out;
}

// ---------- AGENTS.md ----------

function readFacts(agentsPath) {
  if (!fs.existsSync(agentsPath)) fail('AGENTS.md not found at ' + agentsPath + '. It is the only source of business facts.');
  const md = fs.readFileSync(agentsPath, 'utf8').replace(/\r\n/g, '\n');
  const missing = [];
  const row = (labelRe) => {
    for (const line of md.split('\n')) {
      const m = line.match(/^\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|\s*$/);
      if (m && labelRe.test(m[1])) return m[2];
    }
    return null;
  };
  const facts = {
    business_name: row(/^Business name$/i),
    address: row(/^Address$/i),
    phone: row(/^Phone \(display\)$/i) || row(/^Phone$/i),
    licence: row(/^Licen[cs]e$/i),
  };
  for (const k of Object.keys(facts)) if (!facts[k]) missing.push(k);

  // Services table: "| Service name | Slug ... |" then rows until a blank line.
  const services = [];
  const lines = md.split('\n');
  const start = lines.findIndex((l) => /^\|\s*Service name\s*\|/i.test(l));
  if (start !== -1) {
    for (let i = start + 2; i < lines.length && lines[i].startsWith('|'); i++) {
      const cell = lines[i].split('|')[1];
      if (cell && cell.trim()) services.push(cell.trim());
    }
  }
  if (!services.length) missing.push('services');
  facts.services = services;

  // Permitted free-text hours: the two backticked lines after "Hours may be stated only as".
  const hm = md.match(/Hours may be stated only as\s+`([^`]+)`\s+and\s+`([^`]+)`/);
  facts.hours_lines = hm ? [hm[1], hm[2]] : [];
  if (!hm) missing.push('hours wording');

  // AGENTS.md section 2 heading "### Email — NONE": no contact email exists.
  facts.email_none = /^###\s+Email\s+—\s+NONE/m.test(md);

  if (missing.length) fail('Could not read these facts from ' + agentsPath + ': ' + missing.join(', ') + '. Fix AGENTS.md or the parser; never type the values by hand.');
  return facts;
}

// ---------- directories.json ----------

function num(o, names) {
  if (!o || typeof o !== 'object') return null;
  for (const n of names) if (typeof o[n] === 'number') return o[n];
  return null;
}

function normField(key, spec) {
  const f = { key: canonKey(key), max: null, min: null, maxItems: null, required: null, hoursFreeText: null, label: null, noFormField: false, confidence: null, raw: spec };
  if (typeof spec === 'number') f.max = spec;
  else if (typeof spec === 'string') {
    // citations-check contract: fields map a key to the form's own label or a note.
    f.label = spec;
    if (/^no (dedicated|separate)/i.test(spec)) f.noFormField = true;
    if (f.key === 'hours') f.hoursFreeText = /free[- ]?text/i.test(spec) && !/structured/i.test(spec);
  }
  else if (spec && typeof spec === 'object') {
    f.max = num(spec, ['max', 'limit', 'max_chars', 'maxChars', 'max_length', 'maxLength', 'char_limit', 'chars']);
    f.min = num(spec, ['min', 'min_chars', 'minChars', 'min_length', 'minLength']);
    f.maxItems = num(spec, ['max_items', 'maxItems', 'max_count', 'maxCount', 'count']);
    if (typeof spec.required === 'boolean') f.required = spec.required;
    if (typeof spec.confidence === 'string') f.confidence = spec.confidence;
    if (typeof spec.label === 'string') f.label = spec.label;
    const t = [spec.type, spec.format, spec.input, spec.kind].filter((v) => typeof v === 'string').join(' ').toLowerCase();
    if (spec.free_text === true || spec.freeText === true || /free|text/.test(t)) f.hoursFreeText = true;
    if (spec.free_text === false || spec.freeText === false || /struct|clock|picker|select/.test(t)) f.hoursFreeText = false;
  }
  return f;
}

function normDirectory(slug, d) {
  const out = { slug: d.slug || d.id || slug, name: d.displayName || d.name || d.label || d.title || d.slug || slug, fields: {}, order: [], categories: null, raw: d };
  const add = (key, spec) => {
    const f = normField(key, spec);
    if (!out.fields[f.key]) { out.fields[f.key] = f; out.order.push(f.key); } else {
      const cur = out.fields[f.key];
      for (const k of ['max', 'min', 'maxItems', 'required', 'hoursFreeText', 'label', 'confidence']) if (cur[k] == null && f[k] != null) cur[k] = f[k];
    }
  };
  if (Array.isArray(d.fields)) {
    for (const f of d.fields) {
      if (typeof f === 'string') add(f, {});
      else if (f && typeof f === 'object') add(f.key || f.id || f.field || f.name || f.label, f);
    }
  } else if (d.fields && typeof d.fields === 'object') {
    for (const [k, v] of Object.entries(d.fields)) add(k, v);
  }
  for (const lk of ['limits', 'character_limits', 'char_limits']) {
    if (!d[lk] || typeof d[lk] !== 'object') continue;
    for (const [k, v] of Object.entries(d[lk])) {
      const max = typeof v === 'number' ? v : num(v, ['max', 'limit']);
      const confidence = v && typeof v === 'object' ? v.confidence : undefined;
      // citations-check keys: serviceItem = characters per Services entry; *Max = number of entries.
      if (/^service_?items?$/i.test(k)) add('services', { max, confidence });
      else if (/^services_?max$/i.test(k)) add('services', { max_items: max, confidence });
      else if (/^secondary_?categories_?max$/i.test(k)) add('secondary_categories', { max_items: max, confidence });
      else add(k, v);
    }
  }
  const req = d.requiredFields || d.required_fields || d.required;
  if (Array.isArray(req)) {
    const r = req.map(canonKey);
    for (const k of Object.keys(out.fields)) if (out.fields[k].required == null) out.fields[k].required = r.includes(k);
  }
  const explicit = d.field_order || d.form_order || d.order;
  if (Array.isArray(explicit)) {
    const o = explicit.map(canonKey);
    out.order = o.concat(out.order.filter((k) => !o.includes(k)));
  }
  // Categories: allowed lists, verbatim.
  const c = d.categories || d.allowed_categories || d.category_options;
  const cat = { primary: null, secondary: null, maxSecondary: null, confidence: c && typeof c === 'object' && !Array.isArray(c) && typeof c.confidence === 'string' ? c.confidence : null };
  if (Array.isArray(c)) { cat.primary = c; cat.secondary = c; } else if (c && typeof c === 'object') {
    const all = c.allowed || c.options || c.list || null;
    const one = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : null);
    cat.primary = one(c.primary) || one(c.primary_allowed) || one(c.allowed_primary) || all;
    cat.secondary = one(c.secondary) || one(c.secondary_allowed) || one(c.allowed_secondary) || one(c.additional) || all;
    cat.maxSecondary = num(c, ['max_secondary', 'maxSecondary', 'secondary_max', 'max_additional']);
  }
  if (typeof d.primary_category === 'string') cat.primary = [d.primary_category];
  if (Array.isArray(d.secondary_categories)) cat.secondary = d.secondary_categories;
  if (cat.maxSecondary == null) cat.maxSecondary = num(d, ['max_secondary_categories', 'maxSecondaryCategories']);
  if (cat.maxSecondary == null && out.fields.secondary_categories) cat.maxSecondary = out.fields.secondary_categories.maxItems;
  out.categories = cat;
  return out;
}

function readDirectories(file) {
  if (!fs.existsSync(file)) {
    fail('directories.json not found at ' + file + '.\n' +
      '  It is owned by the citations-check skill and holds every directory\'s fields, character limits and allowed categories.\n' +
      '  Build or restore .claude/skills/citations-check/ first, or pass --directories <path>. Limits are never typed from memory.');
  }
  let json;
  try { json = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { fail('directories.json at ' + file + ' is not valid JSON: ' + e.message); }
  let list = json;
  if (json && !Array.isArray(json) && json.directories) list = json.directories;
  const dirs = [];
  if (Array.isArray(list)) list.forEach((d) => dirs.push(normDirectory(d.slug || d.id, d)));
  else if (list && typeof list === 'object') {
    for (const [slug, d] of Object.entries(list)) if (d && typeof d === 'object' && !Array.isArray(d)) dirs.push(normDirectory(slug, d));
  }
  if (!dirs.length || dirs.some((d) => !d.slug)) fail('No directories with a slug could be read from ' + file + '.');
  dirs.unknownText = typeof json.unknownText === 'string' ? json.unknownText : UNKNOWN;
  return dirs;
}

function limitText(f) {
  if (!f) return null;
  const parts = [];
  if (f.min != null) parts.push('min ' + f.min);
  if (f.max != null) parts.push('max ' + f.max);
  let s = parts.length ? parts.join(', ') + ' characters' + (f.maxItems != null ? ' per item' : '') : '';
  if (f.maxItems != null) s += (s ? '; ' : '') + 'max ' + f.maxItems + ' items';
  return s || null;
}

// ---------- drafts ----------

function stripComments(s) { return s.replace(/<!--[\s\S]*?-->/g, ''); }

function parseDraft(text) {
  text = text.replace(/\r\n/g, '\n');
  const meta = {};
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) for (const l of fm[1].split('\n')) { const m = l.match(/^([a-z_]+):\s*(.*)$/i); if (m) meta[m[1]] = m[2].trim(); }
  const fields = {};
  const body = fm ? text.slice(fm[0].length) : text;
  const parts = body.split(/^## +/m).slice(1);
  for (const p of parts) {
    const nl = p.indexOf('\n');
    const heading = (nl === -1 ? p : p.slice(0, nl)).trim();
    const value = stripComments(nl === -1 ? '' : p.slice(nl + 1)).trim();
    fields[canonKey(heading)] = value;
  }
  return { meta, fields };
}

function listItems(value) {
  return value.split('\n').map((l) => l.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean);
}

function charCount(s) { return Array.from(s).length; }

function rounds(dir, writer) {
  if (!fs.existsSync(dir)) return [];
  const re = new RegExp('^' + writer + '-r(\\d+)\\.(md|json)$');
  return fs.readdirSync(dir).map((f) => f.match(re)).filter(Boolean).map((m) => Number(m[1])).sort((x, y) => x - y);
}

function readScore(file) {
  if (!fs.existsSync(file)) return null;
  let j;
  try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { error: 'invalid JSON: ' + e.message }; }
  if (typeof j.score !== 'number') return { error: 'no numeric "score"' };
  const flags = [];
  const push = (fl, id) => {
    if (fl == null) return;
    if (Array.isArray(fl)) return fl.forEach((x) => push(x, id));
    const t = typeof fl === 'string' ? fl : fl.message || fl.flag || fl.text || fl.note || JSON.stringify(fl);
    flags.push((id != null ? '[' + id + '] ' : '') + t);
  };
  for (const it of Array.isArray(j.items) ? j.items : []) push(it.flags, it.id != null ? it.id : it.item);
  return { score: j.score, flags, draftSha256: typeof j.draftSha256 === 'string' ? j.draftSha256 : null };
}

module.exports = {
  REPO, DEFAULT_AGENTS, DEFAULT_DIRECTORIES, DEFAULT_BASE, UNKNOWN, TODO, PASS, MAX_ROUNDS, WRITERS,
  FIELDS, FIELD_BY_KEY, canonKey, fail, parseArgs, readFacts, readDirectories, limitText,
  parseDraft, listItems, charCount, rounds, readScore, stripComments,
};
