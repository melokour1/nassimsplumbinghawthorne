# Example of good output: the `water-heaters` entry after geo-rewrite

One `SERVICES` entry in `tools/build-services.cjs` with the two fields this
skill adds. Everything in `answer` and `faq` is either a general explanation of
the service or a confirmed fact from `AGENTS.md` §1 (name, Hawthorne, licence,
South Bay, the service list). The existing fields (`lede`, `intro`, `includes`,
`signs`, `rel`) are left alone unless geo-audit flags them.

This entry passes `scripts/lint-faq.cjs`: 46-word answer in two sentences,
5 questions, answers of 71 to 79 words, no digits outside the licence number.

## Table entry

```js
{
  slug: 'water-heaters', name: 'Water Heaters', short: 'Repair and replace',
  icon: I.heater, tag: 'Tank storage units',
  answer: "Water heater service is the repair, maintenance and replacement of the tank that heats and stores a home's hot water. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA (CA Lic. No 1155035), repairs and replaces gas and electric tank water heaters across the South Bay.",
  lede: '…unchanged…',
  intro: ['…unchanged…'],
  includes: ['…unchanged…'],
  signs: ['…unchanged…'],
  faq: [
    {
      q: 'What are the signs a tank water heater is failing?',
      a: 'Common warning signs are hot water that runs out sooner than it used to, rumbling or popping while the tank heats, rusty water from the hot taps only, and dampness or rust around the base of the tank. Tank heaters wear out over time, and these symptoms usually build gradually rather than appearing overnight. Water coming from the tank body itself is the clearest sign that the unit needs attention soon.'
    },
    {
      q: 'Should a water heater be repaired or replaced?',
      a: 'It depends on which part has failed. Thermostats, heating elements, gas controls, relief valves and anode rods are separate components that a plumber can usually test and replace, so a heater with one of those faults is often repairable. A tank that leaks from its own body cannot be sealed, and replacement is the normal answer. A plumber can inspect the unit and explain which situation applies before any work is agreed.'
    },
    {
      q: 'What does replacing a tank water heater involve?',
      a: "The old tank is shut off, drained, disconnected and removed. The new one is set in place and connected to the water lines and to its gas or electric supply, and gas units are also connected to a vent. Water heaters in California are braced with seismic straps. Depending on the home's plumbing, the job can also include a drip pan, a drain line for the relief valve and an expansion tank. The heater is then filled and tested."
    },
    {
      q: 'Is a permit needed to replace a water heater?',
      a: 'Local codes may require a permit and an inspection when a water heater is replaced; ask your plumber what applies at your address. Requirements are set by the city or county building department, so they can differ between South Bay cities. A permit inspection generally looks at safety items such as the venting, the earthquake strapping and the relief valve piping. A licensed plumber can tell you whether a permit applies and who arranges it.'
    },
    {
      q: 'How should I get ready for a water heater appointment?',
      a: 'Clear a path to the heater and move stored items away from it so there is room to work. Note what the heater is doing and when, such as how quickly the hot water runs out or where water is showing up. If you can, find the label on the tank, which lists the fuel type and capacity. If the tank is actively leaking, turn off the cold water valve above it and call a plumber.'
    }
  ],
  rel: ['tankless-water-heaters', 'boiler-repair', 'gas-line-repair', 'emergency-plumbing']
}
```

## What the template renders from it

Straight after the H1 (first two sentences on the page):

```html
<h1>Water Heaters</h1>
<p class="lede">Water heater service is the repair, maintenance and replacement of the tank that heats and stores a home's hot water. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA (CA Lic. No 1155035), repairs and replaces gas and electric tank water heaters across the South Bay.</p>
<p class="lede">…existing lede, unchanged…</p>
```

The visible FAQ section (existing `.band` / `.sec` / `.prose` styles, no new
CSS), rendered as the last band inside `<main>`, after the closing CTA band,
so nothing but `</main>` follows the last answer:

```html
<!-- ##### SECTION: MARKUP / FAQ ##### -->
<div class="band band-navy">
<section class="sec" id="faq">
  <div class="wrap">
    <div class="prose" data-rev>
      <div class="eyebrow">Questions</div>
      <h2>Water Heaters: common questions</h2>
      <h3>What are the signs a tank water heater is failing?</h3>
      <p>Common warning signs are hot water that runs out sooner than it used to, …</p>
      <h3>Should a water heater be repaired or replaced?</h3>
      <p>It depends on which part has failed. …</p>
      <!-- …one h3 + p per faq item, in table order… -->
    </div>
  </div>
</section>
</div>
```

FAQPage JSON-LD in the `<head>`, built from the same `faq` array by
`JSON.stringify`, so `name` and `text` are the visible strings character for
character:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What are the signs a tank water heater is failing?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Common warning signs are hot water that runs out sooner than it used to, …"
      }
    }
  ]
}
</script>
```

The date, in the footer's bottom row on every generated page and in the pasted
footer of `index.html`:

```html
<span class="updated">Last updated <time datetime="2026-11-28">November 28, 2026</time></span>
```

## Why this is good

- The first sentence defines the service in plain words; the second names the
  business, the licence and the place, and says which part of the service list
  applies. No other page can use the same two sentences.
- Each question is one a customer asks about this service; none would fit
  another service page unchanged.
- The answers describe water heaters in general. None says what this business
  charges, how fast it arrives, how long it has traded or what anyone thinks of
  it. "Tank heaters wear out over time" replaces a lifespan in years.
- The permit answer stays general and names no code section.
