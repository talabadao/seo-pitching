import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { requestFrom } from "../scripts/web.mjs";
import { run, temp } from "./helpers.mjs";

const brief = { client: "Harbour Lodge", website: "https://harbourlodge.com", domain: "harbourlodge.com", industry: "Hotel", location: "Sydney", targetMarkets: ["Australia", "New Zealand", "UK", "US", "Japan"], competitors: [{ name: "Rival", domain: "rival.com" }, { name: "No Site" }] };
const folder = () => {
  const dir = join(temp(), "harbour-lodge");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "brief.json"), JSON.stringify(brief));
  return dir;
};
const env = { STUDIO_PASSWORD: "team secret", STUDIO_URL: "https://site.example", WEB_POLL_MS: "5" };

test("the brief becomes the run's request", () => {
  const r = requestFrom(brief, { only: "answers" }, ["q1"]);
  assert.deepEqual(r.locations, ["Australia", "New Zealand", "UK", "US"], "one main market and three to compare");
  assert.deepEqual([r.category, r.competitors, r.prompts, r.only], ["Hotel in Sydney", ["rival.com", "No Site"], ["q1"], "answers"]);
  assert.deepEqual(requestFrom({ ...brief, targetMarkets: [] }, {}, []).locations, ["Sydney"]);
  assert.equal(requestFrom({ ...brief, agency: "artemis" }, {}, []).agency, "artemis");
});

test("start links the project, wait follows the run and brings the results back", () => {
  const dir = folder();
  const start = run("web.mjs", ["start", dir, "--only", "answers"], { fakes: true, env });
  assert.equal(start.code, 0, start.err);
  assert.equal(JSON.parse(readFileSync(join(dir, "web.json"), "utf8")).projectId, "p_1");
  const wait = run("web.mjs", ["wait", dir], { fakes: true, env });
  assert.equal(wait.code, 0, wait.err);
  assert.match(wait.out, /answers: done. 10 answers/);
  assert.match(wait.out, /AI visibility 50%, #2 of 3 brands/);
  assert.ok(existsSync(join(dir, "geo.json")) && !existsSync(join(dir, "keywords.json")), "SEO files are only replaced when asked");
  const pull = run("web.mjs", ["pull", dir, "--seo"], { fakes: true, env });
  assert.ok(existsSync(join(dir, "keywords.json")));
  assert.match(pull.out, /no traffic data/);
});

test("a proposal is pushed to the linked project", () => {
  const dir = folder();
  writeFileSync(join(dir, "web.json"), JSON.stringify({ projectId: "p_1" }));
  const r = run("proposal-data.mjs", [dir, "--push"], { fakes: true, env });
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /https:\/\/site.example\/report\/edit\?id=for-p_1/);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, "web.json"), "utf8")), { projectId: "p_1", proposalUrl: "https://site.example/report/edit?id=for-p_1" }, "the Sheet links to it");
});

test("problems are explained, and the password is never printed", () => {
  const dir = folder();
  assert.match(run("web.mjs", ["start", dir], { fakes: true, env: { ...env, STUDIO_PASSWORD: "" } }).err, /Add STUDIO_PASSWORD/);
  const wrong = run("web.mjs", ["start", dir], { fakes: true, env: { ...env, STUDIO_PASSWORD: "old one" } });
  assert.match(wrong.err, /didn't accept STUDIO_PASSWORD/);
  assert.ok(!(wrong.err + wrong.out).includes("old one"));
  assert.match(run("web.mjs", ["pull", dir], { fakes: true, env }).err, /isn't linked/);
  assert.match(run("web.mjs", ["start", dir], { fakes: true, env: { ...env, FAKE_SITE: "unready" } }).err, /still needs DATAFORSEO_LOGIN/);
});
