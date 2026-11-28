# SEO audit — good-fixture

- Date: 2026-11-28
- Root: `fixtures/seo-audit/good`
- SITE_URL: `https://example.test` (from tools/build-services.cjs)
- Public pages audited: 5
- **Score: 16/16 items pass** (an item passes only if it passes on every page it applies to)
- Average page pass rate: 100%

## Checklist

| # | Item | Result | Pages failing |
| --- | --- | --- | --- |
| 1 | Unique title within length | PASS | 0 of 5 |
| 2 | Unique meta description within length | PASS | 0 of 5 |
| 3 | Exactly one H1 | PASS | 0 of 5 |
| 4 | H2–H6 in order | PASS | 0 of 5 |
| 5 | Alt text on every image | PASS | 0 of 5 |
| 6 | Canonical tag | PASS | 0 of 5 |
| 7 | Plumber schema valid and matching the NAP | PASS | 0 of 2 |
| 8 | Service schema on each service page | PASS | 0 of 1 |
| 9 | robots.txt correct | PASS | site-level |
| 10 | sitemap.xml lists every public page | PASS | site-level |
| 11 | admin.html and operator.html not indexable | PASS | site-level |
| 12 | Internal links between service and city pages | PASS | 0 of 2 |
| 13 | No broken internal links | PASS | 0 of 5 |
| 14 | Mobile viewport meta | PASS | 0 of 5 |
| 15 | Open Graph tags | PASS | 0 of 5 |
| 16 | Page weight within budget | PASS | 0 of 5 |

## Site-level items

- **9 robots.txt correct** — PASS
- **10 sitemap.xml lists every public page** — PASS
- **11 admin.html and operator.html not indexable** — PASS
- **12 Internal links between service and city pages** — PASS

## Pages

| Page | Pass rate | Failed items | HTML | Local assets |
| --- | --- | --- | --- | --- |
| `areas/hawthorne.html` | 100% (11/11) | none | 1.6 KB | 0.2 KB |
| `areas/index.html` | 100% (10/10) | none | 1.5 KB | 0.2 KB |
| `index.html` | 100% (11/11) | none | 2.0 KB | 0.2 KB |
| `services/drain-cleaning.html` | 100% (13/13) | none | 2.2 KB | 0.2 KB |
| `services/index.html` | 100% (10/10) | none | 1.6 KB | 0.2 KB |

## Flags by page

No page-level flags.

## Heaviest files (item 16)

Budget: HTML ≤ 100.0 KB per page; local assets referenced by a page ≤ 1536.0 KB in total.

| File | Size |
| --- | --- |
| `services/drain-cleaning.html` | 2.2 KB |
| `index.html` | 2.0 KB |
| `areas/hawthorne.html` | 1.6 KB |
| `services/index.html` | 1.6 KB |
| `areas/index.html` | 1.5 KB |
