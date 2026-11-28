# site-update — round 1 (input: design-audit `before`)

Date 2026-11-28. Builder's log. This file is a record of what was changed and
a completeness list. It is not a grade; design-audit grades, in a fresh
context.

## Fix list (step 2)

| Page | Item | Flag (selector + message) | Owner | Change made |
| --- | --- | --- | --- | --- |
| all 22 | 3 | `div.foot-bottom > span`, `span.lic` — 4.12:1, needs 4.5:1 (steel at 70% on `#081426`, 12px) | `assets/site.css` `.foot-bottom` (line 226) | colour `rgba(142,163,196,.7)` → `var(--steel)` |
| 20 service pages, `services/index.html` | 3 | `div.crumbs > span` — 2.40:1 (steel at 45% on ink, 11px), the "/" separators | `assets/site.css` `.crumbs span` (line 288) | `opacity:.45` → `color:var(--steel)` |
| 20 service pages | 7 | [390] 2 competing primary calls to action: "SCHEDULE SERVICE" (book), "CALL" (call) | `stickyBar()` in the generator, then pasted into `index.html` | Book is now the one aqua cell (`button.primary[data-book]`) and is first in the row; Call and Text are the bar's plain cells. Order Book, Call, Text: the chat launcher covers the right-hand cell, so the aqua cell cannot sit there |
| `services/index.html` | 7 | [1440] 2 competing: "BOOK ONLINE" (book), "CALL (310) 617-9503" (call) | `indexPage()` hero | solid button is now `Book a visit` (`data-book`); `Call (310) 617-9503` is a `.btn-ghost` `tel:` link; `Service area` ghost kept |
| 20 service pages | 8 | `div.callout > button.btn` — "(310) 617-9503" shown but not a link | `servicePage()` callout | `<button class="btn" type="button" data-book>` … `</a>` → `<a class="btn" href="tel:+13106179503">` … `</a>` |
| `index.html` | 11 | `div.stat` — years in business figure "15 Years on the tools" | `index.html` stats row, hand edit | counter removed; slot now `20` "Plumbing services" (count of the service table); needs-from-owner 2a updated |
| `index.html` | 11 | `div.stat > b` — percentage figure "100%" | `index.html` stats row, hand edit | counter removed; slot now `16` "South Bay cities covered" (count of the site's city list); needs-from-owner 2c updated |
| `index.html` | 11 | `div.stat` — response time figure "24 Hour emergency line" | — | not changed: wording the site already states, permitted by the owner's Hours rule (orchestrator decision 1). Open flag, see below |
| emergency-plumbing (og:description); gas-line-repair, sewer-line-repair, slab-leak-repair, water-heaters, water-leak-detection (related card) | 11 | response time figure "24/7 response" | — | not changed: permitted wording about Emergency Plumbing (`AGENTS.md` §2). Open flag, see below |

## Changes made on the orchestrator's instruction (not audit flags)

| What | Where | Change |
| --- | --- | --- |
| Footer heading order (decision 3) | `footer()`; `assets/site.css` 345-352 | six column headings `h4` → `h3`; `.foot-tg h4` rules renamed to `.foot-tg h3` with `line-height:1.65` added so the rendering is the same |
| Card heading order on index pages (decision 3) | `card()`, `indexPage()`; `assets/site.css` 337 | services-index cards are `h2` (they follow the `h1`); home cards stay `h3`; rule is now `.idx h2,.idx h3` |
| One head helper (decision 5) | generator | `head(o)` and `tail(depth)` replace the head and closing markup written out in `servicePage()` and `indexPage()`; Service JSON-LD comes from `serviceSchema()`. Output for the 21 existing pages was byte-identical before any other change was made |
| Brief kept true (decision 3) | `brief/design-brief.md` | contrast rows, heading selectors, nav/footer entry, sticky bar, counters, callout, city list, new §4.21 for `areas/`, JSON block (`headingSelectorExceptions`, `bodySelectors`, `typeScale.cardH3`, `typeScale.footerLabel`, `contrastFailsAsBuilt`), and every `gen:` / `index.html:` line citation re-recorded |
| Skill table kept true | `.claude/skills/site-update/SKILL.md` | the "`<head>` of generated pages" row now names `head()` / `tail()` |

## Part B — city pages

- `CITIES` (16 entries, site order), `CITY_ORDER`, the build-time guard,
  `cityFeatured()`, `citySiblings()`, `cityBlocks()`, `areaHead()`,
  `areaCta()`, `cityPage()`, `areasIndexPage()` are in
  `tools/build-services.cjs`, before the write section. The guard also checks
  that city *i* leads with `SERVICES[i]`.
- Written: `areas/index.html` and `areas/<slug>.html` for torrance, inglewood,
  gardena, el-segundo, lawndale, hawthorne, manhattan-beach, redondo-beach,
  hermosa-beach, westchester, playa-del-rey, carson, lomita, harbor-city,
  palos-verdes, marina-del-rey.
- Lawndale and Hawthorne use the skill's reference entries (one spelling
  change, "pressurized", to match the site's US spelling). The other 14 were
  written for this run. Each explains its lead topic in general terms; the
  only statements about a city are its name and that it is on the service-area
  list (Hawthorne: that the shop is there, with the address).
- Nav and footer "Areas" entry: `nav()`, `footer()`; pasted into `index.html`.
- Every service page has an "Areas we cover" list linking all 16 city pages.
- Home page city list: each of the 16 names links to its page.
- The areas CTA band sits on `.band-navy` (the reference had `.band`), so the
  bands alternate after the ink "More areas" section. Areas-index cards use
  `h2` for the same heading-order reason as the services index.

## Removals logged in `reports/needs-from-owner.md`

- 2a: "15 — Years on the tools" counter. Restore when owner confirms the
  number of years in business.
- 2c: "100% — Licensed & insured" counter. Restore when owner confirms
  insurance, and without the percentage.

## Open flags

| Page | Item | Auditor's message | Why it is open |
| --- | --- | --- | --- |
| `index.html` | 11 | response time figure "24 Hour" — "24 Hour emergency line" | permitted wording, not changed (`AGENTS.md` §2; orchestrator decision 1) |
| `services/emergency-plumbing.html` and the five service pages whose related cards show Emergency Plumbing | 11 | response time figure "24/7" — "24/7 response" | permitted wording, not changed (`AGENTS.md` §2) |

Not flagged, noted for whoever reads the next report:

- `AGENTS.md` §4, §5 and §6 still describe the two removed counters, 22 public
  pages and no `areas/` folder, and its `index.html` / generator line numbers
  have moved. This skill does not edit `AGENTS.md`.
- `seo-apply-fixes` and `geo-rewrite` skill text may still say the head is
  written out three times; it is now one helper.
- On city pages a paragraph that follows a tick list has no gap above it
  (`ul.ticks` has no bottom margin). No CSS was added for city pages, as the
  skill says, unless an audit flags it.

## Self-checks run (build-side, not grades)

| Script | Result |
| --- | --- |
| `node tools/build-services.cjs` | wrote 21 pages to `services/`, 17 to `areas/`; a second run leaves `git diff --stat` unchanged |
| `check-city-copy.cjs --root .` (default limits) | 16 city pages, 0 failures |
| `verify-fixed-elements.cjs --root .` | 39 public pages, 39 complete |
| `paste-partials.cjs --root .` (dry run after writing) | `same` for all six blocks |
| `check-diff-scope.cjs --root .` | hero code unchanged; no forbidden path touched. It lists as out of scope only files this round did not write: the design-audit skill and its fixtures (a separate maintenance task) and the `before` reports of the three audits |

## Checklist (`checklist.md`)

| # | Result | Note |
| --- | --- | --- |
| 1 | pass | fix list above |
| 2 | pass with note | beyond the flags, only what the orchestrator's task ordered (second table above) |
| 3 | pass | |
| 4 | pass | regenerating leaves the diff unchanged |
| 5 | pass | no forbidden path changed; hero code byte-identical |
| 6 | pass | |
| 7 | pass | |
| 8 | pass | both comments present once |
| 9 | pass | 39 of 39 |
| 10 | pass | the `15` and `100%` counters are gone |
| 11 | pass | rows 2a and 2c |
| 12 | pass | permitted wording untouched; logged above as open flags |
| 13 | pass | replacements are counts of this repo's own service table and city list (orchestrator decision 1) |
| 14 | pass | 16 + index |
| 15 | pass | default limits |
| 16 | pass | enforced by the generator's guard |
| 17 | pass | read entry by entry |
| 18 | pass | |
| 19 | pass | |
| 20 | pass | |
| 21 | pass | this file |
| 22 | pass | no score written; nothing under `reports/design-audit/` touched |
| 23 | pass | committed on `agent-skills` only; nothing pushed |

## Round record

| Round | Tree | design-audit score |
| --- | --- | --- |
| 1 | the commit that adds this file (`git log -1 -- reports/site-update/before.md`) | to be written by the next round from the auditor's report |
