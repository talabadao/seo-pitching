#!/usr/bin/env node
// Checks a website against 328 technical SEO and AI search issues.
//
//   node scripts/site-audit.mjs https://example.com --max 200 --out output/<client>/audit
//   node scripts/site-audit.mjs --catalogue > templates/screaming-frog/issue-library.md
//
// Everything happens in lib/site-audit-engine.mjs, which is generated from the web edition: change it there, not here.

import { loadEnv } from "./lib/cli.mjs";

loadEnv();
await import("./lib/site-audit-engine.mjs");
