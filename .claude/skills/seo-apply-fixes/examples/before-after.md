<!-- EXAMPLE ONLY. Sample data (4 pages, made-up statuses) showing the shape of a good
     before/after record. These are not audit results for this site; never quote these
     figures anywhere. Made with: record.cjs --before examples/before.sample.json
     --after examples/after.sample.json plus sample round-1 / round-2 files. -->

# SEO audit: before and after

Written by `.claude/skills/seo-apply-fixes/scripts/record.cjs`. Every status and
score below is copied from the auditor's `seo-audit` output; the builder did not
grade anything.

| | Before | After | Change |
| --- | --- | --- | --- |
| Audit file | `reports/seo-audit/before.json` | `reports/seo-audit/after.json` | |
| Audit date | 2026-11-28 | 2026-11-28 | |
| Pages checked | 4 | 4 | 0 |
| Items passed | 8 / 16 | 14 / 16 | +6 |
| Score | 50 | 88 | +38 |

## Per item

| # | Item | Before | After | Result | Places failing before → after |
| --- | --- | --- | --- | --- | --- |
| 1 | Unique title within length (30-60) | fail | pass | fixed | 1 → 0 |
| 2 | Unique meta description within length (70-160) | pass | pass | held | 0 → 0 |
| 3 | Exactly one H1 | pass | pass | held | 0 → 0 |
| 4 | Headings in order | pass | pass | held | 0 → 0 |
| 5 | Alt text on every image | pass | pass | held | 0 → 0 |
| 6 | Canonical tag | fail | fail | still open | 4 → 4 |
| 7 | Plumber schema valid, NAP character for character | fail | pass | fixed | 1 → 0 |
| 8 | Service schema on each service page | pass | pass | held | 0 → 0 |
| 9 | robots.txt correct | fail | pass | fixed | 1 → 0 |
| 10 | sitemap.xml lists every public page | fail | fail | still open | 1 → 1 |
| 11 | admin.html and operator.html not indexable | pass | pass | held | 0 → 0 |
| 12 | Internal links between service and city pages | fail | pass | fixed | 2 → 0 |
| 13 | No broken internal links | pass | pass | held | 0 → 0 |
| 14 | Mobile viewport | pass | pass | held | 0 → 0 |
| 15 | Open Graph tags | fail | pass | fixed | 1 → 0 |
| 16 | Page weight within budget | fail | pass | fixed | 1 → 0 |

Fixed: 1, 7, 9, 12, 15, 16. Still open: 6, 10. Regressed: none.

## Rounds

| Round | Audit file | Items passed | Score |
| --- | --- | --- | --- |
| before | `reports/seo-audit/before.json` | 8 / 16 | 50 |
| 1 | `reports/seo-audit/round-1.json` | 13 / 16 | 81 |
| 2 | `reports/seo-audit/round-2.json` | 14 / 16 | 88 |
| after | `reports/seo-audit/after.json` | 14 / 16 | 88 |

Best round: 2 (14 / 16).

## Open flags (after)

### 6. Canonical tag

Blocked on the owner: `SITE_URL` in `tools/build-services.cjs` is empty, so this item is left failing by rule. See `reports/needs-from-owner.md`, item 1.

- `index.html`: no rel=canonical link
- `services/index.html`: no rel=canonical link
- `services/drain-cleaning.html`: no rel=canonical link
- `areas/hawthorne.html`: no rel=canonical link

### 10. sitemap.xml lists every public page

Blocked on the owner: `SITE_URL` in `tools/build-services.cjs` is empty, so this item is left failing by rule. See `reports/needs-from-owner.md`, item 1.

- `site`: sitemap.xml not found

## seo-audit comparison

Not included: seo-audit compare.cjs not found. The per-item table above was built directly from the two audit files.
