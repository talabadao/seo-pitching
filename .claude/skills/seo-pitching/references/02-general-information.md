# Reference: Tab 1 — General Information

The brief the whole pitch hangs on: short, factual, sourced. `sheet.mjs` fills it from `brief.json` and `traffic.json`.

| Row | From `brief.json` | Notes |
| --- | --- | --- |
| Client, Website, Industry | `client`, `website`, `industry` | Website as the live https address |
| Positioning | `positioning` | One line, from the site and the market: "Economy, affordable and close to the hospital" |
| Location | `location` | Where the business is |
| Main market, Also compared | `targetMarkets` | Main one first, then up to three |
| Target customers | `targetCustomers` | 4 to 6 short lines |
| Target languages, Scope of work | `targetLanguages`, `scope` | |
| Prepared by | `agency` | `hop` or `artemis`. It also sets the colours |

## Finding competitors
From who ranks, not from general knowledge:
1. **The brief first**: competitors or benchmark sites the client named.
2. **Search results** for the 5 to 10 main service keywords: `node scripts/dataforseo.mjs serp "<keyword>" --location <market> --depth 10`, or the DataForSEO connector. The sites that keep coming back are the real competitors for this service. Leave out booking sites, directories and media.
3. **Supplement** with `dataforseo.mjs competitors <domain>` and what the person knows.

The team's-site route does this by itself. The tab has room for 4, the ones the client itself would name. Traffic comes from `traffic.json`; without data it stays blank.

## Rules
- Specifics over marketing language: a consultant reads this first.
- An inferred value is fine for text, with a word about where it came from in your message. Never for a number.
