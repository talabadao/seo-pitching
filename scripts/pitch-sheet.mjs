#!/usr/bin/env node
// Builds the pitch workbook from the client's files, so no figure is typed by hand.
//
//   node scripts/pitch-sheet.mjs output/<client>      writes output/<client>/pitch.xlsx
//
// Upload it to Google Drive and it becomes a Google Sheet. It has the five pitch tabs, then the "Data - …" tabs that the
// web app reads with "Sync from Google Sheet", and a list of sources. Only brief.json is required. The other files it uses:
// traffic, keywords, rankings, history, backlinks (from market-data.mjs), forecast and forecast-optimistic (forecast.mjs),
// tech (sf-import.mjs), geo (geo-snapshot.mjs) and overview.json, which holds the words:
//   { "challenges": { "content": [{ "text", "source" }], "technical": [{ "text", "source" }] }, "goals": ["…"],
//     "technical": [{ "priority", "recommendation", "whatToDo", "impact", "effort", "theme", "problem" }] }

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fail, isMain, parseArgs } from "./lib/cli.mjs";
import { column, workbook } from "./lib/xlsx.mjs";

/* The look of the team's template */
const LINE = "D9DCE1";
const BAND = { bold: true, color: "FFFFFF", fill: "2B3038", valign: "center" };
const HEAD = { bold: true, fill: "EFF1F5", border: LINE, valign: "center", wrap: true };
const TEXT = { wrap: true, border: LINE };
const NUM = { format: "#,##0", border: LINE };
const PCT = { format: '0.0"%"', border: LINE };
const NOTE = { italic: true, color: "6B7280", size: 9, wrap: true };
const PRIORITY = { P0: "F5CCCC", P1: "FFE6B3", P2: "E6E8ED" };

const band = (text, width, before = 0) => [...Array(before).fill(null), { v: text, s: BAND }, ...Array(width - 1).fill({ v: "", s: BAND })];
const cell = (v, s = TEXT) => ({ v: v ?? "", s });
/** What the source line needs; the rest of it is explained in the Sources tab. */
const firstSentence = (s) => s.split(/\. (?=[A-Z])/)[0];
const short = (n) => (n === null || n === undefined ? "" : n < 1000 ? String(n) : n < 1e6 ? `${(n / 1000).toFixed(n < 99_950 ? 1 : 0)}K` : `${(n / 1e6).toFixed(1)}M`);

const KPIS = [
  ["1. Visibility", "Visits from AI assistants, organic visits, questions where AI names the brand, Google AI Overviews, rankings"],
  ["2. Acquisition", "Bounce rate and time on page of organic visits"],
  ["3. Brand", "Searches for the brand, share of search"],
  ["4. Leads", "Enquiries and bookings (key events)"],
];

function generalInformation({ brief, traffic }) {
  const list = (items) => (items ?? []).map((x) => `- ${x}`).join("\n");
  const label = (v) => cell(v, { ...HEAD, valign: "top" });
  const measured = [...(traffic?.competitors ?? [])].sort((a, b) => b.totalMonthly - a.totalMonthly);
  const rivals = measured.length ? measured.map((s) => ({ name: s.name, visits: s.totalMonthly })) : (brief.competitors ?? []).map((c) => ({ name: c.name, visits: c.sessionsPerMonth ?? null }));
  const facts = [["Client", brief.client], ["Website", brief.website ?? brief.domain], ["Industry", brief.industry], ["Positioning", brief.positioning], ["Location", brief.location], ["Target Customers", list(brief.targetCustomers)], ["Target Languages", (brief.targetLanguages ?? []).join(", ")], ["Target Markets", list(brief.targetMarkets)]];
  return {
    name: "General Information",
    widths: [24, 64, 28],
    grid: false,
    tab: "2B3038",
    rows: [band("GENERAL INFORMATION", 3), [], ...facts.map(([k, v]) => [label(k), cell(v)]), ...rivals.map((r, i) => [label(i ? "" : "Competitor"), cell(r.name), cell(typeof r.visits === "number" ? `${short(r.visits)} sessions / month` : (r.visits ?? ""))]), [], ...(measured.length ? [[null, cell(`For comparison, ${brief.client}: ${short(traffic.totalMonthly)} sessions / month. ${firstSentence(traffic.source)}.`, NOTE)]] : [])],
  };
}

function overview({ brief, traffic, keywords, geo, words }) {
  const rows = [];
  const notes = [];
  const put = (y, x, cells) => {
    rows[y] ??= [];
    cells.forEach((c, i) => (rows[y][x + i] = c));
  };
  /* Left: keywords it ranks for, the best ones and the biggest ones */
  const ranked = (keywords?.keywords ?? []).filter((k) => k.position);
  const best = [...ranked].sort((a, b) => a.position - b.position || b.volume - a.volume).slice(0, 4);
  const biggest = [...ranked].sort((a, b) => b.volume - a.volume).filter((k) => !best.includes(k)).slice(0, 6);
  put(0, 2, band("CURRENT SEO PERFORMANCE", 5));
  put(1, 2, ["Type", "Keyword", "Ranking", "Volume", "Country"].map((h) => cell(h, HEAD)));
  let y = 2;
  for (const k of [...best, ...biggest]) put(y++, 2, [cell("Non-branded"), cell(k.keyword), cell(k.position, NUM), cell(k.volume, NUM), cell((brief.market?.country ?? "").toUpperCase())]);
  y++;
  put(y, 2, [cell("AI visibility", HEAD), cell(geo ? geo.headline.visibilityPct : "Not measured yet: run a GEO snapshot", geo ? PCT : TEXT)]);
  y += 2;

  /* Right: every market */
  const markets = traffic ? (traffic.markets ?? [{ label: "", ...traffic }]) : [];
  if (markets.length) {
    const figures = [
      ["Organic traffic per month, branded", (m) => (m.nonBrandMonthly === null ? "" : m.totalMonthly - m.nonBrandMonthly)],
      ["Organic traffic per month, non-branded", (m) => m.nonBrandMonthly],
      ["Organic traffic per month, all", (m) => m.totalMonthly],
      ["Total keyword ranking", (m) => m.keywordsRanked],
      ["Total keyword in top 10", (m) => m.keywordsTop10],
    ];
    put(0, 8, band("CURRENT ORGANIC PERFORMANCE", markets.length + 1));
    put(1, 8, [cell("", HEAD), ...markets.map((m) => cell(m.label, { ...HEAD, align: "center" }))]);
    figures.forEach(([name, of], i) => put(2 + i, 8, [cell(name, { ...HEAD, valign: "top" }), ...markets.map((m) => cell(of(m), NUM))]));
    put(7, 8, [cell(traffic.source, NOTE)]);
    notes.push(`I8:${column(8 + markets.length)}8`);
  }

  /* Below: the story */
  const c = words?.challenges ?? {};
  for (const [title, list] of [["CHALLENGES: CONTENT", c.content], ["CHALLENGES: TECHNICAL", c.technical]]) {
    if (!list?.length) continue;
    put(y++, 2, band(title, 5));
    for (const x of list) put(y++, 2, [cell("•", { align: "center" }), cell(x.text), cell(x.source)]);
    y++;
  }
  if (words?.goals?.length) {
    put(y++, 2, band("GOALS", 5));
    words.goals.forEach((g, i) => put(y++, 2, [cell(i + 1, { align: "center" }), cell(g)]));
    y++;
  }
  put(10, 8, band("OUR SUCCESS MEASURE BY", Math.max(2, markets.length + 1)));
  KPIS.forEach(([k, v], i) => put(11 + i, 8, [cell(k, { ...HEAD, valign: "top" }), cell(v, { wrap: true })]));
  if (geo) {
    put(y++, 2, band("AI VISIBILITY", 5));
    put(y++, 2, ["Brand", "Visibility %", "Share of voice %", "Listed first", "Role"].map((h) => cell(h, HEAD)));
    for (const g of geo.geoSnapshot.competitors.slice(0, 6)) put(y++, 2, [cell(g.name), cell(g.visibilityPct, PCT), cell(g.shareOfVoicePct, PCT), cell(g.firstListed, NUM), cell(g.isClient ? "Client" : "Competitor")]);
  }
  const merges = KPIS.map((_, i) => `J${12 + i}:${column(9 + Math.max(1, markets.length) - 1)}${12 + i}`).filter((m) => !/^J(\d+):J\1$/.test(m));
  return { name: "Overview", widths: [2, 2, 16, 70, 20, 11, 10, 3, 40, ...Array(Math.max(1, markets.length)).fill(15)], grid: false, tab: "2B3038", merges: [...notes, ...merges], rows: Array.from(rows, (r) => (r ? Array.from(r, (x) => x ?? null) : [])) };
}

function keywordTab({ keywords }) {
  let category = "";
  let sub = "";
  const list = keywords?.keywords ?? [];
  const full = (url, site) => (url ? (url.startsWith("/") ? `${site}${url}` : url) : "");
  return {
    name: "Keywords",
    widths: [2, 24, 24, 44, 15, 12, 64, 12],
    freeze: { rows: 2 },
    tab: "2B3038",
    build: (site) => [
      band("POTENTIAL KEYWORDS BY TOPIC", 7, 1),
      [null, ...["Category", "Sub-Category", "Keyword", "Search volume", "Type", "Matched URL on Website", "Position now"].map((h) => cell(h, HEAD))],
      ...list.map((k) => {
        const row = [null, cell(k.category === category ? "" : k.category, { ...TEXT, bold: true }), cell(k.subCategory === sub && k.category === category ? "" : k.subCategory), cell(k.keyword), cell(k.volume, NUM), cell(k.type), cell(full(k.url, site) || "No page yet", k.url ? TEXT : { ...TEXT, color: "B45309" }), cell(k.position, NUM)];
        category = k.category;
        sub = k.subCategory;
        return row;
      }),
      [],
      [null, cell("Total", HEAD), cell("", HEAD), cell(`${list.length} keywords`, HEAD), { f: `SUM(E3:E${list.length + 2})`, s: { ...NUM, bold: true } }],
      [null, cell(keywords?.source ?? "", NOTE)],
    ],
  };
}

function forecastTab({ forecast, optimistic, history, traffic }) {
  const client = history?.sites[0];
  const label = (ym) => new Date(`${ym}-15`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  const months = forecast.months.map((m, i) => ({ past: history?.months[i], visits: client?.visits[i], organic: m.organic, ai: m.aiSearch, best: optimistic?.months[i].organic ?? null }));
  const a = forecast.assumptions;
  const last = months.length + 4;
  return {
    name: "Performance Forecast",
    widths: [2, 12, 20, 20, 20, 20, 20, 20],
    freeze: { rows: 4 },
    tab: "2B3038",
    rows: [
      band("PERFORMANCE FORECAST", 7, 1),
      [null, cell("The forecast is for searches that don't name the brand, because that is what SEO can grow. The past months are all organic visits, most of which come from the brand's name.", NOTE)],
      [],
      [null, ...["Past month", "All visits then", "Forecast month", "Non-brand, conservative", "Non-brand, optimistic", "From AI search, conservative", "Gain over today"].map((h) => cell(h, HEAD))],
      ...months.map((m, i) => [null, cell(m.past ? label(m.past) : ""), cell(m.visits ?? "", NUM), cell(`Month ${i + 1}`), cell(m.organic, NUM), cell(m.best ?? "", NUM), cell(m.ai, NUM), { f: `E${i + 5}+G${i + 5}-$E$5`, s: NUM }]),
      [null, cell("Year", HEAD), { f: `SUM(C5:C${last})`, s: { ...NUM, bold: true } }, cell("", HEAD), { f: `SUM(E5:E${last})`, s: { ...NUM, bold: true } }, { f: `SUM(F5:F${last})`, s: { ...NUM, bold: true } }, { f: `SUM(G5:G${last})`, s: { ...NUM, bold: true } }],
      [],
      band("HOW IT IS CALCULATED", 7, 1),
      ...[
        ["Searches a month", a.addressableVolume, NUM],
        ["Share reached in Google's top 10 by month 12", a.targetTop10CoveragePct, PCT],
        ["Click-through rate, blended", a.blendedCtrPct, PCT],
        ["Enquiries per visit", forecast.commercialImpact.enquiryConversionRatePct, PCT],
        ["Enquiries in month 12", forecast.commercialImpact.month12Enquiries, NUM],
      ].map(([k, v, s]) => [null, cell(k), cell(""), cell(""), cell(v, s)]),
      [null, cell(`Month 12 = searches × top-10 share × click-through. Optimistic: ${optimistic ? `${optimistic.assumptions.targetTop10CoveragePct}% and ${optimistic.assumptions.blendedCtrPct}%` : "not calculated"}. ${traffic?.source ?? ""}`, NOTE)],
    ],
    merges: ["B2:H2", `B${last + 9}:H${last + 9}`, ...[4, 5, 6, 7, 8].map((i) => `B${last + i}:D${last + i}`)],
  };
}

function technicalTab({ tech, words }) {
  const list =
    words?.technical ??
    (tech?.issues ?? [])
      .filter((i) => i.issuePriority !== "Low")
      .slice(0, 20)
      .map((i) => ({ priority: { High: "P0", Medium: "P1" }[i.issuePriority] ?? "P2", recommendation: i.issueName, whatToDo: i.howToFix, impact: i.impact, effort: "", theme: i.issueName.split(":")[0], problem: `${i.urls} pages. ${i.description}` }));
  return {
    name: "Technical",
    widths: [10, 34, 56, 34, 12, 20, 60],
    freeze: { rows: 1 },
    tab: "2B3038",
    rows: [["Priority", "Recommendation", "What to do", "Expected impact", "Effort", "Theme", "What's wrong, in plain terms"].map((h) => cell(h, HEAD)), ...list.map((t) => [cell(t.priority, { ...TEXT, bold: true, align: "center", fill: PRIORITY[t.priority] ?? "FFFFFF" }), ...[t.recommendation, t.whatToDo, t.impact, t.effort, t.theme, t.problem].map((v) => cell(v))])],
  };
}

/** Plain tables with one header row, which the web app recognises by their column names. */
function dataTabs({ brief, traffic, rankings, keywords, history, backlinks }) {
  // The app shows this under the section it fills, so the figures keep their origin.
  const table = (name, header, rows, widths, source) => plainTable(name, [...header, "Source"], rows.map((r, i) => (i ? r : [...r, ...Array(header.length - r.length).fill(""), firstSentence(source)])), [...widths, 60]);
  const plainTable = (name, header, rows, widths) => ({ name, widths, freeze: { rows: 1 }, tab: "9CA3AF", rows: [header.map((h) => ({ v: h, s: HEAD })), ...rows.map((r) => r.map((v) => (typeof v === "number" ? { v, s: { format: "#,##0" } } : (v ?? ""))))] });
  const site = `https://www.${brief.domain}`;
  const tabs = [];
  if (traffic) tabs.push(table("Data - Traffic", ["Domain", "Organic Traffic", "Non-brand Traffic", "Keywords", "Keywords in Top 10"], [[brief.domain, traffic.totalMonthly, traffic.nonBrandMonthly, traffic.keywordsRanked, traffic.keywordsTop10], ...(traffic.competitors ?? []).map((c) => [c.domain, c.totalMonthly, null, c.keywordsRanked, c.keywordsTop10])], [34, 16, 18, 12, 20], traffic.source));
  if (rankings) tabs.push(table("Data - Rankings", ["Keyword", "Search Volume", "Intent", ...rankings.sites.map((s) => s.domain)], rankings.rows.map((r) => [r.keyword, r.volume, r.intent, ...rankings.sites.map((s) => r.ranks[s.domain])]), [40, 15, 16, ...rankings.sites.map(() => 26)], rankings.source));
  if (keywords) tabs.push(table("Data - Keywords", ["Keyword", "Search Volume", "Intent", "Position", "URL", "Topic", "Subtopic"], keywords.keywords.map((k) => [k.keyword, k.volume, k.intent, k.position, k.position && k.url ? (k.url.startsWith("/") ? site + k.url : k.url) : "", k.category, k.subCategory]), [40, 15, 16, 10, 64, 26, 26], keywords.source));
  if (history) tabs.push(table("Data - History", ["Month", ...history.sites.map((s) => s.name)], history.months.map((m, i) => [m, ...history.sites.map((s) => s.visits[i])]), [12, ...history.sites.map(() => 26)], history.source));
  if (backlinks) tabs.push(table("Data - Backlinks", ["Site", "Address", `Authority (${backlinks.authority})`, "Referring sites", "Backlinks"], backlinks.sites.map((s) => [s.name, s.domain, s.authority, s.referringDomains, s.backlinks]), [32, 32, 40, 18, 16], backlinks.source));
  return tabs;
}

function sourcesTab(files, today) {
  const rows = Object.entries({ "Organic traffic": files.traffic, "Google rankings": files.rankings, "Keywords and search volumes": files.keywords, "Past 12 months": files.history, Backlinks: files.backlinks, "Technical audit": files.tech })
    .filter(([, f]) => f?.source)
    .map(([k, f]) => [cell(k, { ...HEAD, valign: "top" }), cell(f.source)]);
  return {
    name: "Sources",
    widths: [30, 110],
    grid: false,
    tab: "9CA3AF",
    rows: [band("WHERE THE FIGURES COME FROM", 2), ...rows, [], [null, cell("Traffic figures are estimates made from rankings and search volumes, not measurements. Another tool, such as Semrush, will show other numbers, so don't mix two tools in one table. Google Search Console has the client's real figures.", NOTE)], [null, cell(`Built on ${today}.`, NOTE)]],
  };
}

export function sheets(files, today) {
  const { brief } = files;
  const kw = keywordTab(files);
  const site = `https://www.${brief.domain}`;
  return [
    generalInformation(files),
    overview(files),
    ...(files.keywords ? [{ ...kw, rows: kw.build(site) }] : []),
    ...(files.forecast ? [forecastTab(files)] : []),
    ...(files.tech || files.words?.technical ? [technicalTab(files)] : []),
    ...dataTabs(files),
    sourcesTab(files, today),
  ];
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const dir = positional[0];
  if (!dir || !existsSync(join(dir, "brief.json"))) fail("Give the client's output folder, with at least a brief.json in it, e.g. output/harbour-lodge");
  const files = {};
  for (const [as, name] of Object.entries({ brief: "brief", traffic: "traffic", keywords: "keywords", rankings: "rankings", history: "history", backlinks: "backlinks", forecast: "forecast", optimistic: "forecast-optimistic", tech: "tech", geo: "geo", words: "overview" })) {
    const path = join(dir, `${name}.json`);
    if (!existsSync(path)) continue;
    try {
      files[as] = JSON.parse(readFileSync(path, "utf8"));
    } catch {
      fail(`${path} isn't valid JSON.`);
    }
  }
  for (const name of ["traffic", "keywords", "rankings", "history", "backlinks", "tech"]) if (files[name] && !files[name].source) fail(`${name}.json has no "source". Say where its numbers come from.`);
  const pages = sheets(files, new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));
  const out = typeof flags.out === "string" ? flags.out : join(dir, "pitch.xlsx");
  writeFileSync(out, workbook(pages));
  console.log(`Wrote ${resolve(out)}\nTabs: ${pages.map((p) => p.name).join(", ")}`);
}

if (isMain(import.meta.url)) main();
