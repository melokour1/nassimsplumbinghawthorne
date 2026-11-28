# Design audit: before

Date 2026-11-28 · 22 page(s) · widths 1440 and 390 px · checklist `.claude/skills/design-audit/checklist.md`

**Score: 7/11 items pass on every page at both widths.** Average page: 71% of items.

| # | Item | Result | Pages failing |
| --- | --- | --- | --- |
| 1 | Colours match the brief tokens | PASS | 0 |
| 2 | Fraunces headings and Inter body, per the type scale | PASS | 0 |
| 3 | Contrast meets WCAG AA | FAIL | 22 of 22 |
| 4 | No clipped or overflowing text | PASS | 0 |
| 5 | Logo per the brief | PASS | 0 |
| 6 | Consistent spacing | PASS | 0 |
| 7 | One clear call to action above the fold | FAIL | 21 of 22 |
| 8 | Phone shown as (310) 617-9503 and linked to tel:+13106179503 | FAIL | 20 of 22 |
| 9 | Licence number shown as CA Lic. No 1155035 | PASS | 0 |
| 10 | No placeholder text | PASS | 0 |
| 11 | No invented figures | FAIL | 7 of 22 |

| Page | Items passed | Failed items |
| --- | --- | --- |
| index.html | 9/11 (82%) | 3, 11 |
| services/backflow-prevention.html | 8/11 (73%) | 3, 7, 8 |
| services/bathroom-kitchen-remodeling.html | 8/11 (73%) | 3, 7, 8 |
| services/boiler-repair.html | 8/11 (73%) | 3, 7, 8 |
| services/commercial-plumbing.html | 8/11 (73%) | 3, 7, 8 |
| services/drain-cleaning.html | 8/11 (73%) | 3, 7, 8 |
| services/emergency-plumbing.html | 7/11 (64%) | 3, 7, 8, 11 |
| services/garbage-disposal.html | 8/11 (73%) | 3, 7, 8 |
| services/gas-line-repair.html | 7/11 (64%) | 3, 7, 8, 11 |
| services/hydro-jetting.html | 8/11 (73%) | 3, 7, 8 |
| services/index.html | 9/11 (82%) | 3, 7 |
| services/repiping.html | 8/11 (73%) | 3, 7, 8 |
| services/service-agreements.html | 8/11 (73%) | 3, 7, 8 |
| services/sewer-line-repair.html | 7/11 (64%) | 3, 7, 8, 11 |
| services/shower-installation.html | 8/11 (73%) | 3, 7, 8 |
| services/slab-leak-repair.html | 7/11 (64%) | 3, 7, 8, 11 |
| services/tankless-water-heaters.html | 8/11 (73%) | 3, 7, 8 |
| services/toilet-repair.html | 8/11 (73%) | 3, 7, 8 |
| services/water-filtration.html | 8/11 (73%) | 3, 7, 8 |
| services/water-heaters.html | 7/11 (64%) | 3, 7, 8, 11 |
| services/water-leak-detection.html | 7/11 (64%) | 3, 7, 8, 11 |
| services/water-softeners.html | 8/11 (73%) | 3, 7, 8 |

## Flags

### index.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**11. No invented figures**

- [1440, 390] percentage figure "100%" in page text: "100%" — `div.stats.in > div.stat > b`
- [1440, 390] years in business figure "15 Years on the tools" in page text: "15 Years on the tools" — `div.wrap > div.stats.in > div.stat`
- [1440, 390] response time figure "24 Hour" in page text: "24 Hour emergency line" — `div.wrap > div.stats.in > div.stat`

### services/backflow-prevention.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/bathroom-kitchen-remodeling.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/boiler-repair.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/commercial-plumbing.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/drain-cleaning.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/emergency-plumbing.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

**11. No invented figures**

- [1440, 390] response time figure "24/7" in <meta og:description>: "24/7 response - across the South Bay, Los Angeles County. CA Lic. No …"

### services/garbage-disposal.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/gas-line-repair.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

**11. No invented figures**

- [1440, 390] response time figure "24/7" in page text: "24/7 response" — `div.rel-grid.in > a.rel > span`

### services/hydro-jetting.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/index.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px): "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [1440] 2 competing primary calls to action in the first viewport: "BOOK ONLINE" (book), "CALL (310) 617-9503" (call) — `header#nav > div.nav-actions > button.nav-book`

### services/repiping.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/service-agreements.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/sewer-line-repair.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

**11. No invented figures**

- [1440, 390] response time figure "24/7" in page text: "24/7 response" — `div.rel-grid.in > a.rel > span`

### services/shower-installation.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/slab-leak-repair.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

**11. No invented figures**

- [1440, 390] response time figure "24/7" in page text: "24/7 response" — `div.rel-grid.in > a.rel > span`

### services/tankless-water-heaters.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/toilet-repair.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/water-filtration.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

### services/water-heaters.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

**11. No invented figures**

- [1440, 390] response time figure "24/7" in page text: "24/7 response" — `div.rel-grid.in > a.rel > span`

### services/water-leak-detection.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

**11. No invented figures**

- [1440, 390] response time figure "24/7" in page text: "24/7 response" — `div.rel-grid.in > a.rel > span`

### services/water-softeners.html

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 2.40:1, needs 4.5:1 (#8ea3c4 at 45% on #050d1c, 11px) ×2: "/" — `div.in > div.crumbs > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "© Nassim’s Plumbing LLC. All rights res…" — `div.wrap > div.foot-bottom > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "2026" — `div.foot-bottom > span > span`
- [1440, 390] contrast 4.12:1, needs 4.5:1 (#8ea3c4 at 70% on #081426, 12px): "CA Lic. No 1155035 · Quality Work. Hone…" — `div.wrap > div.foot-bottom > span.lic`

**7. One clear call to action above the fold**

- [390] 2 competing primary calls to action in the first viewport: "SCHEDULE SERVICE" (book), "CALL" (call) — `div.in > div.cta > button.btn.btn-solid`

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] "(310) 617-9503" is shown but not a link; must link to tel:+13106179503: "Call (310) 617-9503" — `div.two-col > div.callout.in > button.btn`

## Notes (not flags)

- index.html, item 3 [1440]: 14 text element(s) not measurable (over canvas ×14): neither passed nor failed
- index.html, item 3 [390]: 5 text element(s) not measurable (over canvas ×5): neither passed nor failed
- services/backflow-prevention.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/bathroom-kitchen-remodeling.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/boiler-repair.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/commercial-plumbing.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/drain-cleaning.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/emergency-plumbing.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/garbage-disposal.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/gas-line-repair.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/hydro-jetting.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/index.html, item 3 [1440, 390]: 1 text element(s) not measurable (over canvas ×1): neither passed nor failed
- services/repiping.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/service-agreements.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/sewer-line-repair.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/shower-installation.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/slab-leak-repair.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/tankless-water-heaters.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/toilet-repair.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/water-filtration.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/water-heaters.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/water-leak-detection.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed
- services/water-softeners.html, item 3 [1440, 390]: 2 text element(s) not measurable (over svg ×1, over canvas ×1): neither passed nor failed

Screenshots: `reports/screenshots/before/` (one full-page PNG per page per width, not versioned).
