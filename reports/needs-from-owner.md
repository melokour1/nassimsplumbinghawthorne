# Needs from the owner

Priority order. Each item: what is missing, the rule applied in the meantime,
and what your answer unlocks. Nothing here blocked the run.

## 1. Live site URL (the public address of the website)

- RESOLVED 2026-11-28: `https://www.nassimsplumbing.com`, read from the
  Domains page of the owner's Vercel project. `SITE_URL` is set and the site
  was rebuilt: canonical tags, `sitemap.xml`, the sitemap line in
  `robots.txt`, `og:url`, absolute `og:image` and `url` in the Plumber schema
  are in place.
- The website field in the ten directory listings in `citations/final/` is
  filled in with the same address.

## 2. Existing claims on the site that are not confirmed

These were already on the site before this run. They were not removed unless
an audit checklist item required it; none was repeated in new copy, schema or
listings. Please confirm each as true (and how you would like it worded) or
tell us to remove it.

| # | Claim on the site | Where | Unlocks if confirmed |
| --- | --- | --- | --- |
| 2a | "15 — Years on the tools" (counter) | was `index.html` stats row (home page, first counter). **Removed 2026-11-28 by site-update** (design-audit `before`, item 11: years in business). The slot now shows "20 — Plumbing services", a count of the service pages in this repo. **Restore when owner confirms** the number of years in business. | years in business in pages, schema `foundingDate`, listings |
| 2b | "24 — Hour emergency line" (counter), "24/7 response", "Emergency line — call anytime", "Same-day and after-hours response" | `index.html:233,150,346`; `tools/build-services.cjs:48,55,292,436` | stating 24/7 emergency availability in schema hours and in listings |
| 2c | "100% — Licensed & insured" (counter) and "Insured" in the hero, footer badges and chat | Counter: was `index.html` stats row (home page, last counter). **Removed 2026-11-28 by site-update** (design-audit `before`, item 11: percentage with no source). The slot now shows "16 — South Bay cities covered", a count of the site's own city list. **Restore when owner confirms** insurance, and without the percentage. The "Insured" wording elsewhere was not flagged and is unchanged: home hero and footer in `index.html`; footer in `tools/build-services.cjs` (`footer()`); chat | "insured" in listings and schema |
| 2d | "No trip charge for a quote in the service area" | `index.html:278`; `tools/build-services.cjs:647,697` | stating free estimates in listings |
| 2e | "Flat quotes before we touch a wrench", "Flat quote", "honest pricing, every single time" | `index.html:112-113,219-220,297`; `tools/build-services.cjs:406,666` | pricing approach in listings |
| 2f | "a same-week slot is usually there for the asking" | `index.html:248` | scheduling claims |
| 2g | "pass inspection the first time and stay quiet for decades" | `index.html:108` | keep or reword |
| 2h | "Slab leaks are common in this part of the South Bay because of the age of the copper and the soil" | `tools/build-services.cjs:112` | keep, or give a source |

- CONFIRMED by the owner on 2026-11-28 as true and to stay as worded: 2b
  ("24/7 response", "Emergency line — call anytime"), the "Insured" wording
  in 2c, 2d ("No trip charge"), 2e ("Flat quote") and 2f ("same-week slot").
- Still open: 2a (years in business), the removed "100%" counter in 2c, 2g
  and 2h. Rule applied to these: never stated in anything new.

## 3. Cities served — confirm the list

- Found in the repo, so the fallback list was not used. Source:
  `index.html:259-264` ("Cities we cover"): Torrance, Inglewood, Gardena, El
  Segundo, Lawndale, Hawthorne, Manhattan Beach, Redondo Beach, Hermosa Beach,
  Westchester, Playa del Rey, Carson, Lomita, Harbor City, Palos Verdes, Marina
  del Rey.
- Missing: your confirmation that all 16 are right, and what "Palos Verdes"
  means (Palos Verdes Estates, Rancho Palos Verdes, or the whole peninsula).
- Rule applied: used the 16 names exactly as the site lists them.
- Unlocks: final per-city service-area pages and the service-area field in
  listings.

## 4. Business hours

- Missing: opening days and times. The site only says "Scheduled work — by
  appointment" and "Emergency line — call anytime".
- Rule applied: no hours in schema; listings use those two lines where free
  text is allowed, otherwise hours are logged as unknown. "Open 24 hours" was
  never selected.
- Unlocks: `openingHoursSpecification` in the schema and the hours field in
  every directory listing.

## 5. Contact email

- Missing: no email address is on the site.
- Rule applied: email omitted everywhere; logged as unknown in listing drafts.
- Unlocks: the email field in directory listings and schema.

## 6. Google Business Profile and existing listings

- Missing: whether a Google Business Profile, Yelp page or any other listing
  already exists, and their links.
- Rule applied: no links to any profile; no `sameAs` in schema; listings
  written as new drafts.
- Unlocks: `sameAs` links in schema, a "find us on Google" link, updating
  existing listings instead of creating duplicates.

## 7. Reviews and testimonials

- Missing: any real customer reviews you are happy to have quoted, with
  permission.
- Rule applied: none written, quoted or implied; no review schema.
- Unlocks: a testimonials section. (Review schema stays off regardless unless
  you ask for it.)

## 8. Years in business, awards, team size, response times, prices

- Missing: all of them.
- Rule applied: never stated anywhere new.
- Unlocks: stating them in pages and listings, each only as you confirm it.
