import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { buildForecast, buildGrowthForecast, openVolume, seasonOf } from "../scripts/forecast.mjs";
import { buildSnapshot } from "../scripts/geo-snapshot.mjs";
import { ROOT } from "../scripts/lib/cli.mjs";
import { assemble } from "../scripts/proposal-data.mjs";
import { run, temp, validate } from "./helpers.mjs";

const schema = JSON.parse(readFileSync(join(ROOT, "schema", "proposal-data.schema.json"), "utf8"));
const brief = { client: "Harbour Lodge", website: "https://harbourlodge.com", domain: "harbourlodge.com", location: "Sydney", industry: "Hotels", market: { country: "au", language: "en" } };
const geo = buildSnapshot({
  brand: brief.client, domain: brief.domain, market: "Sydney", country: "au", language: "en", date: "2026-12-20", engines: ["chatgpt", "aiOverview"], prompts: ["q1", "q2"],
  answers: [
    { prompt: 0, engine: "chatgpt", status: "answered", brands: ["Rival", "Harbour Lodge"], sources: [{ domain: "example.com" }] },
    { prompt: 0, engine: "aiOverview", status: "no-answer" },
    { prompt: 1, engine: "chatgpt", status: "answered", brands: ["Rival"], sources: [] },
    { prompt: 1, engine: "aiOverview", status: "answered", brands: ["Rival"], sources: [] },
  ],
});
export const full = {
  brief,
  geo,
  traffic: { source: "DataForSEO, 20 Dec 2026", nonBrandMonthly: 120, totalMonthly: 300, keywordsRanked: 80, keywordsTop10: null },
  keywords: { source: "Semrush export, 20 Dec 2026", keywords: [{ category: "Rooms", keyword: "sydney lodge", volume: 900 }, { category: "Rooms", keyword: "harbour rooms", volume: 100 }, { category: "Branded", keyword: "harbour lodge", volume: 500 }] },
  rankings: { source: "DataForSEO SERPs, 20 Dec 2026", sites: [{ name: "Rival", domain: "rival.com" }, { name: "Harbour Lodge", domain: "harbourlodge.com" }], rows: [{ keyword: "sydney lodge", volume: 900, intent: "Commercial", ranks: { "rival.com": 2 } }] },
  forecast: buildForecast({ baselineOrganic: 120, addressableVolume: 1000 }),
  tech: { source: "Site crawl of 40 pages", score: 71, statusLabel: "Needs Work", issues: [{ id: "a", issueName: "H1: Missing", issuePriority: "Medium", sheetPriority: "P2", urls: 3, pctOfTotal: 7.5, impact: "SEO", description: "No main heading.", howToFix: "Add one." }, { id: "b", issueName: "4xx", issuePriority: "High", sheetPriority: "P1", urls: 1, pctOfTotal: 2.5, impact: "SEO", description: "Broken.", howToFix: "Fix." }] },
};

test("a complete pitch matches the shared schema", () => {
  const { data, notes } = assemble(full);
  assert.deepEqual(validate(schema, data), []);
  assert.deepEqual(notes, []);
  assert.equal(data.keywordMatrix.competitors[0].isClient, true);
  assert.equal(data.keywordMatrix.rows[0].ranks["harbourlodge.com"], null);
  assert.equal(data.trafficAndTopics.baseline.totalAddressableDemand, 1000, "branded searches aren't demand to win");
  assert.equal(data.trafficAndTopics.baseline.keywordsInTop10, null, "an unknown figure stays unknown");
  assert.equal(data.technicalAudit.issues[0].priority, "P1");
  assert.equal(data.promptGaps.gaps[1].googleAiCited, null);
});

test("a pitch with only a GEO snapshot is valid and says what's missing", () => {
  const { data, notes } = assemble({ brief, geo });
  assert.deepEqual(validate(schema, data), []);
  assert.ok(!("forecast" in data) && !("trafficAndTopics" in data));
  assert.match(notes.join(), /Google rankings, organic traffic, keyword topics, forecast, technical audit/);
});

test("numbers that can't be traced are refused", () => {
  assert.throws(() => assemble({ brief, geo: { ...geo, meta: { ...geo.meta, mock: true } } }), /test run with made-up answers/);
  assert.throws(() => assemble({ brief, traffic: { nonBrandMonthly: 5 } }), /traffic.json has no "source"/);
  const edited = structuredClone(full.forecast);
  edited.months[11].organic += 500;
  assert.throws(() => assemble({ brief, forecast: edited }), /changed a number by hand/);
});

const grown = (() => {
  const dir = temp();
  const season = [1.3, 1.2, 1.1, 1, 0.9, 0.8, 0.8, 0.8, 0.9, 1, 1, 1.2];
  const keywords = { source: "DataForSEO, 20 Dec 2026", positionsChecked: true, keywords: [{ category: "Rooms", keyword: "sydney lodge", volume: 900, position: 24, monthly: season.map((s) => Math.round(s * 900)) }, { category: "Rooms", keyword: "harbour rooms", volume: 100, position: 3 }, { category: "Long stays", keyword: "weekly rooms", volume: 200, position: null }, { category: "Branded", keyword: "harbour lodge", volume: 500, position: 1 }] };
  const traffic = { source: "DataForSEO, 20 Dec 2026", asOf: "2026-12", totalMonthly: 1612, nonBrandMonthly: 1248, keywordsRanked: 80, keywordsTop10: 12, competitors: [{ name: "Rival", domain: "rival.com", totalMonthly: 3000, nonBrandMonthly: 2000 }, { name: "Other", domain: "other.com", totalMonthly: 1000, nonBrandMonthly: 800 }, { name: "Third", domain: "third.com", totalMonthly: 400, nonBrandMonthly: null }], markets: [{ country: "Australia", main: true, totalMonthly: 1612, nonBrandMonthly: 1248, keywordsRanked: 80, keywordsTop10: 12 }, { country: "New Zealand", main: false, totalMonthly: 90, nonBrandMonthly: 60, keywordsRanked: 20, keywordsTop10: 2 }] };
  for (const [name, value] of Object.entries({ keywords, traffic })) writeFileSync(join(dir, `${name}.json`), JSON.stringify(value));
  const r = run("forecast.mjs", ["--traffic", join(dir, "traffic.json"), "--keywords", join(dir, "keywords.json"), "--out", join(dir, "forecast.json")]);
  assert.equal(r.code, 0, r.err);
  return { ...full, keywords, traffic, forecast: JSON.parse(readFileSync(join(dir, "forecast.json"), "utf8")), table: r.out };
})();

test("a site that already has traffic gets a forecast on top of it", () => {
  assert.equal(openVolume(grown.keywords.keywords), 1100, "top 10 and branded keywords aren't growth");
  assert.equal(seasonOf(grown.keywords.keywords)[0], 1.3);
  const { forecast } = grown;
  assert.equal(forecast.months[0].month, "Jan");
  assert.equal(forecast.months[0].baseline, Math.round(1612 * 1.3));
  assert.ok(forecast.months.every((m) => m.optimisticOrganic >= m.organic && m.organic >= m.baseline));
  assert.match(grown.table, /Unchanged {3}Conservative {3}Optimistic/);
  const { data, notes } = assemble(grown);
  assert.deepEqual(validate(schema, data), []);
  assert.deepEqual(notes, []);
  assert.ok(!("inputs" in data.forecast));
  assert.equal(data.trafficAndTopics.baseline.openDemand, 1100);
  assert.deepEqual(data.trafficAndTopics.marketBenchmark.map((r) => [r.name, r.brandedTraffic, r.nonBrandedTraffic]), [["Harbour Lodge", 364, 1248], ["Rival", 1000, 2000], ["Other", 200, 800], ["Third", 0, 400], ["Competitor average", 600, 1400]]);
  assert.equal(data.trafficAndTopics.markets[1].brandedTraffic, 30);
});

test("a growth forecast changed by hand, or older than its data, is caught", () => {
  const edited = structuredClone(grown.forecast);
  edited.growth.conservative.yearExtra += 100;
  assert.throws(() => assemble({ ...grown, forecast: edited }), /changed a number by hand/);
  assert.throws(() => assemble({ ...grown, forecast: buildGrowthForecast({ baselineOrganic: 1, openVolume: 1 }) }), /--out/);
  const less = { ...grown.keywords, keywords: grown.keywords.keywords.slice(0, 2) };
  assert.match(assemble({ ...grown, keywords: less }).notes.join(), /now has 900. Run forecast.mjs again/);
  assert.match(assemble({ ...grown, traffic: { ...grown.traffic, totalMonthly: 1700 } }).notes.join(), /now says 1,700/);
});

test("a forecast built on other demand than the keyword list is pointed out", () => {
  const { notes } = assemble({ ...full, forecast: buildForecast({ baselineOrganic: 120, addressableVolume: 5000 }) });
  assert.match(notes.join(), /--addressable 1000/);
});

test("the command reads the client folder and writes the file", () => {
  const dir = join(temp(), "output", "harbour-lodge");
  mkdirSync(dir, { recursive: true });
  for (const [name, value] of Object.entries(full)) writeFileSync(join(dir, `${name}.json`), JSON.stringify(value));
  const r = run("proposal-data.mjs", [dir]);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /view=studio and import proposal-data.json/);
  assert.equal(JSON.parse(readFileSync(join(dir, "proposal-data.json"), "utf8")).meta.clientName, "Harbour Lodge");
});
