#!/usr/bin/env node
// Import a Screaming Frog "Issues" export (CSV) — the authoritative source of SEO issues — and turn it into
// Technical-tab rows, optionally merging any new issue types into templates/screaming-frog/issue-taxonomy.json.
//
// WHY this instead of scraping screamingfrog.co.uk: the SF website is behind a bot wall, and bypassing it is
// off-limits. We don't need to — Screaming Frog's own export already lists every issue it found with the exact
// columns we want, and it's always current for the crawled site. Export it from SF:
//   Issues tab → "Export", or  Bulk Export → Issues → "Issues Overview Report".
// Expected columns (SF's default): Issue Name, Issue Type, Issue Priority, URLs, % of Total, Description, How To Fix.
//
// Usage:
//   node scripts/sf-import.mjs <issues_export.csv> [--out output/tech.json] [--update-taxonomy]
//   node scripts/sf-import.mjs <issues_export.csv> --update-taxonomy   # also add unseen issues to the taxonomy
//
// Output JSON rows match the Technical tab: { id, issueName, issueType, issuePriority, sheetPriority,
//   urls, pctOfTotal, impact, description, howToFix }. 'impact' and 'id' come from the taxonomy when the
// issue name is known; unknown issues get a generated id and a best-guess impact (flagged review:true).

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, isMain, writeJson } from "./lib/cli.mjs";

const TAX_PATH = join(ROOT, "templates", "screaming-frog", "issue-taxonomy.json");

// --- minimal RFC-4180 CSV parser (handles quotes, "" escapes, commas & newlines inside quotes) ---
export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  text = text.replace(/^\uFEFF/, ""); // strip BOM
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\r") { /* ignore */ }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

// Map an SF priority to the Sheet's P-tag. (The Technical tab shows P0/P1/P2; High→P1 by default, but a
// crawl-blocking High can be escalated to P0 by hand.)
const SHEET_PRIORITY = { High: "P1", Medium: "P2", Low: "P3" };

// Guess SEO/GEO impact for an unknown issue from keywords in its name.
function guessImpact(name) {
  const n = name.toLowerCase();
  if (/(structured data|schema|json-ld|rich result|llms)/.test(n)) return "SEO + GEO";
  if (/(canonical|redirect|response code|4xx|5xx|indexab|sitemap|robots|hreflang|crawl|title|meta|h1|h2)/.test(n)) return "SEO";
  if (/(readability|spelling|accessib|contrast|mobile|cls|layout)/.test(n)) return "GEO + UX";
  if (/(open graph|social|citation|answer)/.test(n)) return "GEO";
  return "SEO";
}

function loadTaxonomy() {
  const tax = JSON.parse(readFileSync(TAX_PATH, "utf8"));
  const byName = new Map(tax.issues.map((i) => [i.name.toLowerCase(), i]));
  return { tax, byName };
}

function main() {
  const args = process.argv.slice(2);
  const outFlag = args.indexOf("--out");
  const outPath = outFlag >= 0 ? args[outFlag + 1] : null;
  const csvPath = args.find((a, i) => !a.startsWith("--") && !(outFlag >= 0 && i === outFlag + 1));
  const updateTax = args.includes("--update-taxonomy");
  if (!csvPath) {
    console.error("Usage: node scripts/sf-import.mjs <issues_export.csv> [--out output/tech.json] [--update-taxonomy]");
    process.exit(1);
  }

  const rows = parseCsv(readFileSync(csvPath, "utf8"));
  if (!rows.length) { console.error("Empty CSV."); process.exit(1); }

  // Locate columns by header (SF's export headers), case-insensitive; fall back to positional.
  const header = rows[0].map((h) => h.trim().toLowerCase());
  if (!header.includes("issue name")) {
    console.error(`ERROR: this isn't a Screaming Frog issues export (no "Issue Name" column; found: ${header.slice(0, 6).join(", ")}). Export it with Bulk Export → Issues → Issues Overview Report.`);
    process.exit(1);
  }
  const col = (names, fallback) => { for (const nm of names) { const i = header.indexOf(nm); if (i >= 0) return i; } return fallback; };
  const ci = {
    name: col(["issue name"], 0),
    type: col(["issue type"], 1),
    priority: col(["issue priority"], 2),
    urls: col(["urls", "url"], 3),
    pct: col(["% of total", "percentage of total"], 4),
    desc: col(["description"], 5),
    fix: col(["how to fix"], 6),
  };

  const { tax, byName } = loadTaxonomy();
  const added = [];
  const out = rows.slice(1).map((r) => {
    const name = (r[ci.name] || "").trim();
    if (!name) return null;
    const known = byName.get(name.toLowerCase());
    const priority = (r[ci.priority] || known?.priority || "Medium").trim();
    const urls = Number(String(r[ci.urls] || "").replace(/[^0-9.]/g, "")) || 0;
    const pct = Number(String(r[ci.pct] || "").replace(/[^0-9.]/g, "")) || 0;
    const description = (r[ci.desc] || known?.description || "").trim();
    const howToFix = (r[ci.fix] || known?.howToFix || "").trim();
    const impact = known?.impact || guessImpact(name);
    const id = known?.id || `sf-${slug(name)}`;
    if (!known && updateTax && !added.find((a) => a.id === id)) {
      added.push({ id, name, category: "Imported", issueType: (r[ci.type] || "Issue").trim(), priority, impact, description, howToFix });
    }
    return {
      id, issueName: name,
      issueType: (r[ci.type] || known?.issueType || "Issue").trim(),
      issuePriority: priority,
      sheetPriority: SHEET_PRIORITY[priority] || "P2",
      urls, pctOfTotal: pct,
      impact, description, howToFix,
      review: known ? undefined : true,
    };
  }).filter(Boolean);

  const prioRank = { High: 0, Medium: 1, Low: 2 };
  out.sort((a, b) => (prioRank[a.issuePriority] ?? 1) - (prioRank[b.issuePriority] ?? 1) || b.urls - a.urls);

  if (updateTax && added.length) {
    tax.issues.push(...added);
    tax.issues.sort((a, b) => (a.category || "").localeCompare(b.category || "") || a.name.localeCompare(b.name));
    writeFileSync(TAX_PATH, JSON.stringify(tax, null, 2) + "\n");
    console.error(`Added ${added.length} new issue(s) to the taxonomy: ${added.map((a) => a.name).join("; ")}`);
  }

  const result = { source: "Screaming Frog issues export", count: out.length, newToTaxonomy: added.length, issues: out };
  if (outPath) { writeJson(outPath, result); console.error(`Wrote ${outPath}: ${out.length} issues (${added.length} new).`); }
  else console.log(JSON.stringify(result, null, 2));
}

if (isMain(import.meta.url)) main();
