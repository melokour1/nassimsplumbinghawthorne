# seo-audit fixtures

Two tiny static sites for testing `.claude/skills/seo-audit/scripts/audit.cjs`.
The copy is test text only; it says nothing about the business beyond the NAP
that item 7 needs. `https://example.test` is a reserved test domain, not the
live site.

## Commands (from the repo root)

```
node .claude/skills/seo-audit/scripts/audit.cjs --root fixtures/seo-audit/good --label _selftest-good
node .claude/skills/seo-audit/scripts/audit.cjs --root fixtures/seo-audit/bad --label _selftest-bad
node .claude/skills/seo-audit/scripts/compare.cjs reports/seo-audit/_selftest-bad.json reports/seo-audit/_selftest-good.json
```

Delete `reports/seo-audit/_selftest*` afterwards.

## good/ — expected: exit 0, score 16/16, 5 pages audited

Public pages: `index.html`, `services/index.html`,
`services/drain-cleaning.html`, `areas/index.html`, `areas/hawthorne.html`.
Also: `admin.html` and `operator.html` (both noindex), `robots.txt`,
`sitemap.xml`, `assets/mark.svg`, `assets/site.css`, and
`tools/build-services.cjs`, a stub holding
`const SITE_URL = 'https://example.test';`.

Things it exercises on purpose: a decorative image with `alt=""` and
`aria-hidden="true"` (item 5 passes), both accepted telephone forms
(`+13106179503` on the home page, `(310) 617-9503` in the Service provider),
canonicals in the `/` and `/services/` folder form, a link with a `#contact`
fragment that exists.

## bad/ — expected: exit 1, score 2/16, 4 pages audited

Public pages: `index.html`, `services/drain-cleaning.html`,
`areas/index.html`, `areas/hawthorne.html`. Also `admin.html` without noindex
and `assets/mark.svg`. There is no `tools/build-services.cjs`, no canonical
tag, no `robots.txt` and no `sitemap.xml`, so SITE_URL is unknown.

| # | Item | Expected | Why |
| --- | --- | --- | --- |
| 1 | Unique title within length | FAIL | `index.html` and `services/drain-cleaning.html` share one title |
| 2 | Unique meta description within length | FAIL | missing on three pages; 10 characters on the service page |
| 3 | Exactly one H1 | FAIL | `index.html` has two |
| 4 | H2–H6 in order | FAIL | `index.html` goes `<h2>` then `<h4>` |
| 5 | Alt text on every image | FAIL | `index.html` image has no `alt` |
| 6 | Canonical tag | FAIL | SITE_URL unknown (no canonical anywhere) |
| 7 | Plumber schema valid and matching the NAP | FAIL | name `Nassim's Plumbing` (no LLC), telephone `+1-310-617-9503` |
| 8 | Service schema on each service page | FAIL | the service page has no JSON-LD |
| 9 | robots.txt correct | FAIL | no `robots.txt` |
| 10 | sitemap.xml lists every public page | FAIL | no `sitemap.xml`, SITE_URL unknown |
| 11 | admin.html and operator.html not indexable | FAIL | `admin.html` has no robots meta |
| 12 | Internal links between service and city pages | PASS | the service page and the city page link to each other |
| 13 | No broken internal links | FAIL | `missing-page.html` and `#nowhere` on `index.html` |
| 14 | Mobile viewport meta | FAIL | no viewport meta on any page |
| 15 | Open Graph tags | FAIL | no OG tags; SITE_URL unknown |
| 16 | Page weight within budget | PASS | everything is tiny |

Items 12 and 16 pass on purpose, to show the audit does not fail everything
on a bad site.
