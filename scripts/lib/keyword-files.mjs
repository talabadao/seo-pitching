// Reads one keyword file: a Semrush CSV export, or JSON saved from dataforseo.mjs.
// → { name, tool, kind, label, sites, keywords: [{ keyword, volume, visits, ranks, monthly? }], competitors, totals? }

import { readFileSync } from "node:fs";
import { basename } from "node:path";

export const cleanDomain = (v) => v.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#\s]/)[0].toLowerCase();
export const sameSite = (a, b) => Boolean(a && b) && (a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`));

function decode(bytes, name) {
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) throw new Error(`${name} is an Excel file. Export it as CSV instead.`);
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : bytes[0] === 0xfe && bytes[1] === 0xff ? "utf-16be" : "utf-8";
  return new TextDecoder(encoding).decode(bytes);
}

/** Rows of cells. The separator is whichever of tab, semicolon and comma the header uses most. */
export function parseTable(text) {
  const src = text.replace(/^\uFEFF/, "").replace(/^sep=.\r?\n/i, "");
  const header = src.slice(0, src.search(/\r?\n|$/));
  const sep = ["\t", ";", ","].map((s) => ({ s, n: header.split(s).length })).sort((a, b) => b.n - a.n)[0].s;
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
    row = [];
    cell = "";
  };
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (src[i + 1] === '"') cell += src[i++];
      else quoted = false;
    } else if (ch === '"' && !cell.trim()) {
      quoted = true;
      cell = "";
    } else if (ch === sep) {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n") endRow();
    else if (ch !== "\r") cell += ch;
  }
  endRow();
  return rows;
}

/** "1,300", "1.3K", "12 000" → a number; blank, "n/a", "-" → null. */
function toNumber(v) {
  const m = (v ?? "").replace(/[\s,\u00a0]/g, "").match(/^([\d.]+)([KM])?$/i);
  return m ? Number(m[1]) * (m[2] ? (m[2].toUpperCase() === "K" ? 1e3 : 1e6) : 1) : null;
}
/** Semrush writes 0 for "not ranking". */
const toRank = (v) => {
  const n = toNumber(v);
  return n && n >= 1 && n <= 100 ? Math.round(n) : null;
};

const DOMAIN_RE = /^(https?:\/\/)?(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}\/?\*?$/i;

function readCsv(text, name, clientDomain) {
  const [header, ...rows] = parseTable(text);
  if (!rows.length) throw new Error(`${name} has no rows under its header.`);
  const col = (re) => header.findIndex((h) => re.test(h));
  const at = { keyword: col(/^keywords?$/i), volume: col(/^(search )?volume$/i), position: col(/^(current )?position$/i), traffic: col(/^((current )?(organic )?traffic|est\.? traffic)$/i), url: col(/^((current )?url|landing page)$/i), domain: col(/^(domain|competitor)$/i) };
  const gap = header.flatMap((h, i) => (DOMAIN_RE.test(h) ? [{ i, domain: cleanDomain(h.replace(/\*$/, "")) }] : []));
  const file = { name, tool: "Semrush", sites: [], keywords: [], competitors: [] };
  if (at.keyword < 0) {
    if (at.domain < 0 || at.traffic < 0) throw new Error(`${name} isn't a keyword export: it has no "Keyword" column. Export Organic Positions, Keyword Magic, Keyword Gap or Organic Competitors as CSV.`);
    const competitors = rows.flatMap((r) => (r[at.domain]?.includes(".") && toNumber(r[at.traffic]) !== null ? [{ domain: cleanDomain(r[at.domain]), traffic: Math.round(toNumber(r[at.traffic])) }] : []));
    return { ...file, kind: "competitors", label: "Organic Competitors", competitors };
  }
  const kind = at.position >= 0 ? "positions" : gap.length >= 2 ? "gap" : at.volume >= 0 ? "keywords" : null;
  if (!kind) throw new Error(`${name} has keywords but no search volume, position or competitor columns.`);
  const hosts = new Map();
  if (kind === "positions" && at.url >= 0) for (const r of rows.slice(0, 500)) if (r[at.url]) hosts.set(cleanDomain(r[at.url]), (hosts.get(cleanDomain(r[at.url])) ?? 0) + 1);
  const sites = kind === "positions" ? [[...hosts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? cleanDomain(clientDomain)] : kind === "gap" ? gap.map((g) => g.domain) : [];
  const keywords = rows.flatMap((r) => {
    const keyword = (r[at.keyword] ?? "").toLowerCase();
    const volume = toNumber(r[at.volume]);
    return keyword ? [{ keyword, volume: volume === null ? null : Math.round(volume), visits: at.traffic >= 0 ? toNumber(r[at.traffic]) : null, ranks: kind === "positions" ? [toRank(r[at.position])] : gap.map((g) => (kind === "gap" ? toRank(r[g.i]) : null)) }] : [];
  });
  return { ...file, kind, label: { positions: "Organic Positions", gap: "Keyword Gap", keywords: "keyword list" }[kind], sites, keywords };
}

function readJsonFile(data, name) {
  if (!Array.isArray(data?.keywords)) throw new Error(`${name} isn't a result of dataforseo.mjs ranked-keywords or keyword-ideas.`);
  const ranked = typeof data.domain === "string";
  const keywords = data.keywords.flatMap((k) => (k.keyword ? [{ keyword: k.keyword.toLowerCase(), volume: k.volume ?? null, visits: k.visits ?? null, ranks: ranked ? [k.position ?? null] : [], ...(k.monthly?.length === 12 ? { monthly: k.monthly } : {}) }] : []));
  return { name, tool: "DataForSEO", kind: ranked ? "positions" : "keywords", label: ranked ? "ranked keywords" : "keyword ideas", sites: ranked ? [cleanDomain(data.domain)] : [], keywords, competitors: [], ...(data.totals ? { totals: data.totals } : {}) };
}

export function readData(path, clientDomain) {
  const name = basename(path);
  let bytes;
  try {
    bytes = readFileSync(path);
  } catch {
    throw new Error(`${path} can't be read.`);
  }
  if (/\.json$/i.test(name)) {
    let data;
    try {
      data = JSON.parse(bytes.toString("utf8"));
    } catch {
      throw new Error(`${name} isn't valid JSON.`);
    }
    return readJsonFile(data, name);
  }
  return readCsv(decode(bytes, name), name, clientDomain);
}
