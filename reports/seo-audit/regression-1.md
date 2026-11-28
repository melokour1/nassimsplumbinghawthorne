# SEO audit — regression-1

- Date: 2026-11-28
- Root: `.`
- SITE_URL: unknown (tools/build-services.cjs)
- Public pages audited: 39
- **Score: 12/16 items pass** (an item passes only if it passes on every page it applies to)
- Average page pass rate: 84%

## Checklist

| # | Item | Result | Pages failing |
| --- | --- | --- | --- |
| 1 | Unique title within length | PASS | 0 of 39 |
| 2 | Unique meta description within length | PASS | 0 of 39 |
| 3 | Exactly one H1 | PASS | 0 of 39 |
| 4 | H2–H6 in order | PASS | 0 of 39 |
| 5 | Alt text on every image | PASS | 0 of 39 |
| 6 | Canonical tag | FAIL | 39 of 39 |
| 7 | Plumber schema valid and matching the NAP | PASS | 0 of 37 |
| 8 | Service schema on each service page | PASS | 0 of 20 |
| 9 | robots.txt correct | FAIL | site-level |
| 10 | sitemap.xml lists every public page | FAIL | site-level |
| 11 | admin.html and operator.html not indexable | PASS | site-level |
| 12 | Internal links between service and city pages | PASS | 0 of 36 |
| 13 | No broken internal links | PASS | 0 of 39 |
| 14 | Mobile viewport meta | PASS | 0 of 39 |
| 15 | Open Graph tags | FAIL | 39 of 39 |
| 16 | Page weight within budget | PASS | 0 of 39 |

## Site-level items

- **9 robots.txt correct** — FAIL
  - no "Sitemap:" line
- **10 sitemap.xml lists every public page** — FAIL
  - SITE_URL unknown — see reports/needs-from-owner.md
  - sitemap.xml does not exist at the site root
- **11 admin.html and operator.html not indexable** — PASS
- **12 Internal links between service and city pages** — PASS

## Pages

| Page | Pass rate | Failed items | HTML | Local assets |
| --- | --- | --- | --- | --- |
| `areas/carson.html` | 83% (10/12) | 6, 15 | 22.5 KB | 465.7 KB |
| `areas/el-segundo.html` | 83% (10/12) | 6, 15 | 22.2 KB | 465.7 KB |
| `areas/gardena.html` | 83% (10/12) | 6, 15 | 22.1 KB | 465.7 KB |
| `areas/harbor-city.html` | 83% (10/12) | 6, 15 | 22.3 KB | 465.7 KB |
| `areas/hawthorne.html` | 83% (10/12) | 6, 15 | 21.6 KB | 465.7 KB |
| `areas/hermosa-beach.html` | 83% (10/12) | 6, 15 | 22.4 KB | 465.7 KB |
| `areas/index.html` | 80% (8/10) | 6, 15 | 17.4 KB | 465.7 KB |
| `areas/inglewood.html` | 83% (10/12) | 6, 15 | 21.9 KB | 465.7 KB |
| `areas/lawndale.html` | 83% (10/12) | 6, 15 | 22.2 KB | 465.7 KB |
| `areas/lomita.html` | 83% (10/12) | 6, 15 | 21.9 KB | 465.7 KB |
| `areas/manhattan-beach.html` | 83% (10/12) | 6, 15 | 22.1 KB | 465.7 KB |
| `areas/marina-del-rey.html` | 83% (10/12) | 6, 15 | 22.2 KB | 465.7 KB |
| `areas/palos-verdes.html` | 83% (10/12) | 6, 15 | 22.1 KB | 465.7 KB |
| `areas/playa-del-rey.html` | 83% (10/12) | 6, 15 | 22.1 KB | 465.7 KB |
| `areas/redondo-beach.html` | 83% (10/12) | 6, 15 | 22.1 KB | 465.7 KB |
| `areas/torrance.html` | 83% (10/12) | 6, 15 | 22.3 KB | 465.7 KB |
| `areas/westchester.html` | 83% (10/12) | 6, 15 | 22.2 KB | 465.7 KB |
| `index.html` | 82% (9/11) | 6, 15 | 59.9 KB | 465.7 KB |
| `services/backflow-prevention.html` | 85% (11/13) | 6, 15 | 24.8 KB | 465.7 KB |
| `services/bathroom-kitchen-remodeling.html` | 85% (11/13) | 6, 15 | 25.0 KB | 465.7 KB |
| `services/boiler-repair.html` | 85% (11/13) | 6, 15 | 24.8 KB | 465.7 KB |
| `services/commercial-plumbing.html` | 85% (11/13) | 6, 15 | 24.8 KB | 465.7 KB |
| `services/drain-cleaning.html` | 85% (11/13) | 6, 15 | 24.6 KB | 465.7 KB |
| `services/emergency-plumbing.html` | 85% (11/13) | 6, 15 | 24.7 KB | 465.7 KB |
| `services/garbage-disposal.html` | 85% (11/13) | 6, 15 | 24.8 KB | 465.7 KB |
| `services/gas-line-repair.html` | 85% (11/13) | 6, 15 | 24.4 KB | 465.7 KB |
| `services/hydro-jetting.html` | 85% (11/13) | 6, 15 | 24.7 KB | 465.7 KB |
| `services/index.html` | 80% (8/10) | 6, 15 | 19.8 KB | 465.7 KB |
| `services/repiping.html` | 85% (11/13) | 6, 15 | 24.4 KB | 465.7 KB |
| `services/service-agreements.html` | 85% (11/13) | 6, 15 | 24.6 KB | 465.7 KB |
| `services/sewer-line-repair.html` | 85% (11/13) | 6, 15 | 25.1 KB | 465.7 KB |
| `services/shower-installation.html` | 85% (11/13) | 6, 15 | 24.9 KB | 465.7 KB |
| `services/slab-leak-repair.html` | 85% (11/13) | 6, 15 | 24.6 KB | 465.7 KB |
| `services/tankless-water-heaters.html` | 85% (11/13) | 6, 15 | 24.9 KB | 465.7 KB |
| `services/toilet-repair.html` | 85% (11/13) | 6, 15 | 24.7 KB | 465.7 KB |
| `services/water-filtration.html` | 85% (11/13) | 6, 15 | 24.6 KB | 465.7 KB |
| `services/water-heaters.html` | 85% (11/13) | 6, 15 | 27.1 KB | 465.7 KB |
| `services/water-leak-detection.html` | 85% (11/13) | 6, 15 | 24.7 KB | 465.7 KB |
| `services/water-softeners.html` | 85% (11/13) | 6, 15 | 24.6 KB | 465.7 KB |

## Flags by page

### `areas/carson.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/el-segundo.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/gardena.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/harbor-city.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/hawthorne.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/hermosa-beach.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/index.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/inglewood.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/lawndale.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/lomita.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/manhattan-beach.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/marina-del-rey.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/palos-verdes.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/playa-del-rey.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/redondo-beach.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/torrance.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `areas/westchester.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `index.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/backflow-prevention.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/bathroom-kitchen-remodeling.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/boiler-repair.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/commercial-plumbing.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/drain-cleaning.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/emergency-plumbing.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/garbage-disposal.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/gas-line-repair.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/hydro-jetting.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/index.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/repiping.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/service-agreements.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/sewer-line-repair.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/shower-installation.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/slab-leak-repair.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/tankless-water-heaters.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/toilet-repair.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-filtration.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-heaters.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-leak-detection.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-softeners.html`

- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

## Heaviest files (item 16)

Budget: HTML ≤ 100.0 KB per page; local assets referenced by a page ≤ 1536.0 KB in total.

| File | Size |
| --- | --- |
| `assets/logo.png` | 306.3 KB |
| `assets/mark.png` | 81.7 KB |
| `index.html` | 59.9 KB |
| `services/water-heaters.html` | 27.1 KB |
| `assets/chat.js` | 26.4 KB |
