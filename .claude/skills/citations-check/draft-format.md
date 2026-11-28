# Citation draft format

The contract between `citations-write` (writes drafts) and `citations-check`
(scores them). `scripts/check.cjs` parses exactly this format.

## Path

```
citations/drafts/<directory-slug>/<writer>-r<round>.md
```

- `<directory-slug>`: one of the ten keys in `directories.json` →
  `directories`: `google-business-profile`, `yelp`, `bing-places`,
  `apple-business-connect`, `yellow-pages`, `angi`, `nextdoor`, `bbb`,
  `thumbtack`, `facebook`.
- `<writer>`: `a` or `b`.
- `<round>`: `1` to `4`. A revision is a new file (`a-r2.md`); earlier rounds
  are never overwritten. The checker scores the highest round.

The directory, writer and round are read from the path. There are no front
fields.

## Sections

One `## ` heading per field, spelled as below (case does not matter;
`## License` is accepted for `## Licence`). The value is the text under the
heading, up to the next heading. A `# ` title line, HTML comments and any
other heading (for example `## Notes`) are ignored by the checker and are
never copied into a final listing.

| Heading | Value | May be `UNKNOWN`? |
| --- | --- | --- |
| `## Business name` | One line. Exactly the name in AGENTS.md §1. | No |
| `## Address` | One line. Exactly the address in AGENTS.md §1, with `#B`. | No |
| `## Phone` | One line. Exactly the display phone in AGENTS.md §1. | No |
| `## Licence` | One line. Exactly the licence in AGENTS.md §1. | No |
| `## Website` | The UNKNOWN line while AGENTS.md §2 says the site URL is unknown. Once AGENTS.md states the URL: that URL, exactly. | Yes |
| `## Hours` | Either the UNKNOWN line, or exactly the two lines AGENTS.md §2 permits, one per line: `Scheduled work — by appointment` then `Emergency line — call anytime`. Nothing else: no days, no times, no "24". Use the two lines only where the directory's form takes free-text hours; otherwise UNKNOWN. | Yes |
| `## Primary category` | One line. One name from `directories.json` → that directory → `categories.primary`. | No |
| `## Secondary categories` | A `- ` list of names from `categories.secondary`, at most `limits.secondaryCategoriesMax`. Write `None` when there are none. | No |
| `## Short description` | Plain text, within `limits.shortDescription`. | No |
| `## Long description` | Plain text, within `limits.longDescription`. Blank lines between paragraphs are allowed and count as characters. | No |
| `## Services` | A `- ` list, one service per line, each naming a service from AGENTS.md §1, each within `limits.serviceItem`, at most `limits.servicesMax` entries, at least one. | No |
| `## Email` (optional) | The UNKNOWN line while AGENTS.md §2 says there is no email. | Yes |

The UNKNOWN line, written exactly:

```
UNKNOWN — see reports/needs-from-owner.md
```

(The checker accepts any value that starts with `UNKNOWN`.) Only Website,
Hours and Email may be UNKNOWN: they are the fields AGENTS.md and
`reports/needs-from-owner.md` log as unknown. Every other field must be
filled.

## Rules for the text

- Plain text only: no Markdown emphasis, links, HTML or emoji in any value.
- Characters are counted on the value as written (trimmed at both ends),
  including spaces, punctuation and line breaks.
- Any mention of the name, address, phone or licence inside a description or
  a service entry is written exactly as in AGENTS.md. The short brand name is
  not used in listings.
- Each directory gets its own short and long description. Do not reuse
  sentences across directories.

## Skeleton

```
# <Directory display name> — writer <A|B>, round <n>

## Business name
Nassim's Plumbing LLC

## Address
4249 W 138th St #B, Hawthorne, CA 90250

## Phone
(310) 617-9503

## Licence
CA Lic. No 1155035

## Website
UNKNOWN — see reports/needs-from-owner.md

## Hours
UNKNOWN — see reports/needs-from-owner.md

## Primary category
<one accepted primary category>

## Secondary categories
- <accepted secondary category>

## Short description
<text>

## Long description
<text>

## Services
- <service>
- <service>
```

Complete examples: `fixtures/citations-check/good/`.
