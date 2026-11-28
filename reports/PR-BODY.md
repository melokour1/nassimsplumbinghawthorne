## Summary

Agent skills, audits and site improvements for Nassim's Plumbing, built on
branch `agent-skills`.

- `AGENTS.md` and `CLAUDE.md` (agent briefing), four subagents, nine skills
  (four checkers, five builders) with test fixtures, and `brief/design-brief.md`.
- 17 new pages: `areas/index.html` plus one page per South Bay city, made by
  the same generator as the service pages (`tools/build-services.cjs`).
- Design, SEO and GEO fixes on the home page and all 21 service pages:
  contrast, one main call to action, linked phone number, titles, heading
  order, schema, city links, direct-answer intros, FAQs with FAQPage schema,
  last-updated dates. New `robots.txt`.
- Ten paste-ready directory listings in `citations/final/`.
- Outreach assets in `outreach/` (HTML, PNG, PDF).

Full details: `reports/FINAL.md`.

## Scores

| Area | Before | After | Report |
| --- | --- | --- | --- |
| Design | 7/11 | 11/11 | `reports/design-audit/before.md`, `after.md` |
| SEO | 7/16 | 12/16 | `reports/seo-audit/before-after.md` |
| GEO | 1/7 (avg page 29%) | 7/7 (avg page 100%) | `reports/geo-audit/before-after.md` |
| Pages | 22 | 39 | |

## What to review first

1. **City pages** in `areas/`. Each explains one topic in general terms and
   makes no claim about the city beyond its name.
2. **FAQ copy** on the service and city pages (general answers only, no new
   claims about the business).
3. **Home page counters**: "15 Years on the tools" and "100% Licensed &
   insured" were removed (no source). The slots now show "20 Plumbing
   services" and "16 South Bay cities covered". Restore them if you confirm.
4. **`citations/final/`**: check each listing against the real directory
   form before pasting.

## Open flags

- SEO items 6, 9, 10, 15 (canonical, sitemap, `robots.txt` sitemap line,
  `og:url`) wait on the live site URL (`SITE_URL` is empty).
- Direct-answer intros leave out the licence number to keep the booking
  button above the fold on mobile; the licence is in every footer.
- Directory character limits and category lists are unverified.
- Existing unverified site claims are left in place for you to confirm
  ("24/7 response", "24 Hour emergency line", "Insured", "No trip charge",
  "Flat quotes", and others; see `reports/needs-from-owner.md`).
- Contrast over canvas and SVG art could not be measured; check by eye.

Merging this into `main` updates the live site.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
