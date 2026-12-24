# Reference: the Google Sheet

One Sheet per pitch, copied from the team's template (`masterTemplateId` in `config/team.json`). `scripts/sheet.mjs` works out what to write where; you send it with the Google Drive and Sheets connectors.

## The template
| Tab | Holds | Calculated by the Sheet itself |
| --- | --- | --- |
| General Information | Brief, competitors, traffic chart | Totals, size against the client |
| Overview | Headline figures, markets, demand by topic, sample rankings, challenges, goals, KPIs | Everything except markets, challenges and goals |
| AI Visibility | Brand ranking, engines, buyer questions, cited sites | Headline figures, bars |
| Keywords | One row per keyword | The line of totals at the top |
| Performance Forecast | Assumptions, chart, 12 months, visibility target | All months, from the yellow cells |
| Technical | Recommendations, most urgent first | Counts per priority |

Cells with formulas are never written to. If a figure looks wrong, correct its input.

## Make the copy
1. Drive connector, `copy_file`: `fileId` = `masterTemplateId`, title `SEO/GEO Proposal - <Client>` (the property's name when a client has several), `parentId` = `pitchFolderId` from `config/team.json` when it is set. Without a folder the copy lands in the person's own Drive: say so, and that colleagues need it shared with them.
2. Never write in the template itself. If it can't be opened, the person's Google account has no access: ask them to request it from the team.
3. Keep the Sheet's address in `brief.json` as `pitchingFileUrl`.

## Fill it
```bash
node scripts/sheet.mjs output/<client-slug> --agency hop
```
`--agency artemis` for Artemis Digital, or put `"agency"` in `brief.json`. It writes `sheet.json`. Then, on the copy:
1. `clear` → one `batch_clear_values` call.
2. `writes` → one `update_values` call each, `range` and `values` exactly as they are. `null` skips a merged cell: keep it. They don't depend on each other, so send several at a time.
3. `requests` → one `update_spreadsheet` call: the agency's colours and the row heights.
4. **Check:** read each cell in `check` with `get_values`. It must show that figure (formatted, so 1218 shows as +1,218). If one doesn't, a write was missed or changed on the way: compare that tab with `sheet.json` and send it again. Don't type the right figure over the formula.
5. Read Overview once from top to bottom, and look for `#REF!`, `#N/A` and text that is cut off.

Run it again whenever a file changes. It fills in what exists and says what is still missing, so the Sheet can be shared early and grow.

## What you write yourself
The script takes these from two files you make:
- `summary.json`: `"challenges": [{ "area", "text", "evidence" }]` (up to 5), `"goals": ["…"]` (up to 4), and `"citations": { "<site>": "what to do there" }` for the cited sites.
- `technical.json`: `"recommendations": [{ "priority", "problem", "recommendation", "todo": ["1. …"], "impact", "effort", "theme" }]`. Priority is `P0 Critical`, `P1 High` or `P2 Medium`; effort is `Days`, `1-2 weeks`, `3-4 weeks` or `Over a month`.

## If they change something in the Sheet
- **Yellow cells** in Performance Forecast are theirs to change; the Sheet recalculates. Before the proposal is made, read them and run `forecast.mjs` with the same values (`--coverage`, `--ctr`, `--high-coverage`, `--high-ctr`, `--ai-share`, `--cvr`), so the proposal shows the same forecast.
- **Text** they rewrote: put it in `summary.json` or `technical.json` before you run `sheet.mjs` again, or it is overwritten.
- **Before the Sheet goes to a client**, replace the Proposal link: it opens the editor. Use the client link from the Studio.

## Changing the template
Anyone with edit access can restyle it: colours come from the theme, so new cells should use theme colours. Moving or adding rows means changing the ranges in `scripts/sheet.mjs` and its tests too. A new template file also needs its id and tab ids in `config/team.json`.
