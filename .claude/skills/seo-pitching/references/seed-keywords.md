# Reference: Seed keywords

Before the Keywords tab exists, you write a **seed keyword list** to expand in **Semrush** (Keyword Magic Tool) or with
DataForSEO (`keyword-ideas`). You do **not** finalize keywords here — you give
good seeds so the tool returns a rich, on-topic list that you later sort (`04-keywords.md`).

## Inputs to derive seeds from
1. **Asana brief** — Industry, Primary Product Line / services, Audiences, Locations, Languages.
2. **Client website** (Desktop) — the real product/service lines, category pages and how they name things.
3. **Competitor SERP research** (Desktop) — `scripts/dataforseo.mjs serp "<head term>"` for the obvious head
   terms to see who ranks; optionally `dataforseo.mjs ranked-keywords <competitor-domain> --limit 100` to see
   the categories competitors win, which suggests seed themes you'd otherwise miss.

## How to build the seed list
- **One group per product/service category** the client actually offers (from the site, not invented). Each
  group = a few **head seeds** (2–4 words), broad enough for Semrush to expand.
- Add **modifiers** that match buyer intent and the market: location (`jakarta`, `mega kuningan`), intent
  (`best`, `near me`, `price`, `booking`, `reservation`), and occasion/segment (`family`, `business`,
  `romantic`, `halal`, `private`). Keep modifiers as separate seeds too, so Semrush expands each axis.
- Cover the **target languages** — give seeds in English **and** the other target languages (e.g. Bahasa,
  Japanese, Chinese) so the member can run a Semrush database per language/market.
- Keep it to roughly **15–40 seeds**, grouped. More than that and Semrush expansion gets noisy.

## Output format (hand this to the member)
A simple grouped list they can copy, e.g. for a hotel restaurant group in Jakarta:
```
Buffet & Brunch:   buffet jakarta · sunday brunch jakarta · hotel buffet · all you can eat jakarta
Chinese / Dim Sum: dim sum jakarta · cantonese restaurant jakarta · chinese restaurant jakarta
Japanese:          japanese restaurant jakarta · omakase jakarta · sushi jakarta · teppanyaki jakarta
Local / venue:     restaurant mega kuningan · fine dining jakarta · private dining jakarta
Occasion:          romantic dinner jakarta · business dinner jakarta · birthday dinner jakarta
Bahasa variants:   restoran jakarta · dimsum jakarta · restoran jepang jakarta · brunch jakarta
```
Send them with the export steps in `semrush-export.md`: broad seeds go in Keyword Magic, one export each. With DataForSEO, the
same seeds go in one `keyword-ideas` call.

## Then
Don't build the Keywords tab from the seeds: wait for the data. Meanwhile do the GEO snapshot and the site crawl.
