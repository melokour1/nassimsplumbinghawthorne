# Phase 4 skill tests — the four check skills

Date: 2026-11-28. Tester: fresh context, did not write the skills.
Skills tested: `design-audit`, `seo-audit`, `geo-audit`, `citations-check`.

How each was tested:

- **Shape**: SKILL.md frontmatter and numbered steps, `checklist.md` against
  the owner's list in `reports/run-spec.md`, `scripts/`, `examples/`, the
  never-edits / nothing-off-checklist statement.
- **Fixtures**: the script on `fixtures/<skill>/good` and `bad`, compared with
  `fixtures/<skill>/README.md`.
- **Three prompts**: SKILL.md followed step by step, on the real repo with
  `_test…` labels (deleted afterwards) or on scratch copies outside the repo.
- **Spot check**: two flagged and two passed results per skill verified by
  hand against the HTML, CSS or draft.
- **Edge**: mutation runs on a scratch copy of the good fixture (one change at
  a time; the expected item, and only that item, must change), plus
  `git status` after every run.

Result in one line: all four pass. Six defects found, all fixed in one round
each. Nothing open.

| Skill | Result | Fix rounds used (max 4) | Defects fixed | Open |
| --- | --- | --- | --- | --- |
| design-audit | PASS | 1 | 1 | 0 |
| seo-audit | PASS | 1 | 1 (documentation) | 0 |
| geo-audit | PASS | 1 | 3 | 0 |
| citations-check | PASS | 1 | 3 | 0 |

`git status` after all runs: the only changed files are the fixes listed
below, inside the four skill folders. No site file, generator, fixture,
`AGENTS.md` or draft was touched by any check script. The scripts wrote only
under `reports/` (or the `--out` folder given).

---

## design-audit

| Test | Result | Notes |
| --- | --- | --- |
| Shape | pass | Description says when. 7 numbered steps. Checklist has 11 numbered pass/fail items, the same 11 as the owner's list, none extra. `scripts/audit.cjs`, three example reports. States it never edits and raises nothing outside the 11 items. |
| Good fixture | pass | 11/11, exit 0. |
| Bad fixture | pass | 0/11, exit 1, both pages fail every item, as the README says. |
| Prompt 1: "Audit the design of the site before we change anything." | pass | Steps 1–5 were enough. `--root . --label _test-before`: 7/11, exit 1, 22 pages, 73 s. Reports in `reports/design-audit/`, 44 screenshots in `reports/screenshots/_test-before/`, as the skill says. |
| Prompt 2: "Re-check only services/drain-cleaning.html after the fix." | pass | `--only services/drain-cleaning.html`: 8/11 for that page (fails 3, 7, 8), 9 s. Steps sufficient. |
| Prompt 3: "Check just the home page: contrast and the call to action on mobile." | pass after fix | Defect D1: `--only index.html` also matched `services/index.html`; the home page could not be audited alone. Fixed; now 1 page, 9/11 (fails 3, 11). |
| Edge | pass | 11 mutations on a scratch copy of the good fixture: 2 harmless changes (phone inside an `sms:` link; an address and a bare year) raised no flag; 9 single faults (low contrast, `24/7`, wrong `tel:` format, phone as plain text, a second licence number, `TODO` in a `title` attribute, a second solid call to action, an off-brand colour with good contrast, clipped nowrap text) each failed exactly the intended item. `--only nope.html` exits 2. |

Spot check on the real site:

- Flag, item 3: "contrast 4.12:1 (#8ea3c4 at 70% on #081426, 12px)" on the
  footer line. `assets/site.css:226` sets `color:rgba(142,163,196,.7)` at
  12 px; computed by hand: 4.12:1. Correct. The breadcrumb "/" at 45%: 2.40:1
  by hand. Correct.
- Flag, item 8: "(310) 617-9503 is shown but not a link" in
  `div.callout > button.btn`. `services/drain-cleaning.html:208-211` is a
  `<button data-book>` holding "Call (310) 617-9503". Correct.
- Flag, item 7 at 390 px: "Schedule service" (book) and sticky-bar "Call"
  (call). `assets/ui.css:66` gives `.sticky-bar .primary` the aqua fill below
  860 px. Correct.
- Pass, item 9: `CA Lic. No 1155035` is in the footer of both pages checked.
  Correct.
- Pass, item 8 on `index.html`: every visible number is inside a `tel:` or
  `sms:` link and its callout button says "Book a visit". Correct.
- Pass, item 7 on `index.html`: the hero's solid button is in the hidden
  second "beat"; one action above the fold. Correct.

Defects:

- **D1 (fixed, round 1).** `--only` was a plain substring filter, so one page
  could not always be selected. Now an exact page path selects that page; any
  other text is still a substring filter; no match exits 2 with a message.
  SKILL.md step 2 updated, with a line on how to report a one-page run.

Open: none.

---

## seo-audit

| Test | Result | Notes |
| --- | --- | --- |
| Shape | pass | Description says when. 7 numbered steps. Checklist has 16 numbered pass/fail items, the same 16 as the owner's list. `scripts/audit.cjs`, `compare.cjs`, three examples. States it never edits and raises nothing off the checklist. |
| Good fixture | pass | 16/16, exit 0, 5 pages. |
| Bad fixture | pass | 2/16, exit 1; items 12 and 16 pass, the other 14 fail, as the README says. |
| Prompt 1: "Audit the SEO of the site before we change anything." | pass | `--root . --label _test-before`: 7/16, exit 1, 22 pages. Fails 1, 4, 5, 6, 7, 9, 10, 12, 15. Report in `reports/seo-audit/`. Step 5 (SITE_URL unknown) applied as written. |
| Prompt 2: "Re-check only services/drain-cleaning.html after the title fix." | pass after fix | Defect D2: SKILL.md did not say what to do for one page (there is no single-page mode, and step 7 allowed only the site result). Added. |
| Prompt 3: "Compare the before and after audits." | pass | `compare.cjs` on two reports printed the table in step 6; exit 0. |
| Edge | pass | 37 mutations on a scratch copy of the good fixture. 6 harmless changes (attribute order and single quotes, upper-case tags, an `<h1>`, `<img>` and dead link inside an HTML comment, a link with a query string and fragment, `NOINDEX` in capitals, `noindex` on a public page) raised no flag. 31 single faults across items 1–16 each failed exactly the intended item. |

Spot check on the real site:

- Flag, item 1, `index.html`: "title is 69 characters". Counted by hand: 69.
  Correct. `services/boiler-repair.html`: 64. Correct.
- Flag, item 4: "heading 12 is `<h4>` directly after `<h2>`" on
  `services/drain-cleaning.html`. Heading order in the file: the 11th is
  `<h2>`, the 12th `<h4>`. Correct.
- Flag, item 5, `index.html`: `<img src="assets/mark.png" alt="">` with no
  `aria-hidden` (line 56). Correct.
- Pass, item 1, `services/drain-cleaning.html`: title is 55 characters and
  unique. Correct.
- Pass, item 3: one `<h1>` in `index.html` and in the service page. Correct.

Defects:

- **D2 (fixed, round 1; documentation only).** SKILL.md now says how to
  answer a one-page request (run the whole audit, report that page's row and
  flags plus the site score) and documents the JSON report shape that
  `seo-apply-fixes` and `outreach-assets` read. The script was not changed.

Open: none.

---

## geo-audit

| Test | Result | Notes |
| --- | --- | --- |
| Shape | pass | Description says when. 6 numbered steps. Checklist has 7 numbered pass/fail items, the same 7 as the owner's list. `scripts/audit.cjs` and two word lists, two examples. States it never edits and flags nothing off the checklist. |
| Good fixture | pass | 7/7, exit 0, both pages 100%. |
| Bad fixture | pass | 0/7, exit 1; service page fails all seven, city page fails item 4 only, as the README says. |
| Prompt 1: "Run a GEO audit of the site before any rewrite." | pass | `--root . --label _test-before`: 1/7, exit 1, 22 pages, average 30%. Reports in `reports/geo-audit/`. The judgment section listed the borderline pages for step 4. |
| Prompt 2: "Do the judgment step and record an overturn." | pass | Override file for item 1 accepted and shown in the report with the reason and the script's original result. An override for item 5 was refused with exit 2, as step 5 says. |
| Prompt 3: "Re-check only services/drain-cleaning.html after the rewrite." | pass after fix | Defects D3 and D4: SKILL.md did not cover a one-page request, and an unknown option such as `--only` was silently ignored. Both fixed. |
| Edge | pass after fix | 23 mutations on a scratch copy of the good fixture. Defect D5 found (below). After the fix: 8 harmless changes raised no flag (a sourced figure, a bare year and a date, pipe sizes in inches, filler only in the footer, `Updated: 2026-11-28`, the phone and address in the body, the lede split over two paragraphs, the date line before the lede); 15 single faults each failed exactly the intended item. |

Spot check on the real site:

- Flag, item 1, `services/drain-cleaning.html`: first two sentences are
  "Kitchen, bath, laundry or main line. We clear it…". They name neither the
  service nor the business. Correct.
- Flag, item 2, same page: no "Nassim" and no city name between `<main>`
  (line 83) and `</main>` (line 269). Correct.
- Flag, item 5, `index.html`: "15 Years on the tools", "24 Hour emergency
  line", "100%" are the stat counters. Correct.
- Pass, item 5 on the service pages: the only figure-like text is
  `24/7 response`, which is not one of item 5's figure kinds. Correct (it is
  design-audit item 11 that flags it).
- Pass, item 1, `services/index.html`: two declarative sentences, 41 words,
  "plumbing" and "South Bay"; marked borderline for the judgment step.
  Correct.

Defects:

- **D3 (fixed, round 1).** SKILL.md step 6 now says how to answer a one-page
  request.
- **D4 (fixed, round 1).** `audit.cjs` now rejects an unknown option with
  exit 2 instead of ignoring it.
- **D5 (fixed, round 1) — false fail.** A "Last updated <date>" line placed
  between the H1 and the lede was read as the first sentence, so item 1
  failed on a page that answers directly. The date line is now skipped when
  the first two sentences are taken. `checklist.md` item 1 says so. Item 6 is
  unchanged.

Open: none.

---

## citations-check

| Test | Result | Notes |
| --- | --- | --- |
| Shape | pass | Description says when. 8 numbered steps. Checklist has 7 numbered pass/fail items, the same 7 as the owner's list, plus the scoring table. `scripts/check.cjs`, `test-fixtures.cjs`, examples for good and bad. States it never edits and raises nothing off the checklist. |
| Good fixture | pass | Both drafts score 10 (≥ 8), exit 0. |
| Bad fixture | pass | Yelp 4 (items 1, 6), Bing Places 1 (2, 3, 4), Angi 7 (5), Facebook 4 (5, 7), exit 1, as the README says. `test-fixtures.cjs`: all as expected. |
| Prompt 1: "Score writer B's Yelp draft." | pass after fix | On the real repo there are no drafts yet: step 2 says stop and report nothing to score (the script also exits 2). On a scratch drafts folder with a realistic writer-B draft: 4/10, items 1 and 6. Defect D6 found. |
| Prompt 2: "Score all round-1 drafts and tell me which need another round." | pass after fix | `--all` on five scratch drafts, then the judgment file and a second run. Defect D7 found. CRLF line endings, a byte-order mark and `## License` all parse. |
| Prompt 3: "Writer A revised the Angi listing; re-check it." | pass after fix | `--all` picked `angi/a-r2` over `a-r1` and compared it with writer A's other drafts only. Defect D8 (which round names the judgment file) clarified. |
| Edge | pass | 29 mutations of the good Yelp draft: 7 harmless (secondary `None`, a short description of exactly 150 characters, an Emergency Plumbing service entry, hours UNKNOWN, "lead-free") stayed at 10; 22 single faults across items 1, 2, 3, 4, 6 and 7 each failed the intended item. Reports went only to the `--out` folder. |

Spot check:

- Flag, item 1, scratch `yelp/b-r1`: the long description had a curly
  apostrophe in the name. Flagged. Correct.
- Flag, item 6, `bad/yelp/a-r1`: "20 years", "team of 12", "30 minutes" are
  all in the draft's long description. Correct.
- Pass, item 2, `bad/yelp/a-r1`: short description is 88 characters against a
  limit of 150. Correct.
- Pass, item 3, same draft: `Plumbing` and `Water Heater Installation/Repair`
  are in Yelp's lists in `directories.json`. Correct.

Defects:

- **D6 (fixed, round 1) — false fail.** "leak-free repair" was flagged as a
  price claim because the price pattern matched `free` inside a hyphenated
  word. The pattern in `scripts/claims.json` now matches the word `free` on
  its own, plus `cost-free`, `charge-free`, `fee-free` and
  `obligation-free`. "Free estimates" still fails.
- **D7 (fixed, round 1) — false pass on the record.** With a `--judgment`
  file, a draft that the file did not list was reported as "Read-aloud
  judgment: pass". It is now "not recorded", the scorer prints the names of
  such drafts, and a value that is not a list is refused with exit 2. The
  score itself is unchanged.
- **D8 (fixed, round 1; documentation).** SKILL.md step 6 now says which
  round names the judgment file when drafts are at different rounds, and that
  every scored draft needs a key.

Open: none.

---

## Changes other skills should know about

- `design-audit/scripts/audit.cjs`: `--only <text>` now prefers an exact page
  path. Substring use is unchanged. JSON shape unchanged.
- `geo-audit/scripts/audit.cjs`: unknown options now exit 2. The documented
  options (`--root`, `--label`, `--out`, `--overrides`, `--date`) and the JSON
  shape are unchanged.
- `citations-check/scripts/check.cjs`: command line and JSON keys unchanged.
  `readAloudJudgment` can now be `"not recorded"` even when `--judgment` was
  given.
- `seo-audit`: scripts unchanged.
