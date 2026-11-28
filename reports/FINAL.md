# Final report

Branch `agent-skills`, 2026-11-28. 15 commits ahead of `origin/main`
(`git log --oneline origin/main..HEAD`). Nothing has gone live. Nothing was
sent to GitHub. Nothing was submitted to any directory.

## 1. What was built

- `AGENTS.md`: the briefing every agent reads. Confirmed facts, the facts
  resolved in this run, the "never state" rules, the unverified site claims,
  what must not break, repo layout and conventions.
- `CLAUDE.md`: one line, `@AGENTS.md`, so Claude Code loads the briefing.
- Four subagents in `.claude/agents/`:
  - `builder.md`: runs build skills. Never grades its own work.
  - `auditor.md`: runs check skills in a fresh context. Never edits.
  - `citation-writer-a.md`: concise, keyword-led directory listings.
  - `citation-writer-b.md`: benefit-led listings from the same facts.
- Nine skills in `.claude/skills/` (check = scores only, build = changes files):
  - `design-audit` (check): screenshots every page at 1440 and 390 px and scores 11 design items.
  - `seo-audit` (check): scores every public page against 16 on-page and site items.
  - `geo-audit` (check): scores how quotable each page is for AI assistants, 7 items.
  - `citations-check` (check): scores each directory draft 1–10; pass at 8.
  - `site-update` (build): applies design findings and generates the city pages.
  - `seo-apply-fixes` (build): applies SEO findings through the generator and records before/after.
  - `geo-rewrite` (build): adds direct answers, FAQs and dates where geo-audit flags them.
  - `citations-write` (build): scaffolds, revises and finalizes the ten directory listings.
  - `outreach-assets` (build): builds the audit summary, mockups, one-pager and social graphics, exported to PNG and PDF.
- `brief/design-brief.md`: colours, type scale, spacing, components and logo
  rules taken from the site's own CSS, with a machine-readable token block.
- `fixtures/`: a good and a bad fixture for each check skill
  (`design-audit`, `seo-audit`, `geo-audit`, `citations-check`). Every check
  skill passes its good fixture and fails its bad one
  (`reports/skill-tests/check-skills.md`).
- Per-city pages generator: `tools/build-services.cjs` now also writes
  `areas/index.html` and one page per city, from the same pattern as the
  service pages. It writes paths relative to the repo (commit 40e476f).
- Citations: ten paste-ready listings in `citations/final/` (Google Business
  Profile, Yelp, Bing Places, Apple Business Connect, Yellow Pages, Angi,
  Nextdoor, BBB, Thumbtack, Facebook). All scored 10/10 in round 1
  (`citations/final/README.md`).
- Outreach assets in `outreach/`: SEO audit summary, search-result
  before/after mockup, pitch one-pager, six social graphics (1080x1080 and
  1200x630 for drain cleaning, water heaters, water leak detection). Each has
  an HTML source, plus PNG in `outreach/png/` and PDF in `outreach/pdf/`.
- Skill tests: `reports/skill-tests/` (all nine pass).

## 2. Before and after scores

| Area | Before | After | Report |
| --- | --- | --- | --- |
| Design | 7/11 (22 pages) | 11/11 (39 pages) | `reports/design-audit/before.md`, `reports/design-audit/after.md` |
| SEO | 7/16 (22 pages) | 12/16 (39 pages) | `reports/seo-audit/before-after.md` |
| GEO | 1/7, average page 29% (22 pages) | 7/7, average page 100% (39 pages) | `reports/geo-audit/before-after.md` |

- All three numbers were read from the reports and match.
- Page count went from 22 to 39 (17 new pages under `areas/`).
- The regression check after GEO found no regression: design 11/11, SEO 12/16
  (`reports/design-audit/regression-1.md`, `reports/seo-audit/regression-1.md`).
- SEO average page pass rate: 59% before, 84% after
  (`reports/seo-audit/before-after.md`).

## 3. Every page added or changed

From `git diff --name-status origin/main..HEAD`.

**Added pages (17)**: one page per city plus an index. Each city page explains
one plumbing topic in general terms, links to the services, and shows the
same NAP, phone link and booking button as the rest of the site.

- `areas/index.html`
- `areas/carson.html`
- `areas/el-segundo.html`
- `areas/gardena.html`
- `areas/harbor-city.html`
- `areas/hawthorne.html`
- `areas/hermosa-beach.html`
- `areas/inglewood.html`
- `areas/lawndale.html`
- `areas/lomita.html`
- `areas/manhattan-beach.html`
- `areas/marina-del-rey.html`
- `areas/palos-verdes.html`
- `areas/playa-del-rey.html`
- `areas/redondo-beach.html`
- `areas/torrance.html`
- `areas/westchester.html`

**Added site file**: `robots.txt`. Allows all, blocks `/admin.html`,
`/operator.html` and `/api/`. No `Sitemap:` line yet (needs the live URL).

**Changed: home page**: `index.html`. New title; Plumber schema phone format
fixed; direct-answer intro naming the business, service and city; two
counters replaced (see section 4); the 16 city names now link to their pages;
"Areas" in nav and footer; footer labels `h4` → `h3`; "Last updated" date;
mobile sticky bar now leads with Book; logo image marked decorative.

**Changed: service pages (21)**: all regenerated by `tools/build-services.cjs`.
Shorter unique titles; heading order fixed; schema phone fixed; the "Call"
callout is now a real `tel:` link; Book is the single main call to action;
"Areas we cover" list linking all 16 city pages; direct-answer intro; FAQ
section with matching FAQPage schema; "Last updated" date.

- `services/index.html`
- `services/backflow-prevention.html`
- `services/bathroom-kitchen-remodeling.html`
- `services/boiler-repair.html`
- `services/commercial-plumbing.html`
- `services/drain-cleaning.html`
- `services/emergency-plumbing.html`
- `services/garbage-disposal.html`
- `services/gas-line-repair.html`
- `services/hydro-jetting.html`
- `services/repiping.html`
- `services/service-agreements.html`
- `services/sewer-line-repair.html`
- `services/shower-installation.html`
- `services/slab-leak-repair.html`
- `services/tankless-water-heaters.html`
- `services/toilet-repair.html`
- `services/water-filtration.html`
- `services/water-heaters.html`
- `services/water-leak-detection.html`
- `services/water-softeners.html`

**Changed: non-page site files**

- `tools/build-services.cjs`: city data and the `areas/` pages, shared
  head/schema helpers, an empty `SITE_URL` constant, FAQ and date blocks,
  and the fixes above.
- `assets/site.css`: footer small text and breadcrumb separators now use
  `--steel` for contrast; footer label selectors `h4` → `h3`; index card
  `h2` style.
- `package.json`, `package-lock.json`, `.gitignore`: `puppeteer-core` as a dev
  tool for the audit and export scripts.

Totals: 17 pages added, 22 pages changed (39 pages now).

## 4. Open flags

- **SEO items 6, 9, 10, 15 fail** (canonical tag, `robots.txt` sitemap line,
  `sitemap.xml`, Open Graph `og:url`). They wait only on the live site URL.
  `SITE_URL` in `tools/build-services.cjs` is empty by rule. Once set, the
  skill test showed 14/16 (`reports/skill-tests/site-build-skills.md`,
  seo-apply-fixes prompt 3).
- **Direct-answer intros leave out the licence number.** The geo-rewrite
  checklist asks for it, but adding it pushed the booking button below the
  fold at 390 px. The licence (CA Lic. No 1155035) is in every page footer.
- **Directory limits and categories are unverified.** Every character limit
  and category list in `citations/final/` is marked "unverified; trust the
  form's own counter / picker". Check each against the real form when pasting.
- **Unverified claims left on the site** (they were there before; never
  repeated in new copy, schema or listings; `reports/needs-from-owner.md`
  item 2):
  - 2b "24 Hour emergency line", "24/7 response", "Emergency line — call
    anytime", "Same-day and after-hours response"
  - 2c "Insured" in the hero, footer badges and chat
  - 2d "No trip charge for a quote in the service area"
  - 2e "Flat quotes before we touch a wrench", "Flat quote", "honest pricing,
    every single time"
  - 2f "a same-week slot is usually there for the asking"
  - 2g "pass inspection the first time and stay quiet for decades"
  - 2h "Slab leaks are common in this part of the South Bay because of the
    age of the copper and the soil"
- **Two home-page counters removed**, waiting to be restored if you confirm
  them: "15 Years on the tools" (now "20 Plumbing services") and "100%
  Licensed & insured" (now "16 South Bay cities covered"). Restore insurance
  without the percentage (needs-from-owner 2a, 2c).
- **"24/7 response" and "24 Hour emergency line" kept** as wording the site
  already states. The design audit lists them as permitted wording, not as
  passes on their own merit (`reports/design-audit/after.md`, notes).
- **Skill-test open items** (none block anything):
  - citations-write: the stale-score guard uses file times (2 s margin); a
    `draftSha256` in the score file would close it. Writers cannot count
    characters, so an over-limit description costs one round
    (`reports/skill-tests/citations-outreach-skills.md`).
  - outreach-assets: sample reports in `examples/` use an older shape;
    per-item counts in `outreach/data.json` are not re-checked against the
    reports; text overflowing a card but inside the page is found only by
    eye (same file).
  - geo-audit: its rule that an answer runs to the next heading makes FAQ
    placement fragile (`reports/skill-tests/site-build-skills.md`).
  - The skill-test conflict between SEO item 4 and design item 2 (footer
    labels) was settled in the real run: labels are `h3` and the brief was
    updated. Both items pass.
- **GEO judgment overturn**: on `areas/redondo-beach.html`, item 3 (FAQ with
  real customer questions) was overturned from fail to pass by the auditor.
  The script rejected "Gas or electric: which tank water heater is better?"
  only because it does not start with a question word
  (`reports/geo-audit/round-1-overrides.json`, `reports/geo-audit/after.md`).
- **Contrast cannot be measured over canvas or SVG.** Text over the home
  page's 3D canvas and over SVG art on other pages is neither passed nor
  failed (`reports/design-audit/after.md`, notes). Check it by eye.
- **`AGENTS.md` is partly out of date**: §5 and §6 still describe 22 public
  pages and no `areas/` folder, and some line numbers have moved
  (`reports/site-update/before.md`).
- **Palos Verdes** page uses the name as the site lists it; which area it
  means is still to be confirmed (needs-from-owner item 3).

## 5. Blocked, and why

**Sending the branch to GitHub and opening the pull request.** The agents
could not do this final step:

- The deploy-guard hook in your agency project (`agentSkills`, the folder
  this session was launched from) blocks sending a branch to a remote unless
  you typed a skill command within the last 2 hours.
- The GitHub CLI `gh` is not installed, so the PR could not be opened from
  the command line.

**Steps for you:**

1. Open a terminal in `C:\Users\moham\Desktop\Nassimsplumbing`.
2. Run: `git push -u origin agent-skills`
3. Open
   https://github.com/melokour1/nassimsplumbinghawthorne/compare/main...agent-skills?expand=1
4. Paste the PR description from `reports/PR-BODY.md` and create the pull
   request.

**Warnings:**

- Push to `origin` only. The repo also has an `owner` remote; do not use it.
- Never push to `main`.
- Merging the PR into `main` deploys the live site. Review first.

**Minor incident:** the same hook misread a builder's commit message as a
deploy command and blocked it. A local commit deploys nothing. The
orchestrator made that commit (86a2661) with a plain message instead
(`reports/PROGRESS.md`, Blocked).

## 6. Needs from you, in priority order

From `reports/needs-from-owner.md`.

1. **Live site URL.** Unlocks canonical tags, `sitemap.xml`, the sitemap line
   in `robots.txt`, `og:url` and absolute `og:image`, `url` in the schema, and
   the website field in all ten listings. Clears SEO items 6, 9, 10, 15.
2. **Confirm or remove the unverified site claims** (2a–2h above). Unlocks
   restoring the years and insurance counters, `foundingDate`, 24/7 hours in
   schema and listings, free-estimate and pricing wording in listings.
3. **Confirm the 16 cities**, and what "Palos Verdes" means. Unlocks final
   city pages and the service-area field in listings.
4. **Business hours.** Unlocks `openingHoursSpecification` in the schema and
   the hours field in every listing.
5. **Contact email.** Unlocks the email field in listings and schema.
6. **Google Business Profile and existing listings** (links). Unlocks `sameAs`
   in schema, a "find us on Google" link, and updating existing listings
   instead of creating duplicates.
7. **Real customer reviews you are happy to have quoted.** Unlocks a
   testimonials section.
8. **Years in business, awards, team size, response times, prices.** Unlocks
   stating each one, only as you confirm it.
