import assert from "node:assert/strict";
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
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
  assert.match(run("forecast.mjs", ["--baseline", "1,200", "--open", "9000"]).err, /Write 1200/);
  assert.match(run("forecast.mjs", ["--open", "9000"]).err, /organic visits now/);
  assert.match(run("forecast.mjs", ["--baseline", "10", "--addressable", "9000"]).err, /old model/);
  const file = join(temp(), "keywords.json");
  writeFileSync(file, JSON.stringify({ source: "x", keywords: [{ category: "A", keyword: "a", volume: 100 }] }));
  assert.match(run("forecast.mjs", ["--baseline", "10", "--keywords", file]).err, /doesn't say where the client ranks/);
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
