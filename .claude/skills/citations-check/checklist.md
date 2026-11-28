# citations-check checklist

Seven items, each pass or fail. An item fails when it has one or more flags.
Items 1 to 7 are decided by `scripts/check.cjs`; item 4 has one extra judgment
step (the read-aloud test) decided by the auditor. Nothing outside these seven
items is scored or flagged.

Facts come from `AGENTS.md` (read by the script at run time). Limits and
categories come from `directories.json`. Draft layout: `draft-format.md`.
"Free text" below means the Short description, the Long description and every
Services entry.

## 1. NAP matches AGENTS.md character for character (gate)

Pass when all of these hold:

- `## Business name` is exactly `Nassim's Plumbing LLC` (straight apostrophe,
  with `LLC`).
- `## Address` is exactly `4249 W 138th St #B, Hawthorne, CA 90250`.
- `## Phone` is exactly `(310) 617-9503`.
- `## Licence` is exactly `CA Lic. No 1155035`.
- In the free text: every mention of the business name (anything shaped like
  "Nassim… Plumbing", with or without "LLC") is exactly the full name; every
  phone number is exactly the display phone; every piece of the street address
  (`4249`, `138th`) sits inside the exact address or the exact street line
  `4249 W 138th St #B`; every licence number is exactly the licence string.

A missing NAP section is item 7, not item 1.

## 2. Within the directory's character limits

Pass when, against that directory's `limits` in `directories.json`:

- Business name ≤ `name`; Short description ≤ `shortDescription`; Long
  description ≤ `longDescription`. Characters are counted on the trimmed
  value, including spaces, punctuation and line breaks.
- Services has ≤ `servicesMax` entries and each entry is ≤ `serviceItem`.

All limits are currently `unverified` conservative values (see
`directories.json` → `ownerMustConfirm`). The check is against the file, not
against the live form.

## 3. Correct categories

Pass when, against that directory's `categories` in `directories.json`:

- `## Primary category` is one of `primary`, spelled exactly.
- Every entry in `## Secondary categories` is one of `secondary`, spelled
  exactly, not repeated, not equal to the primary.
- The number of secondary categories is ≤ `limits.secondaryCategoriesMax`.
  `None` is zero entries and passes.

## 4. Natural keywords

Lists and thresholds: `scripts/keywords.json`. The business name and the
address are removed before counting. Checked on the Short description and the
Long description separately. Pass when, in each:

- at least one service keyword is present (a service from AGENTS.md §1 or
  `plumber` / `plumbing`);
- at least one place term is present (one of the 16 served places, `South
  Bay` or `Los Angeles County`);
- no keyword group and no exact phrase of 3 to 5 words appears more than
  twice per 100 words. Allowed count = 2 × ceil(words ÷ 100): 2 for a
  description of up to 100 words, 4 for 101 to 200;
- no list of more than 5 place names in a row, and no list of more than 6
  service keywords in a row (a list is keywords separated only by commas,
  `and`, `or`, `&` or `CA`);
- the read-aloud test passes (auditor, SKILL.md step 5). It fails only when
  one of these is true of a description, and the flag must say which and
  where: (a) a keyword phrase is used in a way nobody would say it aloud, for
  example a search phrase dropped in with no joining words; (b) a sentence
  exists only to carry keywords and tells the reader nothing; (c) a sentence
  cannot be read aloud as a grammatical sentence. Nothing else is judged.

## 5. Unique description per directory

The draft is compared with the same writer's latest-round draft for every
other directory in the same drafts folder (Long with Long, Short with Short).
Name, address, phone and licence are replaced by placeholders first, so the
NAP itself never counts as copying. Pass when, for every other draft:

- the descriptions are not identical;
- they share ≤ 60% of their 5-word sequences (shared sequences ÷ the number
  in the shorter description);
- no sentence of 8 or more words is the same in both.

With no other drafts by that writer yet, the item passes and the report says
so; it is checked again on the next run.

## 6. No unverifiable claims (gate)

Pass when all of these hold:

- No pattern in `scripts/claims.json` matches the free text: years in
  business, ownership claims, awards / accreditation / certification, team
  size, response times or speed, hours wording (`24/7`, `24-hour`, days,
  times, "after-hours", "anytime"), prices and pricing, guarantees and
  warranties, superlatives and rankings (best, #1, top-rated), reviews and
  ratings, insured / bonded, invented figures, links or web addresses, and
  the site claims AGENTS.md §4 lists as unverified. The two hours lines
  AGENTS.md §2 permits are exempt. `24/7 response` and `Same-day and
  after-hours response` are not exempt: AGENTS.md §4 says they must not be
  repeated in citations.
- Every Services entry names a service from AGENTS.md §1.
- `## Website` is the UNKNOWN line while AGENTS.md logs the site URL as
  unknown; otherwise it is a value that appears in AGENTS.md. Same for
  `## Email` when present.
- `## Hours` is the UNKNOWN line or exactly the two lines AGENTS.md §2
  permits.

## 7. No missing required field except those logged as unknown

Pass when every section in that directory's `requiredFields` is present once
and not empty; only Website, Hours and Email are `UNKNOWN`; Services lists at
least one service; Secondary categories is a list or `None`.

## Scoring

Start at 10. Subtract the weight of each failed item. Minimum 1.

| Item | Weight |
| --- | --- |
| 1 NAP | gate: a fail caps the score at 4 |
| 2 Character limits | 3 |
| 3 Categories | 3 |
| 4 Natural keywords | 3 |
| 5 Unique description | 3 |
| 6 Unverifiable claims | gate: a fail caps the score at 4 |
| 7 Required fields | 3 |

Possible scores: 10 (all pass), 7 (one non-gate item failed), 4 (two failed,
or any gate failed), 1 (three or more failed). **Pass at 8 or higher**, which
with these weights means every item passes. A draft is never passed with an
open flag.

## Flags

Each flag names the field, quotes the offending text and says what is wrong.
Flags never contain rewritten copy. They may quote the exact NAP value from
AGENTS.md and the accepted category names from `directories.json`, because
those are fixed facts, not copy.
