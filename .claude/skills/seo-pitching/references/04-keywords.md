# Reference: Tab 3 — Keywords (potential keywords by topic)

Mirrors the master template's **Keywords** / **Potential Keywords** tab.

## Columns
`Topic | Keywords | Volume | Note`

- **Topic** uses the `Category//Sub` convention seen in real sheets, e.g. `Adventure Tour//Java`,
  `Trekking Tour//Flores`, `Hiking Tour//Java`. Only the first keyword row of a topic carries the Topic
  label (the cell is left blank for subsequent rows in that topic group).
- **Keywords** — one buyer/commercial keyword per row, grouped under its topic, ordered by volume desc.
- **Volume** — monthly search volume. Use the exact number, or the `1-10` band for very-low-volume terms
  (matches Semrush/DataForSEO low-volume display).
- **Note** — optional (intent, seasonality, "competitor ranks #1", etc.).

## How to build the list
1. Start from **seed keywords** (member input / Asana scope) and **competitor-ranked keywords**:
   - `node scripts/dataforseo.mjs ranked-keywords <competitor-domain> --location <market> --limit 300`
   - `node scripts/dataforseo.mjs keyword-ideas "<seed>" --location <market> --limit 300`
   - `node scripts/dataforseo.mjs search-volume "kw1,kw2,kw3" --location <market>` to fill volumes for a
     hand-picked list.
   - Or ingest a pasted Semrush keyword export (credit Semrush) — see `data-sources.md`.
2. **Filter to commercial/buyer intent** relevant to the client's core categories. Drop pure-informational
   and off-category terms. Prefer: transactional, package, commercial, and local-intent keywords.
3. **Cluster into topics** by product/service category and location (the `Category//Location` pattern).
   Order topics by priority (core revenue categories first), keywords within a topic by volume.
4. Keep branded terms separate/minimal — the pitch is about **non-branded** growth headroom.

## Priority & intent (for the forecast + talking points)
Tag each topic cluster with a priority (`P1 · Core`, `P1 · High AOV`, `P2 · Growth`, `P3 · Expand`) and note
the dominant intent (`Transactional | Commercial | Package | Local`). The **sum of cluster monthly volumes
is the `--addressable` input** to the forecast (step 5) — keep it consistent.

## Rules
- Real volumes only (tool or export). Never invent volumes; use the `1-10` band when that's all that's known.
- De-duplicate keywords; keep the highest-volume variant as the head term.
