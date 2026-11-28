---
name: citations-check
description: Use to score directory-listing (citation) drafts for Nassim's Plumbing LLC, 1 to 10, against the seven-item checklist. Use it as the gate in the citations loop after citations-write drafts or revises (run by the auditor), and whenever someone asks to check, score, review or proofread a listing draft for Google Business Profile, Yelp, Bing Places, Apple Business Connect, Yellow Pages, Angi, Nextdoor, BBB, Thumbtack or Facebook. Check skill. It scores and flags only and never edits a draft.
---

# citations-check

A CHECK skill. It scores and flags against `checklist.md` and nothing else. It
never edits, moves or deletes a draft, never writes replacement copy, and
never raises a concern that is not one of the seven checklist items. If you
notice something outside the checklist, leave it out of the report.

Files in this folder:

- `checklist.md`: the seven items, how each is decided, the scoring.
- `directories.json`: per-directory fields, character limits, accepted
  categories, required fields. Every limit and category list is marked
  `documented` or `unverified`; the unverified ones are listed under
  `ownerMustConfirm`.
- `draft-format.md`: the draft file format and path.
- `scripts/check.cjs`: the scorer. `scripts/claims.json` and
  `scripts/keywords.json`: its pattern lists and thresholds.
- `scripts/test-fixtures.cjs`: self-test against `fixtures/citations-check/`.
- `examples/`: real reports from the fixtures.

## Steps

1. Read `AGENTS.md` and `checklist.md`. Do not read how the drafts were
   written, and do not read the writers' notes.

2. Find the drafts: `citations/drafts/<directory-slug>/<writer>-r<round>.md`.
   If there are none, stop and report that there is nothing to score.

3. Run the scorer from the repo root.

   All latest-round drafts:

   ```
   node .claude/skills/citations-check/scripts/check.cjs --all citations/drafts --out citations/scores
   ```

   One draft:

   ```
   node .claude/skills/citations-check/scripts/check.cjs citations/drafts/<directory-slug>/<writer>-r<round>.md --out citations/scores
   ```

   It writes `citations/scores/<directory-slug>/<writer>-r<round>.json` and
   `.md`. Exit code 0 means every scored draft is 8 or higher, 1 means at
   least one is below 8, 2 means an input error (fix the command or the path,
   never the draft).

4. Read the table it prints. For each draft note the score and the failed
   items.

5. Judgment step, item 4 only: the read-aloud test. For each draft, read the
   Short description and the Long description aloud in your head, once. Apply
   only the three conditions in `checklist.md` item 4 (a keyword phrase nobody
   would say aloud; a sentence that exists only to carry keywords; a sentence
   that is not grammatical). If none applies, the test passes. If one applies,
   write the flag: which description, which sentence (quote it), which
   condition. Do not suggest wording. Do not judge style, tone, length or
   anything else.

6. Record the judgment. Write `citations/scores/judgment-r<round>.json` with
   one key per draft read, an empty list for a pass:

   ```
   { "yelp/a-r1": [], "angi/b-r1": ["Long description: \"<quoted sentence>\" exists only to carry keywords."] }
   ```

   `<round>` in the file name is the round of the loop being scored (the
   highest round among the drafts); each key carries its own draft's round.
   Every draft scored in this run needs a key: a draft that is not listed is
   reported as "Read-aloud judgment: not recorded", not as a pass, and the
   scorer prints its name.

   Then run step 3 again with `--judgment citations/scores/judgment-r<round>.json`
   added. Each flag in the file fails item 4 for that draft, and the reports
   show the judgment as recorded.

7. Report, per draft: directory, writer, round, score, pass or fail, failed
   items, and the path of the `.md` report. Add nothing that is not in the
   reports. If every draft passes, say so. If the round is 4 and a draft is
   still below 8, say that the cap is reached and list its open flags.

8. Hand the flags back. The writers revise from the `.md` / `.json` reports
   only. Do not edit a draft, do not write a corrected version, and do not
   score your own writing.

## Notes

- Uniqueness (item 5) compares a draft with the same writer's latest draft
  for every other directory, so always score with `--all` once more after the
  last revision.
- The limits and categories in `directories.json` are unverified conservative
  values until the owner confirms them. The check is against that file. Do
  not look limits up and do not change the file during a check.
- Self-test: `node .claude/skills/citations-check/scripts/test-fixtures.cjs`
  (good fixtures score 10, bad fixtures fail with the intended items).
