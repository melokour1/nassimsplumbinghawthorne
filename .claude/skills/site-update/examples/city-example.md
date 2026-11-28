# Example of good output: one city entry and the copy it renders to

This is the Lawndale entry from `generator-areas-reference.js.txt`, rendered by
the reference `cityPage()` in a temp copy of the generator on 2026-11-28.
`check-city-copy.cjs` reported it as `ok` (21 body sentences, 18 found on no
other city page).

## 1. The data entry (goes in `CITIES` in `tools/build-services.cjs`)

```js
{
  name: 'Lawndale',
  lead: 'water-leak-detection',
  topic: 'hidden water leaks',
  desc: 'Plumber for Lawndale, CA. How a hidden water leak is confirmed at the meter and narrowed to one spot, plus every service from Nassim&rsquo;s Plumbing LLC.',
  h2: 'How a hidden water leak gets found',
  body: [
    { p: 'A hidden leak is one you can measure before you can see it. Water escaping from a pressurised pipe has to go somewhere, and it usually travels along framing or under flooring before it leaves a mark. That is why the stain and the break are often in different places.' },
    { h: 'Check the meter first' },
    { ticks: [
      'Turn off every tap, appliance and irrigation valve in the building.',
      'Find the water meter and look at the small flow indicator on its face.',
      'If the indicator is still turning, water is leaving the system somewhere.',
      'Close the main shut-off to the house and look again. If the indicator stops, the leak is inside the building. If it keeps turning, the leak is between the meter and the house.'
    ] },
    { p: 'That check does not tell you where the leak is. It tells you whether there is one and which side of the shut-off it is on, and that is the most useful thing to know before you call.' }
  ],
  side: [
    { h: 'How the spot is narrowed down' },
    { p: 'Locating works by elimination. The hot and cold sides are isolated and pressure tested separately, so half the piping is ruled out early. Listening equipment then picks up the sound water makes as it leaves a pipe under pressure, which is loudest directly over the break.' },
    { qa: [
      ['Does a leak always show as a wet patch?', 'No. A slow leak inside a wall or under a floor can run for a long time with nothing visible. A change in the water bill or a meter that moves with everything off is often the first sign.'],
      ['Is the repair part of the locating visit?', 'They are separate steps. Locating answers where the leak is and what kind of pipe it is on. The right repair depends on that answer, so it is worked out once the spot is known.']
    ] }
  ]
}
```

What is hand-written in the entry: `lead`, `topic`, `desc`, `h2`, `body`,
`side`. Everything else on the page is derived by the generator.

## 2. What it renders to (`areas/lawndale.html`, visible copy in page order)

**Title:** Plumber in Lawndale, CA | Nassim's Plumbing

**Meta description:** Plumber for Lawndale, CA. How a hidden water leak is
confirmed at the meter and narrowed to one spot, plus every service from
Nassim's Plumbing LLC.

**Top bar, nav** (shared chrome): Emergency service: (310) 617-9503 →
`tel:+13106179503`; nav links Services, Areas, Process, Service Area, Contact;
(310) 617-9503; Book online (`data-book`).

**Hero**

> Home / Areas / Lawndale
>
> # Plumber in Lawndale, CA
>
> Lawndale is one of the South Bay areas we cover from our shop in Hawthorne.
> This page explains hidden water leaks in plain terms and lists the services
> we offer here.
>
> [Book a visit] (`data-book`)   [Call (310) 617-9503] (`tel:+13106179503`)

Beside it: the Water Leak Detection plate (the lead service's icon), tagged
"Non-invasive locating".

**Plumbing explained** (two columns)

> ## How a hidden water leak gets found
>
> A hidden leak is one you can measure before you can see it. Water escaping
> from a pressurised pipe has to go somewhere, and it usually travels along
> framing or under flooring before it leaves a mark. That is why the stain and
> the break are often in different places.
>
> ### Check the meter first
>
> - Turn off every tap, appliance and irrigation valve in the building.
> - Find the water meter and look at the small flow indicator on its face.
> - If the indicator is still turning, water is leaving the system somewhere.
> - Close the main shut-off to the house and look again. If the indicator
>   stops, the leak is inside the building. If it keeps turning, the leak is
>   between the meter and the house.
>
> That check does not tell you where the leak is. It tells you whether there
> is one and which side of the shut-off it is on, and that is the most useful
> thing to know before you call.

> ### How the spot is narrowed down
>
> Locating works by elimination. The hot and cold sides are isolated and
> pressure tested separately, so half the piping is ruled out early. Listening
> equipment then picks up the sound water makes as it leaves a pipe under
> pressure, which is loudest directly over the break.
>
> ### Does a leak always show as a wet patch?
>
> No. A slow leak inside a wall or under a floor can run for a long time with
> nothing visible. A change in the water bill or a meter that moves with
> everything off is often the first sign.
>
> ### Is the repair part of the locating visit?
>
> They are separate steps. Locating answers where the leak is and what kind of
> pipe it is on. The right repair depends on that answer, so it is worked out
> once the spot is known.

**Services** — eight cards, each a link to `../services/<slug>.html`, showing
the service name and its `tag`

> ## Plumbing services in Lawndale
>
> Water Leak Detection · Slab Leak Repair · Repiping · Emergency Plumbing ·
> Backflow Prevention · Water Filtration · Water Softeners · Commercial
> Plumbing
>
> [See every service] → `../services/index.html`

(Lead, then the lead's four `rel` services, then three of the never-lead
services starting at index 16 + (4 mod 4) = 16. Lawndale is index 4.)

**More areas we cover** — links, in site order around Lawndale

> ## More areas we cover
>
> Gardena · El Segundo · Hawthorne · Manhattan Beach · All areas

(The test build held four cities, so its page listed three of these.)

**CTA band**

> ## Need a plumber in Lawndale?
>
> Call (310) 617-9503 or book a visit online. Nassim's Plumbing LLC, CA Lic.
> No 1155035.
>
> [Book a visit] (`data-book`)   [Call (310) 617-9503]   [Text us]

**Footer** (shared chrome): Nassim's Plumbing LLC · 4249 W 138th St #B ·
Hawthorne, CA 90250 · Phone: (310) 617-9503 · hours as on every page ·
CA Lic. No 1155035 · "Areas" link.

## 3. Why this passes the city copy rules

- The only things said about Lawndale: its name, and that it is one of the
  areas we cover from the shop in Hawthorne. Both are in `AGENTS.md`.
- Every other sentence explains plumbing in general terms. None says or
  implies that leaks, pipes, water or houses in Lawndale are any particular
  way.
- No figure appears in `<main>` except the phone and the licence number.
- No distance, drive time, response time, price, year, review or
  neighbourhood.
- Service cards show the name and `tag`, not `short` or `card`, so the
  Emergency Plumbing card does not repeat "24/7 response" or "Same-day and
  after-hours response" on a new page.
- "More areas we cover" is list order. It does not say "nearby".
- The Hawthorne page differs in the one way the facts allow: its hero reads
  "Hawthorne is where our shop is: 4249 W 138th St #B, Hawthorne, CA 90250."

## 4. The same page done wrong (fails `check-city-copy.cjs`)

> Lawndale homes were mostly built in the 1950s, so galvanized pipe is common
> here. We are 10 minutes from Lawndale and our Lawndale customers say we are
> the best plumber around. Leak detection from $99.

Fails on: claim about the city, local detail, digits + time unit, distance,
review wording, dollar sign, figure in `<main>`.
