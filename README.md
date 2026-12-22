# SEO/GEO Pitching Agent

An **AI Pitching Agent** for the Artemis Digital team. Attach this repo to your Claude Code, point it at an
Asana pitch task, and it builds a standardised **5-tab Google Sheet** pitch + an **AI-visibility GEO
snapshot** — pulling from Asana, DataForSEO, web research, your pasted Semrush screenshots, a deterministic
traffic forecast, and a Screaming-Frog-style technical audit.

It reuses the data model and GEO engine proven in [`artemisconsole/ai-brand-mention`](https://github.com/artemisconsole/ai-brand-mention),
repackaged so any teammate can run a consistent pitch from Claude Code.

## The 5 tabs it produces

| Tab | What it shows |
| --- | --- |
| **General Information** | Client/brand profile: industry, positioning, location, audiences, markets, competitors |
| **Overview** | Current organic performance + ranking keywords vs competitors, Challenges & Goals, **AI Visibility %** + GEO link |
| **Keywords** | Potential keywords grouped by priority Topic, with volume (commercial/buyer intent) |
| **Performance Forecast** | Deterministic 12-month **Organic + AI** traffic forecast |
| **Technical** | Technical audit tagged like Screaming Frog (Issue · Type · Priority · URLs · % · Fix) |

## Prerequisites

**Connectors** (enable in your Claude Code): **Asana**, **Google Drive**, **Google Sheets**, web search.

**API keys** — copy `.env.example` → `.env` and fill in:
- `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` — keyword volume, rankings, competitors, SERPs
- `OPENAI_API_KEY` + `SERPAPI_KEY` — GEO snapshot (AI visibility)

**Runtime:** Node 18+ (scripts are zero-dependency — no `npm install`). The **technical crawler** needs open
network, so run it on **Claude Code Desktop** (this cloud sandbox blocks crawling arbitrary sites; paste a
Screaming Frog export there instead).

## Quickstart

```bash
# 0. one-time
cp .env.example .env   # fill in keys
node scripts/forecast.mjs --self-test   # sanity check

# 1. run a pitch (inside Claude Code)
#    → invoke the skill:  /seo-pitching     (or: "run an SEO/GEO pitch for <client>")
#    The skill drives everything; see .claude/skills/seo-pitching/SKILL.md
```

Individual scripts (the skill calls these for you, but you can run them directly):

```bash
# Forecast (deterministic)
node scripts/forecast.mjs --baseline 9 --addressable 17950 --json

# DataForSEO (add --dry-run to preview without spending credits)
node scripts/dataforseo.mjs ranked-keywords sydneylodges.com --location Australia --limit 200
node scripts/dataforseo.mjs keyword-ideas "randwick accommodation" --location Australia --limit 300

# GEO snapshot (needs OPENAI_API_KEY + SERPAPI_KEY; --mock for a keyless dry run)
node scripts/geo-snapshot.mjs --brand "Sydney Lodges" --domain sydneylodges.com \
  --market Australia --country au --generate-prompts 30 --out output/geo.json

# Technical crawler (run on Desktop)
node scripts/crawler.mjs https://www.sydneylodges.com --max 80 --out output/tech.json
```

## Repo layout

```
.claude/skills/seo-pitching/   The skill (SKILL.md) + references/ (per-tab layouts, data sources, GEO, sheet build)
scripts/                       forecast · dataforseo · geo-snapshot · crawler  (zero-dep Node)
schema/                        pitch-input + proposal-data JSON schemas (the data contract)
templates/input/               client-brief template
templates/screaming-frog/      issue-taxonomy.json (SF issues + SEO/GEO impact mapping)
examples/                      worked reference (Trek Indonesia)
docs/                          architecture + roadmap
CLAUDE.md                      agent rules & data-integrity guardrails (auto-loaded)
```

## How it works (data flow)

```
Asana task ──► brief ──► DataForSEO + web research + Semrush screenshots ──┐
                                                                           ├─► fill cloned master Google Sheet (5 tabs)
   scripts/forecast.mjs ──► Performance Forecast                           │
   scripts/geo-snapshot.mjs ──► AI Visibility (Overview + GEO report)      │
   scripts/crawler.mjs / Screaming Frog export ──► Technical ──────────────┘
                                                                           └─► write Sheet link back to Asana
```

## Guardrails

Never fabricate metrics (blanks over guesses); cite every number's source; forecasts come only from
`scripts/forecast.mjs`; technical issues use the shared taxonomy; keep client data and keys out of git.
See `CLAUDE.md`.

## Status

- **Phase 1 ✅** — scaffold + working scripts + skill + references.
- **Phase 2 ◐** — master template built (`MASTER - SEO/GEO Pitch Template`, cleaned copy of Sydney Lodges);
  deterministic forecast + GEO-embed wired into the tab layout (see `references/sheet-build.md`). Remaining:
  GEO bar chart on the master, `sf-import.mjs`, Semrush-rebuild recipe.
- **Phase 3 ◐** — run 1 done (JW Marriott Jakarta Dining, partial in cloud); continuing on Desktop to reformat
  the template, run it end-to-end with real data, and optimize the skill.

**Continuing on Claude Code Desktop? Start with `docs/HANDOFF.md`.** See also `docs/roadmap.md`.
