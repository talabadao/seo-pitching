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
- `--baseline` = current non-branded organic visits/month (`nonBrandMonthly` in `traffic.json`).
- `--addressable` = sum of the Keywords tab volumes (`market-data.mjs` prints it).
- For the workbook, save this as `forecast.json` and a second run with `--coverage 80 --ctr 6.5` as
  `forecast-optimistic.json`. When most visits come from the brand's name, compare the forecast with today's non-brand
  visits, never with all past visits: the workbook keeps the two in separate columns.
- Defaults (conservative, from the proven model): 66% Top-10 coverage by M12, 5.0% blended CTR,
  AI-Search = 33.3% of organic at M12, 2.5% enquiry CVR.

Output = `{ baselineMonthly, assumptions{ ctrTiers }, months[12]{organic,aiSearch}, commercialImpact }`.
Run `node scripts/forecast.mjs --self-test` to confirm the engine (M12 organic 592 for the reference case).

## Master tab layout: map the script onto these columns
The master's **Performance Forecast** tab has two mini-tables:

**Organic Traffic** (`C`=Month, `D`=Historical, `E`=Conservative, `F`=Optimistic, `G`=`=E−D` formula):
- `C4:C15` **Month** — set the trailing 12 months (the run month back 11), e.g. Dec…Nov.
- `D4:D15` **Historical** — last-12-months actual organic/month (DataForSEO `domain-overview` historical,
  or a Semrush "Traffic" screenshot — credit it). This is the real baseline line.
- `E4:E15` **Conservative** — the **deterministic** forecast ramp (default flags). Run:
  `node scripts/forecast.mjs --baseline <current_organic> --addressable <sum_volumes> --json` → use
  `months[].organic` as the 12-month conservative ramp.
- `F4:F15` **Optimistic** — a second run with a higher scenario, e.g. `--coverage 80 --ctr 6.5` → its
  `months[].organic`. (Optimistic ≥ Conservative every month.)
- `G` is the pre-set `=E−D` delta formula — **don't overwrite it**.

**AI Visibility (%)** (`J`=Month, `K`=Forecast):
- `J4:J15` same 12 months. `K4:K15` = a visibility-% ramp from **current GEO visibility**
  (`output/<client-slug>/geo.json` → `headline.visibilityPct`) up to a 12-month target (e.g. +15–20 pts, stepped like the
  template's 45→65). This column tracks **AI visibility %**, not AI traffic.

> The script also returns an AI-**traffic** ramp (`months[].aiSearch`) and `commercialImpact` — keep those in
> `output/<client-slug>/forecast.json` for talking points / the ai-brand-mention PDF; the Sheet tab itself uses the
> visibility-% column above. If the team later wants AI-traffic columns on the Sheet, add them from `aiSearch`.

Put the **assumptions + CTR tier table** (from `assumptions.ctrTiers`) in a note or a small block beside the
tab so the forecast is transparent, and state the data source for Historical.

## Two methodologies — know the difference
There are **two** forecast models in the Artemis world; don't mix their numbers silently:

**A. Deterministic model (this script — used by the ai-brand-mention PDF proposal).** Default.
`M12 organic = addressable × coverage% × blendedCTR`, shaped by a fixed S-curve, plus an AI-Search layer.
Auditable and reproducible. *Example: baseline 9, addressable 17,950 → M12 organic 592, AI 197.*

**B. Legacy Google-Sheet seasonality model (older sheets).**
`Target = total volume × single CTR`, then the 12-month shape is driven by a **competitor's seasonality
curve** (its Semrush monthly traffic) × declining growth multipliers (e.g. 400% → 115%). *Example: the same
case reached ~1,266 at M12 this way.* This reflects seasonality but is less transparent and easy to over-fit.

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
