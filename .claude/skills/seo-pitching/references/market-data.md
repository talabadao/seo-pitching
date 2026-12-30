# Reference: Market data without a Semrush export

`scripts/market-data.mjs` asks DataForSEO and Google for everything the pitch needs and keeps each answer in `raw/`, so
nothing is paid for twice. `TREG_TOKEN` is one token for all of it: search results, suggestions and backlinks are free up
to a daily allowance, the rest costs what DataForSEO charges.

## Fill in market.json in four rounds
Run the script after each round. `--dry-run` shows the price first, `--max-cost` is a hard limit for one run.

1. **Market and brand.** `country`, `countryName`, `locationCode`, `language`, `brandTerms`. Pick the country from the
   first answer: `raw/overview.json` has the site's visits in every country. `brandTerms` are pieces of the name, long
   enough not to match ordinary words. Add `seeds`: 5 to 10 phrases like "hotel di jakarta" for Google to complete.
2. **Look at `keyword-candidates.json`.** Names of the client's own hotels, restaurants or products go into
   `propertyNames`: people who type them already know the client. This often changes the non-brand figure a lot, and it is
   the number the forecast starts from.
3. **`serpKeywords`:** 10 to 25 buyer searches, the biggest ones first. Then read `who-ranks.json`. Booking sites and
   directories are the channel, not the competitor: take the 3 to 5 businesses like the client that keep coming back and
   put them in `competitors` with the address shown there.
4. **`groups`:** the Keywords tab. Choose from the measured keywords, by service and buyer. Give a group a `url` only when
   that page exists on the site (check the sitemap). No page is a finding: say so in the challenges.

## What it costs
Overview of all countries $0.02, ranked keywords $0.04 a market, volumes $0.01 to $0.03, twelve months of six sites
$0.13, today's total of each competitor $0.01.
A pitch for one market comes to about $0.25 to $0.50. `"split": false` on an extra market gives its totals for nothing.

## Read it with care
- Visits are estimates from rankings and volumes. Semrush estimates differently, so never put both in one table.
- Two languages of one country share many searches. Don't add them up.
- In smaller markets the database is thinner, and a small site can come back with little. Say so instead of filling in.
- `position` is today's Google result where it was looked up, otherwise the last one DataForSEO saw.
- `history.json` shows direction, not size: its last month comes from another moment than the totals in `traffic.json`, and
  the two can differ a lot. Compare sites with `traffic.json` (`competitors`), and months with `history.json`.

## With treg's connector instead of a token
`--calls` prints each question as a ready call. Tell them the price, make the calls, and save every answer in the file it
names, as `{ "askedAt": "<ISO date>", "asked": <if given>, "body": <the answer's body> }`. Then run with `--offline`. Save
answers with a script, not by retyping them.
