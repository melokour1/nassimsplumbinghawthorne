# GEO audit: round-1

Date: 2026-11-28  
Root: `.`  
Pages audited: 39

**Site score: 7/7 checklist items pass (100%). Average page quotability: 100%.**

A site item passes only if it passes on every page where it applies. Checked against `.claude/skills/geo-audit/checklist.md`; nothing outside that checklist is reported.

## Checklist items

| # | Item | Site result | Pages failing |
| --- | --- | --- | --- |
| 1 | Direct answer in the first two sentences | pass | 0 of 39 |
| 2 | Business, service and city named plainly | pass | 0 of 39 |
| 3 | FAQ section with real customer questions | pass | 0 of 36 |
| 4 | FAQ schema matches the visible FAQ | pass | 0 of 36 |
| 5 | No unsourced statistic | pass | 0 of 39 |
| 6 | Visible last-updated date | pass | 0 of 39 |
| 7 | No vague filler | pass | 0 of 39 |

## Pages

| Page | Type | Score | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `areas/carson.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/el-segundo.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/gardena.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/harbor-city.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/hawthorne.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/hermosa-beach.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/index.html` | areas-index | 100% | pass | pass | n/a | n/a | pass | pass | pass |
| `areas/inglewood.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/lawndale.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/lomita.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/manhattan-beach.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/marina-del-rey.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/palos-verdes.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/playa-del-rey.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/redondo-beach.html` | city | 100% | pass | pass | pass* | pass | pass | pass | pass |
| `areas/torrance.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `areas/westchester.html` | city | 100% | pass | pass | pass | pass | pass | pass | pass |
| `index.html` | home | 100% | pass | pass | n/a | n/a | pass | pass | pass |
| `services/backflow-prevention.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/bathroom-kitchen-remodeling.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/boiler-repair.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/commercial-plumbing.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/drain-cleaning.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/emergency-plumbing.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/garbage-disposal.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/gas-line-repair.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/hydro-jetting.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/index.html` | services-index | 100% | pass | pass | n/a | n/a | pass | pass | pass |
| `services/repiping.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/service-agreements.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/sewer-line-repair.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/shower-installation.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/slab-leak-repair.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/tankless-water-heaters.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/toilet-repair.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/water-filtration.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/water-heaters.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/water-leak-detection.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |
| `services/water-softeners.html` | service | 100% | pass | pass | pass | pass | pass | pass | pass |

\* overturned by the auditor in the judgment step; see the page's flags.

## Flags

### `areas/redondo-beach.html` (city, 100%)

- **3. FAQ section with real customer questions**: pass. Overturned by the auditor (script said fail): "Gas or electric: which tank water heater is better?" is a real customer question about the page's topic (tank water heaters, stated in its first two sentences); it was rejected only because it opens with "Gas or electric:" instead of a question word. The other two questions already pass.
  - Neither mentions the page's topic nor reads as a customer's question: "Gas or electric: which tank water heater is better?"

## For the judgment step (items 1 and 3 only)

### `areas/carson.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (22 words): "Nassim's Plumbing LLC is a licensed plumber in Hawthorne, CA whose South Bay service area includes Carson. This page explains backflow prevention."
- FAQ questions: "Which properties need a backflow prevention assembly?"; "What is the difference between a reduced pressure assembly and a double check valve?"; "Why is water discharging from my backflow preventer?"

### `areas/el-segundo.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (26 words): "El Segundo is one of the South Bay cities served by Nassim's Plumbing LLC, a licensed plumber from Hawthorne, CA. This page explains sewer line problems."
- FAQ questions: "Is a sewer inspection worth doing before buying a property?"; "Why does sewage come up in the shower when the washing machine drains?"; "What can be done to prevent sewer line backups?"

### `areas/gardena.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (23 words): "Nassim's Plumbing LLC, a licensed plumber based in Hawthorne, CA, serves Gardena as part of the South Bay. This page explains hydro jetting."
- FAQ questions: "How can I tell if my kitchen line needs more than a standard drain cleaning?"; "Does a building need to be empty during hydro jetting?"; "What keeps a drain line clear after it has been jetted?"

### `areas/harbor-city.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (27 words): "Nassim's Plumbing LLC is a licensed plumber from Hawthorne, CA, and Harbor City is one of the South Bay areas it serves. This page explains shower valves."
- FAQ questions: "Why is the water pressure low at my shower head only?"; "Can I change my shower trim without replacing the valve?"; "What is an anti-scald shower valve?"

### `areas/hawthorne.html`

- Item 3 (pass by script): 2 question(s) pass on customer phrasing without a topic word.
- First two sentences (24 words): "Nassim's Plumbing LLC is a licensed plumber with its shop at 4249 W 138th St #B, Hawthorne, CA 90250. This page explains slab leaks."
- FAQ questions: "Can a slab leak damage the foundation?"; "Is a slab leak on the hot or the cold line?"; "Where is the shop for Nassim's Plumbing LLC?"

### `areas/hermosa-beach.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (26 words): "Hermosa Beach is within the area Nassim's Plumbing LLC covers as a licensed plumber with a shop in Hawthorne, CA. This page explains tankless water heaters."
- FAQ questions: "What is the difference between a condensing and a non-condensing tankless heater?"; "Can a tankless water heater be installed outdoors?"; "Does a tankless water heater need a recirculation pump?"

### `areas/inglewood.html`

- Item 3 (pass by script): 2 question(s) pass on customer phrasing without a topic word.
- First two sentences (27 words): "Inglewood is in the South Bay area served by Nassim's Plumbing LLC, a licensed plumber with its shop in Hawthorne, CA. This page explains why drains clog."
- FAQ questions: "Why does my drain smell even when it is not clogged?"; "What is a cleanout, and why does a plumber need one?"; "Can tree roots block a drain line?"

### `areas/lawndale.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (27 words): "Lawndale is one of the South Bay cities covered by Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA. This page explains how hidden leaks are found."
- FAQ questions: "Why is my water bill suddenly higher?"; "What should I do after a hidden leak is found?"; "Can an irrigation system leak without showing?"

### `areas/lomita.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (24 words): "Lomita falls within the South Bay service area of Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA. This page explains common toilet problems."
- FAQ questions: "What should I do if a toilet is about to overflow?"; "Why does my toilet gurgle when another drain runs?"; "Can a toilet leak without water on the floor?"

### `areas/manhattan-beach.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (25 words): "Manhattan Beach is part of the South Bay service area of Nassim's Plumbing LLC, a licensed plumber operating from Hawthorne, CA. This page explains repiping."
- FAQ questions: "Are walls opened during a whole-house repipe?"; "Is a partial repipe ever enough?"; "Do repipes need a permit and inspection?"

### `areas/palos-verdes.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (25 words): "Palos Verdes is included in the South Bay area that Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, serves. This page explains garbage disposals."
- FAQ questions: "What should never go into a garbage disposal?"; "Can a garbage disposal be used with a septic system?"; "Why does my garbage disposal smell?"

### `areas/playa-del-rey.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (27 words): "Playa del Rey is one of the areas served by Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA. This page explains gas line leaks and repairs."
- FAQ questions: "How is a gas line tested for leaks?"; "Should I have an automatic gas shut-off valve?"; "What are the signs of a corroded gas pipe?"

### `areas/redondo-beach.html`

- Item 3 (fail by script): has 3 or more pairs and fails on question wording only.
- First two sentences (25 words): "Redondo Beach is among the South Bay cities where Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, works. This page explains tank water heaters."
- FAQ questions: "Why does my hot water smell like rotten eggs?"; "Should I flush my water heater?"; "Gas or electric: which tank water heater is better?"

### `areas/westchester.html`

- Item 3 (pass by script): 3 question(s) pass on customer phrasing without a topic word.
- First two sentences (29 words): "Nassim's Plumbing LLC is a licensed plumber based in Hawthorne, CA, and Westchester is one of the areas on its service list. This page explains boilers and hydronic heating."
- FAQ questions: "How does a hydronic heating system work?"; "Why are my radiators or baseboards making banging or gurgling noises?"; "Does a boiler need routine service?"

### `services/emergency-plumbing.html`

- Item 3 (pass by script): 1 question(s) pass on customer phrasing without a topic word.
- First two sentences (33 words): "Emergency plumbing is urgent repair of a fault that keeps doing damage, like a burst pipe. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, stops and fixes them across the South Bay."
- FAQ questions: "What counts as a plumbing emergency?"; "Where is the main water shut-off valve, and how do I close it?"; "What should I do while waiting for an emergency plumber?"
