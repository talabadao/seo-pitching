import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { buildSnapshot, dropBranded, mentions } from "../scripts/geo-snapshot.mjs";
import { run, temp } from "./helpers.mjs";

const base = { brand: "Harbour Lodge", domain: "harbourlodge.com", market: "Sydney", country: "au", language: "en", date: "2026-12-20", engines: ["chatgpt", "aiOverview"], prompts: ["q1", "q2"] };
const answered = (prompt, engine, brands, sources = []) => ({ prompt, engine, status: "answered", brands, sources });

test("visibility counts answers, and failed or missing ones are left out", () => {
  const s = buildSnapshot({
    ...base,
    answers: [answered(0, "chatgpt", ["Rival", "Harbour Lodge"]), { prompt: 0, engine: "aiOverview", status: "no-answer" }, answered(1, "chatgpt", ["Rival"]), { prompt: 1, engine: "aiOverview", status: "failed", error: "x" }],
  });
  assert.equal(s.headline.totalAnswers, 2);
  assert.equal(s.headline.failedAnswers, 1);
  assert.equal(s.headline.visibilityPct, 50);
  assert.equal(s.headline.rank, 2);
  assert.equal(s.byEngine[1].answersCount, 0);
  assert.equal(s.geoSnapshot.competitors[0].chatgptCount, 2);
  assert.deepEqual(s.prompts[1].namedInstead, ["Rival"]);
});

test("one brand spelled two ways is one brand, counted once per answer", () => {
  const s = buildSnapshot({ ...base, answers: [answered(0, "chatgpt", ["St. Mark's Inn", "St Marks Inn"]), answered(1, "chatgpt", ["St Marks Inn"])] });
  const rivals = s.geoSnapshot.competitors.filter((b) => !b.isClient);
  assert.equal(rivals.length, 1);
  assert.equal(rivals[0].visibilityPct, 100);
  assert.match(s.geoSnapshot.competitorOpportunityNote, /isn't named in any of the 2 AI answers/);
});

test("a client that isn't in the top ten still appears, and the shares add up", () => {
  const many = Array.from({ length: 14 }, (_, i) => `Rival ${i}`);
  const s = buildSnapshot({ ...base, answers: [answered(0, "chatgpt", many)] });
  assert.equal(s.geoSnapshot.competitors.length, 10);
  assert.ok(s.geoSnapshot.competitors.some((b) => b.isClient));
  const total = s.geoSnapshot.competitors.reduce((n, b) => n + b.sovPct, s.geoSnapshot.othersSharePct);
  assert.ok(Math.abs(total - 100) < 0.5, String(total));
});

test("names match as whole words, in Vietnamese too", () => {
  assert.ok(mentions("Bạn nên chọn Mường Thanh, gần biển", "Mường Thanh"));
  assert.ok(!mentions("The Harbourside is nice", "Harbour"));
  assert.deepEqual(dropBranded(["best hotel in Sydney", "is Harbour Lodge good?"], ["Harbour Lodge"]), { kept: ["best hotel in Sydney"], dropped: 1 });
});

const args = (dir) => ["--brand", "Harbour Lodge", "--domain", "https://www.harbourlodge.com/", "--aliases", "HL", "--prompts", join(dir, "p.txt"), "--out", join(dir, "out", "geo.json")];
function folder() {
  const dir = temp();
  writeFileSync(join(dir, "p.txt"), "question 1\nquestion 2\n# a note\nIs Harbour Lodge any good?\n");
  return dir;
}

test("without a key it stops and saves nothing, instead of inventing answers", () => {
  const dir = folder();
  const r = run("geo-snapshot.mjs", args(dir));
  assert.equal(r.code, 1);
  assert.match(r.err, /OPENAI_API_KEY is not set/);
  assert.ok(!existsSync(join(dir, "out", "geo.json")));
});

test("keys come from the .env file, and both engines are asked", () => {
  const dir = folder();
  writeFileSync(join(dir, ".env"), 'OPENAI_API_KEY="k"\nSERPAPI_KEY=k\n');
  const r = run("geo-snapshot.mjs", args(dir), { cwd: dir, fakes: true });
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /left out 1 question that names the client/);
  const s = JSON.parse(readFileSync(join(dir, "out", "geo.json"), "utf8"));
  assert.equal(s.meta.mock, false);
  // Three answers: ChatGPT to both questions, Google to the first. The client is named, as "HL", in two of them.
  assert.equal(s.headline.totalAnswers, 3);
  assert.equal(s.headline.visibilityPct, 66.7);
  assert.equal(s.prompts[1].engines.chatgpt.cited, false, "a brand the answer never names must not count");
  assert.ok(!s.geoSnapshot.competitors.some((b) => b.name === "HL"));
});

test("without a SerpApi key it covers ChatGPT only and says so", () => {
  const dir = folder();
  const r = run("geo-snapshot.mjs", args(dir), { env: { OPENAI_API_KEY: "k", FAKE_FAIL: "one" }, fakes: true });
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /covers ChatGPT only/);
  assert.match(r.err, /1 of 2 calls failed/);
  assert.equal(JSON.parse(readFileSync(join(dir, "out", "geo.json"), "utf8")).headline.totalAnswers, 1);
});

test("when every call fails it reports why and saves nothing", () => {
  const dir = folder();
  const r = run("geo-snapshot.mjs", args(dir), { env: { OPENAI_API_KEY: "k", FAKE_FAIL: "all" }, fakes: true });
  assert.equal(r.code, 1);
  assert.match(r.err, /nothing was saved. OpenAI: bad request/);
  assert.ok(!existsSync(join(dir, "out", "geo.json")));
});
