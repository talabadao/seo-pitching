#!/usr/bin/env node
// Turns a client's files into what has to be written in a copy of the Sheet template, so no figure is copied by hand.
//
//   node scripts/sheet.mjs output/harbour-lodge [--agency hop|artemis]
//
// Writes sheet.json there:
//   clear      ranges to empty first (Sheets connector: batch_clear_values)
//   writes     { range, values }, one update_values call each, in this order
//   requests   one update_spreadsheet call: the agency's colours and the row heights
//   check      { cell, shows }: what the Sheet's own formulas must show afterwards
//
// Reads whatever exists of brief.json, traffic.json, keywords.json, geo.json, forecast.json, summary.json, technical.json
// and web.json. Totals, shares, demand per topic and the forecast are formulas in the template; only their inputs are written.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { openVolume } from "./forecast.mjs";
import { fail, isMain, parseArgs, teamConfig, writeJson } from "./lib/cli.mjs";

/** How many rows each table of the template has. */
export const ROOM = { competitors: 4, ranks: 8, challenges: 5, goals: 4, brands: 10, questions: 8, sites: 6, keywords: 300, technical: 40 };

const AGENCIES = {
  hop: { name: "Heads On Pillows", colours: { ACCENT1: "2E18CB", ACCENT2: "EFEDFC", ACCENT3: "8411EB", LINK: "2E18CB" } },
  artemis: { name: "Artemis Digital", colours: { ACCENT1: "E1451D", ACCENT2: "FDEEE9", ACCENT3: "15171C", LINK: "C63C18" } },
};
const SHARED = { TEXT: "15171C", BACKGROUND: "FFFFFF", ACCENT4: "1B8A5A", ACCENT5: "B45309", ACCENT6: "C0362C" };

const n = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const cell = (v) => n(v) ?? "";
/** Sheets reads "24 Dec" as a date and "+61…" as a formula; an apostrophe keeps text as it is. */
const text = (v) => (v === null || v === undefined ? "" : /^[=+\-@']|^\d/.test(String(v)) ? `'${v}` : String(v));
const link = (url, label) => (/^https:\/\/[^\s"]+$/.test(url ?? "") ? `=HYPERLINK("${url}","${label}")` : "");
const lines = (v) => (Array.isArray(v) ? v.join("\n") : (v ?? ""));
const pad = (rows, count, width) => [...rows.slice(0, count), ...Array.from({ length: Math.max(0, count - rows.length) }, () => Array(width).fill(""))];
const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** Rows of text a cell needs when it wraps after `perLine` characters. */
const wrapped = (value, perLine) => String(value ?? "").split("\n").reduce((sum, l) => sum + Math.max(1, Math.ceil(l.length / perLine)), 0);
const isBranded = (k) => /^brand(ed)?$/i.test(k.category?.trim() ?? "");

const part = (hex, at) => Number((parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(4));
const rgb = (hex) => ({ red: part(hex, 0), green: part(hex, 2), blue: part(hex, 4) });
/** 33.3 → 0.333, without the floating-point tail. */
const share = (pct) => Number((pct / 100).toFixed(6));
const theme = (agency) => ({
  updateSpreadsheetProperties: {
    properties: { spreadsheetTheme: { primaryFontFamily: "Inter", themeColors: Object.entries({ ...SHARED, ...agency.colours }).map(([colorType, hex]) => ({ colorType, color: { rgbColor: rgb(hex) } })) } },
    fields: "spreadsheetTheme",
  },
});

export function buildSheet(files, { agency: agencyId = "hop", tabs, today = new Date().toISOString() } = {}) {
  const { brief, traffic, keywords, geo, forecast, summary, technical, web } = files;
  const agency = AGENCIES[agencyId];
  if (!agency) throw new Error(`Unknown agency "${agencyId}". Use hop or artemis.`);
  if (!brief?.client) throw new Error('brief.json needs at least { "client": "…", "website": "…" }.');
  if (geo?.meta?.mock) throw new Error("geo.json is a test run with made-up answers. Run the GEO snapshot first.");
  const clear = [];
  const writes = [];
  const requests = [theme(agency)];
  const check = [];
  const notes = [];
  const write = (range, values) => writes.push({ range, values });
  const height = (tab, row, pixelSize) => tabs?.[tab] !== undefined && requests.push({ updateDimensionProperties: { range: { sheetId: tabs[tab], dimension: "ROWS", startIndex: row - 1, endIndex: row }, properties: { pixelSize }, fields: "pixelSize" } });
  const fits = (list, room, what) => {
    if (list.length > room) notes.push(`${what}: the template has room for ${room}, so ${list.length - room} of ${list.length} are left out.`);
    return list.slice(0, room);
  };

  /* General Information */
  const [main = "", ...others] = brief.targetMarkets?.length ? brief.targetMarkets : [brief.location ?? ""];
  const customers = lines(brief.targetCustomers);
  write("'General Information'!E7:E20", [brief.client, brief.website ?? brief.domain, brief.industry, brief.positioning, brief.location, main, others.slice(0, 3).join(", "), customers, lines(brief.targetLanguages).replace(/\n/g, ", "), lines(brief.scope).replace(/\n/g, ", "), agency.name, day(today)].map((v) => [text(v)]).concat([[link(web?.proposalUrl, "Open the proposal")], [link(web?.geoReportUrl, "Open the GEO report")]]));
  height("General Information", 14, Math.max(30, 14 + 17 * wrapped(customers, 95)));
  if (traffic) {
    const rivals = fits((traffic.competitors ?? []).filter((c) => n(c.totalMonthly) !== null), ROOM.competitors, "Competitors");
    write(`'General Information'!B25:J${24 + ROOM.competitors}`, pad(rivals.map((c) => [text(c.name), null, null, text(c.domain), null, null, cell(c.nonBrandMonthly), null, n(c.nonBrandMonthly) === null ? "" : c.totalMonthly - c.nonBrandMonthly]), ROOM.competitors, 9));
    // The total is a formula, except where the tool gives nothing but the total.
    rivals.forEach((c, i) => n(c.nonBrandMonthly) === null && write(`'General Information'!L${25 + i}`, [[c.totalMonthly]]));
    write("'General Information'!B29", [[`Source: ${traffic.source}`]]);

    /* Overview: markets */
    const own = { country: main, ...traffic };
    const markets = (traffic.markets?.length ? traffic.markets : [own]).slice(0, 4);
    const row = (pick) => Array.from({ length: 4 }, (_, i) => (markets[i] ? pick(markets[i]) : "")).flatMap((v, i) => (i ? [null, v] : [v]));
    write("Overview!H11:L11", [row((m) => text(m.country)).slice(2)]);
    write("Overview!F12:L13", [row((m) => (n(m.nonBrandMonthly) === null ? "" : m.totalMonthly - m.nonBrandMonthly)), row((m) => cell(m.nonBrandMonthly))]);
    write("Overview!F16:L17", [row((m) => cell(m.keywordsRanked)), row((m) => cell(m.keywordsTop10))]);
    write("Overview!B18", [[`Source: ${traffic.source}. Visits are estimates, not the client's own analytics.`]]);
    if (n(traffic.totalMonthly) !== null) check.push({ cell: "Overview!E7", shows: traffic.totalMonthly });
  }

  /* Keywords, and the sample of them on Overview */
  if (keywords) {
    const list = fits(keywords.keywords ?? [], ROOM.keywords, "Keywords");
    clear.push(`Keywords!B7:H${6 + ROOM.keywords}`);
    write(`Keywords!B7:H${6 + list.length}`, list.map((k) => [text(k.category), text(k.subCategory), text(k.keyword), cell(k.volume), cell(k.position), text(k.type), text(k.url)]));
    const relevant = list.filter((k) => !isBranded(k));
    const ranking = [...relevant.filter((k) => k.position), ...relevant.filter((k) => !k.position)];
    write(`Overview!B32:B${31 + ROOM.ranks}`, pad(ranking.slice(0, ROOM.ranks).sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)).map((k) => [text(k.keyword)]), ROOM.ranks, 1));
    if (!keywords.positionsChecked) notes.push("keywords.json has no checked positions, so every search counts as still to win. Leave the forecast empty.");
    check.push({ cell: "Overview!H7", shows: openVolume(list) });
    const topics = new Set(relevant.map((k) => k.category));
    if (topics.size > 5) notes.push(`Overview shows 5 topics and the list has ${topics.size}. Merge the smallest ones in topics.json.`);
  }

  /* Overview: challenges and goals */
  if (summary?.challenges || summary?.goals) {
    const challenges = fits(summary.challenges ?? [], ROOM.challenges, "Challenges");
    write(`Overview!B44:L${43 + ROOM.challenges}`, pad(challenges.map((c) => [text(c.area), null, text(c.text), null, null, null, null, null, null, null, text(c.evidence)]), ROOM.challenges, 11));
    challenges.forEach((c, i) => height("Overview", 44 + i, Math.max(48, 16 + 17 * wrapped(c.text, 98))));
    const goals = fits(summary.goals ?? [], ROOM.goals, "Goals");
    write(`Overview!C51:C${50 + ROOM.goals}`, pad(goals.map((g) => [text(g)]), ROOM.goals, 1));
    goals.forEach((g, i) => height("Overview", 51 + i, Math.max(40, 16 + 17 * wrapped(g, 135))));
  } else notes.push('Overview has no challenges or goals yet: add "challenges" and "goals" to summary.json.');

  /* AI Visibility */
  if (geo) {
    const brands = geo.geoSnapshot.competitors.slice(0, ROOM.brands);
    const rank = (b) => geo.geoSnapshot.competitors.filter((x) => x.visibilityPct > b.visibilityPct).length + 1;
    write(`'AI Visibility'!B12:F${11 + ROOM.brands}`, pad(brands.map((b) => [b.isClient ? geo.headline.rank : rank(b), text(b.name), null, null, share(b.visibilityPct)]), ROOM.brands, 5));
    write(`'AI Visibility'!J12:M${11 + ROOM.brands}`, pad(brands.map((b) => [share(b.sovPct), b.listedFirst, null, b.isClient ? "You" : "Rival"]), ROOM.brands, 4));
    write("'AI Visibility'!K8", [[text(`${geo.headline.brandsNamed} brands`)]]);
    write("'AI Visibility'!B22", [[`Source: GEO snapshot, ${day(geo.meta.reportDateIso)}. ${geo.meta.promptCount} questions that name no brand.`]]);
    const client = geo.geoSnapshot.competitors.find((b) => b.isClient);
    const engine = (id, count) => {
      const e = geo.byEngine.find((x) => x.id === id);
      return [e?.answersCount ?? 0, null, e ? cell(count) : 0];
    };
    write("'AI Visibility'!G26:I27", [engine("chatgpt", client?.chatgptCount), engine("aiOverview", client?.googleAiCount)]);
    const said = (a) => (!a || !a.answered ? "–" : a.cited ? "Yes" : "No");
    const weakest = geo.prompts.filter((p) => p.coveragePct !== null).sort((a, b) => a.coveragePct - b.coveragePct).slice(0, ROOM.questions);
    write(`'AI Visibility'!B31:K${30 + ROOM.questions}`, pad(weakest.map((p) => [text(p.query), null, null, null, null, null, null, said(p.engines.chatgpt), said(p.engines.aiOverview), text(p.namedInstead.slice(0, 3).join(", "))]), ROOM.questions, 10));
    weakest.forEach((p, i) => height("AI Visibility", 31 + i, Math.max(38, 14 + 17 * Math.max(wrapped(p.query, 82), wrapped(p.namedInstead.slice(0, 3).join(", "), 36)))));
    write(`'AI Visibility'!B42:K${41 + ROOM.sites}`, pad(geo.citationSources.slice(0, ROOM.sites).map((c) => [text(c.domain), null, null, null, null, null, null, c.answersCount, null, text(c.isClient ? "The client's own site" : (summary?.citations?.[c.domain] ?? ""))]), ROOM.sites, 10));
    check.push({ cell: "'AI Visibility'!B7", shows: `${geo.headline.visibilityPct.toFixed(1)}%` });
  }

  /* Performance Forecast */
  if (forecast?.growth) {
    const { inputs, growth } = forecast;
    const { conservative: low, optimistic: high } = growth;
    const start = inputs.startMonth ? inputs.startMonth.split("-").map(Number) : null;
    write("'Performance Forecast'!F14:H15", [[share(low.coveragePct), null, share(high.coveragePct)], [share(low.ctrPct), null, share(high.ctrPct)]]);
    write("'Performance Forecast'!F16:F17", [[share(inputs.aiShareOfNewPct)], [share(forecast.commercialImpact.enquiryConversionRatePct)]]);
    if (start) write("'Performance Forecast'!F19", [[`=DATE(${start[0]},${start[1]},1)`]]);
    const calendar = (i) => ((start ? start[1] - 1 : 0) + i) % 12;
    const history = new Map((traffic?.history ?? []).map((h) => [Number(h.month.slice(5)) - 1, h.visits]));
    write("'Performance Forecast'!E44:F55", Array.from({ length: 12 }, (_, i) => [growth.seasonal ? inputs.seasonality[calendar(i)] : 1, start ? cell(history.get(calendar(i))) : ""]));
    write("'Performance Forecast'!B57", [[`Season: ${growth.seasonal ? `how often people search for these keywords in each month, ${keywords?.source ?? traffic?.source}` : "no monthly search figures, so every month counts the same"}.${history.size ? ` Last year: ${traffic.source}.` : ""}`]]);
    check.push({ cell: "'Performance Forecast'!F12", shows: inputs.baselineOrganic }, { cell: "'Performance Forecast'!F13", shows: inputs.openVolume }, { cell: "'Performance Forecast'!E7", shows: growth.conservative.yearExtra }, { cell: "'Performance Forecast'!H7", shows: growth.optimistic.yearExtra }, { cell: "'Performance Forecast'!K7", shows: forecast.commercialImpact.month12Enquiries });
  }

  /* Technical */
  if (technical) {
    const list = fits(technical.recommendations ?? [], ROOM.technical, "Technical");
    clear.push(`Technical!B7:H${6 + ROOM.technical}`);
    write(`Technical!B7:H${6 + list.length}`, list.map((t) => [t.priority, t.problem, t.recommendation, lines(t.todo), t.impact, t.effort, t.theme].map(text)));
    list.forEach((t, i) => height("Technical", 7 + i, 26 + 17 * Math.max(wrapped(t.problem, 33), wrapped(t.recommendation, 27), wrapped(lines(t.todo), 49), wrapped(t.impact, 33))));
  }

  const missing = Object.entries({ "traffic.json": traffic, "keywords.json": keywords, "geo.json": geo, "forecast.json": forecast, "technical.json": technical }).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) notes.push(`Not there yet, so those parts stay empty: ${missing.join(", ")}.`);
  return { clear, writes: writes.filter((w) => w.values.length), requests, check, notes };
}

function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const dir = positional[0];
  if (!dir || !existsSync(join(dir, "brief.json"))) fail("Give the client's output folder, with at least a brief.json in it, e.g. output/harbour-lodge");
  const files = {};
  for (const name of ["brief", "traffic", "keywords", "geo", "forecast", "summary", "technical", "web"]) {
    const path = join(dir, `${name}.json`);
    if (!existsSync(path)) continue;
    try {
      files[name] = JSON.parse(readFileSync(path, "utf8"));
    } catch {
      fail(`${path} isn't valid JSON.`);
    }
  }
  let made;
  try {
    made = buildSheet(files, { agency: typeof flags.agency === "string" ? flags.agency : (files.brief.agency ?? "hop"), tabs: teamConfig().templateTabs });
  } catch (e) {
    return fail(e.message);
  }
  const { notes, ...sheet } = made;
  writeJson(join(dir, "sheet.json"), sheet);
  console.log(`Wrote ${join(dir, "sheet.json")}: ${sheet.writes.length} writes, ${sheet.requests.length} format requests.`);
  for (const w of sheet.writes) console.log(`  ${w.range}  (${w.values.length} rows)`);
  for (const note of notes) console.log(`NOTE: ${note}`);
}

if (isMain(import.meta.url)) main();
