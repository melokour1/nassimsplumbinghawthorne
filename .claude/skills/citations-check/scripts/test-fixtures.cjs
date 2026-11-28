#!/usr/bin/env node
/* Self-test for citations-check: runs check.cjs on fixtures/citations-check and
 * compares the failed items with the expected results in the fixtures README.
 *
 *   node .claude/skills/citations-check/scripts/test-fixtures.cjs
 *
 * Writes score files to a temporary folder and deletes it. Exit 0 = all as expected.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const FIX = path.join(REPO, 'fixtures', 'citations-check');
const CHECK = path.join(__dirname, 'check.cjs');

// [set, directory, expected failed items, expected score]
const EXPECTED = [
  ['good', 'google-business-profile', [], 10],
  ['good', 'yelp', [], 10],
  ['bad', 'yelp', [1, 6], 4],
  ['bad', 'bing-places', [2, 3, 4], 1],
  ['bad', 'angi', [5], 7],
  ['bad', 'facebook', [5, 7], 4],
];
// flags that must appear (substring) in the named item of a bad draft
const MUST_FLAG = [
  ['bad', 'yelp', 1, '"Nassims Plumbing"'],
  ['bad', 'yelp', 1, '"#B" is missing'],
  ['bad', 'yelp', 1, '"310-617-9503"'],
  ['bad', 'yelp', 6, '"20 years"'],
  ['bad', 'yelp', 6, '"5-star"'],
  ['bad', 'yelp', 6, '"24/7"'],
  ['bad', 'bing-places', 2, 'Long description is'],
  ['bad', 'bing-places', 3, '"Handyman"'],
  ['bad', 'bing-places', 4, 'place names in a row'],
  ['bad', 'facebook', 5, 'identical to the long description in angi/a-r1'],
  ['bad', 'facebook', 7, '"## Licence" section is missing'],
];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'citations-check-'));
let failures = 0;
try {
  for (const set of ['good', 'bad']) {
    const r = spawnSync(process.execPath, [CHECK, '--all', path.join(FIX, set), '--out', path.join(tmp, set)], { encoding: 'utf8' });
    const want = set === 'good' ? 0 : 1;
    if (r.status !== want) { failures++; console.log('FAIL  ' + set + ': exit code ' + r.status + ', expected ' + want + '\n' + r.stderr); }
    else console.log('ok    ' + set + ': exit code ' + r.status);
  }
  const load = (set, dir) => JSON.parse(fs.readFileSync(path.join(tmp, set, dir, 'a-r1.json'), 'utf8'));
  for (const [set, dir, items, score] of EXPECTED) {
    const rep = load(set, dir);
    const failed = rep.items.filter((i) => i.status === 'fail').map((i) => i.id);
    const ok = JSON.stringify(failed) === JSON.stringify(items) && rep.score === score && rep.pass === (score >= 8);
    if (!ok) failures++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + set + '/' + dir + ': score ' + rep.score + ', failed items [' + failed.join(',') + ']' +
      (ok ? '' : ' — expected score ' + score + ', failed items [' + items.join(',') + ']'));
  }
  for (const [set, dir, id, text] of MUST_FLAG) {
    const flags = load(set, dir).items.find((i) => i.id === id).flags;
    const ok = flags.some((f) => f.includes(text));
    if (!ok) failures++;
    console.log((ok ? 'ok    ' : 'FAIL  ') + set + '/' + dir + ' item ' + id + ' flags ' + text);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(failures ? failures + ' check(s) not as expected.' : 'All fixture results as expected.');
process.exit(failures ? 1 : 0);
