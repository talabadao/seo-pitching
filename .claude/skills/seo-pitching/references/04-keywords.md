# Reference: Tab 3 — Keywords (potential keywords by topic)

Mirrors the master template's **Keywords** tab. Save the same rows as `output/<client-slug>/keywords.json`.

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
> **PRIMARY INPUT = the member's Semrush keyword export.** Do **not** generate a keyword list from scratch.
> The team runs Semrush (Keyword Magic / Organic Research / competitor Organic Positions) and gives you the
> export (CSV/XLSX or pasted). Your job is to **filter + cluster**, not invent. **If no keyword file has been
> provided yet, pause and ask for it** before building this tab (an un-sourced list isn't acceptable).

1. **Ingest the Semrush keyword export** (keyword + volume, and where present intent/KD/URL). Keep Semrush's
   volumes verbatim and credit the source (`Source: Semrush, <date>`). See `data-sources.md` for ingesting
   screenshots vs CSV (CSV is far more reliable than OCR — ask for the CSV/XLSX when possible).
2. **Filter to commercial/buyer intent** relevant to the client's core categories. Drop pure-informational,
   off-category and irrelevant terms. Prefer transactional, package, commercial and local-intent keywords.
3. **Cluster into Category → Sub-Category** by product/service line and buyer segment/intent (e.g.
   `Buffet & Brunch → Buffet`, `Chinese Dining → Dim Sum`, `Meetings & Events → Business Hotel`). Order
   categories by revenue priority; keywords within a sub-group by volume desc.
4. Keep a small **Branded** group at the top (brand terms), but the pitch is about **non-branded** headroom —
   that's the growth story and the forecast input.

**DataForSEO is supplementary**, not the source of the list: use it only to fill missing volumes
(`search-volume "kw1,kw2,…"`), expand a thin seed (`keyword-ideas "<seed>"`), pull competitor-ranked keywords
(`ranked-keywords <competitor-domain>`), or find the **Matched URL** for each keyword. Add localized variants
(Bahasa/JP/ZH, etc.) when the market needs them — ideally from a Semrush export in that language.

## Priority & intent (for the forecast + talking points)
Treat the top categories as priority clusters (core revenue first). Note dominant intent per cluster
(`Transactional | Commercial | Package | Local`). The **sum of the non-branded keyword volumes is the
`--addressable` input** to the forecast (step 5) — keep it consistent with what's on this tab.

## Rules
- Real volumes only (tool or export). Never invent volumes; use the `1-10` band when that's all that's known.
- De-duplicate keywords; keep the highest-volume variant as the head term.
