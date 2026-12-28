#!/usr/bin/env node
// Deterministic 6–12 month Organic (SEO) + AI-Search (GEO) traffic forecast.
//
// Ported from ai-brand-mention/src/lib/pitch/forecast.ts — kept byte-for-byte equivalent on the
// math so the Google Sheet "Performance Forecast" tab and the ai-brand-mention PDF never drift.
//
// This engine is intentionally NOT driven by an LLM: the numbers must be auditable and reproducible
// from a transparent formula (Volume × Scope × Top 5–10 CTR, plus a conservative incremental AI capture).
// Given the same inputs it always returns the same 12-month ramp.
//
// Usage:
//   node scripts/forecast.mjs --baseline 9 --addressable 17950 [--coverage 66] [--ctr 5.0] \
//        [--ai-share 33.3] [--cvr 2.5] [--baseline-ai 0] [--json]
//   node scripts/forecast.mjs --self-test
//
// Output (default): a human table for the Sheet, plus the 12 month organic/aiSearch values.
// Output (--json):  the full TrafficForecast object matching proposal-data.schema.json#/properties/forecast.

import { fail, isMain, parseArgs, writeJson } from "./lib/cli.mjs";

/** Fraction of the M1→M12 organic delta reached at each month (M1=0 … M12=1). */
const ORGANIC_RAMP = [0, 0.0264, 0.0791, 0.1607, 0.2686, 0.3845, 0.5324, 0.6603, 0.7602, 0.8601, 0.9361, 1];
/** Fraction of the M12 AI-Search target reached at each month (AI capture starts ~0 and compounds later). */
const AI_RAMP = [0, 0.0333, 0.081, 0.1548, 0.25, 0.3571, 0.4881, 0.619, 0.7381, 0.8333, 0.9167, 1];

export const FORECAST_DEFAULTS = {
  /** Share of addressable volume we expect to win Top-10 coverage for by M12. */
  targetTop10CoveragePct: 66,
  /** Blended CTR applied across the covered volume (conservative Top 5–10 mix). */
  blendedCtrPct: 5.0,
  /** M12 AI-Search (GEO) visits modelled as this share of M12 Organic (SEO) visits. */
  aiShareOfSeoPct: 33.3,
  /** Enquiry conversion rate applied to M12 total visits for the commercial impact. */
  enquiryConversionRatePct: 2.5,
};

const round = (n) => Math.round(n);

export function defaultCtrTiers(blendedCtrPct = FORECAST_DEFAULTS.blendedCtrPct, coveragePct = FORECAST_DEFAULTS.targetTop10CoveragePct) {
  return [
    { position: "Top 1–3", ctr: "11.0% – 18.0%", role: "Upside potential (Year 2)" },
    { position: "Position 4–5", ctr: "6.5%", role: "Core P1 topic hubs" },
    { position: "Position 6–10", ctr: "3.2%", role: "Secondary & long-tail routes" },
    { position: "Blended Forecast CTR", ctr: `${blendedCtrPct.toFixed(1)}%`, role: `Applied conservatively to ${Math.round(coveragePct)}% volume` },
  ];
}

/** Build the full, deterministic 12-month forecast from the transparent formula. */
export function buildForecast(input) {
  const baselineOrganic = Math.max(0, round(input.baselineOrganic || 0));
  const baselineAi = Math.max(0, round(input.baselineAi || 0));
  const addressableVolume = Math.max(0, round(input.addressableVolume || 0));
  const coveragePct = input.targetTop10CoveragePct ?? FORECAST_DEFAULTS.targetTop10CoveragePct;
  const blendedCtrPct = input.blendedCtrPct ?? FORECAST_DEFAULTS.blendedCtrPct;
  const aiShareOfSeoPct = input.aiShareOfSeoPct ?? FORECAST_DEFAULTS.aiShareOfSeoPct;
  const cvrPct = input.enquiryConversionRatePct ?? FORECAST_DEFAULTS.enquiryConversionRatePct;

  // SEO = Volume × Scope × blended CTR. The M12 organic run-rate is the formula result or the current
  // baseline, whichever is higher (a forecast never dips below where the site already is).
  const targetSeoM12 = Math.max(baselineOrganic, round((addressableVolume * coveragePct) / 100 * (blendedCtrPct / 100)));
  const targetAiM12 = round((targetSeoM12 * aiShareOfSeoPct) / 100);

  const months = ORGANIC_RAMP.map((orgFrac, i) => ({
    label: `M${i + 1}`,
    organic: round(baselineOrganic + (targetSeoM12 - baselineOrganic) * orgFrac),
    aiSearch: round(baselineAi + (targetAiM12 - baselineAi) * AI_RAMP[i]),
  }));

  const m12 = months[11];
  const m12Total = m12.organic + m12.aiSearch;

  const assumptions = {
    addressableVolume,
    targetTop10CoveragePct: coveragePct,
    blendedCtrPct,
    aiCaptureNote:
      input.aiCaptureNote ??
      "Conservative incremental referral & citation capture over the SEO baseline by M12 as AI visibility rises across ChatGPT and Google AI Overview.",
    ctrTiers: input.ctrTiers ?? defaultCtrTiers(blendedCtrPct, coveragePct),
  };

  const commercialImpact = {
    enquiryConversionRatePct: cvrPct,
    month12Enquiries: round((m12Total * cvrPct) / 100),
    notes:
      "Model excludes paid advertising, brand PR spikes and peak seasonality to keep projections conservative and defensible.",
  };

  return { baselineMonthly: baselineOrganic + baselineAi, assumptions, months, commercialImpact };
}

/** Cumulative Year-1 visits (total / organic / AI). */
export function forecastCumulative(forecast) {
  const organic = forecast.months.reduce((n, m) => n + m.organic, 0);
  const aiSearch = forecast.months.reduce((n, m) => n + m.aiSearch, 0);
  return { total: organic + aiSearch, organic, aiSearch };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function selfTest() {
  // Reference invariant shared with forecast.ts in ai-brand-mention, so both editions forecast the same:
  // baseline 9/mo, addressable 17,950, defaults 66% coverage × 5.0% blended CTR
  //   → M12 organic = round(17950 × 0.66 × 0.05) = 592.
  // NOTE: older Google Sheets instead reached ~1,266 for this case via a different method
  // (Total Volume × single CTR, then a 12-month shape driven by a competitor's seasonality curve ×
  // declining growth multipliers). See references/05-performance-forecast.md — the two models are
  // reconciled there, and the Sheet template decision (which to use / hybrid) is flagged for Phase 2.
  const f = buildForecast({ baselineOrganic: 9, addressableVolume: 17950 });
  const expected = [9, 24, 55, 103, 166, 233, 319, 394, 452, 510, 555, 592];
  const got = f.months.map((m) => m.organic);
  const ok = got.every((v, i) => v === expected[i]);
  console.log(`[self-test] M12 organic = ${got[11]} (expected 592) → ${ok ? "PASS" : "FAIL"}`);
  console.log(`[self-test] 12-month organic ramp: ${got.join(", ")}`);
  console.log(`[self-test] M12 AI-Search = ${f.months[11].aiSearch} (33.3% of organic); M12 enquiries = ${f.commercialImpact.month12Enquiries}`);
  if (!ok) process.exit(1);
}

function main() {
  const { flags: a } = parseArgs(process.argv.slice(2));
  if (a["self-test"]) return selfTest();
  if (a.baseline === undefined || a.addressable === undefined) {
    console.error("Usage: node scripts/forecast.mjs --baseline <n> --addressable <n> [--coverage 66] [--ctr 5.0] [--ai-share 33.3] [--cvr 2.5] [--baseline-ai 0] [--json] [--out forecast.json]");
    console.error("Both --baseline and --addressable must be measured figures; without them there is nothing to forecast from.");
    console.error("       node scripts/forecast.mjs --self-test");
    process.exit(1);
  }
  for (const [k, v] of Object.entries(a)) {
    if (k !== "json" && k !== "out" && !(Number(v) >= 0)) fail(`--${k} must be a number, got "${v}". Write 1200, not 1,200 or 1.2K.`);
  }
  const forecast = buildForecast({
    baselineOrganic: Number(a.baseline || 0),
    baselineAi: Number(a["baseline-ai"] || 0),
    addressableVolume: Number(a.addressable || 0),
    targetTop10CoveragePct: a.coverage !== undefined ? Number(a.coverage) : undefined,
    blendedCtrPct: a.ctr !== undefined ? Number(a.ctr) : undefined,
    aiShareOfSeoPct: a["ai-share"] !== undefined ? Number(a["ai-share"]) : undefined,
    enquiryConversionRatePct: a.cvr !== undefined ? Number(a.cvr) : undefined,
  });
  if (typeof a.out === "string") { writeJson(a.out, forecast); console.error(`Wrote ${a.out}`); }
  if (a.json) { console.log(JSON.stringify(forecast, null, 2)); return; }

  const cum = forecastCumulative(forecast);
  console.log("Assumptions:", JSON.stringify(forecast.assumptions, (k, v) => (k === "ctrTiers" ? undefined : v)));
  console.log("");
  console.log("Month     Organic   AI-Search   Total");
  for (const m of forecast.months) {
    console.log(`${m.label.padEnd(8)}  ${String(m.organic).padStart(7)}   ${String(m.aiSearch).padStart(9)}   ${String(m.organic + m.aiSearch).padStart(5)}`);
  }
  console.log("");
  console.log(`Year-1 cumulative visits: ${cum.total} (organic ${cum.organic} + AI ${cum.aiSearch})`);
  console.log(`M12 estimated enquiries: ${forecast.commercialImpact.month12Enquiries} @ ${forecast.commercialImpact.enquiryConversionRatePct}% CVR`);
}

// Run as CLI only when invoked directly.
if (isMain(import.meta.url)) main();
