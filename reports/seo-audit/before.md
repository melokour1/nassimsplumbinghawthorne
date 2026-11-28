# SEO audit — before

- Date: 2026-11-28
- Root: `.`
- SITE_URL: unknown (not found)
- Public pages audited: 22
- **Score: 7/16 items pass** (an item passes only if it passes on every page it applies to)
- Average page pass rate: 59%

## Checklist

| # | Item | Result | Pages failing |
| --- | --- | --- | --- |
| 1 | Unique title within length | FAIL | 8 of 22 |
| 2 | Unique meta description within length | PASS | 0 of 22 |
| 3 | Exactly one H1 | PASS | 0 of 22 |
| 4 | H2–H6 in order | FAIL | 22 of 22 |
| 5 | Alt text on every image | FAIL | 1 of 22 |
| 6 | Canonical tag | FAIL | 22 of 22 |
| 7 | Plumber schema valid and matching the NAP | FAIL | 21 of 21 |
| 8 | Service schema on each service page | PASS | 0 of 20 |
| 9 | robots.txt correct | FAIL | site-level |
| 10 | sitemap.xml lists every public page | FAIL | site-level |
| 11 | admin.html and operator.html not indexable | PASS | site-level |
| 12 | Internal links between service and city pages | FAIL | 20 of 20 + site-level |
| 13 | No broken internal links | PASS | 0 of 22 |
| 14 | Mobile viewport meta | PASS | 0 of 22 |
| 15 | Open Graph tags | FAIL | 22 of 22 |
| 16 | Page weight within budget | PASS | 0 of 22 |

## Site-level items

- **9 robots.txt correct** — FAIL
  - robots.txt does not exist at the site root
- **10 sitemap.xml lists every public page** — FAIL
  - SITE_URL unknown — see reports/needs-from-owner.md
  - sitemap.xml does not exist at the site root
- **11 admin.html and operator.html not indexable** — PASS
- **12 Internal links between service and city pages** — FAIL
  - no city pages exist at areas/<city-slug>.html
  - areas/index.html does not exist

## Pages

| Page | Pass rate | Failed items | HTML | Local assets |
| --- | --- | --- | --- | --- |
| `index.html` | 45% (5/11) | 1, 4, 5, 6, 7, 15 | 58.7 KB | 465.6 KB |
| `services/backflow-prevention.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/bathroom-kitchen-remodeling.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.7 KB | 465.6 KB |
| `services/boiler-repair.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/commercial-plumbing.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.5 KB | 465.6 KB |
| `services/drain-cleaning.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.5 KB | 465.6 KB |
| `services/emergency-plumbing.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.5 KB | 465.6 KB |
| `services/garbage-disposal.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/gas-line-repair.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.5 KB | 465.6 KB |
| `services/hydro-jetting.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/index.html` | 70% (7/10) | 4, 6, 15 | 19.0 KB | 465.6 KB |
| `services/repiping.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.4 KB | 465.6 KB |
| `services/service-agreements.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.5 KB | 465.6 KB |
| `services/sewer-line-repair.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.8 KB | 465.6 KB |
| `services/shower-installation.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/slab-leak-repair.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/tankless-water-heaters.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.7 KB | 465.6 KB |
| `services/toilet-repair.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/water-filtration.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.4 KB | 465.6 KB |
| `services/water-heaters.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/water-leak-detection.html` | 54% (7/13) | 1, 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |
| `services/water-softeners.html` | 62% (8/13) | 4, 6, 7, 12, 15 | 19.6 KB | 465.6 KB |

## Flags by page

### `index.html`

- **1 Unique title within length** — title is 69 characters (allowed 30–60): "Nassim’s Plumbing — South Bay Plumber | Quality Work. Honest Service."
- **4 H2–H6 in order** — heading 19 is <h4> directly after <h2> (skips <h3>)
- **5 Alt text on every image** — <img src="assets/mark.png"> has empty alt without aria-hidden="true" or role="presentation"
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/backflow-prevention.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/bathroom-kitchen-remodeling.html`

- **1 Unique title within length** — title is 70 characters (allowed 30–60): "Bathroom & Kitchen Remodeling in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/boiler-repair.html`

- **1 Unique title within length** — title is 64 characters (allowed 30–60): "Boiler Repair & Install in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/commercial-plumbing.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/drain-cleaning.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/emergency-plumbing.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/garbage-disposal.html`

- **1 Unique title within length** — title is 70 characters (allowed 30–60): "Garbage Disposal Installation in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/gas-line-repair.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/hydro-jetting.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/index.html`

- **4 H2–H6 in order** — heading 2 is <h3> directly after <h1> (skips <h2>)
- **4 H2–H6 in order** — heading 23 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **15 Open Graph tags** — missing og:title
- **15 Open Graph tags** — missing og:description
- **15 Open Graph tags** — missing og:type
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/repiping.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/service-agreements.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/sewer-line-repair.html`

- **1 Unique title within length** — title is 72 characters (allowed 30–60): "Sewer Line Repair & Replacement in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/shower-installation.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/slab-leak-repair.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/tankless-water-heaters.html`

- **1 Unique title within length** — title is 63 characters (allowed 30–60): "Tankless Water Heaters in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/toilet-repair.html`

- **1 Unique title within length** — title is 69 characters (allowed 30–60): "Toilet Repair & Installation in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-filtration.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-heaters.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-leak-detection.html`

- **1 Unique title within length** — title is 61 characters (allowed 30–60): "Water Leak Detection in the South Bay, CA | Nassim’s Plumbing"
- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

### `services/water-softeners.html`

- **4 H2–H6 in order** — heading 12 is <h4> directly after <h2> (skips <h3>)
- **6 Canonical tag** — SITE_URL unknown — see reports/needs-from-owner.md
- **7 Plumber schema valid and matching the NAP** — Plumber telephone is "+1-310-617-9503", must be "+13106179503" or "(310) 617-9503"
- **12 Internal links between service and city pages** — service page links to no city page (areas/<city-slug>.html)
- **15 Open Graph tags** — missing og:image
- **15 Open Graph tags** — SITE_URL unknown — see reports/needs-from-owner.md

## Heaviest files (item 16)

Budget: HTML ≤ 100.0 KB per page; local assets referenced by a page ≤ 1536.0 KB in total.

| File | Size |
| --- | --- |
| `assets/logo.png` | 306.3 KB |
| `assets/mark.png` | 81.7 KB |
| `index.html` | 58.7 KB |
| `assets/chat.js` | 26.4 KB |
| `services/sewer-line-repair.html` | 19.8 KB |
