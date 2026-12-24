import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { buildGrowthForecast } from "../scripts/forecast.mjs";
import { ROOT } from "../scripts/lib/cli.mjs";
import { buildSheet, ROOM } from "../scripts/sheet.mjs";
import { run, temp } from "./helpers.mjs";

const { templateTabs: tabs } = JSON.parse(readFileSync(join(ROOT, "config", "team.json"), "utf8"));
const brief = { client: "Harbour Lodge", website: "https://harbourlodge.com", domain: "harbourlodge.com", location: "Sydney", targetMarkets: ["Australia", "New Zealand", "UK", "US", "Japan"], targetCustomers: ["Families", "Students"], agency: "artemis" };
const keywords = { source: "Semrush, 20 Dec 2026", positionsChecked: true, keywords: [{ category: "Branded", keyword: "harbour lodge", volume: 500, position: 1 }, { category: "Rooms", keyword: "sydney lodge", volume: 900, position: 24 }, { category: "Rooms", keyword: "2 bedroom lodge", volume: 100, position: 3 }, { category: "Long stays", keyword: "weekly rooms", volume: 200, position: null }] };
const traffic = { source: "Semrush, 20 Dec 2026", asOf: "2026-12", totalMonthly: 1612, nonBrandMonthly: 1248, keywordsRanked: 80, keywordsTop10: null, competitors: [{ name: "Rival", domain: "rival.com", totalMonthly: 3000, nonBrandMonthly: 2000 }, { name: "Third", domain: "third.com", totalMonthly: 400, nonBrandMonthly: null }], markets: [{ country: "Australia", main: true, totalMonthly: 1612, nonBrandMonthly: 1248, keywordsRanked: 80, keywordsTop10: null }, { country: "New Zealand", totalMonthly: 90, nonBrandMonthly: 60, keywordsRanked: 20, keywordsTop10: 2 }], history: [{ month: "2026-02", visits: 1500 }] };
const season = [1.3, 1.2, 1.1, 1, 0.9, 0.8, 0.8, 0.8, 0.9, 1, 1, 1.2];
const inputs = { baselineOrganic: 1612, openVolume: 1100, startMonth: "2027-01", seasonality: season, aiShareOfNewPct: 33.3 };
const forecast = { ...buildGrowthForecast(inputs), inputs };
const at = (sheet, range) => sheet.writes.find((w) => w.range === range)?.values;

test("every write fits its range, and merged cells are skipped with null", () => {
  const sheet = buildSheet({ brief, keywords, traffic, forecast }, { tabs });
  const width = (range) => {
    const [a, b = a] = range.split("!")[1].split(":");
    return b.charCodeAt(0) - a.charCodeAt(0) + 1;
  };
  const height = (range) => {
    const [a, b = a] = range.split("!")[1].split(":").map((c) => Number(c.slice(1)));
    return b - a + 1;
  };
  for (const w of sheet.writes) {
    assert.equal(w.values.length, height(w.range), w.range);
    for (const row of w.values) assert.equal(row.length, width(w.range), w.range);
  }
  assert.equal(new Set(sheet.writes.map((w) => w.range)).size, sheet.writes.length);
});

test("figures land where the template's formulas read them", () => {
  const sheet = buildSheet({ brief, keywords, traffic, forecast }, { tabs });
  assert.deepEqual(at(sheet, "Overview!F12:L13"), [[364, null, 30, null, "", null, ""], [1248, null, 60, null, "", null, ""]]);
  assert.deepEqual(at(sheet, "Overview!F16:L17")[1], ["", null, 2, null, "", null, ""], "an unknown figure stays empty");
  assert.deepEqual(at(sheet, "'General Information'!B25:J28")[1], ["Third", null, null, "third.com", null, null, "", null, ""]);
  assert.deepEqual(at(sheet, "'General Information'!L26"), [[400]], "only the total is known");
  assert.deepEqual(at(sheet, "'Performance Forecast'!F14:H15"), [[0.5, null, 0.66], [0.032, null, 0.05]]);
  assert.deepEqual(at(sheet, "'Performance Forecast'!E44:F55").slice(0, 2), [[1.3, ""], [1.2, 1500]], "last year goes to the same calendar month");
  assert.deepEqual(sheet.check.find((c) => c.cell === "Overview!H7"), { cell: "Overview!H7", shows: 1100 });
  assert.equal(sheet.check.find((c) => c.cell === "'Performance Forecast'!E7").shows, forecast.growth.conservative.yearExtra);
});

test("text that Sheets would turn into a number, date or formula stays text", () => {
  const sheet = buildSheet({ brief: { ...brief, positioning: "=IMPORTXML(1)" }, keywords, web: { proposalUrl: "https://site.example/report/edit?id=1", geoReportUrl: 'https://x.example/")&A1' } }, { tabs });
  const info = at(sheet, "'General Information'!E7:E20").map(([v]) => v);
  assert.equal(info[3], "'=IMPORTXML(1)");
  assert.match(info[11], /^'\d+ \w+ \d{4}$/);
  assert.equal(info[12], '=HYPERLINK("https://site.example/report/edit?id=1","Open the proposal")');
  assert.equal(info[13], "", "a link that isn't a clean https address is left out");
  assert.equal(info[6], "New Zealand, UK, US", "three markets to compare");
  assert.equal(at(sheet, "Keywords!B7:H10")[2][2], "'2 bedroom lodge");
});

test("the agency's colours, and what doesn't fit is said", () => {
  const accent = (agency) => buildSheet({ brief }, { agency, tabs }).requests[0].updateSpreadsheetProperties.properties.spreadsheetTheme.themeColors.find((c) => c.colorType === "ACCENT1").color.rgbColor;
  assert.deepEqual(accent("hop"), { red: 0.1804, green: 0.0941, blue: 0.7961 });
  assert.notDeepEqual(accent("artemis"), accent("hop"));
  assert.throws(() => buildSheet({ brief }, { agency: "x" }), /hop or artemis/);
  const many = { ...keywords, keywords: Array.from({ length: ROOM.keywords + 5 }, (_, i) => ({ category: `T${i % 7}`, keyword: `k${i}`, volume: 10, position: null })) };
  const { notes } = buildSheet({ brief, keywords: many }, { tabs });
  assert.match(notes.join(), /5 of 305 are left out/);
  assert.match(notes.join(), /shows 5 topics and the list has 7/);
  assert.throws(() => buildSheet({ brief, geo: { meta: { mock: true } } }, { tabs }), /made-up answers/);
});

test("the command uses the brief's agency and the template's tabs", () => {
  const dir = join(temp(), "harbour-lodge");
  mkdirSync(dir, { recursive: true });
  for (const [name, value] of Object.entries({ brief, keywords, traffic, forecast, technical: { recommendations: [{ priority: "P0 Critical", problem: "No headings.", recommendation: "Add them", todo: ["1. a", "2. b"], impact: "x", effort: "Days", theme: "Content" }] } })) writeFileSync(join(dir, `${name}.json`), JSON.stringify(value));
  const r = run("sheet.mjs", [dir]);
  assert.equal(r.code, 0, r.err);
  const sheet = JSON.parse(readFileSync(join(dir, "sheet.json"), "utf8"));
  assert.deepEqual(sheet.clear, ["Keywords!B7:H306", "Technical!B7:H46"]);
  assert.equal(at(sheet, "Technical!B7:H7")[0][3], "'1. a\n2. b");
  assert.ok(sheet.requests.some((q) => q.updateDimensionProperties?.range.sheetId === tabs.Technical));
  assert.match(r.out, /Not there yet.*geo.json/);
});
