# design-audit checklist

Eleven items. Each is pass or fail, decided by `scripts/audit.cjs` from the
rendered page, at both widths in the brief (1440 and 390 px). An item passes
for a page only if it passes at both widths, and passes for the site only if
it passes on every public page. Nothing outside these eleven items is checked
or reported.

The source of truth for every value below is `brief/design-brief.md`: its
`## Tokens (machine-readable)` JSON block, and the sections named in each item.
Confirmed business facts are in `AGENTS.md` section 1; unverified site claims
are in `AGENTS.md` section 4.

Only visible elements count: not `display:none`, not `visibility:hidden`, not
faded to under 5% opacity, at least 1 px in size. Motion is made instant and
the page is scrolled through once before measuring, so reveal-on-scroll
content and count-up figures are in their final state.

## 1. Colours match the brief tokens

**Pass:** every colour in use is one the brief records.

How it is decided: for every visible element the script reads the computed
text colour (only where the element holds text), background colour, border
colours (sides with a width), gradient stops in `background-image`, SVG `fill`
and `stroke`, and the same for `::before` / `::after`. Each colour must match,
within 2 per RGB channel:

- a token in `colors` or a literal in `colorsUntokenized`, at any opacity; or
- a hex literal or gradient stop written in brief sections 1.1 to 1.3, at any
  opacity; or
- a colour the brief records only with alpha (`rgba(...)`: the `--line`
  hairline, shadows, scrims), and then only when it is translucent. Solid
  black, for example, fails.

The fill of a single straight SVG segment is ignored (it paints nothing).
Canvas content and images are not inspected. Flags list each distinct
off-brand colour once per page, with how it is used and one selector.

## 2. Fraunces headings and Inter body, per the type scale

**Pass:** all three hold.

1. The first family in the computed `font-family` of every visible text
   element is: Fraunces inside `headingSelectors` (`h1`, `h2`, `h3`), except
   `headingSelectorExceptions`; Fraunces or Inter inside
   `serifNonHeadingSelectors`; Inter everywhere else.
2. Every visible element matching a `typeScale` selector has the scale's
   font size (the `clamp()` resolved at the viewport width, within 0.6 px) and
   font weight (exact). Line-height and letter-spacing are not checked.
3. Fraunces and Inter are loaded, or at least linked. If they are linked but
   did not load (offline), the item is decided from the declared stack and the
   report says so in a note. If the page neither links nor loads one, fail.

## 3. Contrast meets WCAG AA

**Pass:** every measurable visible text element has a contrast ratio of at
least 4.5:1, or 3:1 for large text (24 px and up, or 18.66 px and up at weight
700 or more).

How it is decided: WCAG 2.x relative luminance. The text colour is multiplied
by its own alpha and the opacity of every ancestor. The background is built
from the element and whatever lies under the middle of its first line
(`elementsFromPoint`), compositing translucent layers down to the first opaque
one. For a gradient every stop is tried and the worst ratio counts.

Text that sits over a canvas, image, video, SVG or `url()` background is
**not measurable**: it is counted in a note and is neither a pass nor a fail.
If a page has no measurable text the item is `n/a`. Overlays drawn with
`::before` / `::after`, text shadows and blur are not part of the calculation.

## 4. No clipped or overflowing text

**Pass:** none of these is found.

- The page scrolls sideways: `documentElement.scrollWidth` is more than 1 px
  wider than the viewport.
- A text run crosses the left or right viewport edge (and is not inside a
  horizontally scrollable box).
- A text run extends past an ancestor that has `overflow` hidden or clip: by
  more than 2 px sideways, or more than 0.3 × its font size vertically.
- An element holding text has `overflow-x` hidden or clip and a `scrollWidth`
  more than 1 px over its `clientWidth`.

## 5. Logo per the brief

**Pass:** the nav mark is present and correct, and every other use of a logo
file is a placement the brief records (section 5.2) and matches it.

| Placement | File | Natural size | Rendered size (± 1 px) | Alt | Tile |
| --- | --- | --- | --- | --- | --- |
| `.brand-chip` (required on every page, both widths) | `assets/mark.png` | 420 × 282 | 42 × 28.2 | `Nassim's Plumbing` | `#f2f7ff` |
| `.foot-brand-card` (checked when present) | `assets/logo.png` | 900 × 720 | 144 × 115.2 | `Nassim's Plumbing LLC` | `#f2f7ff` |
| `.chat-head .avatar` (checked when visible) | `assets/mark.png` | 420 × 282 | 28 × 18.8 | empty | `#f2f7ff` |
| `.loader-in` (checked when visible) | `assets/mark.png` | 420 × 282 | 86 × 57.7 | empty | none |

For each: the `src` resolves to the brief's file, the image loaded, its
natural size is the brief's, the alt text matches (straight and typographic
apostrophes are treated as the same), the rendered box is the brief's size,
and the container is a solid `--white` tile where the table says so. A visible
`mark.png` or `logo.png` anywhere else fails.

## 6. Consistent spacing

**Pass:** containers and page bands use the brief's values (sections 3.1 and
3.2), within 0.6 px.

- Every visible `.wrap` has left and right padding equal to the gutter
  `clamp(20px,5vw,72px)` (20 px at 390, 72 px at 1440) and is at most 1320 px
  wide. `.topbar` and `.nav` have the same side padding. A page with no
  `.wrap` fails.
- Band padding, top / bottom: `.sec` `clamp(88px,11vw,168px)` both (top may be
  0, as on the services index); `.cta-band` `clamp(80px,9vw,140px)` both;
  `.svc-hero` `clamp(88px,11vw,150px) + 78px` / `clamp(64px,8vw,110px)`;
  `.svc-band > .wrap` `clamp(26px,3.4vw,42px)` both; `.foot-tg > .wrap`
  `clamp(56px,7vw,92px)` / 30 px.
- Every visible top-level `<section>` is one of those bands, or `#hero`, or
  `.svc-band`. Any other section fails.

## 7. One clear call to action above the fold

**Pass:** in the first viewport (1440 × 900 and 390 × 844, scroll position 0)
there is at least one primary call to action, and all the primary calls to
action there lead to the same action.

A primary call to action is a visible `a`, `button` or `[role=button]` with a
solid aqua (`#3fe0d0`) fill and a text label of two or more characters, at
least 75% inside the first viewport and not covered by another element.
Icon-only round buttons do not count. Its action is `book` if it matches
`[data-book]`, `call` if its href is `tel:+13106179503`, `text` if its href is
`sms:+13106179503`, otherwise its href or label. Zero primary calls to action
fails. Two different actions (for example `book` and `call`) fails.

## 8. Phone shown as (310) 617-9503 and linked to tel:+13106179503

**Pass:** all four hold.

1. `(310) 617-9503` is visible at least once inside a link whose `href` is
   exactly `tel:+13106179503`.
2. Every visible phone number on the page is written exactly
   `(310) 617-9503` (`310.617.9503`, `310-617-9503`, `+1 310 617 9503` fail).
3. Every visible `(310) 617-9503` is inside a link to `tel:+13106179503`, or
   to `sms:+13106179503` (the "Text" line). Shown as plain text, or inside a
   button or any other link, fails.
4. Every `a[href^="tel:"]` on the page has exactly `tel:+13106179503`.

## 9. Licence number shown

**Pass:** the exact line `CA Lic. No 1155035` is in the visible text of the
page at both widths, and no visible "Lic. / License / Licence" text carries a
number other than `1155035`. Other forms of the same number
(`CA Lic. 1155035`) neither pass nor fail the item.

## 10. No placeholder text

**Pass:** none of these appears in the visible text, in `alt`, `title`,
`placeholder` or `aria-label` attributes, in `<title>`, or in the meta
description, `og:title` or `og:description`.

- `lorem ipsum`, `dolor sit amet` (any case)
- `TODO`, `TBD` (upper case, whole word)
- `[BRACKETS]`: square brackets around upper-case text, such as `[CITY]`
- `{{tokens}}`: anything in double curly braces
- "your text here" and the like: your / insert / add + text, copy, content,
  headline, heading, title, tagline, name, logo or description + here

## 11. No invented figures

**Pass:** no figure of the kinds the owner has not confirmed appears in the
visible text, `<title>`, meta description, `og:title` or `og:description`.
The confirmed strings (`(310) 617-9503`, `CA Lic. No 1155035`, `1155035`,
`4249 W 138th St #B`, `Hawthorne, CA 90250`) are removed first, and the
permitted wording below is skipped. Each of these then fails:

- Years in business: `25 years of experience`, `15 Years on the tools`,
  `10+ years`, `over 20 years`, `since 1998`, `est. 2005`.
- Award: `award`, `award-winning`, `#1`, `top-rated`, `voted best`,
  `best of 2024`.
- Team size: `team of 12`, `8 licensed plumbers`, `5 trucks`.
- Response time: `24/7`, any number of minutes or hours (`30 minutes`,
  `24-hour service`), `within the hour`.
- Price: a currency amount, `49 dollars`, `20% off`.
- Rating or review: `4.9 stars`, `5/5`, `★`, `300+ reviews`,
  `1,000 customers`.
- Percentage: any `N%` (`100% Licensed & insured`).

Text in sibling elements is also read joined one level up, so a figure and its
caption in two elements (`15` + `Years on the tools`) is caught. Claims with
no number in them (such as "same-day") are not figures and are not flagged
here.

### Permitted wording (the only exemptions)

The owner's hours rule is: "Use only what the site already states. Never write
'24/7' or '24-hour' unless the site already says so." Wording the site already
states, as recorded in `AGENTS.md` section 2 ("Hours — exact wording already
on the site"), is therefore not an invented figure. The exemptions are the
entries of `scripts/permitted-wording.json` and nothing else. Each entry is
one exact string in one recorded place, with the `AGENTS.md` section it comes
from:

| Exact string | Where it is exempt | How it must appear |
| --- | --- | --- |
| `24/7 response` | visible text of `services/*.html` | the whole text of one element, whose parent's whole text is exactly `Emergency Plumbing 24/7 response` (the related-work card for Emergency Plumbing) |
| `24/7 response` | `og:description` of `services/emergency-plumbing.html` | at the very start of the content; the rest of the content is still checked |
| `24 Hour emergency line` | visible text of `index.html` | the whole text of the counter and its caption read together (`24` + `Hour emergency line`) |

Matching is exact after collapsing whitespace: same characters, same case, no
extra words. Everything else still fails, including:

- the same string in a place the file does not name (`24/7 response` on the
  home page, in a meta description, or on a card for anything other than
  Emergency Plumbing);
- a longer or different wording (`24/7 service`, `24/7 response in Torrance`,
  `24/7 response, 30-minute arrival`, `24-hour`, `open 24 hours`,
  `24 Hour emergency service`);
- every other kind of figure in the list above, wherever it is.

A skipped string is listed in the report as a note on item 11, never as a
flag. To change what is permitted, the owner's rule and `AGENTS.md` section 2
change first; then the entry in `scripts/permitted-wording.json` and this
table are updated to match. A malformed file stops the run with exit code 2.
