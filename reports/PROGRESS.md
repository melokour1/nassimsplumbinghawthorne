# Progress

Branch: `agent-skills`. Last updated: 2026-11-28, end of phase 1.

| # | Phase | Status | Notes |
| --- | --- | --- | --- |
| 1 | Setup: read repo, resolve unconfirmed facts, AGENTS.md, CLAUDE.md, folders, four subagents | done | See "Phase 1 result" below |
| 2 | Write `brief/design-brief.md` | not started | |
| 3 | Build all nine skills | not started | |
| 4 | Test every skill (3 prompts each; good/bad fixtures) | not started | |
| 5 | Design: design-audit, site-update, re-audit | not started | |
| 6 | SEO: seo-audit, seo-apply-fixes, re-audit | not started | |
| 7 | Citations: citations-write, citations-check, finals | not started | |
| 8 | GEO: geo-audit, geo-rewrite, re-audit | not started | |
| 9 | Regression: re-run design-audit and seo-audit | not started | |
| 10 | Outreach assets from before/after scores | not started | |
| 11 | `reports/FINAL.md` and the pull request | not started | |

## Next

Phase 2: write `brief/design-brief.md` from `assets/site.css` and
`assets/ui.css` (the site as it is).

## Phase 1 result

- Cities: 16-name list from the repo (`index.html:259-264`), fallback not used.
- Live site URL: not found. `SITE_URL` stays empty; no canonical, no sitemap.
- Email: none on the site; omitted.
- Hours: only the wording recorded in `AGENTS.md` §2.
- Existing unverified claims recorded in `AGENTS.md` §4 and
  `reports/needs-from-owner.md` item 2.
- Public pages: 22 (`index.html`, `services/index.html`, 20 service pages).
- Tooling: Node v24.19.0, npm 12.0.2, Chrome and Edge installed, no
  `node_modules/` yet.

## Notes for later phases

- `tools/build-services.cjs:6` hard-codes `ROOT` to
  `C:/Users/moham/OneDrive/Desktop/Nassimsplumbing`, which does not exist here.
  Run unchanged, the generator writes `services/` outside the repo. The first
  phase that touches the generator must make `ROOT` relative to the script
  (the repo root is the script's parent folder). With `ROOT` corrected, the
  output is byte-identical to the committed `services/` files.
- `tools/build-services.cjs:648-651` opens a `<button class="btn" data-book>`
  labelled "Call (310) 617-9503" and closes it with `</a>` (every service
  page, "Not sure which one it is?" callout).
- `services/index.html` is generated too (`indexPage()`), and has no JSON-LD
  and no Open Graph tags.
- `SITE_URL` constant has not been added yet (phase 1 did not touch `tools/`).

## Blocked

Nothing blocked.

## How to resume

Read `reports/run-spec.md`, then continue from the first phase in the table
above that is not marked done, on branch `agent-skills`.
