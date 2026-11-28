# citations-check — Yelp, writer A, round 1

- Draft: `fixtures/citations-check/bad/yelp/a-r1.md`
- Score: **4 / 10** — FAIL (pass at 8)
- Gate failed: item 1 and item 6 — score capped at 4
- Uniqueness compared with: angi/a-r1, bing-places/a-r1, facebook/a-r1
- Read-aloud judgment (SKILL.md step 5): not recorded

| # | Item | Result | Flags |
| --- | --- | --- | --- |
| 1 | NAP matches AGENTS.md character for character | FAIL | 8 |
| 2 | Within the directory's character limits | PASS | 0 |
| 3 | Correct categories | PASS | 0 |
| 4 | Natural keywords | PASS | 0 |
| 5 | Unique description per directory | PASS | 0 |
| 6 | No unverifiable claims | FAIL | 13 |
| 7 | No missing required field except those logged as unknown | PASS | 0 |

## Flags

### Item 1 — NAP matches AGENTS.md character for character

- Business name field is "Nassims Plumbing"; AGENTS.md has "Nassim's Plumbing LLC" — copy it character for character. "LLC" is part of the name.
- Address field is "4249 W 138th St, Hawthorne, CA 90250"; AGENTS.md has "4249 W 138th St #B, Hawthorne, CA 90250" — copy it character for character. The unit "#B" is missing.
- Phone field is "310-617-9503"; AGENTS.md has "(310) 617-9503" — copy it character for character. Use the display format with brackets, a space and one hyphen.
- Short description: business name written as "Nassims Plumbing"; every mention must be exactly "Nassim's Plumbing LLC".
- Long description: business name written as "Nassims Plumbing"; every mention must be exactly "Nassim's Plumbing LLC".
- Long description: phone written as "310-617-9503"; every mention must be exactly "(310) 617-9503".
- Long description: address written differently near "…antee. Visit us at 4249 W 138th St, Hawthor…"; every mention must be exactly "4249 W 138th St #B, Hawthorne, CA 90250" (or the street line "4249 W 138th St #B").
- Long description: licence written differently near "… call 310-617-9503. License #1155035."; every mention must be exactly "CA Lic. No 1155035".

### Item 6 — No unverifiable claims

- Short description: "…Licensed & insured. Free estimates." — price or pricing claim ("Free"; AGENTS.md §3 and §4). Remove the claim.
- Short description: "…ssims Plumbing: the best plumber in Hawthorn…" — superlative or ranking (best / #1 / top-rated) ("best"; AGENTS.md §3 (no rankings)). Remove the claim.
- Short description: "…rne, CA. Licensed & insured. Free estimates." — insured or bonded (not confirmed in AGENTS.md) ("insured"; AGENTS.md §4). Remove the claim.
- Long description: "…g the South Bay for 20 years, 5-star rated, 24/7…" — years in business ("20 years"; AGENTS.md §3). Remove the claim.
- Long description: "…ar rated, 24/7. Our team of 12 plumbers reaches mo…" — team size ("team of 12"; AGENTS.md §3). Remove the claim.
- Long description: "… Hawthorne homes in 30 minutes, and every drain cl…" — response time or speed ("30 minutes"; AGENTS.md §3 and §4). Remove the claim.
- Long description: "…ears, 5-star rated, 24/7. Our team of 12 plu…" — 24/7, 24-hour or other hours wording beyond AGENTS.md ("24/7"; AGENTS.md §2 (hours) and §4). Remove the claim.
- Long description: "…ng job comes with a satisfaction guarantee. Visit u…" — guarantee or warranty ("satisfaction"; AGENTS.md §3 (never invent facts)). Remove the claim.
- Long description: "…with a satisfaction guarantee. Visit us at 4249 …" — guarantee or warranty ("guarantee"; AGENTS.md §3 (never invent facts)). Remove the claim.
- Long description: "…h Bay for 20 years, 5-star rated, 24/7. Our te…" — reviews, ratings or testimonials ("5-star"; AGENTS.md §3). Remove the claim.
- Long description: "…or 20 years, 5-star rated, 24/7. Our team of …" — reviews, ratings or testimonials ("rated"; AGENTS.md §3). Remove the claim.
- Services entry 3: "24/7 Emergency Plumbing" — 24/7, 24-hour or other hours wording beyond AGENTS.md ("24/7"; AGENTS.md §2 (hours) and §4). Remove the claim.
- Hours is "Open 24 hours". AGENTS.md §2 permits only the two footer lines, exactly, or the UNKNOWN line from draft-format.md.


Scored against `.claude/skills/citations-check/checklist.md` only. The draft was not edited. The writer revises only what is flagged above.
