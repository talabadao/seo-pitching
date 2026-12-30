# Reference: Tab 2 — Overview (current status + GEO)

Mirrors the master template's **Overview** tab. Four blocks: current SEO performance, current organic
performance by market, the AI/GEO summary, and the narrative (Challenges / Goals / KPI framework).

## Block A — Current SEO Performance (a sample keyword table)
Columns: **Type | Keyword | Ranking | Volume | Country**. ~6–10 representative **non-branded** buyer
keywords the client already ranks for (mix of good and poor positions to show the gap).
- Source: `keywords.json`, or `scripts/dataforseo.mjs ranked-keywords <domain> --location <market> --limit 200`
  → pick representative rows (highest volume / highest commercial intent / notable positions).
- Or rebuild from a pasted Semrush "Organic Positions" screenshot — credit Semrush.
- `Type` = branded / non-branded (classify by whether the keyword contains the brand name).

## Block B — Current Organic Performance (by market)
A small matrix: rows = metrics, columns = target markets (e.g. AU | NZ | UK | US).
Rows: `Organic traffic per month - branded keywords`, `… - non-branded keywords`,
`Total keyword ranking`, `Total keyword in top 10`.
- Source: `traffic.json` (`markets`, with the brand split), `scripts/dataforseo.mjs domain-overview <domain>` per market, or a
  Semrush domain overview screenshot. Branded vs non-branded split: classify ranked keywords by brand match.

## Block C — AI / GEO summary (the GEO integration point)
Two inline cells the master has (near the top of Overview):
- **AI Visibility** (`E9`) = the client's visibility % from `output/<client-slug>/geo.json` → `headline.visibilityPct`.
- **GEO Report** (`E10`) = title + link of the snapshot, e.g. "<Client>: GEO visibility snapshot".

Plus the master has a **GEO embed block lower on the tab** (`D30` downward) for the chosen "embed summary +
link full report" approach — fill it from `output/<client-slug>/geo.json`:
- `D32:H38` **Competitor ranking**: Brand · Visibility % · Share of Voice % · Listed first · Role
  (from `geoSnapshot.competitors`, client row highlighted).
- `D40:E42` **By engine**: ChatGPT % and Google AI Overview % (from `byEngine[].targetVisibilityPct`).
- `D44:E49` **Top cited sources** (from `citationSources`): Domain · Answers.
- `E51` **Full GEO report** link (the rich PDF/HTML — the "2 versions + link" part).
- After filling, add a native **bar chart** of the competitor Visibility % column (`addChart`, COLUMN) anchored
  beside the table so the ranking is visual.

## Block D — Narrative
- **CHALLENGES** split into **Content** and **Technical**, each item with a **Source** tag in the next column
  (`Data` for tool-derived, or `Semrush`/`Screaming Frog`/`GEO snapshot`). Pull Technical challenges from the
  crawler/Screaming Frog output (the top P1/P2 issues) and GEO gaps from `output/<client-slug>/geo.json`.
- **GOALS** — 3–4 commercial goals (rank-first on buyer queries, capture direct bookings, appear in AI
  planning, reduce OTA dependence). Ground them in the data above.
- **OUR SUCCESS MEASURE BY** — the KPI framework (keep the template's four groups):
  1. Visibility/KPI (LLM traffic, organic traffic, prompts tier 10–50, GG AI Overview, rankings)
  2. Acquisition – Organic (bounce rate, time on page)
  3. Brand visibility (brand search volume, share of search)
  4. Lead-gen (leads / key events)

## Rules
- Every number carries a source. Challenges must trace to a tool run or a pasted export.
- Keep challenge statements to 1–2 sentences, concrete and specific to this site.
