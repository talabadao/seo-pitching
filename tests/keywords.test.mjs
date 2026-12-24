import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { brandTest } from "../scripts/keywords.mjs";
import { monthsOf } from "../scripts/dataforseo.mjs";
import { run, temp } from "./helpers.mjs";

const positions = (domain, rows) => `\uFEFFKeyword,Position,Previous position,Search Volume,Keyword Difficulty,CPC,URL,Traffic,Traffic (%)\n${rows.map(([k, p, v, t]) => `"${k}",${p},0,"${v}",10,0.5,https://www.${domain}/x,${t},0.1`).join("\n")}\n`;
const folder = () => {
  const dir = join(temp(), "output", "harbour-lodge");
  mkdirSync(dir, { recursive: true });
  return dir;
};
const read = (dir, name) => JSON.parse(readFileSync(join(dir, `${name}.json`), "utf8"));

test("Semrush exports become keyword, traffic and ranking files, with every figure copied by the script", () => {
  const dir = folder();
  writeFileSync(join(dir, "client.csv"), positions("harbourlodge.com", [["harbour lodge", 1, "500", 300], ["Sydney Lodge", 24, "1,900", 12], ["harbour rooms", 4, "100", 20]]));
  writeFileSync(join(dir, "rival.csv"), positions("rival.com", [["rival inn", 1, "800", 400], ["sydney lodge", 3, "1900", 150]]));
  writeFileSync(join(dir, "magic.csv"), "Keyword;Intent;Volume;Trend\nweekly rooms sydney;Commercial;880;0.5\n");
  writeFileSync(join(dir, "nz.csv"), positions("harbourlodge.com", [["harbour lodge", 1, "50", 30], ["sydney lodge", 9, "90", 5]]));
  const pool = run("keywords.mjs", ["pool", "--domain", "https://www.harbourlodge.com/", "--out", join(dir, "pool.json"), join(dir, "client.csv"), join(dir, "rival.csv"), join(dir, "magic.csv")]);
  assert.equal(pool.code, 0, pool.err);
  assert.match(pool.out, /client.csv: Organic Positions, 3 rows \(harbourlodge.com\)/);
  const list = read(dir, "pool").keywords;
  assert.deepEqual(list.map((k) => [k.keyword, k.volume, k.position]), [["sydney lodge", 1900, 24], ["weekly rooms sydney", 880, null], ["rival inn", 800, null], ["harbour lodge", 500, 1], ["harbour rooms", 100, 4]]);
  const id = (k) => list.find((x) => x.keyword === k).id;
  writeFileSync(join(dir, "topics.json"), JSON.stringify({ brands: { "harbourlodge.com": { name: "Harbour Lodge", terms: ["harbour lodge"] }, "rival.com": { name: "Rival Inn", terms: ["rival"] } }, topics: [{ category: "Rooms", ids: [id("harbour rooms"), id("sydney lodge"), id("harbour lodge")] }, { category: "Long stays", ids: [id("weekly rooms sydney"), id("sydney lodge")] }], matrix: [id("sydney lodge"), id("harbour rooms"), id("harbour lodge")], mainCountry: "Australia", otherMarkets: [{ country: "New Zealand", file: "nz.csv" }] }));
  const sorted = run("keywords.mjs", ["sort", dir]);
  assert.equal(sorted.code, 0, sorted.err);
  const keywords = read(dir, "keywords");
  assert.deepEqual(keywords.keywords.map((k) => [k.category, k.keyword]), [["Branded", "harbour lodge"], ["Rooms", "sydney lodge"], ["Rooms", "harbour rooms"], ["Long stays", "weekly rooms sydney"]], "each keyword once, the client's own name never in a topic");
  assert.equal(keywords.positionsChecked, true);
  const traffic = read(dir, "traffic");
  assert.deepEqual([traffic.totalMonthly, traffic.nonBrandMonthly, traffic.keywordsRanked, traffic.keywordsTop10], [332, 32, 3, 2]);
  assert.deepEqual(traffic.competitors, [{ name: "Rival Inn", domain: "rival.com", totalMonthly: 550, nonBrandMonthly: 150 }]);
  assert.deepEqual(traffic.markets.map((m) => [m.country, m.main, m.totalMonthly, m.nonBrandMonthly]), [["Australia", true, 332, 32], ["New Zealand", false, 35, 5]]);
  const rankings = read(dir, "rankings");
  assert.deepEqual(rankings.rows.map((r) => r.ranks), [{ "harbourlodge.com": null, "rival.com": 3 }, { "harbourlodge.com": 4, "rival.com": null }], "outside the top 10 is empty");
  assert.match(traffic.source, /^Semrush, /);
  assert.equal(run("forecast.mjs", ["--traffic", join(dir, "traffic.json"), "--keywords", join(dir, "keywords.json")]).code, 0);
});

test("DataForSEO results keep the whole site's total, and aren't mixed with Semrush", () => {
  const dir = folder();
  writeFileSync(join(dir, "own.json"), JSON.stringify({ domain: "harbourlodge.com", totals: { traffic: 1000, ranked: 5806, top10: 674 }, keywords: [{ keyword: "harbour lodge", volume: 500, position: 1, visits: 200 }, { keyword: "sydney lodge", volume: 1900, position: 12, visits: 300 }] }));
  writeFileSync(join(dir, "topics.json"), JSON.stringify({ brands: { "harbourlodge.com": { name: "Harbour Lodge", terms: [] } }, topics: [{ category: "Rooms", ids: [1] }] }));
  assert.equal(run("keywords.mjs", ["pool", "--domain", "harbourlodge.com", "--out", join(dir, "pool.json"), join(dir, "own.json")]).code, 0);
  const r = run("keywords.mjs", ["sort", dir]);
  assert.match(r.out, /no rankings.json/);
  const t = read(dir, "traffic");
  assert.deepEqual([t.totalMonthly, t.nonBrandMonthly, t.keywordsRanked, t.keywordsTop10], [1000, 600, 5806, 674]);
  writeFileSync(join(dir, "magic.csv"), "Keyword,Volume\nx,5\n");
  assert.match(run("keywords.mjs", ["pool", "--domain", "harbourlodge.com", "--out", join(dir, "p.json"), join(dir, "own.json"), join(dir, "magic.csv")]).err, /mix Semrush and DataForSEO/);
});

test("what can't be sorted is refused with a reason", () => {
  const dir = folder();
  writeFileSync(join(dir, "magic.csv"), "Keyword,Volume\nsydney lodge,1900\n");
  const pool = run("keywords.mjs", ["pool", "--domain", "harbourlodge.com", "--out", join(dir, "pool.json"), join(dir, "magic.csv")]);
  assert.match(pool.out, /nothing here says where harbourlodge.com ranks/);
  writeFileSync(join(dir, "topics.json"), JSON.stringify({ topics: [{ category: "Rooms", ids: [1] }] }));
  assert.match(run("keywords.mjs", ["sort", dir]).err, /needs the client under "brands"/);
  writeFileSync(join(dir, "topics.json"), JSON.stringify({ brands: { "harbourlodge.com": { name: "Harbour Lodge" } }, topics: [{ category: "Rooms", ids: [1, 99] }] }));
  assert.match(run("keywords.mjs", ["sort", dir]).err, /aren't in pool.json: 99/);
  writeFileSync(join(dir, "book.csv"), "PK\u0003\u0004");
  assert.match(run("keywords.mjs", ["pool", "--domain", "a.com", "--out", join(dir, "p.json"), join(dir, "book.csv")]).err, /Excel file/);
});

test("short brand names only match whole words", () => {
  assert.equal(brandTest(["art"])("apartment sydney"), false);
  assert.equal(brandTest(["Harbour Lodge"])("harbourlodge sydney"), true);
  assert.equal(monthsOf([{ year: 2026, month: 1, search_volume: 5 }]), undefined);
});
