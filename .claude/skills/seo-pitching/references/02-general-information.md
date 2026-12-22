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

## Competitor rows
List 3–5 real competitors with an estimated monthly sessions figure in col C:
```
Competitor | St Marks Randwick      | 796 sessions / month
           | The Alison Randwick    | 1.2K sessions / month
           | Pullman Sydney Airport | 4.4K sessions / month
```
Source competitors from: the member's input, Asana, and `scripts/dataforseo.mjs competitors <domain>`.
Get sessions/month from `scripts/dataforseo.mjs domain-overview <competitor-domain>` (`organicTrafficEstimate`)
or a pasted Semrush competitor screenshot (credit Semrush). Format large numbers as `1.2K`, `4.4K`.

## Rules
- Prefer specifics over marketing language; a consultant reads this first.
- If a value is inferred (not from Asana), it's fine — but don't invent a number; leave sessions blank if
  you have no data source for it.
- Keep positioning to one line; keep customer/market lists to ~4–6 bullets.
