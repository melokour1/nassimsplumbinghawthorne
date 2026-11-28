# seo-apply-fixes: build checklist

The builder verifies each item before handing over to the auditor. Each is
pass or fail. This is build-side completeness, not a grade: the score comes
only from the auditor's `seo-audit` run.

## Scope

1. An audit JSON in `reports/seo-audit/` was read before any edit, and
   `reports/seo-audit/before.json` exists and was not overwritten this run.
2. Every edit maps to an entry with `status: fail` in that audit; no passing
   item and no unflagged page was changed.
3. `git status --short` shows no change under `api/`, `supabase/`,
   `assets/booking.js`, `assets/chat.js` or `vercel.json`.
4. `admin.html` and `operator.html` are unchanged, or the only change is the
   robots `noindex` meta tag; both contain `noindex`.
5. The Three.js hero code and the hero `<h1>` in `index.html` are byte-for-byte
   unchanged (`git diff index.html` shows no hunk from the `three.min.js`
   script tag onward except pasted partials at the end of the file).

## Generator ownership

6. No file under `services/` or `areas/` was hand-edited: running
   `node tools/build-services.cjs` (and the city-page generator, if separate)
   again leaves `git status` unchanged.
7. Every changed `tools/*-root.html` partial has been pasted over its block in
   `index.html`, and nothing else in `index.html` was replaced by a paste.
8. `robots.txt` is written by the generator, not by hand, and contains
   `Disallow: /admin.html`, `Disallow: /operator.html` and `Disallow: /api/`.

## SITE_URL

9. `tools/build-services.cjs` declares `SITE_URL` exactly once, near the top,
   as `''` or as an `https://host` the owner supplied; no other file declares
   a site URL.
10. With `SITE_URL` empty: no page has a canonical tag or `og:url`, no
    `og:image` is absolute, `sitemap.xml` does not exist, and `robots.txt` has
    no `Sitemap:` line.
11. With `SITE_URL` set: every public page has a canonical and `og:url` on
    that host, `sitemap.xml` lists every public page and neither `admin.html`
    nor `operator.html`, and `robots.txt` ends with the `Sitemap:` line.
12. No `vercel.app` address, placeholder domain or guessed URL appears in any
    file (`grep -ri "vercel.app\|example.com" --include=*.html --include=*.xml --include=*.txt .`
    outside `node_modules/` and the skills' own docs returns nothing).
13. `index.html` has exactly one `<!-- seo:head:start -->` / `<!-- seo:head:end -->`
    pair inside `<head>`, and
    `node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root . --check`
    exits 0 ("in sync").
14. "Live site URL" is the first item in `reports/needs-from-owner.md` and
    says what it unlocks.

## Content rules

15. Every JSON-LD block parses as JSON (each `<script type="application/ld+json">`
    body through `JSON.parse`).
16. Every JSON-LD `telephone` is exactly `+13106179503`; `name` is
    `Nassim's Plumbing LLC`; the address parts match `AGENTS.md` section 1
    character for character, including `#B`.
17. No JSON-LD contains `aggregateRating`, `review`, `openingHours`,
    `openingHoursSpecification`, `sameAs`, `email`, `foundingDate` or a price.
18. Every schema value is visible on the page that carries it.
19. Every new or changed title is 30 to 60 characters and every new or changed
    meta description is 70 to 160 characters (decoded text), and no two public
    pages share a title or a description.
20. New titles and descriptions use the `AGENTS.md` keyword pattern once, read
    as a sentence, and contain none of the unverified claims in `AGENTS.md`
    section 4 and nothing from its "never state" list.
21. Every city named in a new link, title or description is in the `AGENTS.md`
    city list, spelled as listed, and every new internal link points to a file
    that exists.
22. `assets/logo.png` is unchanged, or it was re-encoded with proof that it
    looks the same at the rendered sizes in `brief/design-brief.md`; otherwise
    item 16 of the audit is logged as open.

## Loop and record

23. The audit for each round was run by the auditor, labelled `round-<n>`, and
    no more than 4 rounds were run.
24. The kept version is the best round: no later round that scored lower was
    left in the working tree.
25. `reports/seo-audit/after.json` exists and
    `reports/seo-audit/before-after.md` was written by `record.cjs` after it
    (score before, score after, per-item table, open flags).
26. Every item still failing in `after.json` is listed as an open flag, with
    its reason, in `reports/PROGRESS.md`.
27. No figure in `reports/PROGRESS.md` or the hand-back differs from
    `before-after.md`.
