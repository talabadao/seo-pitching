# Reference: Tab 4 — Performance Forecast (Organic + AI)

Produces a defensible 12-month forecast of **Organic (SEO)** and **AI-Search (GEO)** traffic. Numbers come
**only** from `scripts/forecast.mjs` — never hand-written or model-invented.

## The command
```bash
node scripts/forecast.mjs \
  --baseline <current_organic_visits_per_month> \
  --addressable <sum_of_target_keyword_volumes> \
  [--coverage 66] [--ctr 5.0] [--ai-share 33.3] [--cvr 2.5] [--baseline-ai 0] --json
```
- `--baseline` = current non-branded organic visits/month (from Overview block B).
- `--addressable` = sum of the Keywords tab cluster volumes (keep consistent with Tab 3).
- Defaults (conservative, from the proven model): 66% Top-10 coverage by M12, 5.0% blended CTR,
  AI-Search = 33.3% of organic at M12, 2.5% enquiry CVR.

Output = `{ baselineMonthly, assumptions{ ctrTiers }, months[12]{organic,aiSearch}, commercialImpact }`.
Run `node scripts/forecast.mjs --self-test` to confirm the engine (Trek Indonesia → M12 organic 592).

## What goes in the tab
1. **Assumptions line** — addressable volume, coverage %, blended CTR.
2. **CTR tier table** — Top 1–3 / 4–5 / 6–10 / blended (from `assumptions.ctrTiers`).
3. **12-month ramp** — a row of M1…M12 for Organic and a row for AI-Search (stacked column/area chart).
4. **Milestones** — Current → Month 6 → Month 12 totals.
5. **Commercial impact** — `commercialImpact.month12Enquiries` @ the CVR.

## Two methodologies — know the difference
There are **two** forecast models in the Artemis world; don't mix their numbers silently:

**A. Deterministic model (this script — used by the ai-brand-mention PDF proposal).** Default.
`M12 organic = addressable × coverage% × blendedCTR`, shaped by a fixed S-curve, plus an AI-Search layer.
Auditable and reproducible. *Example: Trek (baseline 9, addressable 17,950) → M12 organic 592, AI 197.*

**B. Legacy Google-Sheet seasonality model (older Trek/TRIBE sheets).**
`Target = total volume × single CTR`, then the 12-month shape is driven by a **competitor's seasonality
curve** (its Semrush monthly traffic) × declining growth multipliers (e.g. 400% → 115%). *Example: Trek
reached ~1,266 at M12 this way.* This reflects seasonality but is less transparent and easy to over-fit.

### Recommended: hybrid
Use **A** for the defensible target and the AI-Search layer, then **overlay seasonality** for the monthly
*shape only* (normalise a competitor's 12-month Semrush traffic to a seasonal index and apply it to the
script's ramp, keeping the M12 total from A). This keeps the total defensible while showing realistic
month-to-month movement. **This is a Phase-2 template decision — confirm the chosen approach with the
member and record it on the tab's methodology note.**

## Rules
- Never edit the monthly numbers by hand. If the member wants different assumptions, change the CLI flags
  and re-run — the whole ramp recomputes deterministically.
- State the assumptions and the data source on the tab (DataForSEO/Semrush baseline + volumes).
- Keep it conservative: exclude paid, PR spikes and peak seasonality from the headline (see the model's note).
