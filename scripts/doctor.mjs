#!/usr/bin/env node
// Checks that this machine is ready to run a pitch, and says what to do about anything that isn't.
//
//   node scripts/doctor.mjs            check the setup
//   node scripts/doctor.mjs --init     first create your key file, if you don't have one
//   node scripts/doctor.mjs --online   also ask each service whether the key works (free calls)
//
// Never prints a key. Exit code 1 when nothing beyond the offline steps can run.

import { chmodSync, copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { ENV_FILES, ROOT, SHARED_ENV, USER_ENV, isMain, loadEnv, parseArgs } from "./lib/cli.mjs";

const SERVICES = [
  {
    name: "OpenAI",
    keys: ["OPENAI_API_KEY"],
    unlocks: "GEO snapshot (ChatGPT answers)",
    get: "https://platform.openai.com/api-keys",
    check: async () => {
      await getJson("https://api.openai.com/v1/models", { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` });
      return "works";
    },
  },
  {
    name: "SerpApi",
    keys: ["SERPAPI_KEY"],
    unlocks: "GEO snapshot (Google AI Overview)",
    get: "https://serpapi.com/manage-api-key",
    check: async () => {
      const a = await getJson(`https://serpapi.com/account.json?api_key=${encodeURIComponent(process.env.SERPAPI_KEY)}`);
      return `works, ${a.total_searches_left ?? "?"} searches left`;
    },
  },
  {
    name: "DataForSEO",
    keys: ["DATAFORSEO_LOGIN", "DATAFORSEO_PASSWORD"],
    unlocks: "competitors, rankings and search volumes",
    get: "https://app.dataforseo.com/api-access",
    check: async () => {
      const auth = Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString("base64");
      const d = await getJson("https://api.dataforseo.com/v3/appendix/user_data", { Authorization: `Basic ${auth}` });
      const left = d.tasks?.[0]?.result?.[0]?.money?.balance;
      return `works${left === undefined ? "" : `, $${Number(left).toFixed(2)} left`}`;
    },
  },
];

async function getJson(url, headers = {}) {
  let res;
  try {
    res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  } catch {
    throw new Error("can't be reached from here (network blocked or offline)");
  }
  if (res.status === 401 || res.status === 403) throw new Error("rejected the key");
  if (!res.ok) throw new Error(`answered with error ${res.status}`);
  return res.json();
}

async function main() {
  const { flags } = parseArgs(process.argv.slice(2));

  if (flags.init && !ENV_FILES.some(existsSync)) {
    mkdirSync(dirname(USER_ENV), { recursive: true });
    copyFileSync(join(ROOT, ".env.example"), USER_ENV);
    chmodSync(USER_ENV, 0o600);
    console.log(`Created your key file: ${USER_ENV}\nOpen it, paste your keys after the = signs, save, and run this check again.\n`);
  }
  const files = loadEnv(ENV_FILES);
  const ownPageSpeed = Boolean(process.env.PAGESPEED_API_KEY);
  loadEnv([SHARED_ENV]);
  const major = Number(process.versions.node.split(".")[0]);
  console.log(`${major >= 18 ? "OK      " : "PROBLEM "} Node ${process.versions.node}${major >= 18 ? "" : ": version 18 or newer is needed, from https://nodejs.org"}`);
  console.log(files.length ? `OK       Keys read from ${files.join(" and ")}` : `MISSING  No key file. Run: node "${join(ROOT, "scripts", "doctor.mjs")}" --init`);

  let ready = 0;
  for (const s of SERVICES) {
    const missing = s.keys.filter((k) => !process.env[k]);
    if (missing.length) {
      console.log(`MISSING  ${s.name}: add ${missing.join(" and ")}. Needed for ${s.unlocks}. Get it at ${s.get}`);
      continue;
    }
    if (flags.online) {
      try {
        console.log(`OK       ${s.name}: ${await s.check()}`);
      } catch (e) {
        console.log(`PROBLEM  ${s.name} ${e.message}`);
        continue;
      }
    } else {
      console.log(`OK       ${s.name}: key set (add --online to test it)`);
    }
    ready++;
  }
  // Optional, so it isn't counted as missing. Testing it would mean measuring a page, which takes a minute.
  console.log(process.env.PAGESPEED_API_KEY ? `OK       PageSpeed: ${ownPageSpeed ? "your own key" : "the shared key"}, the site audit measures loading speed` : "OPTIONAL PageSpeed: a free PAGESPEED_API_KEY adds loading speed to the site audit. Get it at https://developers.google.com/speed/docs/insights/v5/get-started");
  console.log("OK       Site audit, forecast, Screaming Frog import and report file: no key needed");
  if (major < 18 || !ready) process.exitCode = 1;
}

if (isMain(import.meta.url)) await main();
