#!/usr/bin/env node
// DataForSEO API client for the SEO/GEO pitching agent — zero dependencies (Node 18+ global fetch).
//
// Key: TREG_TOKEN, or DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD (in your key file or the shell).
// Docs: https://docs.dataforseo.com/v3/
//
// For a whole pitch use market-data.mjs, which collects everything at once. This is for single questions.
//
// This wraps the handful of endpoints the pitch workflow needs. Every command prints clean JSON on
// stdout so the agent (or a pipe) can consume it; add --raw to see the full DataForSEO envelope, or
// --dry-run to print the request body without spending credits.
//
// Commands:
//   domain-overview   <domain>                  Organic traffic + keywords estimate (competitor table)
//   ranked-keywords   <domain> [--limit 100]    Keywords a domain ranks for, with position + volume
//   competitors       <domain> [--limit 10]     Competing domains in organic search
//   search-volume     <kw1,kw2,...>             Monthly search volume for an exact keyword list
//   keyword-ideas     <seed> [--limit 200]      Expand a seed into related keyword ideas + volumes
//   serp              <keyword> [--depth 10]     Live organic SERP (top N) for the keyword-rank matrix
//
// Common flags:
//   --location "Australia"      Location name (default "United States"). Or --location-code 2036.
//   --language "English"        Language name (default "English").      Or --language-code en.
//   --limit N / --depth N       Result cap where applicable.
//   --raw                       Print the full DataForSEO response envelope.
//   --out FILE                  Save the JSON to a file instead of printing it.
//   --dry-run                   Print the endpoint + request body; make no network call.
//   --json                      (default) machine-readable JSON output.
//
// Examples:
//   node scripts/dataforseo.mjs domain-overview harbourlodge.com --location Australia
//   node scripts/dataforseo.mjs ranked-keywords harbourlodge.com --location Australia --limit 200
//   node scripts/dataforseo.mjs keyword-ideas "sydney accommodation" --location Australia --limit 300
//   node scripts/dataforseo.mjs serp "cheap accommodation sydney" --location Australia --depth 10

import { loadEnv, parseArgs, writeJson } from "./lib/cli.mjs";
import { askDataForSeo, readSerp } from "./lib/seo-api.mjs";

loadEnv();

function locationLanguage(flags) {
  const out = {};
  if (flags["location-code"]) out.location_code = Number(flags["location-code"]);
  else out.location_name = flags.location || "United States";
  if (flags["language-code"]) out.language_code = String(flags["language-code"]);
  else out.language_name = flags.language || "English";
  return out;
}

async function post(path, task, flags) {
  if (flags["dry-run"]) {
    console.log(JSON.stringify({ dryRun: true, method: "POST", path: `/v3${path}`, body: [task] }, null, 2));
    process.exit(0);
  }
  return (await askDataForSeo(path, task)).body;
}

// Pull the first task's result array out of the standard envelope.
function firstResult(json) {
  return json?.tasks?.[0]?.result || [];
}

function out(data, flags, full) {
  const result = flags.raw ? full : data;
  if (typeof flags.out === "string") { writeJson(flags.out, result); console.error(`Wrote ${flags.out}`); }
  else console.log(JSON.stringify(result, null, 2));
}

// --- Commands ---------------------------------------------------------------

async function domainOverview(domain, flags) {
  const json = await post("/dataforseo_labs/google/domain_rank_overview/live", { target: domain, ...locationLanguage(flags) }, flags);
  const r = firstResult(json)[0];
  const m = r?.items?.[0]?.metrics?.organic || {};
  out({
    domain,
    organicTrafficEstimate: m.etv ?? null,       // estimated traffic value (visits/mo)
    organicKeywords: m.count ?? null,
    keywordsTop3: m.pos_1 != null ? (m.pos_1 + (m.pos_2_3 ?? 0)) : null,
    keywordsTop10: m.pos_1 != null ? (m.pos_1 + (m.pos_2_3 ?? 0) + (m.pos_4_10 ?? 0)) : null,
    estimatedTrafficCost: m.estimated_paid_traffic_cost ?? null,
  }, flags, json);
}

async function rankedKeywords(domain, flags) {
  const limit = Number(flags.limit || 100);
  const json = await post("/dataforseo_labs/google/ranked_keywords/live",
    { target: domain, limit, order_by: ["ranked_serp_element.serp_item.rank_group,asc"], ...locationLanguage(flags) }, flags);
  const items = firstResult(json)[0]?.items || [];
  const rows = items.map((it) => ({
    keyword: it.keyword_data?.keyword,
    volume: it.keyword_data?.keyword_info?.search_volume ?? null,
    position: it.ranked_serp_element?.serp_item?.rank_group ?? null,
    url: it.ranked_serp_element?.serp_item?.url ?? null,
    intent: it.keyword_data?.search_intent_info?.main_intent ?? null,
  }));
  out({ domain, count: rows.length, keywords: rows }, flags, json);
}

async function competitors(domain, flags) {
  const limit = Number(flags.limit || 10);
  const json = await post("/dataforseo_labs/google/competitors_domain/live", { target: domain, limit, ...locationLanguage(flags) }, flags);
  const items = firstResult(json)[0]?.items || [];
  const rows = items.map((it) => ({
    domain: it.domain,
    organicKeywords: it.full_domain_metrics?.organic?.count ?? it.metrics?.organic?.count ?? null,
    organicTraffic: it.full_domain_metrics?.organic?.etv ?? it.metrics?.organic?.etv ?? null,
    intersections: it.intersections ?? null,
  }));
  out({ domain, competitors: rows }, flags, json);
}

async function searchVolume(csv, flags) {
  const keywords = csv.split(",").map((s) => s.trim()).filter(Boolean);
  const json = await post("/keywords_data/google_ads/search_volume/live", { keywords, ...locationLanguage(flags) }, flags);
  const items = firstResult(json);
  const rows = items.map((it) => ({ keyword: it.keyword, volume: it.search_volume ?? null, competition: it.competition ?? null, cpc: it.cpc ?? null }));
  out({ count: rows.length, keywords: rows }, flags, json);
}

async function keywordIdeas(seed, flags) {
  const limit = Number(flags.limit || 200);
  const json = await post("/dataforseo_labs/google/keyword_ideas/live",
    { keywords: [seed], limit, order_by: ["keyword_info.search_volume,desc"], ...locationLanguage(flags) }, flags);
  const items = firstResult(json)[0]?.items || [];
  const rows = items.map((it) => ({
    keyword: it.keyword,
    volume: it.keyword_info?.search_volume ?? null,
    intent: it.search_intent_info?.main_intent ?? null,
    competition: it.keyword_info?.competition_level ?? null,
  }));
  out({ seed, count: rows.length, keywords: rows }, flags, json);
}

async function serp(keyword, flags) {
  const depth = Number(flags.depth || 10);
  const json = await post("/serp/google/organic/live/advanced", { keyword, depth, ...locationLanguage(flags) }, flags);
  const rows = readSerp(json).slice(0, depth);
  out({ keyword, results: rows }, flags, json);
}

const COMMANDS = {
  "domain-overview": (p, f) => domainOverview(p[0], f),
  "ranked-keywords": (p, f) => rankedKeywords(p[0], f),
  "competitors": (p, f) => competitors(p[0], f),
  "search-volume": (p, f) => searchVolume(p[0], f),
  "keyword-ideas": (p, f) => keywordIdeas(p[0], f),
  "serp": (p, f) => serp(p[0], f),
};

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional.shift();
  const handler = COMMANDS[cmd];
  if (!handler || !positional[0]) {
    console.error("DataForSEO client. Commands:\n  " + Object.keys(COMMANDS).join("\n  "));
    console.error("\nExample: node scripts/dataforseo.mjs ranked-keywords harbourlodge.com --location Australia --limit 200");
    process.exit(1);
  }
  try {
    await handler(positional, flags);
  } catch (e) {
    console.error("ERROR:", e.message);
    process.exit(1);
  }
}

main();
