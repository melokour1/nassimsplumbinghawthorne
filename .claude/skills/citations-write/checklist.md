# citations-write — build checklist

Tick every item, pass or fail, before handing drafts to the auditor (items
1–14) and before handing over the final sheets (items 15–20). This is a
completeness list for the builder and the writers. It is not a quality grade:
scoring belongs to `citations-check` and the auditor.

## Before the auditor sees a round

1. `AGENTS.md` was read in full in this context before any draft was touched.
2. Draft files exist for all ten directories and both writers:
   `citations/drafts/<directory-slug>/a-r<round>.md` and `b-r<round>.md`, with
   slugs exactly as in `directories.json`.
3. Every draft has all eleven headings, in order: Business name, Address,
   Phone, Licence, Website, Hours, Primary category, Secondary categories,
   Short description, Long description, Services; and, where the scaffold
   added it, a twelfth `Email` section that still reads
   `UNKNOWN — see reports/needs-from-owner.md`.
4. No draft contains the text `TODO(writer)`.
5. Business name, Address, Phone and Licence are the scaffold's pasted values,
   unchanged (pasted, not retyped): `Nassim's Plumbing LLC`,
   `4249 W 138th St #B, Hawthorne, CA 90250`, `(310) 617-9503`,
   `CA Lic. No 1155035`.
6. Website reads exactly `UNKNOWN — see reports/needs-from-owner.md`.
7. Hours is either the two permitted lines (`Scheduled work — by appointment`,
   `Emergency line — call anytime`) or
   `UNKNOWN — see reports/needs-from-owner.md`, as the scaffold set it.
8. Primary category and every secondary category is copied from the allowed
   list in the comment above the field; the number of secondary categories is
   within the stated maximum.
9. Short description and Long description were counted and are within the
   limit in the comment above each; no limit was taken from memory.
10. Services lines are service names from `AGENTS.md` §1, unreworded; the
    number of lines is within the form's maximum where one is stated.
11. Each of the writer's ten descriptions was written separately; none is a
    copy or reshuffle of another directory's. Each names at least one service
    and one place, and carries `CA Lic. No 1155035` where the form has no
    licence field.
12. No draft states years in business, awards, team size, response times,
    prices, reviews or ratings, or anything from `AGENTS.md` §4.
13. "24/7" and "24-hour" appear nowhere in any draft.
14. No draft contains a URL, a link to a Google Business Profile or to any
    other listing, or an email address.

## Revisions

15. A revision is a new file `-r<round+1>.md`; the earlier round's file is
    unchanged.
16. The revision differs from the earlier round only where that draft's own
    score file flags something.
17. Writer A opened no `b-r*.md` file and writer B opened no `a-r*.md` file.

## Before handing over the finals

18. Every draft stopped at a score of 8 or higher or at round 4; open flags of
    any draft that stopped at the cap are logged in `reports/PROGRESS.md`.
19. `finalize.cjs` ran after the last scores were written;
    `citations/final/` holds one `<directory-slug>.md` per directory plus
    `README.md`, no sheet shows `OVER LIMIT`, and the script reported no draft
    as "changed after it was scored".
20. Every final sheet ends with the line saying nothing has been submitted
    anywhere, and nothing was submitted, posted or sent to any directory.
