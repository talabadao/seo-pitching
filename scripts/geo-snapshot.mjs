#!/usr/bin/env node
// GEO (Generative Engine Optimisation) visibility snapshot — ported from ai-brand-mention's Brand
// Mentions engine (src/lib/brand/*) into a standalone, zero-dependency CLI for the pitching agent.
//
// It asks a set of unbranded buyer prompts on ChatGPT (OpenAI Responses API + web search) and Google
// AI Overview (SerpApi), reads which brands each answer names, and computes the same metrics as the
// "GEO visibility snapshot" PDF:
//   • Visibility   = share of AI answers that name a brand
//   • Share of Voice = a brand's share of ALL brand mentions across answers
//   • Per-engine visibility, per-prompt coverage, "listed first" counts
//   • Competitor ranking, and the domains AI cites most ("Where AI gets its answers")
//
// Output JSON conforms to proposal-data.schema.json#/properties/geoSnapshot plus the extra fields the
// Sheet's Overview tab and the PDF need (byEngine, prompts, citationSources).
//
// Keys (set in .env or shell):  OPENAI_API_KEY, SERPAPI_KEY
// Models: ChatGPT answer model default gpt-5.4-mini; analysis model default gpt-4o-mini.
//
// Usage:
//   node scripts/geo-snapshot.mjs --brand "Sydney Lodges" --domain sydneylodges.com \
//        --market "Australia" --country au --language en --prompts prompts.txt [--engines chatgpt,aiOverview] \
//        [--competitors "The Lurline,St Marks Randwick"] [--out snapshot.json]
//   node scripts/geo-snapshot.mjs --brand "Sydney Lodges" --domain sydneylodges.com --generate-prompts 30 ...
//   node scripts/geo-snapshot.mjs --mock --brand "Sydney Lodges" --domain sydneylodges.com --generate-prompts 12   # no keys, deterministic
//
// prompts.txt: one buyer prompt per line (optionally "prompt<TAB>topic"). Lines starting with # are ignored.

import { readFileSync, writeFileSync } from "node:fs";

// --------------------------------------------------------------------------- args
function parseArgs(argv) {
  const f = {};
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (!t.startsWith("--")) continue;
    const key = t.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) f[key] = true;
    else { f[key] = next; i++; }
  }
  return f;
}
const a = parseArgs(process.argv.slice(2));
const MOCK = !!a.mock || (!process.env.OPENAI_API_KEY && !a["dry-run"]);
const BRAND = String(a.brand || "").trim();
const DOMAIN = String(a.domain || "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
const MARKET = String(a.market || "").trim();
const COUNTRY = String(a.country || "us").toLowerCase();
const LANGUAGE = String(a.language || "en").toLowerCase();
const ENGINES = String(a.engines || "chatgpt,aiOverview").split(",").map((s) => s.trim()).filter(Boolean);
const ANSWER_MODEL = String(a.model || "gpt-5.4-mini");
const ANALYSIS_MODEL = String(a["analysis-model"] || "gpt-4o-mini");
const ALIASES = String(a.aliases || "").split(",").map((s) => s.trim()).filter(Boolean);
const SEED_COMPETITORS = String(a.competitors || "").split(",").map((s) => s.trim()).filter(Boolean);

if (!BRAND || !DOMAIN) {
  console.error("Required: --brand <name> --domain <domain>. See header of this file for usage.");
  process.exit(1);
}

// --------------------------------------------------------------------------- tiny helpers
const extractDomain = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

// --------------------------------------------------------------------------- OpenAI REST (zero-dep)
async function openai(path, body) {
  const res = await fetch(`https://api.openai.com/v1/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`OpenAI ${path} ${res.status}: ${json.error?.message || JSON.stringify(json).slice(0, 200)}`);
  return json;
}

// ChatGPT answer with web search (Responses API). Returns { text, sources:[{title,url,domain}] }.
async function askChatGpt(prompt) {
  const r = await openai("responses", {
    model: ANSWER_MODEL,
    input: prompt,
    tools: [{ type: "web_search", user_location: { type: "approximate", country: COUNTRY.toUpperCase() } }],
    reasoning: { effort: "low" },
  });
  const sources = [];
  for (const item of r.output ?? []) {
    if (item.type !== "message") continue;
    for (const part of item.content ?? []) {
      if (part.type !== "output_text") continue;
      for (const an of part.annotations ?? []) {
        if (an.type === "url_citation") sources.push({ title: an.title || extractDomain(an.url), url: an.url, domain: extractDomain(an.url) });
      }
    }
  }
  const text = (r.output_text ?? "").replace(/\s*\(\[[^\]]+\]\([^)]+\)\)/g, "").trim();
  return { text, sources: dedupe(sources) };
}

// Analysis: which brands does this answer name, in what order, is the target named? (chat JSON mode)
async function analyzeAnswer(prompt, text, sources) {
  const srcList = sources.slice(0, 15).map((s, i) => `[${i}] ${s.domain} - ${s.title}`).join("\n");
  const r = await openai("chat/completions", {
    model: ANALYSIS_MODEL,
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content:
        `You analyse how an AI assistant's answer names brands. Be literal: only report brands actually named. ` +
        `Tracked brand: "${BRAND}"${ALIASES.length ? ` (also: ${ALIASES.join(", ")})` : ""}, website ${DOMAIN}. ` +
        `Return ONLY JSON: {"brandMentioned": boolean, "brandPosition": number|null, ` +
        `"brands": [{"name": string, "position": number, "isTarget": boolean}]}. ` +
        `brands = every company/brand/property named as an option (max 12), position = order of first mention (1 = first).` },
      { role: "user", content: `Question: ${prompt}\n\nAnswer:\n${text.slice(0, 12000)}\n\nSources:\n${srcList || "(none)"}` },
    ],
  });
  const raw = JSON.parse(r.choices?.[0]?.message?.content ?? "{}");
  const brands = (Array.isArray(raw.brands) ? raw.brands : [])
    .map((b, i) => ({ name: String(b?.name || "").trim().slice(0, 80), position: Number(b?.position) || i + 1, isTarget: b?.isTarget === true }))
    .filter((b, i, all) => b.name && all.findIndex((x) => x.name.toLowerCase() === b.name.toLowerCase()) === i)
    .slice(0, 12);
  // Trust a literal name match over the model for whether the brand appears.
  const literal = new RegExp(`\\b${escapeRe(BRAND)}\\b`, "i").test(text) || ALIASES.some((al) => new RegExp(`\\b${escapeRe(al)}\\b`, "i").test(text));
  const mentioned = raw.brandMentioned === true || literal;
  const target = brands.find((b) => b.isTarget);
  return { brandMentioned: mentioned, brandPosition: mentioned ? (Number(raw.brandPosition) || target?.position || null) : null, brands };
}
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Prompt generation (unbranded buyer questions) via OpenAI.
async function generatePrompts(n) {
  const r = await openai("chat/completions", {
    model: ANALYSIS_MODEL, temperature: 0.4, response_format: { type: "json_object" },
    messages: [
      { role: "system", content: `Generate ${n} realistic UNBRANDED buyer questions people ask AI assistants when choosing in this category/market. Do NOT name the tracked brand or its competitors. Mix Vietnamese/English per the market. Return ONLY JSON: {"prompts":[{"text":string,"topic":string}]}.` },
      { role: "user", content: `Brand: ${BRAND} (${DOMAIN}). Market: ${MARKET || COUNTRY}. Industry context from the domain. Produce ${n} prompts a buyer would ask before purchasing, covering best/top, comparisons, "best for [need]", location + landmark, value, and specific features.` },
    ],
  });
  const raw = JSON.parse(r.choices?.[0]?.message?.content ?? "{}");
  return (Array.isArray(raw.prompts) ? raw.prompts : []).map((p) => ({ text: String(p?.text || "").trim(), topic: String(p?.topic || "").trim() })).filter((p) => p.text).slice(0, n);
}

function dedupe(list, max = 20) {
  const seen = new Set(); const out = [];
  for (const s of list) { const k = (s.url || "").replace(/#.*$/, "").replace(/\/$/, ""); if (!s.url || seen.has(k)) continue; seen.add(k); out.push(s); if (out.length >= max) break; }
  return out;
}

// --------------------------------------------------------------------------- SerpApi (Google AI Overview)
function flattenTextBlocks(blocks, depth = 0) {
  if (!Array.isArray(blocks) || depth > 6) return "";
  const parts = [];
  for (const b of blocks) {
    if (!b) continue;
    if (b.snippet) parts.push(b.snippet);
    if (b.text) parts.push(b.text);
    if (Array.isArray(b.list)) for (const li of b.list) { if (li?.snippet) parts.push(li.snippet); if (li?.title) parts.push(li.title); }
    if (Array.isArray(b.text_blocks)) parts.push(flattenTextBlocks(b.text_blocks, depth + 1));
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
function mapReferences(refs) {
  if (!Array.isArray(refs)) return [];
  return refs.map((r) => ({ title: r.title || r.source || "", url: r.link || "", domain: extractDomain(r.link || "") })).filter((r) => r.url);
}
async function serp(params) {
  const url = new URL("https://serpapi.com/search.json");
  for (const [k, v] of Object.entries(params)) if (v != null) url.searchParams.set(k, String(v));
  url.searchParams.set("api_key", process.env.SERPAPI_KEY);
  const res = await fetch(url);
  const json = await res.json();
  if (json.error) throw new Error(`SerpApi: ${json.error}`);
  return json;
}
async function askAiOverview(prompt) {
  const page = await serp({ engine: "google", q: prompt, gl: COUNTRY, hl: LANGUAGE });
  let ov = page.ai_overview;
  if (ov?.page_token && !ov.text_blocks?.length) {
    const full = await serp({ engine: "google_ai_overview", page_token: ov.page_token });
    ov = full.ai_overview;
  }
  const text = flattenTextBlocks(ov?.text_blocks);
  return { text, sources: dedupe(mapReferences(ov?.references)) };
}

// --------------------------------------------------------------------------- mock (deterministic, no keys)
const MOCK_COMPETITORS = SEED_COMPETITORS.length ? SEED_COMPETITORS : ["The Lurline", "St Marks Randwick", "The Alison Randwick", "Pullman Sydney Airport", "Meriton Suites"];
const MOCK_SITES = ["booking.com", "tripadvisor.com", "google.com", "expedia.com", "agoda.com", DOMAIN];
function mockAnswer(engine, prompt) {
  const h = hash(`${engine}:${prompt}`);
  const present = engine !== "aiOverview" || h % 4 !== 0;
  if (!present) return { text: "", sources: [] };
  const pool = [BRAND, ...MOCK_COMPETITORS];
  const named = [];
  for (let i = 0; i < pool.length; i++) if ((h >> i) % 3 !== 0) named.push(pool[i]);
  if (named.length === 0) named.push(MOCK_COMPETITORS[h % MOCK_COMPETITORS.length]);
  // rotate first element deterministically
  const rot = h % named.length; const ordered = named.slice(rot).concat(named.slice(0, rot));
  const text = `For "${prompt}", travellers often consider ${ordered.join(", ")}. Each suits a different budget and location.`;
  const sources = Array.from({ length: 2 + (h % 4) }, (_, i) => { const d = MOCK_SITES[(h + i * 5) % MOCK_SITES.length]; return { title: `${d} — ${prompt.slice(0, 24)}`, url: `https://www.${d}/${i}-${h % 97}`, domain: d }; });
  return { text, sources: dedupe(sources) };
}
function mockAnalyze(prompt, text) {
  const brands = []; let pos = 1;
  for (const name of [BRAND, ...MOCK_COMPETITORS]) if (new RegExp(`\\b${escapeRe(name)}\\b`, "i").test(text)) brands.push({ name, position: pos++, isTarget: name === BRAND });
  // order by appearance
  brands.sort((x, y) => text.toLowerCase().indexOf(x.name.toLowerCase()) - text.toLowerCase().indexOf(y.name.toLowerCase()));
  brands.forEach((b, i) => (b.position = i + 1));
  const t = brands.find((b) => b.isTarget);
  return { brandMentioned: !!t, brandPosition: t ? t.position : null, brands };
}

// --------------------------------------------------------------------------- engine dispatch
const ENGINE_META = {
  chatgpt: { name: "ChatGPT", domain: "chatgpt.com" },
  aiOverview: { name: "Google AI Overview", domain: "google.com" },
};
async function getAnswer(engine, prompt) {
  if (MOCK) return mockAnswer(engine, prompt);
  if (engine === "chatgpt") return askChatGpt(prompt);
  if (engine === "aiOverview") return askAiOverview(prompt);
  throw new Error(`Unknown engine: ${engine}`);
}
async function getAnalysis(prompt, ans) {
  if (MOCK) return mockAnalyze(prompt, ans.text);
  return analyzeAnswer(prompt, ans.text, ans.sources);
}

// --------------------------------------------------------------------------- main
async function main() {
  // 1) prompts
  let prompts = [];
  if (a.prompts && typeof a.prompts === "string") {
    prompts = readFileSync(a.prompts, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
      .map((l) => { const [text, topic] = l.split("\t"); return { text: text.trim(), topic: (topic || "").trim() }; });
  } else if (a["generate-prompts"]) {
    const n = Number(a["generate-prompts"]) || 30;
    prompts = MOCK
      ? Array.from({ length: n }, (_, i) => ({ text: `${["Best","Top-rated","Most affordable","Where to find","Which"][i % 5]} ${["value","location","family","long-stay","near hospital"][i % 5]} option in ${MARKET || COUNTRY} #${i + 1}`, topic: ["Value","Location","Family","Long-stay","Near landmark"][i % 5] }))
      : await generatePrompts(n);
  } else {
    console.error("Provide --prompts <file> or --generate-prompts <n>.");
    process.exit(1);
  }
  if (!prompts.length) { console.error("No prompts to run."); process.exit(1); }

  // 2) run every prompt on every engine, analyse each answer
  const mentionCounts = new Map();   // brand -> # answers naming it
  const sovCounts = new Map();       // brand -> total mentions (one per answer it appears in)
  const firstCounts = new Map();     // brand -> # answers where it is position 1
  const byEngineNamed = {};          // engine -> # answers naming the target
  const byEngineAnswered = {};       // engine -> # answers present
  const citationCounts = new Map();  // domain -> # answers citing it
  const promptRows = [];
  let totalAnswers = 0, targetNamed = 0;

  for (const p of prompts) {
    const row = { query: p.text, topic: p.topic || "", engines: {}, namedInstead: [], coveragePct: 0 };
    let enginesNaming = 0, enginesAnswered = 0;
    for (const engine of ENGINES) {
      byEngineNamed[engine] ??= 0; byEngineAnswered[engine] ??= 0;
      let ans, an;
      try { ans = await getAnswer(engine, p.text); } catch (e) { row.engines[engine] = { error: e.message }; continue; }
      if (!ans.text) { row.engines[engine] = { answered: false }; continue; }
      totalAnswers++; byEngineAnswered[engine]++; enginesAnswered++;
      try { an = await getAnalysis(p.text, ans); } catch (e) { row.engines[engine] = { answered: true, analysisError: e.message }; continue; }
      row.engines[engine] = { answered: true, cited: an.brandMentioned, brands: an.brands.map((b) => b.name) };
      // per-brand tallies (one answer = at most one mention per brand, so mentions == answers naming it).
      for (const b of an.brands) {
        mentionCounts.set(b.name, (mentionCounts.get(b.name) || 0) + 1);
        sovCounts.set(b.name, (sovCounts.get(b.name) || 0) + 1);
        if (b.position === 1) firstCounts.set(b.name, (firstCounts.get(b.name) || 0) + 1);
      }
      if (an.brandMentioned) { targetNamed++; byEngineNamed[engine]++; enginesNaming++; }
      else row.namedInstead.push(...an.brands.filter((b) => !b.isTarget).slice(0, 4).map((b) => b.name));
      for (const s of ans.sources) citationCounts.set(s.domain, (citationCounts.get(s.domain) || 0) + 1);
      if (!MOCK) await sleep(250); // gentle pacing
    }
    row.coveragePct = enginesAnswered ? Math.round((enginesNaming / enginesAnswered) * 100) : 0;
    row.namedInstead = [...new Set(row.namedInstead)].slice(0, 6);
    promptRows.push(row);
  }

  // 3) metrics
  const allBrands = new Set([BRAND, ...mentionCounts.keys()]);
  const totalMentions = [...sovCounts.values()].reduce((n, v) => n + v, 0);
  const brandStats = [...allBrands].map((name) => {
    const named = mentionCounts.get(name) || 0;
    return {
      name,
      isClient: name.toLowerCase() === BRAND.toLowerCase(),
      visibilityPct: totalAnswers ? +(named / totalAnswers * 100).toFixed(1) : 0,
      sovPct: totalMentions ? +((sovCounts.get(name) || 0) / totalMentions * 100).toFixed(1) : 0,
      listedFirst: firstCounts.get(name) || 0,
      answersNaming: named,
    };
  }).sort((x, y) => y.visibilityPct - x.visibilityPct || y.sovPct - x.sovPct);

  const top = brandStats.slice(0, 10);
  const othersSharePct = +(100 - top.reduce((n, b) => n + b.sovPct, 0)).toFixed(1);
  const clientStat = brandStats.find((b) => b.isClient) || { visibilityPct: 0, sovPct: 0, listedFirst: 0 };
  const rank = brandStats.findIndex((b) => b.isClient) + 1;

  const byEngine = ENGINES.map((e) => ({
    id: e, name: ENGINE_META[e]?.name || e,
    answersCount: byEngineAnswered[e] || 0,
    targetVisibilityPct: byEngineAnswered[e] ? +((byEngineNamed[e] || 0) / byEngineAnswered[e] * 100).toFixed(1) : 0,
  }));

  const citationSources = [...citationCounts.entries()]
    .map(([domain, answersCount]) => ({ domain, answersCount, isClient: domain === DOMAIN }))
    .sort((x, y) => y.answersCount - x.answersCount).slice(0, 12);

  const snapshot = {
    meta: { brand: BRAND, domain: DOMAIN, market: MARKET || COUNTRY, country: COUNTRY, language: LANGUAGE,
      reportDateIso: new Date().toISOString().slice(0, 10), engines: byEngine, promptCount: prompts.length, mock: MOCK },
    headline: {
      visibilityPct: clientStat.visibilityPct, sovPct: clientStat.sovPct, rank, brandsNamed: brandStats.length,
      totalAnswers, totalMentions, listedFirst: clientStat.listedFirst,
    },
    geoSnapshot: {
      totalMentions, totalBrandsNamed: brandStats.length, othersSharePct,
      competitors: top.map((b) => ({ name: b.name, domain: b.isClient ? DOMAIN : null, isClient: b.isClient,
        visibilityPct: b.visibilityPct, sovPct: b.sovPct, listedFirst: b.listedFirst })),
      competitorOpportunityNote: rank > 1
        ? `${BRAND} ranks #${rank} of ${brandStats.length} at ${clientStat.visibilityPct}% AI visibility; the leader is named in ${top[0]?.visibilityPct}% of answers.`
        : `${BRAND} leads AI visibility at ${clientStat.visibilityPct}%.`,
    },
    byEngine, citationSources, prompts: promptRows,
  };

  const json = JSON.stringify(snapshot, null, 2);
  if (a.out && typeof a.out === "string") { writeFileSync(a.out, json); console.error(`Wrote ${a.out} (${prompts.length} prompts, ${totalAnswers} answers${MOCK ? ", MOCK" : ""})`); }
  else console.log(json);
}

main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
