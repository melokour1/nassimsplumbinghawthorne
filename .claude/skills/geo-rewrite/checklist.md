# geo-rewrite checklist

Build-side completeness. The builder ticks every item before handing over to
the auditor. Each item is pass or fail. This is not a grade: the score comes
only from the auditor's geo-audit run.

## Scope

1. The newest `reports/geo-audit/*.json` was read with `scripts/audit-flags.cjs`
   before any edit.
2. Every edit maps to a page and item number flagged in that result; nothing
   that passed was changed.
3. No file under `services/` or `areas/` was edited by hand; every change to a
   generated page was made in `tools/build-services.cjs` and regenerated.
4. `git status` shows no change in `api/`, `supabase/`, `admin.html`,
   `operator.html`, `assets/booking.js` or `assets/chat.js`.
5. The diff of `index.html` touches no line inside the hero block or its
   Three.js script.

## Direct answer

6. Every flagged entry has an `answer` of exactly two sentences and 60 words
   or fewer.
7. Every `answer` names the service (or city), `Nassim's Plumbing LLC`,
   `Hawthorne` and `CA Lic. No 1155035`, spelled as in `AGENTS.md` §1.
8. `answer` is rendered as the first paragraph after the `<h1>` on the page.
9. No business sentence is shared, with only the name swapped, by more than 4
   pages.

## FAQ

10. Every flagged entry has 3 to 6 FAQ items.
11. Every question is about that page's service (or city) and ends with "?".
12. No question appears on more than one page.
13. Every FAQ answer is 40 to 90 words.
14. No FAQ answer or question contains a digit, `$` or `%`, or a duration or
    lifespan given as a number in words.
15. No FAQ answer states a price, response time, years in business, review,
    award, guarantee, insurance, or "24/7" / "24-hour".
16. No FAQ answer uses "we" or "our" or states anything about this business
    beyond: the name, the Hawthorne address, `(310) 617-9503`,
    `CA Lic. No 1155035`, the South Bay service area and city list, the service
    list.
17. Legal and code statements are general and cite no code section.
18. The visible FAQ section uses only existing classes (`.band`, `.sec`,
    `.wrap`, `.prose`, `.eyebrow`); any CSS added is the minimum, uses brief
    tokens, and was added only because a re-check showed it was needed.

## Schema

19. The visible FAQ and the FAQPage JSON-LD are rendered from the same `faq`
    array by `faqSection()` and `faqJsonLd()`; no FAQ text is typed twice.
20. Each page with a FAQ has one FAQPage block that parses as JSON, and its
    `name` / `text` values equal the visible question and answer text.
21. The schema holds nothing that is not visible on the page (no reviews,
    ratings, hours or prices), and the existing Service JSON-LD is unchanged.

## Last-updated date

22. `tools/build-services.cjs` has exactly one `const LAST_UPDATED =
    'YYYY-MM-DD'` string literal, set by hand; no `new Date()` feeds it.
23. Every generated page shows `Last updated <Month D, YYYY>` inside a
    `<time datetime="YYYY-MM-DD">`.
24. `index.html`'s footer block is the pasted `tools/footer-root.html` and
    shows the same date.

## Statistics and filler

25. Each phrase the auditor quoted under item 5 or 7 was reworded or removed
    in its source field, and no new figure or source was introduced.

## Build

26. `node .claude/skills/geo-rewrite/scripts/lint-faq.cjs --root .` exits 0.
27. `node tools/build-services.cjs` runs without error, and a second run
    leaves `git status` unchanged.
28. Every generated page still has its top bar click-to-call, "Book online"
    button, footer NAP and sticky bar.

## Loop and records

29. The auditor, not the builder, ran geo-audit after this round; the loop
    stopped at all-pass or at round 4, and the best-scoring round is the one
    kept.
30. `reports/geo-audit/before-after.md` was written by
    `scripts/before-after.cjs` from the auditor's results.
31. Every item still failing is listed with page and item number under open
    flags in `reports/PROGRESS.md`.
