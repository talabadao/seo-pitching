# Reference: Tab 4 — Performance Forecast (Organic + AI)

Twelve months at two levels. The numbers come **only** from `scripts/forecast.mjs`, which gives the same ones as the web proposal.

## The model
```
visits(month) = (visits now + searches not won yet × reach × click rate × ramp) × seasonality
```
- **Visits now**: the client's organic visits in an average month (`traffic.json`, `totalMonthly`).
- **Searches not won yet**: volume of the relevant keywords, without the brand name, where the client isn't in Google's top 10 (`keywords.json`, `position`).
- **Conservative**: 50% of them reach page one at a 3.2% click rate (positions 6–10). **Optimistic**: 66% at 5.0%.
- **Seasonality**: how searches for these keywords moved over the last 12 months. DataForSEO gives this; Semrush exports don't, and then the months are flat.
- **AI search** adds a third of the *new* organic visits, never of the traffic the client already has.

```bash
node scripts/forecast.mjs --traffic output/<client-slug>/traffic.json --keywords output/<client-slug>/keywords.json --out output/<client-slug>/forecast.json
```
Other assumptions: `--coverage`, `--ctr`, `--high-coverage`, `--high-ctr`, `--ai-share`, `--cvr`. Tell them what you changed and why, and write it on the tab.

## In the Sheet
The tab calculates the same forecast with its own formulas. `sheet.mjs` writes only the inputs: the assumptions, the season per month, the first month, and last year's visits. `check` in `sheet.json` lists the totals the Sheet must reach.

- **Last year** comes from `traffic.json` → `history`: the team's site fills it, or `dataforseo.mjs traffic-history` does (put its `history` in `traffic.json`). With Semrush, leave it empty or use the monthly figures of the Domain Overview trend. If the client has been losing traffic, the early months are below last year's. That is the honest picture: point it out.
- **AI visibility target** is a target you propose, not a calculation: 20 points above today by month 12, at most 90%. The yellow cell changes it.

## Talking points
`growth.conservative.yearExtra` and `growth.optimistic.yearExtra` are the extra visits in year one, organic and AI search together. `commercialImpact.month12Enquiries` counts enquiries from the extra visits only.

## Rules
- Never edit a month by hand: `proposal-data.mjs` calculates it again and refuses the file.
- No forecast without the client's positions. Keywords it already wins would count as growth.
- A small result usually means a short keyword list. Widen the list; don't raise the assumptions.
- Older sheets were made with another model (one click rate for all volume, a competitor's traffic curve). Their figures can't be compared with these.
