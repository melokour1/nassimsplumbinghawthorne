/* Generates the service pages and the service-area (city) pages for Nassim's Plumbing.
   Plain static HTML out -- no framework, no runtime dependency. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT  = path.join(ROOT, 'services');
/* The live site address: '' or 'https://host' (https, no trailing slash, no
   path). Empty until the owner supplies it (reports/needs-from-owner.md,
   item 1). While empty: no canonical, no og:url, relative og:image, no
   sitemap.xml and no Sitemap: line. Filling it in and re-running this script
   turns all of those on, and syncs the index.html head block. */
const SITE_URL = 'https://www.nassimsplumbing.com';
/* Open Graph image, as a path from the repo root (also read by
   .claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs). */
const OG_IMAGE = 'assets/logo.png';

const BIZ = {
  name: "Nassim&rsquo;s Plumbing",
  legal: "Nassim&rsquo;s Plumbing LLC",
  phone: "(310) 617-9503",
  tel: "+13106179503",
  addr1: "4249 W 138th St #B",
  addr2: "Hawthorne, CA 90250",
  lic: "1155035",
  email: "nassimsplumbing@gmail.com",
  maps: "https://maps.google.com/?q=4249+W+138th+St+%23B,+Hawthorne,+CA+90250"
};

/* The date the page copy last changed, typed by hand (ISO). Never computed at
   build time: two runs of this script must give byte-identical output.
   Shown in the footer of every page as "Last updated <Month D, YYYY>". */
const LAST_UPDATED = '2026-11-28';
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
function lastUpdated(){
  const [y, m, d] = LAST_UPDATED.split('-').map(Number);
  return `<span class="updated">Last updated <time datetime="${LAST_UPDATED}">${MONTH_NAMES[m - 1]} ${d}, ${y}</time></span>`;
}

/* Plain table text into HTML text: only &, < and > are escaped. */
function esc(s){
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---------------------------------------------------------------- icons */
/* 48x48 line-art glyphs. Reused at card size and blown up on the hero plate. */
const I = {
  emergency:  `<circle cx="24" cy="26" r="13"/><path d="M24 18v8l6 3"/><path d="M17 8l3 3M31 8l-3 3M24 6v3"/>`,
  drain:      `<circle cx="24" cy="24" r="13"/><path d="M14 20h20M14 28h20M20 12v24M28 12v24"/>`,
  jetting:    `<path d="M8 24h13"/><path d="M21 19h7v10h-7z"/><path d="M30 24h4M33 18l5-3M33 30l5 3M31 21l6-4M31 27l6 4"/>`,
  sewer:      `<path d="M6 32h12a6 6 0 0 1 6 6"/><path d="M24 38h6a6 6 0 0 0 6-6h6"/><path d="M6 14h36"/><rect x="19" y="8" width="10" height="7" rx="2"/>`,
  leak:       `<path d="M24 10s-8 9-8 14a8 8 0 0 0 16 0c0-5-8-14-8-14Z"/><path d="M9 34a21 21 0 0 0 30 0M4 40a29 29 0 0 0 40 0"/>`,
  slab:       `<path d="M6 16h36M6 24h36"/><path d="M24 28s-5 6-5 9a5 5 0 0 0 10 0c0-3-5-9-5-9Z"/><path d="M14 16v8M34 16v8"/>`,
  repipe:     `<path d="M6 34h10V18h14v16h12"/><circle cx="16" cy="34" r="3"/><circle cx="30" cy="18" r="3"/><path d="M12 14h8M28 34h8"/>`,
  heater:     `<rect x="14" y="7" width="20" height="34" rx="6"/><path d="M20 15h8M20 21h8"/><path d="M24 28v7"/><path d="M18 41v3M30 41v3"/>`,
  tankless:   `<rect x="11" y="10" width="26" height="20" rx="4"/><path d="M24 34v6"/><path d="M24 15s-4 4-4 7a4 4 0 0 0 8 0c0-3-4-7-4-7Z"/><path d="M17 40h14"/>`,
  boiler:     `<rect x="10" y="10" width="28" height="28" rx="5"/><circle cx="19" cy="21" r="5"/><path d="M19 18v3l2 1"/><path d="M28 18h6M28 24h6M28 30h6"/>`,
  gas:        `<path d="M8 30h10V20h12v10h10"/><path d="M24 8s-4 5-4 8a4 4 0 0 0 8 0c0-3-4-8-4-8Z"/><circle cx="18" cy="30" r="2.5"/><circle cx="30" cy="20" r="2.5"/>`,
  backflow:   `<path d="M4 24h6M38 24h6"/><rect x="10" y="17" width="28" height="14" rx="3"/><circle cx="19" cy="24" r="3.5"/><circle cx="29" cy="24" r="3.5"/><path d="M24 17v-5"/>`,
  toilet:     `<path d="M13 10h6v10"/><path d="M11 20h26a13 13 0 0 1-13 13h-1a12 12 0 0 1-12-12Z"/><path d="M18 33l-2 7h16l-2-7"/>`,
  shower:     `<path d="M14 6v10"/><path d="M8 18a6 6 0 0 1 12 0Z"/><path d="M11 24v4M14 27v4M17 24v4M11 33v4M17 33v4"/><path d="M26 40h14V26a7 7 0 0 0-14 0"/>`,
  disposal:   `<path d="M8 12h32"/><path d="M18 12v6h12v-6"/><rect x="17" y="18" width="14" height="16" rx="4"/><path d="M20 34v5h8v-5"/><path d="M20 24h8"/>`,
  remodel:    `<path d="M8 26h32v10a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z"/><path d="M24 26v-9a6 6 0 0 1 6-6h4"/><path d="M31 8h6v5h-6z"/><path d="M8 32h32"/>`,
  filter:     `<path d="M16 8h16v7l-4 4v16a4 4 0 0 1-8 0V19l-4-4Z"/><path d="M17 24h14"/><path d="M39 14s-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z"/>`,
  softener:   `<rect x="13" y="10" width="22" height="30" rx="7"/><path d="M13 26h22"/><path d="M20 33l2-3 2 3-2 3zM27 34l1.6-2.4L30 34l-1.4 2z"/><path d="M24 10V6"/>`,
  commercial: `<path d="M8 40V12l12-5v33"/><path d="M20 40V18l18-5v27"/><path d="M12 16v3M12 23v3M12 30v3M26 24v3M32 24v3M26 32v3M32 32v3"/>`,
  agreement:  `<rect x="11" y="7" width="26" height="34" rx="4"/><path d="M18 7h12v5H18z"/><path d="M17 22l4 4 9-9"/><path d="M17 32h14"/>`
};

/* ---------------------------------------------------------------- data */
const SERVICES = [
  {
    slug: 'emergency-plumbing', name: 'Emergency Plumbing', short: '24/7 response',
    icon: I.emergency, tag: 'Burst line / no water',
    lede: 'Burst supply line, backed-up main, water where water should not be. Call and we will get the shut-off closed first, then give you a real plan.',
    intro: [
      'Most plumbing emergencies are a race against water damage, not against the plumbing itself. The first thing that matters is stopping the flow &mdash; and if you are not sure where your shut-off is, we will walk you to it on the phone before we are even out the door.',
      'From there it is diagnosis, then a written number, then the fix. We do not do the thing where the price goes up because it is late.'
    ],
    includes: ['Same-day and after-hours response', 'Phone guidance to your shut-off before we arrive', 'Burst and frozen supply lines', 'Backed-up mains and overflowing toilets', 'Ruptured water heater tanks', 'Temporary make-safe so you can use the house tonight'],
    signs: ['Water running where you cannot see the source', 'No water at any fixture in the house', 'Sewage backing up into a tub or shower', 'A water heater weeping from the tank body', 'A meter that keeps spinning with everything shut off'],
    rel: ['water-leak-detection', 'sewer-line-repair', 'water-heaters', 'repiping']
  },
  {
    slug: 'drain-cleaning', name: 'Drain Cleaning', short: 'Cabled and cleared',
    icon: I.drain, tag: 'Slow / clogged drains',
    lede: 'Kitchen, bath, laundry or main line. We clear it, then tell you honestly whether it was a one-off or the start of a pattern.',
    intro: [
      'A single slow drain is usually local &mdash; grease, hair, soap, something dropped. Several slow drains at once is almost never local, and cabling one fixture just moves the problem downstream for a few weeks.',
      'So we start by working out which one you have. That answer changes the whole job, and it costs you nothing to know it before you commit.'
    ],
    includes: ['Kitchen, lavatory, tub, shower and laundry lines', 'Main line cabling through the cleanout', 'Proper drum machine and sectional cabling', 'Camera follow-up when the line resists', 'Fixture reset and a run test before we leave', 'Drop cloths and clean-up as standard'],
    signs: ['Water standing in the sink long after you finish', 'Gurgling from a nearby drain when another one runs', 'A smell coming up out of the drain', 'More than one fixture slowing down in the same week', 'A clog that comes back within a month of clearing'],
    rel: ['hydro-jetting', 'sewer-line-repair', 'toilet-repair', 'garbage-disposal']
  },
  {
    slug: 'hydro-jetting', name: 'Hydro Jetting', short: 'Scours the pipe wall',
    icon: I.jetting, tag: 'High-pressure cleaning',
    lede: 'A cable punches a hole through the blockage. A jetter scrubs the pipe back to its actual diameter. For grease and root film, that difference is everything.',
    intro: [
      'Hydro jetting runs high-pressure water through a nozzle that pulls itself up the line, cutting grease, scale and root hair off the pipe wall on the way. It is the right tool when the line keeps closing up no matter how often it gets cabled.',
      'It is not the right tool for every pipe. Old, thin or already-cracked cast iron can be made worse by it, which is why we camera the line first and tell you if jetting is a bad idea here.'
    ],
    includes: ['Camera inspection before and after', 'Grease, soap scale and root film removal', 'Kitchen lines, mains and commercial waste lines', 'Nozzle selection matched to the pipe', 'Pressure matched to pipe age and material', 'A straight answer if your pipe is not a candidate'],
    signs: ['A line that needs cabling two or three times a year', 'A restaurant or shared kitchen line slowing down', 'Root intrusion found on a previous camera run', 'Slow drainage that returns within weeks', 'Standing water in a floor drain or grease interceptor'],
    rel: ['drain-cleaning', 'sewer-line-repair', 'commercial-plumbing', 'service-agreements']
  },
  {
    slug: 'sewer-line-repair', name: 'Sewer Line Repair &amp; Replacement', title: 'Sewer Line Repair in the South Bay, CA', short: 'Mains and laterals',
    icon: I.sewer, tag: 'Main line / lateral',
    lede: 'When the trouble is past the cleanout, guessing gets expensive fast. We put a camera down the line and show you the footage before anybody digs.',
    intro: [
      'A sewer lateral fails in a small number of ways: roots find a joint, the pipe bellies and holds water, or old clay and cast iron simply crack. Each of those has a different fix and a very different price, and you cannot tell them apart from the top of the cleanout.',
      'So the camera goes first, always. You see what we see, we locate the defect on the surface, and then you decide between a spot repair and a full replacement with the actual facts in front of you.'
    ],
    includes: ['Video camera inspection with locating', 'Spot repairs where the defect is isolated', 'Full lateral replacement where it is not', 'Cleanout installation if the line has no access', 'Permit handling and inspection scheduling', 'Backfill, compaction and surface restoration'],
    signs: ['Several fixtures backing up at the same time', 'Wastewater rising in the shower when a toilet flushes', 'A patch of lawn that is greener or sunken than the rest', 'Repeat main-line clogs a few months apart', 'Sewer smell outside near the line run'],
    rel: ['hydro-jetting', 'drain-cleaning', 'repiping', 'emergency-plumbing']
  },
  {
    slug: 'water-leak-detection', name: 'Water Leak Detection', title: 'Water Leak Detection, South Bay, CA', short: 'Find it before you open it',
    icon: I.leak, tag: 'Non-invasive locating',
    lede: 'The stain on the ceiling is rarely above the leak. We locate the source properly so the repair is one small opening instead of four exploratory ones.',
    intro: [
      'Water travels along joists, inside walls and under slab before it shows itself, which is why the visible damage is such a poor guide to the actual break. Opening drywall to go looking is the expensive way to find out.',
      'We isolate the system, watch the meter, and use acoustic and pressure methods to narrow it to a spot. Then we open one place.'
    ],
    includes: ['Meter isolation testing to confirm an active leak', 'Acoustic listening on pressurised lines', 'Pressure testing by zone', 'Slab, wall and under-cabinet locating', 'Written findings you can hand to an insurer', 'Repair quoted separately so you are free to choose'],
    signs: ['A water bill that jumped with no change in use', 'The meter dial moving with every fixture off', 'A warm patch on the floor, or damp carpet edges', 'Musty smell in a closet or along a baseboard', 'Paint bubbling or a ceiling stain that keeps growing'],
    rel: ['slab-leak-repair', 'repiping', 'emergency-plumbing', 'backflow-prevention']
  },
  {
    slug: 'slab-leak-repair', name: 'Slab Leak Repair', short: 'Under the foundation',
    icon: I.slab, tag: 'Under-slab supply line',
    lede: 'A pressurised line failing under a concrete slab. Located precisely, then repaired, re-routed or repiped &mdash; whichever actually makes sense for your house.',
    intro: [
      'Slab leaks are common in this part of the South Bay because of the age of the copper and the soil it sits in. Once one pinhole goes, the rest of that run is usually not far behind.',
      'That is the real decision on a slab leak: patch this one spot, or re-route the line overhead and stop doing this every eighteen months. We will tell you which one we would do if it were our house, and price both.'
    ],
    includes: ['Precise electronic and acoustic locating', 'Spot repair through the slab where appropriate', 'Overhead or perimeter re-route as an alternative', 'Full repipe quoted when the run is failing generally', 'Concrete cut, patch and finish', 'Pressure test and verification before we close up'],
    signs: ['A warm spot on the floor with no obvious cause', 'The sound of running water when nothing is on', 'Cracks appearing in flooring or at the slab edge', 'Hot water pressure dropping off over months', 'A high bill together with damp along one wall'],
    rel: ['water-leak-detection', 'repiping', 'emergency-plumbing', 'water-heaters']
  },
  {
    slug: 'repiping', name: 'Repiping', short: 'Copper and PEX',
    icon: I.repipe, tag: 'Whole-house supply',
    lede: 'When the old galvanized has run out of road. Planned in sequence so you are never without water overnight.',
    intro: [
      'Galvanized steel closes up from the inside. By the time the pressure at the shower is noticeably down, the interior diameter can be a fraction of what it started as, and no amount of fixture work will bring it back.',
      'A repipe replaces the supply system rather than chasing it. We stage the work so the house stays livable, pull the permits, and get it inspected properly.'
    ],
    includes: ['Whole-house copper or PEX supply replacement', 'Partial repipes where only one run has failed', 'Manifold or trunk-and-branch layouts', 'Permit handling and city inspection', 'Drywall access cut cleanly and patched', 'Pressure test and full fixture check at the end'],
    signs: ['Pressure that drops when a second tap opens', 'Rusty or discoloured water on the first draw', 'Repeated pinhole leaks on the same run', 'Visible corrosion or scaling at exposed joints', 'A house on original galvanized piping'],
    rel: ['slab-leak-repair', 'water-leak-detection', 'bathroom-kitchen-remodeling', 'water-heaters']
  },
  {
    slug: 'water-heaters', name: 'Water Heaters', short: 'Repair and replace',
    icon: I.heater, tag: 'Tank storage units',
    lede: 'Repaired, flushed or replaced &mdash; with the venting, seismic strapping and expansion control done the way code actually requires.',
    intro: [
      'Most tank heaters give warning before they fail outright: longer recovery, rumbling from sediment, rusty hot water, a weeping fitting. Caught early, a lot of that is serviceable.',
      'Once the tank body itself is leaking, it is replacement &mdash; and that is the point where the install details matter. California requires proper seismic strapping, and a closed system needs expansion control or the new tank will be under stress from day one.'
    ],
    includes: ['Thermostat, element and gas control diagnosis', 'Anode rod and sediment flush service', 'T&amp;P valve and expansion tank work', 'Full tank replacement, gas or electric', 'Seismic strapping to California requirements', 'Correct venting, drip pan and drain routing'],
    signs: ['Hot water running out much faster than it used to', 'Rumbling or popping from the tank when it heats', 'Rusty water from the hot side only', 'Damp or rust at the base of the tank', 'A unit past ten or twelve years of service'],
    rel: ['tankless-water-heaters', 'boiler-repair', 'gas-line-repair', 'emergency-plumbing']
  },
  {
    slug: 'tankless-water-heaters', name: 'Tankless Water Heaters', title: 'Tankless Water Heaters in Hawthorne, CA', short: 'On-demand hot water',
    icon: I.tankless, tag: 'On-demand units',
    lede: 'Endless hot water and a smaller footprint &mdash; when the gas line and venting can actually support it. We check that first, not after.',
    intro: [
      'Tankless units are excellent in the right house. They are also frequently sold into houses where the existing gas line is undersized for the burner, which produces a unit that never quite performs and a customer who blames the technology.',
      'So before we quote a swap, we size the gas supply, look at the vent run, and check what the incoming water hardness is going to do to the heat exchanger. If the answer is that a tank is the better buy here, we will say so.'
    ],
    includes: ['Gas line sizing and upgrade where needed', 'Stainless or concentric venting run correctly', 'Tank-to-tankless conversions', 'Descaling and annual maintenance service', 'Condensate handling on condensing units', 'Recirculation options where the run is long'],
    signs: ['Running out of hot water with back-to-back showers', 'Wanting the closet or garage space back', 'An old tank due for replacement anyway', 'A long wait for hot water at the far fixture', 'Scale build-up shortening the life of past units'],
    rel: ['water-heaters', 'gas-line-repair', 'water-softeners', 'boiler-repair']
  },
  {
    slug: 'boiler-repair', name: 'Boiler Repair &amp; Install', title: 'Boiler Repair &amp; Install, South Bay, CA', short: 'Hydronic systems',
    icon: I.boiler, tag: 'Hydronic heat',
    lede: 'Hydronic heating and domestic hot water &mdash; circulators, zone valves, expansion and controls, diagnosed properly rather than swapped hopefully.',
    intro: [
      'Boiler faults are usually a system problem wearing a boiler costume. A cold zone is more often a seized circulator, a stuck zone valve or an air-bound loop than it is the appliance itself.',
      'We work the system through in order &mdash; pressure, air, flow, then controls &mdash; so you are not paying for parts that were never the fault.'
    ],
    includes: ['No-heat and intermittent-fault diagnosis', 'Circulator, zone valve and control repair', 'Expansion tank and pressure-relief work', 'System purging and air elimination', 'Boiler replacement and commissioning', 'Combustion and venting checks'],
    signs: ['One zone staying cold while the others heat', 'Pressure gauge reading high or dropping steadily', 'Banging or knocking in the pipework', 'The boiler short-cycling on and off', 'Relief valve discharging water'],
    rel: ['water-heaters', 'gas-line-repair', 'commercial-plumbing', 'service-agreements']
  },
  {
    slug: 'gas-line-repair', name: 'Gas Line Repair', short: 'Leaks, runs and stub-outs',
    icon: I.gas, tag: 'Fuel gas piping',
    lede: 'Leak testing, repair and new runs for ranges, dryers, heaters, fire pits and generators &mdash; pressure tested and inspected.',
    intro: [
      'Gas work is not the place for approximation. Every run gets sized for the load it has to carry and the distance it has to carry it, and every joint gets pressure tested before it goes into service.',
      'If you smell gas right now, leave the building and call the gas utility from outside first. Then call us.'
    ],
    includes: ['Leak location and repair on existing runs', 'New appliance runs and stub-outs', 'Line sizing for total connected load', 'Sediment traps and shut-off valves at appliances', 'Pressure testing and permit inspection', 'Corrugated stainless and black iron work'],
    signs: ['A gas smell near an appliance or meter', 'A pilot that will not stay lit', 'Adding a range, dryer, heater or outdoor appliance', 'A new tankless unit that needs more gas than the line carries', 'Visible corrosion on exposed gas piping'],
    rel: ['tankless-water-heaters', 'water-heaters', 'boiler-repair', 'emergency-plumbing']
  },
  {
    slug: 'backflow-prevention', name: 'Backflow Prevention', short: 'Testing and certification',
    icon: I.backflow, tag: 'Cross-connection control',
    lede: 'Assembly testing, repair and replacement so the potable supply stays potable &mdash; and so your annual notice gets answered on time.',
    intro: [
      'A backflow assembly is the one device standing between an irrigation, boiler or process line and the drinking water in the building. Water districts require them tested annually, and they do follow up.',
      'We test, we submit, and if the assembly fails we rebuild or replace it and retest rather than leaving you to chase a second contractor.'
    ],
    includes: ['Annual certification testing', 'Report filing with the water purveyor', 'Assembly rebuild with manufacturer kits', 'Replacement of failed or frozen assemblies', 'New installations on irrigation and fire lines', 'Freeze protection and enclosure work'],
    signs: ['An annual test notice from your water district', 'An assembly that has never been tested', 'Discoloured water after irrigation runs', 'A new irrigation system or added water feature', 'A commercial tenant improvement requiring sign-off'],
    rel: ['commercial-plumbing', 'water-filtration', 'service-agreements', 'water-leak-detection']
  },
  {
    slug: 'toilet-repair', name: 'Toilet Repair &amp; Installation', title: 'Toilet Repair in Hawthorne &amp; South Bay', short: 'Running, rocking, leaking',
    icon: I.toilet, tag: 'Fixture service',
    lede: 'Running fills, weak flushes, rocking bowls and wax seal leaks &mdash; plus clean replacement when the fixture is not worth saving.',
    intro: [
      'A running toilet is the quietest expensive thing in a house. A flapper that seats badly can pass a lot of water a day without ever making a noise you would notice on the bill until it arrives.',
      'Rocking is the one to take seriously. Movement breaks the wax seal, and once that is broken the leak goes into the subfloor rather than onto it, so you may not see it for a long time.'
    ],
    includes: ['Fill valve, flapper and flush valve rebuild', 'Wax or waxless seal replacement', 'Closet flange repair and re-set', 'Supply line and angle stop replacement', 'New toilet supply and installation', 'Haul-away of the old fixture'],
    signs: ['Water refilling the tank on its own', 'A bowl that rocks when you sit down', 'A weak or incomplete flush', 'Damp or dark flooring around the base', 'Repeated clogs on one toilet only'],
    rel: ['drain-cleaning', 'bathroom-kitchen-remodeling', 'shower-installation', 'water-leak-detection']
  },
  {
    slug: 'shower-installation', name: 'Shower Installation', short: 'Valves and full rough-in',
    icon: I.shower, tag: 'Valve and trim',
    lede: 'Valve swaps, full rough-ins and pan work &mdash; done to code, pressure tested, and coordinated around the rest of your build.',
    intro: [
      'Most shower complaints trace back to the valve rather than the head. Temperature that swings when a toilet flushes usually means a valve without pressure balance, and no amount of trim will fix that.',
      'On a full rough-in, the order matters &mdash; drain and pan, then valve, then test, then close up. We do not close a wall we have not pressure tested.'
    ],
    includes: ['Pressure-balance and thermostatic valve installation', 'Full rough-in for new and remodelled showers', 'Shower pan drains and liner coordination', 'Body sprays, rain heads and hand-held additions', 'Trim installation and adjustment', 'Pressure testing before anything closes up'],
    signs: ['Water going cold when another fixture runs', 'A valve that drips no matter how hard you close it', 'Weak flow at the head only', 'Planning a bathroom remodel or tub-to-shower conversion', 'A pan or base showing signs of leaking below'],
    rel: ['bathroom-kitchen-remodeling', 'toilet-repair', 'repiping', 'water-leak-detection']
  },
  {
    slug: 'garbage-disposal', name: 'Garbage Disposal Installation', title: 'Garbage Disposal Installation, South Bay', short: 'Jams, leaks, replacements',
    icon: I.disposal, tag: 'Sink waste unit',
    lede: 'Jammed, humming, leaking or simply done. Replaced properly with the drain arrangement corrected rather than reused as-is.',
    intro: [
      'A disposal that hums without turning is jammed, not dead, and that is usually a five minute job. A disposal that leaks from the body is finished &mdash; the housing has corroded through and there is nothing to seal.',
      'When we replace one we redo the drain arm and trap arrangement at the same time. Reusing a marginal setup is how you end up back under the sink in six months.'
    ],
    includes: ['Jam clearing and reset', 'Motor and switch diagnosis', 'Full unit replacement, any common brand', 'Drain arm, trap and dishwasher tie-in redone', 'Sink flange re-seal', 'Old unit removed and taken away'],
    signs: ['Humming with no rotation', 'Water pooling in the cabinet below', 'A grinding noise that will not clear', 'Persistent smell that survives cleaning', 'Slow draining on the disposal side only'],
    rel: ['drain-cleaning', 'bathroom-kitchen-remodeling', 'toilet-repair', 'water-leak-detection']
  },
  {
    slug: 'bathroom-kitchen-remodeling', name: 'Bathroom &amp; Kitchen Remodeling', title: 'Bathroom &amp; Kitchen Remodeling, South Bay', short: 'Rough-in to trim',
    icon: I.remodel, tag: 'Remodel plumbing',
    lede: 'The plumbing half of your remodel &mdash; rough-in, inspection and trim, sequenced so we are never the trade holding everyone else up.',
    intro: [
      'On a remodel, plumbing is mostly a scheduling problem. The rough-in has to be in and inspected before anyone closes a wall, and the trim cannot go on until the finishes are done. Get that order wrong and it costs weeks.',
      'We work to your contractor&rsquo;s schedule, pull our own permits, and are on site when we said we would be.'
    ],
    includes: ['Supply and drain relocation for new layouts', 'Full rough-in with permit and inspection', 'Tub, shower, vanity and sink installation', 'Pot fillers, filtered taps and appliance connections', 'Trim-out and final adjustment', 'Coordination with your GC, tile and cabinet trades'],
    signs: ['Moving a sink, tub or toilet from where it is now', 'Converting a tub to a walk-in shower', 'Adding a second bathroom or a wet bar', 'Old supply lines exposed during demolition', 'A remodel that needs permitted plumbing sign-off'],
    rel: ['shower-installation', 'toilet-repair', 'repiping', 'garbage-disposal']
  },
  {
    slug: 'water-filtration', name: 'Water Filtration', short: 'Point-of-use and whole-house',
    icon: I.filter, tag: 'Treatment systems',
    lede: 'Under-sink and whole-house treatment, specified from what is actually in your water rather than from a catalogue.',
    intro: [
      'Filtration only works if it is matched to the problem. Chlorine taste, sediment, hardness and specific contaminants each need a different media, and a system chosen for the wrong one is an expensive way to change nothing.',
      'We start from your water &mdash; the district report plus a test at the tap &mdash; and then specify to that.'
    ],
    includes: ['Water testing at the tap', 'Under-sink drinking water systems', 'Whole-house sediment and carbon filtration', 'Reverse osmosis installation and service', 'Dedicated filtered faucet installation', 'Cartridge change schedules and service visits'],
    signs: ['Chlorine or metallic taste at the tap', 'Sediment or cloudiness in drawn water', 'Buying bottled water for drinking and cooking', 'Staining in sinks, tubs or laundry', 'A new appliance the manufacturer wants filtered water for'],
    rel: ['water-softeners', 'backflow-prevention', 'service-agreements', 'repiping']
  },
  {
    slug: 'water-softeners', name: 'Water Softeners', short: 'Hardness and scale',
    icon: I.softener, tag: 'Ion exchange',
    lede: 'Hard water quietly shortens the life of every heater, valve and cartridge in the house. Softening is maintenance you do once.',
    intro: [
      'Hardness shows up as scale inside the water heater, on shower glass, and in the seats of every mixing valve you own. It is not a health problem &mdash; it is a cost problem, spread thinly across everything water touches.',
      'We size a softener to the household&rsquo;s actual peak demand and grain load so it regenerates on the right cycle, rather than eating salt to no purpose.'
    ],
    includes: ['Hardness testing and grain-capacity sizing', 'Softener installation with bypass', 'Brine tank setup and regeneration programming', 'Salt-free conditioner options where preferred', 'Existing system service and repair', 'Drain and discharge routed to code'],
    signs: ['Scale on faucets, shower glass and kettles', 'Soap that will not lather properly', 'Laundry coming out stiff or dull', 'Water heaters failing earlier than they should', 'A new tankless unit you want to protect'],
    rel: ['water-filtration', 'tankless-water-heaters', 'water-heaters', 'service-agreements']
  },
  {
    slug: 'commercial-plumbing', name: 'Commercial Plumbing', short: 'Tenants and facilities',
    icon: I.commercial, tag: 'Commercial &amp; multi-unit',
    lede: 'Restaurants, retail, offices and multi-unit residential &mdash; scheduled around your trading hours instead of across them.',
    intro: [
      'Commercial work is judged on downtime more than anything else. A restaurant with a closed kitchen line is losing money by the hour, and a building with a failed riser has a lot of unhappy tenants at once.',
      'We schedule around the hours that matter to you, keep property managers informed as the job moves, and document what was done for your records.'
    ],
    includes: ['Restaurant kitchen and grease waste lines', 'Multi-unit riser and branch work', 'Tenant improvement rough-in and trim', 'Backflow assembly testing and certification', 'Scheduled preventive maintenance', 'After-hours and overnight scheduling'],
    signs: ['Kitchen drains slowing during service', 'Recurring complaints from the same units', 'A tenant improvement needing permitted plumbing', 'Backflow certification coming due', 'A building with no maintenance history on its lines'],
    rel: ['hydro-jetting', 'backflow-prevention', 'service-agreements', 'boiler-repair']
  },
  {
    slug: 'service-agreements', name: 'Service Agreements', short: 'Planned maintenance',
    icon: I.agreement, tag: 'Maintenance plan',
    lede: 'Scheduled maintenance for homes and buildings, so the things that fail predictably get caught on a Tuesday instead of a holiday weekend.',
    intro: [
      'Almost nothing in a plumbing system fails without warning. Heaters silt up, angle stops seize, supply lines age, backflow assemblies come due. All of it is visible in advance if somebody looks.',
      'An agreement is just that looking, on a schedule, with a written record of what was checked and what is coming.'
    ],
    includes: ['Scheduled annual or semi-annual visits', 'Water heater flush and anode inspection', 'Shut-off and angle stop exercise and check', 'Backflow testing scheduled before it lapses', 'Drain line inspection on problem runs', 'Written condition report after every visit'],
    signs: ['A building with no maintenance history', 'Repeated call-outs for the same problem', 'Compliance testing you keep having to chase', 'Property you manage rather than live in', 'Wanting the budget predictable across the year'],
    rel: ['commercial-plumbing', 'backflow-prevention', 'water-heaters', 'drain-cleaning']
  }
];

/* One-line card summaries. The lede is written to be read on the service page
   itself, so its first sentence rarely stands alone in a grid. */
const CARDS = {
  'emergency-plumbing': 'Same-day and after-hours response when water is going where it should not.',
  'drain-cleaning': 'Kitchen, bath, laundry and main lines cleared properly, not just poked through.',
  'hydro-jetting': 'High-pressure cleaning that scrubs grease and root film off the pipe wall.',
  'sewer-line-repair': 'Camera down the line first, then a spot repair or a full lateral replacement.',
  'water-leak-detection': 'Finding the actual source before any drywall or concrete gets opened.',
  'slab-leak-repair': 'Under-slab supply leaks located precisely, then repaired or re-routed.',
  'repiping': 'Whole-house copper or PEX when the old galvanized has run out of road.',
  'water-heaters': 'Tanks repaired, flushed or replaced &mdash; strapped and vented to code.',
  'tankless-water-heaters': 'On-demand hot water, with the gas line sized to actually run it.',
  'boiler-repair': 'Hydronic heat diagnosed as a system rather than swapped part by part.',
  'gas-line-repair': 'Leak testing, repairs and new appliance runs, pressure tested and inspected.',
  'backflow-prevention': 'Annual assembly testing, rebuilds and replacement, filed on time.',
  'toilet-repair': 'Running fills, rocking bowls, wax seals and clean replacements.',
  'shower-installation': 'Valve swaps and full rough-ins, pressure tested before anything closes.',
  'garbage-disposal': 'Jams cleared, units replaced and the drain arrangement corrected.',
  'bathroom-kitchen-remodeling': 'The plumbing half of your remodel, rough-in through trim.',
  'water-filtration': 'Point-of-use and whole-house treatment matched to your actual water.',
  'water-softeners': 'Hardness dealt with before it eats another water heater.',
  'commercial-plumbing': 'Restaurants, retail and multi-unit, scheduled around your trading hours.',
  'service-agreements': 'Planned maintenance, so failures land on a Tuesday and not a holiday.'
};
SERVICES.forEach(s => { s.card = CARDS[s.slug] || s.short; });

/* GEO fields per service (geo-rewrite skill). Plain text only: straight
   apostrophes, no HTML, no entities; the templates escape it.
     answer  two sentences, 60 words or fewer: what the service is, then who
             provides it (name, licence, Hawthorne). Shown as the hero lede
             in place of `lede`; `lede` still feeds the meta description.
     faq     3-6 { q, a }: general explanations of the service, no claim
             about this business beyond AGENTS.md section 1. Rendered as the
             visible FAQ band AND the FAQPage JSON-LD, from this one array.
   Self-check: node .claude/skills/geo-rewrite/scripts/lint-faq.cjs --root . */
const SERVICE_GEO = {
  'emergency-plumbing': {
    answer: "Emergency plumbing is urgent repair of a fault that keeps doing damage, like a burst pipe. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, stops and fixes them across the South Bay.",
    faq: [
      { q: 'What counts as a plumbing emergency?', a: 'A plumbing emergency is a fault that keeps doing damage while you wait. A burst or split supply pipe, sewage coming back up through a tub or floor drain, a water heater leaking from the tank, and water running with no visible source all qualify. A dripping tap or a single slow sink is a nuisance rather than an emergency, and it can usually wait for a scheduled visit.' },
      { q: 'Where is the main water shut-off valve, and how do I close it?', a: 'The main shut-off is usually where the water line enters the building, often near a front hose bib, in a garage, or beside the meter at the street. Most valves close by turning the handle clockwise, or by turning a lever so it sits across the pipe. If the valve is stiff, do not force it with a tool; the valve at the meter can be closed instead.' },
      { q: 'What should I do while waiting for an emergency plumber?', a: 'Once the water is off, move valuables and electrical items away from the wet area and keep clear of standing water near outlets. Open a tap at the lowest point of the house to drain the water left in the pipes. Stop using drains if sewage is backing up. Take photos of the damage for your records, and note where the water first appeared, since that helps the plumber find the cause.' }
    ]
  },
  'drain-cleaning': {
    answer: "Drain cleaning removes clogs and buildup from kitchen, bath, laundry and main drain lines. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, clears blocked drains across the South Bay.",
    faq: [
      { q: 'Why does my drain keep clogging after it has been cleared?', a: 'A drain that blocks again soon after clearing was often only poked through rather than cleaned to its full width, so the rest of the buildup catches new debris. Repeat clogs can also point to a problem in the pipe itself, such as roots at a joint, a sagging section that holds water, or a damaged pipe. A camera inspection shows which of these is the cause.' },
      { q: 'What should not go down a kitchen drain?', a: 'Grease, oil and fat are the main cause of kitchen drain clogs, because they cool and set on the pipe wall. Coffee grounds, eggshells, rice, pasta and fibrous peelings add to the buildup. Wipe greasy pans with a paper towel before washing them, use a sink strainer, and run plenty of water after using a garbage disposal. Wet wipes and paper towels should never be flushed.' },
      { q: 'What happens during a professional drain cleaning?', a: 'The plumber first works out whether the clog is in the branch line serving one fixture or in the main line shared by the whole building. A drain machine then feeds a steel cable with a cutting head through the pipe from the fixture or a cleanout. Once the line flows, the fixture is reconnected and water is run through it to confirm it drains properly. A camera may follow if the line resists.' }
    ]
  },
  'hydro-jetting': {
    answer: "Hydro jetting cleans drain and sewer lines with high-pressure water that scours the pipe wall. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, jets kitchen lines and mains across the South Bay.",
    faq: [
      { q: 'How is hydro jetting different from cabling a drain?', a: 'A cable spins a cutting head through a blockage and opens a channel, which gets water moving again but can leave buildup on the pipe wall. Hydro jetting sends water at high pressure through a nozzle that scours the full circumference of the pipe and flushes the debris downstream. That makes jetting the better fit for grease and root film that keep closing a line.' },
      { q: 'When is hydro jetting worth it?', a: 'Jetting suits lines that block again and again even after cabling, kitchen lines coated in hardened grease, commercial waste lines, and mains with fine roots growing in at the joints. It is less useful for a single soft clog close to a fixture, which a plunger or hand auger can clear. A plumber can look at the history of the line and a camera view before suggesting it.' },
      { q: 'Is hydro jetting safe for older pipes?', a: "It depends on the pipe's condition rather than its age alone. Sound cast iron, clay and plastic lines can usually be jetted with the pressure and nozzle matched to the material. Pipe that is cracked, badly corroded or partly collapsed can be made worse, so a camera inspection normally comes first. If the line is not a good candidate, repair comes before cleaning." }
    ]
  },
  'sewer-line-repair': {
    answer: "Sewer line repair fixes the pipe that carries waste to the public sewer. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, inspects and repairs sewer laterals.",
    faq: [
      { q: 'What are the signs of a damaged sewer line?', a: 'Warning signs include several drains backing up at once, water rising in a tub or shower when a toilet flushes, gurgling from drains, a sewage smell outside the house, and a patch of yard that stays wet or grows greener than the rest. Repeat clogs in the main line are another clue. A camera inspection confirms whether the sewer line is the cause.' },
      { q: 'Can a sewer line be replaced without digging up the whole yard?', a: 'Often, yes. Trenchless methods either pull a new pipe through the path of the old one or line the old pipe from the inside, usually working from small access pits. They are not suitable for every line: a pipe that has collapsed, sags badly or runs at the wrong slope may still need a trench. A camera inspection shows which method fits the line.' },
      { q: 'Should a sewer line be repaired or fully replaced?', a: 'A single defect in an otherwise sound pipe, such as a cracked joint or a root entry point, can often be repaired on its own. When the camera shows damage along much of the line, such as repeated cracks, heavy corrosion or several sags, replacing the whole lateral is usually the sounder choice. Local codes may require a permit for either; ask your plumber.' }
    ]
  },
  'water-leak-detection': {
    answer: "Water leak detection finds hidden leaks in supply pipes, walls and floors before anything is opened. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, locates leaks across the South Bay.",
    faq: [
      { q: 'How can I tell if I have a hidden water leak?', a: "Common signs are a water bill that rises without a change in use, the meter's flow indicator moving while every tap is off, warm spots on a floor, damp or musty smells in a closet, and paint that bubbles or stains that grow. Turning off every fixture and watching the meter is a simple first check that a homeowner can do before calling a plumber." },
      { q: 'How do plumbers find a leak without opening walls?', a: 'Leak detection works by narrowing down. The plumber isolates parts of the system and pressure tests them one at a time to rule out sections of pipe. Acoustic listening equipment then picks up the sound water makes as it escapes a pressurized line, and thermal imaging can show warm or cool patches. The goal is to mark one spot, so only one small opening is needed for the repair.' },
      { q: 'Is a slow hidden leak worth finding if the damage looks small?', a: 'Yes. Water from a slow leak keeps soaking into framing, drywall, flooring or the soil under a slab, and the visible stain usually shows only part of the damage. Over time that can lead to rot, mold and higher water bills. Finding the source early keeps the repair small and gives you a clear record of what was found.' }
    ]
  },
  'slab-leak-repair': {
    answer: "Slab leak repair fixes a water pipe that has failed under a concrete foundation. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, repairs or re-routes these lines across the South Bay.",
    faq: [
      { q: 'What are the signs of a slab leak?', a: 'Typical signs are a warm spot on the floor, the sound of running water when nothing is on, damp carpet or flooring in one area, cracks appearing in flooring, a drop in hot water pressure, and a water bill that rises for no reason. A hot water line leaking under the slab often shows as warmth first. A plumber can confirm it with meter and pressure tests.' },
      { q: 'Should a slab leak be repaired through the floor or re-routed?', a: 'A spot repair opens the floor and slab directly over the leak and fixes that section of pipe. A re-route abandons the leaking line under the slab and runs a new one through the walls or attic instead. Spot repair suits a single failure in otherwise sound pipe; re-routing often makes more sense when the line has started to fail in more than one place.' },
      { q: 'Why do slab leaks happen?', a: 'Copper supply lines under a slab can wear through from the inside because of water chemistry and flow, or from the outside where the pipe rubs against concrete or sits in corrosive soil. Shifting ground and poor original installation can add stress at bends and joints. Once a pinhole appears in a run, other weak points in that same run are often close behind.' }
    ]
  },
  'repiping': {
    answer: "Repiping replaces old or failing water supply pipes with new copper or PEX. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, plans whole-house and partial repipes across the South Bay.",
    faq: [
      { q: 'How do I know if my house needs repiping?', a: 'Signs include low water pressure that gets worse when another tap opens, rusty or discolored water when a tap is first opened, repeated pinhole leaks on the same run, and visible corrosion at exposed pipes. Houses still on original galvanized steel piping are the most common candidates, because galvanized pipe closes up from the inside as it corrodes.' },
      { q: 'Should I choose copper or PEX for a repipe?', a: 'Both are accepted for home water supply. Copper is rigid, long proven and handles heat well, while PEX is flexible plastic tubing that needs fewer fittings and can be routed through walls with smaller openings. The right choice depends on the layout of the house, the local water, and what the building department accepts. A plumber can explain the trade-offs for your home.' },
      { q: 'Can I stay in my home during repiping?', a: 'Usually, yes. A repipe is normally staged so the new lines are run and connected while the old system still works, and the water is shut off only for the switchover at each section. Expect small openings in drywall where pipes are reached, which are patched afterwards. Clearing furniture from walls with plumbing and keeping a path to the work areas helps the job go smoothly.' }
    ]
  },
  'water-heaters': {
    answer: "Water heater service is the repair and replacement of the tank that heats a home's water. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, services gas and electric tanks across the South Bay.",
    faq: [
      { q: 'What are the signs a tank water heater is failing?', a: 'Common warning signs are hot water that runs out sooner than it used to, rumbling or popping while the tank heats, rusty water from the hot taps only, and dampness or rust around the base of the tank. Tank heaters wear out over time, and these symptoms usually build gradually rather than appearing overnight. Water coming from the tank body itself is the clearest sign that the unit needs attention soon.' },
      { q: 'Should a water heater be repaired or replaced?', a: 'It depends on which part has failed. Thermostats, heating elements, gas controls, relief valves and anode rods are separate components that a plumber can usually test and replace, so a heater with one of those faults is often repairable. A tank that leaks from its own body cannot be sealed, and replacement is the normal answer. A plumber can inspect the unit and explain which situation applies before any work is agreed.' },
      { q: 'What does replacing a tank water heater involve?', a: "The old tank is shut off, drained, disconnected and removed. The new one is set in place and connected to the water lines and to its gas or electric supply, and gas units are also connected to a vent. Water heaters in California are braced with seismic straps. Depending on the home's plumbing, the job can also include a drip pan, a drain line for the relief valve and an expansion tank. The heater is then filled and tested." },
      { q: 'Is a permit needed to replace a water heater?', a: 'Local codes may require a permit and an inspection when a water heater is replaced; ask your plumber what applies at your address. Requirements are set by the city or county building department, so they can differ between South Bay cities. A permit inspection generally looks at safety items such as the venting, the earthquake strapping and the relief valve piping. A licensed plumber can tell you whether a permit applies and who arranges it.' },
      { q: 'How should I get ready for a water heater appointment?', a: 'Clear a path to the heater and move stored items away from it so there is room to work. Note what the heater is doing and when, such as how quickly the hot water runs out or where water is showing up. If you can, find the label on the tank, which lists the fuel type and capacity. If the tank is actively leaking, turn off the cold water valve above it and call a plumber.' }
    ]
  },
  'tankless-water-heaters': {
    answer: "A tankless water heater heats water on demand, with no storage tank. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, installs and services them.",
    faq: [
      { q: 'Is a tankless water heater right for my home?', a: 'A tankless unit suits homes that want continuous hot water and the floor space a tank takes up. It needs a gas line large enough for the burner, a proper vent route, and often scale protection where the water is hard. If the existing gas supply or venting cannot support it, a tank heater may be the better choice. A plumber can check those points before recommending one.' },
      { q: 'Why does my tankless water heater run cold during showers?', a: "Common causes are a gas line too small for the unit's burner, scale buildup in the heat exchanger, a dirty inlet filter, or more hot water demand at once than the unit is sized for. Some units also shut down when flow is very low, which can happen at a single tap set to a trickle. A plumber can check gas pressure, flow and error codes to find the cause." },
      { q: 'Does a tankless water heater need maintenance?', a: 'Yes. Minerals in the water build up as scale inside the heat exchanger, which reduces efficiency and can trigger error codes. Flushing the unit with a descaling solution on a regular schedule, cleaning the inlet water filter, and checking the venting and condensate drain keep it working properly. How often it needs flushing depends on the water hardness and how much hot water the home uses.' }
    ]
  },
  'boiler-repair': {
    answer: "Boiler repair and installation covers hydronic heating systems. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, repairs and replaces boilers and their controls.",
    faq: [
      { q: 'Why is one zone of my boiler system cold?', a: 'When the boiler fires but one zone stays cold, the cause is usually in that zone rather than the boiler itself. A zone valve stuck closed, a failed circulator pump, air trapped in the loop, or a thermostat or control fault are the common culprits. Checking system pressure, bleeding air and testing the valve and pump in order usually finds it.' },
      { q: 'What does it mean if the boiler pressure gauge is high or keeps dropping?', a: 'Pressure that climbs too high often points to a failed expansion tank or a fill valve letting in too much water, and it can make the relief valve discharge. Pressure that keeps dropping usually means water is escaping somewhere, through a leak in the piping, a radiator valve or the relief valve. Both are worth having a plumber look at before the system is run hard.' },
      { q: 'Should an old boiler be repaired or replaced?', a: 'Many boiler problems are in parts that can be replaced on their own, such as pumps, valves, igniters, sensors and controls. Replacement becomes the better option when the heat exchanger leaks or is cracked, when parts are no longer available, or when repairs keep coming back. A plumber can test the boiler and the system around it and explain which situation applies.' }
    ]
  },
  'gas-line-repair': {
    answer: "Gas line repair covers fixing leaks in fuel gas piping and running new appliance lines. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, sizes, tests and repairs gas piping across the South Bay.",
    faq: [
      { q: 'What should I do if I smell gas?', a: 'Leave the building with everyone inside, and do not switch lights or appliances on or off, use a phone indoors, or light anything on the way out. From a safe distance outside, call the gas utility or the emergency number. Once the utility has made the site safe, a licensed plumber can find and repair the leak in the gas piping.' },
      { q: 'Can a new gas appliance be added to my existing gas line?', a: 'Sometimes. Each gas line is sized for the total load of the appliances it feeds and the distance it runs. Adding a range, dryer, fire pit or tankless water heater can exceed what the existing pipe carries, which leads to weak flames or appliances that shut down. A plumber can add up the connected load and tell you whether the line needs upsizing.' },
      { q: 'Does gas line work need a permit and inspection?', a: 'Gas piping work commonly requires a permit, and the new or repaired piping is usually pressure tested and inspected before it is put into service. Requirements are set by the local building department, so they vary between cities. A licensed plumber can tell you whether a permit applies to your job and who arranges the inspection.' }
    ]
  },
  'backflow-prevention': {
    answer: "Backflow prevention keeps used water out of the drinking water supply. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, tests and repairs backflow assemblies.",
    faq: [
      { q: 'What is a backflow preventer and why is it required?', a: 'A backflow preventer is a valve assembly that lets water flow only from the public supply into the property, never the other way. It stops water from irrigation systems, boilers, fire lines or commercial equipment being drawn back into the drinking water if pressure in the main drops. Water suppliers require these assemblies where a cross-connection could contaminate the public supply.' },
      { q: 'How often does a backflow assembly need testing?', a: 'Water suppliers set the testing schedule, and they commonly require testable assemblies to be checked annually and after any repair or relocation. The test is done by a certified backflow tester, who checks each check valve and relief valve with a test kit and files the report with the water supplier. Keep the notice and the report together so the next due date is easy to track.' },
      { q: 'What happens if a backflow assembly fails its test?', a: 'A failed test means one of the internal check valves or the relief valve is not sealing as it should. Often the assembly can be rebuilt with a repair kit of new seals, springs and discs, then retested. If the body is damaged or the assembly is too old for parts, it is replaced. The passing test report is then filed with the water supplier.' }
    ]
  },
  'toilet-repair': {
    answer: "Toilet repair and installation fixes running, leaking or rocking toilets. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, repairs and installs toilets.",
    faq: [
      { q: 'Why does my toilet keep running?', a: 'A toilet that refills on its own is usually losing water from the tank into the bowl. The most common cause is a worn or warped flapper that no longer seals, followed by a fill valve set too high so water spills into the overflow tube, or a chain that is too short. These parts are small and can be replaced without removing the toilet.' },
      { q: 'Is a rocking toilet a problem?', a: 'Yes, it is worth fixing soon. When a toilet moves, it can break the wax seal between the toilet and the drain flange, and the leak then runs into the subfloor rather than onto the visible floor. Fixing it usually means lifting the toilet, checking the flange for damage, replacing the seal and resetting the toilet so it sits firm and level.' },
      { q: 'When should a toilet be replaced instead of repaired?', a: 'Replacement makes sense when the bowl or tank is cracked, when the toilet keeps clogging because of its design, or when repeated repairs have not fixed a weak flush. Many owners also replace an older toilet to use less water per flush. Measuring the distance from the wall to the floor bolts helps when choosing a new model that fits the existing drain.' }
    ]
  },
  'shower-installation': {
    answer: "Shower installation is fitting the valve, supply lines, drain and trim for a shower. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, installs shower valves and full rough-ins across the South Bay.",
    faq: [
      { q: 'Why does my shower turn hot or cold when someone flushes a toilet?', a: 'That swing happens when the shower valve does not balance pressure. When a toilet or tap draws cold water, the cold supply to the shower drops and the mix suddenly gets hotter. Pressure-balance and thermostatic valves correct for this automatically. Replacing an older valve with one of these usually fixes the problem, and the work is done from the shower wall.' },
      { q: 'What is the difference between a pressure-balance and a thermostatic shower valve?', a: 'A pressure-balance valve keeps the ratio of hot to cold water steady when supply pressure changes, which prevents sudden temperature swings. A thermostatic valve senses the water temperature itself and holds it at the set point, and it often allows separate control of flow and temperature. Thermostatic valves are a common choice for showers with several outlets, such as body sprays.' },
      { q: 'Can a tub be converted to a walk-in shower?', a: 'Usually, yes. The conversion involves removing the tub, moving or resizing the drain for a shower pan or tiled base, installing a shower valve at the right height, and waterproofing the walls and floor. The drain and valve are tested before the walls are closed. Local codes may require a permit for this work; ask your plumber what applies at your address.' }
    ]
  },
  'garbage-disposal': {
    answer: "A garbage disposal grinds food waste under a kitchen sink. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, installs, repairs and replaces them.",
    faq: [
      { q: 'Why does my garbage disposal hum but not turn?', a: 'A humming disposal that does not spin is usually jammed, with something hard caught between the grinding plate and the housing. With the power switched off at the switch and the breaker, the flywheel can often be freed using the hex key socket on the underside. If it still hums after that, or trips the reset button again and again, the motor may be failing.' },
      { q: 'Can a leaking garbage disposal be repaired?', a: 'It depends on where the leak is. A leak at the sink flange or at the drain or dishwasher connection can often be fixed by resealing or tightening that joint. A leak from the body of the disposal usually means the housing has corroded through, and the unit needs replacing. Running a dry paper towel around each joint helps pinpoint the source.' },
      { q: 'What is involved in replacing a garbage disposal?', a: 'The old unit is disconnected from the power, the drain and any dishwasher hose, then removed from its mounting ring. The new disposal is mounted, often with a new sink flange, and wired or plugged in. The drain arm and trap are checked and redone where the old arrangement was poor, and the unit is run with water to check for leaks.' }
    ]
  },
  'bathroom-kitchen-remodeling': {
    answer: "Bathroom and kitchen remodeling needs new pipes, drains and fixtures. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, does that work from rough-in to trim.",
    faq: [
      { q: 'Can plumbing fixtures be moved during a bathroom or kitchen remodel?', a: 'Usually, yes, but drains are harder to move than supply lines. A drain needs enough slope to the main line and a proper vent, so moving a toilet or shower across a room may mean opening the floor. Supply lines are more flexible. A plumber can check the existing layout before the design is final and explain what each change involves.' },
      { q: 'What is plumbing rough-in in a remodel?', a: 'Rough-in is the stage where new supply and drain lines are run inside the open walls and floors, with valves and drain fittings set at the right heights for the planned fixtures. It is usually inspected before the walls are closed. Trim-out comes later, after tile and cabinets, when the faucets, toilets and other fixtures are installed and tested.' },
      { q: 'Does a kitchen remodel need a plumbing permit?', a: 'Local codes may require a permit when plumbing is added, moved or replaced, rather than simply swapping a faucet in the same place. Requirements are set by the city or county building department, so they vary. Inspections usually happen at rough-in and at the end. Ask your plumber or general contractor whether a permit applies to your remodel and who arranges it.' }
    ]
  },
  'water-filtration': {
    answer: "Water filtration treats the water at a tap or for a whole house to reduce taste, sediment or contaminants. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, installs filtration systems across the South Bay.",
    faq: [
      { q: 'Which water filtration system do I need?', a: "It depends on what is in the water. Carbon filters reduce chlorine taste and odor, sediment filters catch sand and rust, and reverse osmosis removes a broader set of dissolved contaminants for drinking water. Your water supplier's annual quality report and a test at the tap show what is present, so a system can be matched to it rather than chosen from a catalog." },
      { q: 'What is the difference between an under-sink filter and a whole-house filter?', a: 'An under-sink system treats water at one tap, usually the kitchen, for drinking and cooking, and often uses reverse osmosis or carbon cartridges. A whole-house system sits on the main line and treats all the water entering the home, which helps with sediment or chlorine at every fixture. Some homes use both, with whole-house filtration for general use and an under-sink unit for drinking water.' },
      { q: 'How often should filter cartridges be changed?', a: 'Cartridges are changed on the schedule the manufacturer sets for each stage, adjusted for how much water the household uses and what is in it. A drop in flow, a returning taste or odor, or a filter that looks dark with sediment are signs a change is due. Keeping a written record of change dates makes it easier to stay on schedule.' }
    ]
  },
  'water-softeners': {
    answer: "A water softener removes the minerals that make water hard and leave scale in pipes and heaters. Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, sizes and installs softeners across the South Bay.",
    faq: [
      { q: 'How do I know if I have hard water?', a: "Hard water leaves white scale on faucets, shower glass and kettles, makes soap lather poorly, and can leave laundry feeling stiff. Over time, scale also builds up inside water heaters and valves. A hardness test at the tap measures the minerals present, and your water supplier's quality report lists the typical hardness of the supply." },
      { q: 'What is the difference between a water softener and a salt-free conditioner?', a: 'A traditional water softener uses ion exchange, swapping hardness minerals for sodium or potassium as water passes through resin, and it regenerates using salt from a brine tank. A salt-free conditioner does not remove the minerals; it changes how they behave so they are less likely to form scale. Softeners reduce hardness itself, while conditioners mainly reduce scale buildup.' },
      { q: 'Does a water softener need maintenance?', a: "Yes, though not much. The brine tank needs salt topped up regularly, and the salt level should be checked so it does not form a hard crust, called a salt bridge. The control settings should match the household's water use and hardness. Now and then the resin bed or valve needs service, which a plumber can check during a routine visit." }
    ]
  },
  'commercial-plumbing': {
    answer: "Commercial plumbing is plumbing for restaurants, shops and offices. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, works around business hours.",
    faq: [
      { q: 'How is commercial plumbing different from residential plumbing?', a: 'Commercial systems usually serve more people and carry heavier loads, so pipes, water heaters and drains are larger and see more wear. Restaurants have grease waste lines and interceptors, multi-unit buildings have shared risers, and many properties need testable backflow assemblies. Work also has to be planned around business operations, tenants and inspection requirements.' },
      { q: 'How can a restaurant keep its kitchen drains flowing?', a: 'Grease is the main enemy of restaurant drains. Scraping plates before washing, keeping fats and oils out of sinks, and having the grease interceptor pumped on a regular schedule all help. Lines that still slow down can be cleaned by hydro jetting, which removes grease from the pipe wall. Planned maintenance is easier to schedule than a blocked line during service.' },
      { q: 'Does a tenant improvement need permitted plumbing work?', a: 'Often, yes. When a tenant improvement adds or moves sinks, restrooms, floor drains or kitchen equipment, local codes may require a permit and inspections at rough-in and completion. The building owner or property manager may also have requirements for contractors working on site. A licensed plumber can explain what applies to the space and coordinate the plumbing with the other trades.' }
    ]
  },
  'service-agreements': {
    answer: "A plumbing service agreement is a plan of scheduled maintenance visits. Nassim's Plumbing LLC, a licensed Hawthorne, CA plumber, offers them for homes and buildings.",
    faq: [
      { q: 'What does a plumbing maintenance plan usually include?', a: 'A typical plan covers a scheduled inspection of the water heater, with a flush and anode check, exercising shut-off and angle stop valves, checking supply lines and visible pipes for wear, testing water pressure, and inspecting drains that have caused trouble before. For commercial properties it often includes keeping backflow testing on schedule. A written report records what was checked and what needs attention.' },
      { q: 'Who benefits most from a service agreement?', a: 'Agreements suit property managers and landlords who look after buildings they do not live in, businesses where unplanned downtime is disruptive, and owners of houses with ageing plumbing. They also help anyone who has compliance testing to track, such as backflow assemblies. The main benefit is finding worn parts during a planned visit instead of after they fail.' },
      { q: 'Is preventive plumbing maintenance worth it for a home?', a: 'For many homes it is. Most plumbing parts wear gradually, and the signs, such as sediment in a water heater, a valve that will not close, or a supply hose starting to bulge, are visible to someone who looks for them. Catching those during a planned visit is usually simpler than dealing with the same failure as an emergency.' }
    ]
  }
};
SERVICES.forEach(s => { Object.assign(s, SERVICE_GEO[s.slug] || {}); });

const BY_SLUG = Object.fromEntries(SERVICES.map(s => [s.slug, s]));

/* ---------------------------------------------------------------- chrome */

const PHONE_SVG = `<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>`;
const SMS_SVG   = `<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3 1-5a8 8 0 1 1 17-6Z"/></svg>`;
const CAL_SVG   = `<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`;

/* ##### SECTION: CHROME / UTILITY TOP BAR ##### */
function topbar(){
  return `<div class="topbar">
  <a href="tel:${BIZ.tel}">${PHONE_SVG} Emergency service: ${BIZ.phone}</a>
  <div class="tb-right">
    <span class="tb-note">Serving the South Bay &middot; CA Lic. ${BIZ.lic}</span>
    <a href="sms:${BIZ.tel}">${SMS_SVG} Text us</a>
  </div>
</div>`;
}

function nav(depth){
  const up = depth ? '../' : '';
  return `<header class="nav" id="nav">
  <a class="brand" href="${up}index.html" aria-label="${BIZ.name} home">
    <span class="brand-chip"><img src="${up}assets/mark.png" alt="${BIZ.name}"></span>
    <span class="brand-name">
      <b>${BIZ.name}</b>
      <span>South Bay, CA</span>
    </span>
  </a>
  <nav class="nav-links" id="navLinks">
    <a href="${up}services/index.html">Services</a>
    <a href="${up}areas/index.html">Areas</a>
    <a href="${up}index.html#process">Process</a>
    <a href="${up}index.html#area">Service Area</a>
    <a href="${up}index.html#contact">Contact</a>
  </nav>
  <div class="nav-actions">
    <a class="nav-call" href="tel:${BIZ.tel}">
      ${PHONE_SVG}
      <span>${BIZ.phone}</span>
    </a>
    <button class="nav-book" type="button" data-book>Book online</button>
    <button class="nav-burger" id="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i><i></i></button>
  </div>
</header>`;
}

/* ##### SECTION: CHROME / MOBILE STICKY ACTION BAR ##### */
function stickyBar(){
  return `<nav class="sticky-bar" aria-label="Quick actions">
  <button class="primary" type="button" data-book>${CAL_SVG}<span>Book</span></button>
  <a href="tel:${BIZ.tel}">${PHONE_SVG}<span>Call</span></a>
  <a href="sms:${BIZ.tel}">${SMS_SVG}<span>Text</span></a>
</nav>`;
}

/* ##### SECTION: CHROME / SCRIPTS ##### */
function scripts(depth){
  const up = depth ? '../' : '';
  return `<script>
/* These are safe to leave on. On a host without the functions (GitHub
   Pages, or a plain file:// open) every call simply fails and the page
   falls back on its own: booking composes a prefilled SMS, and the
   assistant runs its built-in offline mode. Nothing to toggle. */
window.NP = {
  phone: '${BIZ.phone}',
  tel: '${BIZ.tel}',
  markSrc: '${up}assets/mark.png',
  bookEndpoint: '/api/lead',
  chatEndpoint: '/api/chat',
  escalateEndpoint: '/api/escalate',
  messagesEndpoint: '/api/messages'
};
</script>
<script src="${up}assets/site.js"></script>
<script src="${up}assets/booking.js"></script>
<script src="${up}assets/chat.js"></script>`;
}

function footer(depth){
  const up = depth ? '../' : '';
  const svcLinks = SERVICES.map(s =>
    `<li><a href="${up}services/${s.slug}.html">${s.name}</a></li>`).join('\n          ');

  return `<!-- ##### SECTION: MARKUP / FOOTER ##### -->
<footer class="foot-tg" id="contact">
  <div class="wrap">
    <div class="foot-cols">

      <div data-rev>
        <h3>About us</h3>
        <div class="foot-brand-card"><img src="${up}assets/logo.png" alt="${BIZ.legal}"></div>
        <p>${BIZ.legal} is a licensed plumbing contractor serving homes and businesses across the South Bay. Quality work, honest service &mdash; and a flat number before the wrench comes out.</p>
        <p>Residential and light commercial, from a single angle stop to a full repipe. Licensed with the California State License Board and insured.</p>
        <div class="foot-badges">
          <span>CA Lic. ${BIZ.lic}</span><span>Licensed</span><span>Insured</span>
        </div>
        <div class="foot-mini">
          <a href="${up}services/index.html">All services</a>
          <a href="${up}areas/index.html">Areas</a>
          <a href="${up}index.html#area">Service area</a>
          <a href="${up}index.html#process">Our process</a>
        </div>
      </div>

      <div data-rev>
        <h3>Services</h3>
        <ul class="foot-service-links">
          ${svcLinks}
        </ul>
      </div>

      <div data-rev>
        <h3>Contact us</h3>
        <address>
          ${BIZ.legal}<br>
          <a href="${BIZ.maps}" target="_blank" rel="noopener">${BIZ.addr1}<br>${BIZ.addr2}</a><br>
          Phone: <a href="tel:${BIZ.tel}">${BIZ.phone}</a><br>
          Text: <a href="sms:${BIZ.tel}">${BIZ.phone}</a><br>
          Email: <a href="mailto:${BIZ.email}">${BIZ.email}</a>
        </address>
        <h3>Hours</h3>
        <ul>
          <li>Open 24 hours, every day</li>
          <li>Scheduled work &mdash; by appointment</li>
          <li>Emergency line &mdash; call anytime</li>
        </ul>
        <div class="foot-social">
          <a href="tel:${BIZ.tel}" aria-label="Call us"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg></a>
          <a href="sms:${BIZ.tel}" aria-label="Text us"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3 1-5a8 8 0 1 1 17-6Z"/></svg></a>
          <a href="${BIZ.maps}" target="_blank" rel="noopener" aria-label="Find us on the map"><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg></a>
        </div>
      </div>

      <div data-rev>
        <h3>Service area</h3>
        <div class="foot-map">
          <canvas data-map></canvas>
          <div class="map-pin"><i></i><b>South Bay</b></div>
        </div>
        <h3>Licensing</h3>
        <div class="foot-kv">
          <b>CSLB Lic.</b><span>${BIZ.lic}</span>
          <b>Status</b><span>Licensed &amp; insured</span>
          <b>Region</b><span>South Bay, Los Angeles County</span>
        </div>
      </div>

    </div>

    <div class="foot-bottom">
      <span>&copy; <span data-year>2026</span> ${BIZ.legal}. All rights reserved.</span>
      <span class="lic"><i></i> CA Lic. No ${BIZ.lic} &middot; Quality Work. Honest Service.</span>
      ${lastUpdated()}
    </div>
  </div>
</footer>`;
}

/* The hero "picture": one clean SVG plate, service glyph blown up inside it. */
function plate(svc){
  return `<div class="plate" data-rev>
          <svg viewBox="0 0 400 300" role="img" aria-label="${svc.name.replace(/&amp;/g,'and')} illustration">
            <defs>
              <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#7a58e8" stop-opacity=".55"/>
                <stop offset="1" stop-color="#3fe0d0" stop-opacity=".55"/>
              </linearGradient>
              <radialGradient id="pgl" cx="50%" cy="42%" r="52%">
                <stop offset="0" stop-color="#3fe0d0" stop-opacity=".30"/>
                <stop offset="1" stop-color="#3fe0d0" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="pdrop" cx="38%" cy="34%" r="66%">
                <stop offset="0" stop-color="#ffe3a8"/>
                <stop offset="1" stop-color="#ffb02e"/>
              </radialGradient>
            </defs>

            <!-- isometric ground grid -->
            <g stroke="#3fe0d0" stroke-opacity=".10" stroke-width="1">
              ${Array.from({length:13},(_,i)=>`<path d="M${-120+i*44} 300 L${120+i*44} 0"/>`).join('')}
              ${Array.from({length:13},(_,i)=>`<path d="M${520-i*44} 300 L${280-i*44} 0"/>`).join('')}
            </g>

            <ellipse cx="200" cy="150" rx="180" ry="140" fill="url(#pgl)"/>

            <!-- the service glyph, scaled up from the 48-unit icon grid -->
            <g transform="translate(200 150) scale(3.42) translate(-24 -24)"
               fill="none" stroke="url(#pg)" stroke-width="1.5"
               stroke-linecap="round" stroke-linejoin="round">
              ${svc.icon}
            </g>
            <g transform="translate(200 150) scale(3.42) translate(-24 -24)"
               fill="none" stroke="#dceeff" stroke-opacity=".85" stroke-width="1.05"
               stroke-linecap="round" stroke-linejoin="round">
              ${svc.icon}
            </g>

            <!-- droplet accent -->
            <circle cx="316" cy="72" r="9" fill="url(#pdrop)"/>
            <circle cx="316" cy="72" r="26" fill="#ffb02e" opacity=".13"/>
            <circle cx="316" cy="72" r="44" fill="#ffb02e" opacity=".06"/>
          </svg>
          <span class="plate-tag">${svc.tag}</span>
        </div>`;
}

/* ---------------------------------------------------------------- head / tail */
/* The one <head> every generated page uses, plus the top bar and nav that
   open <body>. Anything that belongs in every head (canonical, og:url,
   og:image, ...) is added here, once.
     o.depth   0 for a root page, 1 for a page one folder down
     o.path    the page's path from the repo root, as the site links to it
               (for example 'services/drain-cleaning.html')
     o.title   the whole <title> text
     o.desc    meta description
     o.og      optional { title, desc } for og:title / og:description;
               defaults to o.title / o.desc
     o.jsonld  optional array of plain objects, one JSON-LD script each */
function pageUrl(p){
  return SITE_URL + '/' + (p === 'index.html' ? '' : p);
}
function head(o){
  const up = o.depth ? '../' : '';
  const ogt = o.og || { title: o.title, desc: o.desc };
  const canonical = SITE_URL ? `<link rel="canonical" href="${pageUrl(o.path)}">
` : '';
  const og = `<meta property="og:title" content="${ogt.title}">
<meta property="og:description" content="${ogt.desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE_URL}/${OG_IMAGE}">
${SITE_URL ? `<meta property="og:url" content="${pageUrl(o.path)}">
` : ''}`;
  const jsonld = (o.jsonld || []).map(j => `<script type="application/ld+json">
${JSON.stringify(j, null, 2).replace(/</g, '\\u003c')}
</script>
`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<!-- ##### SECTION: HEAD / SEO ##### -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${o.title}</title>
<meta name="description" content="${o.desc}">
${canonical}<meta name="theme-color" content="#050d1c">
<link rel="icon" href="${up}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${up}assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="${up}assets/favicon-192.png">
<link rel="apple-touch-icon" href="${up}assets/apple-touch-icon.png">
${og}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}assets/site.css">
<link rel="stylesheet" href="${up}assets/ui.css">
${jsonld}<!-- ##### SECTION: ANALYTICS #####
     Vercel Web Analytics and Speed Insights. Served from this domain so
     blocklists that catch cdn.vercel-insights.com do not skew the numbers.
     Cookieless: no cross-site identifier, nothing to consent to. -->
<script defer src="/_vercel/insights/script.js"></script>
<script>window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};</script>
<script defer src="/_vercel/speed-insights/script.js"></script>
</head>
<body>

${topbar()}

${nav(o.depth)}
`;
}

/* Closes <main> and writes the footer, sticky bar and scripts. */
function tail(depth){
  return `</main>

${footer(depth)}

${stickyBar()}

${scripts(depth)}
</body>
</html>
`;
}

/* Service JSON-LD for one service page. Describes only what the page shows. */
function serviceSchema(plain){
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: plain,
    provider: {
      '@type': 'Plumber',
      name: BIZ.legal.replace(/&rsquo;/g, "'"),
      telephone: BIZ.tel,
      address: {
        '@type': 'PostalAddress',
        streetAddress: BIZ.addr1,
        addressLocality: 'Hawthorne',
        addressRegion: 'CA',
        postalCode: '90250',
        addressCountry: 'US'
      }
    },
    areaServed: 'South Bay, Los Angeles County, CA'
  };
}

/* FAQ: the visible section and the FAQPage JSON-LD are both built from the
   entry's one `faq` array ({ q, a } in plain text), so they cannot diverge.
   The section is the LAST band inside <main>: geo-audit reads an answer as
   all the text up to the next question or <h2>, so nothing may follow it.
   `band` is the band class that keeps the bands alternating on that page. */
function faqSection(entry, heading, band){
  if (!entry.faq || !entry.faq.length) return '';
  return `
<!-- ##### SECTION: MARKUP / FAQ ##### -->
<div class="${band}">
<section class="sec" id="faq">
  <div class="wrap">
    <div class="prose" data-rev>
      <div class="eyebrow">Questions</div>
      <h2>${heading}</h2>
      ${entry.faq.map(x => `<h3>${esc(x.q)}</h3>\n      <p>${esc(x.a)}</p>`).join('\n      ')}
    </div>
  </div>
</section>
</div>`;
}
function faqSchema(entry){
  if (!entry.faq || !entry.faq.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entry.faq.map(x => ({
      '@type': 'Question',
      name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: x.a }
    }))
  };
}

/* One .idx grid card. The heading level depends on where the grid sits:
   h3 under a section h2 (home page), h2 where the grid follows the page h1
   (services index, areas index). Both levels share one CSS rule. */
function card(href, icon, title, text, go, level){
  return `<a class="idx" href="${href}">
        <svg class="ico" viewBox="0 0 48 48">${icon}</svg>
        <${level}>${title}</${level}>
        <p>${text}</p>
        <span class="go">${go}</span>
      </a>`;
}

/* ---------------------------------------------------------------- page */
function servicePage(svc){
  const plain = svc.name.replace(/&amp;/g, '&').replace(/&rsquo;/g, "'");
  const rel = svc.rel.map(sl => BY_SLUG[sl]).filter(Boolean);

  return `${head({
    depth: 1,
    path: `services/${svc.slug}.html`,
    title: `${svc.title || plain + ' in the South Bay, CA'} | ${BIZ.name}`,
    desc: svc.lede.replace(/&mdash;/g,'-').replace(/&rsquo;/g,"'").replace(/"/g,'').slice(0,155),
    og: {
      title: `${plain} | ${BIZ.name}`,
      desc: `${svc.short} - across the South Bay, Los Angeles County. CA Lic. No ${BIZ.lic}.`
    },
    jsonld: [serviceSchema(plain), faqSchema(svc)].filter(Boolean)
  })}
<main>
<!-- ##### SECTION: MARKUP / SERVICE HERO ##### -->
<section class="svc-hero">
  <div class="wrap">
    <div class="svc-hero-grid">
      <div data-rev>
        <div class="crumbs">
          <a href="../index.html">Home</a><span>/</span>
          <a href="index.html">Services</a><span>/</span>
          ${plain}
        </div>
        <h1>${svc.name}</h1>
        <p class="lede">${svc.answer ? esc(svc.answer) : svc.lede}</p>
        <div class="cta">
          <button class="btn btn-solid" type="button" data-book="${plain.replace(/"/g,'')}">Schedule service</button>
          <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
        </div>
      </div>
      ${plate(svc)}
    </div>
  </div>
</section>

<!-- ##### SECTION: MARKUP / SERVICE CTA BAND ##### -->
<div class="svc-band">
  <div class="wrap">
    <h2>${plain} in the South Bay</h2>
    <div class="row">
      <button class="btn btn-solid" type="button" data-book="${plain.replace(/"/g,'')}">Book online</button>
      <a class="btn btn-ghost" href="tel:${BIZ.tel}">${BIZ.phone}</a>
      <button class="btn btn-ghost" type="button" data-chat>Ask a question</button>
    </div>
  </div>
</div>

<!-- ##### SECTION: MARKUP / DETAIL ##### -->
<div class="band">
<section class="sec" id="included">
  <div class="wrap">
    <div class="two-col">
      <div class="prose" data-rev>
        <div class="eyebrow">The work</div>
        <h2>How we approach it</h2>
        ${svc.intro.map(p => `<p>${p}</p>`).join('\n        ')}
      </div>
      <div data-rev>
        <h3 style="font-family:var(--serif);font-size:20px;color:var(--white);margin:0 0 20px">What the job covers</h3>
        <ul class="ticks">
          ${svc.includes.map(x => `<li>${x}</li>`).join('\n          ')}
        </ul>
      </div>
    </div>
  </div>
</section>
</div>

<!-- ##### SECTION: MARKUP / SIGNS + CALLOUT ##### -->
<div class="band band-navy">
<section class="sec">
  <div class="wrap">
    <div class="two-col">
      <div data-rev>
        <div class="eyebrow">Worth a call</div>
        <h2 style="font-size:clamp(26px,3.1vw,40px);margin-bottom:26px">Signs you are looking at this job</h2>
        <ul class="ticks">
          ${svc.signs.map(x => `<li>${x}</li>`).join('\n          ')}
        </ul>
      </div>
      <div class="callout" data-rev>
        <h3>Not sure which one it is?</h3>
        <p>Describe it however it comes out &mdash; the noise, the smell, where the water is. We ask the few questions that narrow it down and tell you whether it needs someone today or whether it can wait until the week.</p>
        <p style="margin-top:14px">No trip charge for a quote inside the service area, and a flat number before any work starts.</p>
        <a class="btn" href="tel:${BIZ.tel}">
          <span class="dot"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>
          Call ${BIZ.phone}
        </a>
      </div>
    </div>
  </div>
</section>
</div>

<!-- ##### SECTION: MARKUP / PROCESS ##### -->
<div class="band">
<section class="sec">
  <div class="wrap">
    <div class="eyebrow" data-rev>How the visit goes</div>
    <div class="steps" data-rev style="margin-top:34px">
      <div class="step"><b>01</b><h3>You call</h3><p>Tell us what it is doing. We ask what narrows it down and give you a window we can actually keep.</p></div>
      <div class="step"><b>02</b><h3>We diagnose</h3><p>On site, with the right instruments. You see what we see before anything gets opened up.</p></div>
      <div class="step"><b>03</b><h3>Flat quote</h3><p>One number, written down. If something turns up behind the wall we stop and re-quote rather than run the meter.</p></div>
      <div class="step"><b>04</b><h3>Clean finish</h3><p>Tested, walked through with you, and the work area left the way you handed it over.</p></div>
    </div>
  </div>
</section>
</div>

<!-- ##### SECTION: MARKUP / RELATED ##### -->
<div class="band band-navy">
<section class="sec">
  <div class="wrap">
    <div class="eyebrow" data-rev>Related work</div>
    <div class="rel-grid" data-rev style="margin-top:30px">
      ${rel.map(r => `<a class="rel" href="${r.slug}.html"><b>${r.name}</b><span>${r.short}</span></a>`).join('\n      ')}
    </div>
    <div style="margin-top:34px" data-rev>
      <a class="btn" href="index.html">
        <span class="dot"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>
        See every service
      </a>
    </div>
    <div class="eyebrow" data-rev style="margin-top:clamp(38px,5vw,64px)">Areas we cover</div>
    <ul class="area-list" data-rev style="margin-top:26px">
      ${CITIES.map(c => `<li><a href="../areas/${c.slug}.html">${svc.name} in ${c.name}</a></li>`).join('\n      ')}
    </ul>
  </div>
</section>
</div>

<!-- ##### SECTION: MARKUP / CTA ##### -->
<div class="band">
<section class="cta-band">
  <div class="wrap" data-rev>
    <div class="eyebrow" style="justify-content:center">Ready when you are</div>
    <h2>Let&rsquo;s get it flowing again.</h2>
    <p>Tell us what it is doing and we will tell you what it takes. No trip charge for a quote in the service area.</p>
    <div class="cta-row">
      <button class="btn btn-solid" type="button" data-book>Book a visit</button>
      <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
      <a class="btn btn-ghost" href="sms:${BIZ.tel}">Text us</a>
    </div>
  </div>
</section>
</div>${faqSection(svc, `${svc.name}: common questions`, 'band band-navy')}
${tail(1)}`;
}

/* ---------------------------------------------------------------- index */
function indexPage(){
  return `${head({
    depth: 1,
    path: 'services/index.html',
    title: `Plumbing Services in the South Bay, CA | ${BIZ.name}`,
    desc: `Every plumbing service we offer across the South Bay - drains, sewers, water heaters, repipes, gas lines, leak detection and more. CA Lic. No ${BIZ.lic}.`
  })}
<main>
<section class="svc-hero">
  <div class="wrap">
    <div data-rev style="max-width:62ch">
      <div class="crumbs"><a href="../index.html">Home</a><span>/</span> Services</div>
      <h1>Everything we do,<br>in one place.</h1>
      <p class="lede">${BIZ.legal}, a licensed plumber in Hawthorne, CA (CA Lic. No ${BIZ.lic}), does residential and light commercial plumbing across the South Bay, from Torrance and Inglewood to El Segundo, Gardena and the beach cities. Pick the service that sounds like your problem, or call and describe it.</p>
      <div class="cta">
        <button class="btn btn-solid" type="button" data-book>Book a visit</button>
        <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
        <a class="btn btn-ghost" href="../index.html#area">Service area</a>
      </div>
    </div>
  </div>
</section>

<div class="band">
<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="idx-grid" data-rev>
      ${SERVICES.map(s => card(`${s.slug}.html`, s.icon, s.name, s.card, 'Read more', 'h2')).join('\n      ')}
    </div>
  </div>
</section>
</div>

<div class="band band-navy">
<section class="cta-band">
  <div class="wrap" data-rev>
    <div class="eyebrow" style="justify-content:center">Ready when you are</div>
    <h2>Not sure which one you need?</h2>
    <p>That is a normal place to start. Call and describe what it is doing &mdash; we will tell you what it is and what it takes.</p>
    <div class="cta-row">
      <button class="btn btn-solid" type="button" data-book>Book a visit</button>
      <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
      <a class="btn btn-ghost" href="sms:${BIZ.tel}">Text us</a>
    </div>
  </div>
</section>
</div>
${tail(1)}`;
}

/* ---------------------------------------------------------------- cities */
/* One entry per city in AGENTS.md section 2, in site order. Copy rules:
   .claude/skills/site-update/SKILL.md, "City copy rules". Every sentence here
   explains plumbing in general terms. Nothing here is a fact about the city.
   Hand-written fields: name, lead, topic, desc, h2, body, side (and home:true
   on Hawthorne only). Block types for body / side:
   {p}, {h}, {ticks:[...]}, {qa:[[q,a],...]}.
   Later phases add per-city fields (FAQ, dates) to these entries and render
   them in cityPage(); head tags for every page go in head(). */
const CITIES = [
  {
    name: 'Torrance',
    lead: 'emergency-plumbing',
    topic: 'plumbing emergencies',
    desc: 'Plumber for Torrance, CA. What counts as a plumbing emergency and the first steps before help arrives. Nassim&rsquo;s Plumbing LLC, CA Lic. No 1155035.',
    h2: 'What to do in a plumbing emergency',
    body: [
      { p: 'A plumbing emergency is any fault that keeps doing damage while you wait. A supply pipe that has split, a drain that is sending waste back into the house and a water heater leaking from the tank all fit that description. A dripping tap or a slow sink does not, however annoying it is.' },
      { h: 'First steps before anyone arrives' },
      { ticks: [
        'Close the main shut-off valve. It is usually where the water line enters the building or beside the meter.',
        'If the leak is at one fixture, the small valve underneath or behind it will isolate that fixture alone.',
        'Switch off a leaking water heater at its gas control or its breaker, then close the cold inlet valve on top.',
        'Stop using every drain in the house if waste is coming back up through a tub, shower or floor drain.',
        'Move what you can out of the wet area and keep clear of standing water near outlets or appliances.'
      ] },
      { p: 'Once the water is off, the damage stops growing. Everything after that is diagnosis and repair, and it can be done with a clear head.' }
    ],
    side: [
      { h: 'How to describe it on the phone' },
      { p: 'Three details help most: where the water is showing, whether it stops when the main valve is closed, and whether it is clean water or waste. Those answers separate a supply problem from a drain problem, and the two are fixed in different ways.' },
      { qa: [
        ['What if the shut-off valve will not turn?', 'Do not force it with a tool, because an old valve can snap. The valve at the meter can be closed instead, and that stops flow to the whole property.'],
        ['Is a smell of gas a plumbing emergency?', 'It is an emergency of a different kind. Leave the building first, avoid switches and flames on the way out, and call the gas utility or the emergency number from outside.']
      ] }
    ]
  },
  {
    name: 'Inglewood',
    lead: 'drain-cleaning',
    topic: 'clogged drains',
    desc: 'Plumber for Inglewood, CA. Why drains clog, what one slow fixture or several tells you, and how a line is properly cleared. Nassim&rsquo;s Plumbing LLC.',
    h2: 'Why drains clog, and how they are cleared',
    body: [
      { p: 'A drain clogs when something narrows the pipe faster than flowing water can carry it away. In a kitchen line that is usually grease that cooled and set on the pipe wall. In a bathroom it is hair bound up with soap. In a main line it can be roots, a sagging section of pipe or an object that should never have been flushed.' },
      { qa: [
        ['One slow fixture or several?', 'A single slow sink points to the branch line serving that sink. Several fixtures backing up together, especially on the lowest floor, point to the main line they all share.'],
        ['Do chemical drain openers help?', 'They can burn a path through a soft blockage, but they leave the rest of it on the pipe wall. They are also hard on older pipe and unsafe for whoever opens the trap next.']
      ] },
      { p: 'Gurgling is worth noticing too. When a drain pulls air through a nearby trap, the line is partly blocked or the vent that should supply that air is.' }
    ],
    side: [
      { h: 'The tools, from light to heavy' },
      { ticks: [
        'A plunger moves a soft blockage sitting close to the fixture.',
        'A hand auger reaches through the trap and a short way into the branch line.',
        'A drain machine spins a steel cable with a cutting head through the full run of pipe.',
        'A camera goes down the line when the same drain keeps blocking, to see what the cable keeps hitting.'
      ] },
      { p: 'Clearing a drain properly means restoring the full width of the pipe, not punching a hole through the middle of the blockage. A line that was only poked open tends to close again quickly.' }
    ]
  },
  {
    name: 'Gardena',
    lead: 'hydro-jetting',
    topic: 'hydro jetting',
    desc: 'Plumber for Gardena, CA. What hydro jetting does inside a drain line, where it helps and what it cannot fix. Nassim&rsquo;s Plumbing LLC, CA Lic. No 1155035.',
    h2: 'What hydro jetting does inside a pipe',
    body: [
      { p: 'Hydro jetting cleans a drain or sewer line with water under high pressure. A hose with a nozzle on the end is fed into the pipe through a cleanout. Jets facing backwards pull the hose along and scour the pipe wall, while a jet facing forwards breaks up whatever is ahead.' },
      { p: 'The difference from a cable is what gets left behind. A cable cuts a channel through a blockage. Jetting strips the buildup off the full circumference of the pipe and flushes it downstream.' },
      { h: 'Where it earns its place' },
      { ticks: [
        'Kitchen lines coated in grease that has hardened over time.',
        'Main lines with fine roots growing in at the joints.',
        'Lines carrying scale, sand or sludge that a cable passes straight through.',
        'Drains that have been cabled more than once and blocked again each time.'
      ] }
    ],
    side: [
      { qa: [
        ['Is a camera inspection needed first?', 'It is the sensible order. The camera shows whether the pipe is sound enough to be jetted and what the nozzle will meet. A line that is cracked or collapsed needs repair, not cleaning.'],
        ['Can jetting damage a pipe?', 'Pressure and nozzle are chosen to suit the pipe material and its condition. On a sound line the water removes the deposit and leaves the pipe alone. On a broken line the right call is to stop.']
      ] },
      { h: 'What jetting cannot do' },
      { p: 'Jetting cleans. It does not mend. A belly where the pipe has sunk, a joint that has shifted or a section that has caved in will still be there afterwards, and the camera run after cleaning is what shows it.' }
    ]
  },
  {
    name: 'El Segundo',
    lead: 'sewer-line-repair',
    topic: 'sewer line problems',
    desc: 'Plumber for El Segundo, CA. How a sewer line fails, how a camera finds the fault, and the repair and replacement options. Nassim&rsquo;s Plumbing LLC.',
    h2: 'How a sewer line fails, and how it is put right',
    body: [
      { p: 'The sewer lateral is the single pipe that carries everything from a building out to the public main. Every drain in the house ends up in it, so a problem there shows at more than one fixture at once.' },
      { h: 'Looking before digging' },
      { p: 'A camera is pushed down the line from a cleanout and records the inside of the pipe along its length. It shows whether the trouble is roots at a joint, a crack, a low spot holding water or a section that has collapsed. A locator above ground then marks where that spot is and how deep.' },
      { h: 'Repair or replace' },
      { p: 'A single defect in an otherwise sound pipe can be dug up and replaced on its own. When damage runs along the line, replacing the whole lateral is usually the sounder choice. Trenchless methods pull a new pipe through the path of the old one, or line the old pipe from inside, and they leave most of the ground undisturbed.' }
    ],
    side: [
      { h: 'Signs that point at the main line' },
      { ticks: [
        'Several drains slowing down or backing up together.',
        'Waste rising in a tub or shower when a toilet is flushed.',
        'A toilet that bubbles when the washing machine drains.',
        'A patch of ground that stays wet or greener than the rest for no clear reason.'
      ] },
      { qa: [
        ['Who is responsible for the lateral?', 'In most places the property owner is responsible for the pipe up to its connection with the public main. The local sewer authority can confirm where that line is drawn for a given address.'],
        ['Does a sewer repair need a permit?', 'Work on a lateral commonly does, and the finished job is inspected before it is covered. The permit is part of the job, not an extra.']
      ] }
    ]
  },
  {
    name: 'Lawndale',
    lead: 'water-leak-detection',
    topic: 'hidden water leaks',
    desc: 'Plumber for Lawndale, CA. How a hidden water leak is confirmed at the meter and narrowed to one spot, plus every service from Nassim&rsquo;s Plumbing LLC.',
    h2: 'How a hidden water leak gets found',
    body: [
      { p: 'A hidden leak is one you can measure before you can see it. Water escaping from a pressurized pipe has to go somewhere, and it usually travels along framing or under flooring before it leaves a mark. That is why the stain and the break are often in different places.' },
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
  },
  {
    name: 'Hawthorne',
    home: true,                       /* the shop address is in Hawthorne (confirmed NAP) */
    lead: 'slab-leak-repair',
    topic: 'slab leaks',
    desc: 'Plumber in Hawthorne, CA, where Nassim&rsquo;s Plumbing LLC has its shop. What a slab leak is and the three ways one is repaired. CA Lic. No 1155035.',
    h2: 'What a slab leak is, and the ways it gets fixed',
    body: [
      { p: 'A slab leak is a leak in a water line that runs beneath a concrete floor. In a house built on a slab, the supply pipes are often laid in or under the concrete, so a failed section cannot be seen or reached from above. The water has nowhere obvious to go, and it shows up as warmth, damp or sound instead.' },
      { h: 'What people tend to notice' },
      { ticks: [
        'A patch of floor that feels warm underfoot, when the leak is on the hot side.',
        'The sound of water moving when every tap is closed.',
        'Damp flooring or baseboards with no fixture close by to explain it.',
        'A water meter that keeps registering flow with the whole house shut off.'
      ] },
      { p: 'None of these proves a slab leak on its own. Each one is a reason to have the line pressure tested, which is what settles the question.' }
    ],
    side: [
      { h: 'Three ways it is repaired' },
      { p: 'A spot repair opens the concrete over the break and replaces that section of pipe. It suits a line that is otherwise sound.' },
      { p: 'A re-route abandons the pipe under the floor and runs a new line through the walls or ceiling instead. Nothing is cut out of the slab, and the new pipe stays reachable afterwards.' },
      { p: 'A repipe replaces the supply piping for the whole house. It is the answer when the same line has failed in more than one place and further breaks are likely.' },
      { qa: [
        ['Which repair is right?', 'It depends on the condition of the rest of the pipe, not only on the break. That is why the line is located and tested before a method is chosen.']
      ] }
    ]
  },
  {
    name: 'Manhattan Beach',
    lead: 'repiping',
    topic: 'whole-house repiping',
    desc: 'Plumber for Manhattan Beach, CA. When a house needs repiping, copper against PEX, and how the job runs. Nassim&rsquo;s Plumbing LLC, CA Lic. No 1155035.',
    h2: 'When a house needs new supply pipes',
    body: [
      { p: 'Repiping means replacing the water supply pipes of a building, hot and cold, from where the line comes in to each fixture. It is the answer to pipe that is failing as a whole. A single leak calls for a repair. Leaks that keep appearing in different places call for a different conversation.' },
      { qa: [
        ['What tells you the pipe itself is worn out?', 'Low pressure at several fixtures, water that runs discolored after sitting, and pinhole leaks at more than one spot. Each of those suggests the pipe wall is corroding or closing up from the inside.'],
        ['Copper or PEX?', 'Copper is rigid, long proven and tolerant of heat and sunlight. PEX is flexible tubing that bends round corners, needs fewer joints and goes in through smaller openings. Both are widely used for supply lines, and the layout of the house often decides between them.']
      ] },
      { h: 'How the job runs' },
      { p: 'New lines are routed through walls, ceilings or the attic, with small openings cut where access is needed. The old pipe is taken out of service and usually left in place. The new system is pressure tested before any opening is closed, and the work is inspected under a permit.' }
    ],
    side: [
      { p: 'A repipe is a good moment to fix things that were never right. Shut-off valves can go where they are easy to reach. Fixtures that starved each other of pressure can be given properly sized lines.' },
      { h: 'Worth asking before work starts' },
      { ticks: [
        'Which walls and ceilings will be opened, and who patches them afterwards.',
        'How long the water will be off on each day of the work.',
        'Whether the main shut-off and the pressure regulator are being replaced as well.',
        'What pipe material is proposed for each part of the house, and why.'
      ] }
    ]
  },
  {
    name: 'Redondo Beach',
    lead: 'water-heaters',
    topic: 'tank water heaters',
    desc: 'Plumber for Redondo Beach, CA. How a tank water heater works, the signs it is wearing out, and when to repair or replace. Nassim&rsquo;s Plumbing LLC.',
    h2: 'How a tank water heater works, and how it wears out',
    body: [
      { p: 'A tank water heater keeps a stored volume of water hot and ready. Cold water enters at the bottom through a dip tube, a burner or a pair of elements heats it, and hot water leaves from the top. A thermostat holds the temperature, and a sacrificial anode rod corrodes so that the steel tank does not.' },
      { ticks: [
        'Rumbling or popping while it heats means sediment has settled on the bottom of the tank.',
        'Rusty hot water, with clear cold water, points at the tank or its anode.',
        'Hot water that runs out sooner than it used to can be sediment, a failed element or a broken dip tube.',
        'Water around the base may be a fitting or a valve, which can be fixed, or the tank itself, which cannot.'
      ] },
      { h: 'Parts that can be replaced, and the one that cannot' },
      { p: 'Parts on the outside of the tank can be replaced: the gas control, the thermocouple, the elements, the valves. A tank that leaks from its own body has rusted through, and no repair holds on that. That is the line between the two decisions.' }
    ],
    side: [
      { qa: [
        ['What is the valve with the pipe on the side for?', 'It is the temperature and pressure relief valve. It opens if either climbs too high, and its discharge pipe must run to a safe place. It should never be capped or plugged.'],
        ['Why is the heater strapped to the wall?', 'In California a water heater has to be braced against earthquakes, so that it cannot tip and tear its gas and water connections.']
      ] },
      { h: 'Looking after one' },
      { p: 'Draining a few gallons from the bottom valve now and then carries sediment out before it hardens. Checking the anode rod and replacing it when it is eaten away protects the tank lining. Both are small jobs that make a difference to how long a heater lasts.' }
    ]
  },
  {
    name: 'Hermosa Beach',
    lead: 'tankless-water-heaters',
    topic: 'tankless water heaters',
    desc: 'Plumber for Hermosa Beach, CA. How a tankless water heater works, why sizing matters and what upkeep it needs. Nassim&rsquo;s Plumbing LLC, CA Lic. No 1155035.',
    h2: 'What changes when a water heater has no tank',
    body: [
      { p: 'A tankless water heater heats water only while a tap is open. A flow sensor notices water moving, the burner or element fires, and water is heated as it passes through a heat exchanger. When the tap closes, the unit shuts down. Nothing is stored, so nothing is kept hot while no one is using it.' },
      { h: 'Sizing is the whole question' },
      { p: 'A tankless unit does not run out, but it does have a ceiling. It can raise a certain flow of water by a certain number of degrees and no more. The unit is sized from how many fixtures are likely to run together and how cold the incoming water gets. Undersize it and two showers at once will run lukewarm.' },
      { qa: [
        ['Can it simply replace an old tank?', 'Rarely as a straight swap. A gas tankless unit burns far more fuel while it is running than a tank does, so the gas line often has to be larger. The venting is different too, and the unit needs a power outlet close by.'],
        ['Why is there a pause before hot water arrives?', 'The unit has to sense flow and fire, and the cooled water sitting in the pipe has to clear first. A recirculation loop shortens that wait where it matters.']
      ] }
    ],
    side: [
      { h: 'Upkeep' },
      { ticks: [
        'Scale forms inside the heat exchanger and has to be flushed out with a descaling solution.',
        'Isolation valves fitted at installation make that flush a simple job.',
        'The inlet screen catches grit and needs rinsing from time to time.',
        'An error code on the display usually names the fault, which shortens the diagnosis.'
      ] },
      { p: 'Where the water supply is hard, scale builds faster. Treating the water ahead of the unit slows that down and protects the exchanger.' }
    ]
  },
  {
    name: 'Westchester',
    lead: 'boiler-repair',
    topic: 'boilers and hydronic heating',
    desc: 'Plumber for Westchester, CA. How a boiler and hydronic heating loop work, and what a cold radiator or dripping relief valve means. Nassim&rsquo;s Plumbing LLC.',
    h2: 'How hydronic heating works',
    body: [
      { p: 'A boiler heats water, and a pump moves that water round a closed loop of pipe to radiators, baseboard units or tubing under a floor. The water gives up its heat to the rooms and returns to the boiler to be heated again. The same water goes round and round, which is why the condition of the whole loop matters as much as the boiler.' },
      { ticks: [
        'The circulator pump moves the water. If it stops, the boiler gets hot and the rooms do not.',
        'The expansion tank absorbs the swelling of water as it heats.',
        'The pressure relief valve opens if pressure climbs past the safe limit.',
        'Zone valves send heat to one part of the building at a time.',
        'Air vents let trapped air out, because air in the loop blocks the flow.'
      ] },
      { p: 'Most heating complaints trace back to one of those parts, not to the boiler itself. Replacing a boiler without checking them leaves the original fault in place.' }
    ],
    side: [
      { h: 'One cold radiator' },
      { p: 'When a single radiator or one zone stays cold, the usual causes are trapped air, a zone valve that has stuck or a circulator that is not moving water on that loop. Bleeding the air is the first check.' },
      { h: 'A relief valve that drips' },
      { p: 'A dripping relief valve is doing its job, and the question is why pressure is rising. The common cause is an expansion tank that has filled with water and lost its air cushion. Fitting a new valve without checking the tank brings the drip straight back.' },
      { qa: [
        ['Why does the pressure gauge matter?', 'A closed heating loop runs at a steady low pressure. A reading that keeps falling means water is escaping somewhere. A reading that climbs as the system heats points back to the expansion tank.']
      ] }
    ]
  },
  {
    name: 'Playa del Rey',
    lead: 'gas-line-repair',
    topic: 'gas line leaks and repairs',
    desc: 'Plumber for Playa del Rey, CA. What to do if you smell gas, how a gas line leak is found and how the repair is tested. Nassim&rsquo;s Plumbing LLC.',
    h2: 'Gas lines: leaks, testing and safe repair',
    body: [
      { p: 'Natural gas has no smell of its own. The sulfur odor is added so that a leak can be noticed, and it is the signal to act before doing anything else.' },
      { h: 'If you smell gas' },
      { ticks: [
        'Leave the building straight away and bring everyone with you.',
        'Do not touch light switches, appliances or anything that could make a spark.',
        'Do not light a flame and do not start a car in an attached garage.',
        'Call the gas utility or the emergency number once you are outside and well clear.',
        'Stay out until someone qualified says it is safe to go back in.'
      ] },
      { h: 'How a leak is found' },
      { p: 'The piping is closed off and put under air pressure with a gauge attached. If the needle falls, gas would be escaping somewhere on that section. Each joint is then checked with a leak detection solution or an electronic detector until the fitting is found.' }
    ],
    side: [
      { qa: [
        ['Why does pipe size matter?', 'Every gas appliance needs a certain volume of fuel. The pipe is sized from the total demand of everything connected to it and the length of the run. Adding a large appliance to a line that was sized for less can starve all of them.'],
        ['What is the flexible connector for?', 'It joins the rigid piping to an appliance so that the appliance can be moved for service. Connectors age, and an old one is replaced whenever the appliance is.']
      ] },
      { p: 'Gas work is done under a permit. The finished piping is pressure tested and inspected before the gas is turned back on, and that test is the proof the repair is sound.' }
    ]
  },
  {
    name: 'Carson',
    lead: 'backflow-prevention',
    topic: 'backflow prevention',
    desc: 'Plumber for Carson, CA. What backflow is, the assemblies that prevent it and why they are tested. Nassim&rsquo;s Plumbing LLC, CA Lic. No 1155035.',
    h2: 'What backflow is, and what stops it',
    body: [
      { p: 'Water in a supply pipe is meant to travel one way, from the main into the building. Backflow is water moving the other way, and it matters because it can carry whatever it has touched back into drinking water. It happens when pressure in the main drops, or when pressure on the property side rises above it.' },
      { p: 'A cross-connection is any point where drinking water meets something that is not drinking water. An irrigation system, a boiler, a fire sprinkler line and a hose left in a bucket are all examples. A backflow preventer is fitted at those points so that water can pass in one direction only.' },
      { qa: [
        ['Why does an assembly need testing?', 'It works with internal check valves, springs and rubber seals, and those wear. A test with a calibrated gauge shows whether each check still holds. Water suppliers commonly require that test on a regular schedule and want the result on file.'],
        ['What if it fails the test?', 'Most assemblies are built to be repaired in place. The worn seals and springs are replaced with a rebuild kit, and the assembly is tested again.']
      ] }
    ],
    side: [
      { h: 'The common types' },
      { ticks: [
        'A hose connection vacuum breaker screws onto an outdoor tap.',
        'A pressure vacuum breaker is typical on irrigation systems.',
        'A double check assembly has two check valves in a row, for lower hazard connections.',
        'A reduced pressure assembly adds a relief port that dumps water if a check fails, for higher hazard connections.'
      ] },
      { h: 'Water dripping from the relief port' },
      { p: 'An occasional spit of water from a reduced pressure assembly is normal as pressure shifts. A steady discharge means a check valve is fouled or worn, and the assembly is due for service.' }
    ]
  },
  {
    name: 'Lomita',
    lead: 'toilet-repair',
    topic: 'toilet problems',
    desc: 'Plumber for Lomita, CA. Why a toilet runs, rocks or flushes weakly, and when replacing it makes more sense. Nassim&rsquo;s Plumbing LLC, CA Lic. No 1155035.',
    h2: 'What a toilet is telling you',
    body: [
      { p: 'A toilet has two working parts inside the tank: a fill valve that lets water in and a flush valve that lets it out. Nearly every fault comes down to one of those two, or to the seal between the toilet and the floor.' },
      { qa: [
        ['Why does it keep running?', 'Water is leaking from the tank into the bowl, so the fill valve keeps topping it up. A worn flapper is the usual cause. A fill valve set too high, sending water down the overflow tube, is the other.'],
        ['Why does it rock, or leak at the base?', 'The toilet sits on a wax ring that seals it to the drain flange in the floor. If the bolts loosen or the flange is damaged, the seal breaks and water escapes at each flush. Left alone, that water gets into the floor beneath.'],
        ['Why is the flush weak?', 'Either too little water is leaving the tank, or the passages under the rim and the jet at the bottom of the bowl are narrowed by mineral deposit.']
      ] },
      { p: 'A silent leak is easy to check. Put a few drops of food coloring in the tank and leave the toilet alone for a while. Color appearing in the bowl means the flapper is letting water past.' }
    ],
    side: [
      { h: 'When replacing makes more sense' },
      { ticks: [
        'A crack in the tank or the bowl, however fine.',
        'A bowl so scaled that cleaning the passages no longer restores the flush.',
        'Repairs to the same toilet that keep coming round.',
        'An older model that uses far more water per flush than current ones.'
      ] },
      { p: 'Setting a new toilet is mostly about the flange. It has to be sound, level with the finished floor and firmly fixed, or the new wax seal will fail the same way the old one did.' }
    ]
  },
  {
    name: 'Harbor City',
    lead: 'shower-installation',
    topic: 'shower valves and installation',
    desc: 'Plumber for Harbor City, CA. Shower valves explained: pressure balancing, thermostatic, rough-in and what to decide early. Nassim&rsquo;s Plumbing LLC.',
    h2: 'What sits behind a shower wall',
    body: [
      { p: 'The handle on a shower is the visible end of a valve fixed inside the wall. That valve mixes hot and cold, and in a modern shower it also protects against sudden changes in temperature. Because it is buried behind tile, the choice of valve matters more than the choice of trim.' },
      { p: 'A pressure balancing valve reacts when pressure drops on one side, as it does when a toilet is flushed, and trims the other side to match. A thermostatic valve goes further and holds a set temperature whatever the pressures do. Either one prevents the scalding jolt an old two handle shower can give.' },
      { h: 'Rough-in comes first' },
      { p: 'The valve body, the riser to the shower head and the drain are all set before any wall is closed. The valve has to sit at the right depth for the finished tile, or the trim will not fit. The supply lines are pressure tested at this stage, while a leak can still be seen and reached.' }
    ],
    side: [
      { qa: [
        ['Can a dripping shower be fixed without opening the wall?', 'Often, yes. The working part of most valves is a cartridge that comes out through the front once the handle and trim are off. A new cartridge stops the drip if the valve body is still sound.'],
        ['What about the drain and the pan?', 'A shower floor must slope to the drain and sit on a waterproof pan or membrane. That layer is flood tested before tile goes on, because a leak found later means taking the floor up.']
      ] },
      { h: 'Decisions to make early' },
      { ticks: [
        'Where the valve and the shower head go, and at what height.',
        'Whether there will be a hand shower, a second head or body sprays, since each needs its own supply.',
        'Whether the existing drain is in the right place for the new layout.',
        'What trim will be fitted, because trim and valve must come from the same family.'
      ] }
    ]
  },
  {
    name: 'Palos Verdes',
    lead: 'garbage-disposal',
    topic: 'garbage disposals',
    desc: 'Plumber for Palos Verdes, CA. How a garbage disposal works, how to free a jammed one and what a leak under the sink means. Nassim&rsquo;s Plumbing LLC.',
    h2: 'How a garbage disposal works, and why it stops',
    body: [
      { p: 'A disposal does not have blades. A spinning plate throws food waste against a fixed grinding ring, and small swinging lugs on the plate push it there. Once the waste is ground fine enough, water carries it through the ring and out to the drain.' },
      { h: 'A hum with no grinding' },
      { p: 'A hum means the motor has power and the plate is stuck. Switch it off at the wall first. Most units have a socket in the center of the underside that takes a hex key, and working the key back and forth frees the plate. Then press the reset button on the bottom of the unit and try again with the water running.' },
      { h: 'What keeps one healthy' },
      { ticks: [
        'Run cold water before, during and for a short while after grinding.',
        'Feed waste in gradually instead of packing the chamber.',
        'Keep grease and oil out, since they set further down the line.',
        'Keep fibrous peelings, coffee grounds and bones out as well.'
      ] }
    ],
    side: [
      { qa: [
        ['It makes no sound at all. What now?', 'The overload has probably tripped. Press the reset button underneath. If that does nothing, check the breaker and the wall switch before assuming the motor has failed.'],
        ['Water is dripping under the sink. From where?', 'From the top, it is the seal at the sink flange. From the side, it is the dishwasher or drain connection. From the bottom of the housing, the internal seal has gone and the unit is finished.']
      ] },
      { p: 'A new disposal has to suit what is under the sink. The drain outlet must line up with the trap. A dishwasher hose needs the knockout plug removed from its inlet. The unit also needs a proper electrical connection, by cord and outlet or by direct wiring.' }
    ]
  },
  {
    name: 'Marina del Rey',
    lead: 'bathroom-kitchen-remodeling',
    topic: 'plumbing in a bathroom or kitchen remodel',
    desc: 'Plumber for Marina del Rey, CA. The plumbing stages of a bathroom or kitchen remodel: rough-in, trim-out and what to choose first. Nassim&rsquo;s Plumbing LLC.',
    h2: 'The plumbing stages of a bathroom or kitchen remodel',
    body: [
      { p: 'In a remodel the plumbing is done in two visits with other trades working in between. The first happens while the walls are open. The second happens when the room is nearly finished. Knowing which decisions belong to which visit saves undoing finished work.' },
      { h: 'Rough-in' },
      { p: 'With the walls and floor open, supply lines, drains and vents are run to where each fixture will stand. Valves that live inside the wall are set now. The new piping is pressure tested and inspected before insulation and wallboard cover it.' },
      { h: 'Trim-out' },
      { p: 'After tile, cabinets and counters are in, the visible parts go on: taps, the toilet, the sink and its trap, shower trim and appliance connections. Each fixture is run and checked for leaks, and each drain is checked for flow.' }
    ],
    side: [
      { qa: [
        ['Why is moving a fixture a bigger job than replacing it?', 'A new tap in the same place reuses the pipes already in the wall. A sink or toilet in a new place needs its drain re-run with the correct slope and a vent connected within the allowed distance. That can mean opening the floor.'],
        ['Does remodel plumbing need a permit?', 'Altering supply, drain or vent piping generally does. The inspection at rough-in is the point of it, since that is the last moment the pipework can be seen.']
      ] },
      { h: 'Choose these before rough-in' },
      { ticks: [
        'Every tap, valve and shower fitting, because each has its own rough-in dimensions.',
        'The sink and its position in the counter.',
        'The toilet, since the distance from the wall to the drain varies by model.',
        'Any appliance that needs water or a drain, such as a dishwasher, an ice maker or a pot filler.'
      ] }
    ]
  }
];

/* Site order from AGENTS.md section 2. Fixes each city's index, which drives
   the lead service, the featured-service fill and the sibling links. Never
   reorder. */
const CITY_ORDER = ['Torrance', 'Inglewood', 'Gardena', 'El Segundo', 'Lawndale', 'Hawthorne',
  'Manhattan Beach', 'Redondo Beach', 'Hermosa Beach', 'Westchester', 'Playa del Rey', 'Carson',
  'Lomita', 'Harbor City', 'Palos Verdes', 'Marina del Rey'];

CITIES.forEach(c => {
  c.slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  c.i = CITY_ORDER.indexOf(c.name);
});
CITIES.sort((a, b) => a.i - b.i);

/* GEO fields per city (geo-rewrite skill), keyed by city name. Same rules as
   SERVICE_GEO, plus the city copy rules: the answer says only that the city
   is in the service area; the FAQs explain plumbing in general terms and
   state nothing about the place. */
const CITY_GEO = {
  'Torrance': {
    answer: "Nassim's Plumbing LLC is a licensed plumber in Hawthorne, CA, and Torrance is part of its South Bay service area. This page explains plumbing emergencies.",
    faq: [
      { q: 'What should I keep on hand for a plumbing emergency?', a: "It helps to know where the main shut-off valve is and to keep a meter key or adjustable wrench near it, since some valves are stiff. A flashlight, towels, a bucket and a wet vacuum help contain water. Keep the plumber's phone number saved, and label the shut-off valves for the water heater and each fixture so anyone in the household can find them." },
      { q: 'Should I call a plumber or the water supplier when water is leaking near the meter?', a: 'It depends on which side of the meter the leak is on. The water supplier is usually responsible for the meter and the pipe on the street side of it, while the property owner is responsible for the line from the meter to the building. If water is coming up in the meter box itself, contacting the water supplier first is sensible; a leak on the house side is a job for a plumber.' },
      { q: 'Can an emergency plumbing repair be temporary?', a: 'Sometimes the right first step is a make-safe rather than the full repair. A burst length of pipe can be capped or clamped, a leaking fixture isolated, or a failed water heater shut off and drained so the rest of the house has water. The permanent repair is then planned once the cause is clear. A plumber should explain which parts of the work are temporary and what still needs doing.' }
    ]
  },
  'Inglewood': {
    answer: "Inglewood is in the South Bay area served by Nassim's Plumbing LLC, a licensed plumber with its shop in Hawthorne, CA. This page explains why drains clog.",
    faq: [
      { q: 'Why does my drain smell even when it is not clogged?', a: 'A smell from a drain that flows well often comes from a dry trap, where the water seal that blocks sewer gas has evaporated because the fixture is rarely used. Running water for a moment refills it. Other causes are buildup on the pipe wall, a blocked or damaged vent, or a loose seal at a toilet. If the smell persists, a plumber can trace the source.' },
      { q: 'What is a cleanout, and why does a plumber need one?', a: 'A cleanout is a capped access fitting on a drain or sewer line, often found outside near the foundation or in a garage. It lets a plumber feed a cable or camera into the main line without pulling a toilet or working through a fixture. A property without an accessible cleanout can have one added, which makes future main line work simpler.' },
      { q: 'Can tree roots block a drain line?', a: 'Yes. Roots are drawn to the moisture around small gaps at pipe joints, especially in clay and cast iron lines, and they grow into the pipe as fine hair that catches paper and waste. Cabling cuts them back, and hydro jetting can clear root film more thoroughly. Because roots return, a camera inspection helps decide whether the joint needs repair.' }
    ]
  },
  'Gardena': {
    answer: "Nassim's Plumbing LLC, a licensed plumber based in Hawthorne, CA, serves Gardena as part of the South Bay. This page explains hydro jetting.",
    faq: [
      { q: 'How can I tell if my kitchen line needs more than a standard drain cleaning?', a: 'A kitchen line that slows down again soon after each cabling, drains slowly at more than one sink, or gurgles when the dishwasher empties often has grease coated along its length rather than a single clog. A camera inspection shows how much of the pipe wall is lined with buildup. If it is widespread, a full-width cleaning such as hydro jetting usually lasts longer than another cable run.' },
      { q: 'Does a building need to be empty during hydro jetting?', a: 'No. The work is done through a cleanout, usually outside, and only the drains on the line being cleaned need to stay unused while the jetter runs. Water and debris are flushed downstream into the sewer. Clearing a path to the cleanout and letting the plumber know about any fixtures that have backed up recently are the main ways to prepare.' },
      { q: 'What keeps a drain line clear after it has been jetted?', a: 'Keeping grease, oil and food solids out of kitchen sinks is the biggest factor. Wipe pans before washing, use sink strainers, and avoid flushing wipes or paper towels. For lines with a history of roots or heavy grease, a camera check or cleaning on a regular schedule catches buildup before it blocks the line. A plumber can suggest a schedule based on what the camera showed.' }
    ]
  },
  'El Segundo': {
    answer: "El Segundo is one of the South Bay cities served by Nassim's Plumbing LLC, a licensed plumber from Hawthorne, CA. This page explains sewer line problems.",
    faq: [
      { q: 'Is a sewer inspection worth doing before buying a property?', a: 'It is a common step, because the sewer lateral is out of sight and a general home inspection usually does not include it. A camera run from a cleanout shows the pipe material, its condition, roots, cracks and any sags. Knowing that before closing gives a buyer information to plan for repairs or discuss them with the seller.' },
      { q: 'Why does sewage come up in the shower when the washing machine drains?', a: 'When a large volume of water hits a main line that is partly blocked, it backs up to the lowest opening in the house, which is often a shower or tub drain. The washing machine is simply the trigger. This points to a problem in the shared main line rather than the shower itself. Stopping water use and having the main line cleared and inspected is the next step.' },
      { q: 'What can be done to prevent sewer line backups?', a: 'Keep grease, wipes, paper towels and hygiene products out of drains and toilets, since they collect at joints and sags in the line. Where roots have been a problem, cleaning the line on a regular schedule keeps them from closing it. A backwater valve can stop sewage from the public main flowing back into a building. A plumber can say whether one suits your line.' }
    ]
  },
  'Lawndale': {
    answer: "Lawndale is one of the South Bay cities covered by Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA. This page explains how hidden leaks are found.",
    faq: [
      { q: 'Why is my water bill suddenly higher?', a: 'A sudden rise without a change in use often comes from a running toilet, a dripping fixture, an irrigation valve stuck open, or a hidden leak in a supply pipe. Check toilets first by adding food coloring to the tank and watching for color in the bowl. If that is fine, the meter check on this page shows whether water is still flowing with everything off.' },
      { q: 'What should I do after a hidden leak is found?', a: 'Shut off the water to the affected line, or to the whole house if the leak is active, and dry the area so damage does not spread. Take photos and keep the written findings from the leak location, which are useful records. Then compare repair options for that pipe, such as a spot repair or rerouting the line, before the opening is closed up.' },
      { q: 'Can an irrigation system leak without showing?', a: 'Yes. A cracked lateral pipe, a broken sprinkler head below ground, or a valve that does not fully close can let water soak into soil without pooling on the surface. Signs include soggy patches, unusually green areas, or a meter that keeps moving when indoor fixtures are off. Closing the irrigation shut-off and checking the meter again tells you whether the leak is on that system.' }
    ]
  },
  'Hawthorne': {
    answer: "Nassim's Plumbing LLC is a licensed plumber with its shop at 4249 W 138th St #B, Hawthorne, CA 90250. This page explains slab leaks.",
    faq: [
      { q: 'Can a slab leak damage the foundation?', a: 'Water escaping under a slab can soften or wash away the soil beneath it, and over time that can contribute to settling, cracks in flooring and damage to finishes. Flooring and walls near the leak are often affected first. Finding and stopping the leak early keeps the repair small and limits damage to the structure above it.' },
      { q: 'Is a slab leak on the hot or the cold line?', a: 'Either is possible. A leak on a hot water line under the slab often shows as a warm spot on the floor and a water heater that runs more than usual. A leak on the cold line has no warm spot, so it is more often noticed through the water bill or the meter. Testing the hot and cold sides separately tells a plumber which line is leaking.' },
      { q: "Where is the shop for Nassim's Plumbing LLC?", a: "The shop is at 4249 W 138th St #B, Hawthorne, CA 90250. Nassim's Plumbing LLC holds CA Lic. No 1155035 and works across the South Bay, Los Angeles County, in the cities listed on this site. To arrange a visit, use the Book a visit button or the call link on this page." }
    ]
  },
  'Manhattan Beach': {
    answer: "Manhattan Beach is part of the South Bay service area of Nassim's Plumbing LLC, a licensed plumber operating from Hawthorne, CA. This page explains repiping.",
    faq: [
      { q: 'Are walls opened during a whole-house repipe?', a: 'Some openings are needed, but they are kept small. The new piping is fed through walls, ceilings or the attic, and access holes are cut at fixtures and at points where the pipe changes direction. Openings are patched afterwards; painting to match is often a separate step. Moving furniture away from plumbing walls before work starts makes the access easier.' },
      { q: 'Is a partial repipe ever enough?', a: 'Sometimes. If leaks and corrosion are limited to a single run, such as the line feeding a kitchen or a bathroom group, replacing that section can solve the problem. When the same kind of failure keeps appearing in different parts of the house, the rest of the piping is usually close to the same condition, and a whole-house repipe avoids repeated repairs.' },
      { q: 'Do repipes need a permit and inspection?', a: 'Replacing the water supply piping in a building commonly requires a permit, and the new piping is inspected, often before walls are closed. Requirements are set by the local building department and can differ between cities. Ask your plumber whether a permit applies to the work and who will arrange the inspection.' }
    ]
  },
  'Redondo Beach': {
    answer: "Redondo Beach is among the South Bay cities where Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, works. This page explains tank water heaters.",
    faq: [
      { q: 'Why does my hot water smell like rotten eggs?', a: 'That smell usually comes from bacteria in the tank reacting with the anode rod, a metal rod that protects the tank from corrosion. It is more common when a heater sits unused or is set to a low temperature. Flushing the tank and replacing the anode with a different type often solves it. If the smell is in both hot and cold water, the cause is elsewhere.' },
      { q: 'Should I flush my water heater?', a: 'Flushing drains sediment that settles at the bottom of the tank, which can cause rumbling, slower heating and wear on the tank. Many manufacturers recommend it as routine maintenance. On a tank that has never been flushed, the drain valve may clog or leak when opened, so it is worth having a plumber look at an older unit first.' },
      { q: 'Should I choose a gas or an electric tank water heater?', a: 'It mostly depends on what the home already has. A gas heater needs a gas supply and a vent, and it usually reheats water sooner. An electric heater needs a suitable circuit and no vent, which gives more choice of location. Switching fuel types means adding a gas line and vent, or a new electrical circuit, so most replacements stay with the existing fuel.' }
    ]
  },
  'Hermosa Beach': {
    answer: "Hermosa Beach is within the area Nassim's Plumbing LLC covers as a licensed plumber with a shop in Hawthorne, CA. This page explains tankless water heaters.",
    faq: [
      { q: 'What is the difference between a condensing and a non-condensing tankless heater?', a: 'A condensing unit has an extra heat exchanger that captures heat from the exhaust gases, so it uses fuel more efficiently and vents through plastic pipe. It produces acidic condensate that needs a drain and often a neutralizer. A non-condensing unit has a single heat exchanger, runs hotter exhaust, and needs stainless steel or similar venting. The vent route often decides which type fits.' },
      { q: 'Can a tankless water heater be installed outdoors?', a: 'Many models are made for outdoor installation, mounted on an exterior wall with the venting built into the unit. That frees space indoors and simplifies the vent route. The water lines need protection, the unit needs a power supply, and the gas line still has to be sized for the burner. A plumber can say whether an outdoor model suits the spot you have in mind.' },
      { q: 'Does a tankless water heater need a recirculation pump?', a: 'Not always. A recirculation system keeps hot water moving to the far fixtures so it arrives sooner, which helps where there are long pipe runs between the heater and the bathrooms. Some tankless units have a built-in recirculation option, and others work with a separate pump or a dedicated return line. Whether it is worth adding depends on the layout of the house.' }
    ]
  },
  'Westchester': {
    answer: "Nassim's Plumbing LLC is a licensed plumber based in Hawthorne, CA, and Westchester is one of the areas on its service list. This page explains boilers and hydronic heating.",
    faq: [
      { q: 'How does a hydronic heating system work?', a: 'A boiler heats water, and a circulator pump moves it through a closed loop of pipes to radiators, baseboard units or tubing in the floor. The heat passes into the rooms, and the cooler water returns to the boiler to be heated again. Zone valves or separate pumps let different parts of the house be controlled by their own thermostats.' },
      { q: 'Why are my radiators or baseboards making banging or gurgling noises?', a: 'Gurgling usually means air is trapped in the loop, which also leaves parts of radiators cold; bleeding the air out often fixes it. Banging can come from pipes expanding and rubbing on framing, from water hammer, or from steam pockets forming in a boiler that is overheating or short of water flow. A plumber can check pressure, flow and controls to find the cause.' },
      { q: 'Does a boiler need routine service?', a: "Routine service keeps a boiler running safely and efficiently. A typical visit checks the burner and combustion, the venting, the system pressure and expansion tank, the relief valve, the circulator and the controls, and looks for leaks around fittings. The manufacturer's instructions set the recommended service interval for each model." }
    ]
  },
  'Playa del Rey': {
    answer: "Playa del Rey is one of the areas served by Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA. This page explains gas line leaks and repairs.",
    faq: [
      { q: 'How is a gas line tested for leaks?', a: 'A plumber can test a gas system by closing it off and pressurizing it with air or gas, then watching a gauge to see whether the pressure holds over a set period. Individual joints are checked with a leak detection solution that bubbles where gas escapes, or with an electronic detector. New or repaired piping is commonly pressure tested before it is put into service.' },
      { q: 'Should I have an automatic gas shut-off valve?', a: 'Seismic gas shut-off valves close the gas supply automatically during strong shaking, and excess flow valves close it if a line breaks and gas escapes. Some local codes require one of these when certain work is done, so the rules depend on your city or county. A plumber or the local building department can say whether one is required or recommended for your property.' },
      { q: 'What are the signs of a corroded gas pipe?', a: 'Visible rust, flaking or pitting on exposed gas piping, especially where it runs outdoors, near the ground or through damp areas, is a warning sign. A faint gas smell near a meter or appliance, or bubbles in a leak solution at joints, suggests the corrosion has opened a leak. Badly corroded lengths of pipe are replaced rather than patched, and the system is pressure tested afterwards.' }
    ]
  },
  'Carson': {
    answer: "Nassim's Plumbing LLC is a licensed plumber in Hawthorne, CA whose South Bay service area includes Carson. This page explains backflow prevention.",
    faq: [
      { q: 'Which properties need a backflow prevention assembly?', a: 'Water suppliers commonly require assemblies on connections that could let non-drinking water enter the public supply, such as irrigation systems, fire sprinkler lines, boilers, and commercial or industrial equipment. Many commercial properties and some houses with irrigation fall into that group. The water supplier decides which connections need one, and it sends notices to properties on its testing list.' },
      { q: 'What is the difference between a reduced pressure assembly and a double check valve?', a: 'Both use a pair of internal check valves. A reduced pressure assembly adds a relief valve between them that opens and discharges water if the checks fail, so it is used where the risk of contamination is higher. A double check valve assembly has no relief valve and is used for lower-risk connections. The water supplier specifies which type a connection needs.' },
      { q: 'Why is water discharging from my backflow preventer?', a: 'On a reduced pressure assembly, water discharging from the relief valve usually means a check valve is not sealing, often because of debris or worn rubber parts, or that supply pressure is fluctuating. Brief discharge when pressure changes can be normal, but steady flow is not. The assembly should be tested and, if needed, rebuilt so it protects the supply as intended.' }
    ]
  },
  'Lomita': {
    answer: "Lomita falls within the South Bay service area of Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA. This page explains common toilet problems.",
    faq: [
      { q: 'What should I do if a toilet is about to overflow?', a: 'Lift the tank lid and push the flapper down to stop more water entering the bowl, or turn the shut-off valve behind the toilet clockwise to close it. Then wait for the level to drop before using a plunger. If several drains are backing up at the same time, stop using water in the house, since the main line may be blocked.' },
      { q: 'Why does my toilet gurgle when another drain runs?', a: "Gurgling usually means air is being pulled through the toilet's trap because the drain line is partly blocked or the vent that supplies air to the system is restricted. It can be an early sign of a main line clog, especially if tubs or showers also drain slowly. A plumber can check the vent and run a cable or camera down the line." },
      { q: 'Can a toilet leak without water on the floor?', a: 'Yes. A worn flapper can let water trickle from the tank into the bowl silently, and a failed wax seal can leak into the subfloor rather than onto the visible floor. Food coloring in the tank shows a flapper leak if color appears in the bowl without flushing. Soft or stained flooring near the base points to a seal leak.' }
    ]
  },
  'Harbor City': {
    answer: "Nassim's Plumbing LLC is a licensed plumber from Hawthorne, CA, and Harbor City is one of the South Bay areas it serves. This page explains shower valves.",
    faq: [
      { q: 'Why is the water pressure low at my shower head only?', a: 'If other fixtures have good pressure, the cause is usually at the shower: a shower head clogged with mineral scale, a flow restrictor inside the head, or a valve cartridge that is partly blocked or worn. Soaking or replacing the head is a simple first check. If pressure stays low, the valve cartridge or its inlet screens may need cleaning or replacement.' },
      { q: 'Can I change my shower trim without replacing the valve?', a: 'Only if the new trim is made to fit the existing valve body, which usually means the same manufacturer and valve series. Trim from a different brand rarely fits an old valve. When the style you want needs a different valve, the valve body has to be replaced, which means opening the wall behind the shower or working from an access panel.' },
      { q: 'What is an anti-scald shower valve?', a: 'An anti-scald valve limits sudden changes in water temperature and caps how hot the shower can get. Pressure-balance and thermostatic valves both provide this protection, and most also have an adjustable limit stop that sets the maximum hot water position. New and replaced shower valves are commonly required to have this feature, which protects children and older adults from burns.' }
    ]
  },
  'Palos Verdes': {
    answer: "Palos Verdes is included in the South Bay area that Nassim's Plumbing LLC, a licensed plumber in Hawthorne, CA, serves. This page explains garbage disposals.",
    faq: [
      { q: 'What should never go into a garbage disposal?', a: 'Grease, oil and fat set in the drain beyond the disposal. Fibrous scraps such as celery, corn husks and onion skins wrap around the grinding parts, and starchy foods such as pasta, rice and potato peels turn to paste. Bones, fruit pits, eggshells and coffee grounds add to buildup or jam the unit. Run cold water before, during and after grinding.' },
      { q: 'Can a garbage disposal be used with a septic system?', a: "It can, but a disposal adds food solids to the tank, which means the septic system may need pumping more often. Some disposals are designed for septic use. Check with the septic system's servicer or the local health department before adding one, since requirements and the size of the tank both matter." },
      { q: 'Why does my garbage disposal smell?', a: 'Food particles stuck under the splash guard and on the grinding chamber walls are the usual source. Grinding ice and a little dish soap with cold water helps clean the chamber, and the rubber splash guard can be removed or scrubbed. A smell that keeps coming back can also come from a slow drain line beyond the disposal, where food waste is collecting.' }
    ]
  },
  'Marina del Rey': {
    answer: "Nassim's Plumbing LLC, a licensed plumber with its shop in Hawthorne, CA, lists Marina del Rey among the areas it serves. This page explains remodel plumbing.",
    faq: [
      { q: 'When should a plumber be involved in a remodel?', a: 'Ideally during planning, before the layout is final. A plumber can check where drains, vents and supply lines run now, whether the planned fixtures can go where they are drawn, and what the water heater and pipe sizes can support. Early input avoids redesigns after demolition, and it lets the rough-in be scheduled around the other trades.' },
      { q: 'What plumbing should be replaced while the walls are open?', a: 'A remodel is a good time to replace old supply lines, corroded galvanized pipe, worn shut-off valves and any drain sections in poor condition, since they are easy to reach. It is also the moment to add shut-off valves at each fixture, blocking for wall-hung items, and any lines for future appliances. Doing it now avoids opening finished walls later.' },
      { q: 'Who buys the fixtures for a remodel, the homeowner or the plumber?', a: 'Either can work. Many homeowners choose and buy their own faucets, valves, sinks and toilets, while the plumber supplies the pipe and fittings behind the wall. If you buy fixtures yourself, give the plumber the model numbers early, because the rough-in depends on them, and have everything on site before trim-out so the schedule does not slip.' }
    ]
  }
};
CITIES.forEach(c => { Object.assign(c, CITY_GEO[c.name] || {}); });

/* Build-time guard: the generator refuses to write city pages that break the
   structural rules. (The copy rules are checked by check-city-copy.cjs.) */
(function validateCities(){
  const leads = new Set();
  CITIES.forEach(c => {
    const bad = m => { throw new Error('CITIES: ' + c.name + ': ' + m); };
    if (c.i < 0) bad('not in CITY_ORDER (AGENTS.md city list)');
    if (!BY_SLUG[c.lead]) bad('lead "' + c.lead + '" is not a service slug');
    if (c.lead !== SERVICES[c.i].slug) bad('lead must be SERVICES[' + c.i + '] (' + SERVICES[c.i].slug + '), by site order');
    if (leads.has(c.lead)) bad('lead "' + c.lead + '" is already used by another city');
    leads.add(c.lead);
    if (!c.topic || !c.h2 || !c.desc) bad('topic, h2 and desc are required');
    if (c.desc.replace(/&rsquo;/g, "'").length > 155) bad('desc is over 155 characters');
    if (!Array.isArray(c.body) || c.body.length < 3) bad('body needs 3 or more blocks');
    if (!Array.isArray(c.side) || c.side.length < 2) bad('side needs 2 or more blocks');
    if (!!c.home !== (c.name === 'Hawthorne')) bad('home:true belongs to Hawthorne only');
  });
})();

/* Eight services per city, deterministic: the lead, the lead's four `rel`
   services, then three of the four services that are never a lead
   (SERVICES[16..19]), starting at the city's index modulo four. Two full rows
   of the four-column .rel-grid. */
function cityFeatured(c){
  const out = [c.lead, ...BY_SLUG[c.lead].rel];
  for (let k = 0; out.length < 8 && k < SERVICES.length; k++) {
    const s = SERVICES[(16 + (c.i % 4) + k) % SERVICES.length].slug;
    if (!out.includes(s)) out.push(s);
  }
  return out.map(sl => BY_SLUG[sl]).filter(Boolean);
}

/* Four sibling links: the two cities before and the two after in site order,
   wrapping round. List order only -- this is not a statement about distance. */
function citySiblings(c){
  const n = CITY_ORDER.length;
  return [-2, -1, 1, 2].map(d => CITY_ORDER[(c.i + d + n) % n])
    .map(name => CITIES.find(x => x.name === name)).filter(Boolean);
}

function cityBlocks(blocks){
  return blocks.map(b => {
    if (b.p) return `<p>${b.p}</p>`;
    if (b.h) return `<h3>${b.h}</h3>`;
    if (b.ticks) return `<ul class="ticks">\n          ${b.ticks.map(x => `<li>${x}</li>`).join('\n          ')}\n        </ul>`;
    if (b.qa) return b.qa.map(([q, a]) => `<h3>${q}</h3>\n        <p>${a}</p>`).join('\n        ');
    throw new Error('CITIES: unknown block type ' + JSON.stringify(Object.keys(b)));
  }).join('\n        ');
}

/* ---------------------------------------------------------------- areas */
/* Head for both kinds of page under areas/. */
function areaHead(file, title, desc, jsonld){
  return head({
    depth: 1,
    path: `areas/${file}`,
    title: `${title} | ${BIZ.name}`,
    desc,
    og: { title: `${title} | ${BIZ.name}`, desc },
    jsonld
  });
}

/* Closing call-to-action band shared by the city pages and the areas index.
   The phone number is a tel: link wherever it is printed. */
function areaCta(heading){
  return `<!-- ##### SECTION: MARKUP / CTA ##### -->
<div class="band band-navy">
<section class="cta-band">
  <div class="wrap" data-rev>
    <div class="eyebrow" style="justify-content:center">Ready when you are</div>
    <h2>${heading}</h2>
    <p>Call <a href="tel:${BIZ.tel}">${BIZ.phone}</a> or book a visit online. ${BIZ.legal}, CA Lic. No ${BIZ.lic}.</p>
    <div class="cta-row">
      <button class="btn btn-solid" type="button" data-book>Book a visit</button>
      <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
      <a class="btn btn-ghost" href="sms:${BIZ.tel}">Text us</a>
    </div>
  </div>
</section>
</div>`;
}

function cityPage(c){
  const lead = BY_SLUG[c.lead];
  const where = c.home
    ? `${c.name} is where our shop is: ${BIZ.addr1}, ${BIZ.addr2}.`
    : `${c.name} is one of the South Bay areas we cover from our shop in Hawthorne.`;
  const lede = c.answer ? esc(c.answer)
    : `${where} This page explains ${c.topic} in plain terms and lists the services we offer here.`;

  return `${areaHead(`${c.slug}.html`, `Plumber in ${c.name}, CA`, c.desc, [faqSchema(c)].filter(Boolean))}
<main>
<!-- ##### SECTION: MARKUP / AREA HERO ##### -->
<section class="svc-hero">
  <div class="wrap">
    <div class="svc-hero-grid">
      <div data-rev>
        <div class="crumbs">
          <a href="../index.html">Home</a><span>/</span>
          <a href="index.html">Areas</a><span>/</span>
          ${c.name}
        </div>
        <h1>Plumber in ${c.name}, CA</h1>
        <p class="lede">${lede}</p>
        <div class="cta">
          <button class="btn btn-solid" type="button" data-book>Book a visit</button>
          <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
        </div>
      </div>
      ${plate(lead)}
    </div>
  </div>
</section>

<!-- ##### SECTION: MARKUP / AREA EXPLAINER ##### -->
<div class="band">
<section class="sec">
  <div class="wrap">
    <div class="two-col">
      <div class="prose" data-rev>
        <div class="eyebrow">Plumbing explained</div>
        <h2>${c.h2}</h2>
        ${cityBlocks(c.body)}
      </div>
      <div class="prose" data-rev>
        ${cityBlocks(c.side)}
      </div>
    </div>
  </div>
</section>
</div>

<!-- ##### SECTION: MARKUP / AREA SERVICES ##### -->
<div class="band band-navy">
<section class="sec">
  <div class="wrap">
    <div class="eyebrow" data-rev>Services</div>
    <h2 data-rev style="font-size:clamp(26px,3.1vw,40px);margin-top:18px">Plumbing services in ${c.name}</h2>
    <div class="rel-grid" data-rev style="margin-top:30px">
      ${cityFeatured(c).map(s => `<a class="rel" href="../services/${s.slug}.html"><b>${s.name}</b><span>${s.tag}</span></a>`).join('\n      ')}
    </div>
    <div style="margin-top:34px" data-rev>
      <a class="btn" href="../services/index.html">
        <span class="dot"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>
        See every service
      </a>
    </div>
  </div>
</section>
</div>

<!-- ##### SECTION: MARKUP / MORE AREAS ##### -->
<div class="band">
<section class="sec">
  <div class="wrap">
    <div class="eyebrow" data-rev>Service area</div>
    <h2 data-rev style="font-size:clamp(26px,3.1vw,40px);margin-top:18px">More areas we cover</h2>
    <ul class="area-list" data-rev style="margin-top:26px;max-width:640px">
      ${citySiblings(c).map(x => `<li><a href="${x.slug}.html">${x.name}</a></li>`).join('\n      ')}
      <li><a href="index.html">All areas</a></li>
    </ul>
  </div>
</section>
</div>

${areaCta(`Need a plumber in ${c.name}?`)}${faqSection(c, `Common questions about plumbing in ${c.name}`, 'band')}
${tail(1)}`;
}

function areasIndexPage(){
  return `${areaHead('index.html', 'Areas We Cover in the South Bay, CA',
    `The South Bay areas ${BIZ.legal} covers from its shop in Hawthorne, CA. Pick your area. CA Lic. No ${BIZ.lic}.`)}
<main>
<!-- ##### SECTION: MARKUP / AREAS HERO ##### -->
<section class="svc-hero">
  <div class="wrap">
    <div data-rev style="max-width:62ch">
      <div class="crumbs"><a href="../index.html">Home</a><span>/</span> Areas</div>
      <h1>Areas we cover</h1>
      <p class="lede">${BIZ.legal} works across the South Bay, Los Angeles County, from a shop at ${BIZ.addr1}, ${BIZ.addr2}. Pick your area below.</p>
      <div class="cta">
        <button class="btn btn-solid" type="button" data-book>Book a visit</button>
        <a class="btn btn-ghost" href="tel:${BIZ.tel}">Call ${BIZ.phone}</a>
      </div>
    </div>
  </div>
</section>

<!-- ##### SECTION: MARKUP / AREAS GRID ##### -->
<div class="band">
<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="idx-grid" data-rev>
      ${CITIES.map(c => card(`${c.slug}.html`, BY_SLUG[c.lead].icon, c.name, `Explained on this page: ${c.topic}.`, 'Open page', 'h2')).join('\n      ')}
    </div>
  </div>
</section>
</div>

${areaCta('Not sure we cover your street?')}
${tail(1)}`;
}

/* ---------------------------------------------------------------- write */
fs.mkdirSync(OUT, { recursive: true });
SERVICES.forEach(s => {
  fs.writeFileSync(path.join(OUT, s.slug + '.html'), servicePage(s), 'utf8');
});
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage(), 'utf8');

const AREAS_OUT = path.join(ROOT, 'areas');
fs.mkdirSync(AREAS_OUT, { recursive: true });
CITIES.forEach(c => {
  fs.writeFileSync(path.join(AREAS_OUT, c.slug + '.html'), cityPage(c), 'utf8');
});
fs.writeFileSync(path.join(AREAS_OUT, 'index.html'), areasIndexPage(), 'utf8');

/* Emit the shared chrome so index.html can be kept in sync by hand. */
fs.writeFileSync(path.join(__dirname, "footer-root.html"), footer(0), 'utf8');
fs.writeFileSync(path.join(__dirname, "nav-root.html"), nav(0), 'utf8');
fs.writeFileSync(path.join(__dirname, "topbar-root.html"), topbar(), 'utf8');
fs.writeFileSync(path.join(__dirname, "sticky-root.html"), stickyBar(), 'utf8');
fs.writeFileSync(path.join(__dirname, "scripts-root.html"), scripts(0), 'utf8');
/* The homepage shows only the calls we actually get most of. Everything else
   lives one click away on services/index.html. */
const FEATURED = [
  'emergency-plumbing', 'drain-cleaning', 'water-heaters',
  'water-leak-detection', 'slab-leak-repair', 'repiping'
];
fs.writeFileSync(path.join(__dirname, "services-grid-root.html"),
  FEATURED.map(sl => BY_SLUG[sl]).map(s => card(`services/${s.slug}.html`, s.icon, s.name, s.card, 'Read more', 'h3')).join('\n      '), 'utf8');

/* robots.txt and sitemap.xml, from the same page list written above. The
   Sitemap: line and sitemap.xml exist only while SITE_URL is set; a stale
   sitemap.xml is deleted when it is empty. No lastmod (no recorded dates). */
const PUBLIC_PAGES = ['index.html', 'services/index.html',
  ...SERVICES.map(s => `services/${s.slug}.html`),
  'areas/index.html', ...CITIES.map(c => `areas/${c.slug}.html`)];
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /admin.html
Disallow: /operator.html
Disallow: /api/
${SITE_URL ? `
Sitemap: ${SITE_URL}/sitemap.xml
` : ''}`, 'utf8');
const SITEMAP = path.join(ROOT, 'sitemap.xml');
if (SITE_URL) {
  fs.writeFileSync(SITEMAP, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PUBLIC_PAGES.map(p => `  <url><loc>${pageUrl(p)}</loc></url>`).join('\n')}
</urlset>
`, 'utf8');
} else if (fs.existsSync(SITEMAP)) {
  fs.unlinkSync(SITEMAP);
}

console.log('wrote', SERVICES.length + 1, 'pages to', OUT);
console.log('wrote', CITIES.length + 1, 'pages to', AREAS_OUT);
console.log('wrote robots.txt' + (SITE_URL ? ' and sitemap.xml' : ' (SITE_URL empty: no Sitemap line, no sitemap.xml)'));

/* index.html is hand-maintained; its URL-dependent head tags live in the
   seo:head / seo:plumber blocks, rewritten from SITE_URL and BIZ above. A
   refusal fails the build. Skipped only when the tables are read by
   .claude/skills/geo-rewrite/scripts/lint-faq.cjs, which evaluates this file
   in a sandbox that blocks child_process. */
if (require.main === module) {
  require('child_process').execFileSync(process.execPath,
    [path.join(ROOT, '.claude/skills/seo-apply-fixes/scripts/sync-index-head.cjs'), '--root', ROOT],
    { stdio: 'inherit' });
}
