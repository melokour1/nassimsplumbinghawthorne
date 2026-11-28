---
name: design-audit
description: Checks the rendered design of the site, or of any folder of HTML pages, against the 11-item design checklist (brand colours, Fraunces and Inter per the type scale, WCAG AA contrast, clipped or overflowing text, logo use, spacing, one call to action above the fold, phone format and tel link, licence line, placeholder text, invented figures) and saves desktop and mobile screenshots of every page. Use when asked to audit, score, check or review the design, look, brand consistency, contrast, mobile layout or screenshots of the site; before and after site-update; and in the regression pass after SEO or GEO changes. Check skill - it scores and flags only and never edits a file.
---

# design-audit (check)

This is a CHECK skill. It scores and flags against `checklist.md` and nothing
else. It never edits a page, a stylesheet, the generator or the brief, and it
never raises a concern that is not one of the 11 checklist items. If you
notice something else while reading a report or a screenshot, leave it out.
Fixes belong to the `site-update` build skill, run by the builder.

Inputs: a folder of HTML pages (the repo root for the real site),
`brief/design-brief.md` (tokens, type scale, spacing, logo) and `AGENTS.md`
(confirmed facts and unverified claims). Network is used only for the fonts
and CDN script the pages already reference.

## Steps

1. Pick a label for the run: letters, digits, dot, dash, underscore. Use
   `before`, `after-round-1`, `regression` and so on, so earlier reports are
   not overwritten.

2. From the repo root, run the script. It takes about 75 seconds for the 22
   public pages.

   ```
   node .claude/skills/design-audit/scripts/audit.cjs --root . --label <label>
   ```

   Options: `--out <dir>` (reports; default `reports/design-audit/`),
   `--shots <dir>` (screenshots; default `reports/screenshots/<label>/`),
   `--only <text>` (one page when the text is its exact path, such as
   `index.html` or `services/drain-cleaning.html`; otherwise every page whose
   path contains the text, such as `services/`),
   `--brief <file>`, `--concurrency <1-8>` (default 4). `CHROME_PATH` selects
   the browser.

   When asked to check or re-check one page, use `--only <its path>` and say
   in the result that the score covers that page only, not the site.

3. Read the exit code: `0` every item passes, `1` at least one item fails,
   `2` the run itself failed (bad arguments, no browser, no pages). On `2`,
   fix the invocation and run again; do not report a score.

4. Read `reports/design-audit/<label>.md` (summary table, per-page table,
   flags). Use `reports/design-audit/<label>.json` for the full flag list:
   `pages[].items[]` each have `id`, `name`, `status` (`pass`, `fail`, `n/a`),
   `flags[]` (`widths`, `message`, `selector`) and `notes[]`;
   `summary` has `itemsTotal`, `itemsPassed`, `score` and `perPage`.

5. Report exactly what the script found: the score (`itemsPassed` of 11, and
   the average page percentage), each failing item with its flags, and the
   notes for "not measurable" contrast, fonts decided from the declared
   stack and permitted wording skipped by item 11. Quote flags as written. Do not add, soften, merge away or re-judge a
   flag, and do not propose design changes that are not the direct reverse of
   a flag.

6. Screenshots are in `reports/screenshots/<label>/`, one full-page PNG per
   page per width (`<page>-1440.png`, `<page>-390.png`). They are evidence for
   the reader and are not versioned. Open one only to show where a flag is;
   a screenshot never changes a pass or a fail.

7. In a build, check, fix, re-check loop: hand the flags to the builder, and
   after the fix run step 2 again with a new label. Stop when the exit code is
   `0` or after 4 rounds; at the cap, record the open flags from the last
   report.

## How a result is decided

- `checklist.md` states, for each item, exactly what passes.
- A page passes an item only if it passes at 1440 and at 390. The site passes
  an item only if every public page passes it. `score` is the number of items
  that pass for the site, out of 11.
- Public pages are every `.html` file under `--root`, except `admin.html` and
  `operator.html` in the root and anything under `node_modules`, `tools`,
  `fixtures`, `reports`, `outreach`, `brief`, `citations`, `.claude`, `.git`,
  `websiteinspirationvideo` and `nassimsplumbinginfo`.

## What the script does to the page (and what it does not)

It only reads the files under `--root`. Inside the browser tab it makes
transitions and animations instant, scrolls the page once from top to bottom,
and adds the reveal class from the brief's `screenshotNotes` to anything still
hidden, so the measurements and screenshots are of a settled page. None of
that is written to disk.

## Limits

- Contrast over the WebGL hero, the drawn map, images and SVG is reported as
  "not measurable", never as pass or fail.
- Canvas content (the Three.js scene, the drawn map) and the pixels of images
  are not inspected for colour.
- Only the resting state is audited: no hover or focus states, no open mobile
  menu, booking modal or chat panel.
- Overlays drawn with `::before` / `::after` are checked for colour but are
  not part of a contrast background.
- Item 11 finds figures by pattern. It cannot tell a confirmed figure from an
  unconfirmed one beyond the confirmed strings listed in the checklist and the
  permitted wording below.

## Permitted wording (item 11)

The owner's hours rule allows wording the site already states. Item 11
therefore skips the exact strings in `scripts/permitted-wording.json`, each
only in the place that file names, with the `AGENTS.md` section it comes from:
`24/7 response` on the Emergency Plumbing related-work card of a service page
and at the start of the emergency page's `og:description`, and the home-page
counter `24 Hour emergency line`. The report lists each skipped string as a
note on item 11; include those notes in the result. Any other `24/7` or
`24-hour` wording, the same strings anywhere else, and every other figure
still fail. Do not add an entry to make a flag go away: an entry is added only
after the owner's rule and `AGENTS.md` section 2 record that wording, and
`checklist.md` item 11 is updated with it.

## Fixtures

`fixtures/design-audit/good/` must exit `0` with 11/11. `fixtures/design-audit/bad/`
must exit `1`. See `fixtures/design-audit/README.md`. Example reports from
both are in `examples/`.
