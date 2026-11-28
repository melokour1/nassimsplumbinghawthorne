---
name: outreach-assets
description: Use when the site audits have before and after reports and the owner needs material to show the result - a one-page SEO audit summary, before/after search-result mockups of the real titles and meta descriptions, a pitch one-pager and social graphics, all in the site's brand and exported to PNG and PDF in outreach/. Use it in the outreach phase, or whenever someone asks for an audit summary, one-pager, before/after mockup or social graphic for Nassim's Plumbing LLC. Build skill - it writes files in outreach/ only and sends nothing.
---

# outreach-assets (BUILD)

Builds four kinds of asset from templates, filled by script, and exports them.

| Asset | File in `outreach/` | Format |
| --- | --- | --- |
| SEO audit summary | `seo-audit-summary.html` | Letter, one page |
| Search-result mockups | `serp-before-after.html` | Letter, 4 pages of the site per sheet |
| Pitch one-pager | `pitch-one-pager.html` | Letter, one page |
| Social graphics | `social-1080x1080-<slug>.html`, `social-1200x630-<slug>.html` | exact pixel size |

Exports land in `outreach/png/` and `outreach/pdf/`.

## The figure rule (the owner's, verbatim)

**Figures come only from this repo's own audit reports.**

What that means here:

- `collect.cjs` is the only script that reads reports. Every number it writes to
  `outreach/data.json` is `{ "value": n, "source": "<file path>" }`.
- `build.cjs` reads `data.json` and nothing else. A figure that is not there is
  rendered as "not measured", never as a number.
- Every figure on a page has a small "Source: reports/…" footnote under it.
- Never type a number into a template or into `data.json` by hand.
- No ranking, traffic, lead, revenue or timeline figure. No reviews, ratings or
  testimonials. No guarantee. Each page carries the line
  "Search results are not guaranteed."
- Business facts (name, address, phone, licence, tagline, service area, service
  names) are read from `AGENTS.md`. Nothing else about the business is stated.

## Inputs

- `reports/design-audit/before.json` and `after.json`
- `reports/seo-audit/before.json` and `after.json`
- `reports/geo-audit/before.json` and `after.json`
- `reports/needs-from-owner.md`
- Report shape, as the three audit scripts write it: `{label, date,
  pages:[{path, items:[{id, name, status, flags}]}], summary:{itemsTotal,
  itemsPassed, score, …}}`. `status` is `pass`, `fail`, `na` or `n/a`.
  seo-audit adds `site:[…]` (site-wide checks such as robots.txt) and a
  top-level `items:[…]` with its verdict per item; design-audit and geo-audit
  keep their verdicts in `summary.items`. `summary.score` is a string
  (`"14/16"`) in design-audit and seo-audit and a number (percent of items
  passed) in geo-audit, which also has `averagePageScore`. `collect.cjs` counts
  page results from `pages` only, takes pass/fail from the audit's own
  verdicts, shows a site-wide check as "site check: pass/fail", and never
  reads flag text. The big figure on every score card is items passed /
  items total.
- The "before" titles and meta descriptions come from git:
  `git show <before-ref>:<path>`. The default ref is `origin/main`.

## Steps

1. Read `AGENTS.md`, `reports/run-spec.md` (BUSINESS FACTS) and
   `brief/design-brief.md` (sections 1, 2 and 5: tokens, type, logo).
2. Check the six report files exist. If the "before" or "after" file of an
   audit has another name, do not rename it: pass it to step 3 with
   `--design-before <file>`, `--design-after`, `--seo-before`, `--seo-after`,
   `--geo-before`, `--geo-after`. If a report truly does not exist, carry on:
   its figures will read "not measured". Do not fill the gap.
3. Collect the data:
   `node .claude/skills/outreach-assets/scripts/collect.cjs --before-ref origin/main`
   Read what it prints: the six scores with their source files, the page
   counts, the number of open flags, and every warning. Options:
   `--serp-pages index.html,services/<slug>.html,…` (pages in the mockups),
   `--social-services <slug>,<slug>` (service slugs from `AGENTS.md`),
   `--pages-from audit` (take the added/changed page lists from the audit
   reports instead of git), `--out <dir>`.
4. Build the pages:
   `node .claude/skills/outreach-assets/scripts/build.cjs`
5. Check the HTML before exporting:
   `node .claude/skills/outreach-assets/scripts/verify.cjs --no-exports`
   Fix every FAIL. Fix the cause (a report, a template, an option), never the
   generated HTML and never `data.json`.
6. Export:
   `node .claude/skills/outreach-assets/scripts/export.cjs`
   To redo one kind only, rebuild and export just that kind, then run step 7
   as usual: `build.cjs --only social` then `export.cjs --only social`
   (`--only` on export matches file names; the other exports are kept).
   It needs Chrome or Edge (`CHROME_PATH` overrides the path) and network
   access to Google Fonts for Fraunces and Inter.
7. Run the full self-check:
   `node .claude/skills/outreach-assets/scripts/verify.cjs`
   If check K fails, a figure in `data.json` no longer equals its source
   report: run step 3 again. Never edit `data.json`.
   If check J says content is outside its page, rebuild with lower list caps
   and export again: `build.cjs --max-flags <n> --max-pages <n> --max-fixed <n>
   --max-needs <n>` (defaults 5, 24, 5, 6). The page then says that more items
   are in the reports.
8. Open the PNGs in `outreach/png/` and look at each one: nothing clipped, logo
   on its white tile, Fraunces headings, Inter body, footnotes readable.
9. Go through `checklist.md`. Every item must pass before handing over.
10. Hand over: list the files written, the verify output, and any open flag
    (missing report, "not measured" figure, `your-domain` placeholder). The
    auditor grades the pages with design-audit. The builder does not grade
    them.

## Rules for the templates

- Templates are in `templates/`. `brand.css` holds the tokens (ink `#050d1c`,
  navy `#0d1f3d`, brand `#16264d`, steel `#8ea3c4`, mist `#c3d3ea`, white
  `#f2f7ff`, aqua `#3fe0d0`, amber `#ffc24a`), Fraunces for headings and Inter
  for body, as in the design brief.
- Logo: `assets/logo.png` and `assets/mark.png` are dark artwork. They always
  sit on a white (`#f2f7ff`) tile with rounded corners, as on the site. Never
  recolour, stretch or redraw them.
- Search-result mockups are a neutral, generic card. They never copy a search
  engine's logo, name, colours or interface. They carry the label
  "Search result preview — illustrative". No star ratings, no review counts,
  no position number.
- The display address uses `SITE_URL` from `tools/build-services.cjs`. While it
  is empty the card shows `your-domain` and the page says why.
- Social graphics carry the brand, the tagline, the phone, the licence and one
  service name. No claims and no figures.
- A slot in a template is `{{name}}` (escaped text) or `{{{name}}}` (HTML built
  by `build.cjs`). Add a new figure by adding it to `collect.cjs` with its
  source, never by writing it in a template.

## Sample data

`examples/` holds fake audit reports (`sample-reports/`), the `sample-data.json`
that `collect.cjs` makes from them, and the page that `build.cjs` renders from
it (`seo-audit-summary.html`). Their labels say "SAMPLE" and "fake data", and
every asset built from them carries a "SAMPLE DATA — NOT A REAL RESULT" banner.
`collect.cjs` and `build.cjs` refuse to put sample data in `outreach/`. To try
the chain, use a temp folder:

```
node .claude/skills/outreach-assets/scripts/collect.cjs --reports .claude/skills/outreach-assets/examples/sample-reports --sample --out <temp dir>
node .claude/skills/outreach-assets/scripts/build.cjs  --out <temp dir>
node .claude/skills/outreach-assets/scripts/export.cjs --out <temp dir>
node .claude/skills/outreach-assets/scripts/verify.cjs --out <temp dir> --reports .claude/skills/outreach-assets/examples/sample-reports
```

## Scripts

| Script | Does |
| --- | --- |
| `scripts/collect.cjs` | Reads the audit reports, `needs-from-owner.md`, `AGENTS.md` and git; writes `outreach/data.json` with a source on every number |
| `scripts/build.cjs` | Renders `templates/` from `data.json` only |
| `scripts/export.cjs` | PNG (social exact size, pages at 2x) and PDF (Letter, backgrounds on); waits for fonts; writes `export-manifest.json`; `--only <text>` exports matching files only |
| `scripts/verify.cjs` | Build-side self-check, PASS or FAIL per check. Not a grade |
| `scripts/lib.cjs` | Shared helpers and the fixed wording (figure rule, honest line, banned words) |
