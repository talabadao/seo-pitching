# Reference: Tab 3 — Keywords (potential keywords by topic)

Mirrors the master template's **Keywords** tab (the evolved Sydney Lodges layout).

## Columns (master layout — write from row 3, headers in row 2, col B onward)
`Category | Sub-Category | Keyword (EN) | Search volume | Type | Matched URL on Website`

- **Category** = top-level priority cluster, e.g. `Branded`, `Accommodation`, `Meetings & Events`, `Offer`.
  Only the first row of a category carries the label (blank for subsequent rows in that group).
- **Sub-Category** = the intent/segment within the category, e.g. `Family`, `Couple`, `Location`,
  `Business Hotel`, `Wedding Hotel`. Blank after the first row of a sub-group.
- **Keyword (EN)** — one buyer/commercial keyword per row, grouped under its category/sub, volume desc.
- **Search volume** — monthly volume. Exact number, or the `1-10` band for very-low-volume terms.
- **Type** — the page type that should own it: `Page`, `Blog`, or `Blog/Page`.
- **Matched URL on Website** — the existing client URL that targets it (blank = content gap → new page needed).
  Find matches from the `ranked-keywords`/site crawl; a blank here is a strong pitch point ("no page for this").

## How to build the list
1. Start from **seed keywords** (member input / Asana scope) and **competitor-ranked keywords**:
   - `node scripts/dataforseo.mjs ranked-keywords <competitor-domain> --location <market> --limit 300`
   - `node scripts/dataforseo.mjs keyword-ideas "<seed>" --location <market> --limit 300`
   - `node scripts/dataforseo.mjs search-volume "kw1,kw2,kw3" --location <market>` to fill volumes for a
     hand-picked list.
   - Or ingest a pasted Semrush keyword export (credit Semrush) — see `data-sources.md`.
2. **Filter to commercial/buyer intent** relevant to the client's core categories. Drop pure-informational
   and off-category terms. Prefer: transactional, package, commercial, and local-intent keywords.
3. **Cluster into Category → Sub-Category** by product/service line and buyer segment/intent (e.g.
   `Accommodation → Location`, `Accommodation → Family`, `Meetings & Events → Business Hotel`,
   `Offer`). Order categories by revenue priority; keywords within a sub-group by volume desc.
4. Keep a small **Branded** group at the top (brand terms), but the pitch is about **non-branded** headroom —
   that's the growth story and the forecast input.

## Priority & intent (for the forecast + talking points)
Treat the top categories as priority clusters (core revenue first). Note dominant intent per cluster
(`Transactional | Commercial | Package | Local`). The **sum of the non-branded keyword volumes is the
`--addressable` input** to the forecast (step 5) — keep it consistent with what's on this tab.

## Rules
- Real volumes only (tool or export). Never invent volumes; use the `1-10` band when that's all that's known.
- De-duplicate keywords; keep the highest-volume variant as the head term.
