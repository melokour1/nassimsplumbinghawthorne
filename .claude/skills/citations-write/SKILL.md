---
name: citations-write
description: Use when directory listings (citations) for Nassim's Plumbing LLC need to be drafted, revised from the auditor's flags, or turned into paste-ready final sheets — Google Business Profile, Yelp, Bing Places, Apple Business Connect, Yellow Pages, Angi, Nextdoor, BBB, Thumbtack and Facebook. Use it for phase 7 of the run, whenever someone asks for a listing, citation, business description or categories for a directory, and when a citation writer is told to revise a draft. BUILD skill; it writes files under citations/ only and never submits anything to a directory. Scoring is done by citations-check, never here.
---

# citations-write (BUILD)

Writes two independent drafts of every directory listing, revises them from
the auditor's flags, and produces one paste-ready file per directory in
`citations/final/`. Nothing is ever submitted, posted or sent: this skill only
writes files in this repo. The owner pastes the final sheets by hand.

## Who does what

| Role | Does | Never |
| --- | --- | --- |
| orchestrator or `builder` | runs the two scripts, hands out the writing and checking | writes or edits description copy, scores a draft |
| `citation-writer-a` | concise, keyword-led drafts: `a-r<round>.md` | reads any `b-r*.md` file |
| `citation-writer-b` | benefit-led drafts: `b-r<round>.md` | reads any `a-r*.md` file |
| `auditor` | runs `citations-check`, writes `citations/scores/` | edits a draft |

## Files

| Path | Written by |
| --- | --- |
| `citations/drafts/<directory-slug>/<writer>-r<round>.md` | `scaffold.cjs`, then the writer |
| `citations/scores/<directory-slug>/<writer>-r<round>.json` (and a readable `.md` beside it) | the auditor (`score` 1–10, pass at 8; `items[].flags`) |
| `citations/final/<directory-slug>.md`, `citations/final/README.md` | `finalize.cjs` |

Directory slugs, each directory's fields, form order, character limits and
allowed categories come from `.claude/skills/citations-check/directories.json`.
Read limits from that file (the scaffold copies them into each draft). Never
state a limit or a category from memory.

A draft has these eleven headings, in this order: Business name, Address,
Phone, Licence, Website, Hours, Primary category, Secondary categories, Short
description, Long description, Services. While `AGENTS.md` says there is no
contact email, the scaffold adds a twelfth, `Email`, pre-filled with the
UNKNOWN line (the format's optional section), so the missing email is logged
in every draft. The format is defined by
`.claude/skills/citations-check/draft-format.md`; the scaffold's output follows
it. See `examples/draft-good.md`.

## Who runs which step

The citation writers have no shell. They do step 1, step 3 and the writing
half of step 5, and nothing else. The orchestrator (or the `builder`) runs the
scripts in steps 2, 5 and 7; the `auditor` runs step 4. One full pass, from
the repo root:

```
node .claude/skills/citations-write/scripts/scaffold.cjs                      # step 2, once
#   writers A and B fill their own r1 files (separate contexts)               # step 3
node .claude/skills/citations-check/scripts/check.cjs --all citations/drafts --out citations/scores   # step 4, auditor
node .claude/skills/citations-write/scripts/scaffold.cjs --next-round         # step 5: copies failed drafts to the next round, prints the flags
#   writers revise only their new r<n+1> files, from their own score files    # step 5
#   repeat the last three lines until --next-round creates 0 files
node .claude/skills/citations-check/scripts/check.cjs --all citations/drafts --out citations/scores   # last scores, auditor
node .claude/skills/citations-write/scripts/finalize.cjs                      # step 7
```

`check.cjs` exits 1 while any draft is below 8; that is a result, not an
error. The auditor's read-aloud judgment (`--judgment`, citations-check step
6) is part of step 4.

## Steps

1. Read `AGENTS.md` at the repo root in full. It is the only source of
   business facts. Note §1 (NAP, services), §2 (cities, hours wording, the
   unknowns), §3 (never state) and §4 (site claims that are NOT confirmed).

2. Create the round-1 drafts. From the repo root run:

   ```
   node .claude/skills/citations-write/scripts/scaffold.cjs
   ```

   For every directory and both writers this creates
   `citations/drafts/<directory-slug>/<writer>-r1.md`, pre-filled with the
   business name, address, phone, licence and services list copied verbatim
   from `AGENTS.md`, Website and (where the form needs clock hours) Hours set
   to `UNKNOWN — see reports/needs-from-owner.md`, and the directory's limits
   and allowed categories copied verbatim from `directories.json` as comments
   above each field. Existing files are kept unless `--force` is given. If the
   script says `directories.json not found`, stop: build `citations-check`
   first.

3. Writers draft. Hand all ten directories to `citation-writer-a` and, in a
   separate context, to `citation-writer-b`. Each writer, in its own files
   only:
   1. Replaces every `TODO(writer)` line: Primary category and Secondary
      categories (chosen only from the allowed list in the comment above the
      field; `None` if nothing fits), Short description, Long description.
   2. Leaves every pre-filled value exactly as it is. Never retypes the NAP.
      Where the Services comment says the form takes fewer items, deletes
      whole lines down to that number and rewords none.
   3. Keeps each description inside the limit in the comment above it,
      counting characters including spaces.
   4. Writes a description for each directory that is its own piece of
      writing: a different opening, different sentences, a different mix of
      services and places. Swapping the order of sentences or changing a few
      words of another directory's description does not count.
   5. Names at least one service and at least one place from `AGENTS.md` in
      every description, and where the comment above Licence says the form
      has no licence field ("Stated in the description"), writes
      `CA Lic. No 1155035` in the long description, exactly so.
   6. Follows the copy rules below.
   Writer A never opens a `b-r*.md` file and writer B never opens an
   `a-r*.md` file, in any round.

4. Check. The `auditor`, in a fresh context, runs the `citations-check` skill
   on every new draft and writes
   `citations/scores/<directory-slug>/<writer>-r<round>.json`. Writers and the
   builder never score.

5. Revise. Run:

   ```
   node .claude/skills/citations-write/scripts/scaffold.cjs --next-round
   ```

   For each draft that scored below 8 and is below round 4, this copies it
   unchanged to `<writer>-r<round+1>.md` and prints the flags. The writer then
   reads its own score file and changes ONLY what its flags name, in the new
   file. Unflagged text stays character for character. The earlier round's
   file is never edited. Then go back to step 4.

6. Stop rule, per draft: stop at a score of 8 or higher, or after round 4. At
   the cap the best-scoring round is kept (step 7 does this), and its open
   flags are logged in `reports/PROGRESS.md` — `scaffold.cjs --next-round` and
   `finalize.cjs` both print the exact lines to log.

7. Finalize. Tick every item in `checklist.md`, then run:

   ```
   node .claude/skills/citations-write/scripts/finalize.cjs
   ```

   Per directory it takes each writer's best-scoring round, picks the
   higher-scoring passing draft (tie goes to writer A), and writes
   `citations/final/<directory-slug>.md`: a paste-ready sheet with one field
   per heading in the order of that directory's form, the character count next
   to each limited field, a "Not filled — needs owner" list, and a footer line
   saying nothing has been submitted anywhere. It also writes
   `citations/final/README.md`, an index with the score and chosen writer per
   directory. Exit code 1 means at least one directory has no passing draft,
   a missing final, a field over its limit, or a draft that was changed after
   it was scored; the output names it. See `examples/final-good.md`.
   - A draft saved after its score file was written is treated as unscored
     and skipped: a score only counts for the text it was given for. Have the
     auditor run `check.cjs --all` again, then re-run `finalize.cjs`. Never
     edit a draft after its last score.
   - A sheet built from a draft below 8 (round cap reached) is headed
     "NOT READY TO PASTE" and lists its open flags. It is kept for the record
     and is not for pasting.
   - Each limit marked `unverified` in `directories.json` is repeated beside
     its character count ("trust the form's own counter"). Leave those
     warnings in.
   - A "Warnings" section appears when the form has no licence field and the
     chosen long description does not contain the licence. Report it; the
     writer adds it in a revision.

8. Hand over: list the files written, the score and writer per directory, the
   fields left as unknown, and any open flags. Do not submit, post or send
   anything. Do not open any directory's website.

## Copy rules

1. Only confirmed facts from `AGENTS.md` §1 and §2. If a fact is not there, it
   is not known: leave it out. Nothing from `AGENTS.md` §4 (existing site
   claims not confirmed by the owner) goes into a listing — no "insured", no
   "flat quote", no "no trip charge", no "same-week".
2. Never state years in business, awards, team size, response times, prices,
   reviews or ratings. No "top-rated", "best", "#1", "trusted by", "fast",
   "affordable", "satisfaction guaranteed", stars or testimonials.
3. "24/7" and "24-hour" are not written in a listing. `AGENTS.md` §2 permits
   "24/7" only inside the existing site phrase `24/7 response` about
   Emergency Plumbing, and §4 lists that phrase as an unconfirmed claim that
   must not be repeated in citations, so in a listing it has no permitted
   use; `citations-check` flags every occurrence. The same goes for "open 24
   hours", "after-hours", "same-day" and "anytime" in a description. Hours
   are only ever the two lines
   `Scheduled work — by appointment` and `Emergency line — call anytime`, in a
   free-text hours field; otherwise Hours stays
   `UNKNOWN — see reports/needs-from-owner.md`.
4. No link to a Google Business Profile or to any other listing, and no URL
   for this business at all: the live site URL is unknown.
5. NAP and licence are character for character: `Nassim's Plumbing LLC`
   (straight apostrophe), `4249 W 138th St #B, Hawthorne, CA 90250`,
   `(310) 617-9503`, `CA Lic. No 1155035`. No keywords are added to the
   business name.
6. Unknown facts (site URL, clock hours, email) are written
   `UNKNOWN — see reports/needs-from-owner.md`, never guessed and never left
   as an empty heading.
7. Place names are the 16 in `AGENTS.md` §2, spelled exactly as listed, with
   no claim about what kind of place each is. Service names are the 20 in §1.
8. Keywords follow the `AGENTS.md` pattern and read like a sentence a person
   would say. Name a service and a place; do not list keyword after keyword.
9. Categories come only from the directory's allowed list in
   `directories.json`, spelled exactly as there.

## Script options

Both scripts accept `--base <dir>` (use a citations folder other than
`citations/`, for testing) and `--directories <path>`. `scaffold.cjs` also
accepts `--agents <path>`, `--next-round` and `--force`.
