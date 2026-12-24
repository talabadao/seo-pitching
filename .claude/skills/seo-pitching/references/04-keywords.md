# Reference: Tab 3 — Keywords (potential keywords by topic)

Mirrors the master template's **Keywords** tab. The rows are in `output/<client-slug>/keywords.json`.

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

## How to choose
`scripts/keywords.mjs pool` puts the exports in one list, `pool.json`, with an id per keyword. You write `topics.json`, and `keywords.mjs sort` copies the figures. Never write a keyword or volume from memory.

1. **Keep** what a buyer of this client's services types: transactional, package, commercial and local searches.
2. **Leave out** any brand name (a competitor, a booking site; the client's own go in Branded by themselves), things the client doesn't sell, places it doesn't serve, and terms too vague to show buying interest, such as "hotel". When unsure, leave it out: a smaller list the client recognises beats a large one they question.
3. **Group** into Category → Sub-Category by service and buyer (`Accommodation → Family`, `Meetings & Events → Wedding Hotel`), most valuable category first. 3 to 5 categories.
4. **`matrix`**: 10 to 14 keywords for the rankings table. Relevant, close to a purchase, varied, and with a high volume.
5. **`brands`**: the client and every competitor, with the name as people write it and its misspellings. This is what splits branded from non-branded traffic.
6. **Matched URL**: after sorting, fill `url` where a page of the client already targets the keyword (`ranked-keywords` gives the ranking page). Blank is a strong pitch point: no page for this.

Show them the categories with their totals before you fill the tab. It is the choice that shapes the proposal.

## What the forecast takes from here
The volume of non-branded keywords where the client isn't in the top 10. If you add or remove keywords, run `sort` and `forecast.mjs` again.

## Rules
- Real volumes only (tool or export). Never invent volumes; use the `1-10` band when that's all that's known.
- De-duplicate keywords; keep the highest-volume variant as the head term.
