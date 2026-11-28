---
name: geo-rewrite
description: BUILD skill. Use after the auditor has run geo-audit and a result exists in reports/geo-audit/, to fix the items it flagged so pages are quotable by AI answer engines - a two-sentence direct answer after the H1, a visible FAQ section with FAQPage JSON-LD from the same data, a visible last-updated date, and the removal of unsourced statistics and vague filler. Use when asked to "apply the GEO findings", "add FAQs / FAQ schema", "add direct answers" or "add a last-updated date". Fixes only what geo-audit flags, through the data tables in tools/build-services.cjs for generated pages. Never scores or grades; the auditor does that.
---

# geo-rewrite (build)

Kind: BUILD. It changes files in this repo only. It never grades its own work:
the auditor runs `geo-audit` in a fresh context. Facts come from `AGENTS.md`;
if a fact is not there, it is not known, so it is not written.

## Files this skill may change

- `tools/build-services.cjs` (tables and templates), then the regenerated
  `services/*.html`, `areas/*.html` and `tools/*-root.html` it writes.
- `index.html`, by hand, in its own sections and the pasted footer partial only.
- `assets/site.css`, only under the condition in step 8.
- `reports/geo-audit/before-after.md` and `reports/PROGRESS.md`.

Never: hand-edit `services/*.html` or `areas/*.html`; touch the inline Three.js
hero in `index.html` (markup or script); touch `api/`, `supabase/`,
`admin.html`, `operator.html`, `assets/booking.js`, `assets/chat.js`.

## The owner's FAQ rules (verbatim)

> FAQ answers explain the service in general terms and make no claim about this
> business beyond the confirmed facts. Questions are the ones a customer really
> asks about that service (what it is, signs you need it, what the work
> involves, repair vs replace, whether a licensed plumber/permit is involved in
> general terms, how to prepare) — at least 3 and at most 6 per page, different
> per service. Answers: 40–90 words, plain, general; no statistics, no prices or
> price ranges, no durations/lifespans as numbers ("a tank water heater lasts
> 8–12 years" is an unsourced statistic — say "tank heaters wear out over time"
> instead), no response times, no years in business, no reviews, no awards, no
> guarantees, no "24/7"/"24-hour" beyond the exact wording AGENTS.md permits and
> only where AGENTS.md says the site already uses it; legal/code statements stay
> general ("local codes may require a permit; ask your plumber") and never cite
> a code section. The only business facts allowed: name `Nassim's Plumbing LLC`,
> Hawthorne address, `(310) 617-9503`, `CA Lic. No 1155035`, the South Bay
> service area and city list, the service list.

In practice the new `answer` and `faq` fields never contain "24/7" or "24-hour"
at all: `AGENTS.md` §2 allows that wording only in the phrases already on the
site, and these fields are new copy. FAQ answers are written in the third
person ("a plumber can…"), not "we" or "our".

## Steps

1. Read `AGENTS.md` (§1 confirmed facts, §2 hours wording, §3 never state,
   §4 unverified claims not to repeat), `tools/build-services.cjs` in full, and
   `brief/design-brief.md` §4.14 (lists, callout, prose) and §4.15 (there is no
   FAQ component yet).

2. Read the latest geo-audit result. If `reports/geo-audit/` has no JSON, stop
   and ask for the auditor to run geo-audit; do not run or re-create the grade
   yourself.

   ```
   node .claude/skills/geo-rewrite/scripts/audit-flags.cjs --root .
   ```

   It prints, per page, each failing item (1 to 7), the auditor's flags, and
   where that page is fixed. This list is the whole scope of the round.

3. Fix ONLY what is flagged, page by page. An item that passes on a page is not
   touched on that page. Do not add improvements the audit did not ask for.
   Where each kind of page is fixed:

   | Page | Fixed in |
   | --- | --- |
   | `services/<slug>.html` | the `SERVICES` entry with that slug |
   | `areas/<slug>.html` | the `CITIES` entry with that slug |
   | `services/index.html`, `areas/index.html` | their template function in the generator |
   | `index.html` | by hand, own sections only (step 9) |

4. Item 1 (direct answer) and item 2 (business, service, city named): add an
   `answer` field to the flagged entry. Two sentences, 60 words or fewer in
   total, plain text with a straight apostrophe and no HTML entities. Pattern:

   > "<Service> is <plain definition>. Nassim's Plumbing LLC, a licensed plumber
   > in Hawthorne, CA (CA Lic. No 1155035), provides it across the South Bay."

   Vary it per page so the intros are not one template with a word swapped:
   the definition sentence is specific to the service, and the business
   sentence names what is done for that service or city in different words
   ("repairs and replaces gas and electric tank water heaters across the South
   Bay", "clears kitchen, bath and main-line drains for South Bay homes"),
   using only things in the entry's own `includes` list. Name the service with
   one of the forms in `.claude/skills/geo-audit/scripts/site-terms.json`
   (`names`). For a city entry, name the city and Hawthorne, and say only that
   the city is in the service area. Render `answer` as the first paragraph
   after the `<h1>` (`<p class="lede">`); the existing `lede` stays as the next
   paragraph and still feeds the meta description.

5. Item 3 (FAQ section): add a `faq` field, an array of `{ q, a }`, to the
   flagged entry, following the owner's rules above. Three to six questions,
   each one specific to that service (it mentions the service or its topic
   words from `site-terms.json`), none reused on another page. Plain text, no
   HTML, no entities. City-page questions are about getting that kind of
   plumbing work done in that city in general terms (who sets permit rules,
   which services are offered there, how to book) and state nothing about the
   place that is not in `AGENTS.md`.

6. Item 4 (FAQPage JSON-LD): render both the visible section and the schema
   from the SAME `faq` array, so they cannot diverge. Add two helpers to the
   generator and call them from the service and city page templates:
   - `faqSection(entry)`: the LAST band inside `<main>`, after the closing
     CTA band (in `servicePage()` put `${faqSection(svc)}` directly before
     `</main>`, with the helper's string ending in one newline so a page with
     no `faq` comes out byte-identical). Why last: geo-audit reads a FAQ
     answer as all the text up to the next question or the next `<h2>`, and
     every other band opens with an `.eyebrow` div, cards or `<h3>` steps
     before its heading. Tested 2026-11-28: placed after the process steps,
     item 4 fails with "Schema answer differs from the visible answer"
     because the last answer swallows the Related band; placed last, items 3
     and 4 pass. It also keeps `.band` / `.band-navy` alternating. Uses only
     existing classes: `.band.band-navy` > `section.sec#faq` > `.wrap` >
     `.prose[data-rev]` holding `.eyebrow`, one `<h2>`, then one `<h3>` (the
     question) and one `<p>` (the answer) per item. Text goes through one
     `esc()` helper (`&`, `<`, `>` only). Returns `''` when the entry has no
     `faq`.
   - `faqJsonLd(entry)`: `<script type="application/ld+json">` with
     `JSON.stringify` of `{ "@context": "https://schema.org", "@type":
     "FAQPage", mainEntity: faq.map(q → Question / acceptedAnswer.text) }`,
     with `<` written as `<`. Returns `''` when there is no `faq`.
   Keep the existing Service JSON-LD as it is. Schema describes only what is
   visible on the page: no reviews, ratings, hours or prices.

7. Item 6 (last-updated date): add ONE constant near `BIZ`,
   `const LAST_UPDATED = 'YYYY-MM-DD';`, an ISO date typed by hand on the day
   the copy changes. Never `new Date()` or any build-time value: regeneration
   must stay byte-for-byte deterministic. Add a `lastUpdated()` helper that
   returns `<span class="updated">Last updated <time
   datetime="YYYY-MM-DD">Month D, YYYY</time></span>` (month name from a fixed
   array, not from the locale) and put it in the footer's `.foot-bottom` row,
   so every generated page and `tools/footer-root.html` carry it. This one
   change touches every page (the footer is shared), and the date takes the
   `.foot-bottom` text colour, so it shares that row's design-audit contrast
   result.

8. Items 5 (unsourced statistic) and 7 (vague filler): reword the exact phrase
   the auditor quotes, in the field it lives in (`lede`, `intro`, `includes`,
   `signs`, `short`, `CARDS`, or template text). Replace a number with a plain
   statement ("a unit past ten or twelve years" becomes "an older unit");
   replace filler with the concrete thing or delete it. Do not add a source
   that is not in this repo. Do not rewrite sentences that were not flagged.
   CSS: add nothing to `assets/site.css` unless a re-check or the design
   regression shows the FAQ or the date needs it; then add the minimum, using
   only `brief/design-brief.md` tokens.

9. `index.html` (hand-edited): never edit inside the hero block. The date
   arrives by pasting the regenerated `tools/footer-root.html` over the footer
   block, as `AGENTS.md` §7 describes
   (`node .claude/skills/site-update/scripts/paste-partials.cjs --root .`,
   then `--write`; only `footer` may say `differs`). Other flagged items are fixed only in
   the page's own sections outside the hero, and never by repeating a claim
   listed in `AGENTS.md` §4. If an item on `index.html` can only be met by
   changing the hero, leave it and log it as an open flag.

10. Self-check the tables, regenerate, and confirm the build is deterministic:

    ```
    node .claude/skills/geo-rewrite/scripts/lint-faq.cjs --root .
    node tools/build-services.cjs
    node tools/build-services.cjs
    git status --short
    ```

    The lint is a build-side check, not a grade. Fix every line it prints
    before regenerating. `--allow-missing` skips entries that have neither
    field yet, checks an entry with only `answer` or only `faq` for the field
    it has, and accepts a generator with no `LAST_UPDATED` (use it only when
    the audit, or the task, covers some pages or some items and not others).
    The second generator run must leave `git status` unchanged from the first.
    Then go through `checklist.md`.

11. Hand over to the auditor (fresh context, sees only the site, not this
    work). The auditor runs:

    ```
    node .claude/skills/geo-audit/scripts/audit.cjs --root . --label <label>
    ```

    Labels: `before` for the first audit, then `round-1` … `round-4`.

12. Loop: build → check → fix → re-check. Stop when every item passes on every
    page, or after 4 rounds. Each round starts again at step 2 with the newest
    result and fixes only what that result flags. At the cap, keep the round
    with the best `summary.score` (restore that round's files with git if a
    later round scored lower) and write each remaining flag, with page and item
    number, under "Open flags" in `reports/PROGRESS.md`. A flag that cannot be
    fixed without an unknown fact also gets a line in
    `reports/needs-from-owner.md`.

13. Record before and after, from the auditor's numbers only:

    ```
    node .claude/skills/geo-rewrite/scripts/before-after.cjs --root . --before before --after <kept label> --rounds "round-1,round-2"
    ```

    It writes `reports/geo-audit/before-after.md`. Report back: pages changed,
    before and after scores, open flags.

## Scripts

| Script | What it does |
| --- | --- |
| `scripts/audit-flags.cjs --root <dir> [--label <l>]` | Work list from the newest geo-audit JSON. Read-only. |
| `scripts/lint-faq.cjs --root <dir> [--generator <path>] [--allow-missing] [--max-shared 4]` | Self-check of `SERVICES` / `CITIES` / `LAST_UPDATED`. Exit 0 pass, 1 fail, 2 cannot load. |
| `scripts/before-after.cjs --root <dir> --before <l> --after <l> [--rounds "a,b"]` | Writes `reports/geo-audit/before-after.md`. |

`lint-faq.cjs` fails on: fewer than 3 or more than 6 FAQs; an answer outside
40–90 words; any digit outside the confirmed licence, phone and address; `$`,
`%`; durations or quantities as number words; price, response-time, years in
business, review, award, guarantee, "24/7"/"24-hour", insurance and
code-section wording; first-person FAQ answers; HTML or entities in the text; a
question without "?"; a question repeated on another page; an `answer` that is
not two sentences, exceeds 60 words, or lacks `Nassim's Plumbing` or
`Hawthorne`; one business sentence reused on more than 4 pages; a missing or
computed `LAST_UPDATED`. When the geo-audit word lists exist it also applies
`site-terms.json` and `filler-phrases.json`.

How it reads the tables: the generator writes files as soon as it is loaded
and exports nothing, so the lint does not `require()` it. It evaluates the
source in a `vm` sandbox whose `fs` write calls are stubbed, then reads the
top-level `SERVICES`, `CITIES` and `LAST_UPDATED`. If the generator is later
given `module.exports = { SERVICES, CITIES, LAST_UPDATED }` with its write
section behind `if (require.main === module)`, the lint uses `require()`
instead. That change is optional.

## Example

`examples/water-heaters-entry.md`: one full rewritten table entry (direct
answer plus five FAQs) and what the template renders from it.
