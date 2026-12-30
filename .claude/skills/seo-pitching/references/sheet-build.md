# Reference: Build the Google Sheet

## The quick way: build it with the script
`node scripts/pitch-sheet.mjs output/<client-slug>` writes `pitch.xlsx` from the client's files: the five tabs in the
team's look, the "Data - …" tabs and a list of sources. No figure passes through your hands, and nobody needs access to
the master template.

1. Write the words in `overview.json` (format: top of the script). Every challenge names the tab its number comes from.
2. Run the script and upload the file to Google Drive as `[SEO/GEO Proposal] <Client>`. It becomes a Google Sheet. If your
   Drive tool can't send files, ask them to drag it into Drive and open it with Google Sheets.
3. Read a few cells of each tab back, then add two line charts: "Data - History" on Overview, and the forecast columns on
   Performance Forecast.
4. The "Data - …" tabs keep their names and headers: the web app finds them by both. It reads a private Sheet once they are
   signed in with Google there, with an account that can open it. Never change a Sheet's sharing yourself.

## The other way: copy the master template and fill it
Use this when they want the master's exact layout.

The output is a Google Sheet cloned from a **master template** and filled via the Google connector tools
(no OAuth scripts needed — the member's Claude Code has Drive + Sheets connectors).

## Master template
**The master (copy it per client, never edit it):** `masterTemplateId` in `config/team.json`.
If you can't open it, the member's Google account hasn't been given access: ask them to request it from the team.
A team without the template can create a new spreadsheet with the five tabs and the cell map below.

It has 5 tabs with sample data removed (headers, labels, the KPI framework, formulas and formatting kept).
Sheet (tab) ids in the master — **but after you clone, read the clone's own ids fresh** with
`get_spreadsheet` (`fields: sheets.properties`), don't assume these:

| Tab | sheetId (master) |
| --- | --- |
| General Information | 229095277 |
| Overview | 0 |
| Keywords | 2146979944 |
| Performance Forecast | 554803651 |
| Technical | 194415135 |

## Cell map (where to write each tab — master layout)
Write into these ranges after cloning (A1 notation; quote tab names with spaces, e.g. `'General Information'!B3`).

**General Information** — labels in col A (rows 3–11), write values in **B** (competitor sessions in **C**):
`B3` Client · `B4` Website · `B5` Industry · `B6` Positioning · `B7` Location · `B8` Target Customers ·
`B9` Target Languages · `B10` Target Markets · `B11:C13` Competitor name (B) + sessions/mo (C).

**Overview**
- Block A (sample keywords): headers `C2:G2`; data `C3:G8` (Type, Keyword, Ranking, Volume, Country).
- Block B (organic by market): labels `I2:I5`, market headers `J1:M1` (AU/NZ/UK/US — rename as needed), values `J2:M5`.
- GEO inline: `E9` AI Visibility %, `E10` GEO Report title/link.
- Challenges: Content items `D16:D17` (Source in `E16:E17`); Technical items `D19:D20` (Source `E19:E20`).
- Goals: `D24:D27`. KPI framework (`I15`) is pre-filled — leave it.
- **GEO embed block** (added to the master): `D30` title; competitor ranking header `D32:H32`
  (Brand, Visibility %, Share of Voice %, Listed first, Role), rows `D33:H38`; by-engine `D40:E42`;
  cited sources `D44:E49`; full-report link `D51`/`E51`.

**Keywords** — headers `B2:G2`; data from `B3` down:
`B` Category · `C` Sub-Category · `D` Keyword (EN) · `E` Search volume · `F` Type (Page/Blog) · `G` Matched URL.

**Performance Forecast**
- Organic: months `C4:C15` (set the trailing-12 months), `D` Historical, `E` Conservative, `F` Optimistic,
  `G` = `=E−D` (formula already there — don't overwrite). Write `D4:F15`.
- AI Visibility %: months `J4:J15`, forecast `K4:K15`.

**Technical** — headers `A1:G1`; recommendations from `A2` down:
`A` Priority (P0/P1/P2) · `B` Recommendation · `C` What to do · `D` Expected impact · `E` Effort ·
`F` Theme · `G` What's wrong, in plain terms.

## Steps
1. **Clone** the master (Drive connector `copy_file`): source = `masterTemplateId`,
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
- Offer to write the Sheet URL into the Asana task's **Pitching File** field (`update_tasks`) with a short comment
  (`add_comment`). Do it only after the member says yes.
- Keep per-client JSON artifacts (everything in `output/<client-slug>/`) locally
  (gitignored) so a run can resume or be audited.

## Formatting rules (match the real sheets)
- Hide gridlines on presentation tabs (the master already does).
- Numbers: `1.2K`, `4.4K` for thousands; percentages with one decimal; volumes exact or the `1-10` band.
- Keep the template's fonts/colours — don't restyle per client. One brand look for all pitches.
- Don't delete template helper rows/labels; write into the value cells the template expects.

## Template design / formatting (the master is already styled — clones inherit it)
The master template has been reformatted for readability, so **a fresh clone comes pre-styled — do not
re-run the formatting pass**. Keep to this design language when you add any new block:
- **Section header band:** background `#2B3038` (rgb 0.169/0.188/0.235), **bold white** text. Used for tab
  titles, "Current SEO Performance", "Current Organic Performance", CHALLENGES, GOALS, the KPI header, the GEO
  block header, and every table's top banner (Keywords/Technical/Forecast).
- **Table header row:** light fill `#EFF1F5` (0.937/0.945/0.961), bold dark text, with a light border.
- **Borders:** `#D9DCE1` outer, `#EBEDF0` inner — on the Overview tables, Keywords, Forecast, and the GEO table.
- **Priority colours (Technical, conditional format on col A):** P0 → red `#F5CCCC`, P1 → amber `#FFE6B3`,
  P2 → grey `#E6E8ED` (all bold).
- **Number formats:** counts `#,##0`; AI-Visibility forecast `0"%"`; GEO Visibility/SOV `0.0"%"`.
- **Column widths** are set per tab (wide wrap columns for long prose: Overview col D/I, Technical C/D/G,
  Keywords D/G). Long-text cells use WRAP + TOP vertical align.
- **Freezes:** Keywords 2 rows, Technical 1 row, Performance Forecast 3 rows.
- General Information title cell = `GENERAL INFORMATION`.
This is a first pass done without a live visual — fine-tune spacing/colour on Desktop where you can see it.

## Gotchas (learned from the first real run)
- **Merged cells silently drop writes.** A write to a cell that is *not the top-left* of a merge is ignored
  (no error, value vanishes). The template once had vertical merges in the **Keywords**
  Category/Sub-Category columns; the master's Keywords data body (`B3:G40`) has since been **unmerged** so
  clones fill cleanly. Still be defensive: after cloning, if a column that should repeat labels (Category/Sub)
  comes back blank where you wrote a value, unmerge the body first —
  `update_spreadsheet` → `unmergeCells` over the tab's data range — then re-write. Always read-back a sample
  range after filling to confirm values landed.
- **General Information** keeps a styled merge at `C2:D10`; competitor rows start at `B11` (col C = sessions),
  so they're unaffected. Single-value fields are in col **B** (not merged).
- **Performance Forecast** `G` column is the `=E−D` delta formula — write `D:F`, never `G`.
