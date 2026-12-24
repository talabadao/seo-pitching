# Reference: where keyword and traffic data comes from

One tool per client: either DataForSEO (through the team's site, your own login or the connector) or Semrush. `keywords.mjs` refuses a mix.

## The team's site
`scripts/web.mjs start` runs the whole research on AI Brand Mention with the team's accounts: DataForSEO for the client, up to four competitors, keyword ideas and up to three more countries, then the GEO snapshot and a site audit. `wait --seo` brings the files back in the format of the other routes. Data is kept there for 30 days, so running it again doesn't pay twice. Topics were sorted by Claude on the site: read them before you fill the Sheet, and say so if one doesn't fit the client.

## DataForSEO with your own login (`scripts/dataforseo.mjs`)
`DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD` in the key file. Save every result with `--out` in `output/<client-slug>/exports/`. The market goes in `--location "Australia" --language "English"`.

| Command | Use |
| --- | --- |
| `ranked-keywords <domain> --limit 1000` | Traffic and rankings: once for the client, once per competitor |
| `keyword-ideas "<seed 1>,<seed 2>,…" --limit 1000` | Search demand. Up to 200 seeds in one call |
| `serp "<keyword>" --depth 10` | Who really ranks: how to find competitors |
| `competitors <domain>` | Sites ranking for the same searches. Expect booking sites among them |
| `traffic-history <domain>` | The Historical column of the forecast tab |
| `search-volume "kw1,kw2"` | Volumes for a few exact keywords |

A call costs $0.01 plus $0.0001 per row, so one with 1,000 rows is about $0.11. Say the total before you start: client + 4 competitors + ideas is about $0.65 for one market. `--dry-run` shows a request without paying. Client data for other countries goes next to `topics.json`, not in `exports/`.

## DataForSEO connector
If the DataForSEO connector is on in Claude (Settings → Connectors → add `https://mcp.dataforseo.com/v3/mcp`), its answers arrive in the conversation, not in a file. That suits small lookups: a few SERPs to find competitors, the volume of ten keywords, one domain's totals. For lists of hundreds of keywords use the script or the site, because figures copied out of a conversation get dropped or changed.

## Semrush
`references/semrush-export.md` has the message to send and what each export is for.

## Attribution
Every block on a tab says where its numbers came from: `DataForSEO, <date>`, `Semrush, <date>`, `GEO snapshot, <date>` or `Screaming Frog`. Traffic is always the tool's estimate, not the client's own analytics: say so next to it.
