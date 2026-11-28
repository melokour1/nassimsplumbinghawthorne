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

Source: the service-area section of the home page, `index.html:266-272`
(heading "Cities we cover", `<ul class="area-list">`; each name now links to
its `areas/<slug>.html` page). The map in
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

### Live site URL — confirmed 2026-11-28

`https://www.nassimsplumbing.com` (production domain on the owner's Vercel
project `supreme-winner-nassimsplumbing`; `nassimsplumbing.com` redirects to
it with a 308; `supreme-winner-nassimsplumbing.vercel.app` also serves the
site). That project deploys from the `owner` remote,
`nassimsplumbing-gif/supreme-winner-nassimsplumbing`, not from `origin`.

`SITE_URL` at `tools/build-services.cjs:13` is set to that address
(`https://host`, no trailing slash, no path). `node tools/build-services.cjs`
writes the canonical tag, `og:url` and an absolute `og:image` on every
generated page, `sitemap.xml`, and the `Sitemap:` line in `robots.txt`, and
at the end runs
`.claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs`, which rewrites
the `seo:head` block (canonical, `og:url`, `og:image`) and the `seo:plumber`
block (`url`) in `index.html`.

### Email — confirmed 2026-11-28

`nassimsplumbing@gmail.com` (confirmed by the owner). It is `BIZ.email` in
`tools/build-services.cjs`, shown in the footer "Contact us" block of every
page as a `mailto:` link, set as `email` in the Plumber JSON-LD, and filled
in the Email field of the ten directory listings.

### Years in business — confirmed 2026-11-28

Over 20 years (confirmed by the owner). Allowed wording: `20+ years in
business`, `over 20 years in business`. The founding year is not known: no
`foundingDate` in schema, no "since <year>", no other number of years. The
home page stats row shows `20+` "Years in business".

### Opening hours — confirmed 2026-11-28

Open 24 hours, every day; scheduled work is by appointment (confirmed by the
owner).

- Opening hours (schema): Monday to Sunday, 00:00 to 23:59, as
  `openingHoursSpecification` in the Plumber JSON-LD in `index.html`.
- Footer "Hours" on every page: `Open 24 hours, every day`, `Scheduled work —
  by appointment`, `Emergency line — call anytime`.
- Directory listings: structured hours "Open 24 hours" for all seven days;
  free-text hours "Open 24 hours, every day. Scheduled work by appointment."
- This supersedes the older "never write open 24 hours" rule below and in the
  skill checklists, for these exact wordings only. Arrival or response times
  are still never stated.

### Hours — exact wording already on the site

| Wording (exact) | Where |
| --- | --- |
| `Scheduled work — by appointment` | footer "Hours", `index.html:353`, `tools/build-services.cjs:446`, every page |
| `Emergency line — call anytime` | footer "Hours", `index.html:354`, `tools/build-services.cjs:447`, every page |
| `24/7 response` | Emergency Plumbing `short`, `tools/build-services.cjs:57`; shown in `services/emergency-plumbing.html:13` (og:description) and on the related-work cards of 5 service pages |
| `Same-day and after-hours response` | Emergency Plumbing, `tools/build-services.cjs:64`; card text `index.html:157`, `tools/build-services.cjs:301` |
| `Hour emergency line` with the counter `24` | home page stats, `index.html:240` |
| `Emergency service: (310) 617-9503` | top bar, `index.html:69`, `tools/build-services.cjs:335` |
| `After-hours and overnight scheduling` | Commercial Plumbing, `tools/build-services.cjs:280` |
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

- Awards, team size, response times, prices: never, anywhere. Years in
  business only as worded in §2.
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

Home page stats row today: `20+` "Years in business" (owner-confirmed, §2),
`1155035` "CA License No.", `24` "Hour emergency
line", `16` "South Bay cities covered" (count of the §2 city list). The former
`15` "Years on the tools" and `100%` "Licensed & insured" counters were removed
on 2026-11-28 (design-audit item 11) and are waiting on the owner
(`reports/needs-from-owner.md` 2a, 2c).

Owner confirmation, 2026-11-28: the owner confirmed as true, to stay as
worded, "Insured" / "Licensed & Insured", "No trip charge for a quote in the
service area", the "Flat quote" wording, the "same-week slot" sentence, and
`24/7 response` / `Emergency line — call anytime`. These may stay on the site
and may be used in listings in the same words. Years in business and the
other rows remain unconfirmed.

| Claim (exact) | Where | Conflicts with |
| --- | --- | --- |
| Counter `24` — "Hour emergency line" | `index.html:240` | hours rule (only wording listed in §2) |
| "Insured" / "Licensed & Insured" / "Licensed with the California State License Board and insured" | `index.html:120,133,305,307,372`; footer in `tools/build-services.cjs:417,419,465`; `assets/chat.js:450` | insurance not in confirmed facts |
| "No trip charge for a quote in the service area" | `index.html:285`; `tools/build-services.cjs:726,780`; `assets/chat.js:444` | prices |
| "Flat quotes before we touch a wrench" / "Flat quote" / "a flat number before the wrench comes out" / "honest pricing, every single time" | `index.html:119-120,226,304`; `tools/build-services.cjs:416,745` | prices |
| "a same-week slot is usually there for the asking — and an emergency gets moved to the front of the list" | `index.html:255` | response times |
| `24/7 response`, "Same-day and after-hours response" | see §2 | response times |
| "pass inspection the first time and stay quiet for decades" | `index.html:115` | unverifiable |
| "We do not do the thing where the price goes up because it is late." | `tools/build-services.cjs:62` | prices |
| "Slab leaks are common in this part of the South Bay because of the age of the copper and the soil…" | `tools/build-services.cjs:121`; `assets/chat.js:426` | unsourced general claim |

## 5. What already exists (do not break it)

- No framework, no build step. Plain static files on Vercel: `index.html`,
  `services/`, `areas/`, `robots.txt`.
- Public pages (39): `index.html`, `services/index.html`, the 20
  `services/<slug>.html` pages in §1, `areas/index.html` and the 16
  `areas/<slug>.html` city pages (one per city in §2, slug = the name in lower
  case with spaces as hyphens, e.g. `areas/palos-verdes.html`).
- Non-public pages (2): `admin.html`, `operator.html`. Both already carry
  `<meta name="robots" content="noindex,nofollow">` (line 6 of each).
- Every file under `services/` (21) and `areas/` (17), and `robots.txt`, are
  GENERATED by `tools/build-services.cjs`. Never hand-edit them.
- `index.html` is the one public page the generator does not own; two marked
  blocks in its head are rewritten by
  `.claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs` (§7).
- `index.html` has an inline Three.js r128 hero (CDN:
  `cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`,
  `index.html:385` onward to about line 1405) with two documented workarounds:
  `renderer.compile()` is deliberately not called; `CurvePath.getPoint()`
  ignores its target vector so the return value is used. Do not touch the hero
  code. The hero markup holds the page's one `<h1>` (`index.html:109`) followed
  by two `<h2>` "beats" (`index.html:114,119`) that the hero script switches.
- The page loader (`index.html`, section `MARKUP / LOADER`) shows
  `assets/mark.png` with `alt=""` and `aria-hidden="true"` (decorative).
- Plumber JSON-LD is in `index.html:24-43`, inside the `seo:plumber` block:
  `@type` Plumber, `name` "Nassim's Plumbing LLC", `slogan`, `image`
  "assets/logo.png" (relative), `telephone` "+13106179503", `address`
  (PostalAddress: "4249 W 138th St #B", Hawthorne, CA, 90250, US), `areaServed`
  "South Bay, Los Angeles County, CA", `identifier` "CA Lic. No 1155035". It
  has `url` (from `SITE_URL`), no hours, no `geo`, no
  `sameAs`, no reviews.
- Each service page has Service JSON-LD (`serviceSchema()` in
  `tools/build-services.cjs`): `serviceType`, `provider` (Plumber: name,
  telephone `+13106179503` from `BIZ.tel`, address), `areaServed`.
  `services/index.html` and the `areas/` pages have no JSON-LD.
- Head tags today: every public page has a title, meta description, viewport
  and theme-color, and `og:title`, `og:description`, `og:type`, an
  absolute `og:image`, a canonical tag and `og:url`, all built from
  `SITE_URL` (generated pages by `head(o)`; `index.html` in the `seo:head`
  block).
- `index.html` title: "South Bay Plumber in Hawthorne, CA | Nassim's
  Plumbing". Service-page titles are "<name> in the South Bay, CA | Nassim's
  Plumbing", except the seven rows with a `title` field in `SERVICES`
  (sewer-line-repair, water-leak-detection, tankless-water-heaters,
  boiler-repair, toilet-repair, garbage-disposal, bathroom-kitchen-remodeling),
  which use that field before " | Nassim's Plumbing". City pages: "Plumber in
  <city>, CA | Nassim's Plumbing".
- `robots.txt` (generated): `User-agent: *`, `Allow: /`, `Disallow:` for
  `/admin.html`, `/operator.html` and `/api/`, then the `Sitemap:` line.
  `sitemap.xml` (generated) lists the 39 public pages.
- Every public page has: top bar with click-to-call, nav (Services, Areas,
  Process, Service Area, Contact, the phone and a "Book online" button,
  `data-book`), footer with the full NAP, a mobile sticky bar (Call / Text /
  Book), and the `window.NP` config block followed by `assets/site.js`,
  `assets/booking.js`, `assets/chat.js`.
- Service pages link to all 16 city pages ("<service> in <city>"); city pages
  link to eight service pages, four sibling city pages and `areas/index.html`.
- Vercel Web Analytics and Speed Insights script tags are in every page head
  (`/_vercel/insights/script.js`, `/_vercel/speed-insights/script.js`); they
  404 on a plain local server, which is expected.
- `vercel.json`: `trailingSlash: false`, security headers, cache headers,
  `api/*.js` functions. No redirects or rewrites.

## 6. Repo layout

```
index.html               home (hand-maintained; generator does not own it)
services/index.html      all 20 services (generated)
services/<slug>.html     one page per service (generated)
areas/index.html         all 16 service areas (generated)
areas/<slug>.html        one page per city (generated)
robots.txt               generated; sitemap.xml only once SITE_URL is set
admin.html, operator.html  internal consoles, noindex (do not touch)
assets/site.css          layout and type
assets/ui.css            top bar, booking modal, chat widget, sticky bar
assets/site.js           nav, scroll reveals, count-up stats, drawn area map
assets/booking.js        booking modal (do not touch)
assets/chat.js           website assistant (do not touch)
assets/logo.png, assets/mark.png   brand assets
api/, supabase/          serverless backend and schema (do not touch)
nassimsplumbinginfo/     owner-supplied source images (NAP card, logo JPG)
tools/build-services.cjs generator: SITE_URL, OG_IMAGE, BIZ, I (icons),
                         SERVICES, CARDS, CITIES, CITY_ORDER, FEATURED
tools/*-root.html        generated partials for index.html (gitignored)
favicon.ico, assets/favicon-32.png, assets/favicon-192.png,
assets/apple-touch-icon.png   site icons made from assets/mark.png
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

- `tools/build-services.cjs` owns everything under `services/` and `areas/`,
  `robots.txt`, `sitemap.xml` (written only while `SITE_URL` is set, deleted
  while it is empty) and the six partials it writes next to itself: `footer-root.html`, `nav-root.html`,
  `topbar-root.html`, `sticky-root.html`, `scripts-root.html`,
  `services-grid-root.html`.
- Data lives in the script: `SITE_URL` (live address), `OG_IMAGE`
  (`assets/logo.png`), `BIZ` (NAP), `SERVICES` (copy; optional `title` per
  row), `CARDS` (grid one-liners), `CITIES` and `CITY_ORDER` (city pages, in
  §2 site order), `FEATURED` (the six on the home page), `I` (icons).
- Functions: `head(o)` is the one head every generated page uses (title,
  description, Open Graph, canonical/`og:url` when `SITE_URL` is set, JSON-LD,
  top bar, nav); `pageUrl()` builds absolute URLs from `SITE_URL`; `tail()`
  closes the page (footer, sticky bar, scripts); `servicePage()`,
  `indexPage()` (services index), `cityPage()`, `areasIndexPage()`,
  `areaHead()`, `areaCta()`, `serviceSchema()`, `card()`, `plate()`, and the
  chrome functions `topbar()`, `nav(depth)`, `footer(depth)`, `stickyBar()`,
  `scripts(depth)`.
- Its last step runs
  `.claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root .`, so one
  command also brings the `index.html` head blocks in step with `SITE_URL`;
  a refusal from that script fails the build.
- Command: `node tools/build-services.cjs` (also `npm run build:services`).
- The script is CommonJS (`.cjs`) because `package.json` sets
  `"type": "module"`.
- The script's `ROOT` constant (`tools/build-services.cjs:6`) is
  script-relative (`path.resolve(__dirname, '..')`), so it always writes into
  this repo. Running it twice in a row changes nothing.
- Scripts under `.claude/skills/*/scripts/` are also CommonJS (`.cjs`). The one
  dev dependency is `puppeteer-core`, launched against the installed Chrome or
  Edge (`CHROME_PATH` overrides the path).
- Any new generated page type follows the same script pattern: one data
  table, same chrome functions and `head(o)`, never hand-edited.
- Pages one folder deep use `../` relative paths; root pages use none
  (`nav(depth)`, `footer(depth)`, `scripts(depth)`).

### Partial-paste rule for index.html

- `index.html` carries pasted copies of the generator's root partials: top bar
  (`index.html:68-74`), nav (`76-99`), featured services grid (`153-190`),
  footer (`297-384`), sticky bar and scripts block (end of file).
- `index.html` head has two generated blocks, never hand-edited:
  `<!-- seo:head:start -->…<!-- seo:head:end -->` (`index.html:14-18`:
  `og:image`, plus canonical and `og:url` once `SITE_URL` is set) and
  `<!-- seo:plumber:start -->…<!-- seo:plumber:end -->` (`index.html:23-44`:
  the Plumber JSON-LD). Both are rewritten from `SITE_URL` and `BIZ` by
  `sync-index-head.cjs`. The title and the other head tags are hand-maintained.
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
  site. The `owner` git remote
  (`nassimsplumbing-gif/supreme-winner-nassimsplumbing`) is what the live site
  deploys from; only the owner pushes or merges there.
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
