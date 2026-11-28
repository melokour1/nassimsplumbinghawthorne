# SEO audit: before and after

Written by `.claude/skills/seo-apply-fixes/scripts/record.cjs`. Every status and
score below is copied from the auditor's `seo-audit` output; the builder did not
grade anything.

| | Before | After | Change |
| --- | --- | --- | --- |
| Audit file | `reports/seo-audit/before.json` | `reports/seo-audit/after.json` | |
| Audit date | 2026-11-28 | 2026-11-28 | |
| Pages checked | 22 | 39 | +17 |
| Items passed | 7 / 16 | 12 / 16 | +5 |
| Score | 7/16 | 12/16 |  |

## Per item

| # | Item | Before | After | Result | Places failing before → after |
| --- | --- | --- | --- | --- | --- |
| 1 | Unique title within length | fail | pass | fixed | 8 → 0 |
| 2 | Unique meta description within length | pass | pass | held | 0 → 0 |
| 3 | Exactly one H1 | pass | pass | held | 0 → 0 |
| 4 | H2–H6 in order | fail | pass | fixed | 22 → 0 |
| 5 | Alt text on every image | fail | pass | fixed | 1 → 0 |
| 6 | Canonical tag | fail | fail | still open | 22 → 39 |
| 7 | Plumber schema valid and matching the NAP | fail | pass | fixed | 21 → 0 |
| 8 | Service schema on each service page | pass | pass | held | 0 → 0 |
| 9 | robots.txt correct | fail | fail | still open | 1 → 1 |
| 10 | sitemap.xml lists every public page | fail | fail | still open | 1 → 1 |
| 11 | admin.html and operator.html not indexable | pass | pass | held | 0 → 0 |
| 12 | Internal links between service and city pages | fail | pass | fixed | 21 → 0 |
| 13 | No broken internal links | pass | pass | held | 0 → 0 |
| 14 | Mobile viewport meta | pass | pass | held | 0 → 0 |
| 15 | Open Graph tags | fail | fail | still open | 22 → 39 |
| 16 | Page weight within budget | pass | pass | held | 0 → 0 |

Fixed: 1, 4, 5, 7, 12. Still open: 6, 9, 10, 15. Regressed: none.

## Rounds

| Round | Audit file | Items passed | Score |
| --- | --- | --- | --- |
| before | `reports/seo-audit/before.json` | 7 / 16 | 7/16 |
| 0 | `reports/seo-audit/round-0.json` | 9 / 16 | 9/16 |
| 1 | `reports/seo-audit/round-1.json` | 12 / 16 | 12/16 |
| after | `reports/seo-audit/after.json` | 12 / 16 | 12/16 |

Best round: 1 (12 / 16).

## Open flags (after)

### 6. Canonical tag

Blocked on the owner: `SITE_URL` in `tools/build-services.cjs` is empty, so this item is left failing by rule. See `reports/needs-from-owner.md`, item 1.

- `areas/carson.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/el-segundo.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/gardena.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/harbor-city.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/hawthorne.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/hermosa-beach.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/index.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/inglewood.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/lawndale.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/lomita.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/manhattan-beach.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/marina-del-rey.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/palos-verdes.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/playa-del-rey.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/redondo-beach.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/torrance.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/westchester.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `index.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/backflow-prevention.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/bathroom-kitchen-remodeling.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/boiler-repair.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/commercial-plumbing.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/drain-cleaning.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/emergency-plumbing.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/garbage-disposal.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/gas-line-repair.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/hydro-jetting.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/index.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/repiping.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/service-agreements.html`: SITE_URL unknown — see reports/needs-from-owner.md
- … and 9 more places; see `reports/seo-audit/after.json`.

### 9. robots.txt correct

- `site`: no "Sitemap:" line

### 10. sitemap.xml lists every public page

Blocked on the owner: `SITE_URL` in `tools/build-services.cjs` is empty, so this item is left failing by rule. See `reports/needs-from-owner.md`, item 1.

- `site`: SITE_URL unknown — see reports/needs-from-owner.md
- `site`: sitemap.xml does not exist at the site root

### 15. Open Graph tags

- `areas/carson.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/el-segundo.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/gardena.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/harbor-city.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/hawthorne.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/hermosa-beach.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/index.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/inglewood.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/lawndale.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/lomita.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/manhattan-beach.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/marina-del-rey.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/palos-verdes.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/playa-del-rey.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/redondo-beach.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/torrance.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `areas/westchester.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `index.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/backflow-prevention.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/bathroom-kitchen-remodeling.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/boiler-repair.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/commercial-plumbing.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/drain-cleaning.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/emergency-plumbing.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/garbage-disposal.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/gas-line-repair.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/hydro-jetting.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/index.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/repiping.html`: SITE_URL unknown — see reports/needs-from-owner.md
- `services/service-agreements.html`: SITE_URL unknown — see reports/needs-from-owner.md
- … and 9 more places; see `reports/seo-audit/after.json`.

## seo-audit comparison

Output of `node .claude/skills/seo-audit/scripts/compare.cjs reports/seo-audit/before.json reports/seo-audit/after.json`, unedited:

## SEO audit — before / after

- Before: `before` (2026-11-28), 22 pages
- After: `regression-1` (2026-11-28), 39 pages

| # | Item | Before | After | Change |
| --- | --- | --- | --- | --- |
| 1 | Unique title within length | FAIL (8 of 22 pages) | PASS | fixed |
| 2 | Unique meta description within length | PASS | PASS | no change |
| 3 | Exactly one H1 | PASS | PASS | no change |
| 4 | H2–H6 in order | FAIL (22 of 22 pages) | PASS | fixed |
| 5 | Alt text on every image | FAIL (1 of 22 pages) | PASS | fixed |
| 6 | Canonical tag | FAIL (22 of 22 pages) | FAIL (39 of 39 pages) | no change |
| 7 | Plumber schema valid and matching the NAP | FAIL (21 of 21 pages) | PASS | fixed |
| 8 | Service schema on each service page | PASS | PASS | no change |
| 9 | robots.txt correct | FAIL (site-level) | FAIL (site-level) | no change |
| 10 | sitemap.xml lists every public page | FAIL (site-level) | FAIL (site-level) | no change |
| 11 | admin.html and operator.html not indexable | PASS | PASS | no change |
| 12 | Internal links between service and city pages | FAIL (20 of 20 pages, site-level) | PASS | fixed |
| 13 | No broken internal links | PASS | PASS | no change |
| 14 | Mobile viewport meta | PASS | PASS | no change |
| 15 | Open Graph tags | FAIL (22 of 22 pages) | FAIL (39 of 39 pages) | no change |
| 16 | Page weight within budget | PASS | PASS | no change |
| | **Score (items passing)** | **7/16** | **12/16** | +5 |
| | Average page pass rate | 59% | 84% | |
