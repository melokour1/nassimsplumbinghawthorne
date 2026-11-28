---
name: geo-audit
description: Use to score how quotable the site's pages are for AI answer engines (GEO, generative engine optimization) - in the GEO phase before and after every geo-rewrite pass, and whenever someone asks for a GEO audit, an "AI-readiness" or quotability check, or whether pages have a direct answer, an FAQ, FAQ schema, sourced figures, a last-updated date or filler. Check skill, run by the auditor - it scores and flags against checklist.md only and never edits anything.
---

# geo-audit (check)

Scores every public page against the seven items in `checklist.md` and writes
a report. This is a CHECK skill:

- It never edits a page, the generator, a fixture or any other file. It only
  writes its report files under `reports/geo-audit/`.
- It scores and flags against `checklist.md` only. If you notice anything that
  is not one of the seven items (SEO, design, tone, a doubtful claim, a broken
  link), do not flag it, do not mention it in the report, and do not fix it.
- Fixes belong to `geo-rewrite`, run by the builder. The auditor never sees
  how the work was drafted.

## Steps

1. Read `AGENTS.md` and `checklist.md` (this folder). Do not read drafting
   notes or builder summaries.

2. Pick a label for this run: `before`, `round-1`, `round-2`... or `after`.
   Use letters, digits, dot, dash and underscore only.

3. Run the script from the repo root:

   ```
   node .claude/skills/geo-audit/scripts/audit.cjs --root . --label <label>
   ```

   - It finds the public pages (home, `services/`, `areas/`; it skips
     `admin.html`, `operator.html`, `tools/`, `fixtures/`, `reports/` and the
     other non-site folders), reads the main content of each, and decides all
     seven items.
   - It writes `reports/geo-audit/<label>.json` and
     `reports/geo-audit/<label>.md`. `--out <dir>` changes the folder.
   - Exit code 0 = all seven site items pass. 1 = at least one fails.
     2 = bad arguments or no pages found (fix the command and re-run; this is
     not an audit result).

4. Judgment step, items 1 and 3 only. Open the section "For the judgment
   step" at the end of `<label>.md`. For each page listed there as borderline,
   read its first two sentences and its FAQ questions as printed, and decide:

   - Item 1: do the two sentences actually say what the page's service (or
     page) is and who provides it where? A page can meet the word proxy and
     still not answer (overturn to fail), or answer plainly while missing the
     proxy on a technicality (overturn to pass).
   - Item 3: are the questions ones a customer would really ask about this
     page's service or city? Overturn to fail if they are marketing lines with
     a question mark; overturn to pass if a real customer question was
     rejected only for its wording.

   You may overturn the script on items 1 and 3 only, never on 2, 4, 5, 6 or
   7, and only by applying the wording of `checklist.md` - not a new concern.
   If you overturn nothing, skip to step 6.

5. Record each overturn in `reports/geo-audit/<label>-overrides.json`:

   ```json
   [
     { "path": "services/drain-cleaning.html", "id": 1, "status": "pass",
       "reason": "Names drain cleaning, Nassim's Plumbing LLC and Hawthorne; missed the proxy only because the service is written 'cleaning drains'." }
   ]
   ```

   Then re-run with the same label so the report and scores include it:

   ```
   node .claude/skills/geo-audit/scripts/audit.cjs --root . --label <label> --overrides reports/geo-audit/<label>-overrides.json
   ```

   The script refuses an override for any other item, or one without a
   reason. Overturned items are marked in the report with the script's
   original result and your reason.

6. Report back, in under 200 words: the label; site score (`itemsPassed` of
   7) and `averagePageScore`; each failing item with its checklist number and
   how many pages fail it; any overturns and why; the two report paths. Say
   nothing that is not on the checklist.

   When the task is to check or re-check one page: the script has no
   single-page option. Run the whole audit as in step 3, then report that
   page's row from the "Pages" table (its score and its seven results) and its
   flags, plus the site score, and say which is which.

## Output

`reports/geo-audit/<label>.json`:

```
{ label, date, root,
  pages: [ { path, type, score,
             items: [ { id, name, status: "pass"|"fail"|"n/a", flags,
                        detail?, borderline?, overturned? } ],
             evidence: { firstTwoSentences, firstTwoSentencesWords, faqQuestions } } ],
  summary: { itemsTotal: 7, itemsPassed, score, averagePageScore,
             items: [ { id, name, status, applies, failing } ] } }
```

- `pages[].score` = the page's quotability score: passed items / applicable
  items, as a percentage.
- `summary.itemsPassed` = site items that pass on every page where they apply.
  `summary.score` = `itemsPassed` / 7 as a percentage.
  `summary.averagePageScore` = mean of the page scores.

A real report from the good fixture is in `examples/`.

## Files

- `checklist.md` - the seven items and exactly how each is decided.
- `scripts/audit.cjs` - the audit (Node built-ins only).
- `scripts/site-terms.json` - business name, cities and service names the
  audit looks for, copied from `AGENTS.md`. Update it when `AGENTS.md` changes.
- `scripts/filler-phrases.json` - the filler phrase list for item 7.
- `../design-audit/scripts/permitted-wording.json` - not ours: design-audit's
  list of hours wording the site already states (e.g. the home counter
  "24 Hour emergency line"). Item 5 reads it directly so the two skills cannot
  drift, and exempts each string only in the place the file records (see
  checklist item 5). The script stops with exit 2 if that file is missing or
  malformed. Change it only through design-audit, with its `AGENTS.md` source.
- `examples/good-fixture.md`, `examples/good-fixture.json` - example output.
- Test inputs: `fixtures/geo-audit/` (see its README for the expected results).

## Limits of the script

- Items 1 and 3 are word proxies; that is what step 4 is for.
- It reads the HTML as written. Text that only JavaScript adds is not seen,
  except count-up numbers (`data-count`).
- Item 5 treats a whole paragraph as sourced when it has one external link,
  `<cite>`, "Source:" or "according to <Name>"; it does not check that the
  source supports the figure. Figures written out in words ("ninety percent")
  are not detected, apart from "one in five" style ratios ("twenty-four hour"
  is not caught). When permitted wording matches, the page's item 5 `detail`
  names the entry.
