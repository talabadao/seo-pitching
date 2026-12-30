import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import { ROOT } from "../scripts/lib/cli.mjs";
import { hostOf, readSerp, sameSite } from "../scripts/lib/seo-api.mjs";
import { run, temp, validate } from "./helpers.mjs";

const read = (dir, name) => JSON.parse(readFileSync(join(dir, name), "utf8"));
const MARKET = {
  country: "ID", countryName: "Indonesia", locationCode: 2360, language: "id", brandTerms: ["lake"], propertyNames: ["sentra"],
  seeds: ["hotel di surabaya"], serpKeywords: ["hotel surabaya", "hotel cirebon"], competitors: [{ name: "Rival", domain: "rival.com" }],
  groups: [{ category: "City hotels", subCategory: "Surabaya", keywords: ["hotel surabaya", "hotel di surabaya", "hotel nobody searches"] }, { category: "City hotels", subCategory: "Cirebon", keywords: [{ keyword: "hotel cirebon", url: "/hotels/other" }] }],
};
function client(market = MARKET) {
  const dir = temp();
  writeFileSync(join(dir, "brief.json"), JSON.stringify({ client: "Lake Hotel", website: "https://www.lake-hotel.com", domain: "lake-hotel.com", market: { country: "id", language: "id" }, targetMarkets: ["Indonesia"] }));
  writeFileSync(join(dir, "market.json"), JSON.stringify(market));
  return dir;
}
/** Runs `work` with a treg on this machine. `calls()` lists what it was asked since the last time. */
async function withTreg(work) {
  const server = spawn(process.execPath, [join(ROOT, "tests", "fake-treg.mjs")]);
  let log = "";
  server.stdout.on("data", (d) => (log += d));
  try {
    await once(server.stdout, "data");
    const port = log.split("\n")[0].trim();
    let seen = 1;
    const calls = async () => {
      await new Promise((r) => setTimeout(r, 60));
      const lines = log.trim().split("\n");
      return lines.slice(seen, (seen = lines.length));
    };
    await work({ env: { TREG_TOKEN: "good-token", TREG_URL: `http://127.0.0.1:${port}` }, calls });
  } finally {
    server.kill();
  }
}

test("market data: collects everything once, free calls first, and every figure is a measured one", () =>
  withTreg(async ({ env, calls }) => {
    const dir = client();
    assert.deepEqual(validate(JSON.parse(readFileSync(join(ROOT, "schema", "market.schema.json"), "utf8")), MARKET), []);
    const plan = run("market-data.mjs", [dir, "--dry-run"], { env });
    assert.match(plan.out, /free {5}Who ranks for “hotel surabaya”/);
    assert.equal((await calls()).length, 0, "a dry run asks nothing");

    const r = run("market-data.mjs", [dir, "--max-cost", "1"], { env });
    assert.equal(r.code, 0, r.err);
    const asked = await calls();
    assert.ok(asked.some((c) => c.startsWith("cloro.google.serp.organic:free")));
    assert.ok(asked.some((c) => c.startsWith("serpstat.web.backlinks.summary max=0.01")), "paid for once the free ones are used up");
    assert.match(r.out, /Spent \$0\.11 of \$1\.00/);

    const traffic = read(dir, "traffic.json");
    assert.deepEqual([traffic.totalMonthly, traffic.nonBrandMonthly, traffic.keywordsRanked, traffic.keywordsTop10], [1000, 100, 50, 12], "300 without the brand, less 200 for its own Sentra hotel");
    assert.deepEqual(traffic.competitors, [{ name: "Rival", domain: "rival.com", totalMonthly: 7000, keywordsRanked: 70, keywordsTop10: 12 }], "measured the same way as the client, not taken from the history");
    const { rows } = read(dir, "rankings.json");
    assert.deepEqual(rows.map((x) => [x.keyword, x.volume, x.ranks]), [["hotel surabaya", 22200, { "lake-hotel.com": null, "rival.com": 4 }], ["hotel cirebon", 9900, { "lake-hotel.com": 6, "rival.com": 4 }]]);
    const { keywords } = read(dir, "keywords.json");
    assert.deepEqual(keywords.map((k) => [k.keyword, k.volume, k.position, k.url]), [["hotel surabaya", 22200, null, ""], ["hotel di surabaya", 9900, null, ""], ["hotel cirebon", 9900, 6, "/id/hotels/cirebon"]], "today's result page wins over the older list");
    assert.match(r.out, /no search volume was measured: hotel nobody searches/);
    assert.ok(!read(dir, "keyword-candidates.json").keywords.some((k) => /lake|sentra/.test(k.keyword)));
    assert.deepEqual(read(dir, "history.json").sites.map((s) => s.visits), [[800, 900], [4900, 5000]]);
    assert.equal(read(dir, "backlinks.json").sites[0].authority, 40);

    const again = run("market-data.mjs", [dir], { env });
    assert.equal(again.code, 0);
    assert.equal((await calls()).length, 0, "nothing is asked twice, not even a keyword without a volume");
  }));

test("market data: stops before the budget is exceeded, and never answers without a key", () =>
  withTreg(async ({ env, calls }) => {
    const dir = client();
    const r = run("market-data.mjs", [dir, "--max-cost", "0.05"], { env });
    const asked = await calls();
    assert.ok(!asked.some((c) => c.includes("historical_bulk")), "the dearest question doesn't fit");
    assert.match(r.out, /Not answered: .*Twelve months/);
    const none = run("market-data.mjs", [client()]);
    assert.equal(none.code, 1);
    assert.match(none.err, /TREG_TOKEN/);
    const wrong = run("market-data.mjs", [client()], { env: { ...env, TREG_TOKEN: "bad" } });
    assert.match(wrong.out, /FAILED.*Unknown token/);
    const list = JSON.parse(run("market-data.mjs", [client(), "--calls"]).out);
    assert.ok(list.every((c) => c.saveAs && c.call.endpoint_id && c.call.params));
    assert.equal(list.find((c) => c.saveAs.includes("serp-")).call.endpoint_id, "cloro.google.serp.organic:free");
  }));

test("a hidden Google address is read from the breadcrumb", () => {
  const item = (rank_group, domain, url, breadcrumb) => ({ type: "organic", rank_group, domain, url, breadcrumb });
  const serp = readSerp({ tasks: [{ result: [{ items: [item(1, "google.com", "https://www.google.com/goto?url=x", "https://www.tiket.com › Hotel"), item(2, "www.google.co.id", "https://www.google.co.id/travel/hotels", "https://www.google.co.id › travel"), item(3, "all.accor.com", "https://all.accor.com/y", ""), item(4, "google.com", "https://www.google.com/goto?url=z", "2.4M followers")] }] }] });
  assert.deepEqual(serp.map((r) => [r.rank, r.domain]), [[1, "tiket.com"], [2, "google.co.id"], [3, "all.accor.com"]]);
  assert.equal(hostOf("https://www.Booking.com > ... > Bali"), "booking.com");
  assert.ok(sameSite("id.trip.com", "trip.com") && !sameSite("nottrip.com", "trip.com"));
});

/** The files in a workbook, unpacked. */
function unzip(buffer) {
  const out = {};
  for (let at = 0; buffer.readUInt32LE(at) === 0x04034b50; ) {
    const size = buffer.readUInt32LE(at + 18);
    const name = buffer.subarray(at + 30, at + 30 + buffer.readUInt16LE(at + 26)).toString();
    const from = at + 30 + name.length;
    out[name] = inflateRawSync(buffer.subarray(from, from + size)).toString();
    at = from + size;
  }
  return out;
}

test("the pitch workbook holds the measured figures, and tabs the web app can read", () =>
  withTreg(async ({ env }) => {
    const dir = client();
    run("market-data.mjs", [dir], { env });
    run("forecast.mjs", ["--baseline", "100", "--addressable", "42000", "--out", join(dir, "forecast.json")]);
    const r = run("pitch-sheet.mjs", [dir]);
    assert.equal(r.code, 0, r.err);
    assert.match(r.out, /General Information, Overview, Keywords, Performance Forecast, Data - Traffic, Data - Rankings, Data - Keywords/);
    const files = unzip(readFileSync(join(dir, "pitch.xlsx")));
    const names = [...files["xl/workbook.xml"].matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1]);
    const tab = (name) => files[`xl/worksheets/sheet${names.indexOf(name) + 1}.xml`];
    assert.match(tab("Data - Traffic"), /Non-brand Traffic[\s\S]*lake-hotel\.com[\s\S]*<v>1000<\/v>[\s\S]*<v>100<\/v>[\s\S]*rival\.com[\s\S]*<v>7000<\/v>/);
    assert.match(tab("Data - Traffic"), /Source[\s\S]*DataForSEO estimate/);
    assert.match(tab("Data - Rankings"), /rival\.com[\s\S]*hotel surabaya[\s\S]*<v>22200<\/v>/);
    assert.match(tab("Keywords"), /No page yet/);
    assert.match(tab("Performance Forecast"), /<f>E5\+G5-\$E\$5<\/f>/);
    // A table whose origin isn't stated doesn't get into the Sheet.
    const loose = temp();
    mkdirSync(loose, { recursive: true });
    writeFileSync(join(loose, "brief.json"), JSON.stringify({ client: "X", domain: "x.com" }));
    writeFileSync(join(loose, "traffic.json"), JSON.stringify({ totalMonthly: 5 }));
    assert.match(run("pitch-sheet.mjs", [loose]).err, /no "source"/);
  }));
