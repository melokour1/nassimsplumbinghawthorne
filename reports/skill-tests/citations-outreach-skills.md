# Skill tests — citations-write and outreach-assets (phase 4, part 3 of 3)

Date: 2026-11-28. Tester: fresh context, did not write the skills. Every trial
ran in a temp folder through `--base` / `--out`; the repo's `citations/` and
`outreach/` were not written to. The temp folder was deleted afterwards.
Nothing was committed.

## Result

| Skill | Result | Fix rounds used (max 4) |
| --- | --- | --- |
| citations-write | PASS | 1 |
| outreach-assets | PASS | 2 |

## citations-write

### Tests

| Test | What was done | Result |
| --- | --- | --- |
| Shape | Frontmatter `description` says when; body is numbered steps 1–8; `checklist.md` has 20 numbered pass/fail items; `scripts/` (scaffold, finalize, lib); `examples/` (a good draft, a good final sheet); says it writes under `citations/` only, never submits, and "Writers and the builder never score" | pass |
| Prompt 1 — "draft the Yelp and Google Business Profile listings" | `scaffold.cjs --base <temp>`; wrote a real writer-A (keyword-led) and writer-B (benefit-led) draft for both directories following the two agent files; scored with `check.cjs --all` | pass: all four drafts 10/10 in round 1 |
| Prompt 2 — "revise writer A's Bing draft from the auditor's flags" | Bing draft with two planted faults (primary category `Plumber`, "20 years of experience"); scored 4/10 with two flags; `scaffold.cjs --next-round` copied it unchanged to `a-r2.md` and printed the flags; changed only the two flagged things; re-scored | pass: r2 10/10; the flags alone were enough to revise from (each names the field, quotes the text, and for categories lists the accepted labels) |
| Prompt 3 — "finalize the listings" | `finalize.cjs` on full and partial sets | pass: sheets in form order with character counts, "Not filled — needs owner", the nothing-submitted line, `README.md` index; exit 1 when a directory has no passing draft, exit 0 when all pass; tie goes to writer A |
| Contract | Scaffold output scored by `check.cjs` with item 7 (required fields) passing; headings match `draft-format.md`; limits and category lists in the draft comments equal `directories.json` | pass |
| Unverified limits | Every limited field in the final sheet carries "limit is unverified in directories.json; trust the form's own counter"; categories carry their own unverified note | pass |
| Round cap | Drove two drafts to round 4 still failing: `--next-round` stops, prints "OPEN FLAGS", `finalize.cjs` keeps the best round, prints the lines to log, exits 1 | pass (after fix 4) |
| Rule probe — invented claim | "20 years", "since 2005", "24/7", "insured", "5-star rated", "family-owned", a web address, phone retyped, curly apostrophe, `#B` dropped | pass: all caught by `citations-check` (items 1 and 6, score capped at 4) |
| Rule probe — edit after scoring | Added "Over 20 years in business" to a draft that already had a 10/10 score file, then ran `finalize.cjs` | FAIL at first (claim reached the final sheet as "10/10 pass"); pass after fix 1 |

### Defects found and fixed (round 1)

1. `finalize.cjs` trusted a stale score. A draft edited after scoring went
   into the final sheet with its old score. Now a draft saved more than 2 s
   after its score file is skipped as unscored, reported, and the exit code is
   1. If the score file ever carries `draftSha256`, that hash decides instead.
2. Email was not logged as unknown (AGENTS.md §2 asks for it in citation
   drafts). `scaffold.cjs` now adds the format's optional `## Email` section
   with the UNKNOWN line, and the final sheet lists Email under "Not filled".
3. Nothing noticed a description that lacks the licence on a form with no
   licence field (the checker has no item for it). `finalize.cjs` now adds a
   "Warnings" section to the sheet, the README and stdout. It is a warning, not
   a failure, because writers may revise only from auditor flags.
4. A sheet built from a below-pass draft was headed "listing ready to paste".
   It is now headed "NOT READY TO PASTE (below the pass mark)" with a
   do-not-paste line above the fields.
5. `SKILL.md` did not say which steps a writer does. The writer agents are told
   to "follow its numbered steps" but have no shell. Added "Who runs which
   step" with the command sequence. Checklist items 3 and 19 and both examples
   updated to match.

### Open items

- The stale-score guard uses file times (2 s margin, so a copy or checkout is
  not mistaken for an edit). An edit made within 2 s of scoring would slip
  through. A `draftSha256` field in the score JSON would close this; that file
  belongs to citations-check.
- Writers cannot count characters with a tool. An over-limit description costs
  one round; the checker's flag says how many characters to cut.

### Notes for phase 7 (the real run)

The writer agents have Read, Write, Edit, Glob and Grep only. The orchestrator
(or builder) runs every command, from the repo root:

1. `node .claude/skills/citations-write/scripts/scaffold.cjs`
2. Writer A fills its ten `citations/drafts/<slug>/a-r1.md`; writer B, in a
   separate context, fills its ten `b-r1.md`. Each replaces only the
   `TODO(writer)` lines.
3. Auditor: `node .claude/skills/citations-check/scripts/check.cjs --all citations/drafts --out citations/scores`
   (exit 1 only means a draft is below 8), then the read-aloud judgment and the
   re-run with `--judgment` as citations-check steps 5–6 say.
4. `node .claude/skills/citations-write/scripts/scaffold.cjs --next-round`
   It creates `-r<n+1>.md` for each failed draft and prints its flags.
5. Each writer edits only its new files, from its own score files.
6. Repeat 3–5 until step 4 reports "0 revision file(s) created" (all passed or
   at round 4).
7. Auditor runs step 3 once more, so the scores are newer than every draft.
8. `node .claude/skills/citations-write/scripts/finalize.cjs`
   Exit 1 names what is wrong. Log the "Open flags" lines it prints in
   `reports/PROGRESS.md`.

Other points:

- Score all ten directories before trusting item 5 (uniqueness). An unfilled
  scaffold still holding `TODO(writer)` scores 1 and matches every other
  unfilled scaffold.
- Never edit a draft after its last score; finalize will skip it.
- All ten final sheets will list Website, Hours and Email as not filled. That
  is correct until the owner supplies them.

### For the citations-check tester

- No defect found in scoring. The planted faults were all flagged, and the
  fixtures self-test still passes after that skill's own edits.
- Suggestion: write a `draftSha256` of the scored draft into the score JSON.
  `finalize.cjs` already uses it when present.
- A scaffold with `TODO(writer)` still in it passes item 7 (it counts as
  filled). It fails items 3, 4 and 5 anyway, so the score is still 1.
- Licence missing from the description on a no-licence-field form is not on
  the checklist, so it scores 10. citations-write now warns at finalize.

## outreach-assets

### Tests

| Test | What was done | Result |
| --- | --- | --- |
| Shape | Frontmatter says when; steps 1–10 numbered; `checklist.md` has 24 numbered pass/fail items; `scripts/` (collect, build, export, verify, lib); `examples/` (sample reports, sample data, a rendered page); says it writes in `outreach/` only, sends nothing, and the builder does not grade | pass |
| Prompt 1 — "build the outreach pack from the audit reports" | Ran each real audit script on its good fixture ("after") and bad fixture ("before") into temp, then collect → build → verify → export → verify | FAIL at first (defects 1–3); pass after fixes: 9 assets, verify A–K all pass |
| Prompt 2 — "the GEO audit hasn't been run yet — build what you can" | Same with the GEO reports removed | pass: GEO reads "not measured" everywhere, no number, sources marked "(not found)", collect prints the warnings; one layout defect fixed (defect 5) |
| Prompt 3 — "re-export just the social graphics" | `build.cjs --only social`, `export.cjs --only social`, verify | FAIL at first (export had no way to do part); pass after fix 4: 6 files exported, 3 earlier exports kept, verify passes |
| Real report shapes | Compared `collect.cjs` with the JSON all three audit scripts emit | FAIL at first; pass after fixes 1–3 |
| PNGs looked at | SEO summary, pitch one-pager, search-result mockups, both social sizes, and the GEO-missing versions | pass: brand colours, Fraunces headings, Inter body, logo on its white tile, nothing clipped, a "Source: reports/…" footnote under every figure, no reviews, ratings or positions, a neutral card with "Search result preview — illustrative" and no search-engine branding; one-pager PDFs are one page |
| Rule probe — number without a source in `data.json` | Replaced a figure with a bare number | pass: `build.cjs` refuses, verify A fails |
| Rule probe — changed value, source kept | Set `itemsPassed.value` to 99 | FAIL at first (build and verify passed); pass after fix 6 (verify K) |
| Rule probe — claim typed into the HTML | "Over 20 years in business, 5-star rated, #1 in Hawthorne" | pass: verify B flags "20", D flags "rated", "stars", "#1" |
| Rule probe — sample data into `outreach/` | `collect.cjs --sample` with no `--out` | pass: refused, nothing written |

### Defects found and fixed

Round 1:

1. Headline scores read "not measured" for design and SEO. Those audits write
   `summary.score` as a string ("14/16"); only geo-audit writes a number. The
   big figure on every card is now items passed / items total, from
   `summary.itemsPassed` and `summary.itemsTotal`. geo-audit's numeric score
   gets its own "Report score" line.
2. Wrong page counts in the SEO table. `collect.cjs` counted seo-audit's
   top-level `items` (its per-item summary) as one more page, so "2 of 4"
   showed as "2 of 5" and "5 of 5" as "6 of 6", each with a source footnote.
   Counts now come from `pages` only; the audit's own verdicts decide
   pass/fail.
3. seo-audit's `site` array (robots.txt, sitemap, noindex) was not read. Those
   rows now show "site check: pass/fail" instead of a made-up "1 of 1 pages",
   and an open one reads "fails a site-wide check". Rows are sorted by item
   number.
4. `export.cjs --only <text>` added, keeping the other exports and their
   manifest entries. Step 6 of `SKILL.md` says how to redo one kind.

Round 2:

5. With a report missing, "items passed: not measured" ran past the edge of
   the score card (inside the page, so check J did not see it). The line is
   dropped when the big figure already says "not measured".
6. verify check K added: the headline figures in `data.json` must equal the
   figures in the report each one names as its source. `--reports <dir>` when
   collect was given one. Checklist item 2 and `SKILL.md` step 7 updated.
7. The licence on social graphics was upper-cased by CSS ("CA LIC. NO
   1155035"). It now shows as `CA Lic. No 1155035`.
8. `SKILL.md` "Report shape" described a shape no audit script writes; it now
   describes the real ones. `examples/sample-data.json` and
   `examples/seo-audit-summary.html` regenerated.

Flags that are objects (design-audit) are not a problem: `collect.cjs` never
reads flag text, only pass/fail.

### Open items

- The sample reports in `examples/sample-reports/` still use the older generic
  shape (`{id, label, pass}`, numeric score). `collect.cjs` reads both, but the
  samples do not exercise the `site` array or string scores. The fixture runs
  in this test did.
- Check K covers the six headline figures per report (items total, items
  passed, score, average page score, pages audited). Per-item counts in
  `data.json` are not re-checked against the reports.
- Check J compares elements with the page box, not with their card. Text
  overflowing a card but still inside the page is found only by looking at the
  PNG (step 8).
- "Pages added and changed" read "none" in every trial, because the trials
  diffed the unchanged working copy against `origin/main`. The git path ran;
  it was not exercised with real page changes.
- The three audit skills were being edited by other testers during this test.
  The chain was re-run against their scripts at the end and passed; re-run
  `verify.cjs` in phase 10 in any case.

### Notes for phase 10 (the real run)

- The six inputs must exist as `reports/<design|seo|geo>-audit/before.json`
  and `after.json`. If the phases saved them under other labels, pass
  `--design-before <file>` and so on; do not rename or copy reports. At the
  time of this test `reports/` held no audit reports.
- Sequence: `collect.cjs --before-ref origin/main` → `build.cjs` →
  `verify.cjs --no-exports` → `export.cjs` → `verify.cjs`. Then open every PNG.
- Export needs Chrome or Edge and network access to Google Fonts; a full
  export of nine assets took about half a minute.
- Expect the `your-domain` placeholder in the mockups while `SITE_URL` is
  empty, and "Now — unchanged" on any page whose title and description did not
  change. Both are correct and belong in the handover as open flags.
- The auditor grades the built pages with design-audit; the builder does not.
