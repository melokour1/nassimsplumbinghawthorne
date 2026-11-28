# seo-audit checklist

16 items. Each is pass or fail, decided by `scripts/audit.cjs` exactly as
written here. An item passes only if it passes on every page it applies to
(and on its site-level check, where it has one). Score = items passed out of
16. Each page also gets a pass rate: items passed / items that apply to it.

Terms used below:

- **Public page**: any `.html` file found by the script (see SKILL.md),
  except `admin.html` and `operator.html`.
- **Service page**: `services/<slug>.html`, not `services/index.html`.
- **City page**: `areas/<city-slug>.html`, not `areas/index.html`.
- **SITE_URL**: the `SITE_URL` constant in `tools/build-services.cjs`; if the
  constant is absent, the single origin shared by all canonical tags. Empty or
  not found = unknown.
- **This page's URL** (accepted forms): `SITE_URL/<path>`; for the home page
  also `SITE_URL/` and `SITE_URL`; for `<dir>/index.html` also
  `SITE_URL/<dir>/` and `SITE_URL/<dir>`. Extensionless URLs for other pages
  are not accepted.
- Text is measured after HTML entities are decoded (`&rsquo;` counts as one
  character) and runs of whitespace are collapsed. HTML comments, `<script>`
  bodies and `<style>` bodies are ignored.
- **SITE_URL flag**: `SITE_URL unknown — see reports/needs-from-owner.md`.

## Items

1. **Unique title within length.** Every public page. Pass when the `<head>`
   has exactly one `<title>`, its text is 30–60 characters inclusive, and no
   other public page has the same title (compared without regard to case).

2. **Unique meta description within length.** Every public page. Pass when
   the `<head>` has exactly one `<meta name="description">`, its content is
   70–160 characters inclusive, and no other public page has the same
   description (compared without regard to case).

3. **Exactly one H1.** Every public page. Pass when the page has exactly one
   `<h1>` tag. Zero fails; two or more fails.

4. **H2–H6 in order.** Every public page. All `<h1>`–`<h6>` tags are read in
   source order, including those in the nav and footer. Fail when a heading
   is more than one level deeper than the heading before it (`<h2>` then
   `<h4>` fails; `<h2>` then `<h3>` passes). Going back up any number of
   levels passes (`<h4>` then `<h2>`). The first heading is compared with
   level 1, so a page whose first heading is `<h3>` fails.

5. **Alt text on every image.** Every public page, every `<img>` tag. An
   image passes when it has an `alt` attribute with text. A decorative image
   passes when it has `alt=""` together with `aria-hidden="true"` or
   `role="presentation"` (or `role="none"`). It fails when the `alt`
   attribute is missing, or is empty without one of those two markers.
   Inline `<svg>` and CSS backgrounds are not images for this item.

6. **Canonical tag.** Every public page. Pass when the `<head>` has exactly
   one `<link rel="canonical">`, its `href` is an absolute `http(s)` URL, and
   it is this page's URL (self-referencing; accepted forms above). When
   SITE_URL is unknown the item fails on every page with the SITE_URL flag.

7. **Plumber schema valid and matching the NAP.** Applies to the home page
   (`index.html`) and to every other public page that has at least one
   `<script type="application/ld+json">` block. Pass when all of these hold:
   - every JSON-LD block on the page parses as JSON;
   - the home page has a top-level node (or `@graph` member) of `@type`
     `Plumber`;
   - every node of `@type` `Plumber` on the page, nested ones included (for
     example a Service `provider`), matches character for character:
     `name` = `Nassim's Plumbing LLC` (straight apostrophe),
     `address.streetAddress` = `4249 W 138th St #B`,
     `address.addressLocality` = `Hawthorne`,
     `address.addressRegion` = `CA`,
     `address.postalCode` = `90250`,
     `telephone` = `+13106179503` or `(310) 617-9503`;
   - no node has `aggregateRating`, `review` or `reviews`, and no node is of
     `@type` `Review` or `AggregateRating`;
   - no node has `openingHours` or `openingHoursSpecification`, unless
     `AGENTS.md` has a line `Opening hours (schema): <value>`. It has no such
     line today, so any opening-hours property fails.

   Telephone choice: only the two forms recorded in `AGENTS.md` are accepted —
   the link form without the `tel:` prefix (`+13106179503`, E.164) and the
   display form (`(310) 617-9503`). Any other spelling of the same number
   fails, including `+1-310-617-9503`, which the site used when this
   checklist was written.

8. **Service schema on each service page.** Every service page. Pass when the
   page has a JSON-LD node of `@type` `Service` in a block that parses.
   `services/index.html` and all other pages are not checked.

9. **robots.txt correct.** Site-level. Pass when all of these hold:
   - `robots.txt` exists at the site root;
   - it has a `User-agent: *` group;
   - no group disallows a public page (tested with each page's URL paths,
     for example `/`, `/index.html`, `/services/`, `/services/<slug>.html`)
     or a local file a public page loads (CSS, JS, images). Rules are matched
     the standard way: `*` and `$` wildcards, longest matching rule wins,
     `Allow` wins a tie;
   - the `User-agent: *` group disallows `/admin.html`, `/operator.html` and
     `/api/`;
   - there is at least one `Sitemap:` line and every one is an absolute
     `http(s)` URL; when SITE_URL is known it must be exactly
     `SITE_URL/sitemap.xml`.

10. **sitemap.xml lists every public page.** Site-level. Pass when
    `sitemap.xml` exists at the site root, every `<loc>` is an absolute URL
    that is the URL of a public page (accepted forms above), every public
    page is listed, and nothing else is listed (`admin.html`, `operator.html`,
    `/api/` and unknown URLs fail). When SITE_URL is unknown the item fails
    with the SITE_URL flag.

11. **admin.html and operator.html not indexable.** Site-level. For each of
    the two files that exists at the site root: pass when it has a
    `<meta name="robots">` whose content contains `noindex`. A file that does
    not exist is not checked.

12. **Internal links between service and city pages.** Pass when all of these
    hold:
    - at least one city page exists, and `areas/index.html` exists
      (site-level; if there are no city pages the item fails);
    - every service page has at least one `<a href>` that resolves to a city
      page;
    - every city page has at least one `<a href>` that resolves to a service
      page.

    Links to `areas/index.html` or `services/index.html` do not count.

13. **No broken internal links.** Every public page. Checked attributes:
    `href` on `<a>`, `<area>`, `<link>`; `src` on `<script>`, `<img>`,
    `<source>`, `<video>`, `<audio>`, `<iframe>`, `<embed>`, `<track>`;
    `srcset`; `poster`. A reference fails when:
    - it points to a local file that does not exist (file names are compared
      case-exactly; a link to a folder needs that folder's `index.html`);
    - it points outside the site root;
    - it has a `#fragment` and the target HTML file has no element with that
      `id` (or `<a name>`). A bare `#` passes.

    Absolute URLs that start with SITE_URL are treated as local. Not checked:
    other external URLs (never fetched), `mailto:`, `tel:`, `sms:`, `data:`
    and `javascript:` references, paths under `/_vercel/` (added by the host,
    not on disk), and `/api/<name>` when `api/<name>.js` exists.

14. **Mobile viewport meta.** Every public page. Pass when the `<head>` has a
    `<meta name="viewport">` whose content includes `width=device-width`.

15. **Open Graph tags.** Every public page. Pass when the `<head>` has
    `og:title`, `og:description`, `og:type`, `og:url` and `og:image`, each
    with non-empty content, and:
    - `og:url` is this page's URL (accepted forms above);
    - `og:image` is an absolute `http(s)` URL, and when it starts with
      SITE_URL the file exists on disk.

    When SITE_URL is unknown the item fails on every page with the SITE_URL
    flag (an `og:url` cannot be written); in that case `og:image` only needs
    to be non-empty and a missing `og:url` is not flagged a second time.

16. **Page weight within budget.** Every public page. Budget:
    - the HTML file is at most 100 KB (102,400 bytes);
    - the local files the page references add up to at most 1.5 MB
      (1,572,864 bytes), each file counted once: `<img>` `src` and `srcset`,
      `<script src>`, `<source>`/`<video>`/`<audio>` `src`, `poster`, and
      `<link>` with `rel` `stylesheet`, `icon`, `apple-touch-icon`, `preload`,
      `modulepreload` or `manifest`. The HTML file itself is not in this sum.

    Files on other domains, files loaded from inside CSS or by scripts, and
    `og:image` are not counted. The report always lists the five heaviest
    files of the site (for reference: `assets/logo.png` is about 306 KB).

## Not on this checklist

Anything else. Keyword use, copy quality, design, speed scores, structured
data beyond items 7 and 8, and external links are not scored here and are not
to be raised by this skill.
