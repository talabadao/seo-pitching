import assert from "node:assert/strict";
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { test } from "node:test";
import { ROOT } from "../scripts/lib/cli.mjs";
import { run, temp } from "./helpers.mjs";

test("the forecast matches the web edition", () => {
  const r = run("forecast.mjs", ["--self-test"]);
  assert.equal(r.code, 0);
  assert.match(r.out, /PASS/);
});

test("scripts run from a folder with spaces in its name", () => {
  const dir = join(temp(), "my repo");
  for (const d of ["scripts", "config", "templates"]) cpSync(join(ROOT, d), join(dir, d), { recursive: true });
  const r = spawnSync(process.execPath, [join(dir, "scripts", "forecast.mjs"), "--self-test"], { encoding: "utf8" });
  assert.match(r.stdout, /PASS/);
});

test("the forecast refuses inputs it can't read or doesn't have", () => {
  assert.match(run("forecast.mjs", ["--baseline", "1,200", "--addressable", "9000"]).err, /Write 1200/);
  assert.equal(run("forecast.mjs", ["--addressable", "9000"]).code, 1);
});

test("the setup check creates a private key file and never prints a key", () => {
  const first = run("doctor.mjs", ["--init"]);
  assert.equal(first.code, 1);
  assert.match(first.out, /Created your key file/);
  const file = join(first.cwd, "config", "seo-pitching", ".env");
  assert.ok(existsSync(file));
  writeFileSync(file, "OPENAI_API_KEY=sk-very-secret\n");
  const second = run("doctor.mjs", [], { cwd: first.cwd });
  assert.equal(second.code, 0, second.out);
  assert.match(second.out, /OK {7}OpenAI/);
  assert.match(second.out, /MISSING {2}SerpApi/);
  assert.match(second.out, /OK {7}PageSpeed: the shared key/);
  assert.ok(!second.out.includes("sk-very-secret"));
});

test("a Screaming Frog export becomes tagged issues, and another CSV is refused", () => {
  const dir = temp();
  writeFileSync(join(dir, "sf.csv"), '\uFEFF"Issue Name","Issue Type","Issue Priority","URLs","% of Total","Description","How To Fix"\n"H1: Missing","Issue","Medium","12","30.5","No, ""H1""","Add one"\n"Response Codes: Internal Client Error (4xx)","Issue","High","3","7.5","",""\n');
  const r = run("sf-import.mjs", ["--out", join(dir, "tech.json"), join(dir, "sf.csv")]);
  assert.equal(r.code, 0, r.err);
  const tech = JSON.parse(readFileSync(join(dir, "tech.json"), "utf8"));
  assert.equal(tech.issues[0].id, "response-4xx");
  assert.equal(tech.issues[1].description, 'No, "H1"');
  assert.equal(tech.source, "Screaming Frog issues export");
  writeFileSync(join(dir, "kw.csv"), "Keyword,Volume\nhotel,100\n");
  assert.match(run("sf-import.mjs", [join(dir, "kw.csv")]).err, /isn't a Screaming Frog issues export/);
});

test("every skill has a name and description, and the files it points to exist", () => {
  const skills = join(ROOT, ".claude", "skills");
  for (const name of readdirSync(skills)) {
    const text = readFileSync(join(skills, name, "SKILL.md"), "utf8");
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: `), name);
    for (const [, path] of text.matchAll(/`((?:references|scripts|schema|config|templates)\/[\w./-]+\.\w+)`/g)) {
      const full = path.startsWith("references/") ? join(skills, name, path) : join(ROOT, path);
      assert.ok(existsSync(full), `${name} points to ${path}`);
    }
  }
});

test("the site audit finds a broken link and a missing title, and its CSV becomes tagged issues", async () => {
  const dir = temp();
  // The site runs in its own process, because run() blocks this one.
  const site = spawn(process.execPath, ["-e", `
    const page = (title, body) => '<!doctype html><html lang="en"><head>' + title + '</head><body>' + body + '</body></html>';
    const pages = { "/": page("<title>Home of the test hotel by the lake</title>", '<h1>Hotel</h1><a href="/rooms">Our rooms</a> <a href="/gone">Old offer</a>'), "/rooms": page("", "<h1>Rooms</h1>") };
    const server = require("node:http").createServer((q, r) => { r.writeHead(pages[q.url] ? 200 : 404, { "content-type": "text/html" }); r.end(pages[q.url] ?? "not found"); });
    server.listen(0, "127.0.0.1", () => console.log(server.address().port));`]);
  try {
    const [port] = await once(site.stdout, "data");
    const r = run("site-audit.mjs", [`http://127.0.0.1:${String(port).trim()}/`, "--out", join(dir, "audit")]);
    assert.equal(r.code, 0, r.err);
    const audit = JSON.parse(readFileSync(join(dir, "audit", "audit.json"), "utf8"));
    assert.equal(audit.pages, 2);
    assert.match(audit.findings.find((f) => f.id === "response-codes/internal-client-error-4xx").hits[0].url, /\/gone$/);
    assert.match(audit.findings.find((f) => f.id === "page-titles/page-title-missing").hits[0].url, /\/rooms$/);

    assert.equal(run("sf-import.mjs", [join(dir, "audit", "issues.csv"), "--out", join(dir, "tech.json")]).code, 0);
    const { issues } = JSON.parse(readFileSync(join(dir, "tech.json"), "utf8"));
    assert.ok(issues.some((i) => i.id === "response-4xx" && i.urls === 1));
    assert.deepEqual(issues.filter((i) => i.review).map((i) => i.issueName), [], "every issue the audit reports is in the taxonomy");
  } finally {
    site.kill();
  }
});

test("the taxonomy has the whole library, and every id once", () => {
  const { issues } = JSON.parse(readFileSync(join(ROOT, "templates", "screaming-frog", "issue-taxonomy.json"), "utf8"));
  assert.equal(issues.filter((i) => !i.own).length, 324);
  assert.equal(new Set(issues.map((i) => i.id)).size, issues.length);
});

test("every issue in the library is explained: when it counts, an example and steps", () => {
  const library = readFileSync(join(ROOT, "templates", "screaming-frog", "issue-library.md"), "utf8");
  const entries = library.split(/^### /m).slice(1);
  assert.equal(entries.length, 328);
  for (const e of entries) assert.ok(e.includes("**When:**") && e.includes("```") && /^1\. /m.test(e), e.split("\n")[0]);
});

test("the shared key file only holds the free PageSpeed key, and a person's own key wins", () => {
  const keys = [...readFileSync(join(ROOT, "config", "shared.env"), "utf8").matchAll(/^([A-Z_]+)=\S/gm)].map((m) => m[1]);
  assert.deepEqual(keys, ["PAGESPEED_API_KEY"], "the repo is public: no other key belongs here");
  const { cwd } = run("doctor.mjs", ["--init"]);
  writeFileSync(join(cwd, "config", "seo-pitching", ".env"), "PAGESPEED_API_KEY=mine\n");
  assert.match(run("doctor.mjs", [], { cwd }).out, /OK {7}PageSpeed: your own key/);
});
