# Reference: Tab 5 — Technical (audit)

The master's **Technical** tab is **consultative recommendations**, not a raw
Screaming Frog dump. The crawler / SF export is the *evidence layer*; the agent turns findings into
prioritised, client-readable recommendations. Every recommendation still traces to a taxonomy issue id.

## Columns (master layout — headers row 1, write from row 2)
`Priority | Recommendation | What to do | Expected impact | Effort | Theme | What's wrong, in plain terms`

- **Priority**: `P0 – Critical` | `P1 – High` | `P2 – Medium` (map taxonomy High→P0/P1, Medium→P1/P2, Low→P2;
  a High issue that blocks indexing/AI citation = P0).
- **Recommendation**: the action, one line (e.g. "Add accommodation, room, offer, review and FAQ structured data").
- **What to do**: concrete numbered steps (specific to this site — real URLs, counts, page names from the crawl).
- **Expected impact**: why it matters for SEO/GEO (tie to the buyer queries / AI answers at stake).
- **Effort**: `Low (days)` | `Medium (1–2 weeks)` | `Medium (2–3 weeks)` | `High`.
- **Theme**: e.g. `Identity & AI visibility`, `Crawl hygiene`, `Content`, `Technical base`.
- **What's wrong, in plain terms**: a short plain-English summary (the first P0 row can carry a "quick wins vs
  bigger fixes" overview, as in the reference sheet).
- Sort rows P0 → P1 → P2.

Group related taxonomy issues into one recommendation (e.g. all "Outside `<head>`" issues → one "fix head
placement" recommendation; 57 × 4xx + redirect chains → one "fix migration 404s/redirects" recommendation).
Keep the underlying issue ids + counts in `output/<client-slug>/tech.json` for the evidence trail and for the
Overview → CHALLENGES → Technical bullets.

## Two ways to get the data

### A. Desktop crawler (open network)
```bash
node scripts/crawler.mjs https://www.<client-site> --max 80 --out output/<client-slug>/tech.json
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

Use **`scripts/sf-import.mjs`** to parse the export:
```bash
node scripts/sf-import.mjs <issues_export.csv> --out output/<client-slug>/tech.json --update-taxonomy
```
It reads SF's columns (`Issue Name, Issue Type, Issue Priority, URLs, % of Total, Description, How To Fix`),
maps each to its taxonomy `id` + SEO/GEO `impact`, sorts by priority, and (with `--update-taxonomy`) adds any
issue SF reports that isn't in the taxonomy yet (flagged `review:true` so you can set its impact). This is how
the taxonomy grows to full coverage over time — from real SF exports, not guesses.

### Why we don't scrape screamingfrog.co.uk
The SF website is behind a bot wall (Cloudflare); bypassing it to scrape the ~300 documented issues is
off-limits, and unnecessary. **Screaming Frog's own export is the authoritative, always-current source** — it
already carries the exact Issue Name/Type/Priority/Description/How-To-Fix for every issue found on the crawl.
So `issue-taxonomy.json` is a curated **starter** (the common + crawler-detectable issues); it fills out to
SF's complete set as real exports are imported with `--update-taxonomy`. (The committed crawler in
`scripts/crawler.mjs` only detects the on-page/indexability subset; SF covers the rest.)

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
