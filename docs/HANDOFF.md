# Handoff — continue on Claude Code Desktop

Pick up here on Desktop (open network + API keys) to **optimize the Pitching skill, reformat the Google Sheet
template, and standardize the pitch info**. This captures the current state, the decisions locked so far, and
the feedback from the first live run.

## Live artifacts
- **Repo branch:** `claude/relaxed-ritchie-vf3wyp` (talabadao/seo-pitching).
- **Master template (clone this per client):**
  `MASTER - SEO/GEO Pitch Template` → `1eyPvoTidasCIzkO2QSATc3hhx59yRbCkG2-rDxSUUHE`
  (owner tin@artemisdigital.com; cleaned copy of Sydney Lodges; Keywords body un-merged).
- **Run-1 example (partially filled in cloud):**
  `[SEO/GEO Proposal] JW Marriott Hotel Jakarta Dining` → `1p9hkqFMPrb6LzaTFg2F_OYYd36SNciCYgWzdz33i3rg`
  (Asana task `1221619285378965`). General Information + Keywords skeleton + Overview Goals/Challenges filled;
  all metric cells marked "⏳ pending Desktop". The Keyword skeleton there was a demo — replace it with a real
  Semrush-export-driven list (see below).
- **Reference template (read-only, filled example):** Sydney Lodges `1N6THhd7Sbma2GWg5kqcNYzZ5IIS-jlHK4Y542QEGlCw`.

## Decisions locked (from the setup Q&A)
- Data: **DataForSEO API** (primary) + pasted **Semrush** screenshots/CSV (fallback + Semrush-only views).
- GEO snapshot: **ported to `scripts/geo-snapshot.mjs`** (OpenAI + SerpApi); runs on Desktop.
- Technical audit: **crawler on Desktop** (`scripts/crawler.mjs`) or Screaming Frog export.
- Output: **clone the master template** (not build-from-scratch).
- Forecast: **deterministic** (`scripts/forecast.mjs`) → Conservative = default run, Optimistic = higher scenario.
- GEO in sheet: **embed summary + link full report**.

## Feedback from run 1 — now reflected in the references (re-read these on Desktop)
1. **Keywords = Semrush input, then filter.** Don't generate keywords from scratch. The team provides a Semrush
   keyword export (CSV/XLSX or pasted); the agent filters to commercial intent + clusters by Category→Sub.
   Ask for the file if it's missing. → `references/04-keywords.md`, SKILL step 4.
2. **Competitors via SERP API.** Discover competitors by running the SERP for the client's main product/service
   keywords (`scripts/dataforseo.mjs serp "<kw>"`), aggregating ranking domains, combined with any competitors
   in the Asana notes — not general web knowledge. → `references/02-general-information.md`, SKILL step 2.
3. **Reformat the Sheet template** — current layout reads as cluttered. See the next section.

## TODO on Desktop

### A. Reformat / redesign the master Google Sheet template (readability)
**First pass DONE** (applied to both the master and the JW Marriott clone): column widths, text wrapping,
frozen header rows, dark section-header bands, light table headers, borders, number formats, and Technical
priority colour-coding (P0/P1/P2). Design tokens are recorded in `references/sheet-build.md` → "Template
design / formatting"; a fresh clone now inherits all of this. This was done **without a live visual** — on
Desktop, open both sheets and fine-tune spacing/colour/column widths to taste. Remaining ideas below.

The original template (inherited from Sydney Lodges) was functional but cluttered. Issues addressed + still open:

- **Consistent layout grid.** Blocks start at inconsistent columns (Overview has blocks at col C, col I, col D).
  Pick one left margin (e.g. a thin col-A gutter, content from col B), consistent column widths, and vertical
  rhythm across tabs.
- **Section headers.** Give each block a clear header row (bold, background fill, merged across the block width)
  with blank spacer rows between sections. Make "Current SEO Performance / Current Organic Performance / GEO /
  Challenges / Goals / KPIs" visually distinct.
- **Overview tab is the densest** — restructure into clear stacked sections (or a tidy 2-column layout):
  1) Snapshot KPIs, 2) Current performance (by market), 3) GEO / AI visibility (summary table + bar chart),
  4) Challenges (Content/Technical, with Source), 5) Goals, 6) KPI framework. Wrap long text; widen narrow cells.
- **Technical tab** — long prose in "What to do" / "What's wrong" is hard to scan. Widen columns, wrap text,
  color-code Priority (P0 red / P1 amber / P2 grey), freeze the header row, keep steps as short bullets.
- **Style the GEO embed block** on Overview (currently plain): header fill, table borders, and add a native
  **bar chart** of competitor Visibility %.
- **Consistency pass:** one font, consistent number formats (`1.2K`, one-decimal %), borders, and brand colours
  (Artemis / neutral). Decide whether to show the `Impact (SEO/GEO)` column on Technical.
- Keep formulas (Performance Forecast `G = E−D`) and don't re-introduce body merges (they drop writes — see
  `references/sheet-build.md` → Gotchas). After any redesign, update the cell map in `sheet-build.md`.

### B. Optimize the skill
- Finish the first client end-to-end on Desktop (JW Marriott) with real data: run `dataforseo.mjs` (SERP
  competitors, ranked-keywords, search-volume, domain-overview), ingest the Semrush keyword export, run
  `geo-snapshot.mjs`, run `crawler.mjs`, run `forecast.mjs`; fill the sheet; confirm every write landed.
- Tighten SKILL.md + references from what actually happens in the real run.
- `issue-taxonomy.json` is now **comprehensive** (~161 issues across all 23 SF tabs — Response Codes,
  Security, URL, Titles, Meta, H1/H2, Content, Images, Canonicals, Directives, Pagination, Hreflang, AMP,
  Structured Data, Sitemaps, Links, JavaScript, Validation, PageSpeed, Accessibility, Mobile). These were
  **curated from Screaming Frog knowledge** (not scraped); reconcile exact names/priorities/wording against a
  real SF export via `--update-taxonomy`.
- `scripts/sf-import.mjs` is built — on Desktop, run SF on a client, export the Issues report, and
  `node scripts/sf-import.mjs <export.csv> --out output/tech.json --update-taxonomy` to produce the Technical
  rows and grow `issue-taxonomy.json` toward SF's full ~300-issue set. We do **not** scrape screamingfrog.co.uk
  (it's Cloudflare bot-walled and bypassing it is off-limits); SF's own export is the authoritative source.
  (Note: `www.screamingfrog.co.uk` / `screamingfrog.co.uk` were added to the Default env allowlist while
  investigating this — harmless to keep for reading SF docs manually; remove in env settings if you prefer.)
- Decide the Asana write-back policy (write the Sheet link to the `Pitching File` field + comment) — currently
  held pending your OK.

### C. Standardize the pitch info
- Lock the canonical wording/structure for Goals, Challenges themes, KPI framework, and the forecast
  assumptions note, so every pitch reads consistently.
- Once the master redesign is final, update `references/sheet-build.md` cell map + re-clone to verify.

## How to run on Desktop
```bash
cp .env.example .env     # fill DATAFORSEO_LOGIN/PASSWORD, OPENAI_API_KEY, SERPAPI_KEY
node scripts/forecast.mjs --self-test
# then invoke the skill:  /seo-pitching   (point it at the JW Marriott Asana task)
```
