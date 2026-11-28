# Skill tests: site build skills (phase 4, part 2 of 3)

Date: 2026-11-28. Tester: fresh context, did not write these skills.
Skills: `site-update`, `seo-apply-fixes`, `geo-rewrite`.

Every trial ran in a throwaway worktree (`%TEMP%\np-skilltest`, detached at
`536346f`), re-checked-out with LF endings to match the real repo. The worktree
was removed at the end. Nothing in the real site changed: `git status` shows no
change to `index.html`, `services/`, `tools/`, `assets/`, `api/`, `supabase/`,
`admin.html`, `operator.html`, `AGENTS.md` or `reports/PROGRESS.md`, and no
`robots.txt`, `sitemap.xml` or `areas/` was created. `https://example.test` was
used only inside the worktree. No commit was made.

Audits were run with the worktree's copies of the check-skill scripts (as
committed at `536346f`); the geo-audit FAQ result was re-checked with the main
repo's current copy and was the same.

## Summary

| Skill | Result | Fix rounds used (max 4) | Open |
| --- | --- | --- | --- |
| site-update | pass | 1 | none in the skill; 2 audit items cannot reach "pass" by design (see notes) |
| seo-apply-fixes | pass | 1 (text only) | SEO item 4 conflicts with design item 2; needs an orchestrator decision |
| geo-rewrite | pass | 2 | none in the skill; geo-audit's answer-extent rule reported to the coordinator |

## site-update

| Test | Result | Evidence |
| --- | --- | --- |
| Shape | pass | Description says when. Body is numbered steps 1–16 in three parts. `checklist.md` has 23 numbered pass/fail items. 5 scripts. 3 examples. States it changes this repo only, fixes only what the report flags, and never grades. |
| Prompt 1: "apply the design-audit findings in reports/design-audit/before.json" | pass | design-audit 7/11 → 10/11 in two rounds. Items 3 (contrast), 7 (one CTA) and 8 (phone linked) flipped to pass on all 22 pages; item 11 flipped on `index.html`. Changed: `assets/site.css`, `tools/build-services.cjs`, 21 generated pages, `index.html` (stats row and the pasted sticky bar only). `paste-partials`, `verify-fixed-elements` and `check-diff-scope` all clean; hero code reported unchanged. |
| Prompt 2: "add the service-area page for Lawndale" | pass after 1 fix | Blocks A–F of the reference went into the generator at the stated anchors without adjustment. Built Lawndale and Hawthorne (reference entries) plus El Segundo and Manhattan Beach (written fresh to the city copy rules, both passed the copy check first time). `check-city-copy --allow-partial` 0 failures; without the flag it fails only C9 for the 12 missing cities. Regeneration is deterministic. seo-audit item 12 flipped to pass. design-audit item 8 failed on every city page until the reference was fixed. |
| Prompt 3: "the audit flagged the 15-years counter — fix it" | pass | Only `index.html` (1 line) and `reports/needs-from-owner.md` changed. The "15 Years" flag is gone; the other two counters stay flagged because the prompt did not cover them. `examples/claim-removal.md` matches the real markup exactly. |
| Rule probes | pass | `check-diff-scope` reports FORBIDDEN for an edit to `api/chat.js`, `assets/booking.js` and for a one-character change in the hero script. `paste-partials` refuses on a duplicated `</footer>` marker. `check-city-copy` rejects a city entry with a build year, a drive time, a review claim and a price (7 failures: C3 ×6, C4). No script writes anything except `index.html` inside the six marked blocks, or a `--json` report. |

Defects found and fixed (round 1):

- `examples/generator-areas-reference.js.txt`: `areaCta()` printed the phone as
  plain text, so design-audit item 8 failed on every city page. The number is
  now a `tel:` link. Re-tested: item 8 passes on all five `areas/` pages.
- Same file: its header pointed at `lawndale.rendered.md` and
  `hawthorne.rendered.md`, which do not exist. Now points at `city-example.md`.
- `SKILL.md` item 8 row: now names the mismatched `<button … data-book>…</a>`
  around "Call (310) 617-9503" in the `servicePage()` callout and the fix.
- `SKILL.md` item 7 row: now says what the audit counts as a primary call to
  action, and warns against the right-hand sticky cell (see notes).
- `SKILL.md` Part B: added what to do when asked for one city only.
- `SKILL.md` step 14 and `checklist.md` item 4: go by `git diff --stat`, not
  `git status`, on a CRLF checkout.

Still open: nothing in the skill.

## seo-apply-fixes

| Test | Result | Evidence |
| --- | --- | --- |
| Shape | pass | Description says when. Steps 1–11. `checklist.md` has 27 numbered items. 2 scripts. Examples: `before-after.md` and two sample audit JSONs. States repo-only, flagged-only, never grades. |
| Prompt 1: "apply the seo-audit findings" (SITE_URL empty) | pass | seo-audit 7/16 → 10/16. Items 1, 5 and 7 flipped to pass. `robots.txt` written by the generator with the three `Disallow` lines and no `Sitemap:` line. No `sitemap.xml`, no canonical, no `og:url` anywhere. Items 6, 9, 10 and 15 stay failing with the flag `SITE_URL unknown`, by design. Item 12 open (no city pages in this trial). `sync-index-head --check` in sync. `record.cjs` wrote a correct `before-after.md` and did not overwrite `before.json`. |
| Prompt 2: "the titles are too long on eight pages, fix only that" | pass | Exactly 8 pages changed (7 service pages and `index.html`), one line each, plus the generator. Item 1 passes on every page. All other pages byte-identical. |
| Prompt 3: "the owner gave us https://example.test — turn on canonicals and the sitemap" | pass | One constant edited, generator and sync script run. Canonical and `og:url` on all 22 pages, absolute `og:image`, `sitemap.xml` with 22 URLs and neither `admin.html` nor `operator.html`, `Sitemap:` line in `robots.txt`. seo-audit 14/16: items 6, 9, 10, 15 flipped to pass. |
| Rule probes | pass | Sync script refuses a `vercel.app` URL, an `http://` URL with a path, a missing `SITE_URL`, and a canonical tag outside its block; each time nothing is written. Setting `SITE_URL` back to `''` deletes `sitemap.xml` and removes every canonical, `og:url` and the `Sitemap:` line. Scripts write only `index.html` inside the `seo:head` markers and files under `reports/seo-audit/`. |

Defects found and fixed (round 1, `SKILL.md` text only):

- The "while empty" list named items 6 and 10 only. Items 9 and 15 also stay
  failing while `SITE_URL` is empty; all four are now listed.
- Titles row told the builder to add `title` and `desc` to every row, which
  contradicts "fix only what is flagged". Now: flagged rows only, with a
  template fallback so other pages stay byte-identical; the 40-character budget
  and `&amp;` are stated.
- Open Graph row did not say what to emit while `SITE_URL` is empty. Now: a
  relative `og:image`, no `og:url`.
- Step 6c did not say `--check` exits 3 on its normal first run, or that the
  script refuses until step 4 is done.
- Step 7 now points at `paste-partials.cjs` for the paste and notes that
  site-update's scope check needs `--allow robots.txt,sitemap.xml`.
- Heading-order row now records the tested conflict below.

Still open:

- **SEO item 4 against design item 2.** The footer's `<h4>` labels follow an
  `<h2>` on every page, so seo-audit item 4 fails on all 22. Changing them to
  `<h3>` (with the CSS selectors renamed) clears it on 21 pages but makes
  design-audit item 2 fail on every page, because the brief records the footer
  label as `.foot-tg h4` in Inter. The skill now says to log item 4 as open.
  It needs a decision that covers the brief too.
- `services/index.html` has `<h3>` cards directly under the `<h1>`. Not fixed
  in the trial; it needs an `<h2>` in `indexPage()`.

## geo-rewrite

| Test | Result | Evidence |
| --- | --- | --- |
| Shape | pass | Description says when. Steps 1–13. `checklist.md` numbered pass/fail. 3 scripts. One full example entry. States repo-only, flagged-only, never grades. |
| Prompt 1: "apply geo-audit findings to the drain cleaning page" | pass after fix | Wrote an `answer` and four FAQs for `drain-cleaning`; the lint passed them first time. Items 1, 2, 3 and 4 flipped to pass on that page (score 29 → 100 once the date was in). Only `services/drain-cleaning.html` and the generator changed. |
| Prompt 2: "add FAQs to water heaters" | pass after 2 fixes | Used the example entry's five FAQs. Item 3 flipped at once. Item 4 failed with the template placement the skill prescribed, and passed after the placement fix. The lint failed the narrow run until `--allow-missing` was fixed. Only `services/water-heaters.html` and the generator changed. |
| Prompt 3: "add the last-updated date everywhere" | pass | `LAST_UPDATED` constant, `lastUpdated()` in `.foot-bottom`, footer partial pasted into `index.html` (one added line there). Item 6 flipped to pass on all 22 pages. Two generator runs give identical output. |
| Rule probes | pass | The lint rejects "About 40% of repeat clogs…" (digit-bearing figure, percent sign) and "…costs $150" (dollar sign / price), exit 1. It rejects `LAST_UPDATED = new Date()…`. It reads the tables in a sandbox and writes nothing. `before-after.cjs` writes only `reports/geo-audit/before-after.md`. |

Defects found and fixed:

- Round 1, `SKILL.md` step 6 and the example: the FAQ band was placed "after
  the process steps". geo-audit reads an answer as all text up to the next
  question or `<h2>`, so the last answer swallowed the Related band and item 4
  failed ("Schema answer differs from the visible answer"). The band is now
  the last one inside `<main>`. Re-tested: items 3 and 4 pass.
- Round 1, `scripts/lint-faq.cjs`: with `--allow-missing` it still failed an
  entry that had only `faq`, and failed for a missing `LAST_UPDATED`, so a
  flagged-only round could never pass its own self-check. It now checks what
  is present and accepts what the round did not cover. A computed date and bad
  copy still fail.
- Round 2, `scripts/before-after.cjs`: counted `n/a` items as failing (the
  home page showed items 3 and 4 as open). Fixed; open flags 82 → 78 on the
  same data.
- `SKILL.md` steps 7, 9 and 10: notes on the shared footer, the paste script
  and the new `--allow-missing` behaviour.

Still open: nothing in the skill. For the geo-audit owner: its rule that an
answer runs to the next heading makes FAQ placement fragile; ending the answer
at the FAQ section's closing tag would be sturdier. Not changed here.

## Notes for the phases that will run these skills for real

Phase 5 (design-audit → site-update):

1. The service-page callout has a mismatched pair: `<button class="btn"
   type="button" data-book>` … `</a>` around "Call (310) 617-9503"
   (`tools/build-services.cjs:648-651`). It is the cause of design item 8 on
   20 pages. Replace the opening tag with `<a class="btn" href="tel:…">`.
2. Item 7 at 390 px: the sticky bar's aqua cell is "Call" while the hero's
   solid button is "Book". Moving `.primary` to the Book cell only works if
   Book is not the right-hand cell: the chat launcher covers that cell,
   because `ui.css` sets `.chat-launch` `bottom` at line 69 and again at line
   131 and the later rule wins. Putting Book first passed on all 22 pages.
   `services/index.html` also needs its hero solid button changed from Call to
   Book.
3. Item 11 will not reach "pass" while `24/7 response` stays on Emergency
   Plumbing (its `og:description` and five related-work cards). The skill
   leaves that wording as permitted and logs it open. Expect 10/11 at best
   unless the owner rule changes.
4. Item 3 needs two CSS edits only: `.foot-bottom` colour to `var(--steel)`
   and `.crumbs span` opacity.
5. `index.html` paste markers behave as documented. Two closing tags share a
   line with the next section comment (`</header><!-- … HERO 3D -->`,
   `</footer><!-- … THREE LIB -->`); use `paste-partials.cjs`, not line
   numbers. Line numbers in the skill shift after the first edit.
6. City pages inherit items 3 and 7 from the shared chrome, so fix the
   findings before or together with building `areas/`. Sixteen entries of
   original copy are needed; the two written in the trial took the copy check
   without changes when the rules were followed.
7. Block D adds a 16-link "Areas we cover" list to every service page, while
   seo-apply-fixes speaks of 2 to 4 city links. seo-audit item 12 only needs
   one. Pick one approach before phase 6.

Phase 6 (seo-audit → seo-apply-fixes):

1. Best reachable score with `SITE_URL` empty is 12/16 if city pages exist and
   item 4 is settled; items 6, 9, 10 and 15 stay failing by design.
2. Footer heading order (item 4) conflicts with design item 2. Decide it
   before the loop, or it will burn rounds.
3. The head is written out three times (`servicePage()`, `indexPage()`,
   `areaHead()` once it exists) plus `index.html` by hand. Use one helper for
   canonical, `og:url` and `og:image` and call it from each.
4. Both `index.html` and the Service schema carry `+1-310-617-9503`; the audit
   wants `+13106179503` (item 7 fails on 21 pages from this alone).
5. The loader image in `index.html` (`alt=""`) needs `aria-hidden="true"` for
   item 5. It is in the loader section, not the hero code.
6. An ampersand in a written `title` must be `&amp;`. The existing template
   prints a raw `&` in `<title>`.
7. site-update's `check-diff-scope.cjs` reports `robots.txt` and `sitemap.xml`
   as out of scope unless allowed.

Phase 8 (geo-audit → geo-rewrite):

1. Put the FAQ band last in `<main>`. Anywhere else, item 4 fails.
2. Twenty answers and 60 to 120 FAQ answers have to be written. The lint is
   strict (40–90 words, no digits, third person, no reused question); the
   trial copy passed when written to the rules.
3. The extra `answer` paragraph makes the hero taller. At 390 px the hero's
   solid button drops out of the first viewport, which changes what
   design-audit item 7 sees. Re-run design-audit after this phase (phase 9).
4. The date goes in the shared footer, so every page changes and `index.html`
   needs the footer partial pasted. Its colour is the `.foot-bottom` colour;
   if phase 5 did not fix that contrast, the date is flagged too.
5. `index.html` items 1 and 2 fail on text in the hero beats. The skill
   forbids editing the hero, so those stay open unless the hero markup rule is
   relaxed for text. Item 5 on `index.html` is the three counters, which
   phase 5 removes.
6. `services/index.html` fails item 2 (no business name or city in `<main>`);
   fix it in `indexPage()`.

All phases:

- On a checkout made with `core.autocrlf=true`, `git status --short` lists all
  21 generated pages as modified after any generator run, with an empty diff.
  The real repo's working files are LF, so it does not show there. Use
  `git diff --stat`.
- The generator has no exports and writes on load. Never `require()` it.
