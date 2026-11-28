---
name: seo-audit
description: Use when the on-page and technical SEO of this site needs scoring — before seo-apply-fixes (the "before" audit), after it (the re-check in the build, check, fix, re-check loop), in the regression phase, or whenever someone asks to audit, score or check the SEO of the pages, titles, meta descriptions, headings, canonicals, schema, robots.txt, sitemap.xml, internal links, Open Graph tags or page weight. Check skill - it scores every public page against the 16 items in checklist.md and flags failures. It never edits anything and never raises a concern that is not on the checklist.
---

# seo-audit (check skill)

Scores every public page of the site against `checklist.md` (16 pass/fail
items) with a script, and writes a JSON and a markdown report.

Rules of a check skill, all binding:

- Score and flag against `checklist.md` only. If something looks wrong but is
  not one of the 16 items, do not mention it.
- Never edit any file of the site, the generator, `AGENTS.md` or another
  skill. The only files this skill writes are its two report files.
- Do not soften, re-interpret or skip an item, and do not change a threshold
  so that a page passes. A failing item is reported as failing.
- Report what the script found. Do not add findings from your own reading of
  the pages.

## Steps

1. Read `AGENTS.md` (facts) and `checklist.md` in this folder (the 16 items,
   how each is decided, the thresholds).
2. Pick a label for this run: `before`, `after-round-<n>`, `regression`, or
   the label your task gives you. Labels starting with `_selftest` are for
   throwaway runs and are deleted afterwards.
3. From the repo root, run:

   ```
   node .claude/skills/seo-audit/scripts/audit.cjs --root . --label <label>
   ```

   It writes `reports/seo-audit/<label>.json` and
   `reports/seo-audit/<label>.md`. `--out <dir>` changes the folder. Exit code
   0 means all 16 items pass, 1 means at least one fails, 2 means the command
   was wrong. Exit code 1 is a result, not an error: do not retry it.
4. Read `reports/seo-audit/<label>.md`. Do not re-check the pages by hand and
   do not change any flag.
5. If the report says `SITE_URL: unknown`, items 6, 10 and 15 fail with the
   flag `SITE_URL unknown — see reports/needs-from-owner.md`. That is the
   owner's rule. Report them as failing and as open flags; they cannot be
   fixed until the owner gives the live site URL.
6. To compare two runs (seo-apply-fixes calls this):

   ```
   node .claude/skills/seo-audit/scripts/compare.cjs reports/seo-audit/<before>.json reports/seo-audit/<after>.json
   ```

   It prints a markdown table (item, before, after, change) to stdout.
7. Return a short result: the label, the score (`N/16`), the average page pass
   rate, the number of pages audited, the failed item numbers each with its
   number of failing pages, and the path of the report. Nothing else. The
   fixes belong to `seo-apply-fixes`, run by the builder.

   When the task is to check or re-check one page: still run the whole audit
   as in step 3 (there is no single-page mode, because titles, descriptions,
   links and the sitemap are judged against the other pages). Then return that
   page's own line from the "Pages" table (pass rate, failed items) and its
   flags from "Flags by page", plus the site score, and say which is which.

## Report shape (JSON)

`reports/seo-audit/<label>.json`:

```
{ label, date, root, siteUrl, siteUrlSource,
  pages: [ { path, passPct, passed, applicable, htmlBytes, assetBytes,
             items: [ { id, name, status: "pass"|"fail", flags: [text] } ] } ],
  site:  site-level results (items 9, 10, 11, 12),
  items: [ one entry per checklist item, with id, name and status ],
  summary: { itemsTotal: 16, itemsPassed, score: "N/16", pagesAudited,
             averagePagePassPct, budget, heaviest } }
```

A page's `items` holds only the items that apply to it.

## What the script reads

- Public pages: every `.html` file under the root, except the folders
  `node_modules`, `tools`, `fixtures`, `reports`, `outreach`, `brief`,
  `citations`, `.claude`, `.git`, `websiteinspirationvideo`,
  `nassimsplumbinginfo` and any other folder starting with a dot.
- `admin.html` and `operator.html` are not public. They are checked for
  item 11 only.
- `SITE_URL`: the `const SITE_URL = '...'` line in
  `tools/build-services.cjs`. If that constant is there, it decides (an empty
  value means unknown). If the constant is not there at all, the script uses
  the origin of the canonical tags when every canonical agrees on one;
  otherwise SITE_URL is unknown.
- Service pages are `services/<slug>.html` (not `services/index.html`). City
  pages are `areas/<city-slug>.html` (not `areas/index.html`).

## Files

- `checklist.md` — the 16 items, how each is decided, thresholds.
- `scripts/audit.cjs` — the audit. Node built-ins only, read-only on the site.
- `scripts/compare.cjs` — before/after table from two audit JSON files.
- `examples/good-fixture.md`, `examples/good-fixture.json` — a real report
  (16/16) from `fixtures/seo-audit/good/`.
- `examples/compare-bad-to-good.md` — real output of `compare.cjs`.
- Test inputs: `fixtures/seo-audit/good/`, `fixtures/seo-audit/bad/`,
  expected results in `fixtures/seo-audit/README.md`.

## Limits of the script (do not work around them by hand)

- It reads the files on disk. It does not run JavaScript, so an element id
  that only a script creates is not seen as a `#fragment` target.
- External links are not fetched. Only links to local files are checked.
- Page weight counts files referenced in the HTML (images, scripts,
  stylesheets, icons). Files loaded from inside CSS or by scripts, and
  anything from another domain (fonts, CDN scripts), are not counted.
