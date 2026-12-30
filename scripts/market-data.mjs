#!/usr/bin/env node
// Collects the search data a pitch needs, without a Semrush export: organic traffic by country, what the client ranks for
// without its brand, search volumes, who ranks on Google, twelve months of traffic next to competitors, and backlinks.
//
//   node scripts/market-data.mjs output/<client> --dry-run      lists the questions still to ask and what they cost
//   node scripts/market-data.mjs output/<client> --max-cost 1   asks them, then writes the pitch files
//   node scripts/market-data.mjs output/<client> --calls        prints them for the treg connector instead (see below)
//   Other flags: --free-only (skip everything that costs money), --offline (only write the files again)
//
// Reads brief.json and market.json (schema/market.schema.json) in that folder. Every answer is kept in raw/ and never
// asked twice, so add to market.json and run it again: the first run suggests keywords, the next measures them.
// Without a key, --calls prints each question for treg's connector. Save each answer in the file named in "saveAs", as { "askedAt": "<ISO date>", "asked": <if given>, "body": <the answer's body> }.
//
// Writes traffic.json, rankings.json, history.json, backlinks.json, keywords.json (from "groups") and
// keyword-candidates.json. Every figure in them comes out of raw/.

import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fail, isMain, loadEnv, parseArgs, writeJson } from "./lib/cli.mjs";
import { ApiError, askDataForSeo, askFree, firstResult, hostOf, NO_KEY, provider, readSerp, sameSite } from "./lib/seo-api.mjs";

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
const usd = (n) => `$${n.toFixed(n < 0.1 ? 4 : 2)}`;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const unique = (list) => [...new Map(list.map((k) => [plain(k), k.trim().toLowerCase()])).values()].filter(Boolean);

/** DataForSEO Labs: a fee per question and one per row. */
const labs = (rows) => 0.012 + 0.00012 * rows;
const RANKED_ROWS = 200;
const VOLUMES_AT_ONCE = 700;

const RANKED_FIELDS = ["total_count", "metrics.organic.etv", "metrics.organic.count", ...["keyword_data.keyword", "keyword_data.keyword_info.search_volume", "keyword_data.keyword_properties.keyword_difficulty", "keyword_data.search_intent_info.main_intent", "ranked_serp_element.serp_item.rank_group", "ranked_serp_element.serp_item.relative_url", "ranked_serp_element.serp_item.etv"].map((f) => `items[].${f}`)];

/** Everything that can be asked now, from what is in market.json. A question whose answer is in raw/ is left out later. */
export function questions(market, domain, candidates = []) {
  const place = { location_code: market.locationCode, language_code: market.language };
  const inResult = (fields) => fields.map((f) => `tasks[].result[].${f}`);
  const list = [
    { key: "overview", what: "Organic traffic in every country", price: labs(90), id: "dataforseo.dataforseo-labs-google-domain-rank-overview-live", path: "/dataforseo_labs/google/domain_rank_overview/live", task: { target: domain, limit: 1000 }, fields: inResult(["items[].location_code", "items[].language_code", "items[].metrics.organic"]) },
  ];
  for (const m of [{ locationCode: market.locationCode, language: market.language, label: market.countryName }, ...(market.moreMarkets ?? []).filter((m) => m.split !== false)])
    list.push({
      key: `ranked-${m.locationCode}-${m.language}`,
      what: `What it ranks for without its brand, ${m.label ?? m.locationCode} (${m.language})`,
      price: labs(m.rows ?? RANKED_ROWS),
      id: "dataforseo.google.domain.ranked_keywords",
      path: "/dataforseo_labs/google/ranked_keywords/live",
      task: {
        target: domain,
        location_code: m.locationCode,
        language_code: m.language,
        limit: m.rows ?? RANKED_ROWS,
        item_types: ["organic"],
        order_by: ["ranked_serp_element.serp_item.etv,desc"],
        filters: market.brandTerms.slice(0, 8).flatMap((t, i) => [...(i ? ["and"] : []), ["keyword_data.keyword", "not_like", `%${t.toLowerCase()}%`]]),
      },
      fields: inResult(RANKED_FIELDS),
    });
  for (const seed of market.seeds ?? [])
    list.push({ key: `ideas-${slug(seed)}`, what: `Google's suggestions for “${seed}”`, free: true, price: 0.001, id: "treg.google.keywords.ideas", params: { keyword: seed, country: market.country.toLowerCase(), language: market.language }, path: "/dataforseo_labs/google/keyword_suggestions/live", dfsPrice: labs(30), task: { ...place, keyword: seed, limit: 30, order_by: ["keyword_info.search_volume,desc"] }, fields: ["output.keywords[].value"] });
  for (const keyword of market.serpKeywords ?? [])
    list.push({ key: `serp-${slug(keyword)}`, what: `Who ranks for “${keyword}”`, free: true, price: 0.0028, id: "cloro.google.serp.organic", params: { query: keyword, gl: market.country.toUpperCase(), hl: market.language, pages: 3, include: { googleGoto: true } }, path: "/serp/google/organic/live/regular", dfsPrice: 0.008, task: { ...place, keyword, depth: 30 }, fields: ["result.organicResults[].position", "result.organicResults[].link", "result.organicResults[].displayedLink"] });
  for (let i = 0; i < candidates.length; i += VOLUMES_AT_ONCE) {
    const keywords = candidates.slice(i, i + VOLUMES_AT_ONCE);
    list.push({ key: `volumes-${slug(keywords[0]).slice(0, 30)}-${keywords.length}`, what: `Search volume of ${keywords.length} keywords`, price: labs(keywords.length), id: "dataforseo.dataforseo-labs-google-keyword-overview-live", path: "/dataforseo_labs/google/keyword_overview/live", task: { ...place, keywords }, fields: inResult(["items[].keyword", "items[].keyword_info.search_volume", "items[].keyword_properties.keyword_difficulty", "items[].search_intent_info.main_intent"]) });
  }
  const rivals = (market.competitors ?? []).filter((c) => c.domain);
  if (rivals.length) {
    const targets = [domain, ...rivals.map((c) => c.domain)];
    list.push({ key: `history-${market.locationCode}-${market.language}-${targets.length}`, what: `Twelve months of traffic for ${targets.length} sites`, price: 0.12 + 0.0012 * targets.length, id: "dataforseo.dataforseo-labs-google-historical-bulk-traffic-estimation-live", path: "/dataforseo_labs/google/historical_bulk_traffic_estimation/live", task: { ...place, targets, item_types: ["organic"] }, fields: inResult(["items[].target", "items[].metrics.organic"]) });
    // The latest month in the history comes from another moment than the client's total, so totals are asked the same way.
    for (const c of rivals)
      list.push({ key: `overview-${slug(c.domain)}`, what: `Organic traffic of ${c.domain}`, price: labs(1), id: "dataforseo.dataforseo-labs-google-domain-rank-overview-live", path: "/dataforseo_labs/google/domain_rank_overview/live", task: { ...place, target: c.domain }, fields: inResult(["items[].location_code", "items[].language_code", "items[].metrics.organic"]) });
    for (const t of targets)
      list.push({ key: `backlinks-${slug(t)}`, what: `Backlinks of ${t}`, free: true, price: 0.0025, id: "serpstat.web.backlinks.summary", params: { id: "1", method: "SerpstatBacklinksProcedure.getSummaryV2", params: { query: t } }, path: "/backlinks/summary/live", dfsPrice: 0.024, task: { target: t }, fields: ["result.data.sersptat_domain_rank", "result.data.referring_domains", "result.data.backlinks"] });
  }
  return list;
}

/* ---- What the answers say ---- */

function readKeywordRows(body, position) {
  return (firstResult(body)?.items ?? []).flatMap((it) => {
    const k = it.keyword_data ?? it;
    if (!k.keyword) return [];
    const s = it.ranked_serp_element?.serp_item;
    return [{ keyword: k.keyword, volume: k.keyword_info?.search_volume ?? null, difficulty: k.keyword_properties?.keyword_difficulty ?? null, intent: k.search_intent_info?.main_intent ?? null, ...(position ? { position: s?.rank_group ?? null, url: s?.relative_url ?? null, visits: s?.etv ?? 0 } : {}) }];
  });
}
const ideasOf = (body) => (body?.output?.keywords ? body.output.keywords.map((k) => k.value ?? k.keyword).filter(Boolean) : readKeywordRows(body).map((r) => r.keyword));

const top10 = (o) => (o.pos_1 ?? 0) + (o.pos_2_3 ?? 0) + (o.pos_4_10 ?? 0);

/** A keyword in "groups" is its text, or { keyword, url } when its page is known. */
const word = (k) => (typeof k === "string" ? k : k.keyword);

export function build(raw, brief, market, date) {
  const { domain } = brief;
  const day = new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const country = market.countryName ?? market.country;
  const notes = [];
  const out = {};

  /* Names of the client's own hotels or products also bring people who already know it */
  const names = (market.propertyNames ?? []).map((n) => ` ${plain(n)} `);
  const isOwn = (keyword) => names.some((n) => ` ${plain(keyword)} `.includes(n)) || market.brandTerms.some((t) => plain(keyword).includes(plain(t)));

  const known = new Map();
  const learn = (rows) => rows.forEach((r) => known.set(plain(r.keyword), { ...known.get(plain(r.keyword)), ...Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== undefined)) }));

  /* Traffic, per market */
  const all = firstResult(raw.overview)?.items ?? [];
  const marketFigures = (locationCode, language, label) => {
    const o = all.find((x) => x.location_code === locationCode && x.language_code === language)?.metrics?.organic;
    const ranked = firstResult(raw[`ranked-${locationCode}-${language}`]);
    if (!o) return null;
    const own = ranked ? sum(readKeywordRows(raw[`ranked-${locationCode}-${language}`], true).filter((r) => isOwn(r.keyword)).map((r) => r.visits)) : 0;
    return { label, language, totalMonthly: Math.round(o.etv), nonBrandMonthly: ranked?.metrics?.organic ? Math.round(ranked.metrics.organic.etv - own) : null, keywordsRanked: o.count, keywordsTop10: top10(o) };
  };
  const main = marketFigures(market.locationCode, market.language, country);
  const rivals = (market.competitors ?? []).filter((c) => c.domain).map((c) => ({ ...c, domain: hostOf(c.domain) ?? c.domain }));
  if (main) {
    const { label, language, ...figures } = main;
    out.traffic = {
      source: `DataForSEO estimate of visits from Google in ${label} (${language}), ${day}. Non-brand leaves out searches with ${market.brandTerms.map((t) => `“${t}”`).join(", ")}${names.length ? " and the names of its own properties" : ""}`,
      ...figures,
      markets: [main, ...(market.moreMarkets ?? []).map((m) => marketFigures(m.locationCode, m.language, m.label)).filter(Boolean)],
      competitors: rivals.flatMap((c) => {
        const o = firstResult(raw[`overview-${slug(c.domain)}`])?.items?.[0]?.metrics?.organic;
        return o ? [{ name: c.name, domain: c.domain, totalMonthly: Math.round(o.etv), keywordsRanked: o.count, keywordsTop10: top10(o) }] : [];
      }),
    };
    if (out.traffic.markets.filter((m) => (market.moreMarkets ?? []).some((x) => x.label === m.label && x.locationCode === market.locationCode)).length)
      out.traffic.source += `. The ${country} columns are two languages of one country and share many searches, so don't add them up`;
    if (figures.nonBrandMonthly === null) notes.push("The brand and non-brand split is missing: the list of ranked keywords hasn't been asked for yet.");
  }

  for (const key of Object.keys(raw)) if (key.startsWith("volumes-")) learn(readKeywordRows(raw[key]));
  const ranked = readKeywordRows(raw[`ranked-${market.locationCode}-${market.language}`], true);
  learn(ranked);

  /* Who ranks: every search result page says where the client and each competitor stand */
  const serps = (market.serpKeywords ?? []).flatMap((keyword) => (raw[`serp-${slug(keyword)}`] ? [{ keyword, results: readSerp(raw[`serp-${slug(keyword)}`]) }] : []));
  if (serps.length) {
    const seen = new Map();
    for (const { results } of serps) for (const d of new Set(results.map((r) => r.domain))) seen.set(d, [...(seen.get(d) ?? []), Math.min(...results.filter((r) => r.domain === d).map((r) => r.rank))]);
    out.whoRanks = [...seen].map(([site, ranks]) => ({ domain: site, searches: ranks.length, top10: ranks.filter((r) => r <= 10).length, best: Math.min(...ranks) })).sort((a, b) => b.searches - a.searches || a.best - b.best).slice(0, 60);
    const sites = [{ name: brief.client, domain }, ...rivals.map((c) => ({ name: c.name, domain: c.domain }))];
    // A result page is today's; the ranked list can be weeks old, so where both know a position the page wins.
    for (const { keyword, results } of serps) {
      const mine = results.filter((r) => sameSite(r.domain, domain)).sort((a, b) => a.rank - b.rank)[0];
      if (mine) learn([{ keyword, position: mine.rank, url: mine.url ? new URL(mine.url).pathname : null }]);
    }
    const best = (results, site) => results.filter((r) => sameSite(r.domain, site)).reduce((a, r) => (a === null || r.rank < a ? r.rank : a), null);
    out.rankings = {
      source: `Google results in ${country} (${market.language}), first three pages, ${day}`,
      sites,
      rows: serps
        .map(({ keyword, results }) => ({ keyword, volume: known.get(plain(keyword))?.volume ?? null, intent: known.get(plain(keyword))?.intent ?? "", ranks: Object.fromEntries(sites.map((s) => [s.domain, best(results, s.domain)])) }))
        .sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)),
    };
  }

  /* Twelve months */
  const historyKey = Object.keys(raw).filter((k) => k.startsWith(`history-${market.locationCode}-${market.language}`)).at(-1);
  if (historyKey) {
    const items = firstResult(raw[historyKey])?.items ?? [];
    const months = [...new Set(items.flatMap((i) => (i.metrics?.organic ?? []).map((m) => `${m.year}-${String(m.month).padStart(2, "0")}`)))].sort().slice(-12);
    out.history = {
      source: `DataForSEO estimate of visits from Google in ${country} (${market.language}), ${day}`,
      months,
      sites: [{ name: brief.client, domain }, ...rivals].map(({ name, domain: d }) => {
        const own = items.find((i) => i.target === d)?.metrics?.organic ?? [];
        return { name, domain: d, visits: months.map((m) => { const x = own.find((o) => `${o.year}-${String(o.month).padStart(2, "0")}` === m); return x ? Math.round(x.etv) : null; }) };
      }),
    };
  }

  /* Backlinks: the two providers score authority differently, so the scale is named */
  const links = [{ name: brief.client, domain }, ...rivals].flatMap(({ name, domain: d }) => {
    const body = raw[`backlinks-${slug(d)}`];
    const s = body?.result?.data;
    const t = firstResult(body);
    if (s) return [{ name, domain: d, authority: s.sersptat_domain_rank ?? null, referringDomains: s.referring_domains ?? null, backlinks: s.backlinks ?? null, by: "Serpstat Domain Rank, 0 to 100" }];
    return t ? [{ name, domain: d, authority: t.rank ?? null, referringDomains: t.referring_domains ?? null, backlinks: t.backlinks ?? null, by: "DataForSEO rank, 0 to 1,000" }] : [];
  });
  if (links.length) out.backlinks = { source: `${links[0].by.split(" ")[0]} backlink index, ${day}`, authority: links[0].by, sites: links.map(({ by, ...l }) => l) };

  /* Keywords: suggestions to choose from, then the chosen groups with their measured volumes */
  const ideas = unique([...(market.keywords ?? []), ...(market.serpKeywords ?? []), ...(market.groups ?? []).flatMap((g) => g.keywords.map(word)), ...Object.keys(raw).filter((k) => k.startsWith("ideas-")).flatMap((k) => ideasOf(raw[k]))]).filter((k) => !isOwn(k));
  out.candidates = { source: `DataForSEO search volumes, ${country} (${market.language}), ${day}`, keywords: [...known.values()].filter((k) => !isOwn(k.keyword)).map(({ visits, ...k }) => k).sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)), unmeasured: ideas.filter((k) => !known.has(plain(k))) };
  if (market.groups?.length) {
    const used = new Set();
    const missing = [];
    const keywords = market.groups.flatMap((g) =>
      g.keywords.flatMap((entry) => {
        const k = word(entry);
        const m = known.get(plain(k));
        if (used.has(plain(k))) return [];
        used.add(plain(k));
        if (m?.volume === undefined || m.volume === null) {
          missing.push(k);
          return [];
        }
        return [{ category: g.category, subCategory: g.subCategory ?? "", keyword: m.keyword, volume: m.volume, type: g.type ?? "Page", url: m.url ?? entry.url ?? g.url ?? "", position: m.position ?? null, intent: m.intent ?? "" }];
      }),
    );
    out.keywords = { source: out.candidates.source, keywords };
    if (missing.length) notes.push(`Left out of keywords.json, because no search volume was measured: ${missing.join(", ")}.`);
  }
  return { ...out, notes };
}

/** Keywords to ask the volume of. One that was asked and has no figure isn't asked, and paid for, again. */
const toMeasure = (raw, brief, market, asked) => build(raw, brief, market, new Date()).candidates.unmeasured.filter((k) => !asked.has(plain(k))).slice(0, 2 * VOLUMES_AT_ONCE).sort();

function readFolder(dir) {
  const read = (name) => {
    try {
      return JSON.parse(readFileSync(join(dir, name), "utf8"));
    } catch (e) {
      return e.code === "ENOENT" ? null : fail(`${join(dir, name)} isn't valid JSON.`);
    }
  };
  const brief = read("brief.json");
  const market = read("market.json");
  if (!brief?.domain) fail(`${dir} needs a brief.json with at least "client" and "domain".`);
  if (!market) fail(`${dir} needs a market.json. See schema/market.schema.json.`);
  for (const k of ["country", "locationCode", "language", "brandTerms"]) if (!market[k] || (Array.isArray(market[k]) && !market[k].length)) fail(`market.json needs "${k}".`);
  const folder = join(dir, "raw");
  const raw = {};
  const asked = new Set();
  let date = null;
  if (existsSync(folder))
    for (const f of readdirSync(folder)) {
      if (!f.endsWith(".json")) continue;
      const saved = read(join("raw", f));
      if (saved?.body) raw[f.slice(0, -5)] = saved.body;
      for (const k of saved?.asked ?? []) asked.add(plain(k));
      if (saved?.askedAt && (!date || saved.askedAt > date)) date = saved.askedAt;
    }
  return { brief: { ...brief, domain: hostOf(brief.domain) ?? brief.domain }, market, raw, asked, date: date ?? new Date().toISOString() };
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const dir = positional[0];
  if (!dir) fail("Give the client's output folder, e.g. output/harbour-lodge");
  loadEnv();
  const { brief, market, raw, asked, date } = readFolder(dir);
  const limit = flags["max-cost"] === undefined ? 1 : Number(flags["max-cost"]);
  if (!(limit >= 0)) fail("--max-cost needs an amount in US dollars, e.g. --max-cost 0.5");
  const via = provider();
  const priceOf = (q) => (via === "dataforseo" ? (q.dfsPrice ?? q.price) : q.price);
  const isFree = (q) => q.free && via !== "dataforseo";
  const open = () => questions(market, brief.domain, toMeasure(raw, brief, market, asked)).filter((q) => !raw[q.key]);

  if (flags.calls) {
    console.log(JSON.stringify(open().map((q) => ({ saveAs: `raw/${q.key}.json`, ...(q.task?.keywords ? { asked: q.task.keywords } : {}), what: q.what, usd: q.free ? 0 : Number(q.price.toFixed(4)), call: { endpoint_id: q.free ? `${q.id}:free` : q.id, params: q.params ?? [q.task], response_fields: q.fields } })), null, 2));
    return;
  }
  if (flags["dry-run"]) {
    const list = open();
    for (const q of list) console.log(`${isFree(q) ? "free   " : usd(priceOf(q)).padEnd(7)}  ${q.what}`);
    console.log(list.length ? `${list.length} questions, about ${usd(sum(list.filter((q) => !isFree(q)).map(priceOf)))}. Free ones cost at most ${usd(sum(list.filter(isFree).map(priceOf)))} more once the day's free calls are used up.` : "Nothing left to ask.");
    return;
  }
  if (!flags.offline && open().length) {
    if (!via) fail(`${NO_KEY} With treg's connector you can also use --calls.`);
    mkdirSync(join(dir, "raw"), { recursive: true });
    let spent = 0;
    const skipped = [];
    const ask = async (q) => {
      const left = limit - spent;
      const free = isFree(q);
      if (!free && (flags["free-only"] || priceOf(q) > left)) return skipped.push(q);
      try {
        const cap = Math.min(left, 0.01);
        const { body, cost } = free ? await askFree(q.id, q.params, { maxCost: cap, freeOnly: Boolean(flags["free-only"]) }) : await askDataForSeo(q.path, q.task, { maxCost: Number(left.toFixed(4)) });
        spent += cost;
        raw[q.key] = body;
        writeJson(join(dir, "raw", `${q.key}.json`), { what: q.what, askedAt: new Date().toISOString(), cost, ...(q.task?.keywords ? { asked: q.task.keywords } : {}), body });
        for (const k of q.task?.keywords ?? []) asked.add(plain(k));
        console.log(`${cost ? usd(cost) : "free"}\t${q.what}`);
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        console.log(`FAILED\t${q.what}: ${e.message}`);
        skipped.push(q);
      }
    };
    // Volumes come last: which keywords to measure depends on the suggestions before them.
    for (const q of open().filter((q) => !q.key.startsWith("volumes-"))) await ask(q);
    for (const q of open().filter((q) => q.key.startsWith("volumes-"))) await ask(q);
    console.log(`Spent ${usd(spent)} of ${usd(limit)}.${skipped.length ? ` Not answered: ${skipped.map((q) => q.what).join("; ")}.` : ""}`);
  }

  const { notes, whoRanks, candidates, ...files } = build(raw, brief, market, date);
  if (whoRanks) writeJson(join(dir, "who-ranks.json"), whoRanks);
  writeJson(join(dir, "keyword-candidates.json"), candidates);
  for (const [name, data] of Object.entries(files)) writeJson(join(dir, `${name}.json`), data);
  console.log(`Wrote ${[...Object.keys(files), ...(whoRanks ? ["who-ranks"] : []), "keyword-candidates"].map((n) => `${n}.json`).join(", ")}`);
  if (files.traffic) console.log(`Traffic: ${files.traffic.totalMonthly.toLocaleString("en-US")} visits a month, ${files.traffic.nonBrandMonthly?.toLocaleString("en-US") ?? "?"} without the brand.`);
  if (whoRanks && !market.competitors?.length) console.log(`Who ranks most: ${whoRanks.slice(0, 15).map((w) => `${w.domain} (${w.searches})`).join(", ")}. Put the real competitors in market.json.`);
  if (files.keywords) console.log(`Keywords: ${files.keywords.keywords.length}, together ${sum(files.keywords.keywords.map((k) => k.volume)).toLocaleString("en-US")} searches a month.`);
  for (const note of notes) console.log(`NOTE: ${note}`);
}

if (isMain(import.meta.url)) main().catch((e) => fail(e.message));
