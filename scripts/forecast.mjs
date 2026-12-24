#!/usr/bin/env node
// Deterministic 6–12 month Organic (SEO) + AI-Search (GEO) traffic forecast.
//
// Ported from ai-brand-mention/src/lib/pitch/forecast.ts and kept equal on the math, so the Google Sheet and the web
// proposal never disagree. An LLM never writes these numbers: the same inputs always give the same 12 months.
//
//   visits(month) = (visits now + searches not won yet × reach × click rate × ramp) × seasonality
//
// at two levels, conservative and optimistic, plus visits from AI search.
//
// Usage:
//   node scripts/forecast.mjs --traffic traffic.json --keywords keywords.json --out forecast.json
//        traffic.json   totalMonthly = organic visits in an average month now; asOf = "2026-12"
//        keywords.json  volume and the client's Google position per keyword, with "positionsChecked": true.
//                       Keywords outside the top 10 that don't name the brand are the searches still to win.
//   node scripts/forecast.mjs --baseline 1612 --open 10560 [--start 2027-01]        the same from two figures
//   Optional: --coverage 50 --ctr 3.2 (conservative)  --high-coverage 66 --high-ctr 5  --ai-share 33.3  --cvr 2.5
//   node scripts/forecast.mjs --self-test
//
// Prints the table for the Sheet's Performance Forecast tab, or the full object with --json.

import { readFileSync } from "node:fs";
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

/** The first model (demand × reach × CTR, ignoring current traffic). Kept to check forecast.json files made with it. */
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

/** The two levels of the growth forecast. Both assume the work in the proposal gets done. */
export const GROWTH_DEFAULTS = {
  /** Half of the open searches reach page one, at the click rate of positions 6–10. */
  conservative: { coveragePct: 50, ctrPct: 3.2 },
  /** Two thirds reach page one, some of them in the top 5. */
  optimistic: { coveragePct: 66, ctrPct: 5.0 },
  /** Visits from AI answers, as a share of the new organic visits. */
  aiShareOfNewPct: 33.3,
  enquiryConversionRatePct: 2.5,
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Current traffic + visits from keywords the site doesn't rank for yet, both moved by the season. */
export function buildGrowthForecast(input) {
  const now = Math.max(0, input.baselineOrganic || 0);
  const open = Math.max(0, input.openVolume || 0);
  const low = input.conservative ?? GROWTH_DEFAULTS.conservative;
  const high = input.optimistic ?? GROWTH_DEFAULTS.optimistic;
  const aiShare = (input.aiShareOfNewPct ?? GROWTH_DEFAULTS.aiShareOfNewPct) / 100;
  const cvrPct = input.enquiryConversionRatePct ?? GROWTH_DEFAULTS.enquiryConversionRatePct;
  const won = (r) => (open * r.coveragePct * r.ctrPct) / 10_000;
  const first = /^\d{4}-(0[1-9]|1[0-2])$/.test(input.startMonth ?? "") ? Number(input.startMonth.slice(5)) - 1 : null;
  const seasonal = first !== null && input.seasonality?.length === 12;

  const months = ORGANIC_RAMP.map((ramp, i) => {
    const calendar = first === null ? null : (first + i) % 12;
    const season = seasonal ? input.seasonality[calendar] : 1;
    const ai = AI_RAMP[i] * aiShare;
    return {
      label: `M${i + 1}`,
      ...(calendar === null ? {} : { month: MONTHS[calendar] }),
      baseline: round(now * season),
      organic: round((now + won(low) * ramp) * season),
      aiSearch: round(won(low) * ai * season),
      optimistic: round((now + won(high) * (ramp + ai)) * season),
      optimisticOrganic: round((now + won(high) * ramp) * season),
    };
  });
  const sum = (pick) => months.reduce((n, m) => n + pick(m), 0);
  const yearBaseline = sum((m) => m.baseline);
  const scenario = (r, yearTotal) => ({ ...r, newVisits: round(won(r) * (1 + aiShare)), yearTotal, yearExtra: yearTotal - yearBaseline });
  const m12 = months[11];
  const percent = (n) => `${n.toFixed(1)}%`;

  return {
    baselineMonthly: round(now),
    assumptions: {
      addressableVolume: round(open),
      targetTop10CoveragePct: low.coveragePct,
      blendedCtrPct: low.ctrPct,
      aiCaptureNote: `AI search adds ${Math.round(aiShare * 100)}% on top of the new organic visits, as ChatGPT and Google AI Overview start to name and link the site.`,
      ctrTiers: [
        { position: "Conservative", ctr: percent(low.ctrPct), role: `${low.coveragePct}% of these searches reach positions 6–10` },
        { position: "Optimistic", ctr: percent(high.ctrPct), role: `${high.coveragePct}% reach page one, some in the top 5` },
      ],
    },
    months,
    commercialImpact: {
      enquiryConversionRatePct: cvrPct,
      month12Enquiries: round(((m12.organic + m12.aiSearch - m12.baseline) * cvrPct) / 100),
      notes: `Current traffic is assumed to hold. Not included: paid ads, PR peaks${seasonal ? "" : ", seasonality"} and gains on keywords already in the top 10.`,
    },
    growth: {
      conservative: scenario(low, sum((m) => m.organic + m.aiSearch)),
      optimistic: scenario(high, sum((m) => m.optimistic)),
      yearBaseline,
      seasonal,
    },
  };
}

const isBranded = (k) => /^brand(ed)?$/i.test(k.category?.trim() ?? "");
const total = (list) => list.reduce((n, k) => n + (k.volume || 0), 0);

/** Searches a month still to win: relevant, not naming the brand, and the client isn't in Google's top 10. */
export const openVolume = (keywords) => total(keywords.filter((k) => !isBranded(k) && !(k.position && k.position <= 10)));

/** Search interest per calendar month (January first, 1 = average), when at least half of the demand has monthly figures. */
export function seasonOf(keywords) {
  const all = keywords.filter((k) => !isBranded(k));
  const known = all.filter((k) => k.monthly?.length === 12);
  if (!known.length || total(known) * 2 < total(all)) return null;
  const sums = MONTHS.map((_, i) => known.reduce((n, k) => n + k.monthly[i], 0));
  const mean = sums.reduce((a, b) => a + b, 0) / 12;
  return mean > 0 ? sums.map((s) => Math.round((s / mean) * 1000) / 1000) : null;
}

const nextMonth = (asOf) => {
  const [year, month] = asOf.split("-").map(Number);
  return month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;
};

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function selfTest() {
  // Shared with the web edition: 1,612 visits now and 10,000 open searches a month.
  //   conservative 10,000 × 50% × 3.2% = 160 organic, + a third for AI = 53; optimistic 10,000 × 66% × 5% = 330 + 110
  const f = buildGrowthForecast({ baselineOrganic: 1612, openVolume: 10_000 });
  const m = f.months[11];
  const ok = m.organic === 1772 && m.aiSearch === 53 && m.optimistic === 2052 && f.months[0].organic === 1612;
  console.log(`[self-test] month 12: ${m.organic} organic + ${m.aiSearch} AI search, optimistic ${m.optimistic} (expected 1772 + 53, 2052): ${ok ? "PASS" : "FAIL"}`);
  if (!ok) process.exit(1);
}

const read = (path, what) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fail(`${what} (${path}) can't be read.`);
  }
};
const VALUES = ["baseline", "open", "coverage", "ctr", "high-coverage", "high-ctr", "ai-share", "cvr"];

function main() {
  const { flags: a } = parseArgs(process.argv.slice(2));
  if (a["self-test"]) return selfTest();
  if (a.addressable !== undefined) fail("--addressable belongs to the old model, which ignored the traffic a site already has. Use --open: the searches where the client isn't in the top 10 yet.");
  for (const k of VALUES) if (a[k] !== undefined && !(Number(a[k]) >= 0 && a[k] !== true)) fail(`--${k} must be a number, got "${a[k]}". Write 1200, not 1,200 or 1.2K.`);

  let baseline = a.baseline === undefined ? null : Number(a.baseline);
  let open = a.open === undefined ? null : Number(a.open);
  let start = typeof a.start === "string" ? a.start : null;
  let seasonality = null;
  if (typeof a.traffic === "string") {
    const t = read(a.traffic, "The traffic file");
    baseline ??= t.totalMonthly ?? t.nonBrandMonthly ?? null;
    if (!start && /^\d{4}-\d{2}$/.test(t.asOf ?? "")) start = nextMonth(t.asOf);
  }
  if (typeof a.keywords === "string") {
    const k = read(a.keywords, "The keyword file");
    if (open === null && k.positionsChecked !== true) fail('keywords.json doesn\'t say where the client ranks. Add "position" per keyword from the client\'s Organic Positions data (null = not ranking), then "positionsChecked": true. Otherwise keywords it already wins would count as growth.');
    open ??= openVolume(k.keywords ?? []);
    seasonality = seasonOf(k.keywords ?? []);
  }
  if (baseline === null || open === null) fail("Needs the client's organic visits now and the searches it can still win: --traffic traffic.json --keywords keywords.json, or --baseline <n> --open <n>. Without measured figures there is no forecast.");
  if (!open) fail("The client is already in the top 10 for every relevant keyword in this list, so there is nothing to forecast from. Use a wider keyword list.");

  const aiShare = a["ai-share"] === undefined ? GROWTH_DEFAULTS.aiShareOfNewPct : Number(a["ai-share"]);
  const pick = (coverage, ctr, or) => ({ coveragePct: a[coverage] === undefined ? or.coveragePct : Number(a[coverage]), ctrPct: a[ctr] === undefined ? or.ctrPct : Number(a[ctr]) });
  const forecast = buildGrowthForecast({
    baselineOrganic: baseline,
    openVolume: open,
    startMonth: start,
    seasonality,
    conservative: pick("coverage", "ctr", GROWTH_DEFAULTS.conservative),
    optimistic: pick("high-coverage", "high-ctr", GROWTH_DEFAULTS.optimistic),
    aiShareOfNewPct: aiShare,
    enquiryConversionRatePct: a.cvr === undefined ? undefined : Number(a.cvr),
  });
  // What it was calculated from, so proposal-data.mjs can calculate it again.
  const file = { ...forecast, inputs: { baselineOrganic: baseline, openVolume: open, startMonth: start, seasonality, aiShareOfNewPct: aiShare } };
  if (typeof a.out === "string") { writeJson(a.out, file); console.error(`Wrote ${a.out}`); }
  if (a.json) { console.log(JSON.stringify(file, null, 2)); return; }

  const g = forecast.growth;
  console.log(`Now ${forecast.baselineMonthly} organic visits a month; ${open} searches a month not won yet.${g.seasonal ? "" : " No monthly search figures, so the months are not seasonal."}`);
  console.log("\nMonth   Unchanged   Conservative   Optimistic   AI search (conservative)");
  for (const m of forecast.months) console.log(`${(m.month ?? m.label).padEnd(6)}  ${String(m.baseline).padStart(9)}   ${String(m.organic).padStart(12)}   ${String(m.optimisticOrganic).padStart(10)}   ${String(m.aiSearch).padStart(9)}`);
  console.log(`\nYear one, organic and AI search: +${g.conservative.yearExtra} visits conservative, +${g.optimistic.yearExtra} optimistic`);
  console.log(`Extra enquiries in month 12: ${forecast.commercialImpact.month12Enquiries} at ${forecast.commercialImpact.enquiryConversionRatePct}%`);
}

// Run as CLI only when invoked directly.
if (isMain(import.meta.url)) main();
