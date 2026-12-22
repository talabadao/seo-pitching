# Architecture

## Idea
A Claude Code **skill** + a handful of **zero-dependency Node scripts** + **connector-driven** Sheet/Asana
automation. Team members attach the repo to their Claude Code; `.claude/skills/seo-pitching/` and `CLAUDE.md`
are auto-discovered. The skill orchestrates; the scripts do deterministic/compute work; the connectors do IO.

## Separation of concerns

| Concern | Mechanism | Why |
| --- | --- | --- |
| Read pitch input | **Asana connector** | Input lives in the SEOGEO Pitching project |
| Build/fill the output | **Drive + Sheets connectors** | Clone master template, fill cells/charts — no OAuth script |
| Keyword/rank/competitor data | `scripts/dataforseo.mjs` | Live SEO metrics via DataForSEO API |
| Extra Semrush-only views | pasted screenshots/CSV → rebuilt natively | Semrush has views DataForSEO lacks |
| Traffic + AI forecast | `scripts/forecast.mjs` | Deterministic, auditable — never LLM-invented |
| AI visibility (GEO) | `scripts/geo-snapshot.mjs` | OpenAI + SerpApi; ported from ai-brand-mention |
| Technical audit | `scripts/crawler.mjs` (Desktop) or Screaming Frog export | Open network needed to crawl |

## Why zero-dependency scripts
No `npm install` step for teammates; `node scripts/*.mjs` just works on Node 18+. All external calls use the
built-in `fetch`. Keys come from `.env`.

## Relationship to `ai-brand-mention`
`ai-brand-mention` is the Next.js app + the `proposal-pitching-spec` (JSON schema, deterministic forecast,
tech-audit prompt, GEO engine, design system, PDF/HTML proposals). This repo **ports the reusable logic**
(forecast, GEO methodology, tech-audit taxonomy, data schema) into a Claude-Code-native agent whose output is
a **Google Sheet** rather than a PDF. The schema (`schema/proposal-data.schema.json`) is copied from there so
both systems share one data contract; a pitch's data can feed either the Sheet or the ai-brand-mention PDF.

## Runtime matrix

| Environment | Can crawl sites? | GEO snapshot? | Sheets/Asana connectors? |
| --- | --- | --- | --- |
| Claude Code **Desktop** | ✅ (open network) | ✅ (if keys set) | ✅ |
| Claude Code **cloud** (restricted) | ❌ (paste SF export) | ✅ only if `api.openai.com`/`serpapi.com` allowed | ✅ |

## Provenance & integrity
Every Sheet block cites its source. Forecasts are reproducible from CLI flags. Technical issues map to a
stable taxonomy. See `CLAUDE.md` for the full rules.
