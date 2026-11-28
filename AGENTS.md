# Nassim's Plumbing — agent briefing

Facts only. Procedures live in `.claude/skills/<name>/SKILL.md`. The owner's
full brief is `reports/run-spec.md`. If a fact is not in this file, it is not
known: do not guess it, do not write it, add a line to
`reports/needs-from-owner.md`.

## 1. Business facts — confirmed

NAP, character for character (straight apostrophe, `#B`, no variations):

| Field | Exact value |
| --- | --- |
| Business name | `Nassim's Plumbing LLC` |
| Address | `4249 W 138th St #B, Hawthorne, CA 90250` |
| Phone (display) | `(310) 617-9503` |
| Phone (link) | `tel:+13106179503` |
| License | `CA Lic. No 1155035` |

- Address parts: street `4249 W 138th St #B`, city `Hawthorne`, state `CA`,
  ZIP `90250`, country `US`.
- Text line: same number, `sms:+13106179503`.
- Service area: South Bay, Los Angeles County, CA.
- Tagline: Quality Work. Honest Service.
- Short brand name used in the nav, titles and logo alt text: Nassim's Plumbing
  (HTML source writes the apostrophe as `&rsquo;`; JSON-LD uses a straight `'`).
- Map link already used on the site:
  `https://maps.google.com/?q=4249+W+138th+St+%23B,+Hawthorne,+CA+90250`
  (a plain address query, not a Google Business Profile link).
- Competitors: Sal's Plumbing, S.O. Plumbing Inc., Rapid Action Rooter.

### Services (20 pages; name as shown on the site → slug)

| Service name | Slug (`services/<slug>.html`) |
| --- | --- |
| Emergency Plumbing | emergency-plumbing |
| Drain Cleaning | drain-cleaning |
| Hydro Jetting | hydro-jetting |
| Sewer Line Repair & Replacement | sewer-line-repair |
| Water Leak Detection | water-leak-detection |
| Slab Leak Repair | slab-leak-repair |
| Repiping | repiping |
| Water Heaters | water-heaters |
| Tankless Water Heaters | tankless-water-heaters |
| Boiler Repair & Install | boiler-repair |
| Gas Line Repair | gas-line-repair |
| Backflow Prevention | backflow-prevention |
| Toilet Repair & Installation | toilet-repair |
| Shower Installation | shower-installation |
| Garbage Disposal Installation | garbage-disposal |
| Bathroom & Kitchen Remodeling | bathroom-kitchen-remodeling |
| Water Filtration | water-filtration |
| Water Softeners | water-softeners |
| Commercial Plumbing | commercial-plumbing |
| Service Agreements | service-agreements |

### Brand

- Colors: ink `#050d1c`, navy `#0d1f3d`, brand `#16264d`, steel `#8ea3c4`,
  mist `#c3d3ea`, white `#f2f7ff`, aqua `#3fe0d0` (accent), amber `#ffc24a`
  (accent).
- Fonts: Fraunces (headings), Inter (body), loaded from Google Fonts.
- Logo: `assets/logo.png`, `assets/mark.png`.
- Full tokens, type scale, spacing and components: `brief/design-brief.md`.

### Keyword pattern

`<service> <city> CA` for every service and city, plus: plumber Hawthorne CA,
emergency plumber Hawthorne, South Bay plumber, drain cleaning Hawthorne,
water heater repair Hawthorne, licensed plumber South Bay.

## 2. Business facts — resolved on 2026-11-28 (were "not confirmed")

### Cities served — list taken from the repo

Source: the service-area section of the home page, `index.html:259-264`
(heading "Cities we cover", `<ul class="area-list">`). The map in
`assets/site.js:73-153` is a drawn canvas with no place names, so the list
beside it in `#area` is the site's city list. The fallback list in the run
spec was NOT used. The same 16 names appear in `assets/booking.js:34-36` and
`api/chat.js:42-44`.

In site order: Torrance, Inglewood, Gardena, El Segundo, Lawndale, Hawthorne,
Manhattan Beach, Redondo Beach, Hermosa Beach, Westchester, Playa del Rey,
Carson, Lomita, Harbor City, Palos Verdes, Marina del Rey.

- The site labels all 16 "cities". Whether each is an incorporated city or a
  neighborhood/area is not stated in the repo; use the names exactly as listed
  and do not add a claim about their status.
- "Palos Verdes" is written exactly so on the site (no "Estates", no "Rancho").
- State for every place: CA.

### Live site URL — UNKNOWN

Not found anywhere in the repo: no canonical tag, no `og:url`, no `url` in the
JSON-LD, no domain in `README.md`, `vercel.json`, `package.json` or `api/`.
`.env.example:34` mentions `alerts@nassimsplumbing.com` only as an illustrative
example in a comment; it is not a confirmed domain or address.

Consequences (rule from the run spec): `SITE_URL` is one empty constant in
`tools/build-services.cjs`; no canonical tags; no `sitemap.xml`; no `og:url`;
no absolute URLs to this site anywhere; those audit items stay failing and are
logged as open flags. First item in `reports/needs-from-owner.md`.

### Email — NONE

No contact email exists in the site. Omit email everywhere (pages, schema,
citations). In citation drafts, log it as a field "unknown".

### Hours — exact wording already on the site

| Wording (exact) | Where |
| --- | --- |
| `Scheduled work — by appointment` | footer "Hours", `index.html:345`, `tools/build-services.cjs:435`, every page |
| `Emergency line — call anytime` | footer "Hours", `index.html:346`, `tools/build-services.cjs:436`, every page |
| `24/7 response` | Emergency Plumbing `short`, `tools/build-services.cjs:48`; shown in `services/emergency-plumbing.html:13` (og:description) and on the related-work cards of 5 service pages |
| `Same-day and after-hours response` | Emergency Plumbing, `tools/build-services.cjs:55`; card text `index.html:150`, `tools/build-services.cjs:292` |
| `Hour emergency line` with the counter `24` | home page stats, `index.html:233` |
| `Emergency service: (310) 617-9503` | top bar, `index.html:63`, `tools/build-services.cjs:326` |
| `After-hours and overnight scheduling` | Commercial Plumbing, `tools/build-services.cjs:271` |
| "Scheduled work is by appointment, and the emergency line takes calls anytime." | chat assistant, `assets/chat.js:448`, `api/chat.js:59` |

What this permits, and nothing beyond it:

- Hours may be stated only as `Scheduled work — by appointment` and
  `Emergency line — call anytime`.
- `24/7` may appear only in the existing phrase `24/7 response`, and only about
  the Emergency Plumbing service. `Same-day and after-hours response` likewise
  only about Emergency Plumbing.
- The site never states opening days, opening or closing times, "open 24
  hours", or the hyphenated "24-hour". Do not write any of them.
- No `openingHours` / `openingHoursSpecification` in schema (the site states no
  clock hours). In citations, never pick a structured "Open 24 hours" option;
  where a directory takes free-text hours use the two footer lines, otherwise
  log hours as "unknown".

## 3. Never state (standing rules)

- Years in business, awards, team size, response times, prices: never, anywhere.
- Reviews and testimonials: never write, quote or imply any. No review or
  rating schema.
- Google Business Profile and existing listings: unknown. Do not link to any.
- Never invent facts, numbers, reviews, awards, rankings or sources.
- No new statistic or figure about the business. Figures in reports and
  outreach assets come only from this repo's own audit reports.

## 4. Existing site claims, unverified by owner

These are already on the live pages. They are not confirmed facts: do not
repeat, extend or build on them in new copy, schema, citations or outreach.
They stay as they are until an audit checklist item flags them; each is listed
in `reports/needs-from-owner.md` for confirmation.

| Claim (exact) | Where | Conflicts with |
| --- | --- | --- |
| Counter `15` — "Years on the tools" | `index.html:231` | never state years in business |
| Counter `24` — "Hour emergency line" | `index.html:233` | hours rule (only wording listed in §2) |
| Counter `100%` — "Licensed & insured" | `index.html:234` | invented figure; insurance not confirmed |
| Counter `1155035` — "CA License No." | `index.html:232` | none (confirmed fact) |
| "Insured" / "Licensed & Insured" / "Licensed with the California State License Board and insured" | `index.html:113,126,298,300,364`; footer in `tools/build-services.cjs:407,409,454`; `assets/chat.js:450` | insurance not in confirmed facts |
| "No trip charge for a quote in the service area" | `index.html:278`; `tools/build-services.cjs:647,697`; `assets/chat.js:444` | prices |
| "Flat quotes before we touch a wrench" / "Flat quote" / "a flat number before the wrench comes out" / "honest pricing, every single time" | `index.html:112-113,219-220,297`; `tools/build-services.cjs:406,666` | prices |
| "a same-week slot is usually there for the asking — and an emergency gets moved to the front of the list" | `index.html:248` | response times |
| `24/7 response`, "Same-day and after-hours response" | see §2 | response times |
| "pass inspection the first time and stay quiet for decades" | `index.html:108` | unverifiable |
| "We do not do the thing where the price goes up because it is late." | `tools/build-services.cjs:53` | prices |
| "Slab leaks are common in this part of the South Bay because of the age of the copper and the soil…" | `tools/build-services.cjs:112`; `assets/chat.js:426` | unsourced general claim |

## 5. What already exists (do not break it)

- No framework, no build step. Plain static files on Vercel. `index.html` plus
  `services/`.
- Public pages (22): `index.html`, `services/index.html`, and the 20
  `services/<slug>.html` pages in §1.
- Non-public pages (2): `admin.html`, `operator.html`. Both already carry
  `<meta name="robots" content="noindex,nofollow">` (line 6 of each).
- All 21 files under `services/` (the 20 service pages and
  `services/index.html`) are GENERATED by `tools/build-services.cjs` from one
  data table. Never hand-edit `services/*.html`.
- `index.html` is the one page the generator does not own.
- `index.html` has an inline Three.js r128 hero (CDN:
  `cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`,
  `index.html:377` onward to about line 1395) with two documented workarounds:
  `renderer.compile()` is deliberately not called; `CurvePath.getPoint()`
  ignores its target vector so the return value is used. Do not touch the hero
  code. The hero markup holds the page's one `<h1>` (`index.html:102`) followed
  by two `<h2>` "beats" (`index.html:107,112`) that the hero script switches.
- Plumber JSON-LD is already in `index.html:19-37`: `@type` Plumber, `name`
  "Nassim's Plumbing LLC", `slogan`, `image` "assets/logo.png" (relative),
  `telephone` "+1-310-617-9503", `address` (PostalAddress: "4249 W 138th St
  #B", Hawthorne, CA, 90250, US), `areaServed` "South Bay, Los Angeles County,
  CA", `identifier` "CA Lic. No 1155035". It has no `url`, no hours, no `geo`,
  no `sameAs`, no reviews.
- Each service page has Service JSON-LD (`tools/build-services.cjs:541-561`):
  `serviceType`, `provider` (Plumber: name, telephone, address), `areaServed`.
  `services/index.html` has no JSON-LD and no Open Graph tags.
- Head tags today: every public page has a title, meta description, viewport
  and theme-color. `index.html` has `og:title`, `og:description`, `og:image`
  (relative), `og:type`; service pages have `og:title`, `og:description`,
  `og:type`. No page has a canonical tag or `og:url`.
- Every public page has: top bar with click-to-call, nav with the phone and a
  "Book online" button (`data-book`), footer with the full NAP, a mobile sticky
  bar (Call / Text / Book), and the `window.NP` config block followed by
  `assets/site.js`, `assets/booking.js`, `assets/chat.js`.
- Vercel Web Analytics and Speed Insights script tags are in every page head
  (`/_vercel/insights/script.js`, `/_vercel/speed-insights/script.js`); they
  404 on a plain local server, which is expected.
- `vercel.json`: `trailingSlash: false`, security headers, cache headers,
  `api/*.js` functions. No redirects or rewrites.
- Known gaps: no `robots.txt`, no `sitemap.xml`, no per-city service-area
  pages, no canonical tags.

## 6. Repo layout

```
index.html               home (hand-maintained; generator does not own it)
services/index.html      all 20 services (generated)
services/<slug>.html     one page per service (generated)
admin.html, operator.html  internal consoles, noindex (do not touch)
assets/site.css          layout and type
assets/ui.css            top bar, booking modal, chat widget, sticky bar
assets/site.js           nav, scroll reveals, count-up stats, drawn area map
assets/booking.js        booking modal (do not touch)
assets/chat.js           website assistant (do not touch)
assets/logo.png, assets/mark.png   brand assets
api/, supabase/          serverless backend and schema (do not touch)
nassimsplumbinginfo/     owner-supplied source images (NAP card, logo JPG)
tools/build-services.cjs generator: SERVICES, CARDS, FEATURED, I (icons), BIZ
tools/*-root.html        generated partials for index.html (gitignored)
AGENTS.md, CLAUDE.md     this briefing; CLAUDE.md is the one line @AGENTS.md
.claude/skills/<name>/   one folder per skill
.claude/agents/          builder, auditor, citation-writer-a, citation-writer-b
brief/design-brief.md    the design as it is, from site.css and ui.css
outreach/                outreach assets and exports (PNG, PDF)
citations/drafts/        writer drafts
citations/scores/        auditor scores
citations/final/         one ready-to-paste file per directory
reports/                 run-spec.md, PROGRESS.md, needs-from-owner.md,
                         audit reports, FINAL.md
reports/screenshots/     design-audit screenshots (gitignored)
fixtures/                good and bad test inputs for each check skill
```

## 7. Conventions

### Generator ownership

- `tools/build-services.cjs` owns everything under `services/` and the six
  partials it writes next to itself: `footer-root.html`, `nav-root.html`,
  `topbar-root.html`, `sticky-root.html`, `scripts-root.html`,
  `services-grid-root.html`.
- Data lives in the script: `BIZ` (NAP), `SERVICES` (copy), `CARDS` (grid
  one-liners), `FEATURED` (the six on the home page), `I` (icons).
- Command: `node tools/build-services.cjs` (also `npm run build:services`).
- The script is CommonJS (`.cjs`) because `package.json` sets
  `"type": "module"`.
- The script's `ROOT` constant (`tools/build-services.cjs:6`) is
  script-relative (`path.resolve(__dirname, '..')`), so it always writes into
  this repo. Its output matched the committed `services/` files on 2026-11-28.
- Scripts under `.claude/skills/*/scripts/` are also CommonJS (`.cjs`). The one
  dev dependency is `puppeteer-core`, launched against the installed Chrome or
  Edge (`CHROME_PATH` overrides the path).
- Any new generated page type (per-city service-area pages) follows the same
  script pattern: one data table, same chrome functions, never hand-edited.
- Pages one folder deep use `../` relative paths; root pages use none
  (`nav(depth)`, `footer(depth)`, `scripts(depth)`).

### Partial-paste rule for index.html

- `index.html` carries pasted copies of the generator's root partials: top bar
  (`index.html:62-68`), nav (`70-92`), featured services grid (`147-182`),
  footer (`289-376`), sticky bar and scripts block (end of file).
- After any change to the nav, footer, top bar, sticky bar, scripts block or
  `FEATURED`, the matching `tools/*-root.html` partial is pasted over that
  block in `index.html` by hand. Nothing else in `index.html` is replaced.
- Blocks in every file are marked with `##### SECTION: … #####` comments.

### Do not touch

`api/`, `supabase/`, `admin.html`, `operator.html`, `assets/booking.js`,
`assets/chat.js`, and the inline Three.js hero code in `index.html`. Only
exception: keeping `admin.html` and `operator.html` out of search indexes.

### Branch and release

- All work is on branch `agent-skills`. One pull request, opened at the very
  end. The pull request is the owner's approval step.
- Never commit to or push the default branch (`main`): that deploys the live
  site. Never touch the `owner` git remote.
- Never deploy, never submit to a directory, never send a message, never
  change Vercel or Supabase settings.
- Each phase ends with a commit and an updated `reports/PROGRESS.md`.

### Skills

- Shape: `SKILL.md` (frontmatter description says when; body says how, as
  numbered steps), `scripts/` (deterministic, executed not loaded),
  `examples/` (at least one good output), `checklist.md` (numbered pass/fail
  items).
- Two kinds, never mixed. CHECK skills score and flag against `checklist.md`;
  they never edit and never raise concerns that are not on the checklist.
  BUILD skills change files in this repo only.
- The nine: `outreach-assets` (build), `design-audit` (check), `site-update`
  (build), `seo-audit` (check), `seo-apply-fixes` (build), `citations-write`
  (build), `citations-check` (check), `geo-audit` (check), `geo-rewrite`
  (build).
- Every loop is build, check, fix, re-check. It stops when every item passes
  or after 4 rounds. At the cap, the best version is kept and the open flags
  are logged. `citations-check` passes at a score of 8 or higher.
- Citation directories: Google Business Profile, Yelp, Bing Places, Apple
  Business Connect, Yellow Pages, Angi, Nextdoor, BBB, Thumbtack, Facebook.

### Subagents

- `builder` runs build skills. `auditor` runs check skills only, in a fresh
  context, and never sees how the work was drafted. `citation-writer-a` writes
  concise, keyword-led listings; `citation-writer-b` writes benefit-led
  listings from the same facts; each drafts independently and revises only
  from the auditor's flags.
- The builder never grades its own work.

### Tooling

- Node v24.19.0 and npm 12.0.2 are installed. There is no `node_modules/` and
  no `package-lock.json` yet. The only dependency in `package.json` is
  `@anthropic-ai/sdk` (for `api/chat.js`).
- Browsers installed: Chrome at
  `C:\Program Files\Google\Chrome\Application\chrome.exe`, Edge at
  `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`.
- Screenshot and export scripts use `puppeteer-core` (a devDependency) pointed
  at the installed Chrome or Edge, with the path configurable through the
  `CHROME_PATH` environment variable. No browser download.
- Local preview: any static server at the repo root; `.claude/launch.json`
  (local, untracked) uses `npx http-server . -p 5188 -c-1`.
- Network use is limited to `npm install` of dev tooling and the fonts / CDN
  script the site already references.
