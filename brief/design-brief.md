# Design brief — the site as built

Recorded on 2026-11-28 from `assets/site.css` (395 lines) and `assets/ui.css`
(251 lines), plus the markup and inline styles in `index.html`,
`tools/build-services.cjs` (the generator that writes every file under
`services/` and `areas/`), `assets/site.js`, `assets/booking.js` and
`assets/chat.js`.

Re-recorded the same day after site-update round 1 (design-audit report
`before`). What changed in the build, and so in this file: the footer bottom
line and the breadcrumb separators are full-strength steel (1.4); footer
column headings are `h3`, not `h4`, and index-page cards may be `h2`
(2.2, 2.3, 4.7, 4.17); the nav and footer have an "Areas" entry (4.2, 4.17);
Book is the one aqua action in the sticky bar and in the services-index hero
(4.4, 4.18); the service-page callout is a real `tel:` link (4.14); two home
counters were replaced (4.10); the home city list is linked (4.12); and the
16 city pages plus `areas/index.html` exist (4.21). Every `gen:` and
`index.html:` line citation was re-recorded against the edited files.

This file records what exists. It proposes nothing. Where the build is not
consistent with itself, that is listed in "As-built inconsistencies" at the
end as an observation, with no fix.

Citations are `file:line`. `gen` is short for `tools/build-services.cjs`.
Generated pages are cited at the generator, not at `services/*.html` or
`areas/*.html`.

Stylesheet order on every page: `site.css`, then `ui.css`
(`index.html:41-42`; `gen:552-553`, inside `head()`, the one head every
generated page uses). Where both set the same
property, `ui.css` wins.

---

## 1. Colour

### 1.1 Custom properties (`assets/site.css:1-16`)

| Token | Value | Line | `var()` uses (site.css / ui.css) | Where it is used |
| --- | --- | --- | --- | --- |
| `--ink` | `#050d1c` | site.css:2 | 7 / 1 | Page background (`body`, site.css:20), `.band` (163), loader (152), hero overlay gradient start (110, 255), `.rel` and `.idx` cell fill (327, 334), border of the chat ping (ui.css:143). Also `theme-color` meta (`index.html:9`, `gen:546`) |
| `--ink-2` | `#081426` | site.css:3 | 0 / 0 | Never referenced with `var()`. The same hex is written literally as the top stop of the footer gradient (site.css:342) |
| `--navy` | `#0d1f3d` | site.css:4 | 1 / 0 | Top stop of `.band-navy` (site.css:164) |
| `--brand` | `#16264d` | site.css:5 | 0 / 3 | Top bar background (ui.css:10), `.svc-band` gradient start (ui.css:38), chat header gradient start (ui.css:163) |
| `--steel` | `#8ea3c4` | site.css:6 | 16 / 5 | Secondary text: `.brand-name span` (78), hero badges (145), loader caption (160), `.step p` (180), `.stat span` (185), footer text (221, 353, 361), `.foot-bottom` (226), crumbs and their "/" separators (286, 288), `.plate-tag` (303), `.callout p` (322), `.rel span` (330), `.idx p` (338), foot badges (364); modal `.sub` (ui.css:94), field labels (98), select arrow (111-112), typing dots (197) |
| `--mist` | `#c3d3ea` | site.css:7 | 12 / 4 | Body text (20), nav links (81), `.beat p` (127), `.sec-head p` (168), `.area-list li` (196), `.cta-band p` (212), `.svc-hero .lede` (284), `.prose p` (310), `.ticks li` (312), `.foot-mini a` (358), `.foot-kv b` (360), social icon fill (375); sticky-bar labels (ui.css:61), modal close (90), bot message (189), chat chips (213) |
| `--white` | `#f2f7ff` | site.css:8 | 16 / 7 | Headings `h1,h2,h3` (26), `.btn` text (39), `.btn-ghost` text (56), brand name (77), nav call (92), burger bars (98), stat figures (184), footer `h4` (219, 346), map-pin label (207), `.rel b` (329). As a background: `.brand-chip` (71), `.foot-brand-card` (378), `.foot-card` (218), chat avatar (ui.css:166). Field and chat input text (ui.css:101, 220), chat card text (205) |
| `--aqua` | `#3fe0d0` | site.css:9 | 20 / 13 | Accent. Eyebrow text and rule (31, 33), `.btn .dot` (43), `.btn-solid` fill (50), nav underline (85), nav-call icon (96), scroll hint (131, 136), loader bar (159), step dot and number (176, 178), area-list bullet (199), map pin (206), footer link hover (222, 356), `.lic` dot (229), crumb hover (287), tick marks (315), `.idx .ico` stroke (336), `.idx .go` (339); top-bar icons and hover (ui.css:14-15), `.nav-book` fill (29), sticky-bar icons and primary cell (65-66), modal close hover (93), done tick (126), chat launcher (133), user message bubble (190), chat card icon (209), chat send button (225) |
| `--amber` | `#ffc24a` | site.css:10 | 0 / 1 | Chat launcher notification dot only (ui.css:143) |
| `--line` | `rgba(140,175,225,.16)` | site.css:11 | 19 / 12 | Every hairline border and divider; fill of the 1px gaps in `.rel-grid` / `.idx-grid` (site.css:326, 333). Composited on `--ink` it is about `#1b273c` |

Non-colour properties in the same block: `--maxw:1320px` (12),
`--pad:clamp(20px,5vw,72px)` (13),
`--serif:"Fraunces",Georgia,"Times New Roman",serif` (14),
`--sans:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif` (15).

Check against the run spec list: ink `#050d1c`, navy `#0d1f3d`, brand
`#16264d`, steel `#8ea3c4`, mist `#c3d3ea`, white `#f2f7ff`, aqua `#3fe0d0`,
amber `#ffc24a` all match the CSS exactly. Two tokens exist beyond that list:
`--ink-2` and `--line`.

### 1.2 Colours written as literals (not tokens)

| Value | Where | Line |
| --- | --- | --- |
| `#04121d` | Text/icon colour on every aqua fill: `.btn .dot`, `.btn-solid`, `.nav-book`, sticky `.primary`, `.chat-launch`, `.msg.me`, chat send button | site.css:43, 50; ui.css:29, 66, 67, 133, 190, 226 |
| `#63f0e2` | Hover fill of `.btn-solid` and `.nav-book` | site.css:54; ui.css:34 |
| `#0b1b36` | Bottom stop of `.band-navy` | site.css:164 |
| `#0a1728` | Hover fill of `.rel` and `.idx` | site.css:328, 335 |
| `#0f1f3f`, `#0a1730`, `#08243a` | `.plate` gradient stops | site.css:293 |
| `#081426`, `#050d1c` | `.foot-tg` gradient stops (same hex as `--ink-2`, `--ink`) | site.css:342 |
| `#0a1a33` | `.foot-map` background; canvas fill in the drawn map | site.css:367; site.js:89 |
| `#dbe7fb` | Top-bar text | ui.css:11 |
| `rgba(219,231,251,.72)` | `.tb-note`, chat header subtitle (`#dbe7fb` at 72%) | ui.css:17, 171 |
| `#1b3a6e` | End stop of `.svc-band` and `.chat-head` gradients | ui.css:38, 163 |
| `#eaf2ff` | `.svc-band .btn-ghost` text, chat "Talk to a person" text | ui.css:47, 174 |
| `rgba(219,231,251,.34)` / `.3` | `.svc-band .btn-ghost` border / chat `.human` border | ui.css:47, 173 |
| `rgba(140,175,225,.2)` / `.22` | `.svc-band` block border / chat scrollbar thumb | ui.css:39, 184 |
| `rgba(140,175,225,.16)` | Loader bar track (same value as `--line`, written out) | site.css:158 |
| `#0a1526` | Modal card | ui.css:81 |
| `#07101f` | Form field and chat input background | ui.css:101, 220 |
| `#08182b` | Form field focus background | ui.css:106 |
| `#ff9a9a`, `rgba(255,154,154,.7)` | Field error text / invalid border | ui.css:117, 118 |
| `#08111f` | Chat panel | ui.css:151 |
| `#10203a` | Bot message bubble | ui.css:189 |
| `#0c1a2e`, `#0f2337` | Chat card / hover | ui.css:204, 208 |
| `#0a1424` | Chat form strip | ui.css:218 |
| `rgba(3,8,18,.78)` | Modal scrim | ui.css:75 |
| `rgba(5,13,28,.82)` / `.97` / `.94` / `.5` | `--ink` with alpha: stuck nav / open mobile menu / sticky bar / hero badge fill | site.css:68, 245, 147; ui.css:55, 240 |
| `rgba(142,163,196,.85)` / `.8` / `.65` | `--steel` with alpha: `.modal-note` / `.msg.sys` / `.chat-foot` | ui.css:120, 193, 230 |
| `rgba(63,224,208,α)` | `--aqua` with alpha, α = .05, .07, .08, .10, .12, .14, .16, .35, .4, .55, .6, .7, .85, .9 (glows, hover tints, focus and hover borders, shadows) | site.css:45-59, 95, 176, 191, 206, 278, 319, 374; ui.css:32, 48, 106, 124, 134, 177, 208, 216, 223 |
| `rgba(122,88,232,.14)` (= `#7a58e8`) | Violet glow in `.svc-hero::before` | site.css:279 |
| `#7a58e8`, `#3fe0d0`, `#dceeff`, `#ffe3a8`, `#ffb02e` | SVG plate illustration (gradient stroke, line stroke, droplet) | gen:477-478, 481-482, 485-486, 491, 505, 511-513 |
| `rgba(20,70,96,.85)`, `rgba(12,44,66,.55)`, `rgba(140,175,225,.13)`, `rgba(63,224,208,.16–.48)` | Drawn service-area map | site.js:100-101, 105, 115, 121, 133, 138 |
| `rgba(0,0,0,.8/.9/.95)`, `rgba(3,8,18,.55/.7)`, `rgba(4,10,22,.6)` | Shadows and vignettes | site.css:73, 111, 125, 256, 294, 299; ui.css:152 |

The Three.js hero in `index.html:379-1399` carries its own scene palette
(`index.html:411-1199`, for example `0x050d1c`, `#16264d`, `#ffc24a`, plus
violets `#6d4fd6`, `0x2a2f95`, `0xa259ff` and others). It is canvas content,
not page chrome, and is outside this brief.

### 1.3 Gradients

| Gradient | Selector | Line |
| --- | --- | --- |
| `linear-gradient(180deg,var(--navy) 0%,#0b1b36 100%)` | `.band-navy` | site.css:164 |
| `linear-gradient(180deg,#081426 0%,#050d1c 100%)` | `.foot-tg` | site.css:342 |
| `linear-gradient(100deg,var(--brand) 0%,#1b3a6e 100%)` | `.svc-band`, `.chat-head` | ui.css:38, 163 |
| `linear-gradient(160deg,rgba(63,224,208,.05),rgba(63,224,208,0))` | `.area-panel`, `.callout` | site.css:191, 319 |
| `linear-gradient(155deg,#0f1f3f 0%,#0a1730 46%,#08243a 100%)` | `.plate` | site.css:293 |
| `linear-gradient(100deg,var(--ink) 3%,rgba(5,13,28,.88) 28%,rgba(5,13,28,.18) 55%,rgba(5,13,28,0) 72%)` + `radial-gradient(130% 95% at 50% 50%,rgba(0,0,0,0) 36%,rgba(3,8,18,.7) 100%)` | `.hero-stage::after` (desktop) | site.css:109-111 |
| `linear-gradient(180deg,rgba(5,13,28,.28) 0%,rgba(5,13,28,0) 24%,rgba(5,13,28,.32) 56%,rgba(5,13,28,.93) 76%,var(--ink) 100%)` + `radial-gradient(120% 80% at 50% 34%,rgba(0,0,0,0) 45%,rgba(3,8,18,.55) 100%)` | `.hero-stage::after` (≤860px) | site.css:253-257 |
| `radial-gradient(90% 70% at 78% 22%,rgba(63,224,208,.10) 0%,rgba(63,224,208,0) 62%)` + `radial-gradient(70% 60% at 12% 8%,rgba(122,88,232,.14) 0%,rgba(122,88,232,0) 60%)` | `.svc-hero::before` | site.css:277-279 |
| `radial-gradient(75% 65% at 50% 42%,rgba(0,0,0,0) 40%,rgba(4,10,22,.6) 100%)` | `.plate::after` | site.css:299 |

### 1.4 Text / background pairings in use, with WCAG contrast

Ratios are computed with the WCAG 2.x relative-luminance formula. Colours with
alpha are composited over the stated background first. For gradient
backgrounds both stops are given. AA: normal text needs 4.5:1, large text
(24px and up, or 18.66px and up when bold) needs 3:1.

| Text | Background | Ratio | AA normal | AA large | Used for |
| --- | --- | --- | --- | --- | --- |
| white `#f2f7ff` | ink `#050d1c` | 18.06 | pass | pass | Headings, buttons, stat figures on `.band` |
| white | navy `#0d1f3d` → `#0b1b36` | 15.25 – 15.95 | pass | pass | Headings on `.band-navy` |
| white | brand `#16264d` → `#1b3a6e` | 13.76 – 10.40 | pass | pass | `.svc-band h2`, chat header name |
| white | `#081426` (footer top) | 17.15 | pass | pass | Footer column headings (`.foot-tg h3`) |
| white | `#0a1526` (modal card) | 17.00 | pass | pass | Modal heading |
| white | `#07101f` (field) | 17.70 | pass | pass | Typed text in fields, chat input |
| white | `#0c1a2e` (chat card) | 16.23 | pass | pass | Chat card label |
| white | `#0a1728` (cell hover) | 16.74 | pass | pass | `.idx h3`, `.rel b` on hover |
| mist `#c3d3ea` | ink | 12.79 | pass | pass | Body copy |
| mist | navy → `#0b1b36` | 10.80 – 11.29 | pass | pass | Body copy on `.band-navy` |
| mist | `#081426` | 12.15 | pass | pass | Footer `.foot-mini`, `.foot-kv b` |
| mist | `#10203a` | 10.72 | pass | pass | Bot message |
| mist | `#08111f` | 12.45 | pass | pass | Chat chips |
| mist | `#0a1526` | 12.04 | pass | pass | Modal close glyph |
| steel `#8ea3c4` | ink | 7.57 | pass | pass | Secondary copy, labels, crumbs and their "/" separators (`.crumbs span`, 11px) |
| steel | navy → `#0b1b36` | 6.39 – 6.69 | pass | pass | `.step p`, `.stat span`, `.rel span` area |
| steel | `#081426` → ink | 7.19 – 7.57 | pass | pass | Footer text, including `.foot-bottom` (12px): the copyright line and the licence line |
| steel | `#0a1526` | 7.13 | pass | pass | Modal `.sub`, field labels |
| steel | `#0a1728` | 7.02 | pass | pass | `.idx p`, `.rel span` on hover |
| steel | plate `#0f1f3f` / `#0a1730` / `#08243a` | 6.36 / 6.95 / 6.18 | pass | pass | `.plate-tag` |
| aqua `#3fe0d0` | ink | 11.83 | pass | pass | Eyebrow, `.idx .go`, scroll hint |
| aqua | navy → `#0b1b36` | 9.98 – 10.44 | pass | pass | Eyebrow and step numbers on `.band-navy` |
| aqua | brand | 9.01 | pass | pass | Top-bar link hover |
| `#04121d` | aqua | 11.52 | pass | pass | Solid buttons, `.nav-book`, sticky "Book", user message |
| `#04121d` | `#63f0e2` | 13.60 | pass | pass | Solid button hover |
| `#dbe7fb` | brand | 11.87 | pass | pass | Top-bar text |
| `#dbe7fb` at 72% | brand | 6.85 | pass | pass | `.tb-note` |
| `#dbe7fb` at 72% | `#1b3a6e` | 5.48 | pass | pass | Chat header subtitle (worst stop) |
| `#eaf2ff` | brand → `#1b3a6e` | 13.14 – 9.93 | pass | pass | `.svc-band .btn-ghost`, chat `.human` |
| `#ff9a9a` | `#0a1526` | 9.01 | pass | pass | Field error text |
| steel at 85% | `#0a1526` | 5.47 | pass | pass | `.modal-note` (12.5px) |
| steel at 80% | `#08111f` | 5.10 | pass | pass | `.msg.sys` (11.5px) |

| steel at 65% | `#08111f` | 3.76 | **fail** | pass | `.chat-foot` (10.5px) |

Changed on 2026-11-28 (design-audit `before`, item 3): `.foot-bottom` was
steel at 70% (4.12 – 4.22:1) and `.crumbs span` was steel at 45% opacity
(2.40:1). Both now use `var(--steel)` at full strength (site.css:226, 288)
and are in the rows above. The one pairing still under AA is `.chat-foot`.

Pairings that never occur in the build, recorded so they are not assumed:
white on aqua (1.53) and amber on aqua (1.02) are not used for text; aqua
fills always carry `#04121d`. Amber is never a text colour. The only light
backgrounds are the `--white` logo chips, which hold images, not text.

Not computable from the CSS:

- Hero headline and copy (`.beat`, site.css:118-128) sit over the WebGL canvas
  behind the `.hero-stage::after` gradient, which runs from solid `--ink` at 3%
  through 88% ink at 28% to transparent at 72% (site.css:110). The text also
  has `text-shadow:0 18px 60px rgba(0,0,0,.8)` (site.css:125). The real
  background depends on the rendered frame.
- Nav text over the transparent nav before scroll (site.css:62-67); once
  scrolled past 40px the nav gets `rgba(5,13,28,.82)` with a 14px blur
  (site.css:68, site.js:27).
- Placeholder text in fields and the chat input: no `::placeholder` rule exists
  in either stylesheet, so the browser default applies.

---

## 2. Typography

### 2.1 Font loading

One stylesheet link, identical on every public page (`index.html:16-18`,
`gen:549-551` in `head()`), preceded by two preconnects:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

| Family | Role | Stack | Weights loaded | Weights the CSS asks for |
| --- | --- | --- | --- | --- |
| Fraunces (optical size axis 9–144) | Headings | `--serif` = `"Fraunces",Georgia,"Times New Roman",serif` (site.css:14) | 500, 600 | 600 (site.css:26, 77, 329); browser-default bold on `.step b`, `.stat b` (site.css:178, 184) |
| Inter | Body and UI | `--sans` = `"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif` (site.css:15) | 400, 500, 600, 700 | 400, 500, 600, 700 |

`display=swap` is set. No italic is loaded or used.

### 2.2 Base rules

- `body`: `var(--sans)`, 16px, line-height 1.65, colour `--mist`,
  `-webkit-font-smoothing:antialiased` (site.css:19-23).
- `h1,h2,h3`: `var(--serif)`, weight 600, colour `--white`, line-height 1.04,
  letter-spacing −.015em, margin 0 (site.css:26). No font-size is set here;
  each context sets its own (table below). Where a context sets none, the
  browser default applies.
- Footer column headings are `h3` (they were `h4` until 2026-11-28; the
  level changed so the heading order is valid after the CTA band `h2`).
  `.foot-tg h3` overrides the heading rule and keeps the earlier look:
  Inter, 700, uppercase, line-height 1.65 (site.css:345-348). No page uses
  an `h4`.
- `p`: margin 0 (site.css:27). `a`: inherits colour, no underline
  (site.css:25).

### 2.3 Type scale

Size at 390px and at 1440px is the `clamp()` resolved at those viewport
widths.

| Role | Selector | Family | Size | At 390 / 1440 | Weight | Line-height | Letter-spacing | Other | Line |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home hero headline (h1 and the two h2 beats) | `.beat h1, .beat h2` | Fraunces | `clamp(38px,5.6vw,80px)` | 38 / 80 | 600 | 1.02 | −.025em | text-shadow | site.css:123-126 |
| Service-page h1 | `.svc-hero h1` | Fraunces | `clamp(34px,4.6vw,62px)` | 34 / 62 | 600 | 1.04 | −.015em | margin-bottom 20px | site.css:283 |
| CTA band h2 | `.cta-band h2` | Fraunces | `clamp(32px,4.6vw,66px)` | 32 / 66 | 600 | 1.04 | −.015em | margin-bottom 22px | site.css:211 |
| Section h2 | `.sec-head h2` | Fraunces | `clamp(30px,3.9vw,54px)` | 30 / 54 | 600 | 1.04 | −.015em | | site.css:167 |
| Service body h2 | `.prose h2`; inline on "Signs you are looking at this job" and on the two section headings of a city page ("Plumbing services in …", "More areas we cover") | Fraunces | `clamp(26px,3.1vw,40px)` | 26 / 40 | 600 | 1.04 | −.015em | margin-bottom 18px (26px inline; city pages: margin-top 18px inline) | site.css:308; gen:697, 1402, 1421 |
| Service CTA strip h2 | `.svc-band h2` | Fraunces | `clamp(19px,2.1vw,27px)` | 19 / 27 | 600 | 1.04 | −.01em | | ui.css:45 |
| Modal h2 | `.modal-head h2` | Fraunces | `clamp(22px,2.6vw,30px)` | 22 / 30 | 600 | 1.04 | −.015em | | ui.css:87 |
| h2 with no size rule | `#area h2` (`index.html:248`), `.modal-done h2` (`booking.js:230`) | Fraunces | browser default (1.5em = 24px) | 24 / 24 | 600 | 1.04 | −.015em | | site.css:26 |
| Callout h3 | `.callout h3`; inline "What the job covers" | Fraunces | 20px | | 600 | 1.04 | −.015em | | site.css:321; gen:680 |
| Step h3, prose h3 | `.step h3`, `.prose h3` | Fraunces | 19px | | 600 | 1.04 | −.015em | | site.css:179, 309 |
| Card title (`h3` on the home page; `h2` on the services index and areas index, where the grid follows the page `h1`) | `.idx h2, .idx h3` | Fraunces | 18px | | 600 | 1.04 | −.015em | margin-bottom 8px | site.css:337 |
| Brand name | `.brand-name b` | Fraunces | 17px | | 600 | 1.15 | normal | | site.css:76-77 |
| Related card title | `.rel b` | Fraunces | 16px | | 600 | 1.65 (inherited) | normal | | site.css:329 |
| Stat figure | `.stat b` | Fraunces | `clamp(34px,4.4vw,58px)` | 34 / 58 | bold (default for `b`) | 1 | normal | | site.css:184 |
| Step number | `.step b` | Fraunces | 12px | | bold (default for `b`) | 1.65 | .2em | aqua | site.css:178 |
| Lead (service pages) | `.svc-hero .lede` | Inter | `clamp(16px,1.3vw,18.5px)` | 16 / 18.5 | 400 | 1.65 | normal | max-width 50ch | site.css:284 |
| Hero paragraph | `.beat p` | Inter | `clamp(15px,1.15vw,17.5px)` | 15 / 16.56 | 400 | 1.65 | normal | max-width 44ch | site.css:127 |
| Body | `body`, `.sec-head p`, `.prose p`, `.cta-band p` | Inter | 16px | | 400 | 1.65 | normal | max-width 50ch / 52ch | site.css:21, 168, 212, 310 |
| List body | `.ticks li` | Inter | 15px | | 400 | 1.65 | normal | | site.css:312 |
| Small body | `.area-list li`, `.callout p`, inline note in `#area` | Inter | 14.5px | | 400 | 1.65 | normal | | site.css:196, 322; index.html:250 |
| Small body | `.step p`, footer `p`/`li`/`address` | Inter | 14px | | 400 | 1.65 (footer 1.8) | normal | | site.css:180, 353 |
| Card body | `.idx p` | Inter | 13.5px | | 400 | 1.65 | normal | | site.css:338 |
| Card caption | `.rel span`, `.foot-mini` | Inter | 13px | | 400 | 1.65 | normal | | site.css:330, 357 |
| Footer key/value | `.foot-kv` | Inter | 13.5px | | 400 (`b` 600) | 1.65 | normal | | site.css:359-361 |
| Fine print | `.foot-bottom` | Inter | 12px | | 400 | 1.65 | normal | | site.css:226 |
| Eyebrow | `.eyebrow` | Inter | 11px | | 700 | 1.65 | .22em | uppercase, aqua, 26px rule before | site.css:29-33 |
| Label: footer heading | `.foot-tg h3` | Inter | 12px | | 700 | 1.65 | .22em | uppercase | site.css:345-348 |
| Label: panel heading | `.area-panel h3` | Inter | 13px | | 700 | 1.04 | .2em | uppercase | site.css:193 |
| Label: stat caption | `.stat span` | Inter | 11.5px | | 400 | 1.65 | .16em | uppercase | site.css:185 |
| Label: crumbs | `.crumbs` | Inter | 11px | | 400 | 1.65 | .16em | uppercase | site.css:286 |
| Label: card link | `.idx .go` | Inter | 10.5px | | 700 | 1.65 | .18em | uppercase | site.css:339 |
| Label: badges | `.hero-badges span` / `.foot-badges span` | Inter | 10.5px / 10px | | 600 / 700 | 1.65 | .15em / .14em | uppercase | site.css:145, 364 |
| Label: plate tag | `.plate-tag` | Inter | 10px | | 700 | 1.65 | .2em | uppercase | site.css:302-303 |
| Label: brand locality | `.brand-name span` | Inter | 9.5px | | 400 | 1.15 | .24em | uppercase | site.css:78 |
| Label: map pin | `.map-pin b` | Inter | 10.5px | | bold | 1.65 | .15em | uppercase | site.css:207 |
| Label: scroll hint | `.scroll-hint` | Inter | 11px | | 700 | 1.65 | .24em | uppercase | site.css:131 |
| Label: loader | `.loader-in small` | Inter | 10px | | 400 | 1.65 | .28em | uppercase | site.css:160 |
| Button | `.btn` (all variants) | Inter | 12px | | 700 | not set: 1.65 inherited on `a`, browser default on `button` | .16em | uppercase | site.css:36-40 |
| Nav link | `.nav-links a` | Inter | 11.5px (13px in the open mobile menu) | | 600 | 1.65 | .17em | uppercase | site.css:80-83, 248; ui.css:243 |
| Nav phone | `.nav-call` | Inter | 12px | | 700 | 1.65 | .06em | not uppercase | site.css:90-94 |
| Nav book button | `.nav-book` | Inter | 11.5px | | 700 | normal | .14em | uppercase | ui.css:27-33 |
| Top bar | `.topbar` | Inter | 12px (11px ≤860px) | | 600 (`.tb-note` 500) | 1.65 | .08em (`.tb-note` .04em) | | ui.css:8-22 |
| Sticky bar label | `.sticky-bar a, button` | Inter | 10px | | 700 | not set | .12em | uppercase | ui.css:58-63 |
| Field label | `.field label` | Inter | 11px | | 700 | 1.65 | .15em | uppercase | ui.css:96-99 |
| Field input | `.field input, select, textarea` | Inter | 15px | | 400 | normal | normal | | ui.css:100-104 |
| Modal sub / note / error | `.modal .sub` / `.modal-note` / `.field .err` | Inter | 14.5px / 12.5px / 12px | | 400 | 1.65 / 1.6 / 1.65 | normal | | ui.css:94, 120, 117 |
| Chat message | `.msg` | Inter | 14px (`.msg.sys` 11.5px) | | 400 (`.msg.me` 500) | 1.6 | normal | | ui.css:185-194 |
| Chat header | `.chat-head b` / `span` | Inter | 14px / 10.5px | | 600 / 400 | 1.3 | normal / .1em uppercase | | ui.css:169-171 |
| Chat card / chip / input / foot | `.chat-card` / `.chat-chips button` / `.chat-form input` / `.chat-foot` | Inter | 13.5px / 12px / 14px / 10.5px | | 400 | normal / normal / normal / 1.5 | normal | | ui.css:203-230 |

Smallest text in the build: 9.5px (`.brand-name span`). Text at or under 11px:
brand locality 9.5, loader caption 10, plate tag 10, foot badges 10, sticky-bar
labels 10, chat `.human` 10, hero badges 10.5, `.idx .go` 10.5, map-pin 10.5,
chat header subtitle 10.5, chat foot 10.5, eyebrow 11, crumbs 11, scroll hint
11, field labels 11, top bar at ≤860px 11.

---

## 3. Spacing and layout

### 3.1 Container and gutters

- `.wrap`: `max-width:var(--maxw)` = 1320px, centred, side padding
  `var(--pad)` = `clamp(20px,5vw,72px)` → 20px at 390, 72px at 1440
  (site.css:12-13, 28). The 1320px includes the padding (`box-sizing:
  border-box`, site.css:17), so the content column is at most 1176px.
- The top bar, nav and hero copy use `--pad` directly and are not capped by
  `--maxw` (ui.css:10; site.css:64, 115, 130, 141).

### 3.2 Section rhythm

| What | Value | At 390 / 1440 | Line |
| --- | --- | --- | --- |
| `.sec` block padding | `clamp(88px,11vw,168px) 0` | 88 / 158.4 | site.css:165 |
| `.cta-band` block padding | `clamp(80px,9vw,140px) 0` | 80 / 129.6 | site.css:210 |
| `.svc-hero` padding | top `calc(clamp(88px,11vw,150px) + 78px)`, bottom `clamp(64px,8vw,110px)` | top 166 / 228, bottom 64 / 110 | site.css:274 |
| `.svc-band .wrap` block padding | `clamp(26px,3.4vw,42px)` | 26 / 42 | ui.css:42 |
| `.rule` margin | `clamp(38px,5vw,64px) 0` | 38 / 64 | site.css:169 |
| Footer `.wrap` | top `clamp(56px,7vw,92px)`, bottom 30px | 56 / 92 | site.css:343 |
| `.foot-bottom` | margin-top `clamp(44px,5vw,70px)`, padding-top 26px | 44 / 70 | site.css:224 |
| Home hero | `#hero` height 420vh (360vh ≤860px); `.hero-stage` sticky, 100vh | | site.css:104-105, 249 |
| Services index and areas index grid sections | `.sec` with inline `padding-top:0` | | gen:795, 1455 |

Backgrounds alternate `.band` (ink) and `.band band-navy` (navy gradient)
(site.css:163-164). Home order: services (ink), process + stats (navy), area
(ink), CTA (navy), footer. Service page order: hero (ink body), `.svc-band`
(brand gradient), detail (ink), signs + callout (navy), process (ink), related (navy), CTA (ink), footer (`gen:636-767`). City page order: hero
(ink body), explainer (ink), services (navy), more areas (ink), CTA (navy),
footer (`gen:1357-1432`).

### 3.3 Grids and gaps

| Grid | Columns | Gap | Line |
| --- | --- | --- | --- |
| `.sec-head` | 2 × `minmax(0,1fr)`, `align-items:end` | `clamp(28px,5vw,80px)` | site.css:166 |
| `.steps` | 4 | `clamp(20px,3vw,42px)` | site.css:172 |
| `.stats` | 4 | `clamp(18px,3vw,40px)` | site.css:183 |
| `.area` | `minmax(0,1fr) minmax(0,.92fr)` | `clamp(34px,6vw,80px)` | site.css:188 |
| `.area-list` | 2 | `12px 20px` | site.css:194 |
| `.svc-hero-grid` | `minmax(0,1.05fr) minmax(0,.95fr)` | `clamp(34px,5vw,76px)` | site.css:282 |
| `.two-col` | 2 | `clamp(30px,5vw,72px)` | site.css:307 |
| `.idx-grid` | 3 | 1px (the gap shows `--line`) | site.css:333 |
| `.rel-grid` | 4 | 1px | site.css:326 |
| `.foot-cols` | `1.35fr 1.15fr 1fr 1.1fr` | `clamp(30px,4vw,58px)` | site.css:344 |
| `.foot-service-links` | CSS columns: 2, `column-gap:26px` | | site.css:376 |
| `.foot-kv` | `auto 1fr` | `6px 14px` | site.css:359 |
| `.field-row` | 2 | 14px | ui.css:116 |
| `.sticky-bar` | 3 equal | 0 (1px right borders) | ui.css:54, 61 |

Flex gaps in use: 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16 (row), 18, 20, 22, 24,
34px.

### 3.4 Spacing values in use (px)

Margins and paddings that are written as fixed values, grouped:

- 4–10: 4, 5, 6, 7, 8, 9, 10
- 11–20: 11, 12, 13, 14, 15, 16, 18, 19, 20
- 21–40: 22, 24, 25, 26, 30, 32, 34, 36, 38
- Over 40: 52 (hero badge and scroll-hint offset from the bottom), 66 (body
  bottom padding under the sticky bar), 78 (svc-hero header offset)

No spacing scale token exists; the only spacing custom property is `--pad`.
Fluid values are the `clamp()` expressions in 3.2 and 3.3, plus card paddings
`clamp(24px,2.6vw,34px)` (`.idx`, site.css:334), `clamp(24px,3vw,36px)`
(`.callout`, 318), `clamp(26px,3vw,40px)` (`.area-panel`, 190),
`clamp(24px,3.4vw,38px)` (`.modal-card`, ui.css:82), and the inline
`margin-top:clamp(32px,4vw,52px)` on the home "See all 20 services" row
(`index.html:186`).

### 3.5 Radii

| Radius | Used on | Line |
| --- | --- | --- |
| 999px (pill) | `.btn-solid`, `.btn-ghost`, `.nav-call`, `.nav-book`, hero and foot badges, chat `.human`, chat chips, chat input | site.css:50, 56, 91, 146, 365; ui.css:28, 173, 212, 220 |
| 50% (circle) | `.btn .dot`, step dot, bullets, map pin, `.foot-social a`, `.modal-close`, done tick, `.chat-launch`, chat send, typing dots, ping | site.css:42, 175, 199, 206, 371; ui.css:89, 123, 132, 142, 197, 225 |
| 22px | `.plate` | site.css:292 |
| 20px | `.area-panel`, `.modal-card`, `.chat-panel` | site.css:190; ui.css:81, 151 |
| 18px | `.callout` | site.css:318 |
| 16px | `.foot-brand-card`, `.foot-card` | site.css:378, 218 |
| 14px | `.brand-chip`, `.foot-map`, `.msg` | site.css:71, 367; ui.css:186 |
| 12px | `.nav-burger`, `.chat-card` | site.css:97; ui.css:204 |
| 11px | fields, chat avatar | ui.css:101, 166 |
| 5px | message bubble tail corner | ui.css:189-190 |
| 2px / 3px | loader bar / chat scrollbar thumb | site.css:158; ui.css:184 |
| 0 | `.idx-grid`, `.rel-grid` and their cells (square) | site.css:326-334 |

### 3.6 Borders

All hairlines are `1px solid var(--line)`: nav bottom when stuck
(site.css:66-68), `.btn-ghost` (56), `.nav-call` (92), `.nav-burger` (97), hero
badges (146), `.step` top (173), `.area-panel` (190), footer top (342),
`.foot-bottom` top (224), `.plate` (292), `.callout` (318), grid frames (326,
333), foot badges (365), `.foot-map` (367), `.foot-social a` (371), sticky bar
(ui.css:55, 61), modal card and close (81, 89), fields (102), chat panel,
header, cards, chips, form (151, 163, 204, 212, 218, 221).

Exceptions: `.svc-band` uses `rgba(140,175,225,.2)` (ui.css:39);
`.svc-band .btn-ghost` uses `rgba(219,231,251,.34)` (ui.css:47); the chat ping
has `2px solid var(--ink)` (ui.css:143); tick marks are `1.6px solid
var(--aqua)` on two sides (site.css:315). Hover and focus borders switch to
aqua at 55–70% alpha (site.css:59, 95, 374; ui.css:106, 208, 216, 223).

`.rule` is a 1px `--line` divider drawn as a background (site.css:169).

### 3.7 Shadows

| Shadow | On | Line |
| --- | --- | --- |
| `0 10px 30px -12px rgba(63,224,208,.55)` | `.btn-solid` | site.css:52 |
| `0 10px 26px -14px rgba(63,224,208,.7)` | `.nav-book` | ui.css:32 |
| `0 16px 40px -14px rgba(63,224,208,.85)` | `.chat-launch` | ui.css:134 |
| `0 0 0 0 rgba(63,224,208,.35)` → hover `0 0 0 9px rgba(63,224,208,.12)` | `.btn .dot` | site.css:45, 47 |
| `0 0 0 5px rgba(63,224,208,.14)` | `.step::before` | site.css:176 |
| `0 0 0 6px rgba(63,224,208,.16),0 0 22px rgba(63,224,208,.9)` | `.map-pin i` | site.css:206 |
| `0 12px 30px -14px rgba(0,0,0,.9)` | `.brand-chip` | site.css:73 |
| `0 40px 90px -50px rgba(0,0,0,.95)` | `.plate` | site.css:294 |
| `0 40px 90px -30px rgba(0,0,0,.95)` | `.chat-panel` | ui.css:152 |
| text-shadow `0 18px 60px rgba(0,0,0,.8)` | hero headline | site.css:125 |

Blur: `backdrop-filter:blur(14px)` stuck nav (site.css:68), `blur(16px)` open
mobile menu and sticky bar (site.css:245; ui.css:55, 240), `blur(6px)` hero
badges and modal scrim (site.css:147; ui.css:75).

### 3.8 Breakpoints (every media query)

All width queries are `max-width`. There is no `min-width` query.

| Query | File:line | What changes |
| --- | --- | --- |
| `max-width:1080px` | site.css:236 | `.steps` 4 → 2 columns; `.foot-grid` → 2 |
| `max-width:1080px` | site.css:381 | `.rel-grid` 4 → 2; `.idx-grid` 3 → 2; `.foot-cols` 4 → 2 |
| `max-width:1080px` | ui.css:235 | Nav links hidden, burger shown; open menu becomes a full-width column panel under the nav |
| `max-width:860px` | site.css:240 | Same nav collapse (already applied at 1080 by ui.css); `.nav-call span` hidden; `#hero` 360vh; hero copy moves to the bottom; hero overlay becomes vertical; hero badges and scroll hint hidden; `.sec-head` and `.area` → 1 column; `.stats` 4 → 2 |
| `max-width:860px` | site.css:386 | `.svc-hero-grid` → 1 column with the plate first; `.two-col` → 1; `.foot-cols` → 1 |
| `max-width:860px` | ui.css:19 | Top bar 42 → 38px high, 12 → 11px text, `.tb-note` hidden; `.nav{top:38px}` |
| `max-width:860px` | ui.css:52 | Sticky bar appears; `body{padding-bottom:66px}`; chat launcher lifts to `calc(74px + env(safe-area-inset-bottom))` |
| `max-width:720px` | ui.css:245 | `.nav-call span` hidden (already hidden from 860px by site.css:241); `.nav-call` padding `11px 13px` |
| `max-width:600px` | site.css:263 | `.foot-grid` → 1; `.brand-name` hidden (mark only) |
| `max-width:600px` | site.css:392 | `.rel-grid`, `.idx-grid` → 1; `.foot-service-links` → 1 column |
| `max-width:600px` | ui.css:128 | `.field-row` → 1 column |
| `max-width:600px` | ui.css:157 | Chat panel spans the width (10px side insets), `bottom:84px`, height `min(70vh,540px)`; launcher `right:14px` |
| `max-width:560px` | ui.css:249 | `.nav-book` hidden |
| `prefers-reduced-motion:reduce` | site.css:267 | Smooth scroll off; all animation and transition durations .001ms; `[data-rev]` shown without the reveal |

Distinct widths: **1080, 860, 720, 600, 560**. One breakpoint also lives in
script: the hero reads `matchMedia('(max-width: 860px)')` once at load
(`index.html:389`).

Screenshot widths: 390 is under every breakpoint and 1440 is over every
breakpoint and wider than `--maxw` (1320), so the two widths show the fully
collapsed and the fully expanded layouts. The CSS gives no reason to use
other values.

### 3.9 Stacking order (z-index)

modal 95 (ui.css:74) › loader 90 (site.css:152) › chat panel 81 (ui.css:149) ›
chat launcher 80 (ui.css:132) › sticky bar 62 (ui.css:54) › top bar 61
(ui.css:9) › nav 60 (site.css:63) › `.band`, `.svc-band` 5 (site.css:163;
ui.css:39) › hero badges and scroll hint 4, hero copy 3, hero overlay 2
(site.css:108-141).

### 3.10 Motion

- Reveal: every `[data-rev]` element starts at `opacity:0` and
  `translateY(26px)` and gets `.in` when 12% of it enters the viewport;
  transition .9s `cubic-bezier(.2,.8,.2,1)`, staggered 0/70/140/210ms
  (site.css:232-233; site.js:36-49). Content below the fold is therefore
  invisible until it has been scrolled into view.
- Shared easing: `cubic-bezier(.2,.8,.2,1)` (site.css:44, 86, 232; ui.css:83,
  154). Hover transitions are .25s–.4s.
- Count-up: 1400ms ease-out cubic when 60% visible (site.js:52-71).
- Keyframes: `drip` 1.9s (site.css:139), `bounce` 1.3s (ui.css:200).
- Home loader: full-screen ink overlay, fades over .8s on window `load` or
  after 2600ms, whichever is first (site.css:151-155; `index.html:1395-1396`).

---

## 4. Components

Fixed header height: top bar 42px + nav (18px padding + 56px chip + 18px) =
134px on desktop; 38px + 92px = 130px at ≤860px. Both are `position:fixed`.

### 4.1 Top bar

- Class: `.topbar` › `a` (phone), `.tb-right` › `.tb-note`, `a` (text).
- Markup: `index.html:62-68`; `gen:324-332` (`topbar()`).
- Style: ui.css:8-23. Fixed, full width, 42px high (38px ≤860px), z-index 61,
  background `--brand`, text `#dbe7fb` 12px/600/.08em, icons 13px stroked
  `--aqua`, link hover `--aqua`. Space-between, 18px gap, 22px gap inside
  `.tb-right`.
- Content: left link `tel:+13106179503` reading `Emergency service: (310)
  617-9503`; right note `Serving the South Bay · CA Lic. 1155035` (hidden
  ≤860px); `Text us` → `sms:+13106179503`.

### 4.2 Nav

- Classes: `header.nav#nav` (states `.stuck`, `.open`) › `a.brand` ›
  `.brand-chip` › `img`, `.brand-name` › `b`, `span`; `nav.nav-links#navLinks`
  › 5 × `a`; `.nav-actions` › `a.nav-call`, `button.nav-book[data-book]`,
  `button.nav-burger#burger` › 3 × `i`.
- Markup: `index.html:70-93`; `gen:334-360` (`nav(depth)`).
- Style: site.css:62-101; ui.css:18, 26-34, 235-251. Fixed at `top:42px`,
  padding `18px var(--pad)`, transparent until `scrollY > 40`, then `.stuck`:
  `rgba(5,13,28,.82)`, 14px blur, `--line` bottom border (site.js:27).
- Links: Services, Areas (`areas/index.html`), Process, Service Area,
  Contact; 34px gap; aqua underline
  that grows on hover.
- `.nav-call`: pill, `--line` border, padding `11px 19px`, phone icon in aqua
  and the number `(310) 617-9503`, `href="tel:+13106179503"`.
- `.nav-book`: aqua pill, text `#04121d`, label `Book online`, padding
  `12px 20px`.
- `.nav-burger`: 44 × 44px, radius 12px, three 17 × 1.5px bars that form an X
  when `.open`; toggles `aria-expanded` (site.js:13-18).
- Collapse: links → burger at ≤1080px; phone number text hidden ≤860px
  (site.css:241), pill padding tightened ≤720px; brand name hidden ≤600px; Book button hidden ≤560px. At 390px the nav shows the
  mark chip, the phone icon and the burger.

### 4.3 Home hero

- Classes: `section#hero` › `.hero-stage` › `canvas#gl`, `.hero-copy` ›
  `.beats` › 3 × `.beat[data-beat]` (`.on` = visible), `.scroll-hint`,
  `.hero-badges` › 3 × `span`.
- Markup: `index.html:95-131`. Style: site.css:103-148, 249-258.
- `#hero` is 420vh tall with a sticky 100vh stage; the script swaps `.on`
  between the three beats as the page scrolls. Beat 0 holds the page's `h1`,
  beats 1 and 2 hold `h2`s; all three share one size rule. Beats cross-fade
  with a 7px blur (.55s).
- Copy column: `min(660px,54vw)`, vertically centred; at ≤860px full width,
  bottom-aligned with `padding-bottom:clamp(120px,22vh,200px)`.
- Buttons appear only in beat 2 (`index.html:115-118`): `Book a visit`
  (`.btn-solid`, `data-book`) and `Call (310) 617-9503` (`.btn-ghost`,
  `tel:`). Beats 0 and 1 have no button.
- Badges (bottom right, hidden ≤860px): `CA Lic. 1155035`,
  `Licensed & Insured`, `South Bay`.
- Loader: `#loader` › `.loader-in` › mark image, `.loader-bar` › `i`, `small`
  ("Priming the lines") (`index.html:54-60`; site.css:151-160).

### 4.4 Service-page hero

- Classes: `section.svc-hero` › `.wrap` › `.svc-hero-grid` › [`.crumbs`, `h1`,
  `p.lede`, `.cta`] + `.plate` › `svg`, `.plate-tag`.
- Markup: `gen:636-655`, plate `gen:472-517`. Style: site.css:273-304.
- Two columns 1.05fr / .95fr; one column with the plate first at ≤860px.
  Aqua and violet radial glows behind. Plate: 4:3, radius 22px, navy gradient,
  the service icon drawn at 3.42× in a violet-to-aqua gradient stroke with a
  pale line on top, isometric grid, amber droplet.
- Buttons: `Schedule service` (`.btn-solid`, `data-book="<service>"`) and
  `Call (310) 617-9503` (`.btn-ghost`, `tel:`).
- Services index variant (`gen:779-792`): no plate, copy block with inline
  `max-width:62ch`, buttons `Book a visit` (`.btn-solid`, `data-book`),
  `Call (310) 617-9503` (`.btn-ghost`, `tel:`) and `Service area`
  (`.btn-ghost`). Until 2026-11-28 the solid button was the Call link.
- City page hero (`gen:1357-1377`): the service-page grid and plate (the
  plate shows the city's lead service); crumbs Home / Areas / city; `h1`
  `Plumber in <City>, CA`; buttons `Book a visit` (`.btn-solid`,
  `data-book`) and `Call (310) 617-9503` (`.btn-ghost`, `tel:`).
- Areas index hero (`gen:1438-1451`): the services-index variant with those
  same two buttons.
- Since 2026-11-28 the `p.lede` on service and city pages shows the entry's
  two-sentence direct answer (`answer` in `SERVICE_GEO` / `CITY_GEO`) in
  place of the old lede, so the hero gains no extra block above its buttons.
  On service pages the old `lede` still feeds the meta description.

### 4.5 Service CTA strip

- Classes: `.svc-band` › `.wrap` › `h2`, `.row` › 3 buttons.
- Markup: `gen:658-667`. Style: ui.css:36-48. Brand gradient, heading left,
  buttons right, wraps. Buttons: `Book online` (`.btn-solid`, `data-book`),
  `(310) 617-9503` (`.btn-ghost`, `tel:`), `Ask a question` (`.btn-ghost`,
  `data-chat`, opens the chat).

### 4.6 Buttons

Base `.btn` (site.css:36-40): inline-flex, 12px gap, Inter 12px/700/.16em
uppercase, `--white`, no background, border or padding.

| Variant | Selector | Look | Hover | Line |
| --- | --- | --- | --- | --- |
| Solid (primary) | `.btn.btn-solid` | aqua pill, text `#04121d`, padding `15px 26px`, aqua glow shadow | `#63f0e2`, lifts 2px | site.css:49-54 |
| Ghost (secondary) | `.btn.btn-ghost` | transparent pill, `--line` border, `--white` text, padding `14px 25px` | aqua 60% border, aqua 7% fill | site.css:55-59 |
| Ghost on brand strip | `.svc-band .btn-ghost` | border `rgba(219,231,251,.34)`, text `#eaf2ff` | aqua border, aqua 12% fill | ui.css:47-48 |
| Arrow link | `.btn` + `.dot` | text with a 38px aqua circle holding a 15px arrow | dot slides 5px, 9px aqua ring | site.css:41-48 |
| Nav book | `.nav-book` | aqua pill, 11.5px, padding `12px 20px` | `#63f0e2`, lifts 1px | ui.css:27-34 |
| Nav call | `.nav-call` | outlined pill, 12px/700/.06em, padding `11px 19px` | aqua 60% border, aqua 8% fill | site.css:90-96 |
| Icon round | `.foot-social a`, `.modal-close`, `.chat-form button`, `.chat-launch` | 38 / 36 / 42 / 58px circles | | site.css:370-374; ui.css:88-93, 224-227, 131-136 |
| Chat chip | `.chat-chips button` | outlined pill 12px, padding `8px 13px` | aqua 60% border | ui.css:211-216 |
| Chat header | `.chat-head .human` | outlined pill 10px/700 uppercase | aqua border | ui.css:172-177 |

Heights as built, from the CSS: a `.btn-solid` link is 12px text × 1.65 +
30px padding ≈ 50px and a `.btn-ghost` link ≈ 50px with its border. `.btn`
sets no line-height, so `button` elements use the browser default. No `:focus-visible` rule exists for any button or link in either
stylesheet; the only focus rules are on form fields and the chat input
(ui.css:105-107, 223), and those remove the outline and change the border.

Booking trigger: any element with `data-book` opens the modal; a value on the
attribute preselects the service. `data-chat` opens the chat.

### 4.7 Service cards and grid

- Classes: `.idx-grid` › `a.idx` › `svg.ico`, `h3` or `h2`, `p`, `span.go`.
  The title is an `h3` on the home page (under a section `h2`) and an `h2` on
  the services index and the areas index, where the grid follows the `h1`.
- Markup: home, six featured cards, `index.html:147-184`; services index, all
  20, `gen:798`; areas index, 16 city cards, `gen:1458`; home partial
  `gen:1490-1495`. All three are written by `card()` (`gen:610-617`).
- Style: site.css:332-339. Three columns (2 at ≤1080px, 1 at ≤600px). Cells
  are ink, square-cornered, separated by 1px `--line` gaps inside a `--line`
  frame; padding `clamp(24px,2.6vw,34px)`; hover fill `#0a1728`. Icon 42px,
  aqua stroke 1.7, round caps. Title 18px Fraunces (`.idx h2, .idx h3`,
  site.css:337), `p` 13.5px steel, `.go` "Read more" ("Open page" on the
  areas index) 10.5px aqua uppercase. The whole card is one link.
- Related cards on service pages: `.rel-grid` › `a.rel` › `b`, `span`
  (`gen:736-738`; site.css:325-330). Four columns (2, then 1), padding 24px,
  title 16px Fraunces, caption 13px steel. City pages use the same grid for
  their eight service links, with the service `tag` as the caption
  (`gen:1403-1405`).

### 4.8 Section head

`.sec-head` › [`.eyebrow` + `h2`] + `p` (`index.html:137-143, 200-206`;
site.css:166-168). Two equal columns aligned to the bottom, one column at
≤860px. Followed by `.rule`.

### 4.9 Process steps

- Classes: `.steps` › 4 × `.step` › `b` (number), `h3`, `p`.
- Markup: `index.html:210-227`; `gen:721-726`. Style: site.css:171-180.
- Four columns (2 at ≤1080px; no 1-column rule). Each step has a `--line` top
  border, 30px top padding and a 9px aqua dot with a 5px aqua 14% ring sitting
  on the line. Number `01`–`04` Fraunces 12px aqua .2em; `h3` 19px; `p` 14px
  steel. Titles: You call, We diagnose, Flat quote, Clean finish.

### 4.10 Counters / stats (home only)

- Classes: `.stats` › 4 × `.stat` › `b[data-count]` (optional `data-suffix`,
  `data-raw`), `span`.
- Markup: `index.html:231-236`. Style: site.css:182-185. Script:
  site.js:51-71.
- Four columns (2 at ≤860px). Figure Fraunces `clamp(34px,4.4vw,58px)`,
  line-height 1, white; caption 11.5px steel uppercase.
- As written: `20` "Plumbing services"; `1155035` "CA License No."
  (`data-raw`, shown without counting); `24` "Hour emergency line"; `16`
  "South Bay cities covered". Before the script runs the figures read
  `0`, `—`, `0`, `0`.
- Until 2026-11-28 the first and last were `15` "Years on the tools" and
  `100` with suffix `%` "Licensed & insured". Both were removed under
  design-audit item 11 and are logged in `reports/needs-from-owner.md`
  (2a, 2c). The replacements count things in this repo: the 20 service pages
  and the 16 names in the city list.

### 4.11 Service-area block (home)

- Classes: `.area` › [`.eyebrow`, `h2`, 2 × `p`, `button.btn[data-book]`] +
  `.area-panel` › `h3`, `ul.area-list` › 16 × `li` › `a`.
- Markup: `index.html:243-270`. Style: site.css:187-201.
- Two columns 1fr / .92fr (one at ≤860px). The right column is the panel:
  `--line` border, radius 20px, faint aqua gradient, heading "Cities we cover"
  in Inter 13px uppercase.
- The home `#area` section contains no map. The drawn map is in the footer
  (4.13).

### 4.12 City list

`ul.area-list` (site.css:194-201): two columns, `12px 20px` gaps, 14.5px mist,
each item with a 6px aqua dot at 65% opacity. Sixteen names in this order
(`index.html:262-265`): Torrance, Inglewood, Gardena, El Segundo, Lawndale,
Hawthorne, Manhattan Beach, Redondo Beach, Hermosa Beach, Westchester, Playa
del Rey, Carson, Lomita, Harbor City, Palos Verdes, Marina del Rey. Each name
links to its page, `areas/<city-slug>.html`; the link inherits the mist
colour. The same list is used on every service page ("Areas we cover", 16
links reading `<Service> in <City>`, `gen:745-748`) and on every city page
("More areas we cover": four other cities and "All areas", inline
`max-width:640px`, `gen:1422-1425`).

### 4.13 Service-area map (footer, every page)

- Classes: `.foot-map` › `canvas[data-map]`, `.map-pin` › `i`, `b`.
- Markup: `index.html:359-362`; `gen:449-452`. Style: site.css:202-207,
  367-368. Script: site.js:73-153.
- 16:10 box, radius 14px, `--line` border, background `#0a1a33`. The canvas is
  drawn by script: ocean wedge on the left, skewed street grid, two aqua
  arterials, aqua coastline, three radius rings and a halo at 58% / 52%. The
  pin is an 11px aqua dot with glow and the label `South Bay`. No place names
  are drawn. Redrawn on resize.

### 4.14 Lists, callout, prose (service pages)

- `.two-col` (site.css:307): two equal columns, one at ≤860px.
- `.prose` (308-310): `h2`, `h3`, `p` with 16px bottom margin.
- `ul.ticks` (311-316): 13px row gap, 15px mist, aqua tick drawn with two
  borders.
- `.callout` (317-323; `gen:702-710`): bordered card, radius 18px, aqua
  gradient, `h3` 20px, `p` 14.5px steel, one arrow link: `Call (310) 617-9503`
  (`a.btn` + `.dot`, `tel:`).
- City pages reuse `.two-col` with two `.prose` columns for the explainer:
  eyebrow, `h2`, then `p`, `h3` and `ul.ticks` blocks from the `CITIES` table
  (`gen:1379-1395`, `cityBlocks()` `gen:1308-1316`).

### 4.15 FAQ / accordion

FAQ band (added 2026-11-28, geo-rewrite). No accordion: no `details`
element, no toggle script and no new CSS. Built from existing classes only.

- Classes: `div.band` (city pages) or `div.band.band-navy` (service pages)
  › `section.sec#faq` › `.wrap` › `.prose[data-rev]` › `.eyebrow`
  ("Questions"), one `h2`, then one `h3` (question) + one `p` (answer) per
  item. Styles are the `.prose` rules in 4.14: `h3` 19px with 32px above,
  `p` mist with 16px below.
- Heading: `<Service>: common questions` on service pages, `Common questions
  about plumbing in <City>` on city pages. The `h2` follows the page's other
  `h2`s and the questions are `h3`, so heading levels do not skip.
- Placement: always the last band inside `<main>`, after the CTA band
  (4.16). The band class is the opposite of the CTA band's, so `.band` /
  `.band-navy` keep alternating.
- Where: all 20 service pages and all 16 city pages; not on `index.html`,
  `services/index.html` or `areas/index.html`.
- Source: `faqSection()` in the generator, from the entry's `faq` array
  (`SERVICE_GEO` / `CITY_GEO`); the same array feeds the FAQPage JSON-LD
  (`faqSchema()`), so the visible text and the schema text are identical.
  Three questions per page (five on Water Heaters).

### 4.16 CTA band

`section.cta-band` › `.wrap` › `.eyebrow` (inline
`justify-content:center`), `h2`, `p`, `.cta-row` › 3 buttons
(`index.html:275-286`; `gen:755-766`, `gen:805-816`; site.css:209-213).
Centred. Buttons: `Book a visit` (solid, `data-book`), `Call (310) 617-9503`
(ghost, `tel:`), `Text us` (ghost, `sms:`). On every public page. On the
pages under `areas/` the band is written by `areaCta()` (`gen:1331-1347`),
sits on `.band-navy`, and its `p` reads `Call (310) 617-9503 or book a visit
online. Nassim's Plumbing LLC, CA Lic. No 1155035.` with the number as a
`tel:` link.

### 4.17 Footer

- Classes: `footer.foot-tg#contact` › `.wrap` › `.foot-cols` (4 columns) +
  `.foot-bottom`.
  - Column 1 "About us": `h3`, `.foot-brand-card` › logo, 2 × `p`,
    `.foot-badges` › 3 × `span`, `.foot-mini` › 4 × `a` (All services, Areas,
    Service area, Our process).
  - Column 2 "Services": `h3`, `ul.foot-service-links` › 20 × `li a`.
  - Column 3 "Contact us": `h3`, `address`, `h3` "Hours", `ul` › 2 × `li`,
    `.foot-social` › 3 × `a` (call, text, map).
  - Column 4 "Service area": `h3`, `.foot-map`, `h3` "Licensing", `.foot-kv`.
  - `.foot-bottom`: copyright `span` + `span.lic` › `i` (aqua dot) + text +
    `span.updated` › `Last updated <time datetime="2026-11-28">November 28,
    2026</time>` (added 2026-11-28). The date comes from the hand-set
    `LAST_UPDATED` constant in the generator, never from the build time. No
    rule targets `.updated`; it takes the `.foot-bottom` 12px steel text and
    wraps with the row (`flex-wrap:wrap`, 18px gap).
- Markup: `index.html:291-378`; `gen:394-469` (`footer(depth)`).
- Style: site.css:341-378 and `.foot-bottom`, `.lic` at 223-229. Gradient
  `#081426` → `#050d1c`, `--line` top border. Columns `1.35fr 1.15fr 1fr
  1.1fr`; 2 columns ≤1080px; 1 column ≤860px. `h3` Inter 12px/700/.22em
  uppercase white, 20px below, 32px above when it follows other content. Text
  14px steel, line-height 1.8. Link hover aqua.

### 4.18 Sticky mobile bar

- Classes: `nav.sticky-bar[aria-label="Quick actions"]` › `button.primary[data-book]`
  (Book), `a` (Call, `tel:`), `a` (Text, `sms:`); each holds an `svg` and a
  `span`.
- Markup: `index.html:1401-1405`; `gen:363-369` (`stickyBar()`).
- Style: ui.css:50-70. Hidden above 860px. At ≤860px: fixed to the bottom,
  three equal cells, `rgba(5,13,28,.94)` with 16px blur, `--line` top border
  and cell dividers, safe-area bottom padding. Cell padding `11px 6px 12px`,
  17px icon, 10px label. The Book cell, first in the row, is filled aqua with
  `#04121d`; Call and Text are unfilled (mist label, aqua icon). Until
  2026-11-28 the order was Call, Text, Book and the Call cell was the filled
  one. Book is first, not last, because the chat launcher sits over the
  right-hand cell. The page gets `padding-bottom:66px`. The bar shows the words
  Book, Call, Text — not the number.

### 4.19 Booking modal

- Built by `assets/booking.js:59-104`, appended to `body`; opened by any
  `[data-book]`.
- Classes: `.modal#bookModal[role=dialog]` (state `.open`) › `.modal-card` ›
  `#bookBody` › `.modal-head` › `h2#bookTitle` "Book a visit" +
  `button.modal-close`; `p.sub`; form of `.field` (state `.invalid`, child
  `.err`) and `.field-row`; `.modal-actions` › `Send request` (`.btn-solid`) +
  `Call (310) 617-9503` (`.btn-ghost`, `tel:`); `p.modal-note`. Success state:
  `.modal-done` › `.tick`, `h2`, `p.sub`, `.modal-actions`
  (`booking.js:226-236`).
- Fields: name, phone, service (select), city (select), how soon (select),
  street address (optional), notes (textarea).
- Style: ui.css:72-128. Scrim `rgba(3,8,18,.78)` + 6px blur, z-index 95. Card
  `min(560px,100%)` wide, max-height `min(86vh,780px)`, background `#0a1526`,
  `--line` border, radius 20px. Fields: background `#07101f`, radius 11px,
  padding `13px 15px`, 15px text; focus border aqua 70%. Two-column rows,
  one at ≤600px.

### 4.20 Chat widget

- Built by `assets/chat.js:44-74`.
- Launcher: `button.chat-launch` (states `.open`, `.seen`) › `span.ping`,
  `svg.bub`, `svg.x`. 58px aqua circle fixed 20px from the right and bottom
  (z-index 80); amber 14px ping dot. At ≤860px it sits above the sticky bar;
  at ≤600px 14px from the right. Style: ui.css:130-145, 69, 159.
- Panel: `.chat-panel[role=dialog]` (state `.open`) › `.chat-head` ›
  `.avatar` (mark image), `.meta` › `b` + `span` "AI assistant",
  `button.human` "Talk to a person"; `.chat-log#npLog` › `.msg.bot`,
  `.msg.me`, `.msg.sys`, `.typing`, `.chat-cards` › `.chat-card`;
  `.chat-chips#npChips` › `button`; `form.chat-form#npForm` › `input`,
  `button`; `p.chat-foot`.
- Style: ui.css:147-230. `min(388px,100vw − 40px)` wide, `min(600px,100vh −
  150px)` high, background `#08111f`, radius 20px, `--line` border. Header on
  the brand gradient. Bot bubble `#10203a` / mist; user bubble aqua /
  `#04121d`. Full width with 10px insets at ≤600px.

### 4.21 Service-area pages (`areas/`)

- Files: `areas/<city-slug>.html` for each of the 16 names in the city list
  (4.12) and `areas/index.html`. All generated: `CITIES` (`gen:830-1253`),
  `cityPage()` (`gen:1349-1432`), `areasIndexPage()` (`gen:1434-1466`).
- No CSS was added for them. They are built from existing components only:
  `.svc-hero` with `.plate` (4.4), `.two-col` + `.prose` + `ul.ticks`
  (4.14), `.rel-grid` (4.7), `ul.area-list` (4.12), `.idx-grid` (4.7),
  `.cta-band` (4.16), and the shared top bar, nav, footer, sticky bar and
  scripts.
- City page, in order: hero; "Plumbing explained" (`h2` from the table, body
  and side columns); "Plumbing services in <City>" (eight `.rel` cards and
  the "See every service" arrow link); "More areas we cover" (four city links
  and "All areas"); CTA band; FAQ band (4.15).
- Areas index, in order: hero; `.idx-grid` of 16 city cards (icon of the
  city's lead service, city name as `h2`, one line, "Open page"); CTA band.
- Head: title `Plumber in <City>, CA | Nassim's Plumbing`, a hand-written
  meta description per city, the three Open Graph tags, and one FAQPage
  JSON-LD block built from the same array as the visible FAQ (4.15).

---

## 5. Logo usage

### 5.1 Files

| File | Pixels | Format | Size | Content |
| --- | --- | --- | --- | --- |
| `assets/logo.png` | 900 × 720 (5:4) | PNG, RGBA (transparent background) | 313,674 bytes | Full lockup: NP monogram with pipe and tap, wordmark, "PLUMBING", "QUALITY WORK. HONEST SERVICE.", wrench rule. Dark navy and grey artwork |
| `assets/mark.png` | 420 × 282 (about 1.49:1) | PNG, RGBA (transparent background) | 83,613 bytes | NP monogram with pipe, tap and drop only. Dark navy and grey artwork |

Dimensions read from the PNG headers. Both are dark artwork on transparency,
so every visible placement sits on a `--white` (`#f2f7ff`) tile.

### 5.2 Placements

| Where | File | Container | Rendered image size | Background | Clear space as built | Alt text | Line |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Nav brand chip, every public page | mark.png | `.brand-chip` 56 × 56px, radius 14px | 42 × 28.2px | `--white` tile on the nav | 7px padding left and right; about 14px above and below (centred) | `Nassim's Plumbing` (source: `Nassim&rsquo;s Plumbing`) | index.html:72; gen:337; site.css:70-75 |
| Footer "About us", every public page | logo.png | `.foot-brand-card` 180px wide, radius 16px | 144 × 115.2px | `--white` tile on the footer gradient | 18px padding on all sides; 22px margin below | `Nassim's Plumbing LLC` | index.html:297; gen:406; site.css:378 |
| Chat header avatar | mark.png | `.chat-head .avatar` 38 × 38px, radius 11px | 28 × 18.8px | `--white` tile on the brand gradient | 5px padding left and right; about 9.6px above and below | empty (`alt=""`) | chat.js:62; ui.css:165-168 |
| Home loader | mark.png | `.loader-in img` | 86 × 57.7px | `--ink` full-screen overlay; the image is turned white by inline `filter:brightness(0) invert(1) opacity(.9)` | 20px gap to the loader bar | empty (`alt=""`) | index.html:56; site.css:157 |
| Favicon and apple-touch-icon | mark.png | `link rel="icon"`, `link rel="apple-touch-icon"` | browser-scaled from 420 × 282 | browser UI | none | n/a | index.html:10-11; gen:547-547, 777-773 |
| Open Graph image, home only | logo.png | `og:image` content `assets/logo.png` (relative) | n/a | n/a | n/a | n/a | index.html:14 |
| Plumber JSON-LD `image`, home only | logo.png | `"image": "assets/logo.png"` (relative) | n/a | n/a | n/a | n/a | index.html:25 |

Next to the nav chip the brand is repeated as text: `Nassim's Plumbing` in
Fraunces 17px with `South Bay, CA` in Inter 9.5px uppercase, 14px from the
chip (site.css:69, 76-78). The text is hidden at ≤600px, leaving the chip.

The whole brand block links to the home page with
`aria-label="Nassim's Plumbing home"` (`index.html:71`; `gen:336`).

No width or height attributes are set on any logo `img`. No rule sets a
minimum size or a clear-space value; the figures above are the paddings of the
tiles the images sit in. The logo is never placed directly on a dark
background in colour; the one dark placement (the loader) uses the filter to
make it a white silhouette.

`admin.html` and `operator.html` also use `mark.png` (favicon and a header
chip); they are internal pages and outside this brief.

---

## 6. Fixed elements every page carries

Verified in `index.html` and in the generator templates for the 20 service
pages, `services/index.html`, the 16 city pages and `areas/index.html`.

### 6.1 Click-to-call

Display text `(310) 617-9503`, link `tel:+13106179503`. Source of truth in the
generator: `BIZ.phone`, `BIZ.tel` (`gen:12-13`).

| Place | Text shown | Line |
| --- | --- | --- |
| Top bar | `Emergency service: (310) 617-9503` | index.html:63; gen:326 |
| Nav call pill | `(310) 617-9503` (number hidden ≤860px, icon stays) | index.html:86-89; gen:352-355 |
| Hero / CTA buttons | `Call (310) 617-9503` | index.html:117, 282; gen:649, 762, 787, 812, 1341, 1371, 1447 |
| Service-page callout | `Call (310) 617-9503` (arrow link) | gen:706-709 |
| CTA paragraph, pages under `areas/` | `(310) 617-9503` | gen:1338 |
| Service CTA strip | `(310) 617-9503` | gen:663 |
| Footer address | `Phone: (310) 617-9503` | index.html:342; gen:432 |
| Footer round icon | no text, `aria-label="Call us"` | index.html:351; gen:441 |
| Sticky bar (≤860px) | `Call` | index.html:1403; gen:366 |
| Booking modal | `Call (310) 617-9503` | booking.js:100, 233 |

Text line: same number, `sms:+13106179503` — top bar `Text us`, CTA band
`Text us`, footer `Text: (310) 617-9503`, footer round icon, sticky bar `Text`
(`index.html:66, 283, 343, 352, 1404`).

Script config repeats both forms: `window.NP = { phone: '(310) 617-9503', tel:
'+13106179503', … }` (`index.html:1412-1420`; `gen:379-387`).

### 6.2 Booking button

Any element with the `data-book` attribute opens the booking modal.

| Place | Label | Class | Line |
| --- | --- | --- | --- |
| Nav (hidden ≤560px) | `Book online` | `.nav-book` | index.html:90; gen:356 |
| Sticky bar (≤860px) | `Book` | `.sticky-bar button.primary` | index.html:1402; gen:365 |
| CTA band | `Book a visit` | `.btn.btn-solid` | index.html:281; gen:761, 811, 1340 |
| Home hero beat 2 | `Book a visit` | `.btn.btn-solid` | index.html:116 |
| Home service area | `Book a visit` | `.btn` + `.dot` | index.html:252-255 |
| Service hero | `Schedule service` | `.btn.btn-solid` | gen:648 |
| Service CTA strip | `Book online` | `.btn.btn-solid` | gen:662 |
| Services index hero | `Book a visit` | `.btn.btn-solid` | gen:786 |
| City page hero, areas index hero | `Book a visit` | `.btn.btn-solid` | gen:1370, 1446 |

Present on every page at every width: the CTA band button. The nav button
covers widths above 560px and the sticky bar covers 860px and below.

### 6.3 Licence line

Exact line `CA Lic. No 1155035`, as it appears in the footer bottom row on
every public page:

```
CA Lic. No 1155035 · Quality Work. Honest Service.
```

`span.lic` (`index.html:375`; `gen:465`; number from `BIZ.lic`, `gen:16`).
12px, steel.

Other forms of the licence number on the page:

| Form | Place | Line |
| --- | --- | --- |
| `CA Lic. 1155035` | Top bar note (hidden ≤860px) | index.html:65; gen:327 |
| `CA Lic. 1155035` | Home hero badge (hidden ≤860px) | index.html:126 |
| `CA Lic. 1155035` | Footer badge | index.html:301; gen:410 |
| `CSLB Lic.` / `1155035` | Footer "Licensing" key/value | index.html:365; gen:455 |
| `1155035` / `CA License No.` | Home stat | index.html:233 |
| `CA Lic. No 1155035` | Meta description (home, services index, areas index, some city pages), `og:description` (service pages), JSON-LD `identifier` (home) | index.html:8, 36; gen:630, 776, 1436 |
| `CA Lic. No 1155035` | CTA paragraph on the pages under `areas/` | gen:1338 |

### 6.4 NAP as written in the footer

`index.html:339-344`; `gen:429-434`. Source HTML:

```html
<address>
  Nassim&rsquo;s Plumbing LLC<br>
  <a href="https://maps.google.com/?q=4249+W+138th+St+%23B,+Hawthorne,+CA+90250" target="_blank" rel="noopener">4249 W 138th St #B<br>Hawthorne, CA 90250</a><br>
  Phone: <a href="tel:+13106179503">(310) 617-9503</a><br>
  Text: <a href="sms:+13106179503">(310) 617-9503</a>
</address>
```

Rendered:

```
Nassim’s Plumbing LLC
4249 W 138th St #B
Hawthorne, CA 90250
Phone: (310) 617-9503
Text: (310) 617-9503
```

The business name is written with `&rsquo;` (a typographic apostrophe, U+2019)
in the visible HTML and with a straight apostrophe in JSON-LD
(`index.html:23`; `gen:592`). Exception since 2026-11-28: the direct-answer
ledes and FAQ text come from plain-text tables and use a straight apostrophe
(`Nassim's`), so the visible FAQ matches its FAQPage JSON-LD exactly. The address is split over two lines by a `<br>`
between `#B` and `Hawthorne`, with no comma in the source at that point.

Below it, under the `h3` "Hours": `Scheduled work — by appointment` and
`Emergency line — call anytime` (`index.html:347-348`; `gen:437-438`).

### 6.5 Other elements on every public page

Top bar; nav; CTA band; four-column footer with the drawn map; sticky bar;
chat launcher; the `window.NP` block followed by `site.js`, `booking.js`,
`chat.js`; the font link; `theme-color` `#050d1c`; the two Vercel script tags.

---

## Tokens (machine-readable)

```json
{
  "colors": {
    "ink": "#050d1c",
    "ink2": "#081426",
    "navy": "#0d1f3d",
    "brand": "#16264d",
    "steel": "#8ea3c4",
    "mist": "#c3d3ea",
    "white": "#f2f7ff",
    "aqua": "#3fe0d0",
    "amber": "#ffc24a"
  },
  "colorsRgba": {
    "line": "rgba(140,175,225,.16)"
  },
  "colorsUntokenized": {
    "onAqua": "#04121d",
    "aquaHover": "#63f0e2",
    "bandNavyEnd": "#0b1b36",
    "cellHover": "#0a1728",
    "plateStart": "#0f1f3f",
    "plateMid": "#0a1730",
    "plateEnd": "#08243a",
    "footMap": "#0a1a33",
    "topbarText": "#dbe7fb",
    "brandGradientEnd": "#1b3a6e",
    "onBrandStrip": "#eaf2ff",
    "modalCard": "#0a1526",
    "field": "#07101f",
    "fieldFocus": "#08182b",
    "error": "#ff9a9a",
    "chatPanel": "#08111f",
    "chatBot": "#10203a",
    "chatCard": "#0c1a2e",
    "chatCardHover": "#0f2337",
    "chatForm": "#0a1424",
    "plateViolet": "#7a58e8",
    "plateLine": "#dceeff",
    "plateDropLight": "#ffe3a8",
    "plateDrop": "#ffb02e"
  },
  "fonts": {
    "heading": "Fraunces",
    "body": "Inter"
  },
  "fontStacks": {
    "heading": "\"Fraunces\",Georgia,\"Times New Roman\",serif",
    "body": "\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif"
  },
  "fontWeightsLoaded": {
    "Fraunces": [500, 600],
    "Inter": [400, 500, 600, 700]
  },
  "fontLink": "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap",
  "headingSelectors": ["h1", "h2", "h3"],
  "headingSelectorExceptions": [".area-panel h3", ".foot-tg h3"],
  "serifNonHeadingSelectors": [".brand-name b", ".step b", ".stat b", ".rel b"],
  "bodySelectors": [
    "body", "p", "li", "address", ".foot-tg h3", ".eyebrow", ".btn", ".nav-links a",
    ".nav-call", ".nav-book", ".topbar", ".crumbs", ".lede", ".area-panel h3",
    ".sticky-bar a", ".sticky-bar button", ".field label", ".field input",
    ".field select", ".field textarea", ".msg", ".chat-form input"
  ],
  "typeScale": {
    "heroHeadline": { "selector": ".beat h1, .beat h2", "size": "clamp(38px,5.6vw,80px)", "weight": 600, "lineHeight": 1.02, "letterSpacing": "-.025em" },
    "serviceH1": { "selector": ".svc-hero h1", "size": "clamp(34px,4.6vw,62px)", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "ctaH2": { "selector": ".cta-band h2", "size": "clamp(32px,4.6vw,66px)", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "sectionH2": { "selector": ".sec-head h2", "size": "clamp(30px,3.9vw,54px)", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "proseH2": { "selector": ".prose h2", "size": "clamp(26px,3.1vw,40px)", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "stripH2": { "selector": ".svc-band h2", "size": "clamp(19px,2.1vw,27px)", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.01em" },
    "modalH2": { "selector": ".modal-head h2", "size": "clamp(22px,2.6vw,30px)", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "calloutH3": { "selector": ".callout h3", "size": "20px", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "stepH3": { "selector": ".step h3, .prose h3", "size": "19px", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "cardH3": { "selector": ".idx h2, .idx h3", "size": "18px", "weight": 600, "lineHeight": 1.04, "letterSpacing": "-.015em" },
    "lead": { "selector": ".svc-hero .lede", "size": "clamp(16px,1.3vw,18.5px)", "weight": 400, "lineHeight": 1.65, "letterSpacing": "normal" },
    "heroParagraph": { "selector": ".beat p", "size": "clamp(15px,1.15vw,17.5px)", "weight": 400, "lineHeight": 1.65, "letterSpacing": "normal" },
    "body": { "selector": "body", "size": "16px", "weight": 400, "lineHeight": 1.65, "letterSpacing": "normal" },
    "small": { "selector": ".step p, .foot-tg p, .foot-tg li, .foot-tg address", "size": "14px", "weight": 400, "lineHeight": 1.65, "letterSpacing": "normal" },
    "eyebrow": { "selector": ".eyebrow", "size": "11px", "weight": 700, "lineHeight": 1.65, "letterSpacing": ".22em", "textTransform": "uppercase" },
    "footerLabel": { "selector": ".foot-tg h3", "size": "12px", "weight": 700, "lineHeight": 1.65, "letterSpacing": ".22em", "textTransform": "uppercase" },
    "button": { "selector": ".btn", "size": "12px", "weight": 700, "letterSpacing": ".16em", "textTransform": "uppercase" },
    "nav": { "selector": ".nav-links a", "size": "11.5px", "weight": 600, "lineHeight": 1.65, "letterSpacing": ".17em", "textTransform": "uppercase" }
  },
  "layout": {
    "maxWidth": 1320,
    "gutter": "clamp(20px,5vw,72px)",
    "sectionPadding": "clamp(88px,11vw,168px)",
    "topbarHeight": 42,
    "topbarHeightMobile": 38,
    "stickyBarMaxWidth": 860
  },
  "breakpoints": [1080, 860, 720, 600, 560],
  "mobileWidth": 390,
  "desktopWidth": 1440,
  "phoneDisplay": "(310) 617-9503",
  "phoneHref": "tel:+13106179503",
  "smsHref": "sms:+13106179503",
  "license": "CA Lic. No 1155035",
  "licenseNumber": "1155035",
  "nap": {
    "name": "Nassim's Plumbing LLC",
    "street": "4249 W 138th St #B",
    "cityStateZip": "Hawthorne, CA 90250",
    "address": "4249 W 138th St #B, Hawthorne, CA 90250",
    "phone": "(310) 617-9503"
  },
  "bookingSelector": "[data-book]",
  "logo": {
    "full": { "src": "assets/logo.png", "width": 900, "height": 720, "container": ".foot-brand-card", "alt": "Nassim’s Plumbing LLC" },
    "mark": { "src": "assets/mark.png", "width": 420, "height": 282, "container": ".brand-chip", "alt": "Nassim’s Plumbing" }
  },
  "contrastFailsAsBuilt": [
    
    { "selector": ".chat-foot", "text": "rgba(142,163,196,.65)", "background": "#08111f", "ratio": 3.76, "fontSize": "10.5px" }
    
  ],
  "screenshotNotes": {
    "revealSelector": "[data-rev]",
    "revealClass": "in",
    "loaderSelector": "#loader",
    "loaderDoneClass": "done",
    "loaderTimeoutMs": 2600
  }
}
```

---

## As-built inconsistencies

Observations only. Nothing here is a recommendation.

1. `--ink-2` (`#081426`, site.css:3) is declared and never referenced with
   `var()`. The footer gradient writes `#081426` and `#050d1c` as literals
   (site.css:342).
2. `--amber` (site.css:10) is used once in the whole CSS, for the chat ping dot
   (ui.css:143). The amber seen on service-page plates is a different hex,
   `#ffb02e` / `#ffe3a8` (`gen:485-486, 512-513`).
3. `#04121d`, the text colour on every aqua fill, is used eight times and is
   not a token (site.css:43, 50; ui.css:29, 66, 67, 133, 190, 226). The same
   is true of the hover aqua `#63f0e2` (site.css:54; ui.css:34).
4. Further surface colours are literals with no token, most of them
   near-identical dark navies: `#0b1b36`, `#0a1728`, `#0a1a33`, `#0a1526`,
   `#07101f`, `#08182b`, `#08111f`, `#10203a`, `#0c1a2e`, `#0f2337`,
   `#0a1424`, `#0f1f3f`, `#0a1730`, `#08243a`, `#1b3a6e`, `#dbe7fb` /
   `#eaf2ff` (section 1.2).
5. A violet, `#7a58e8`, appears in the service hero glow (site.css:279) and
   the plate stroke (`gen:477`). It is not in the brand colour list.
6. The loader track writes `rgba(140,175,225,.16)` in full (site.css:158)
   although it equals `--line`. `.svc-band` uses the same colour at `.2`
   (ui.css:39).
7. Resolved on 2026-11-28. `.foot-bottom` text, which holds the licence line
   `CA Lic. No 1155035`, was steel at 70% at 12px (4.12 – 4.22:1, under AA).
   It is now `var(--steel)`, 7.19 – 7.57:1 (site.css:226).
8. `.chat-foot` text is steel at 65% at 10.5px: 3.76:1, under AA for normal
   text (ui.css:230).
9. Resolved on 2026-11-28. Breadcrumb separators (`.crumbs span`) were steel
   at opacity .45, 2.40:1. They are now `var(--steel)`, 7.57:1 (site.css:288).
   They hold only the "/" character.
10. `h1,h2,h3` set no font-size (site.css:26). Two `h2`s have no size rule of
    their own and fall back to the browser default of 24px: "All across the
    South Bay." in the home service-area section (`index.html:248`) and the
    booking success heading (`booking.js:230`). The other section `h2`s on the
    home page are `clamp(30px,3.9vw,54px)`.
11. Four headings are sized by inline style instead of a class: the `h3` "What
    the job covers" (`gen:680`), the `h2` "Signs you are looking at this
    job" (`gen:697`), which repeats the `.prose h2` clamp with a different
    bottom margin (26px against 18px), and the two city-page `h2`s "Plumbing
    services in …" and "More areas we cover" (`gen:1402, 1421`), which repeat
    the same clamp.
12. `.area-panel h3` is an `h3` set in Inter uppercase (site.css:193); every
    other `h3` is Fraunces except the footer column titles, which are also `h3`
    in Inter uppercase (`.foot-tg h3`, site.css:345-348; `h4` until
    2026-11-28). Both override the heading rule.
13. Fraunces is loaded at 500 and 600. Nothing in the CSS asks for Fraunces
    500. `.step b` and `.stat b` take the browser's default bold (700) for
    `b`, a weight that is not loaded (site.css:178, 184).
14. On the home page the hero `h1` and the two `h2` beats share one size rule
    (site.css:123), so the `h2`s render at the `h1` size. Only the third beat
    has buttons (`index.html:115-118`); the first screen has no button inside
    the hero itself (the nav and top bar carry the phone and Book).
15. Nav collapse is declared twice: at 860px in site.css:240-248 and again at
    1080px in ui.css:235-244. The 1080px rule is the one that takes effect.
    `.nav-call span` is likewise hidden at 860px in site.css:241 and at 720px
    in ui.css:246; because ui.css only adds a rule and does not undo the
    first, the number is hidden from 860px down, not 720px.
16. `.steps` has no one-column rule; it stays at two columns down to the
    narrowest width (site.css:237). `.stats` also stays at two columns
    (site.css:261).
17. `.foot`, `.foot-grid` and `.foot-card` are styled (site.css:216-222, 238,
    264) and appear in no page; the footer in use is `.foot-tg`. `.foot-bottom`
    and `.lic` from the same older block are still used.
18. The licence number is written five ways: `CA Lic. No 1155035`,
    `CA Lic. 1155035`, `CSLB Lic.` + `1155035`, `CA License No.` + `1155035`
    (section 6.3). The exact line `CA Lic. No 1155035` is visible in the
    footer bottom row and, on the pages under `areas/`, in the CTA paragraph.
19. The home service-area section has no map; the drawn map exists only in the
    footer (`index.html:243-270, 359-362`).
20. Resolved on 2026-11-28. In the service-page callout the control labelled
    `Call (310) 617-9503` was a `<button class="btn" data-book>` closed with
    `</a>`. It is now `<a class="btn" href="tel:+13106179503">`
    (`gen:706-709`).
21. The same action carries different labels: `Book online`, `Book a visit`,
    `Schedule service`, `Book` (section 6.2).
22. `mark.png` is 420 × 282 and is used as the favicon and apple-touch-icon,
    which are square slots (`index.html:10-11`).
23. `og:image` and the JSON-LD `image` are the relative path `assets/logo.png`
    (`index.html:14, 25`). Service pages, `services/index.html` and the pages under
    `areas/` have no `og:image`.
24. No logo `img` has `width` or `height` attributes (`index.html:56, 72,
    296`; `gen:337, 406`).
25. In the `logo.png` artwork the apostrophe in the wordmark is drawn as two
    marks, so it reads `NASSIM"S`. The page text and alt text write
    `Nassim's`.
26. No `:focus-visible` style exists for links or buttons; form fields and the
    chat input set `outline:none` and change the border colour instead
    (ui.css:105-107, 223).
27. No `::placeholder` colour is set; placeholders in the booking notes field
    and the chat input use the browser default (`booking.js:92`;
    `chat.js:69`).
28. `.modal-close` and the chat icon buttons set no `font-family`, so the "✕"
    glyph in the modal close button renders in the browser's default button
    font (ui.css:88-92; `booking.js:71`).
29. Several labels are under 11px: 9.5px (`.brand-name span`), 10px (plate
    tag, foot badges, sticky-bar labels, chat `.human`, loader caption),
    10.5px (hero badges, `.idx .go`, map pin, chat header subtitle, chat
    foot).
30. `.svc-hero` reserves 78px for the fixed header in its top padding
    (site.css:274); the fixed top bar plus nav measure 134px on desktop and
    130px at ≤860px. The remaining clearance comes from the `clamp()` part of
    the same padding.
31. Spacing has no scale token: the fixed pixel values listed in section 3.4
    run from 4 to 78, and the radii in use besides pill and circle are 22,
    20, 18, 16, 14, 12, 11, 5, 3 and 2px (section 3.5).
32. `.btn` sets no line-height (site.css:36-40). The same button style is
    applied to `a` elements, which inherit 1.65 from `body`, and to `button`
    elements, which do not inherit it.
