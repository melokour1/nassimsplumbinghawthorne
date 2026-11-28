#!/usr/bin/env node
'use strict';
// citations-write / scaffold.cjs
//
// Default mode: for every directory in directories.json and for both writers,
// create citations/drafts/<directory-slug>/<writer>-r1.md pre-filled with the
// NAP, licence and services list copied verbatim from AGENTS.md, and that
// directory's limits and allowed categories copied verbatim from
// directories.json. Writers then fill only the fields marked TODO(writer).
//
// --next-round: for every draft whose latest scored round is below the pass
// mark and below the round cap, copy it unchanged to <writer>-r<round+1>.md so
// the writer edits only what its flags name.
//
// Options:
//   --base <dir>         citations folder (default: <repo>/citations)
//   --agents <path>      AGENTS.md (default: <repo>/AGENTS.md)
//   --directories <path> directories.json (default: citations-check's copy)
//   --next-round         create revision copies instead of round-1 drafts
//   --force              overwrite existing draft files
// Writes files in this repo only. Never submits anything anywhere.

const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');

const args = L.parseArgs(process.argv, { base: 'value', agents: 'value', directories: 'value', 'next-round': 'bool', force: 'bool' });
const base = path.resolve(args.base || L.DEFAULT_BASE);
const dirs = L.readDirectories(path.resolve(args.directories || L.DEFAULT_DIRECTORIES));
const UNKNOWN = dirs.unknownText;

if (args['next-round']) nextRound(); else scaffold();

function comment(lines) { return '<!-- ' + lines.join('\n     ') + ' -->'; }

function scaffold() {
  const facts = L.readFacts(path.resolve(args.agents || L.DEFAULT_AGENTS));
  let made = 0, kept = 0;
  for (const d of dirs) {
    for (const w of L.WRITERS) {
      const file = path.join(base, 'drafts', d.slug, w + '-r1.md');
      if (fs.existsSync(file) && !args.force) { kept++; continue; }
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, draft(d, w, facts), 'utf8');
      made++;
    }
  }
  console.log('scaffold: ' + dirs.length + ' directories x ' + L.WRITERS.length + ' writers -> ' + made + ' created, ' + kept + ' already existed (kept; use --force to overwrite)');
  console.log('drafts folder: ' + path.join(base, 'drafts'));
}

function draft(d, w, facts) {
  const out = [];
  // Format: .claude/skills/citations-check/draft-format.md (no front matter; directory, writer and round come from the path).
  out.push('# ' + d.name + ' — writer ' + w.toUpperCase() + ', round 1', '');
  out.push(comment([
    'Pre-filled by citations-write/scripts/scaffold.cjs.',
    'Facts are copied from AGENTS.md; limits and categories from citations-check/directories.json.',
    'Do not retype or change a pre-filled value. Replace every ' + L.TODO + ' line. Draft only: nothing is submitted.',
  ]), '');
  for (const f of L.FIELDS) {
    const spec = d.fields[f.key];
    out.push('## ' + f.heading);
    const notes = [];
    if (spec && spec.label) notes.push('on the ' + d.name + ' form: ' + spec.label);
    const lim = L.limitText(spec);
    if (lim) notes.push('limit: ' + lim + ' (directories.json' + (spec.confidence ? ', ' + spec.confidence : '') + ')');
    if (spec && spec.required === false) notes.push('optional in the draft');
    if (Object.keys(d.fields).length && !spec) notes.push('not listed as a field on this directory\'s form in directories.json');
    let value;
    switch (f.key) {
      case 'business_name': value = facts.business_name; break;
      case 'address': value = facts.address; break;
      case 'phone': value = facts.phone; break;
      case 'licence': value = facts.licence; break;
      case 'website': value = UNKNOWN; break;
      case 'hours':
        if (spec && spec.hoursFreeText === true) {
          value = facts.hours_lines.join('\n');
          notes.push('free-text hours: the two lines AGENTS.md permits, verbatim');
        } else {
          value = UNKNOWN;
          notes.push('clock hours are not stated anywhere; never pick "Open 24 hours"');
        }
        break;
      case 'primary_category':
        value = L.TODO + ': one category from the allowed list';
        notes.push(allowed(d.categories.primary, d.categories.confidence));
        break;
      case 'secondary_categories':
        value = '- ' + L.TODO + ': categories from the allowed list, one "- " line each; write None (no dash) if none fits';
        if (d.categories.maxSecondary != null && !(spec && spec.maxItems === d.categories.maxSecondary)) notes.push('at most ' + d.categories.maxSecondary + ' (directories.json)');
        notes.push(allowed(d.categories.secondary, d.categories.confidence));
        break;
      case 'short_description':
        value = L.TODO + ': short description, unique to this directory';
        break;
      case 'long_description':
        value = L.TODO + ': long description, unique to this directory';
        break;
      case 'services':
        value = facts.services.map((s) => '- ' + s).join('\n');
        notes.push('the ' + facts.services.length + ' service names from AGENTS.md, verbatim');
        if (spec && spec.maxItems != null && facts.services.length > spec.maxItems) {
          notes.push('this form takes at most ' + spec.maxItems + ': delete lines down to ' + spec.maxItems + ', do not reword any');
        }
        break;
    }
    if (notes.length) out.push(comment(notes));
    out.push(value, '');
  }
  // Optional twelfth section (draft-format.md): AGENTS.md says the missing
  // email is logged as unknown in every citation draft.
  if (facts.email_none) {
    out.push('## Email');
    out.push(comment(['no contact email exists (AGENTS.md section 2): logged as unknown, never guessed. Leave this line as it is.']));
    out.push(UNKNOWN, '');
  }
  return out.join('\n');
}

function allowed(list, confidence) {
  if (!list || !list.length) return 'allowed list: see this directory\'s entry in directories.json';
  return 'allowed (directories.json' + (confidence ? ', ' + confidence : '') + '), copy exactly: ' + list.join(' | ');
}

function nextRound() {
  let made = 0;
  const report = [];
  for (const d of dirs) {
    for (const w of L.WRITERS) {
      const ddir = path.join(base, 'drafts', d.slug);
      const tag = d.slug + ' ' + w;
      const rs = L.rounds(ddir, w);
      if (!rs.length) { report.push(tag + ': no draft yet (run scaffold.cjs first)'); continue; }
      const r = rs[rs.length - 1];
      const sc = L.readScore(path.join(base, 'scores', d.slug, w + '-r' + r + '.json'));
      if (!sc) { report.push(tag + ': r' + r + ' not scored yet (auditor runs citations-check)'); continue; }
      if (sc.error) { report.push(tag + ': r' + r + ' score file unreadable (' + sc.error + ')'); continue; }
      if (sc.score >= L.PASS) { report.push(tag + ': r' + r + ' passed (' + sc.score + ')'); continue; }
      if (r >= L.MAX_ROUNDS) { report.push(tag + ': r' + r + ' scored ' + sc.score + ' at the ' + L.MAX_ROUNDS + '-round cap; finalize.cjs keeps the best round. OPEN FLAGS: ' + (sc.flags.join(' ; ') || '(none listed)')); continue; }
      const src = path.join(ddir, w + '-r' + r + '.md');
      const dst = path.join(ddir, w + '-r' + (r + 1) + '.md');
      if (fs.existsSync(dst) && !args.force) { report.push(tag + ': r' + (r + 1) + ' already exists (kept)'); continue; }
      const text = fs.readFileSync(src, 'utf8')
        .replace(/^(# .*, round )\d+ *$/m, '$1' + (r + 1));
      fs.writeFileSync(dst, text, 'utf8');
      made++;
      report.push(tag + ': r' + r + ' scored ' + sc.score + ' -> created r' + (r + 1) + '. Revise ONLY: ' + (sc.flags.join(' ; ') || '(no flags listed in the score file)'));
    }
  }
  report.forEach((l) => console.log(l));
  console.log('next-round: ' + made + ' revision file(s) created');
}
