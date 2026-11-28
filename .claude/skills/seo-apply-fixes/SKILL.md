---
name: seo-apply-fixes
description: Build skill. Use after the auditor has run seo-audit and a reports/seo-audit/<label>.json exists with failing items, when the task is to apply those SEO findings to the site (titles, meta descriptions, headings, alt text, canonical, Plumber and Service schema, robots.txt, sitemap.xml, noindex on admin/operator, service-to-city links, broken links, Open Graph, page weight) and record the before and after. Also use when the owner supplies the live site URL and SITE_URL has to be filled in. It fixes only what the audit flagged, through tools/build-services.cjs for generated pages. It never grades its own work and never audits.
---

# seo-apply-fixes (build)

Changes files in this repo only. Fixes what `seo-audit` flagged, nothing else.
The auditor grades; you build. Facts come from `AGENTS.md` only.

## Hard limits

- Never hand-edit `services/*.html`, `areas/*.html` or any other generated
  page. Change the generator and re-run it.
- In `index.html` never touch the inline Three.js hero code (the `<script>`
  blocks from the `three.min.js` tag onward) or the hero markup's one `<h1>`.
- Never touch `api/`, `supabase/`, `assets/booking.js`, `assets/chat.js`.
- `admin.html` and `operator.html` may be touched only to keep them out of
  search indexes. Both already carry
  `<meta name="robots" content="noindex,nofollow">`: verify, do not rewrite.
- `vercel.json` is deploy configuration. Do not edit it (so no `X-Robots-Tag`
  header, no redirects, no `cleanUrls`). If a fix would need it, log an open
  flag instead.
- Schema describes only what is visible on the page. No review or rating
  schema. No `openingHours` / `openingHoursSpecification`. No `sameAs`, no
  Google Business Profile link, no email, no `foundingDate`, no prices.
- `telephone` in every JSON-LD block is exactly `+13106179503`.
- Never invent a fact, a figure or a URL. A missing fact becomes a line in
  `reports/needs-from-owner.md` and an open flag.
- Do not repeat or extend the unverified claims in `AGENTS.md` section 4 in any
  new title, description or schema (no "insured", "24/7", "flat quote", "no
  trip charge", years, response times).

## THE SITE_URL RULE (the owner's, verbatim)

> The live URL is unknown. Add `const SITE_URL = '';` as ONE empty constant
> near the top of `tools/build-services.cjs`; the generator emits canonical
> tags, og:url, absolute og:image, the robots `Sitemap:` line and `sitemap.xml`
> ONLY when SITE_URL is non-empty; while it is empty write no canonical tags
> and no sitemap, leave those audit items failing, and keep "live site URL"
> first in reports/needs-from-owner.md with what it unlocks. index.html's head
> gets the same treatment through a clearly marked generated block
> (`<!-- seo:head:start -->…<!-- seo:head:end -->`) that a script rewrites, so
> filling in SITE_URL later is one edit plus one command. Never invent a URL,
> never use a vercel.app guess.

What that means in practice:

- `SITE_URL` is declared once, in `tools/build-services.cjs`, as a plain string:
  `''` or `https://host` (https, no trailing slash, no path). Any other
  generator (for example one that writes `areas/`) reads it from there and
  never declares its own.
- While it is empty: audit items 6 (canonical), 9 (robots.txt: the audit wants
  a `Sitemap:` line), 10 (sitemap) and 15 (Open Graph: `og:url`) stay failing
  on every page, each with the flag `SITE_URL unknown`. That is the expected
  end state of the loop, not a defect to work round; log the four as open.
  Do not "fix" them with a relative canonical, a placeholder domain or a
  `*.vercel.app` address. If a stale `sitemap.xml` exists, the generator
  deletes it.
- When the owner supplies it: edit the one constant, then run
  `node tools/build-services.cjs` and
  `node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root .`
  (the one command, if step 5 chained the second into the first).

## Steps

1. **Read the brief and the audit.** Read `AGENTS.md`, `README.md` and
   `tools/build-services.cjs` in full. Find the latest audit in
   `reports/seo-audit/` (highest `round-<n>.json`, else the newest labelled
   file). If there is none, stop: ask for the auditor to run
   `node .claude/skills/seo-audit/scripts/audit.cjs --root . --label before`.
   You do not run the audit yourself.

2. **Snapshot the baseline once.**
   `node .claude/skills/seo-apply-fixes/scripts/record.cjs --root . --snapshot reports/seo-audit/<label>.json`
   It copies the audit to `reports/seo-audit/before.json` only if that file
   does not exist yet. An existing `before.json` is never overwritten.

3. **List the work.** From the audit JSON, write down every entry with
   `status: fail`: item id, page path (or `site`), flag text. That list is the
   whole scope of the round. An item that passes is not touched, and nothing
   that is not on the list is "improved".

4. **Put `SITE_URL` in place** (once; skip if it is already there). Add
   `const SITE_URL = '';` directly under the `ROOT` / `OUT` constants in
   `tools/build-services.cjs`. Look for the live URL only where the run spec
   says (README, `.env.example`, meta tags, hard-coded links); `AGENTS.md`
   records that it was not found, so it stays empty. Confirm "live site URL"
   is item 1 in `reports/needs-from-owner.md` with what it unlocks (canonical
   tags, `sitemap.xml`, the `Sitemap:` line, `og:url`, absolute `og:image`,
   `url` in the Plumber schema).

5. **Fix each flagged item in the place that owns it.** Use this map.

   | Item | Where the fix belongs |
   | --- | --- |
   | 1 title, 2 meta description (generated pages) | `tools/build-services.cjs`: add `title` and `desc` fields per row of `SERVICES` and use them in the head template of `servicePage()`; the fixed strings in `indexPage()`. Today's template (`<name> in the South Bay, CA \| Nassim's Plumbing`) runs past 60 characters for the longer names, and the description is `lede.slice(0,155)`, which cuts mid-word: replace both with written values, do not just shorten the slice. Add the field only to the rows the audit flags and let the template fall back to today's pattern for the rest (`${svc.title \|\| plain + ' in the South Bay, CA'}`), so unflagged pages come out byte-identical. The template appends ` \| Nassim's Plumbing` (20 characters), which leaves 40 for the written part. Write `&amp;` for an ampersand in a `title` field. |
   | 1, 2 (`index.html`) | Hand edit of the `<title>` and `<meta name="description">` lines in the `index.html` head. |
   | 1, 2 (city pages) | The data table of the generator that writes `areas/<slug>.html`. |
   | 3 one H1, 4 heading order | The page template in the generator. The footer's `h4` headings come from `footer()`; if they are what breaks the order, fix `footer()`, re-run, and paste `tools/footer-root.html` over the footer block in `index.html` (README partial rule). Keep the class names and the look; if the fix would change the rendered design, log it as open instead. Tested 2026-11-28: turning the footer `<h4>` into `<h3>` (with the `.foot-tg h4` rules in `assets/site.css` renamed to match) clears this item on every page but makes design-audit item 2 fail on every page ("heading text is set in Inter, brief says Fraunces"), because the brief records the footer label as `.foot-tg h4`. Do not make that change on your own: log item 4 as open with that reason, for the orchestrator to settle together with the brief. The `<h3>` cards directly under the `<h1>` on `services/index.html` are a second, separate flag (`indexPage()`). `index.html` body headings: hand edit, never the hero `<h1>`. |
   | 5 image alt | `nav()` / `footer()` / page templates in the generator, then paste the changed partial into `index.html`. Alt text for the logo is the business name (`Nassim's Plumbing` / `Nassim's Plumbing LLC`), nothing added. |
   | 6 canonical | Generator head template, emitted only when `SITE_URL !== ''`, as `SITE_URL + '/' + <the page's path exactly as the site links to it>` (home page: `SITE_URL + '/'`). `index.html`: the `seo:head` block (step 6). Empty `SITE_URL`: leave failing. |
   | 7 Plumber schema | `index.html` JSON-LD, by hand or through the optional `seo:plumber` block (step 6). `name` `Nassim's Plumbing LLC` (straight apostrophe), `telephone` `+13106179503`, address parts exactly as `AGENTS.md` section 1. Remove any rating, review or hours key. `url` only when `SITE_URL` is set. |
   | 8 Service schema | The JSON-LD in the head template of `servicePage()`. The provider `telephone` is hard-coded there as `+1-310-617-9503`: change it to `${BIZ.tel}`. `serviceType`, `provider` (name, telephone, address) and `areaServed` only. |
   | 9 robots.txt | Written by the generator at the repo root, every run: `User-agent: *`, `Allow: /`, `Disallow: /admin.html`, `Disallow: /operator.html`, `Disallow: /api/`, plus `Sitemap: <SITE_URL>/sitemap.xml` only when `SITE_URL !== ''`. Never hand-written. |
   | 10 sitemap.xml | Written by the generator from the same page list it builds (home, `services/index.html`, every service page, every city page), only when `SITE_URL !== ''`; deleted by the generator when it is empty. Never lists `admin.html` or `operator.html`. No `lastmod` unless it comes from a real, recorded date. Never hand-written, so it cannot drift from the pages. |
   | 11 admin/operator noindex | Verify the `noindex,nofollow` meta tag in both files and the two `Disallow` lines in the generated `robots.txt`. Edit either file only if the tag is missing. Not `vercel.json`. |
   | 12 service ↔ city links | In the generators: service pages link to city pages `../areas/<slug>.html`, city pages link to `../services/<slug>.html`, driven by the data tables (2 to 4 city links per service page, plain anchors such as "Drain cleaning in Hawthorne, CA"). Only cities in `AGENTS.md` section 2, only pages that exist. If there are no city pages yet, log the item as open: creating them is `site-update`'s job. |
   | 13 broken internal links | The template or data row that produces the link (`rel` slugs, `nav()`, `footer()`); in `index.html`, the pasted partial or a hand edit outside the hero. |
   | 14 viewport | Head template in the generator; `index.html` head by hand. |
   | 15 Open Graph | Head templates in the generator (`servicePage()` has three tags; `indexPage()` has none): `og:title`, `og:description`, `og:type`, and `og:image` / `og:url` under the SITE_URL rule: while `SITE_URL` is empty emit a relative `og:image` (`../assets/logo.png`; the audit then only needs it non-empty) and no `og:url`; when it is set emit `SITE_URL + '/assets/logo.png'` and `og:url`. One helper that returns the canonical, `og:url` and `og:image` lines for a page path keeps the head templates (`servicePage()`, `indexPage()`, `areaHead()`) the same. `index.html`: its head, with `og:image` / `og:url` inside the `seo:head` block. Do not reuse `svc.short` where it carries an unverified claim (for example "24/7 response"). |
   | 16 page weight | Add `width`, `height` and `loading="lazy"` (not on above-the-fold images) to `img` tags in `nav()` / `footer()` and paste the partials. `assets/logo.png` (900 × 720, shown at 144 × 115 px) may be resized or re-encoded only if the result is visually unchanged at every rendered size in `brief/design-brief.md` section 5 and the transparent background is kept, using tools already installed; there is no image library in this repo and none may be added without a devDependency decision by the orchestrator. If that cannot be shown, leave the file and log item 16 as open. |

   Titles and descriptions: follow the keyword pattern in `AGENTS.md`
   (`<service> <city> CA`, `plumber Hawthorne CA`, `South Bay plumber`, …),
   one main phrase per page, written as a sentence a person would read. Title
   30 to 60 characters, description 70 to 160, counted on the decoded text.
   Every page's title and description is unique. No keyword lists, no phrase
   repeated, no city list in a title.

   Make the generator write `robots.txt` and (when allowed) `sitemap.xml` in
   its "write" section, from the page list it already has. If you add a final
   line that runs `sync-index-head.cjs` from the generator, use
   `child_process.execFileSync(process.execPath, [...])` and let a refusal
   fail the build loudly.

6. **`index.html` head: the generated block.**
   a. One time, by hand: replace the line
      `<meta property="og:image" content="assets/logo.png">` with two lines,
      `<!-- seo:head:start -->` and `<!-- seo:head:end -->`. Remove any
      canonical, `og:url` or `og:image` tag elsewhere in the head.
   b. Optional, one time, by hand: put `<!-- seo:plumber:start -->` on the line
      above the Plumber `<script type="application/ld+json">` and
      `<!-- seo:plumber:end -->` on the line below its `</script>`. Then the
      script keeps `name`, `telephone`, `address`, `identifier`, `image` and
      `url` in step with `BIZ` and `SITE_URL`, keeps every other key as it
      is, and removes rating, review and hours keys.
   c. Run `node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root . --check`
      and then the same without `--check`. `--check` exits 3 and prints
      "would change" when the block is out of date (that is the normal first
      result), 0 when in sync, 1 on a refusal. It refuses until step 4 has put
      `SITE_URL` in the generator, so do step 4 first.
   The script never inserts markers and never executes the generator. It
   refuses, changing nothing, when the markers are missing or duplicated or
   outside `<head>`, when a tag it owns also exists outside its block, when
   `SITE_URL` is not `''` or `https://host`, when it is a `vercel.app` address,
   or when the rewrite would differ anywhere outside the markers. A refusal is
   fixed by hand, never by editing the script.

7. **Rebuild and self-check the build (not a grade).**
   `node tools/build-services.cjs`, then paste any changed `tools/*-root.html`
   partial over its block in `index.html` (top bar, nav, featured grid, footer,
   sticky bar, scripts), then run the sync script. Paste with
   `node .claude/skills/site-update/scripts/paste-partials.cjs --root .` (dry
   run, then `--write`): it finds the blocks by marker and refuses to touch
   the hero code. Run the generator twice; the second run must change nothing.
   site-update's `check-diff-scope.cjs` lists `robots.txt` and `sitemap.xml`
   as out of scope unless run with `--allow robots.txt,sitemap.xml`. Run `git status --short` and
   `git diff --stat`: every changed file must be one you meant to change, and
   none of the do-not-touch paths may appear. Go through `checklist.md`.

8. **Hand over to the auditor.** Give the auditor only this: "run seo-audit,
   label `round-<n>`" (`node .claude/skills/seo-audit/scripts/audit.cjs --root . --label round-<n>`).
   Do not say what you changed or what you expect. Do not run or read the
   audit as a self-assessment before handing over.

9. **Loop: build → check → fix → re-check, at most 4 rounds.** After each
   audit, repeat steps 3 to 8 from the new `round-<n>.json`, fixing only what
   it flags. Stop when every item passes or after round 4. If a round passes
   fewer items than the best earlier round, undo that round's edits (restore
   the files you changed in it, re-run the generator and the sync script) so
   the best version is the one kept.

10. **Final audit and record.** The auditor runs the audit with
    `--label after` on the kept version. Then:
    `node .claude/skills/seo-apply-fixes/scripts/record.cjs --root .`
    writes `reports/seo-audit/before-after.md`: score before, score after, the
    per-item table, the rounds, every open flag. It runs seo-audit's
    `compare.cjs` and appends its table; if that script is missing or fails it
    builds the table from the two JSON files alone. See
    `examples/before-after.md` for the shape.

11. **Log.** In `reports/PROGRESS.md`: rounds used, items passed before and
    after (figures from `before-after.md` only), every open flag with its
    reason, and the files changed. In `reports/needs-from-owner.md`: keep
    "live site URL" first; add a line for anything else an open flag is
    waiting on. Report back in under 200 words. Do not commit unless the task
    says so.

## Commands

```
node .claude/skills/seo-apply-fixes/scripts/record.cjs --root . --snapshot reports/seo-audit/<label>.json
node tools/build-services.cjs
node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root . --check
node .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs --root .
node .claude/skills/seo-apply-fixes/scripts/record.cjs --root .
```

Auditor's commands (not yours):

```
node .claude/skills/seo-audit/scripts/audit.cjs --root . --label round-<n>
node .claude/skills/seo-audit/scripts/compare.cjs reports/seo-audit/before.json reports/seo-audit/after.json
```
