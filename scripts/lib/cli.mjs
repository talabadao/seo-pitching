// Shared by every script: command-line flags, API keys, and "was this file run directly?".

import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** The folder this tool lives in (the clone, or the installed plugin). */
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Where a teammate's own keys are kept, outside any repo, so they survive plugin updates. */
export const USER_ENV = join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "seo-pitching", ".env");

/** Key files, strongest first. A variable already set in the shell beats all of them. */
export const ENV_FILES = [resolve(".env"), USER_ENV, join(ROOT, ".env")];

/** Load keys from the .env files into process.env. Returns the files that were read. */
export function loadEnv(files = ENV_FILES) {
  const read = [];
  for (const file of [...new Set(files)]) {
    if (!existsSync(file)) continue;
    read.push(file);
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!m) continue;
      const value = m[2].replace(/^(["'])(.*)\1$/, "$2");
      if (value && !process.env[m[1]]) process.env[m[1]] = value;
    }
  }
  return read;
}

/** `--flag value`, `--flag` (true) and positional arguments. A negative number counts as a value. */
export function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) {
      positional.push(argv[i]);
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) flags[argv[i].slice(2)] = true;
    else flags[argv[i].slice(2)] = argv[++i];
  }
  return { flags, positional };
}

/** True when the module was started with `node <file>` rather than imported. Works for paths with spaces and links. */
export function isMain(moduleUrl) {
  return Boolean(process.argv[1]) && moduleUrl === pathToFileURL(realpathSync(process.argv[1])).href;
}

export function writeJson(path, data) {
  mkdirSync(dirname(resolve(path)), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
}

/** Stop with a message for the person at the keyboard. */
export function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

/** The team's own ids and links (config/team.json). */
export function teamConfig() {
  return JSON.parse(readFileSync(join(ROOT, "config", "team.json"), "utf8"));
}

/** The team's AI Brand Mention site. */
export const studioUrl = () => (process.env.STUDIO_URL || teamConfig().studioUrl).replace(/\/$/, "");

/** Calls the site, signed in with the team password. A body makes it a POST. Throws an Error worded for the person. */
export async function studioFetch(path, body) {
  const password = process.env.STUDIO_PASSWORD;
  let res;
  try {
    res = await fetch(studioUrl() + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", ...(password ? { Authorization: `Bearer ${password}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new Error(`${studioUrl()} can't be reached from here.`);
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401) throw new Error(password ? "The site didn't accept STUDIO_PASSWORD. Ask the team for the current password." : "The site needs the team password. Add STUDIO_PASSWORD to your key file.");
  if (!res.ok || !data) throw new Error(data?.error ?? `The site answered with error ${res.status}.`);
  return data;
}
