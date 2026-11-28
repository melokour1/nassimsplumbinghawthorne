# geo-audit checklist

Seven items, these and only these. Each is pass or fail per page (or n/a where
stated). `scripts/audit.cjs` decides every item exactly as written here.
Nothing that is not on this list is scored or flagged.

Terms used below:

- **Page types.** `index.html` = home. `services/index.html` = services index.
  `services/<slug>.html` = service page. `areas/index.html` = areas index.
  `areas/<slug>.html` = city page.
- **Main content.** Everything inside `<main>` (the whole `<body>` if there is
  no `<main>`), minus `script`, `style`, `svg`, `nav`, `header`, `footer`,
  `aside`, `dialog`, `form`, `button`, hidden elements, and elements whose
  class or id is the top bar, nav, breadcrumbs (`crumbs`), call-to-action
  button rows (`cta`, `btn`), sticky bar, booking modal, chat widget or footer
  (`foot-*`). The nav, the footer and its NAP block never count as main
  content. Count-up numbers are read as the page shows them (`data-count` plus
  `data-suffix`).
- **Business name.** Exactly `Nassim's Plumbing` (so `Nassim's Plumbing LLC`
  also counts). Curly and straight apostrophes are treated as the same.
- **Service name.** The page's service as listed in `scripts/site-terms.json`
  (`names`): the name shown on the site, or its plain form (for example
  "sewer line repair" for "Sewer Line Repair & Replacement"). Not case
  sensitive.
- **City.** One of the 16 places in AGENTS.md section 2 (`cities` in
  `scripts/site-terms.json`). "South Bay" is the service area, not a city.
- **A page's score** = items passed / items that apply, as a percentage.
  **A site item passes** only if it passes on every page where it applies.

## 1. Direct answer in the first two sentences

Applies to every page.

The first two sentences of the main content after the H1 say what the page is
about and who provides it where. The first two sentences are taken from the
`<p>` paragraphs that follow the H1, in order (headings are skipped, and so is
the "Last updated <date>" line of item 6, which is a date stamp). Proxy,
decided by the script. PASS only if all four hold:

1. They contain the page's topic term: the service name on a service page; the
   page's own city on a city page; a city or "South Bay" on the home page and
   the two index pages.
2. They contain the business name, or a word containing "plumb" (on a service
   page the service name itself is removed first, so "Emergency Plumbing"
   alone does not satisfy this).
3. They are declarative: each ends with a full stop, not "?" or "!".
4. Together they total 60 words or fewer.

FAIL if any of the four does not hold, or no sentence is found.

This is a proxy. The auditor may overturn it in the judgment step (SKILL.md
step 4), in either direction, with a written reason.

## 2. Business, service and city named plainly

Applies to every page.

PASS if the main content (headings included) contains:

- on a service page: the business name, the service name, and a city;
- on a city page: the business name and that page's own city;
- on the home page and the two index pages: the business name and a city.

FAIL if any required name appears only in the nav, footer or NAP block, or not
at all. Each missing name is flagged.

## 3. FAQ section with real customer questions

Applies to service pages and city pages. On the home page and the two index
pages it is n/a unless the page has an FAQ heading; then it is scored.

PASS if all hold:

1. The main content has a visible FAQ heading: an `<h2>`–`<h6>` containing
   "FAQ", "Frequently asked", "Common questions", "Questions we/people/
   customers get/ask", "Questions about" or "Questions and answers".
2. Under it (up to the next heading of the same or a higher level) there are
   at least 3 question/answer pairs. A question is a lower-level heading, a
   `<summary>`, a `<dt>`, or a one-sentence block ending in "?". Its answer is
   the text that follows, up to the next question. A question with no answer
   is not a pair.
3. Every question ends with "?".
4. Every question either mentions the page's topic (the service name or a
   `topic` word from `scripts/site-terms.json`; the city on a city page; any
   "plumb" word) or is phrased as a customer would ask it (opens with how,
   what, why, when, where, who, which, can, do, does, is, are, should, will,
   would..., or uses I / my / we / our / you / your).

FAIL otherwise. Each failing question is flagged.

Condition 4 is a proxy. The auditor may overturn it in the judgment step
(SKILL.md step 4), in either direction, with a written reason.

## 4. FAQ schema

n/a wherever item 3 is n/a. Otherwise applies.

PASS if the page has `FAQPage` JSON-LD whose questions (`mainEntity[].name`)
and answers (`acceptedAnswer.text`) match the visible FAQ from item 3 exactly:
the same set of questions, and for each question the same answer text.
"Exactly" means identical after HTML entities are decoded, tags are removed,
runs of white space become one space, and curly quotes become straight (the
site writes `&rsquo;` in HTML and `'` in JSON-LD). Order does not matter.

FAIL if there is no FAQPage JSON-LD, it does not parse, there is no visible
FAQ to match, a visible question is missing from the schema, a schema question
is not visible, or any answer differs. Each difference is flagged.

## 5. No unsourced statistic

Applies to every page.

A figure in the main content is any of:

- a percentage ("90%", "90 percent");
- "X out of Y" / "X in Y" ("9 out of 10", "one in five");
- a dollar amount ("$150", "150 dollars");
- a number with a unit of quantity or time: gallons, years, minutes, hours,
  days, weeks, months, seconds, degrees, psi, gpm, feet, homes, households,
  homeowners, customers, clients, jobs, calls, times, thousand, million,
  billion ("40-gallon", "15 years", "30 minutes", "24-hour");
- "24/7" (the owner's Hours rule: never write it unless the site already says
  so).

Exempt, never counted: the licence number `1155035`, the phone number, the
street address, the ZIP `90250`, dates and bare years.

Permitted wording, never counted: the exact strings in
`.claude/skills/design-audit/scripts/permitted-wording.json` (the same file
design-audit item 11 uses, read directly so the two skills cannot drift). That
file lists hours wording the site already states and `AGENTS.md` records, which
the Hours rule in `reports/run-spec.md` permits, e.g. the home-page counter
"24 Hour emergency line" (a service-hours statement, not a statistic). An entry
counts only where it is recorded:

- only entries with `"in": "page text"` (geo-audit reads no meta tags, so
  `og:description` entries never apply here);
- only on pages its `pages` globs match (path relative to `--root`, `*` = any
  run of characters other than `/`);
- only where one element's whole visible text (a block, or an inline element
  inside it, after collapsing whitespace) equals the entry's `context` when it
  has one, otherwise its `string`. Longer text that merely contains the string
  does not match.

Anything else is still a figure: any other "24/7" or "24-hour" wording, the
permitted strings on any other page or inside other text, and every digit
statistic. To permit new wording, add an entry to design-audit's file (with its
`AGENTS.md` source); never add an exemption to geo-audit itself.

A figure is sourced if the same paragraph (the same block of text) has a named
source: an external link (`http…`), a `<cite>` element, "Source: …", or
"according to <Name>".

PASS if every figure is sourced or exempt. FAIL otherwise; each hit is flagged
with its sentence.

## 6. Visible last-updated date

Applies to every page.

PASS if the visible page (anywhere in `<body>`, overlays and hidden elements
excluded) shows the text "Last updated" or "Updated" followed by a real,
parseable date: `November 28, 2026`, `28 November 2026`, `Nov 28, 2026`,
`2026-11-28`, `11/28/2026` or `November 2026`. A date only in a meta tag or in
JSON-LD does not count. Putting the date in `<time datetime="…">` is the
preferred markup and is noted in the report, but is not required to pass.

FAIL if there is no such text, or the date is not a real date.

## 7. No vague filler

Applies to every page.

PASS if the main content contains none of the phrases in
`scripts/filler-phrases.json`. Matching is on whole words, not case sensitive;
hyphens count as spaces ("top-notch" = "top notch").

FAIL if any phrase is found; each hit is flagged with its sentence. A phrase
that is not in the file is not filler for this audit.
