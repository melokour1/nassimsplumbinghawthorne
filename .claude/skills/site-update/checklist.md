# site-update — builder's completeness checklist

Verified by the builder before handing to the auditor. Each item is pass or
fail. This is a build-side completeness list. It is not a grade: grading is
done by `design-audit` (and later `seo-audit`), never by the builder. Record
the result of each item in `reports/site-update/<label>.md`. Items marked
(A) apply when findings were applied, (B) when city pages were built or
changed; the rest always apply.

## Scope

1. (A) Every change maps to a failing item in
   `reports/design-audit/<label>.json`, and that mapping is written down
   (page, item id, selector, owner, change) in
   `reports/site-update/<label>.md`.
2. (A) Nothing was changed that the report did not flag.
3. Each fix was made in its owner: CSS in `assets/site.css` / `assets/ui.css`;
   generated pages through `tools/build-services.cjs`; `index.html` by hand
   only in its own sections.
4. No file under `services/` or `areas/` was edited by hand: running
   `node tools/build-services.cjs` again leaves `git diff --stat` unchanged.
5. `check-diff-scope.cjs --root .` exits 0: no change under `api/`,
   `supabase/`, to `admin.html`, `operator.html`, `assets/booking.js` or
   `assets/chat.js`, and the Three.js hero code is byte-identical.

## Generator and partials

6. `node tools/build-services.cjs` runs without error after the last edit.
7. `paste-partials.cjs --root .` (dry run) reports `same` for all six blocks:
   `index.html` matches the regenerated partials.
8. The comments `<!-- ##### SECTION: MARKUP / HERO 3D ##### -->` and
   `<!-- ##### SECTION: JS / THREE LIB ##### -->` are still in `index.html`,
   each exactly once.

## Fixed elements

9. `verify-fixed-elements.cjs --root .` exits 0: every public page has a
   `tel:+13106179503` link showing `(310) 617-9503`, a `data-book` button
   with `assets/booking.js` loaded, the exact NAP in the footer
   (`Nassim's Plumbing LLC`, `4249 W 138th St #B, Hawthorne, CA 90250`,
   `(310) 617-9503`), no NAP variant, and `CA Lic. No 1155035`.

## Figures and claims

10. (A) Every figure flagged under item 11 that states years in business, an
    award, team size, a response time or a price is gone from the page.
11. (A) Each removal has a line in `reports/needs-from-owner.md` with the
    place, date, audit label and "restore when owner confirms".
12. (A) Permitted wording was left untouched (`Scheduled work — by
    appointment`, `Emergency line — call anytime`, `Emergency service: (310)
    617-9503`, and `24/7 response` / `Same-day and after-hours response` on
    Emergency Plumbing), and any flag on it is logged as an open flag.
13. No new figure, claim, review, award or local detail was added anywhere,
    and nothing replaced a removed figure except a confirmed fact from
    `AGENTS.md`.

## City pages (B)

14. `areas/` holds one page per city in `AGENTS.md` §2 (16), named by slug,
    plus `areas/index.html`, all written by the generator from `CITIES`.
15. `check-city-copy.cjs --root .` exits 0 at the default limits (no
    `--max-share`, `--min-unique` or `--allow-partial`).
16. Each city has a different `lead` service, taken in site order
    (`SERVICES[i]` for city *i*), and its page explains that topic in general
    terms.
17. Read each city entry against "City copy rules": the only statements about
    the city are its name and that it is on the service-area list (Hawthorne:
    that the shop is there); nothing says or implies a condition, history or
    statistic of the place. (The script cannot catch every phrasing; this
    item is read by eye.)
18. Each city page has, inside `<main>`, a `data-book` button, the phone
    link, the licence number, eight service links, four sibling links and a
    link to `areas/index.html`.
19. Every service page links to every city page, and the nav and footer of
    every public page (including `index.html`) have the "Areas" entry.
20. The home page city list links each of the 16 names to its page, and
    nothing else in that section changed.

## Hand-off

21. `reports/site-update/<label>.md` lists: files changed, each change
    against its flag, removals, and open flags with the reason for each.
22. No score, grade or "passes" statement was written by the builder, and no
    file written by the auditor was edited.
23. Nothing was pushed, deployed or committed to `main`.
