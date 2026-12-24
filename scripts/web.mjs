#!/usr/bin/env node
// Works with a project on the team's AI Brand Mention site: starts a run there and brings the results back here.
//
//   node scripts/web.mjs start output/harbour-lodge --only answers [--prompts prompts.txt]
//        Makes a linked project from brief.json and asks its questions on ChatGPT and Google AI Overview.
//        Without --only answers the site also fetches competitors, keywords and traffic from DataForSEO and audits the
//        website, on the team's accounts. Options: --count 20 (questions, when there is no prompts file), --agency hop|artemis
//   node scripts/web.mjs wait output/harbour-lodge
//        Follows the run (it takes a few minutes) and then does the same as pull.
//   node scripts/web.mjs pull output/harbour-lodge [--seo]
//        Writes geo.json. With --seo also keywords.json, traffic.json and rankings.json, replacing the ones here.
//
// The link is kept in output/<client-slug>/web.json. Needs STUDIO_PASSWORD, the site's team password, in your key file.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fail, isMain, loadEnv, parseArgs, studioFetch, studioUrl, writeJson } from "./lib/cli.mjs";

loadEnv();

const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fail(`${path} is missing or isn't valid JSON.`);
  }
};
const linkOf = (dir) => (existsSync(join(dir, "web.json")) ? readJson(join(dir, "web.json")) : fail(`${dir} isn't linked to a project yet. Run: node scripts/web.mjs start ${dir}`));

/** The run's request, from the brief. The first market is the main one; at most three more are compared. */
export function requestFrom(brief, flags, prompts) {
  const place = (v) => (typeof v === "string" && v.trim() ? [v.trim()] : []);
  const locations = [...new Set([...(brief.targetMarkets ?? []), ...(brief.targetMarkets?.length ? [] : place(brief.location))])].slice(0, 4);
  return {
    url: brief.website || brief.domain,
    brandName: brief.client,
    category: [brief.industry, brief.location].filter(Boolean).join(" in "),
    locations,
    competitors: (brief.competitors ?? []).map((c) => c.domain || c.name).filter(Boolean).slice(0, 10),
    ...(prompts.length ? { prompts } : { promptCount: Number(flags.count) || 10 }),
    ...(flags.only === "answers" ? { only: "answers" } : {}),
    ...(typeof flags.agency === "string" || brief.agency ? { agency: typeof flags.agency === "string" ? flags.agency : brief.agency } : {}),
  };
}

async function start(dir, flags) {
  const brief = readJson(join(dir, "brief.json"));
  if (!brief.client || !(brief.website || brief.domain)) fail("brief.json needs the client's name and website.");
  const prompts = typeof flags.prompts === "string" ? readFileSync(flags.prompts, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")) : [];
  const link = existsSync(join(dir, "web.json")) ? readJson(join(dir, "web.json")) : {};
  const linked = link.projectId ?? null;
  const made = await studioFetch("/api/pitch/auto", { ...requestFrom(brief, flags, prompts), ...(linked ? { projectId: linked } : {}) });
  writeJson(join(dir, "web.json"), { ...link, projectId: made.projectId, site: studioUrl() });
  console.log(`${linked ? "Running again" : "Project made and running"}: ${studioUrl()}/proposal-pitching?view=projects`);
  console.log(`Follow it with: node scripts/web.mjs wait ${dir}`);
}

async function pull(dir, flags) {
  const link = linkOf(dir);
  const { projectId } = link;
  const { files, job } = await studioFetch(`/api/pitch/projects/${projectId}/export`);
  if (!files.geo) fail("The project has no AI answers yet.");
  for (const name of flags.seo ? ["geo", "keywords", "traffic", "rankings"] : ["geo"]) {
    if (files[name]) {
      writeJson(join(dir, `${name}.json`), files[name]);
      console.log(`Wrote ${join(dir, `${name}.json`)}`);
    } else console.log(`NOTE: the project has no ${name} data.`);
  }
  const h = files.geo.headline;
  console.log(`AI visibility ${h.visibilityPct}%, #${h.rank} of ${h.brandsNamed} brands, from ${h.totalAnswers} answers on ${files.geo.meta.reportDateIso}.`);
  if (job?.reportId) {
    const url = `${studioUrl()}/report/edit?id=${job.reportId}`;
    // For the Sheet. A proposal pushed from here is newer than the run's own draft, so its link stays.
    if (!link.proposalUrl) writeJson(join(dir, "web.json"), { ...link, proposalUrl: url });
    console.log(`Draft on the site: ${url}`);
  }
}

async function wait(dir, flags) {
  const { projectId } = linkOf(dir);
  const said = new Map();
  for (;;) {
    const { job } = await studioFetch(`/api/pitch/auto/${projectId}`);
    if (!job) fail("There is no run for this project.");
    for (const s of job.steps) {
      const line = `${s.id}: ${s.state}${s.note && s.state !== "working" ? `. ${s.note}` : ""}`;
      if (s.state !== "waiting" && said.get(s.id) !== line) console.log(line);
      said.set(s.id, line);
    }
    if (job.status === "failed") fail(`The run stopped: ${job.error}`);
    if (job.status === "done") break;
    await new Promise((r) => setTimeout(r, Number(process.env.WEB_POLL_MS) || 5000));
  }
  await pull(dir, flags);
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const [command, dir] = positional;
  const run = { start, wait, pull }[command];
  if (!run || !dir) fail("Usage: node scripts/web.mjs start|wait|pull output/<client-slug>");
  if (!existsSync(dir)) fail(`${dir} doesn't exist.`);
  await run(dir, flags);
}

if (isMain(import.meta.url)) main().catch((e) => fail(e.message));
