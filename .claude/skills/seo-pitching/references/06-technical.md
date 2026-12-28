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

### A. Our own audit
```bash
node scripts/site-audit.mjs https://www.<client-site> --max 200 --browser 12 --out output/<client-slug>/audit
node scripts/sf-import.mjs output/<client-slug>/audit/issues.csv --out output/<client-slug>/tech.json
```
The first command reads the site and checks it against the whole issue library: 212 issues from the HTML alone, more with
`--browser` (needs Playwright), axe-core (`npm i --no-save axe-core`) and the PageSpeed key that comes with the tool. It writes
`audit.json` with up to 100 addresses per issue, `issues.csv` with Screaming Frog's columns, and `report.md`, which also
lists what wasn't checked. The second command turns that into `tech.json`. The score in `audit.json` is the script's own:
don't call it Google's or Screaming Frog's.

It keeps to robots.txt and stops when a site turns crawlers away; then use B. For one hotel of a chain, give the hotel's
own address: only the pages belonging to it are read. In a cloud session the client's site has to be in the environment's network
access. `scripts/crawler.mjs` is the earlier, smaller crawler.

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
issues that Screaming Frog adds later get in.

### Where the issue list comes from
`issue-taxonomy.json` has all 324 issues of the public Screaming Frog library, read on 28 Dec 2026 as the site's robots.txt
allows. Names, types and priorities match its exports; the explanations are our own, because theirs are copyrighted. An
export of a real crawl still wins over our counts: it reads the whole site.

## Feed the Overview tab
From the audit, push the top 2–3 **P1/High** issues into Overview → CHALLENGES → Technical (each with
Source `Screaming Frog` or `Data`), and the health **score** + P1/P2/P3 counts into the narrative.

## Taxonomy
`templates/screaming-frog/issue-taxonomy.json` holds the 324 library issues in 24 groups, and 53 names of our own
(`own: true`), with
`issueType`, `priority`, `impact`, `description`, `howToFix`. Add new issues there (keep ids stable) rather
than inventing names inline — this keeps every client's Technical tab consistent. Source of truth for names:
https://www.screamingfrog.co.uk/seo-spider/issues/

`templates/screaming-frog/issue-library.md` explains each issue in full: why it matters, when it counts, an example, the
steps to fix it and further reading. Search it for the issue's id when you write the finding for a client.
