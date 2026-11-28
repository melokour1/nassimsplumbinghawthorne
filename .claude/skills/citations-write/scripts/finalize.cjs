#!/usr/bin/env node
'use strict';
// citations-write / finalize.cjs
//
// Per directory: take each writer's best-scoring round (tie -> the later
// round), then choose the higher-scoring passing draft (score >= 8; tie ->
// writer A). If no draft passed, the best-scoring one is kept and marked
// "below pass" with its open flags. Writes
//   citations/final/<directory-slug>.md   paste-ready sheet
//   citations/final/README.md             index: score and writer per directory
//
// Options:
//   --base <dir>         citations folder (default: <repo>/citations)
//   --directories <path> directories.json (default: citations-check's copy)
// Exit code 0 when every directory has a passing final, 1 otherwise.
// Writes files in this repo only. Never submits anything anywhere.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const L = require('./lib.cjs');
const STALE_MARGIN_MS = 2000;

const args = L.parseArgs(process.argv, { base: 'value', directories: 'value' });
const base = path.resolve(args.base || L.DEFAULT_BASE);
const dirs = L.readDirectories(path.resolve(args.directories || L.DEFAULT_DIRECTORIES));
const FOOTER = 'Nothing has been submitted anywhere. This file is a draft in the repo; the owner reviews it and pastes it into the directory by hand.';

const finalDir = path.join(base, 'final');
fs.mkdirSync(finalDir, { recursive: true });

const rows = [];
const openFlags = [];
let allPass = true;

for (const d of dirs) {
  const cands = [];
  const notes = [];
  for (const w of L.WRITERS) {
    let best = null;
    for (const r of L.rounds(path.join(base, 'drafts', d.slug), w)) {
      const id = w + '-r' + r;
      const sc = L.readScore(path.join(base, 'scores', d.slug, id + '.json'));
      if (!sc) { notes.push(id + ' has no score file'); continue; }
      if (sc.error) { notes.push(id + ' score unreadable: ' + sc.error); continue; }
      const draftFile = path.join(base, 'drafts', d.slug, id + '.md');
      const text = fs.readFileSync(draftFile, 'utf8');
      // A score only counts for the text it was given for: a draft saved after
      // its score file was written is unscored and never reaches a final sheet.
      // If the score file carries a hash of the draft (draftSha256) that decides;
      // otherwise the file times do, with a margin so that a copy or a git
      // checkout (all files written within moments) is not mistaken for an edit.
      const scoreFile = path.join(base, 'scores', d.slug, id + '.json');
      const changed = sc.draftSha256
        ? sc.draftSha256 !== crypto.createHash('sha256').update(fs.readFileSync(draftFile)).digest('hex')
        : fs.statSync(draftFile).mtimeMs > fs.statSync(scoreFile).mtimeMs + STALE_MARGIN_MS;
      if (changed) {
        notes.push(id + ' was changed after it was scored and was skipped — the auditor runs citations-check again (check.cjs --all), then re-run finalize.cjs');
        allPass = false;
        continue;
      }
      if (L.stripComments(text).includes(L.TODO)) { notes.push(id + ' still contains ' + L.TODO + ' and was skipped'); continue; }
      if (!best || sc.score >= best.score) best = { writer: w, round: r, id, score: sc.score, flags: sc.flags, text };
    }
    if (best) cands.push(best);
  }
  // Writer A is first in cands, so a strict ">" keeps A on a tie.
  const pick = (list) => list.reduce((a, b) => (b.score > a.score ? b : a));
  const passing = cands.filter((c) => c.score >= L.PASS);
  const chosen = passing.length ? pick(passing) : cands.length ? pick(cands) : null;
  const target = path.join(finalDir, d.slug + '.md');

  if (!chosen) {
    allPass = false;
    if (fs.existsSync(target)) fs.unlinkSync(target);
    rows.push({ d, status: 'NO FINAL — no scored, complete draft', notes });
    continue;
  }
  const passed = chosen.score >= L.PASS;
  if (!passed) { allPass = false; openFlags.push({ d, chosen }); }
  const sheet = buildSheet(d, chosen, passed);
  fs.writeFileSync(target, sheet.text, 'utf8');
  if (sheet.over.length) allPass = false;
  sheet.warnings.forEach((w) => notes.push('WARNING: ' + w));
  rows.push({ d, chosen, passed, notes, over: sheet.over, unfilled: sheet.unfilled, other: cands.find((c) => c !== chosen) });
}

writeReadme();
for (const r of rows) {
  console.log(r.d.slug + ': ' + (r.chosen ? 'writer ' + r.chosen.writer.toUpperCase() + ' r' + r.chosen.round + ' score ' + r.chosen.score + (r.passed ? ' (pass)' : ' (BELOW PASS)') + (r.over.length ? ' OVER LIMIT: ' + r.over.join(', ') : '') : r.status));
  for (const n of r.notes) console.log('  note: ' + n);
}
if (openFlags.length) {
  console.log('\nOpen flags to log in reports/PROGRESS.md:');
  for (const o of openFlags) console.log('- citations ' + o.d.slug + ' (' + o.chosen.id + ', score ' + o.chosen.score + '): ' + (o.chosen.flags.join(' ; ') || '(none listed)'));
}
console.log('\nfinal folder: ' + finalDir);
console.log(FOOTER);
process.exit(allPass ? 0 : 1);

function unv(spec) {
  return spec && spec.confidence && spec.confidence !== 'documented' ? ' — limit is ' + spec.confidence + ' in directories.json; trust the form\'s own counter' : '';
}

function fence(s) { return '```text\n' + s + '\n```'; }

function buildSheet(d, c, passed) {
  const { fields } = L.parseDraft(c.text);
  const onForm = d.order.filter((k) => L.FIELD_BY_KEY[k] && !d.fields[k].noFormField);
  const order = onForm.length ? onForm : L.FIELDS.map((f) => f.key);
  const extra = L.FIELDS.map((f) => f.key).filter((k) => !order.includes(k));
  const unfilled = [];
  const over = [];
  const out = [];
  out.push('# ' + d.name + (passed ? ' — listing ready to paste' : ' — NOT READY TO PASTE (below the pass mark)'), '');
  if (!passed) {
    out.push('**Do not paste this sheet.** The best-scoring draft is kept here for the record, but it still has the open flags listed at the end. Resolve them and have the listing re-checked first.', '');
  }
  out.push('- Directory: ' + d.name + ' (`' + d.slug + '`)');
  out.push('- Chosen draft: writer ' + c.writer.toUpperCase() + ', round ' + c.round + ' (`citations/drafts/' + d.slug + '/' + c.id + '.md`)');
  out.push('- citations-check score: ' + c.score + ' / 10 — ' + (passed ? 'pass' : 'BELOW PASS (best-scoring round kept; open flags are listed at the end)'));
  out.push('- Limits and form order: `.claude/skills/citations-check/directories.json`');
  out.push('', 'Fields are in the order of the ' + d.name + ' form. Copy the text inside each box exactly; do not retype it.', '');

  const section = (key, n) => {
    const def = L.FIELD_BY_KEY[key];
    const spec = d.fields[key];
    out.push('## ' + (n ? n + '. ' : '') + def.heading, '');
    if (spec && spec.label && spec.label.toLowerCase() !== def.heading.toLowerCase()) out.push((n ? 'On the form: ' : 'Form note: ') + spec.label, '');
    const value = fields[key];
    if (value == null || value === '') {
      unfilled.push(def.heading + ' — missing from the chosen draft');
      out.push('Leave blank — see "Not filled — needs owner" below.', '');
      return;
    }
    if (value === dirs.unknownText || /^UNKNOWN\b/.test(value)) {
      unfilled.push(def.heading + ' — ' + value.replace(/^UNKNOWN\s*[—-]\s*/, ''));
      out.push('Leave blank — see "Not filled — needs owner" below.', '');
      return;
    }
    if (def.kind === 'list') {
      const items = L.listItems(value).filter((i) => !/^none$/i.test(i));
      if (!items.length) { out.push('None — leave blank.', ''); return; }
      out.push(fence(items.join('\n')), '');
      const bits = [items.length + ' item' + (items.length === 1 ? '' : 's') + (spec && spec.maxItems != null ? ' of ' + spec.maxItems + ' allowed' : '')];
      if (spec && spec.maxItems != null && items.length > spec.maxItems) { bits.push('OVER LIMIT by ' + (items.length - spec.maxItems)); over.push(def.heading); }
      if (spec && spec.max != null) {
        const longest = Math.max(...items.map(L.charCount));
        bits.push('longest item ' + longest + ' of ' + spec.max + ' characters allowed');
        if (longest > spec.max) { bits.push('OVER LIMIT'); over.push(def.heading); }
      }
      out.push('Count: ' + bits.join('; ') + unv(spec), '');
      catNote(key);
      return;
    }
    out.push(fence(value), '');
    if (spec && (spec.max != null || spec.min != null)) {
      const n2 = L.charCount(value);
      let line = 'Characters: ' + n2;
      if (spec.max != null) line += ' of ' + spec.max + ' allowed';
      if (spec.min != null) line += ' (minimum ' + spec.min + ')';
      if (spec.max != null && n2 > spec.max) { line += ' — OVER LIMIT by ' + (n2 - spec.max); over.push(def.heading); }
      if (spec.min != null && n2 < spec.min) { line += ' — UNDER MINIMUM by ' + (spec.min - n2); over.push(def.heading); }
      out.push(line + unv(spec), '');
    }
    catNote(key);
  };
  const catNote = (key) => {
    if ((key === 'primary_category' || key === 'secondary_categories') && d.categories.confidence && d.categories.confidence !== 'documented') {
      out.push('Category labels are ' + d.categories.confidence + ' in directories.json: pick the matching label in the form\'s own category picker.', '');
    }
  };
  order.forEach((k, i) => section(k, i + 1));
  if (extra.length) {
    out.push('---', '', 'No field of their own on the ' + d.name + ' form (per directories.json). Kept here for reference; see each note.', '');
    extra.forEach((k) => section(k, 0));
  }
  // Email is the optional twelfth draft section: logged as unknown, so listed here too.
  const email = fields.email;
  if (email != null && (email === '' || /^UNKNOWN\b/.test(email))) {
    unfilled.push('Email — ' + (email.replace(/^UNKNOWN\s*[—-]\s*/, '') || 'missing from the chosen draft'));
  }
  // Where the form has no licence field, the licence has to be in the
  // description or it is lost when the owner pastes the sheet.
  const warnings = [];
  const lic = d.fields.licence;
  if (lic && lic.label && /stated in the description/i.test(lic.label) && fields.licence && !(fields.long_description || '').includes(fields.licence)) {
    warnings.push('Licence: the form note says the licence is stated in the description, but the long description does not contain `' + fields.licence + '`. The writer adds it in a revision (SKILL.md step 3.5); it is not retyped by hand.');
  }
  out.push('## Not filled — needs owner', '');
  if (unfilled.length) unfilled.forEach((u) => out.push('- ' + u)); else out.push('- Nothing: every field above has a value.');
  out.push('');
  if (warnings.length) {
    out.push('## Warnings', '');
    warnings.forEach((w) => out.push('- ' + w));
    out.push('');
  }
  if (!passed) {
    out.push('## Open flags (draft is below the pass mark)', '');
    (c.flags.length ? c.flags : ['(no flags listed in the score file)']).forEach((f) => out.push('- ' + f));
    out.push('');
  }
  out.push('---', '', FOOTER, '');
  return { text: out.join('\n'), over, unfilled, warnings };
}

function writeReadme() {
  const out = [];
  out.push('# Citation listings — final', '');
  out.push('One paste-ready file per directory, written by `.claude/skills/citations-write/scripts/finalize.cjs` from the scored drafts in `citations/drafts/` and `citations/scores/`. Pass mark: ' + L.PASS + ' of 10. A tie between writers goes to writer A.', '');
  out.push('| Directory | File | Chosen writer | Round | Score | Status | Other writer\'s best | Not filled — needs owner |');
  out.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) {
    if (!r.chosen) { out.push('| ' + r.d.name + ' | — | — | — | — | ' + r.status + ' | — | — |'); continue; }
    const status = (r.passed ? 'pass' : 'BELOW PASS — open flags in the file') + (r.over.length ? '; OVER LIMIT: ' + r.over.join(', ') : '');
    const other = r.other ? r.other.writer.toUpperCase() + ' r' + r.other.round + ': ' + r.other.score : 'none scored';
    const unf = r.unfilled.length ? r.unfilled.map((u) => u.split(' — ')[0]).join(', ') : 'nothing';
    out.push('| ' + r.d.name + ' | [`' + r.d.slug + '.md`](' + r.d.slug + '.md) | ' + r.chosen.writer.toUpperCase() + ' | ' + r.chosen.round + ' | ' + r.chosen.score + ' | ' + status + ' | ' + other + ' | ' + unf + ' |');
  }
  out.push('');
  const noted = rows.filter((r) => r.notes.length);
  if (noted.length) {
    out.push('## Notes', '');
    for (const r of noted) for (const n of r.notes) out.push('- ' + r.d.slug + ': ' + n);
    out.push('');
  }
  out.push('---', '', FOOTER, '');
  fs.writeFileSync(path.join(finalDir, 'README.md'), out.join('\n'), 'utf8');
}
