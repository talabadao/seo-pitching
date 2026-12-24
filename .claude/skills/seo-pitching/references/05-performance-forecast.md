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

## Cells
**Organic Traffic** (`C` Month, `D` Historical, `E` Conservative, `F` Optimistic, `G` formula):
- `C4:C15`: `months[].month`, the forecast's own order. It starts the month after the data.
- `D4:D15` Historical: the client's visits in **the same calendar month** last year, from `traffic.json` → `history` or `dataforseo.mjs traffic-history`. With Semrush, the monthly figures of the Domain Overview trend. Leave a month blank if you don't have it.
- `E4:E15`: `months[].organic`. `F4:F15`: `months[].optimisticOrganic`.
- `G` is the `=E−D` formula: don't overwrite it. If the client has been losing traffic, early months are below last year's. That is the honest picture: point it out instead of hiding it.

**AI Visibility (%)** (`J` Month, `K` Forecast): `J4:J15` the same months. `K4:K15` is a **target you propose**, not a calculation: from today's visibility (`geo.json` → `headline.visibilityPct`) up by 15 to 20 points in steps, never above 90. Label it "Target".

Under the table, write the model in one line with this client's figures, plus the source and date of the data.

## Talking points
`growth.conservative.yearExtra` and `growth.optimistic.yearExtra` are the extra visits in year one, organic and AI search together. `commercialImpact.month12Enquiries` counts enquiries from the extra visits only.

## Rules
- Never edit a month by hand: `proposal-data.mjs` calculates it again and refuses the file.
- No forecast without the client's positions. Keywords it already wins would count as growth.
- A small result usually means a short keyword list. Widen the list; don't raise the assumptions.
- Older sheets were made with another model (one click rate for all volume, a competitor's traffic curve). Their figures can't be compared with these.
