# How it fits together

```
brief ─► market.json ─► market-data.mjs ─► traffic, rankings, keywords, history .json ─┐
                                                                                     ├─► Google Sheet (5 tabs)
forecast.mjs ─► forecast.json     geo-snapshot.mjs ─► geo.json                         │
site-audit.mjs ─► sf-import.mjs ─► tech.json  traffic.json   rankings.json ─────────────┴─► proposal-data.mjs
                                                                                              │
                                                             web Studio ◄── proposal-data.json
```

| Part | Does | Why there |
| --- | --- | --- |
| Skills | Decide what to do next, read sites, group keywords, write prose | Needs judgement |
| Scripts | Measure and calculate | Must give the same answer twice and be testable |
| Connectors | Read Asana, fill the Sheet | The person's own access, no keys to manage |
| `output/<client>/` | Holds each step's result | A pitch can stop and resume, and every number can be traced |

## The contract with the web edition
`schema/proposal-data.schema.json` describes the file. Only `meta` is required: a section with no data is left out, and a
single unknown figure is `null`. `sources` says where each section came from. `proposal-data.mjs` writes it and refuses
test data, unsourced files and forecasts that don't match their own inputs. The Studio turns a missing section into a
block that waits for data and stays hidden from the client.

The web edition also reads `geo.json` directly, for a snapshot on its own.

## Keys
`scripts/lib/cli.mjs` looks in the shell first, then `.env` in the current folder, then
`~/.config/seo-pitching/.env`, then `.env` in the repo. The one under the home folder survives plugin updates.
