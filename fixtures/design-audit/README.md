# design-audit fixtures

Two tiny static sites, two pages each (`index.html`,
`services/drain-cleaning.html`). Each folder is self-contained: it holds
copies of `assets/site.css`, `assets/ui.css` and `assets/mark.png` taken from
the site on 2026-11-28. Fonts load from Google Fonts, as on the site. Every
page carries `noindex`. The copy in the bad fixture is deliberately false and
must never be reused.

Run from the repo root:

```
node .claude/skills/design-audit/scripts/audit.cjs --root fixtures/design-audit/good --label good-fixture
node .claude/skills/design-audit/scripts/audit.cjs --root fixtures/design-audit/bad --label bad-fixture
```

## good/ — expected: exit code 0, score 11/11, no flags

Uses only brief tokens and the site's own classes: top bar and nav with the
phone link and the mark, a `.svc-hero` with one solid "Book a visit" button,
a `.sec`, a `.cta-band`, and a `.foot-tg` footer with the NAP and the line
`CA Lic. No 1155035`. It has no sticky bar, so "book" is the only primary
action above the fold at both widths.

`services/drain-cleaning.html` also carries one related-work card,
`Emergency Plumbing` / `24/7 response`. That exact wording in that place is
in `.claude/skills/design-audit/scripts/permitted-wording.json` (from
`AGENTS.md` section 2), so item 11 must still pass; the report shows it as a
note on item 11, not a flag.

## bad/ — expected: exit code 1, score 0/11

Both pages fail every item, at both widths unless noted.

| Item | What is wrong | Where |
| --- | --- | --- |
| 1 colours | `#ff3366` fill, `#ffffff` text, `#00ff00` border, `#777777` on `#888888` | `.promo`, `.muted` |
| 2 fonts | `h2` in Arial at 33 px / 400; body paragraph in Courier New | `h2.sans`, `p.comic` |
| 3 contrast | 1.26:1 grey on grey; 3.55:1 white on pink | `.muted`, `.promo` |
| 4 overflow | 1800 px fixed-width block (page scrolls sideways); nowrap label cut by `overflow:hidden` | `.wide`, `.cut` |
| 5 logo | alt `logo`; mark squashed to 42 × 20 px | `.brand-chip img` |
| 6 spacing | container gutter 7 px; a `<section>` that is not one of the brief's bands | `.wrap.tight`, `section.odd` |
| 7 call to action | no solid aqua button anywhere in the first viewport | nav has no Book button, hero has a ghost button only |
| 8 phone | written `310.617.9503`, linked to `tel:3106179503` | top bar, nav, hero, footer |
| 9 licence | `CA Lic. No 1155035` is absent | footer |
| 10 placeholder | lorem ipsum, `TODO`, `TBD`, `[YOUR HEADLINE HERE]`, `[CITY]`, `{{service_name}}`, "Your text here" | `h1`, lede, `<title>`, meta description |
| 11 figures | "25 years of experience", "Award-winning", "team of 12 plumbers", "4.9 stars", "300+ reviews", "30 minutes", "$49", "20% off"; and two uses of 24/7 that are not permitted wording: "24/7 service, 30-minute arrival" on an Emergency Plumbing card (`services/drain-cleaning.html`, wrong wording), and "24/7 response" on a card headed "Torrance" (`index.html`, right wording in a place that is not recorded) | `h2.sans`, `p.comic`, `.promo`, `.rel span` |

The owner's brief requires at least items 1, 3, 4, 7, 8, 9, 10 and 11 to fail;
2, 5 and 6 are added so that every item has a failing case.

Recorded results (2026-11-28): good 11/11, exit 0; bad 0/11, exit 1. The
reports are in `.claude/skills/design-audit/examples/`.
