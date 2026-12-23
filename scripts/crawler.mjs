#!/usr/bin/env node
// Lightweight Screaming-Frog-style technical crawler for the pitching agent — zero dependencies.
//
// Designed to run on Claude Code DESKTOP (open network), since this cloud sandbox blocks crawling
// arbitrary client sites. It crawls a site same-origin, runs on-page + site-level checks, tags every
// finding with an id from templates/screaming-frog/issue-taxonomy.json, and emits rows in the exact
// shape of the Sheet's "Technical" tab:
//   Issue Name | Issue Type | Issue Priority | URLs | % of Total | Impact | Description | How To Fix
//
// It is NOT a full replacement for Screaming Frog (no JS rendering, no PageSpeed/CWV, no link-graph
// crawl of every tab) — it covers the high-value on-page + indexability checks fast. When a real
// Screaming Frog export is available, prefer scripts/sf-import.mjs (parses the CSV) and merge.
//
// Usage:
//   node scripts/crawler.mjs https://www.harbourlodge.com --max 80 [--out tech.json] [--same-host] [--delay 300]
//
// Output: JSON { url, pagesCrawled, score, statusLabel, counts:{P1,P2,P3,passed}, issues:[...] }

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, isMain, parseArgs, writeJson } from "./lib/cli.mjs";

const TAXONOMY = JSON.parse(readFileSync(join(ROOT, "templates", "screaming-frog", "issue-taxonomy.json"), "utf8"));
const TAX = new Map(TAXONOMY.issues.map((i) => [i.id, i]));
const UA = "Mozilla/5.0 (compatible; ArtemisPitchBot/1.0; +https://artemisdigital.com)";

async function fetchPage(url, ms = 15000) {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(ms), redirect: "follow" });
    const ct = r.headers.get("content-type") || "";
    const html = ct.includes("text/html") ? (await r.text()).slice(0, 400000) : "";
    return { status: r.status, finalUrl: r.url, html, ok: r.ok, redirected: r.redirected };
  } catch (e) { return { status: 0, finalUrl: url, html: "", ok: false, error: e.message }; }
}
async function head(url, ms = 10000) {
  try { const r = await fetch(url, { method: "GET", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(ms), redirect: "follow" }); return r.status; }
  catch { return 0; }
}

// --- very small HTML inspectors (regex-based; no DOM dependency) ---
const headOf = (html) => (html.split(/<\/head>/i)[0] ?? html);
const bodyOf = (html) => (html.split(/<\/head>/i)[1] ?? html);
const countMatches = (re, s) => (s.match(re) || []).length;

function inspect(url, page) {
  const findings = []; // ids triggered by THIS page
  const add = (id) => findings.push(id);
  if (!page.html) return { findings, links: [] };
  const html = page.html, hd = headOf(html), bd = bodyOf(html);

  // Title
  const titleAll = countMatches(/<title[\s>]/i, html);
  const titleInHead = countMatches(/<title[\s>]/i, hd);
  if (titleAll === 0) add("title-missing");
  else if (titleInHead === 0) add("title-outside-head");
  else { const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i); const txt = (m?.[1] || "").trim(); if (!txt) add("title-missing"); else if (txt.length > 65) add("title-over-x"); }

  // Meta description
  const metaDescAll = countMatches(/<meta[^>]+name=["']description["']/i, html);
  const metaDescInHead = countMatches(/<meta[^>]+name=["']description["']/i, hd);
  if (metaDescAll === 0) add("meta-desc-missing");
  else if (metaDescInHead === 0) add("meta-desc-outside-head");

  // H1
  const h1 = countMatches(/<h1[\s>]/i, bd || html);
  if (h1 === 0) add("h1-missing"); else if (h1 > 1) add("h1-multiple");
  if (countMatches(/<h2[\s>]/i, bd || html) === 0) add("h2-missing");

  // Canonical
  const canonAll = countMatches(/<link[^>]+rel=["']canonical["']/i, html);
  const canonInHead = countMatches(/<link[^>]+rel=["']canonical["']/i, hd);
  if (canonAll === 0) add("canonical-missing");
  else if (canonInHead === 0) add("canonical-outside-head");

  // Meta robots
  const robotsTag = html.match(/<meta[^>]+name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1]?.toLowerCase() || "";
  const robotsInHead = /<meta[^>]+name=["']robots["']/i.test(hd);
  if (/noindex/.test(robotsTag)) add("directives-noindex");
  if (/nofollow/.test(robotsTag)) add("directives-nofollow");
  if (robotsTag && !robotsInHead) add("directives-outside-head");

  // Viewport
  if (!/<meta[^>]+name=["']viewport["']/i.test(hd)) add("mobile-viewport-missing");

  // Structured data
  if (!/<script[^>]+type=["']application\/ld\+json["']/i.test(html)) add("sd-missing");

  // Images alt
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  let missingAlt = 0, missingAltAttr = 0;
  for (const img of imgs) {
    if (!/\salt=/i.test(img)) missingAltAttr++;
    else if (/\salt=(["'])\s*\1/i.test(img)) missingAlt++;
  }
  if (missingAlt > 0) add("images-missing-alt");
  if (missingAltAttr > 0) add("images-missing-alt-attr");

  // Mixed content (HTTPS page loading http resources)
  if (/^https:/i.test(url) && /(?:src|href)=["']http:\/\//i.test(html)) add("security-mixed-content");

  // Low content
  const textOnly = (bd || html).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const words = textOnly ? textOnly.split(" ").length : 0;
  if (words < 200) add("content-low-word-count");

  // Collect same-origin links to keep crawling
  const links = [];
  const origin = new URL(url).origin;
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)) {
    try { const u = new URL(m[1], url); if (u.origin === origin && /^https?:/.test(u.protocol)) links.push(u.href.replace(/#.*$/, "")); } catch { /* skip */ }
  }
  return { findings, links, meta: { words, images: imgs.length } };
}

async function main() {
  const { flags: f, positional: pos } = parseArgs(process.argv.slice(2));
  const start = pos[0];
  if (!start) { console.error("Usage: node scripts/crawler.mjs <start-url> [--max 80] [--out tech.json] [--delay 300]"); process.exit(1); }
  const startUrl = /^https?:\/\//i.test(start) ? start : `https://${start}`;
  const origin = new URL(startUrl).origin;
  const max = Number(f.max || 80);
  const delay = Number(f.delay || 300);

  // site-level checks
  const [robotsStatus, sitemapStatus, llmsStatus] = await Promise.all([
    head(`${origin}/robots.txt`), head(`${origin}/sitemap.xml`), head(`${origin}/llms.txt`),
  ]);
  const siteFindings = [];
  if (sitemapStatus < 200 || sitemapStatus >= 400) siteFindings.push("sitemap-missing");
  if (llmsStatus < 200 || llmsStatus >= 400) siteFindings.push("llms-txt-missing");
  if (/^http:/i.test(startUrl)) siteFindings.push("security-http");

  // BFS crawl
  const queue = [startUrl]; const seen = new Set([startUrl]);
  const issueUrls = new Map();   // id -> Set(urls)
  const brokenInternal = new Set();
  let pagesCrawled = 0;

  while (queue.length && pagesCrawled < max) {
    const url = queue.shift();
    const page = await fetchPage(url);
    pagesCrawled++;
    if (page.status >= 400 && page.status <= 499) brokenInternal.add(url);
    if (page.status >= 500) { issueUrls.set("response-5xx", (issueUrls.get("response-5xx") || new Set()).add(url)); }
    if (page.status === 0) { issueUrls.set("response-no-response", (issueUrls.get("response-no-response") || new Set()).add(url)); }
    if (/^https:/i.test(url) && /^http:/i.test(page.finalUrl)) issueUrls.set("security-http", (issueUrls.get("security-http") || new Set()).add(url));

    // An error page's own title and headings say nothing about the site, so only working pages are checked.
    const { findings, links } = page.ok ? inspect(url, page) : { findings: [], links: [] };
    for (const id of findings) issueUrls.set(id, (issueUrls.get(id) || new Set()).add(url));
    for (const l of links) { if (!seen.has(l) && seen.size < max * 4) { seen.add(l); if (queue.length + pagesCrawled < max) queue.push(l); } }
    if (delay) await new Promise((r) => setTimeout(r, delay));
  }

  if (issueUrls.get("response-no-response")?.size === pagesCrawled) {
    throw new Error(`${origin} didn't answer, so there is nothing to audit. If this is a cloud session, client sites are blocked here: run it on Desktop or import a Screaming Frog export.`);
  }
  if (brokenInternal.size) issueUrls.set("response-4xx", brokenInternal);

  // site-level findings apply to the domain (count = 1 "URL")
  for (const id of siteFindings) issueUrls.set(id, (issueUrls.get(id) || new Set()).add(origin + "/"));

  // Build rows
  const rows = [...issueUrls.entries()].map(([id, urls]) => {
    const t = TAX.get(id) || { name: id, issueType: "Issue", priority: "Medium", impact: "SEO", description: "", howToFix: "" };
    const count = urls.size;
    return {
      id,
      issueName: t.name,
      issueType: t.issueType,
      issuePriority: t.priority,
      sheetPriority: TAXONOMY.priorityToSheet[t.priority] || "P2",
      urls: count,
      pctOfTotal: pagesCrawled ? +((count / pagesCrawled) * 100).toFixed(2) : 0,
      impact: t.impact,
      description: t.description,
      howToFix: t.howToFix,
      sampleUrls: [...urls].slice(0, 5),
    };
  });
  const prioRank = { High: 0, Medium: 1, Low: 2 };
  rows.sort((x, y) => prioRank[x.issuePriority] - prioRank[y.issuePriority] || y.urls - x.urls);

  const counts = { P1: 0, P2: 0, P3: 0 };
  for (const r of rows) counts[r.sheetPriority] = (counts[r.sheetPriority] || 0) + 1;
  // Simple health score: start 100, subtract weighted penalties, floor 0.
  const penalty = rows.reduce((n, r) => n + (r.issuePriority === "High" ? 9 : r.issuePriority === "Medium" ? 4 : 1.5) * Math.min(1, r.pctOfTotal / 100 + 0.25), 0);
  const score = Math.max(0, Math.min(100, Math.round(100 - penalty)));
  const statusLabel = score < 60 ? "Action Required" : score < 80 ? "Needs Work" : "Search & AI Ready";

  const result = {
    source: `Site crawl of ${pagesCrawled} pages`, url: origin, crawledAt: new Date().toISOString(), pagesCrawled,
    robotsTxt: robotsStatus >= 200 && robotsStatus < 400, sitemapXml: sitemapStatus >= 200 && sitemapStatus < 400, llmsTxt: llmsStatus >= 200 && llmsStatus < 400,
    score, statusLabel, counts, issueCount: rows.length, issues: rows,
  };
  if (typeof f.out === "string") { writeJson(f.out, result); console.error(`Wrote ${f.out}: ${pagesCrawled} pages, ${rows.length} issue types, score ${score}`); }
  else console.log(JSON.stringify(result, null, 2));
}

if (isMain(import.meta.url)) main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
