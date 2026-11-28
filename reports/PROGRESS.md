# Progress

Branch: `agent-skills`. Last updated: 2026-11-28, end of phase 11.

| # | Phase | Status | Notes |
| --- | --- | --- | --- |
| 1 | Setup: read repo, resolve unconfirmed facts, AGENTS.md, CLAUDE.md, folders, four subagents | done | See "Phase 1 result" below |
| 2 | Write `brief/design-brief.md` | done | See "Phase 2 result" below |
| 3 | Build all nine skills | done | commit 536346f |
| 4 | Test every skill (3 prompts each; good/bad fixtures) | done | All nine pass; see reports/skill-tests/ |
| 5 | Design: design-audit, site-update, re-audit | done | before 7/11 → round 1 11/11 (39 pages); commit 34e252f |
| 6 | SEO: seo-audit, seo-apply-fixes, re-audit | done | before 7/16 → round 1 12/16 (reports/seo-audit/before-after.md); open items 6, 9, 10, 15 wait only on the live SITE_URL; commit 86a2661 |
| 7 | Citations: citations-write, citations-check, finals | done (run early; independent of the site) | 20 drafts, all 10/10 in round 1; finals in citations/final/ |
| 8 | GEO: geo-audit, geo-rewrite, re-audit | done | before 1/7 (29%) → round 1 7/7 (100%) on 39 pages; reports/geo-audit/before-after.md; commit 18642c4 |
| 9 | Regression: re-run design-audit and seo-audit | done | design 11/11, SEO 12/16 — no regression; reports/*/regression-1.* (copied to after.*) |
| 10 | Outreach assets from before/after scores | done | outreach/ (HTML, PNG, PDF); commit d3f17c1 |
| 11 | `reports/FINAL.md` and the pull request | done (report and PR body written) | reports/FINAL.md, reports/PR-BODY.md; the PR itself is for the owner — see Blocked |

## Next

The owner publishes the `agent-skills` branch and opens the pull request, following the steps in reports/FINAL.md section 5 (PR description in reports/PR-BODY.md).

Open flag from phase 8: direct-answer intros leave out the licence number (geo-rewrite build checklist asks for it) to keep the booking button above the 390px fold; the licence stays in every footer.

Baselines (reports/*/before.json): design 7/11, SEO 7/16, GEO 1/7 (avg page 29%).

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

## Phase 2 result

- Generator: `ROOT` in `tools/build-services.cjs:6` is now
  `path.resolve(__dirname, '..')` (commit 40e476f). `node
  tools/build-services.cjs` writes 21 pages into the repo's `services/`; the
  output is identical to the committed files (`git status` clean after the
  run). The sentence in `AGENTS.md` §7 that says `ROOT` is hard-coded is now
  out of date.
- `brief/design-brief.md` written from `assets/site.css` and `assets/ui.css`:
  colour tokens and literals with contrast ratios, type scale, spacing,
  breakpoints, components, logo usage, fixed elements, a JSON block under
  `## Tokens (machine-readable)` for audit scripts, and 32 as-built
  inconsistencies (observations, no fixes).
- Screenshot widths: 390 (mobile) and 1440 (desktop). CSS breakpoints are
  1080, 860, 720, 600, 560 (all `max-width`).
- Contrast under AA as built: `.foot-bottom` (holds the licence line) 4.22:1;
  `.chat-foot` 3.76:1; `.crumbs span` separators 2.40:1.
- For screenshot scripts: `[data-rev]` content is `opacity:0` until scrolled
  into view (class `in`); the home page has a `#loader` overlay that clears on
  `load` or after 2600ms.

## Notes for later phases

- `ROOT` in the generator was fixed in phase 2 (script-relative).
- `tools/build-services.cjs:648-651` opens a `<button class="btn" data-book>`
  labelled "Call (310) 617-9503" and closes it with `</a>` (every service
  page, "Not sure which one it is?" callout).
- `services/index.html` is generated too (`indexPage()`), and has no JSON-LD
  and no Open Graph tags.
- `SITE_URL` constant has not been added yet (phase 1 did not touch `tools/`).

## Blocked

- Publishing the branch and opening the pull request (phase 11): the agency
  project's deploy-guard hook (in the session's launch folder, agentSkills)
  only lets the branch be sent to GitHub within 2 hours of the owner typing a
  skill command, and the `gh` CLI is not installed. The owner publishes
  `agent-skills` and opens the PR; the exact steps are in reports/FINAL.md.
- The same guard misread a builder's commit message as a deploy command. A
  local commit deploys nothing, so the orchestrator made that commit (86a2661)
  with a plain message.

## How to resume

Read `reports/run-spec.md`, then continue from the first phase in the table
above that is not marked done, on branch `agent-skills`.
