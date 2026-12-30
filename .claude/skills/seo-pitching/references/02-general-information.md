# Reference: Tab 1 — General Information

Mirrors the master template's **General Information** tab (gridlines hidden, 6 columns). It is the brief
the whole pitch hangs on. Keep it short, factual, and sourced.

## Layout (label in col A, value from col B; competitor rows span B–C)

| Row label (col A) | Value (col B) | Notes |
| --- | --- | --- |
| Client | Client name | from Asana |
| Website | Live https URL | from Asana, verified |
| Industry | e.g. "Hotel & Lodge Accommodation" | Asana or inferred from site |
| Positioning | e.g. "Economy / Mid-Scale – affordable, convenient" | from site/about + market |
| Location | e.g. "Sydney, New South Wales, Australia" | primary location |
| Target Customers | bullet list (one per line, `- `) | from Asana "Audiences" + site |
| Target Languages | e.g. "English" (or "English, Vietnamese") | from Asana |
| Target Markets | bullet list (primary first, `- `) | from Asana "Location to target" |
| Competitor | name (col B) + "`<N> sessions / month`" (col C) | 3–5 rows; see below |

## Competitor discovery (how to find the competitor set)
Find competitors **from the SERP**, not from the model's general knowledge. Method, in order:
1. **Asana notes first** — if the task lists known competitors or "aspirational/benchmark" sites, start there.
2. **SERP research (primary method).** `market-data.mjs` does this for `serpKeywords` and writes `who-ranks.json`. By hand, run the SERP for the client's **main product/service keywords** and
   collect who actually ranks:
   ```
   node scripts/dataforseo.mjs serp "<main keyword>" --location <market> --depth 10
   ```
   Do this for the 5–10 core category keywords (e.g. for a Jakarta hotel-dining client: `buffet jakarta`,
   `sunday brunch jakarta`, `dim sum jakarta`, `omakase jakarta`, `fine dining mega kuningan`). Aggregate the
   ranking domains across those SERPs; the domains that recur = the real SERP competitors for this niche.
   (SERP-on-keywords is better than domain-level competitors for a specific product line like dining.)
3. **Supplement** with `scripts/dataforseo.mjs competitors <domain>` (domain-level organic competitors) and the
   member's own input. De-dupe, resolve to brand names, and keep the 3–6 most relevant.

> A cloud session with a restricted network may block DataForSEO. Then ask the member for the SERP or competitor
> data, or run this step on Desktop. General web search is not a substitute for who actually ranks.

## Competitor rows
List 3–6 real competitors; monthly sessions figure in col C:
```
Competitor | <Competitor A> | 796 sessions / month
           | <Competitor B> | 1.2K sessions / month
           | <Competitor C> | 4.4K sessions / month
```
Get sessions/month from `traffic.json` (`competitors`), `scripts/dataforseo.mjs domain-overview <competitor-domain>` (`organicTrafficEstimate`)
or a pasted Semrush competitor screenshot (credit Semrush). Format large numbers as `1.2K`, `4.4K`. Leave
blank if no data source (don't invent).

## Rules
- Prefer specifics over marketing language; a consultant reads this first.
- If a value is inferred (not from Asana), it's fine — but don't invent a number; leave sessions blank if
  you have no data source for it.
- Keep positioning to one line; keep customer/market lists to ~4–6 bullets.
