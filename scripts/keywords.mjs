#!/usr/bin/env node
// From keyword data to the pitch's keyword, traffic and ranking files. You decide which keywords belong together;
// this script copies and adds up the numbers, so no figure is ever typed by hand.
//
// 1. Put the data together. Semrush CSV exports (Organic Positions, Keyword Magic, Keyword Gap, Organic Competitors)
//    and JSON saved from dataforseo.mjs (ranked-keywords, keyword-ideas) can be mixed:
//      node scripts/keywords.mjs pool --domain harbourlodge.com --out output/harbour-lodge/pool.json exports/*.csv
//    pool.json: { "keywords": [{ "id", "keyword", "volume", "position" }] }, most searched first.
//
// 2. Read pool.json and write topics.json next to it:
//      { "brands": { "harbourlodge.com": { "name": "Harbour Lodge", "terms": ["harbour lodge"] }, "rival.com": { … } },
//        "topics": [{ "category": "Accommodation", "subCategory": "Family", "type": "Page", "ids": [4, 9] }],
//        "matrix": [4, 17],                              keywords for the rankings table, at most 14
//        "mainCountry": "Australia",
//        "otherMarkets": [{ "country": "New Zealand", "file": "nz.json" }] }    the client's data for other countries
//
// 3. Sort:
//      node scripts/keywords.mjs sort output/harbour-lodge
//    Writes keywords.json, traffic.json and rankings.json there, each with its source.

import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fail, isMain, parseArgs, writeJson } from "./lib/cli.mjs";
import { cleanDomain, readData, sameSite } from "./lib/keyword-files.mjs";

const MAX_POOL = 800;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const day = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Files → one keyword list with the client's position, plus what each site ranks for. */
export function buildPool(files, clientDomain, now = new Date()) {
  const domain = cleanDomain(clientDomain);
  const tools = [...new Set(files.map((f) => f.tool))];
  // Semrush and DataForSEO estimate traffic differently, so their figures for the same thing never match.
  if (tools.includes("Semrush") && tools.includes("DataForSEO")) throw new Error("These files mix Semrush and DataForSEO. Use one of them per client, or the traffic and volumes won't add up.");
  const volume = new Map();
  const monthly = new Map();
  const sites = {};
  for (const f of files) {
    for (const k of f.keywords) {
      if (k.volume) volume.set(k.keyword, Math.max(volume.get(k.keyword) ?? 0, k.volume));
      if (k.monthly) monthly.set(k.keyword, k.monthly);
    }
    f.sites.forEach((site, i) => {
      const s = (sites[site] ??= { ranks: {}, visits: null, totals: null });
      for (const k of f.keywords) {
        const r = k.ranks[i];
        if (r) s.ranks[k.keyword] = Math.min(s.ranks[k.keyword] ?? 101, r);
      }
      // One traffic file per site: a second one would count the same visits twice.
      if (f.kind === "positions" && !s.visits && (f.totals || f.keywords.some((k) => k.visits !== null))) {
        s.visits = Object.fromEntries(f.keywords.map((k) => [k.keyword, k.visits ?? 0]));
        s.totals = f.totals ?? null;
      }
    });
  }
  const client = Object.keys(sites).find((s) => sameSite(s, domain)) ?? null;
  const keywords = [...volume]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, MAX_POOL)
    .map(([keyword, v], i) => ({ id: i + 1, keyword, volume: v, position: (client && sites[client].ranks[keyword]) ?? null, ...(monthly.has(keyword) ? { monthly: monthly.get(keyword) } : {}) }));
  return {
    domain,
    source: `${tools.join(", ")}, ${day(now)}`,
    asOf: now.toISOString().slice(0, 7),
    positionsChecked: client !== null,
    found: volume.size,
    keywords,
    sites,
    competitors: files.flatMap((f) => f.competitors).filter((c) => !sameSite(c.domain, domain)),
  };
}

const squash = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, "");
const words = (s) => ` ${s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
/** Whether a search names the brand. Short names must match as whole words, so "art" doesn't match "apartment". */
export function brandTest(terms) {
  const list = [...new Set(terms.map((t) => t.trim()).filter((t) => squash(t).length >= 3))].map((t) => ({ word: words(t), solid: squash(t) }));
  return (keyword) => list.some((t) => words(keyword).includes(t.word) || (t.solid.length >= 7 && squash(keyword).includes(t.solid)));
}

/** pool.json + topics.json → keywords.json, traffic.json (null without the client's traffic) and rankings.json (or null). */
export function sortPool(pool, topics, otherMarkets = []) {
  const { domain } = pool;
  const brandOf = (site) => Object.entries(topics.brands ?? {}).find(([d]) => sameSite(cleanDomain(d), site))?.[1];
  const nameOf = (site) => brandOf(site)?.name ?? site;
  const branded = (site) => brandTest([...(brandOf(site)?.terms ?? []), brandOf(site)?.name ?? "", site.split(".")[0]]);
  if (!brandOf(domain)?.name) throw new Error(`topics.json needs the client under "brands": { "${domain}": { "name": "…", "terms": ["…"] } }. Its own name must not count as search demand.`);
  const own = branded(domain);
  const byId = new Map(pool.keywords.map((k) => [k.id, k]));
  const used = new Set();
  const unknown = [];
  const rows = [];
  for (const k of pool.keywords.filter((x) => own(x.keyword)).slice(0, 5)) {
    used.add(k.id);
    rows.push({ category: "Branded", subCategory: "", type: "Page", url: null, ...k });
  }
  for (const t of topics.topics ?? []) {
    const list = [];
    for (const id of t.ids ?? []) {
      const k = byId.get(id);
      if (!k) unknown.push(id);
      else if (!used.has(id) && !own(k.keyword)) list.push(k);
      used.add(id);
    }
    for (const k of list.sort((a, b) => b.volume - a.volume)) rows.push({ category: t.category, subCategory: t.subCategory ?? "", type: t.type ?? "Page", url: null, ...k });
  }
  if (unknown.length) throw new Error(`topics.json uses ids that aren't in pool.json: ${unknown.slice(0, 10).join(", ")}. The ids change when pool.json is made again.`);
  if (!rows.some((r) => r.category !== "Branded")) throw new Error("topics.json puts no keyword in a topic.");
  const keywords = { source: pool.source, positionsChecked: pool.positionsChecked, keywords: rows.map(({ id, ...k }) => ({ category: k.category, subCategory: k.subCategory, keyword: k.keyword, volume: k.volume, position: k.position, type: k.type, url: k.url, ...(k.monthly ? { monthly: k.monthly } : {}) })) };

  const measure = (site, s) => {
    const isOwn = branded(site);
    let named = 0;
    let other = 0;
    for (const [k, v] of Object.entries(s.visits)) isOwn(k) ? (named += v) : (other += v);
    // Rows that stop short of the whole site keep its real total, split the way the listed keywords are.
    const scale = s.totals && named + other > 0 ? Math.max(1, s.totals.traffic / (named + other)) : 1;
    const total = Math.round((named + other) * scale);
    const ranks = Object.values(s.ranks);
    return { totalMonthly: total, nonBrandMonthly: total - Math.round(named * scale), keywordsRanked: s.totals?.ranked ?? ranks.length, keywordsTop10: s.totals?.top10 ?? ranks.filter((r) => r <= 10).length };
  };
  const client = Object.keys(pool.sites).find((s) => sameSite(s, domain));
  const rivals = Object.keys(pool.sites).filter((s) => s !== client);
  let traffic = null;
  if (client && pool.sites[client].visits) {
    const mine = measure(client, pool.sites[client]);
    const measured = rivals.filter((s) => pool.sites[s].visits).map((s) => ({ name: nameOf(s), domain: s, ...measure(s, pool.sites[s]) }));
    const totalsOnly = pool.competitors.filter((c) => !measured.some((m) => sameSite(m.domain, c.domain))).slice(0, Math.max(0, 5 - measured.length)).map((c) => ({ name: nameOf(c.domain), domain: c.domain, totalMonthly: c.traffic, nonBrandMonthly: null }));
    const abroad = otherMarkets.map(({ country, file }) => ({ country, main: false, ...measure(domain, buildPool([file], domain).sites[domain] ?? { ranks: {}, visits: {}, totals: null }) }));
    traffic = { source: pool.source, asOf: pool.asOf, ...mine, competitors: [...measured, ...totalsOnly].map(({ name, domain: d, totalMonthly, nonBrandMonthly }) => ({ name, domain: d, totalMonthly, nonBrandMonthly })), markets: abroad.length ? [{ country: topics.mainCountry ?? "", main: true, ...mine }, ...abroad] : [] };
  }

  let rankings = null;
  const shown = (topics.matrix ?? []).map((id) => byId.get(id)).filter((k) => k && !own(k.keyword)).slice(0, 14);
  if (client && rivals.length && shown.length) {
    const top10 = (site, k) => (pool.sites[site].ranks[k] <= 10 ? pool.sites[site].ranks[k] : null);
    const best = rivals.map((site) => ({ site, n: shown.filter((k) => top10(site, k.keyword)).length })).sort((a, b) => b.n - a.n).slice(0, 5).map((x) => x.site);
    const columns = [client, ...best];
    rankings = { source: pool.source, sites: columns.map((s) => ({ name: nameOf(s), domain: s === client ? domain : s })), rows: shown.map((k) => ({ keyword: k.keyword, volume: k.volume, intent: "Commercial", ranks: Object.fromEntries(columns.map((s) => [s === client ? domain : s, top10(s, k.keyword)])) })) };
  }
  return { keywords, traffic, rankings };
}

function json(path) {
  if (!existsSync(path)) return fail(`${path} doesn't exist.`);
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fail(`${path} isn't valid JSON.`);
  }
}

function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const [command, ...rest] = positional;
  try {
    if (command === "pool") {
      if (typeof flags.domain !== "string" || typeof flags.out !== "string" || !rest.length) fail("Usage: node scripts/keywords.mjs pool --domain <client domain> --out output/<client-slug>/pool.json <files…>");
      const files = rest.map((f) => readData(f, flags.domain));
      for (const f of files) console.log(`${f.name}: ${f.label}, ${f.competitors.length || f.keywords.length} rows${f.sites.length ? ` (${f.sites.join(", ")})` : ""}`);
      const pool = buildPool(files, flags.domain);
      writeJson(flags.out, pool);
      console.log(`Wrote ${flags.out}: ${pool.keywords.length} keywords${pool.found > pool.keywords.length ? `, the most searched of ${pool.found}` : ""}.`);
      if (!pool.positionsChecked) console.log(`NOTE: nothing here says where ${pool.domain} ranks. Without its Organic Positions there is no traffic figure and no forecast.`);
      if (!Object.keys(pool.sites).some((s) => !sameSite(s, pool.domain))) console.log("NOTE: no competitor positions yet, so there will be no rankings table.");
    } else if (command === "sort") {
      const dir = rest[0] ?? fail("Give the client's output folder, e.g. output/harbour-lodge");
      const topics = json(join(dir, "topics.json"));
      const pool = json(join(dir, "pool.json"));
      const made = sortPool(pool, topics, (topics.otherMarkets ?? []).map((m) => ({ country: m.country, file: readData(join(dir, m.file), pool.domain) })));
      for (const [name, data] of Object.entries(made)) {
        if (!data) continue;
        writeJson(join(dir, `${name}.json`), data);
        console.log(`Wrote ${basename(dir)}/${name}.json`);
      }
      const demand = sum(made.keywords.keywords.filter((k) => k.category !== "Branded").map((k) => k.volume));
      console.log(`${made.keywords.keywords.length} keywords; ${demand.toLocaleString("en-US")} searches a month that don't name the brand.`);
      if (made.traffic) console.log(`${pool.domain}: ${made.traffic.totalMonthly.toLocaleString("en-US")} organic visits a month, ${made.traffic.nonBrandMonthly.toLocaleString("en-US")} without the brand name.`);
      else console.log("NOTE: no traffic.json, because the client's Organic Positions aren't in the data.");
      if (!made.rankings) console.log('NOTE: no rankings.json. It needs competitor positions and a "matrix" in topics.json.');
    } else fail("Commands: pool, sort. See the top of this file.");
  } catch (e) {
    fail(e.message);
  }
}

if (isMain(import.meta.url)) main();
