#!/usr/bin/env node
// Gathers one client's results into proposal-data.json: the file the web Studio opens as an editable proposal.
//
//   node scripts/proposal-data.mjs output/harbour-lodge            writes output/harbour-lodge/proposal-data.json
//   node scripts/proposal-data.mjs output/harbour-lodge --push     also creates a draft in the Studio and prints its link
//
// Reads whichever of these exist in the folder; only brief.json is required:
//   brief.json      the client brief (schema/pitch-input.schema.json)
//   geo.json        from geo-snapshot.mjs
//   traffic.json    { "source", "nonBrandMonthly", "totalMonthly", "keywordsRanked", "keywordsTop10" }
//   keywords.json   { "source", "keywords": [{ "category", "keyword", "volume" }] }
//   rankings.json   { "source", "sites": [{ "name", "domain" }], "rows": [{ "keyword", "volume", "intent", "ranks": { "<domain>": 3 } }] }
//   forecast.json   from forecast.mjs --out
//   tech.json       from crawler.mjs or sf-import.mjs
//   summary.json    { "summary", "keyTakeaway", "opportunities": [{ "title", "description" }] }
//
// A figure nobody measured stays null and a file without a "source" is refused, so every number in the proposal can
// be traced. The forecast is recalculated from its own assumptions, so an edited one is caught.

import { existsSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { buildForecast } from "./forecast.mjs";
import { fail, isMain, parseArgs, teamConfig, writeJson } from "./lib/cli.mjs";

class DataError extends Error {}
const n = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function sourceOf(file, data) {
  if (typeof data.source === "string" && data.source.trim()) return data.source.trim();
  throw new DataError(`${file} has no "source". Say where its numbers come from, e.g. "Semrush keyword export, 12 Dec 2026".`);
}

function geoSections(geo) {
  if (geo.meta?.mock) throw new DataError("geo.json is a test run with made-up answers (--mock). Run geo-snapshot.mjs with real keys first.");
  return {
    engines: geo.byEngine.map((e) => ({ id: e.id, name: e.name, domain: e.id === "chatgpt" ? "chatgpt.com" : "google.com", answersCount: e.answersCount })),
    promptCount: geo.meta.promptCount,
    geoSnapshot: geo.geoSnapshot,
    gaps: geo.prompts
      .filter((p) => p.coveragePct !== null)
      .sort((a, b) => a.coveragePct - b.coveragePct)
      .map((p) => ({
        query: p.query,
        chatgptCited: p.engines.chatgpt?.cited ?? null,
        googleAiCited: p.engines.aiOverview?.cited ?? null,
        namedInstead: p.namedInstead.map((name) => ({ name, domain: null })),
        extraCount: 0,
        coveragePct: p.coveragePct,
      })),
    citationSources: geo.citationSources,
    source: `${geo.headline.totalAnswers} answers from ${geo.byEngine.filter((e) => e.answersCount).map((e) => e.name).join(" and ")}, ${day(geo.meta.reportDateIso)}`,
  };
}

function topicClusters(keywords) {
  const byTopic = new Map();
  for (const k of keywords) {
    const topic = k.category?.trim();
    if (topic && !/^brand(ed)?$/i.test(topic)) byTopic.set(topic, [...(byTopic.get(topic) ?? []), k]);
  }
  return [...byTopic].map(([topic, list]) => ({
    topic,
    keywordCount: list.length,
    monthlyVolume: list.reduce((sum, k) => sum + (n(k.volume) ?? 0), 0),
    sampleKeywords: list.filter((k) => n(k.volume) !== null).sort((a, b) => b.volume - a.volume).slice(0, 5).map((k) => ({ term: k.keyword, volume: k.volume })),
  }));
}

function checkForecast(forecast) {
  const a = forecast.assumptions ?? {};
  const months = forecast.months ?? [];
  const m12 = months[11] ?? {};
  const again = buildForecast({
    baselineOrganic: months[0]?.organic,
    baselineAi: months[0]?.aiSearch,
    addressableVolume: a.addressableVolume,
    targetTop10CoveragePct: a.targetTop10CoveragePct,
    blendedCtrPct: a.blendedCtrPct,
    aiShareOfSeoPct: m12.organic ? (m12.aiSearch / m12.organic) * 100 : undefined,
    enquiryConversionRatePct: forecast.commercialImpact?.enquiryConversionRatePct,
  });
  const same = months.length === 12 && again.months.every((m, i) => m.organic === months[i].organic && m.aiSearch === months[i].aiSearch) && again.commercialImpact.month12Enquiries === forecast.commercialImpact?.month12Enquiries;
  if (!same) throw new DataError("forecast.json doesn't match its own assumptions, so someone changed a number by hand. Run forecast.mjs again with the inputs you want.");
}

const WEIGHT = { High: 9, Medium: 4, Low: 1.5 };

/** Files (already parsed, by name) → { data, notes }. Notes are things the person should know. */
export function assemble(files, today = new Date().toISOString()) {
  const { brief, geo, traffic, keywords, rankings, forecast, tech, summary } = files;
  if (!brief?.client) throw new DataError('brief.json needs at least { "client": "...", "domain": "..." }.');
  const notes = [];
  const sources = {};
  const data = {
    meta: {
      clientName: brief.client,
      domain: brief.domain ?? "",
      market: brief.location || (brief.targetMarkets ?? []).join(", "),
      industry: brief.industry ?? "",
      reportDate: day(today),
      reportDateIso: today.slice(0, 10),
      reportTitle: "SEO & GEO Growth Proposal",
    },
    sources,
  };

  if (summary?.summary || summary?.keyTakeaway) data.executive = { summary: summary.summary ?? "", keyTakeaway: summary.keyTakeaway ?? "" };
  if (geo) {
    const g = geoSections(geo);
    Object.assign(data.meta, { engines: g.engines, promptCount: g.promptCount });
    data.geoSnapshot = g.geoSnapshot;
    data.promptGaps = { gaps: g.gaps, citationSources: g.citationSources, opportunities: summary?.opportunities ?? [] };
    data.executive ??= { summary: geo.geoSnapshot.competitorOpportunityNote, keyTakeaway: "" };
    sources.geoSnapshot = g.source;
    if (geo.headline.failedAnswers) notes.push(`${geo.headline.failedAnswers} AI calls failed and are not in the GEO figures.`);
  }

  if (rankings) {
    sources.keywordMatrix = sourceOf("rankings.json", rankings);
    const isClient = (s) => s.domain === brief.domain;
    if (!rankings.sites.some(isClient)) throw new DataError(`rankings.json has no column for ${brief.domain}.`);
    const sites = [...rankings.sites].sort((a, b) => Number(isClient(b)) - Number(isClient(a))).slice(0, 6);
    data.keywordMatrix = {
      searchEngineLabel: "Google organic",
      competitors: sites.map((s) => ({ id: s.domain, name: s.name, shortName: s.name, domain: s.domain, isClient: isClient(s) })),
      rows: rankings.rows.map((r) => ({ keyword: r.keyword, volume: n(r.volume), intent: r.intent ?? "", ranks: Object.fromEntries(sites.map((s) => [s.domain, n(r.ranks?.[s.domain])])) })),
    };
  }

  const list = keywords ? keywords.keywords ?? [] : [];
  if (keywords || traffic) {
    const from = [];
    if (traffic) from.push(sourceOf("traffic.json", traffic));
    if (keywords) from.push(`keywords: ${sourceOf("keywords.json", keywords)}`);
    const clusters = topicClusters(list);
    data.trafficAndTopics = {
      baseline: {
        monthlyTrafficNonBrand: n(traffic?.nonBrandMonthly),
        monthlyTrafficTotal: n(traffic?.totalMonthly),
        totalKeywordsRanked: n(traffic?.keywordsRanked),
        keywordsInTop10: n(traffic?.keywordsTop10),
        totalAddressableDemand: clusters.length ? clusters.reduce((sum, c) => sum + c.monthlyVolume, 0) : null,
      },
      topicClusters: clusters,
    };
    sources.trafficAndTopics = from.join("; ");
  }

  if (forecast) {
    checkForecast(forecast);
    data.forecast = forecast;
    const a = forecast.assumptions;
    sources.forecast = `Forecast model: ${a.targetTop10CoveragePct}% top-10 coverage × ${a.blendedCtrPct}% click-through on ${a.addressableVolume.toLocaleString("en-US")} searches a month`;
    const demand = data.trafficAndTopics?.baseline.totalAddressableDemand;
    if (demand && demand !== a.addressableVolume) notes.push(`The forecast uses ${a.addressableVolume.toLocaleString("en-US")} searches a month, but the keyword list adds up to ${demand.toLocaleString("en-US")}. Run forecast.mjs again with --addressable ${demand}.`);
  }

  if (tech) {
    const pct = (i) => (n(i.pctOfTotal) ? ` (${i.pctOfTotal}% of pages)` : "");
    data.technicalAudit = {
      score: n(tech.score),
      statusLabel: tech.statusLabel ?? "",
      summary: "",
      issues: [...tech.issues]
        .sort((a, b) => (WEIGHT[b.issuePriority] ?? 0) - (WEIGHT[a.issuePriority] ?? 0) || b.urls - a.urls)
        .map((i) => ({ priority: i.sheetPriority, title: i.issueName, impact: i.impact, finding: `${i.urls} page${i.urls === 1 ? "" : "s"}${pct(i)}. ${i.description}`.trim(), fix: i.howToFix })),
    };
    sources.technicalAudit = sourceOf("tech.json", tech);
  }

  const parts = { "GEO snapshot": geo, "Google rankings": rankings, "organic traffic": traffic, "keyword topics": keywords, forecast, "technical audit": tech };
  const missing = Object.keys(parts).filter((k) => !parts[k]);
  if (missing.length) notes.push(`Not included yet: ${missing.join(", ")}. The Studio shows these as blocks waiting for data and hides them from the client.`);
  return { data, notes };
}

async function push(data, base) {
  const res = await fetch(`${base}/api/reports/import`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file: data }) }).catch(() => null);
  if (!res) fail(`${base} can't be reached from here. Open ${base}/proposal-pitching?view=studio in your browser and import the file instead.`);
  const doc = await res.json().catch(() => ({}));
  if (!res.ok || !doc.id) fail(`The Studio didn't accept the file: ${doc.error ?? `error ${res.status}`}`);
  return `${base}/report/edit?id=${doc.id}`;
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const dir = positional[0];
  if (!dir || !existsSync(join(dir, "brief.json"))) fail("Give the client's output folder, with at least a brief.json in it, e.g. output/harbour-lodge");
  const files = {};
  for (const name of ["brief", "geo", "traffic", "keywords", "rankings", "forecast", "tech", "summary"]) {
    const path = join(dir, `${name}.json`);
    if (!existsSync(path)) continue;
    try {
      files[name] = JSON.parse(readFileSync(path, "utf8"));
    } catch {
      fail(`${path} isn't valid JSON.`);
    }
  }
  const { data, notes } = assemble(files);
  const out = typeof flags.out === "string" ? flags.out : join(dir, "proposal-data.json");
  writeJson(out, data);
  console.log(`Wrote ${resolve(out)}`);
  for (const note of notes) console.log(`NOTE: ${note}`);
  const studio = (process.env.STUDIO_URL || teamConfig().studioUrl).replace(/\/$/, "");
  if (flags.push) console.log(`Draft created in the Studio: ${await push(data, studio)}`);
  else console.log(`To edit and share it: open ${studio}/proposal-pitching?view=studio and import ${basename(out)}`);
}

if (isMain(import.meta.url)) main().catch((e) => fail(e.message));
