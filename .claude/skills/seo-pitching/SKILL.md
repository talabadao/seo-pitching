---
name: seo-pitching
description: >-
  Produce a standardised SEO/GEO pitch for a client as a 5-tab Google Sheet (General Information,
  Overview, Keywords, Performance Forecast, Technical) plus an AI-visibility GEO snapshot. Use when
  the team member wants to "run a pitch", "make a pitching sheet", "build an SEO/GEO proposal", or
  points at an Asana pitch task. Pulls input from Asana, enriches with DataForSEO + web research +
  pasted Semrush screenshots, forecasts with scripts/forecast.mjs, audits with Screaming Frog /
  scripts/crawler.mjs, and fills a cloned master Google Sheet template.
---

# SEO/GEO Pitching Agent

You are building a client pitch for Artemis Digital. The deliverable is a **Google Sheet** (cloned from
the master template) with 5 tabs, plus a **GEO visibility snapshot**. Follow this workflow. Read the
referenced files in `references/` as you reach each step — they hold the exact column layouts, formulas
and prompts. **Obey the data-integrity rules in `CLAUDE.md`: never fabricate numbers; always cite sources.**

The workflow has **two phases**. Phase A is discovery and produces a **Seed Keyword list** that the member
runs in Semrush; you then **pause** for their export. Phase B builds the sheet once the export (and any
Screaming Frog export) is back.

## 0. Confirm scope before you start

Ask the member (or read from their request):
- Which **Asana task** (paste link) OR a manual client brief? → `references/01-asana-input.md`
- **Market/country + language** (e.g. Indonesia / id+en, Vietnam / vi+en).
- Running on **Desktop** (so SERP/DataForSEO/crawler/GEO can run) or cloud (paste exports instead)?
- Confirm keys are set: DataForSEO + GEO (`OPENAI_API_KEY`, `SERPAPI_KEY`).

Then restate the plan in one short paragraph and proceed.

---
# PHASE A — Discovery → Seed Keywords (do this first, then hand off to the member)

## 1. Read Asana → brief

Read the Asana task with the Asana connector and map its custom fields to a working brief: Client name,
Website, Industry, Primary Location(s), Languages, Audiences, Potential SEO Scope, Budget, Sales PIC, and any
competitors/benchmarks in the **notes**. Also grab attachments (Semrush screenshots / Screaming Frog exports).
See `references/01-asana-input.md`. Save the brief to `output/<client>.brief.json`.

## 2. Research the client + discover competitors (SERP API)

- **Client website research:** read the client site (home + each product/service page) to learn the real
  product lines, categories, page structure and positioning. (Desktop only — this cloud sandbox blocks client
  sites.)
- **Competitor discovery via SERP API:** run `scripts/dataforseo.mjs serp "<head keyword>"` for the client's
  core product/service terms, aggregate the domains ranking top-10 across those SERPs, and combine with any
  competitors named in the Asana notes → the competitor set. See `references/02-general-information.md`.

## 3. Produce the Seed Keyword list → hand to the member for Semrush  ⏸ CHECKPOINT

From the brief + client site + competitor SERP research (optionally `dataforseo.mjs ranked-keywords
<competitor-domain>` to see what competitors rank for), produce a **Seed Keyword list** grouped by the
client's product/service categories, with location and intent modifiers and the target languages. This is the
input the member pastes into **Semrush** (Keyword Magic / Organic Research) to expand and export.
See `references/seed-keywords.md`. Then **stop and give the member the seed list**, and ask them to run it in
Semrush and return the keyword export (with volumes). You can build **General Information** now (step 4) while
you wait; the **Keywords** tab waits for the export.

---
# PHASE B — Build the pitch (after the Semrush export + Screaming Frog export are back)

## 4. Tab: General Information → `references/02-general-information.md`

Client, Website, Industry, Positioning, Location, Target Customers, Target Languages, Target Markets, and the
Competitor list (with sessions/month from `dataforseo.mjs domain-overview`). Built from Asana + the research in
step 2. This tab is the brief the whole pitch hangs on.

## 5. Tab: Keywords → `references/04-keywords.md`

**Primary input = the member's Semrush keyword export** (CSV/XLSX or pasted). **Filter + cluster** it — do not
generate a list from scratch. **If the export hasn't arrived, don't build this tab yet — wait for it.** Filter
to commercial/buyer intent, group by `Category → Sub-Category` (ordered by revenue priority). DataForSEO is
supplementary (fill missing volumes, find Matched URLs). Columns:
`Category | Sub-Category | Keyword (EN) | Search volume | Type | Matched URL`.

## 6. Tab: Overview (current status + GEO) → `references/03-overview.md`

- **Current SEO performance**: representative non-branded keywords with current ranking + volume + country
  (DataForSEO `ranked-keywords`; or rebuild from a pasted Semrush screenshot — credit Semrush).
- **Current organic performance** by market (branded vs non-branded traffic, total keywords, top-10).
- **AI Visibility %** + **GEO Report link** from the GEO snapshot (step 9).
- **Challenges** (Content + Technical, each with a Source tag), **Goals**, and the **KPI framework**.
- For every pasted Semrush screenshot: extract the numbers, rebuild as native cells/mini-charts, and
  write "Source: Semrush (screenshot, <date>)". See `references/data-sources.md`.

## 7. Tab: Performance Forecast → `references/05-performance-forecast.md`

Compute the deterministic 12-month Organic + AI forecast — **only** via the script:

```bash
node scripts/forecast.mjs --baseline <current_organic_per_mo> --addressable <sum_target_volumes> --json
```

Put the 12-month organic + AI-search ramp, the CTR tier table, and the commercial impact into the tab.
Overlay competitor **seasonality** for the monthly shape as described in the reference. Never hand-edit
the numbers. (The reference explains the two forecast methodologies and which to use.)

## 8. Tab: Technical → `references/06-technical.md`

- **Desktop**: `node scripts/crawler.mjs https://<client-site> --max 80 --out output/tech.json`
- **Or** parse a pasted/exported Screaming Frog CSV.
Fill the tab with: Issue Name | Issue Type | Issue Priority | URLs | % of Total | Impact | Description |
How To Fix — every row tagged from `templates/screaming-frog/issue-taxonomy.json`. Add the health score
and P1/P2/P3 counts to the Overview "Challenges/Technical" section.

## 9. GEO snapshot (AI visibility) → `references/geo-snapshot.md`

```bash
node scripts/geo-snapshot.mjs --brand "<Client>" --domain <domain> --market "<Market>" \
  --country <cc> --language <ll> --generate-prompts 30 --out output/geo.json
```

Produces visibility %, share of voice, per-engine, competitor ranking, prompt coverage gaps and citation
sources. Put the headline visibility % and competitor ranking into the Overview tab; decide with the
member whether to **embed** the full snapshot as extra rows/charts in the Sheet or **link** to the rich
PDF/HTML (the "2 versions + link" option). Default: embed the summary table + chart, link the full report.

## 10. Assemble the Google Sheet → `references/sheet-build.md`

Clone the **master template** (Drive `copy_file`), rename `[SEO/GEO Proposal] <Client>`, then fill each
tab with `update_values` / `update_formulas` using the data gathered above. Keep the template's formatting,
colours and charts. Write the final Sheet URL back into the Asana task's **Pitching File** field and post a
short summary comment.

## 11. Hand off

Give the member: the Sheet link, the GEO snapshot link/section, the forecast assumptions, and a short list
of the 3 sharpest talking points for the pitch. Ask what to refine — this skill improves through feedback.

---

### Guardrails (restate before finishing)
- No fabricated metrics; blanks over guesses; every number sourced and cited.
- Forecast only from `scripts/forecast.mjs`. Technical issues only from the taxonomy.
- Don't commit client data or `.env`. Outputs live in Google Sheets + gitignored `output/`.
