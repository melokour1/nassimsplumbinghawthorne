# geo-audit fixtures

Test inputs for `.claude/skills/geo-audit/scripts/audit.cjs`. These are not
site pages and are never published (the audit, and every other site walk,
skips `fixtures/`).

## Commands (from the repo root)

```
node .claude/skills/geo-audit/scripts/audit.cjs --root fixtures/geo-audit/good --label _selftest-good
node .claude/skills/geo-audit/scripts/audit.cjs --root fixtures/geo-audit/bad  --label _selftest-bad
```

Reports land in `reports/geo-audit/_selftest-*.json|md`. Delete them after a
test run.

## good/ - expected: exit 0, 7 of 7 items pass, all three pages 100%

| Page | Type | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `index.html` | home | pass | pass | n/a | n/a | pass | pass | pass |
| `services/drain-cleaning.html` | service | pass | pass | pass | pass | pass | pass | pass |
| `areas/hawthorne.html` | city | pass | pass | pass | pass | pass | pass | pass |

`index.html` carries the home page's stats counter `24` + "Hour emergency
line" (read as "24 Hour emergency line"). That is wording the site already
states and the owner's Hours rule permits; it is listed in
`.claude/skills/design-audit/scripts/permitted-wording.json` for `index.html`
only, so item 5 passes and its `detail` names entry
`home-counter-24-hour-emergency-line`.

Written only from confirmed facts in `AGENTS.md` (name, address, phone,
licence number, service area, service names, the two hours lines). FAQ answers
about plumbing are general and make no claim about the business. The service
page marks its FAQ with `<h3>` questions; the city page uses
`<details><summary>`, so both question formats are exercised. The footer
carries the NAP so the test also proves the footer is not what makes item 2
pass.

## bad/ - expected: exit 1, 0 of 7 items pass

| Page | Type | Score | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `services/drain-cleaning.html` | service | 0% | fail | fail | fail | fail | fail | fail | fail |
| `areas/hawthorne.html` | city | 86% | pass | pass | pass | fail | pass | pass | pass |

`services/drain-cleaning.html` fails for these reasons:

1. Rambling intro: a question and an exclamation, 82 words, no service name,
   no business name or "plumb" word.
2. Business name, service name and city appear only in the nav and footer.
3. No FAQ section.
4. No FAQPage JSON-LD.
5. "90% of homes..." and "9 out of 10 owners..." with no source; the
   unpermitted hours claim "24-hour response in 30 minutes, 24/7." (flags
   "24/7", "24-hour", "30 minutes"); and the permitted counter wording
   "24 Hour emergency line" in the wrong place (permitted on `index.html`
   only, so here it is still a figure).
6. No "Last updated" date.
7. Filler: "when it comes to", "we pride ourselves", "second to none",
   "state-of-the-art", "top-notch", "one-stop shop", "look no further".

`areas/hawthorne.html` is correct except for item 4: its FAQPage schema does
not match the visible FAQ (one answer reworded, one visible question missing
from the schema, one schema question that is not on the page). It shows that a
mismatch fails item 4 on its own.

The statistic and the marketing claims in `bad/` are invented on purpose to
trip the checklist. Never copy text from `bad/` into the site.
