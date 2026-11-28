# Run spec (owner's instructions, verbatim)

This is the owner's brief for the `agent-skills` run. reports/PROGRESS.md says
which phase is next. Every subagent reads this file first.

```
PROJECT: nassimsplumbing
Repo: melokour1/nassimsplumbinghawthorne (existing static site on Vercel).
Job: add agent skills and subagents to this repo, then use them to audit
and improve the site for design, SEO, citations and GEO (generative
engine optimization). Do not rebuild the site. Read README.md first.

=====================================================================
RUN MODE: ONE RUN, NO QUESTIONS, NO STOPS
=====================================================================
- Do every phase below in this one run. Never stop to ask me anything
  and never wait for approval.
- You are the orchestrator. Hand each phase to a subagent with a fresh
  context and a written task, so your own context stays small. Keep
  only each subagent's short result.
- When a fact is missing, do not guess and do not ask. Apply the rule
  given for it under BUSINESS FACTS, add a line to
  reports/needs-from-owner.md, and carry on.
- After every phase, commit and update reports/PROGRESS.md (phase,
  status, what is next). If the run is ever cut off, the message
  "continue from reports/PROGRESS.md" must be enough to resume.
- Work on one branch, agent-skills. Open ONE pull request at the very
  end. Never push to the default branch: that deploys the live site.
- Never deploy, never submit to a directory, never send a message,
  never touch Vercel or Supabase settings. The pull request is my
  approval step.
- If a step fails twice, log it in reports/PROGRESS.md as blocked with
  the error, skip it, and continue with everything that does not
  depend on it.

=====================================================================
BUSINESS FACTS
=====================================================================
Confirmed (from the repo):
Business name (exact):  Nassim's Plumbing LLC
Address:                4249 W 138th St #B, Hawthorne, CA 90250
Phone:                  (310) 617-9503   [tel:+13106179503]
License:                CA Lic. No 1155035
Service area:           South Bay, Los Angeles County, CA
Tagline:                Quality Work. Honest Service.
Services (20 pages):    backflow prevention, bathroom & kitchen
                        remodeling, boiler repair, commercial plumbing,
                        drain cleaning, emergency plumbing, garbage
                        disposal, gas line repair, hydro jetting,
                        repiping, service agreements, sewer line repair,
                        shower installation, slab leak repair, tankless
                        water heaters, toilet repair, water filtration,
                        water heaters, water leak detection, water
                        softeners
Brand colors:           ink #050d1c, navy #0d1f3d, brand #16264d,
                        steel #8ea3c4, mist #c3d3ea, white #f2f7ff,
                        aqua #3fe0d0 (accent), amber #ffc24a (accent)
Fonts:                  Fraunces (headings), Inter (body)
Logo:                   assets/logo.png, assets/mark.png
Competitors:            Sal's Plumbing, S.O. Plumbing Inc.,
                        Rapid Action Rooter
Keyword pattern:        "<service> <city> CA" for every service and
                        city, plus: plumber Hawthorne CA, emergency
                        plumber Hawthorne, South Bay plumber, drain
                        cleaning Hawthorne, water heater repair
                        Hawthorne, licensed plumber South Bay

Not confirmed. Find it yourself, else apply the rule:
Cities served:   Use the city list in the service-area map in
                 assets/site.js. If there is none, use: Hawthorne,
                 Lawndale, Gardena, Inglewood, El Segundo, Manhattan
                 Beach, Hermosa Beach, Redondo Beach, Torrance,
                 Lomita, Carson. Log which list you used.
Live site URL:   Look in the repo (README, .env.example, meta tags,
                 any hard-coded links). If you cannot find it, set
                 SITE_URL as one empty constant in
                 tools/build-services.cjs, write no canonical tags and
                 no sitemap, leave those audit items failing, and put
                 it first in needs-from-owner.md.
Email:           Use one only if it is already in the site. Else omit.
Hours:           Use only what the site already states. Never write
                 "24/7" or "24-hour" unless the site already says so.
                 Else leave hours out of schema and citations.
Years in business, awards, team size, response times, prices:
                 Never state any of these anywhere.
Reviews and testimonials:
                 Never write, quote or imply any. No review schema.
Google Business Profile and existing listings:
                 Unknown. Do not link to any.

Never invent facts, numbers, reviews, awards, rankings or sources.

=====================================================================
WHAT ALREADY EXISTS (do not break it)
=====================================================================
- No framework, no build step. index.html plus services/.
- All 20 service pages are GENERATED by tools/build-services.cjs from
  one data table. Never hand-edit services/*.html; change the table
  and run `node tools/build-services.cjs`. index.html is the one page
  the generator does not own; paste regenerated nav and footer
  partials into it as the README describes.
- index.html has an inline Three.js r128 hero with two documented
  workarounds. Do not touch the hero code.
- Do not touch api/, supabase/, admin.html, operator.html,
  assets/booking.js or assets/chat.js, except to keep admin.html and
  operator.html out of search indexes.
- Plumber schema is already in index.html.
- Known gaps: no robots.txt, no sitemap.xml, no AGENTS.md, no
  CLAUDE.md, no .claude/ folder, no per-city service-area pages.

=====================================================================
FILES TO ADD
=====================================================================
AGENTS.md              single briefing, facts only: everything under
                       BUSINESS FACTS and WHAT ALREADY EXISTS, plus
                       conventions and layout. No procedures.
CLAUDE.md              one line: @AGENTS.md
.claude/skills/<name>/ one folder per skill
.claude/agents/        the four subagents
brief/design-brief.md  tokens, type scale, spacing, components, logo
                       usage, documented FROM assets/site.css and
                       assets/ui.css. It records the site as it is.
outreach/              outreach assets and exports
citations/             drafts, scores, final listings
reports/               audit reports, PROGRESS.md, needs-from-owner.md,
                       FINAL.md
fixtures/              good and bad test inputs for each check skill

=====================================================================
SKILL SHAPE
=====================================================================
- SKILL.md: the frontmatter description says WHEN to use the skill;
  the body says HOW, as numbered steps.
- scripts/: anything deterministic. Executed, not loaded into context.
- examples/: at least one example of good output.
- checklist.md: numbered items, each pass or fail.

Two kinds, never mixed:
- CHECK skills score and flag against checklist.md. They never edit
  and never raise concerns that are not on the checklist.
- BUILD skills change files in this repo only.
Every loop is build, check, fix, re-check. It stops when every item
passes or after 4 rounds. At the cap, keep the best version and log
the open flags.

=====================================================================
SUBAGENTS (.claude/agents/)
=====================================================================
1. builder: runs build skills.
2. auditor: runs check skills only. Never edits. Fresh context; never
   sees how the work was drafted.
3. citation-writer-a: concise, keyword-led listings.
4. citation-writer-b: benefit-led listings from the same facts.
The builder never grades its own work.

=====================================================================
THE NINE SKILLS
=====================================================================
outreach-assets (build)
  One-page SEO audit summary, before/after search-result mockups,
  pitch one-pager, social graphics, in the site's brand. HTML/SVG,
  exported to PNG and PDF by script into outreach/. Figures come only
  from this repo's own audit reports.

design-audit (check)
  A script serves the site locally and screenshots every page at
  desktop and mobile widths. Checklist: colors match brief tokens;
  Fraunces and Inter per the scale; contrast meets WCAG AA; no
  clipped or overflowing text; logo per the brief; consistent
  spacing; one clear call to action above the fold; phone shown as
  (310) 617-9503 and linked to tel:+13106179503; license number
  shown; no placeholder text; no invented figures.

site-update (build)
  Applies design-audit findings. Adds one service-area page per city,
  generated by the same script pattern as the service pages, each
  with unique copy built only from confirmed facts. Keeps
  click-to-call, the booking button and the exact NAP on every page.

seo-audit (check)
  Scripts check every public page. Checklist: unique title within
  length; unique meta description within length; exactly one H1;
  H2-H6 in order; alt text on every image; canonical tag; Plumber
  schema valid and matching the NAP character for character; Service
  schema on each service page; robots.txt correct; sitemap.xml lists
  every public page; admin.html and operator.html not indexable;
  internal links between service and city pages; no broken links;
  mobile viewport; Open Graph tags; page weight within budget.

seo-apply-fixes (build)
  Applies the seo-audit findings, through tools/build-services.cjs
  for generated pages. Re-runs the audit and records before and after.

citations-write (build)
  Listings for Google Business Profile, Yelp, Bing Places, Apple
  Business Connect, Yellow Pages, Angi, Nextdoor, BBB, Thumbtack and
  Facebook: name, address, phone, license, categories, short and long
  description, services. Both writers draft independently and revise
  only from the auditor's flags.

citations-check (check)
  Scores each draft 1-10. Checklist: NAP matches AGENTS.md character
  for character, including "Nassim's Plumbing LLC" and "#B"; within
  each directory's character limits; correct categories; natural
  keywords; unique description per directory; no unverifiable claims;
  no missing required field except the ones logged as unknown. Stop
  at 8 or higher, or after 4 rounds.

geo-audit (check)
  Scores how quotable each page is for AI answer engines. Checklist:
  direct answer in the first two sentences; business, service and
  city named plainly; FAQ section with real customer questions about
  that service; FAQ schema; no unsourced statistic; visible
  last-updated date; no vague filler.

geo-rewrite (build)
  Fixes only what geo-audit flags, through the service table for
  generated pages. FAQ answers explain the service in general terms
  and make no claim about this business beyond the confirmed facts.

=====================================================================
PHASES (run all, in order)
=====================================================================
1.  Setup: read the repo, resolve the unconfirmed facts by their
    rules, write AGENTS.md, CLAUDE.md, folders, four subagents.
2.  Write brief/design-brief.md.
3.  Build all nine skills, one subagent per skill.
4.  Test every skill: three realistic prompts each; every check skill
    must pass its good fixture and fail its bad one. Fix and re-test
    until they do, max 4 rounds.
5.  Design: design-audit on the current site, site-update,
    re-audit. Loop.
6.  SEO: seo-audit, seo-apply-fixes, re-audit. Loop.
7.  Citations: citations-write and citations-check for every
    directory. Final listings go in citations/final/, one file each,
    ready for me to paste.
8.  GEO: geo-audit, geo-rewrite, re-audit. Loop.
9.  Regression: re-run design-audit and seo-audit on the finished
    site and fix anything the later phases broke.
10. Outreach: build the outreach assets from the before and after
    scores.
11. Write reports/FINAL.md and open the pull request.

reports/FINAL.md contains: what was built; before and after scores
for design, SEO and GEO; every page added or changed; every open flag;
everything blocked and why; and the needs-from-owner list in priority
order with what each item unlocks.
```

## Orchestrator notes for subagents

- The repo is at `C:\Users\moham\Desktop\Nassimsplumbing`. Work only inside it.
- Branch: `agent-skills`. Never check out, commit to, or push `main`. Never push
  at all unless your task says so. Never touch the `owner` remote.
- The repo's subagent definitions in `.claude/agents/` are not registered as
  agent types in the orchestrating session. When your task says "you are the
  builder / auditor / citation-writer-a / citation-writer-b", read that file in
  `.claude/agents/` and follow it as your role. Likewise "run skill X" means
  read `.claude/skills/X/SKILL.md` in this repo and follow its numbered steps
  (not any same-named skill offered by a Skill tool, which belongs to a
  different project).
- No network actions beyond `npm install` of dev tooling and loading the fonts /
  CDN scripts the site already references. No deploys, no directory
  submissions, no messages.
- End every task with a short result (under 200 words): what changed, scores,
  open flags, anything blocked.
