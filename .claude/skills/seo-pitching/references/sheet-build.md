# Reference: Build the Google Sheet (clone master → fill)

The output is a Google Sheet cloned from a **master template** and filled via the Google connector tools
(no OAuth scripts needed — the member's Claude Code has Drive + Sheets connectors).

## Master template
> **TODO (Phase 2):** create/designate the canonical master and record its ID here.
> Current reference (the newest real template to model the master on):
> `SEO/GEO Proposal - Sydney Lodges` → `1N6THhd7Sbma2GWg5kqcNYzZ5IIS-jlHK4Y542QEGlCw`
> Tabs: **General Information · Overview · Keywords · Performance Forecast · Technical**.

Set the chosen master id once standardised:
```
MASTER_TEMPLATE_ID = "<fill in Phase 2>"
```

## Steps
1. **Clone** the master (Drive connector `copy_file`): source = `MASTER_TEMPLATE_ID`,
   name = `[SEO/GEO Proposal] <Client>`. This preserves all formatting, colours, frozen rows and charts.
2. **Read** the clone's tab/sheet ids (`get_spreadsheet`, fields `sheets.properties`).
3. **Fill each tab** with the Sheets connector:
   - `update_values` for data ranges (A1 notation per tab, see tab references for the column layout).
   - `update_formulas` where the template uses formulas (e.g. CTR × volume, % of total).
   - Write values market-by-market where a block has per-market columns (Overview block B).
   - For charts: if the master already has native charts bound to data ranges, just write the data and the
     charts update. Only add a chart (`update_spreadsheet` → addChart) when a block has none (e.g. a new GEO
     competitor bar chart or forecast stacked chart).
4. **GEO**: write `AI Visibility` + `GEO Report` on Overview; embed the GEO summary table/chart (and/or link
   the full report) per `geo-snapshot.md`.
5. **Attribution**: ensure each block's source cell is filled (`Data: DataForSEO`, `Source: Semrush …`, etc.).

## Fill order (so cross-references resolve)
General Information → Keywords (gives addressable volume) → Performance Forecast → Overview (needs forecast +
GEO + technical summaries) → Technical → back-fill Overview Challenges from Technical/GEO.

## After building
- Write the Sheet URL into the Asana task's **Pitching File** custom field (`update_tasks`) and add a short
  comment (`add_comment`) summarising what's in it + the 3 sharpest talking points.
- Keep per-client JSON artifacts (`output/<client>.brief.json`, `.dfs.json`, `geo.json`, `tech.json`) locally
  (gitignored) so a run can resume or be audited.

## Formatting rules (match the real sheets)
- Hide gridlines on presentation tabs (the master already does).
- Numbers: `1.2K`, `4.4K` for thousands; percentages with one decimal; volumes exact or the `1-10` band.
- Keep the template's fonts/colours — don't restyle per client. One brand look for all pitches.
- Don't delete template helper rows/labels; write into the value cells the template expects.
