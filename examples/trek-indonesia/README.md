# Worked example — Trek Indonesia

A reference run showing inputs → outputs, using the real Trek Indonesia pitch (the sample client in
`ai-brand-mention/docs/proposal-pitching-spec`). Use it to sanity-check the agent's output shape.

## Brief (abridged)
- Client: **Trek Indonesia** · `trekindonesia.com` · Adventure/trekking tours · Market: global English
- Competitors: adventureindonesia.com, authentic-indonesia.com, balitrekkingtour.com, masonadventures.com

## General Information
Industry: Adventure Tours. Positioning: local trekking specialist competing with OTAs (Tripadvisor, Lonely
Planet, Klook) and regional operators. Competitors above with their organic sessions.

## Overview (current state)
- Branded keywords ~100% of traffic; **non-branded ~0%** — the whole opportunity is non-branded growth.
- ~9 organic visits/mo (incl. branded); 231 keywords ranked, only 1 in top 10.
- Authority Score 7 vs competitors 26–35 (from Semrush competitor comparison).
- Challenges: technical issues (Screaming Frog), low authority, slow load, tour pages not optimised, OTA
  competition. Goals: top-10 for buyer-intent EN keywords; ~1,266 organic users/mo; better CRO.

## Keywords (grouped by topic)
`Adventure Tour//Java` (java tours 320, java tour & travel 210, east java tour 140, …),
`Trekking Tour//Java`, `Hiking Tour//Java`, `Adventure Tour//Flores`, `Trekking Tour//Flores`, …
Sum of target volumes ≈ **17,950** (the forecast `--addressable`).

## Performance Forecast
```bash
node scripts/forecast.mjs --baseline 9 --addressable 17950 --json
```
Deterministic model → M12 organic **592**, AI-Search **197**, ~20 enquiries/mo @ 2.5% CVR.
(The legacy Trek Google Sheet instead showed ~**1,266** at M12 via the seasonality model — see
`references/05-performance-forecast.md` for why they differ and the hybrid recommendation.)

## Technical
Screaming-Frog-style issues, e.g. *Canonicals/Page Titles/Directives Outside `<head>`* (High, 255 URLs,
85.9%), *Internal 4xx* (High), *H1 Missing* (Medium, 210), *Images Missing Alt Text* (Low, 1002). Each tagged
from `templates/screaming-frog/issue-taxonomy.json`.

## GEO snapshot
See the sibling hotel example in the repo's demo PDF (Potique Hotel) for the exact snapshot layout:
visibility %, share of voice, per-engine, competitor ranking, prompt coverage gaps, citation sources.

## Live reference sheets (read-only models, not inputs)
- `[SEO Proposal] Trek Indonesia` — `1-VL4fk4PQFW23xsidRUpwdRWzBgVAZMckKnLWytBIuM`
- `SEO/GEO Proposal - Sydney Lodges` (newest template) — `1N6THhd7Sbma2GWg5kqcNYzZ5IIS-jlHK4Y542QEGlCw`
