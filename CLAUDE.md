# CLAUDE.md — SEO/GEO Pitching Agent (Artemis Digital)

This repo is the team's **AI Pitching Agent**. A consultant or AE attaches it to their Claude Code,
points it at an Asana pitch task, and the agent produces a standardised **Google Sheets pitch** (5 tabs)
plus a **GEO visibility snapshot**, reusing the data model proven in `artemisconsole/ai-brand-mention`.

## How to run a pitch (the one command the team uses)

Invoke the skill: **`/seo-pitching`** (or say "run a pitch for <client>"). The skill in
`.claude/skills/seo-pitching/SKILL.md` drives the whole workflow. Read it before acting.

## What produces what

| Tab | Source | Tooling |
| --- | --- | --- |
| General Information | Asana task custom fields + website/competitor research | Asana connector, web research |
| Overview | Current organic performance + challenges/goals + **AI Visibility %** + GEO link | DataForSEO, GEO snapshot, pasted Semrush screenshots |
| Keywords | Member's **Semrush keyword export** → filtered + clustered (seeds are produced in Phase A from Asana + client site + SERP research) | Semrush export; DataForSEO (volumes/Matched URLs) |
| Performance Forecast | Deterministic 12-month Organic + AI forecast | `scripts/forecast.mjs` |
| Technical | Screaming Frog export **or** `scripts/crawler.mjs` (Desktop) | taxonomy in `templates/screaming-frog/` |

## Connectors this agent relies on (must be enabled in the member's Claude Code)

- **Asana** — read the pitch task (input). Project: *SEOGEO Pitching (Consultant & AEs)*.
- **Google Drive + Google Sheets** — copy the master template and fill it (output).
- Web search — client/competitor/industry research.

## Local scripts (zero-dependency, Node 18+)

- `scripts/forecast.mjs` — deterministic traffic/AI forecast (`--self-test` to verify).
- `scripts/dataforseo.mjs` — DataForSEO client (keywords, volume, rankings, competitors, SERP).
- `scripts/geo-snapshot.mjs` — AI visibility snapshot (OpenAI + SerpApi); `--mock` for a keyless dry run.
- `scripts/crawler.mjs` — Screaming-Frog-style technical crawler (**run on Desktop**, open network).
- `scripts/sf-import.mjs` — import a Screaming Frog Issues export (CSV) → Technical rows + grow the taxonomy.

Keys live in `.env` (see `.env.example`). Never commit `.env`.

## Data-integrity rules (non-negotiable)

1. **Never fabricate metrics.** Every number in the Sheet comes from a tool run, a pasted export, or a
   documented formula. If a value is unknown, leave it blank and note why — do not guess.
2. **Always cite the source** in the Sheet (e.g. "Data: DataForSEO", "Source: Semrush (screenshot, <date>)",
   "Source: GEO snapshot"). When you rebuild a Semrush screenshot as native cells/charts, credit Semrush.
3. **Forecast numbers are deterministic.** They come only from `scripts/forecast.mjs` — never hand-written,
   never invented by the model. Same inputs → same 12-month ramp.
4. **Technical issues use the taxonomy.** Tag every issue with an id from
   `templates/screaming-frog/issue-taxonomy.json` so tabs stay consistent with Screaming Frog.
5. **Respect privacy.** Client data, the member's email, and API keys stay out of external requests and
   out of git. Pitch outputs are the team's Google Sheets, not committed to this repo.

## Conventions

- Branch for changes to this repo: `claude/<topic>-<timestamp>`; never push to `main` without asking.
- Per-client outputs (snapshot JSON, crawl JSON) go in a gitignored `output/` dir, not into git.
- Golden master template (to clone per client): see `references/sheet-build.md`.
- Continuing work / current state / open TODOs: see `docs/HANDOFF.md`.
