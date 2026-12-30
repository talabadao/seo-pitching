# Reference: Data sources

Two input channels: **live data** through treg or DataForSEO (primary; `market-data.md` covers a whole pitch) and
**pasted Semrush screenshots / CSV** (fallback, and for data only Semrush has).

## DataForSEO (`scripts/dataforseo.mjs`)
For single questions. Key: `TREG_TOKEN`, or `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD`, in your key file (see pitch-setup). All commands print JSON; add `--dry-run` to see
the request without spending credits, `--raw` for the full envelope.

| Command | Use |
| --- | --- |
| `domain-overview <domain>` | Organic traffic + keyword count (competitor table, Overview block B) |
| `ranked-keywords <domain> --limit 200` | Keywords a domain ranks for (Overview block A, Keywords tab) |
| `competitors <domain>` | Competing domains (General Information, competitor discovery) |
| `search-volume "kw1,kw2,..."` | Exact volumes for a hand-picked keyword list (Keywords tab) |
| `keyword-ideas "<seed>" --limit 300` | Expand a seed into related keywords + volumes (Keywords tab) |
| `serp "<keyword>" --depth 10` | Top-10 organic SERP (who ranks where — competitor proof) |

Always pass the right market: `--location "Australia" --language "English"` (or `--location-code` /
`--language-code`). Run once per target market when the pitch spans several (AU/NZ/UK/US, or VN).

Cost: DataForSEO charges per call/row — prefer one `ranked-keywords`/`keyword-ideas` pull with a sensible
`--limit` over many small calls. Cache results in `output/<client-slug>/`.

## Semrush screenshots / CSV (ingest → visualise natively)
The team often pastes **Semrush screenshots** (organic positions, domain overview, competitor comparison,
keyword gap). When a member pastes or attaches one:
1. **Read the image** and extract the numbers into a small table (domain, authority score, organic traffic,
   organic keywords, positions, volumes, etc.). The competitor-comparison screenshot maps directly to the
   General Information + Overview competitor tables.
2. **Rebuild it natively in the Sheet** — real cells + a native Sheet chart (bar/column), not the image.
   This is what the member asked for: "visualise it in the Sheet" instead of pasting a picture.
3. **Credit the source** in an adjacent cell/footnote: `Source: Semrush (screenshot, <date>)`.
4. If a CSV export is provided instead, parse it directly (more reliable than OCR) and keep Semrush's numbers.

### What Semrush has that DataForSEO may not (keep accepting screenshots for these)
- Authority Score, Traffic share / branded-vs-branded split visuals, keyword-gap Venn, and the specific
  competitor-comparison view the team uses. Use DataForSEO for live keyword/volume/rank/competitor pulls;
  use Semrush paste for these extra views.

## Attribution rule
Every block on a tab says where its numbers came from: `Data: DataForSEO`, `Source: Semrush (screenshot,
<date>)`, `Source: GEO snapshot`, or `Source: Screaming Frog`. Never present a rebuilt Semrush figure without
crediting Semrush.
