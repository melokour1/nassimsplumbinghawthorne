# outreach-assets — build checklist

For the builder, before handing over. Each item is pass or fail. This checks
that the build is complete. It is not a grade: the auditor grades the pages
with design-audit. The letter in brackets is the `verify.cjs` check that
covers the item; items marked (look) are checked by eye.

1. `outreach/data.json` exists and was written by `collect.cjs` in this run, not edited by hand. (look)
2. Every number in `data.json` has a `source` file path, and the headline figures equal the figures in that source report. [A] [K]
3. Every number shown on every page is in `data.json` with a source. Only the phone, address, ZIP, licence, pixel sizes and dates are exempt. [B]
4. Every figure has a "Source: …" footnote under it that names its report file. [C]
5. A figure that is missing from the reports reads "not measured". No number stands in for it. [C] (look)
6. None of these words appears: review, rated, stars, guarantee, #1, years of experience. The one exception is the line "Search results are not guaranteed." [D]
7. No ranking, traffic, lead, revenue or timeline figure appears anywhere. (look)
8. Each Letter page carries "Search results are not guaranteed." [E]
9. The SEO audit summary and the pitch one-pager carry the figure rule: "Figures come only from this repo's own audit reports." [E]
10. Name, address, phone and licence match `AGENTS.md` character for character on every Letter page: `Nassim's Plumbing LLC`, `4249 W 138th St #B, Hawthorne, CA 90250`, `(310) 617-9503`, `CA Lic. No 1155035`. [E]
11. The SEO audit summary shows before and after scores for design, SEO and GEO, the per-item SEO table, pages added and changed, and open flags. (look)
12. The search-result mockups carry the label "Search result preview — illustrative", name no search engine, and show no stars, no review count and no position number. [E]
13. The mockups show the real title and meta description from the "before" git ref and from the working copy, for the home page and at least three service pages. (look)
14. The display address is `SITE_URL` when known. Otherwise it reads `your-domain` and the page says why. [E]
15. The pitch one-pager states only confirmed facts about the business, what was audited and fixed, the scores, and what the owner must supply from `reports/needs-from-owner.md`. (look)
16. Each social graphic shows the brand, "Quality Work. Honest Service.", `(310) 617-9503`, `CA Lic. No 1155035` and one service name from `AGENTS.md`, and makes no claim. [E]
17. No sample data is in `outreach/`, and no page there carries the sample banner. [F]
18. Every HTML or SVG file in `outreach/` has a PNG in `outreach/png/` and a PDF in `outreach/pdf/`, non-empty and not older than its source. [G]
19. Social PNGs are exactly 1080×1080 and 1200×630. Letter-page PNGs are at 2x. [H]
20. The PDFs of the SEO audit summary and the pitch one-pager are exactly one page. [I]
21. Fraunces and Inter loaded at export, every image loaded, and nothing sits outside its page or is cut off. [J]
22. The builder opened every PNG and saw: logo on its white tile, brand colours, nothing clipped, footnotes readable. (look)
23. `verify.cjs` ends with "all checks passed", and its output is in the handover note. (look)
24. Open flags are listed in the handover note: every missing report, every "not measured" figure, the `your-domain` placeholder. (look)
