# Example of good output: removing a flagged figure

Input: `reports/design-audit/<label>.json`, page `index.html`, item 11
("No invented figures"), `status: "fail"`, with flags such as:

```json
{ "widths": [1440, 390],
  "message": "years in business figure \"15 Years on the tools\" in page text: \"15 Years on the tools\"",
  "selector": "div.wrap > div.stats.in > div.stat" }
```

The selector points at the stats row in `index.html` ("MARKUP / PROCESS"
section, the `<div class="stats">` block). That section belongs to
`index.html` itself, so it is a hand edit — no generator, no partial.

## Before (`index.html`, stats row)

```html
<div class="stat"><b data-count="15">0</b><span>Years on the tools</span></div>
<div class="stat"><b data-count="1155035" data-raw="1">&mdash;</b><span>CA License No.</span></div>
<div class="stat"><b data-count="24">0</b><span>Hour emergency line</span></div>
<div class="stat"><b data-count="100" data-suffix="%">0</b><span>Licensed &amp; insured</span></div>
```

## After — only the flagged stats change

```html
<div class="stat"><b data-count="1155035" data-raw="1">&mdash;</b><span>CA License No.</span></div>
```

- `15` "Years on the tools" — years in business. Removed. Nothing confirmed
  replaces it.
- `24` "Hour emergency line" — a figure about availability. Removed. The
  wording the owner's hours rule permits stays exactly where it already is
  (the footer line `Emergency line — call anytime`, the top bar
  `Emergency service: (310) 617-9503`); it is not rewritten into a new stat.
- `100%` "Licensed & insured" — a percentage with no source. Removed.
- `1155035` "CA License No." — confirmed fact, not flagged, untouched.

If the row then looks wrong at one stat, that is a design-audit question
(item 6), answered in the next round — for example by giving the remaining
stat a confirmed, figure-free neighbour such as `<b>South Bay</b><span>Los
Angeles County, CA</span>`. Do not pre-empt it with an unflagged change.

## Lines added to `reports/needs-from-owner.md` (under item 2, same table)

```markdown
| 2a | "15 — Years on the tools" (counter) | was `index.html` stats row | **Removed 2026-11-28 by site-update** (design-audit `<label>`, item 11: years in business). Restore when owner confirms the number of years. |
| 2b | "24 — Hour emergency line" (counter) | was `index.html` stats row | **Removed 2026-11-28 by site-update** (design-audit `<label>`, item 11: availability figure). Footer "Emergency line — call anytime" left as is. Restore when owner confirms round-the-clock emergency cover. |
| 2c | "100% — Licensed & insured" (counter) | was `index.html` stats row | **Removed 2026-11-28 by site-update** (design-audit `<label>`, item 11: unsourced percentage). Restore when owner confirms insurance, and without the percentage. |
```

(Edit the existing rows 2a–2c in place rather than adding duplicates; keep the
rest of each row.)

## Line in the round log (`reports/site-update/<label>.md`)

```markdown
| index.html | 11 | div.stats > div.stat (15 Years on the tools) | index.html stats row, hand edit | stat removed; needs-from-owner 2a updated |
```

## Left untouched in the same round, with the reason logged

| Flagged text | Why it stays | Logged as |
| --- | --- | --- |
| `24/7 response` on Emergency Plumbing cards | AGENTS.md §2: the site already says it, and the owner's hours rule permits exactly this phrase about Emergency Plumbing | open flag "permitted wording, not changed" |
| `Emergency line — call anytime` | same rule; footer wording | open flag "permitted wording, not changed" |
