# Design audit: bad-fixture

Date 2026-11-28 · 2 page(s) · widths 1440 and 390 px · checklist `.claude/skills/design-audit/checklist.md`

**Score: 0/11 items pass on every page at both widths.** Average page: 0% of items.

| # | Item | Result | Pages failing |
| --- | --- | --- | --- |
| 1 | Colours match the brief tokens | FAIL | 2 of 2 |
| 2 | Fraunces headings and Inter body, per the type scale | FAIL | 2 of 2 |
| 3 | Contrast meets WCAG AA | FAIL | 2 of 2 |
| 4 | No clipped or overflowing text | FAIL | 2 of 2 |
| 5 | Logo per the brief | FAIL | 2 of 2 |
| 6 | Consistent spacing | FAIL | 2 of 2 |
| 7 | One clear call to action above the fold | FAIL | 2 of 2 |
| 8 | Phone shown as (310) 617-9503 and linked to tel:+13106179503 | FAIL | 2 of 2 |
| 9 | Licence number shown as CA Lic. No 1155035 | FAIL | 2 of 2 |
| 10 | No placeholder text | FAIL | 2 of 2 |
| 11 | No invented figures | FAIL | 2 of 2 |

| Page | Items passed | Failed items |
| --- | --- | --- |
| index.html | 0/11 (0%) | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 |
| services/drain-cleaning.html | 0/11 (0%) | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 |

## Flags

### index.html

**1. Colours match the brief tokens**

- [1440, 390] colour #ffffff is not in the brief (text ×1) — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] colour #ff3366 is not in the brief (background ×1) — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] colour #00ff00 is not in the brief (border ×4) — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] colour #777777 is not in the brief (text ×1) — `section.sec > div.wrap.tight > div.muted`
- [1440, 390] colour #888888 is not in the brief (background ×1) — `section.sec > div.wrap.tight > div.muted`

**2. Fraunces headings and Inter body, per the type scale**

- [1440, 390] heading text is set in "Arial", brief says Fraunces: "25 years of experience" — `div.sec-head > div > h2.sans`
- [1440, 390] body text is set in "Courier New", brief says Inter: "Award-winning team of 12 plumbers. Rate…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440] type scale "sectionH2" (.sec-head h2): size 33px, scale says 54px; weight 400, scale says 600: "25 years of experience" — `div.sec-head > div > h2.sans`
- [390] type scale "sectionH2" (.sec-head h2): size 33px, scale says 30px; weight 400, scale says 600: "25 years of experience" — `div.sec-head > div > h2.sans`

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 3.55:1, needs 4.5:1 (#ffffff on #ff3366, 16px): "Limited offer: 20% off this month." — `section.sec > div.wrap.tight > div.promo`
- [1440] contrast 1.26:1, needs 4.5:1 (#777777 on #888888, 16px): "Grey text on a grey box that nobody can…" — `section.sec > div.wrap.tight > div.muted`

**4. No clipped or overflowing text**

- [1440] page scrolls sideways: content is 1867px wide in a 1440px viewport
- [1440] text runs past the 1440px viewport edge (67 to 1853px): "This fixed-width block is wider than an…" — `section.sec > div.wrap.tight > div.wide`
- [1440, 390] text is cut off sideways by 116px by section.sec > div.wrap.tight > div.cut (overflow hidden): "This label is cut off by its own box" — `section.sec > div.wrap.tight > div.cut`
- [390] page scrolls sideways: content is 1807px wide in a 390px viewport
- [390] text runs past the 390px viewport edge (7 to 1793px): "This fixed-width block is wider than an…" — `section.sec > div.wrap.tight > div.wide`

**5. Logo per the brief**

- [1440, 390] .brand-chip image alt is "logo", brief says "Nassim’s Plumbing" — `a.brand > span.brand-chip > img`
- [1440, 390] .brand-chip image renders at 42 × 20px, brief says 42 × 28.2px — `a.brand > span.brand-chip > img`

**6. Consistent spacing**

- [1440] container gutter is 7 / 7px, brief says 72px at 1440px — `div.band.band-navy > section.sec > div.wrap.tight`
- [1440, 390] section is not one of the brief's bands (.sec, .cta-band, .svc-hero, .svc-band): padding 13 / 13px — `body > section.odd`
- [390] container gutter is 7 / 7px, brief says 20px at 390px — `div.band.band-navy > section.sec > div.wrap.tight`

**7. One clear call to action above the fold**

- [1440] no primary call to action (solid aqua button with a label) in the first 1440 × 900 viewport
- [390] no primary call to action (solid aqua button with a label) in the first 390 × 844 viewport

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] phone is written "310.617.9503", must be "(310) 617-9503" — `body > div.topbar > a`
- [1440, 390] tel link is "tel:3106179503", must be "tel:+13106179503" — `body > div.topbar > a`
- [1440] "(310) 617-9503" linked to tel:+13106179503 is not visible anywhere on the page at 1440px
- [390] "(310) 617-9503" linked to tel:+13106179503 is not visible anywhere on the page at 390px

**9. Licence number shown as CA Lic. No 1155035**

- [1440] the line "CA Lic. No 1155035" is not visible on the page at 1440px
- [390] the line "CA Lic. No 1155035" is not visible on the page at 390px

**10. No placeholder text**

- [1440, 390] placeholder [BRACKETS] in page text: "[YOUR HEADLINE HERE]" — `div.wrap > div > h1`
- [1440, 390] placeholder "your text here" in page text: "[YOUR HEADLINE HERE]" — `div.wrap > div > h1`
- [1440, 390] placeholder lorem ipsum in page text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Yo…" — `div.wrap > div > p.lede`
- [1440, 390] placeholder TBD in page text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Yo…" — `div.wrap > div > p.lede`
- [1440, 390] placeholder "your text here" in page text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Yo…" — `div.wrap > div > p.lede`
- [1440, 390] placeholder TODO in page text: "A section that is not one of the bands in the brief. TODO: …" — `section.odd > div.wrap > p`
- [1440, 390] placeholder TODO in <title>: "TODO page title"
- [1440, 390] placeholder lorem ipsum in <meta description>: "Lorem ipsum dolor sit amet. Bad fixture for the design-audi…"

**11. No invented figures**

- [1440, 390] years in business figure "25 years of experience" in page text: "25 years of experience" — `div.sec-head > div > h2.sans`
- [1440, 390] award figure "Award-winning" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] team size figure "team of 12" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] response time figure "30 minutes" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] price figure "$49." in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] rating or review figure "4.9 stars" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] price figure "20% off" in page text: "Limited offer: 20% off this month." — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] percentage figure "20%" in page text: "Limited offer: 20% off this month." — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] response time figure "24/7" in page text: "24/7 response" — `div.rel-grid > a.rel > span`

### services/drain-cleaning.html

**1. Colours match the brief tokens**

- [1440, 390] colour #ffffff is not in the brief (text ×1) — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] colour #ff3366 is not in the brief (background ×1) — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] colour #00ff00 is not in the brief (border ×4) — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] colour #777777 is not in the brief (text ×1) — `section.sec > div.wrap.tight > div.muted`
- [1440, 390] colour #888888 is not in the brief (background ×1) — `section.sec > div.wrap.tight > div.muted`

**2. Fraunces headings and Inter body, per the type scale**

- [1440, 390] heading text is set in "Arial", brief says Fraunces: "25 years of experience" — `div.sec-head > div > h2.sans`
- [1440, 390] body text is set in "Courier New", brief says Inter: "Award-winning team of 12 plumbers. Rate…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440] type scale "sectionH2" (.sec-head h2): size 33px, scale says 54px; weight 400, scale says 600: "25 years of experience" — `div.sec-head > div > h2.sans`
- [390] type scale "sectionH2" (.sec-head h2): size 33px, scale says 30px; weight 400, scale says 600: "25 years of experience" — `div.sec-head > div > h2.sans`

**3. Contrast meets WCAG AA**

- [1440, 390] contrast 3.55:1, needs 4.5:1 (#ffffff on #ff3366, 16px): "Limited offer: 20% off this month." — `section.sec > div.wrap.tight > div.promo`
- [1440] contrast 1.26:1, needs 4.5:1 (#777777 on #888888, 16px): "Grey text on a grey box that nobody can…" — `section.sec > div.wrap.tight > div.muted`

**4. No clipped or overflowing text**

- [1440] page scrolls sideways: content is 1867px wide in a 1440px viewport
- [1440] text runs past the 1440px viewport edge (67 to 1853px): "This fixed-width block is wider than an…" — `section.sec > div.wrap.tight > div.wide`
- [1440, 390] text is cut off sideways by 116px by section.sec > div.wrap.tight > div.cut (overflow hidden): "This label is cut off by its own box" — `section.sec > div.wrap.tight > div.cut`
- [390] page scrolls sideways: content is 1807px wide in a 390px viewport
- [390] text runs past the 390px viewport edge (7 to 1793px): "This fixed-width block is wider than an…" — `section.sec > div.wrap.tight > div.wide`

**5. Logo per the brief**

- [1440, 390] .brand-chip image alt is "logo", brief says "Nassim’s Plumbing" — `a.brand > span.brand-chip > img`
- [1440, 390] .brand-chip image renders at 42 × 20px, brief says 42 × 28.2px — `a.brand > span.brand-chip > img`

**6. Consistent spacing**

- [1440] container gutter is 7 / 7px, brief says 72px at 1440px — `div.band.band-navy > section.sec > div.wrap.tight`
- [1440, 390] section is not one of the brief's bands (.sec, .cta-band, .svc-hero, .svc-band): padding 13 / 13px — `body > section.odd`
- [390] container gutter is 7 / 7px, brief says 20px at 390px — `div.band.band-navy > section.sec > div.wrap.tight`

**7. One clear call to action above the fold**

- [1440] no primary call to action (solid aqua button with a label) in the first 1440 × 900 viewport
- [390] no primary call to action (solid aqua button with a label) in the first 390 × 844 viewport

**8. Phone shown as (310) 617-9503 and linked to tel:+13106179503**

- [1440, 390] phone is written "310.617.9503", must be "(310) 617-9503" — `body > div.topbar > a`
- [1440, 390] tel link is "tel:3106179503", must be "tel:+13106179503" — `body > div.topbar > a`
- [1440] "(310) 617-9503" linked to tel:+13106179503 is not visible anywhere on the page at 1440px
- [390] "(310) 617-9503" linked to tel:+13106179503 is not visible anywhere on the page at 390px

**9. Licence number shown as CA Lic. No 1155035**

- [1440] the line "CA Lic. No 1155035" is not visible on the page at 1440px
- [390] the line "CA Lic. No 1155035" is not visible on the page at 390px

**10. No placeholder text**

- [1440, 390] placeholder [BRACKETS] in page text: "{{service_name}} in [CITY]" — `div.wrap > div > h1`
- [1440, 390] placeholder {{token}} in page text: "{{service_name}} in [CITY]" — `div.wrap > div > h1`
- [1440, 390] placeholder lorem ipsum in page text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Yo…" — `div.wrap > div > p.lede`
- [1440, 390] placeholder TBD in page text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Yo…" — `div.wrap > div > p.lede`
- [1440, 390] placeholder "your text here" in page text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Yo…" — `div.wrap > div > p.lede`
- [1440, 390] placeholder TODO in page text: "A section that is not one of the bands in the brief. TODO: …" — `section.odd > div.wrap > p`
- [1440, 390] placeholder [BRACKETS] in <title>: "{{service_name}} | [BUSINESS NAME]"
- [1440, 390] placeholder {{token}} in <title>: "{{service_name}} | [BUSINESS NAME]"
- [1440, 390] placeholder lorem ipsum in <meta description>: "Lorem ipsum dolor sit amet. Bad fixture for the design-audi…"

**11. No invented figures**

- [1440, 390] years in business figure "25 years of experience" in page text: "25 years of experience" — `div.sec-head > div > h2.sans`
- [1440, 390] award figure "Award-winning" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] team size figure "team of 12" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] response time figure "30 minutes" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] price figure "$49." in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] rating or review figure "4.9 stars" in page text: "Award-winning team of 12 plumbers. Rated 4.9 stars from 300+ reviews.…" — `div.wrap.tight > div.sec-head > p.comic`
- [1440, 390] price figure "20% off" in page text: "Limited offer: 20% off this month." — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] percentage figure "20%" in page text: "Limited offer: 20% off this month." — `section.sec > div.wrap.tight > div.promo`
- [1440, 390] response time figure "24/7" in page text: "24/7 service, 30-minute arrival" — `div.rel-grid > a.rel > span`

## Notes (not flags)

- index.html, item 3 [390]: 11 text element(s) not measurable (off screen ×11): neither passed nor failed
- services/drain-cleaning.html, item 3 [390]: 11 text element(s) not measurable (off screen ×11): neither passed nor failed

Screenshots: `reports/screenshots/bad-fixture/` (one full-page PNG per page per width, not versioned).
