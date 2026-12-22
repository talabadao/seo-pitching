# Reference: GEO visibility snapshot (AI visibility)

Ported from `artemisconsole/ai-brand-mention` (Brand Mentions engine) into `scripts/geo-snapshot.mjs`.
It measures how often AI answer engines name the client vs competitors — the thing Semrush doesn't show.

## The command
```bash
node scripts/geo-snapshot.mjs \
  --brand "<Client>" --domain <domain> --market "<Market>" --country <cc> --language <ll> \
  --generate-prompts 30 \                 # or: --prompts prompts.txt
  [--engines chatgpt,aiOverview] \        # add claude only if you extend the script
  [--competitors "A,B,C"] \               # optional seeds; competitors are auto-detected from answers
  [--aliases "Alt Name"] \
  --out output/geo.json
```
Keys: `OPENAI_API_KEY` (ChatGPT answers via Responses API + web search, and brand extraction),
`SERPAPI_KEY` (Google AI Overview). No keys? add `--mock` for a deterministic keyless dry run to see the
output shape.

## Methodology (matches the PDF)
- Ask N unbranded buyer prompts on each engine; read which brands each answer names (order = position).
- **Visibility %** = answers naming a brand ÷ total answers.
- **Share of Voice** = a brand's mentions ÷ all brand mentions.
- **Per-engine visibility**, **per-prompt coverage** (engines naming the client ÷ engines answering),
  **listed-first** counts, **competitor ranking**, and **citation sources** (domains AI cites most).

## Output (`output/geo.json`)
```
meta{brand,domain,market,engines,promptCount}
headline{visibilityPct,sovPct,rank,brandsNamed,totalAnswers,listedFirst}
geoSnapshot{totalMentions,totalBrandsNamed,othersSharePct,competitors[],competitorOpportunityNote}
byEngine[]            # ChatGPT vs Google AI Overview visibility
citationSources[]     # "Where AI gets its answers"
prompts[]             # per-prompt: which engines named the client, who was named instead, coverage%
```
`geoSnapshot` matches `schema/proposal-data.schema.json#/properties/geoSnapshot`.

## Putting it in the pitch — two options (member chooses)
1. **Embed in the Sheet** (default): on the Overview tab, drop
   - `AI Visibility` = `headline.visibilityPct`, `GEO Report` title/link;
   - a small **competitor ranking** table (name · visibility% · SOV% · listed-first) + a native bar chart;
   - a **by-engine** mini-table and the top **citation sources**;
   - the **prompt coverage gaps** (prompts where the client scored 0% and who was named instead) feed
     Overview → CHALLENGES and the hand-off talking points.
2. **Link the full report**: run/keep the rich HTML/PDF snapshot (the "heads on pillows" styled report from
   ai-brand-mention) and link it from the `GEO Report` cell — the "2 versions + link" approach.

Default = embed the summary table + chart **and** link the full report.

## Costs & pacing
Each prompt = 1 ChatGPT call (+ web search) + up to 2 SerpApi credits + 1 small analysis call. 30 prompts ×
2 engines ≈ 60 answers. The script paces calls (250ms) and caps sources; keep `--generate-prompts` at
20–30 for a pitch. Run on Desktop or any environment where `api.openai.com` and `serpapi.com` are reachable
(not this restricted cloud sandbox).

## Phase-2 refinements (parity with ai-brand-mention)
- Reuse ai-brand-mention's prompt-suggestion grouping (Comparisons, Worth it?, Best-for, Right-fit) and
  brand canonicalisation (roll properties up to parent brands) for cleaner competitor lists.
- Optional Claude engine (`askClaude`) for a third data point.
- Generate the styled HTML/PDF snapshot for the "link" option.
