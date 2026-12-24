# How it fits together

```
Asana task or brief ─► brief.json ─┬─► web.mjs start ─► project on the team's site ─► web.mjs wait / pull ─┐
                                   │        (DataForSEO research, AI answers, audit)                       │
                                   └─► Semrush CSV or dataforseo.mjs ─► keywords.mjs pool ─► topics.json   │
                                                                         ─► keywords.mjs sort ─────────────┤
                                                                                                           ▼
             keywords.json   traffic.json   rankings.json   geo.json  +  forecast.mjs ─► forecast.json
             crawler.mjs / sf-import.mjs ─► tech.json                 +  summary.json
                                         │                                      │
                                         ▼                                      ▼
                              sheet.mjs ─► Google Sheet          proposal-data.mjs --push ─► draft in the same project
```

| Part | Does | Why there |
| --- | --- | --- |
| Skills | Decide what to do next, read sites, group keywords, write prose | Needs judgement |
| Scripts | Measure, calculate, and say what goes in which cell | Must give the same answer twice and be testable |
| Connectors | Read Asana, fill the Sheet | The person's own access, no keys to manage |
| `output/<client>/` | Holds each step's result | A pitch can stop and resume, and every number can be traced |

## The contract with the web edition
`schema/proposal-data.schema.json` describes the file. Only `meta` is required: a section with no data is left out, and a
single unknown figure is `null`. `sources` says where each section came from. `proposal-data.mjs` writes it and refuses
test data, unsourced files and forecasts that don't match their own inputs. The Studio turns a missing section into a
block that waits for data and stays hidden from the client.

`proposal-data.mjs` calculates a forecast again from the `inputs` in `forecast.json`, so an edited month is refused.
`forecast.mjs` and the web's `forecast.ts` must give identical results; the first test in `tests/tools.test.mjs` and the web
share the same worked example.

The web edition also reads `geo.json` directly, for a snapshot on its own.

## Keys
`scripts/lib/cli.mjs` looks in the shell first, then `.env` in the current folder, then
`~/.config/seo-pitching/.env`, then `.env` in the repo. The one under the home folder survives plugin updates.
