# Reference: the GEO snapshot in the pitch sheet

How to run the snapshot is in the geo-snapshot skill. This page covers where its results go on the Overview tab.
The file is `output/<client-slug>/geo.json`.

| Sheet cells | From `geo.json` |
| --- | --- |
| `E9` AI Visibility | `headline.visibilityPct` |
| `E10` GEO Report | "<Client>: GEO visibility snapshot", linked to the published Studio report once there is one |
| `D33:H38` competitor ranking | `geoSnapshot.competitors`: name, `visibilityPct`, `sovPct`, `listedFirst`, `role` |
| `D40:E42` by engine | `byEngine`: name, `targetVisibilityPct`. Leave out an engine with `answersCount` 0 |
| `D44:E49` most cited sites | `citationSources`: `domain`, `answersCount` |

Then add a native bar chart of the competitor visibility column beside the table.

The questions where the client scored 0% and a rival was named (`prompts`, lowest `coveragePct`) feed
Overview → CHALLENGES and the talking points.

## What the numbers mean
- **Visibility**: answers naming the brand ÷ all answers. A question Google shows no AI Overview for isn't an answer,
  and a failed call isn't either. `headline.failedAnswers` says how many failed.
- **Share of voice**: a brand's mentions ÷ all brand mentions, one per answer.
- **Coverage**: of the engines that answered a question, the share that name the client.
- Answers vary from one asking to the next, so this is a snapshot. With 30 questions on two engines, one answer is
  worth about 2 points.
