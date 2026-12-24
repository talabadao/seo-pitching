#!/usr/bin/env node
// DataForSEO API client for the SEO/GEO pitching agent — zero dependencies (Node 18+ global fetch).
//
// Auth: HTTP Basic with DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD (set in .env or the shell).
// Docs: https://docs.dataforseo.com/v3/   •   Base: https://api.dataforseo.com/v3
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
//   keyword-ideas     <seed1,seed2,...>         Related keywords + volumes for up to 200 seeds [--limit 200]
//   traffic-history   <domain>                  Organic visits in each of the last 12 months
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

import { isMain, loadEnv, parseArgs, writeJson } from "./lib/cli.mjs";

loadEnv();

const BASE = "https://api.dataforseo.com/v3";

function authHeader() {
  const login = process.env.DATAFORSEO_LOGIN;
  const password = process.env.DATAFORSEO_PASSWORD;
  if (!login || !password) {
    throw new Error("DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD are not set. Run doctor.mjs --init and add them to your key file.");
  }
  return "Basic " + Buffer.from(`${login}:${password}`).toString("base64");
}

function locationLanguage(flags) {
  const out = {};
  if (flags["location-code"]) out.location_code = Number(flags["location-code"]);
  else out.location_name = flags.location || "United States";
  if (flags["language-code"]) out.language_code = String(flags["language-code"]);
  else out.language_name = flags.language || "English";
  return out;
}

async function post(path, taskBody, flags) {
  const url = `${BASE}${path}`;
  const body = JSON.stringify([taskBody]); // DataForSEO expects an array of tasks
  if (flags["dry-run"]) {
    console.log(JSON.stringify({ dryRun: true, method: "POST", url, body: JSON.parse(body) }, null, 2));
    process.exit(0);
  }
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body,
  });
  const json = await res.json();
  if (!res.ok || json.status_code >= 40000) {
    throw new Error(`DataForSEO error ${res.status} / ${json.status_code}: ${json.status_message || "unknown"}`);
  }
  return json;
}

/** The latest searches of each calendar month, January first. Undefined unless all twelve are there. */
export function monthsOf(searches) {
  const latest = [...(searches ?? [])].sort((a, b) => b.year * 12 + b.month - (a.year * 12 + a.month)).slice(0, 12);
  const out = [];
  for (const s of latest) if (Number.isFinite(s.search_volume)) out[s.month - 1] ??= s.search_volume;
  return Object.keys(out).length === 12 ? out : undefined;
}

// Pull the first task's result array out of the standard envelope.
function firstResult(json) {
  const task = json?.tasks?.[0];
  if (!task) return [];
  if (task.status_code >= 40000) throw new Error(`Task error ${task.status_code}: ${task.status_message}`);
  return task.result || [];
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
    { target: domain, limit, item_types: ["organic"], order_by: ["ranked_serp_element.serp_item.etv,desc"], ...locationLanguage(flags) }, flags);
  const result = firstResult(json)[0];
  const items = result?.items || [];
  const all = result?.metrics?.organic;
  const rows = items.map((it) => ({
    keyword: it.keyword_data?.keyword,
    volume: it.keyword_data?.keyword_info?.search_volume ?? null,
    position: it.ranked_serp_element?.serp_item?.rank_group ?? null,
    visits: it.ranked_serp_element?.serp_item?.etv ?? null,
    url: it.ranked_serp_element?.serp_item?.url ?? null,
    intent: it.keyword_data?.search_intent_info?.main_intent ?? null,
    monthly: monthsOf(it.keyword_data?.keyword_info?.monthly_searches),
  }));
  // The whole site, not just the rows above.
  const totals = all ? { traffic: all.etv ?? 0, ranked: all.count ?? 0, top10: (all.pos_1 ?? 0) + (all.pos_2_3 ?? 0) + (all.pos_4_10 ?? 0) } : undefined;
  out({ domain, count: rows.length, totals, keywords: rows }, flags, json);
}

async function trafficHistory(domain, flags) {
  const now = new Date();
  const day = (year, month, d) => new Date(Date.UTC(year, month, d)).toISOString().slice(0, 10);
  const json = await post("/dataforseo_labs/google/historical_rank_overview/live",
    { target: domain, date_from: day(now.getUTCFullYear() - 1, now.getUTCMonth(), 1), date_to: day(now.getUTCFullYear(), now.getUTCMonth(), 0), ...locationLanguage(flags) }, flags);
  const items = firstResult(json)[0]?.items || [];
  const history = items
    .map((it) => ({ month: `${it.year}-${String(it.month).padStart(2, "0")}`, visits: Math.round(it.metrics?.organic?.etv ?? 0) }))
    .sort((a, b) => a.month.localeCompare(b.month));
  out({ domain, history }, flags, json);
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
    // Closest to the seeds first: sorting by volume would put "hotels" above everything that fits.
    { keywords: seed.split(",").map((s) => s.trim()).filter(Boolean), limit, filters: [["keyword_info.search_volume", ">=", 10]], ...locationLanguage(flags) }, flags);
  const items = firstResult(json)[0]?.items || [];
  const rows = items.map((it) => ({
    keyword: it.keyword,
    volume: it.keyword_info?.search_volume ?? null,
    intent: it.search_intent_info?.main_intent ?? null,
    competition: it.keyword_info?.competition_level ?? null,
    monthly: monthsOf(it.keyword_info?.monthly_searches),
  }));
  out({ seed, count: rows.length, keywords: rows }, flags, json);
}

async function serp(keyword, flags) {
  const depth = Number(flags.depth || 10);
  const json = await post("/serp/google/organic/live/advanced", { keyword, depth, ...locationLanguage(flags) }, flags);
  const items = firstResult(json)[0]?.items || [];
  const rows = items
    .filter((it) => it.type === "organic")
    .slice(0, depth)
    .map((it) => ({ rank: it.rank_group, domain: it.domain, url: it.url, title: it.title }));
  out({ keyword, results: rows }, flags, json);
}

const COMMANDS = {
  "domain-overview": (p, f) => domainOverview(p[0], f),
  "ranked-keywords": (p, f) => rankedKeywords(p[0], f),
  "traffic-history": (p, f) => trafficHistory(p[0], f),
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

if (isMain(import.meta.url)) main();
