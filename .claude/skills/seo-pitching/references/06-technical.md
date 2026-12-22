# Reference: Tab 5 — Technical (audit)

Mirrors the master template's **Technical** / **Technical Issuse** tab, which matches a Screaming Frog
issues export. Every row is tagged from `templates/screaming-frog/issue-taxonomy.json`.

## Columns (exact order)
`Issue Name | Issue Type | Issue Priority | URLs | % of Total | Description | How To Fix`
Internally also keep `Impact` (SEO + GEO | GEO | SEO | GEO + UX) and `Sample URLs`; add `Impact` as an
extra column on the Sheet if the member wants it (the PDF proposal uses it).

- **Issue Type**: `❗️Issue` | `⚠️Warning` | `Opportunity` (taxonomy `issueType`).
- **Issue Priority**: `High` | `Medium` | `Low` (taxonomy `priority`; Sheet also maps High→P1, Medium→P2, Low→P3).
- **URLs**: count of affected URLs. **% of Total**: URLs ÷ pages crawled.
- Sort rows by priority (High→Low), then by URL count desc.

## Two ways to get the data

### A. Desktop crawler (open network)
```bash
node scripts/crawler.mjs https://www.<client-site> --max 80 --out output/tech.json
```
Returns `{ pagesCrawled, score, statusLabel, counts:{P1,P2,P3}, issues:[...] }` already in tab shape
(`issueName`, `issueType`, `issuePriority`, `urls`, `pctOfTotal`, `impact`, `description`, `howToFix`,
`sampleUrls`). Covers on-page + indexability checks (titles, meta, H1/H2, canonicals, directives, viewport,
structured data, images alt, mixed content, low content, robots/sitemap/llms, 4xx/5xx). **Not** a full
Screaming Frog (no JS rendering, no Core Web Vitals, no full link graph) — note that on the tab.

### B. Screaming Frog export (most reliable, full coverage)
When the member runs Screaming Frog and pastes/exports the **Issues** report (CSV), parse it and map each
row's issue name to a taxonomy `id`. Screaming Frog's own columns already match this tab:
`Issue Name, Issue Type, Issue Priority, URLs, % of Total, Description, How To Fix`. Keep SF's numbers;
use the taxonomy only to add the `Impact` (SEO/GEO) tag and to normalise naming. If both A and B exist,
prefer B's counts and union any extra issue types the crawler found.

> A `scripts/sf-import.mjs` CSV parser is a Phase-2 add; until then, read the pasted CSV directly and map
> by issue name against `issue-taxonomy.json`.

## Feed the Overview tab
From the audit, push the top 2–3 **P1/High** issues into Overview → CHALLENGES → Technical (each with
Source `Screaming Frog` or `Data`), and the health **score** + P1/P2/P3 counts into the narrative.

## Taxonomy
`templates/screaming-frog/issue-taxonomy.json` holds ~50 issues across 20 categories (Response Codes,
Security, URL, Page Titles, Meta Description, H1/H2, Content, Images, Canonicals, Directives, Pagination,
Hreflang, Structured Data, Sitemaps, Links, JavaScript, PageSpeed, Accessibility, Mobile) with
`issueType`, `priority`, `impact`, `description`, `howToFix`. Add new issues there (keep ids stable) rather
than inventing names inline — this keeps every client's Technical tab consistent. Source of truth for names:
https://www.screamingfrog.co.uk/seo-spider/issues/
