---
name: site-update
description: BUILD skill. Use after design-audit has written reports/design-audit/<label>.json and its failing items need fixing in the site, or when the per-city service-area pages (areas/<city-slug>.html plus areas/index.html) need to be created or regenerated, or when the nav/footer chrome changed and index.html needs the regenerated partials pasted in. It changes assets/site.css, assets/ui.css, tools/build-services.cjs (then regenerates services/ and areas/) and index.html's own sections only. It fixes only what the report flags, keeps click-to-call, the booking button and the exact NAP on every page, and never grades its own work — hand back to the auditor (design-audit) when done.
---

# site-update (build)

Applies design-audit findings and generates the city pages. Run by the
`builder`. The grade comes from `design-audit`, run by the `auditor` in a
fresh context. This skill's scripts are build-side self-checks, not grades.

Read first, every run: `AGENTS.md` (all of it), `brief/design-brief.md`,
`tools/build-services.cjs` (the whole file), this skill's `checklist.md`.

## Who owns what (where a fix belongs)

| What you see on a page | Owner | How to change it |
| --- | --- | --- |
| Any colour, size, spacing, contrast, overflow, breakpoint | `assets/site.css` (layout, type) or `assets/ui.css` (top bar, nav book button, sticky bar, modal and chat styling); `ui.css` loads second and wins | Edit the rule the brief cites for that component. Use the brief's tokens; add no new colour or size that is not in the brief unless the flag cannot be fixed otherwise |
| Inline `style="…"` on a generated page | the template string in `tools/build-services.cjs` | Edit the template, regenerate |
| Top bar, nav, footer, sticky bar, `window.NP` scripts block — on every page | `topbar()`, `nav(depth)`, `footer(depth)`, `stickyBar()`, `scripts(depth)` in the generator | Edit the function, regenerate, then paste the root partials into `index.html` (step 6) |
| Service page body | `servicePage()` template; copy in `SERVICES`; grid one-liners in `CARDS`; NAP in `BIZ`; icons in `I` | Edit the table or template, regenerate |
| `services/index.html` body | `indexPage()` | Edit, regenerate |
| City pages, `areas/index.html` | `CITIES`, `cityPage()`, `areasIndexPage()`, `areaHead()`, `areaCta()` in the generator | Edit, regenerate |
| `<head>` of generated pages | `head(o)` in the generator: one helper used by `servicePage()`, `indexPage()` and `areaHead()` (`o.title`, `o.desc`, optional `o.og`, optional `o.jsonld`). `tail(depth)` closes `<main>` and writes the footer, sticky bar and scripts | Edit `head()` for a tag every page needs; edit the caller for one page type's title, description or schema |
| Home page featured-services grid | `FEATURED` + the `services-grid-root.html` partial | Edit `FEATURED`, regenerate, paste |
| Home page head, loader, hero markup, services heading, process, stats, service-area block, CTA band | `index.html` itself | Hand edit, that section only |
| Booking modal and chat markup | built at runtime by `assets/booking.js` / `assets/chat.js` | Not editable. Restyle through `ui.css` if that fixes the flag; otherwise log an open flag |

Never edited by this skill: `services/*.html` and `areas/*.html` by hand;
the inline Three.js hero code in `index.html`; `api/`, `supabase/`,
`admin.html`, `operator.html`, `assets/booking.js`, `assets/chat.js`.

### index.html: the six pasted blocks

Line numbers are for `index.html` as committed on 2026-11-28 (1425 lines) and
move as soon as anything is edited. The markers are what count.

| Block | Partial in `tools/` | Starts at | Ends at | Lines |
| --- | --- | --- | --- | --- |
| Top bar | `topbar-root.html` | `<div class="topbar">` | the `</div>` just before `<header class="nav"` | 62–68 |
| Nav | `nav-root.html` | `<header class="nav" id="nav">` | the first `</header>` | 70–92 |
| Featured grid | `services-grid-root.html` | the first `<a class="idx"` after `<div class="idx-grid" data-rev>` (line 146) | the last `</a>` before that grid's `</div>` (line 183) | 147–182 |
| Footer | `footer-root.html` | `<!-- ##### SECTION: MARKUP / FOOTER ##### -->` | `</footer>` | 289–376 |
| Sticky bar | `sticky-root.html` | `<nav class="sticky-bar"` | the first `</nav>` after it | 1399–1403 |
| Scripts | `scripts-root.html` | the `<script>` that opens just before `window.NP = {` | `<script src="assets/chat.js"></script>` | 1405–1422 |

Two traps, both real:

- Line 92 is `</header><!-- ##### SECTION: MARKUP / HERO 3D ##### -->` and
  line 376 is `</footer><!-- ##### SECTION: JS / THREE LIB ##### -->`. The
  block ends at the closing tag. The comment after it on the same line stays.
- Everything from `<!-- ##### SECTION: JS / THREE LIB ##### -->` (line 376)
  to the `</script>` at line 1397 is the hero code. Nothing in it changes,
  ever. The hero *markup* (`<section id="hero">`, lines 94–130) is one of
  index.html's own sections: text or a button inside a `.beat` may change
  when flagged; the `id`s, `data-beat` attributes, the three-beat structure
  and `canvas#gl` may not, because the hero script reads them.

Paste with the script, not by line number (step 6). By hand, if ever needed:
select from the start marker through the end marker, replace with the whole
partial file, change nothing else, then run the script in dry-run mode — it
must report `same` for all six.

## Part A — apply design-audit findings

1. **Read the report.** Open `reports/design-audit/<label>.json`. Shape:
   `pages[] → { path, items[] → { id, name, status, flags[] → { widths,
   message, selector } } }`, plus `summary`. Work only from items with
   `status: "fail"`. Ignore `notes` and passing items. If the report file is
   missing, stop and say so; do not audit the site yourself.

2. **List the fixes before editing.** For every failing item on every page
   write one row in `reports/site-update/<label>.md` (create it):
   `page | item id | flag (selector + message) | owner (from the table above)
   | planned change`. One flag that repeats on many generated pages is one
   row and one fix in the shared owner. A flag with no row is not fixed; a
   change with no row is not made.

   Where each item usually lands (ids from `design-audit/checklist.md`):

   | Id | Item | Fix belongs in |
   | --- | --- | --- |
   | 1 | Colours match the brief tokens | the CSS rule or inline style holding the off-token colour |
   | 2 | Fraunces / Inter per the type scale | the CSS rule; the font `<link>` in each head template and `index.html` head only if a weight is missing |
   | 3 | Contrast meets WCAG AA | the CSS rule named by the selector (brief §1.4 lists the known failing pairings: `.foot-bottom`, `.chat-foot`, `.crumbs span`); raise the text colour to a brief token, do not change the background |
   | 4 | No clipped or overflowing text | CSS at the flagged width; the copy in `SERVICES` / `CITIES` only when one string is the cause |
   | 5 | Logo per the brief | `nav()` / `footer()` markup, `.brand-chip` / `.foot-brand-card` CSS, then paste |
   | 6 | Consistent spacing | CSS; inline `style` in the generator templates |
   | 7 | One clear call to action above the fold | the hero block of the flagged page type: `servicePage()`, `indexPage()`, `cityPage()`, `areasIndexPage()`, or the home hero markup; or `stickyBar()` when the flag is at 390 only. The audit counts every solid-aqua button in the first viewport: the nav "Book online" at 1440, the sticky bar's `.primary` cell at 390, and any `.btn-solid` in a hero. All of them must lead to the same action. Do not put `.primary` on the right-hand sticky cell: the chat launcher sits over it at 390 (`ui.css` sets `.chat-launch` `bottom` twice and the later rule wins), so the audit sees no call to action there |
   | 8 | Phone shown and linked | `BIZ` and the template that dropped it; an `index.html` own section. Known case: the callout in `servicePage()` ("Not sure which one it is?") opens with `<button class="btn" type="button" data-book>` and closes with `</a>` around `Call ${BIZ.phone}` — replace the opening tag with `<a class="btn" href="tel:${BIZ.tel}">` so the pair matches and the number is a link |
   | 9 | Licence number shown | the template or section named by the selector (`BIZ.lic`; the full form is `CA Lic. No 1155035`) |
   | 10 | No placeholder text | wherever the selector points |
   | 11 | No invented figures | see "Flagged figures and unverified claims" below |

3. **Make each listed change, in the owner and nowhere else.** Smallest
   change that clears the flag. Do not restyle, reword or "improve" anything
   the report did not flag. Do not touch the files in the "never" list; if a
   flag can only be cleared there, leave it and record it as an open flag
   with the reason.

4. **Flagged figures and unverified claims (item 11).** The owner's rule:
   years in business, awards, team size, response times and prices are never
   stated anywhere. `AGENTS.md` §4 lists the claims already on the site.
   - A flagged figure of one of those kinds (for example the `15` "Years on
     the tools" counter, the `100%` counter, a price, a response time):
     remove the figure. Put a confirmed fact in its place only if the layout
     needs something there (the licence number, the service area, the
     address); otherwise put nothing.
   - Record every removal in `reports/needs-from-owner.md`, in the existing
     row for that claim under item 2: what was removed, from where, the date,
     the audit label and item id, and the words **"restore when owner
     confirms"** with what must be confirmed.
   - Wording the owner's rule explicitly permits is left untouched even when
     flagged: `Scheduled work — by appointment`, `Emergency line — call
     anytime`, `Emergency service: (310) 617-9503`, and — about the Emergency
     Plumbing service only — `24/7 response` and `Same-day and after-hours
     response` (`AGENTS.md` §2). Log it as an open flag, "permitted wording,
     not changed".
   - A flagged figure inside general plumbing copy (not about the business):
     reword that sentence without the figure, in the `SERVICES` table.
   - Unflagged §4 claims stay as they are. Do not go looking for them.
   - Never replace a removed figure with another unconfirmed one.
   Example: `examples/claim-removal.md`.

5. **Regenerate.** `node tools/build-services.cjs` — after every change to
   the generator, and once before hand-off even if only CSS changed (it must
   leave the tree unchanged then).

6. **Paste the partials into `index.html`** whenever `topbar()`, `nav()`,
   `footer()`, `stickyBar()`, `scripts()` or `FEATURED` changed:

   ```
   node .claude/skills/site-update/scripts/paste-partials.cjs --root .
   node .claude/skills/site-update/scripts/paste-partials.cjs --root . --write
   ```

   The first run is a dry run and lists `same` / `differs` per block with its
   current line range. Only the blocks you meant to change may say `differs`.
   The script refuses to write if a marker is missing or duplicated, or if
   the hero code would change.

## Part B — city pages (`areas/`)

Skip to Part C if the task is findings only and the city pages already exist.

Asked for one city only (or a few): steps 8 to 12 are the same, with just
those `CITIES` entries; the generator code (blocks A to F) goes in once. Link
only the cities that have a page in step 10. Self-check with
`check-city-copy.cjs --root . --allow-partial` while the set is incomplete. A
city page needs two sibling pages to link to, so a lone city fails C7 until
two of its four neighbours in site order exist: build those too, or hand off
with C7 and checklist items 14 and 15 recorded as open flags naming the
missing cities.

7. **Take the city list from `AGENTS.md` §2**, in site order, names exactly as
   written (16 names; "Palos Verdes" as is). Slug = lower case, spaces to
   hyphens: `areas/el-segundo.html`, `areas/playa-del-rey.html`.

8. **Put the generator code in `tools/build-services.cjs` itself** — not in a
   sibling `tools/build-areas.cjs`. Why: the generator has no
   `module.exports` and no main guard, so `require`-ing it would re-run the
   whole build and return nothing; and the dependency runs both ways —
   `nav()`, `footer()` and `servicePage()` need the city table (the "Areas"
   entry, the links back from each service page) while `cityPage()` needs
   `SERVICES`, `BY_SLUG`, `plate()` and the chrome functions. One file, one
   command, one source of truth.

   The reference implementation is
   `examples/generator-areas-reference.js.txt`, six blocks, each headed by
   where it goes:

   | Block | Adds | Where |
   | --- | --- | --- |
   | A | `CITIES`, `CITY_ORDER`, the build-time guard, `cityFeatured()`, `citySiblings()`, `cityBlocks()` | after `const BY_SLUG = …` |
   | B | nav entry `Areas` → `areas/index.html` | `nav()`, after the Services link |
   | C | footer entry `Areas` | `footer()`, in `.foot-mini`, after "All services" |
   | D | "Areas we cover" list linking all 16 city pages | `servicePage()`, end of the Related section |
   | E | `areaHead()`, `areaCta()`, `cityPage()`, `areasIndexPage()` | before the `write` section |
   | F | writes `areas/<slug>.html` and `areas/index.html` | after the `services/index.html` write |

   Use existing classes only (`svc-hero`, `plate`, `two-col`, `prose`,
   `ticks`, `rel-grid`, `area-list`, `idx-grid`, `cta-band`). Add no CSS for
   the city pages unless a later design-audit round flags them.

9. **Write the 16 `CITIES` entries** to the rules in "City copy rules"
   below. Fields written by hand: `name`, `lead`, `topic`, `desc`, `h2`,
   `body`, `side` (and `home: true` on Hawthorne only). Example of a finished
   entry and what it renders to: `examples/city-example.md`.

10. **Link the home page list.** In `index.html`'s own "MARKUP / SERVICE
    AREA" section, turn each `<li>City</li>` in `<ul class="area-list">` into
    `<li><a href="areas/<slug>.html">City</a></li>`. Change nothing else in
    that section.

11. **Regenerate and paste** (steps 5 and 6). The nav and footer blocks will
    say `differs` — that is the "Areas" entry.

12. **Self-check the copy**, fix, repeat until it is clean:

    ```
    node .claude/skills/site-update/scripts/check-city-copy.cjs --root .
    ```

    Fix by editing `CITIES` and regenerating — never by editing
    `areas/*.html`, and never by loosening `--max-share` / `--min-unique`.

## Part C — verify and hand off

13. **Fixed elements on every public page:**

    ```
    node .claude/skills/site-update/scripts/verify-fixed-elements.cjs --root .
    ```

14. **Diff scope.** Run `git status --short` and `git diff --stat`, read
    them, then:

    ```
    node .claude/skills/site-update/scripts/check-diff-scope.cjs --root . --allow reports/design-audit/
    ```

    Every changed file must be one you meant to change. Expected: the CSS
    file(s) you edited; `tools/build-services.cjs`; `services/*.html` and
    `areas/*.html` only as the generator wrote them; `index.html` only in the
    pasted blocks and the sections you listed in step 2;
    `reports/needs-from-owner.md`; `reports/site-update/<label>.md`. Revert
    anything else (`git checkout -- <path>`). A changed generated page with
    no generator change means someone hand-edited it: regenerate.
    The generator writes LF line endings. On a checkout made with
    `core.autocrlf=true`, `git status --short` can list every regenerated
    page as modified while `git diff --stat` shows nothing for it; go by
    `git diff --stat` and this script, which compare content.

15. **Go through `checklist.md`**, item by item, and record pass/fail for
    each in `reports/site-update/<label>.md`. This is completeness, not a
    grade. Fix what fails before handing off.

16. **Hand to the auditor.** Finish with: files changed, each change against
    its flag (page, item id), removals logged in `needs-from-owner.md`, open
    flags with reasons. Do not run `design-audit` yourself, do not write a
    score, do not say the work passes.

## The loop

Build → check → fix → re-check, at most 4 rounds.

- A round = this skill (builder), then `design-audit` with a new label
  (auditor, fresh context). The next round's input is that new report.
- Stop when the report has no failing item, or after round 4.
- After each round, note in `reports/site-update/<label>.md` the report's
  `summary.score` and the commit (or `git stash create` hash) holding that
  round's tree. If the orchestrator's task allows commits, commit each round
  on `agent-skills`; never push.
- **Keep the best.** If a later round scores lower than an earlier one,
  restore the earlier round's files (`git checkout <hash> -- index.html
  assets tools services areas`) and stop.
- **At the cap**, keep the best version and list every still-failing item in
  `reports/site-update/<label>.md` under "Open flags": page, item id, the
  auditor's message, and why it is open (permitted wording; needs a file this
  skill may not touch; needs an owner fact; fix regressed another item).

## City copy rules

The pages must be different from each other and say nothing that is not in
`AGENTS.md`. The way to get both: each city page explains a **different
plumbing topic in general terms**, and the only things said about the city
are its name and its place on the site's service-area list.

**What may vary per city**

1. The city name, exactly as in `AGENTS.md` §2.
2. Its relation to the shop, in one of two generated sentences and no other:
   Hawthorne — "Hawthorne is where our shop is: 4249 W 138th St #B,
   Hawthorne, CA 90250." Every other city — "<City> is one of the South Bay
   areas we cover from our shop in Hawthorne."
3. The lead topic. Each city leads with a different service, fixed by site
   order: city *i* leads with `SERVICES[i]` (Torrance → Emergency Plumbing,
   Inglewood → Drain Cleaning, Gardena → Hydro Jetting, El Segundo → Sewer
   Line Repair, Lawndale → Water Leak Detection, Hawthorne → Slab Leak
   Repair, Manhattan Beach → Repiping, Redondo Beach → Water Heaters, Hermosa
   Beach → Tankless Water Heaters, Westchester → Boiler Repair, Playa del Rey
   → Gas Line Repair, Carson → Backflow Prevention, Lomita → Toilet Repair,
   Harbor City → Shower Installation, Palos Verdes → Garbage Disposal, Marina
   del Rey → Bathroom & Kitchen Remodeling). No two cities share a lead; the
   generator throws if they do. The pairing is list order. It is not a claim
   that the topic is more common there, and the copy must never suggest it.
4. The explanation of that topic (`h2`, `body`, `side`): newly written,
   general plumbing knowledge — what the thing is, how the problem shows
   itself, how it is diagnosed, what the repair options are and what decides
   between them. At least 3 blocks in `body`, 2 in `side`, 8 or more body
   sentences that appear on no other city page.
5. The structure. Mix the block types (`p`, `h`, `ticks`, `qa`) differently
   from the pages either side in site order: one page opens with a
   definition then a checklist, the next with a comparison then questions,
   and so on.
6. Which services are featured, and in what order: eight, computed —
   the lead, the lead's four `rel` services, then three of the four
   never-lead services (`SERVICES[16..19]`) starting at `16 + (i mod 4)`.
   Cards show the service `name` and `tag` only.
7. Which sibling cities are linked: the two before and the two after in site
   order, wrapping round, under the heading "More areas we cover".
8. The title (`Plumber in <City>, CA | Nassim's Plumbing`), the H1
   (`Plumber in <City>, CA`) and a hand-written meta description (`desc`,
   155 characters or fewer, naming the city and the topic).

**What every city page carries, unchanged**

- Top bar, nav (with "Areas"), footer with the exact NAP, sticky bar,
  scripts — from the chrome functions.
- In `<main>`: a `data-book` button, a `tel:+13106179503` link showing
  `(310) 617-9503`, `CA Lic. No 1155035`.
- Links to the eight service pages, `../services/index.html`, four sibling
  city pages and `areas/index.html`. Every service page links back to every
  city page (block D).

**What may not appear on a city page**

- Distances, directions, drive times, response or arrival times; "nearby",
  "neighbouring", "next door", "around the corner", "minutes from".
- Neighbourhood names, street names other than the shop address, landmarks,
  ZIP codes other than 90250.
- Anything about the city's housing, building age, pipe materials, soil,
  water hardness or water supplier; population; "homes in <City>…",
  "<City> residents…", "<City>'s water…".
- "Our customers in <City> say…", any review, rating, testimonial or award.
- Counts of jobs, customers or years; team size; prices, "$", "%", "free",
  "flat", "no trip charge"; "insured"; guarantees or warranties.
- `24/7`, `24-hour`, `same-day` (permitted only where the site already has
  them, about Emergency Plumbing — a city page is new copy).
- Any figure in `<main>` other than the phone, the address and the licence.
- Any statement about how this business works beyond the confirmed facts:
  its name, address, phone, licence, that it serves the listed areas, the
  twenty services, and that you can call, text or book online.
- Sentences lifted from the service pages. Explain the topic afresh.
- Anything not in `AGENTS.md`. If a sentence needs a fact you do not have,
  cut the sentence and add a line to `reports/needs-from-owner.md`.

**A page that differs from another only by the city name fails.**

`check-city-copy.cjs` enforces this with documented limits: after every
listed city name is replaced by one token, two city pages may share at most
**40%** of their body sentences (shared ÷ the smaller page's count), and each
page needs at least **8** body sentences found on no other city page. A body
sentence is a sentence of five or more words inside a `<p>`, `<li>`, `<dt>`
or `<dd>` in `<main>`. It also fails a page on any banned pattern above, any
stray figure, a missing fixed element, a sentence of eight or more words
copied from a service page, a missing link, or a city missing from `areas/`.

## Scripts

| Script | What it does |
| --- | --- |
| `scripts/paste-partials.cjs --root <dir> [--only a,b] [--write]` | Replaces the six pasted blocks in `index.html` from `tools/*-root.html`, by marker; dry run unless `--write`; refuses if the hero code would change |
| `scripts/check-city-copy.cjs --root <dir> [--max-share 0.40] [--min-unique 8] [--allow-partial] [--json f]` | City-page self-check (uniqueness, banned patterns, fixed elements, links). `--allow-partial` is for fixtures with fewer than 16 cities |
| `scripts/verify-fixed-elements.cjs --root <dir> [--json f]` | Every public page: click-to-call, booking button, exact NAP in the footer, no NAP variant, licence |
| `scripts/check-diff-scope.cjs --root <dir> [--base HEAD] [--allow a,b]` | Working tree touches only site-update's files; forbidden paths and the hero code untouched |

All are CommonJS, Node built-ins only, exit 0 clean / 1 something found /
2 usage error. None of them is a grade.

## Never

- Never hand-edit `services/*.html` or `areas/*.html`.
- Never touch the Three.js hero code, `api/`, `supabase/`, `admin.html`,
  `operator.html`, `assets/booking.js`, `assets/chat.js`.
- Never fix something the report did not flag.
- Never state years in business, awards, team size, response times or
  prices; never write or imply a review; never invent a local detail.
- Never change the NAP, the phone link or the booking button, and never
  leave a public page without them.
- Never grade, score or approve the work. Never commit to or push `main`;
  never deploy.
