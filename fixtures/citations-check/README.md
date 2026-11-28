# citations-check fixtures

Test drafts in the format of `.claude/skills/citations-check/draft-format.md`.
Each of `good/` and `bad/` is laid out like `citations/drafts/`
(`<directory-slug>/<writer>-r<round>.md`).

## Run

```
node .claude/skills/citations-check/scripts/test-fixtures.cjs
```

Runs both sets, compares with the table below, writes nothing into the repo.
Exit 0 means every result is as expected.

By hand (pick a scratch folder for `--out`; do not write fixture scores into
`citations/scores/`):

```
node .claude/skills/citations-check/scripts/check.cjs --all fixtures/citations-check/good --out <scratch>/good
node .claude/skills/citations-check/scripts/check.cjs --all fixtures/citations-check/bad --out <scratch>/bad
```

Expected exit codes: `good` 0, `bad` 1.

## Expected results

| Draft | Score | Result | Failed items | What is planted |
| --- | --- | --- | --- | --- |
| `good/google-business-profile/a-r1.md` | 10 | PASS | none | nothing |
| `good/yelp/a-r1.md` | 10 | PASS | none | nothing (uses the two permitted hours lines and an UNKNOWN email) |
| `bad/yelp/a-r1.md` | 4 | FAIL | 1, 6 | name `Nassims Plumbing`; address without `#B`; phone `310-617-9503`; `License #1155035`; "serving the South Bay for 20 years, 5-star rated, 24/7"; "best", "insured", "Free estimates", "team of 12 plumbers", "30 minutes", "satisfaction guarantee"; Hours `Open 24 hours`; service `24/7 Emergency Plumbing` |
| `bad/bing-places/a-r1.md` | 1 | FAIL | 2, 3, 4 | Long description of 727 characters (limit 500); primary category `Handyman`, secondary `Roofing Contractor`; "Plumber Hawthorne CA" stuffing, a list of 11 place names and a list of 11 service keywords |
| `bad/angi/a-r1.md` | 7 | FAIL | 5 | clean on its own; `bad/facebook` copies both of its descriptions |
| `bad/facebook/a-r1.md` | 4 | FAIL | 5, 7 | both descriptions copied from `bad/angi`; no `## Licence` section; `## Services` empty |

Items 1 and 6 are gates (a fail caps the score at 4). Every other failed item
costs 3 points. Pass is 8 or higher.

Real reports produced from these fixtures are in
`.claude/skills/citations-check/examples/`.
