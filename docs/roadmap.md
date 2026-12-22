# Roadmap

## Phase 1 — Repo scaffold ✅ (this commit)
- Skill (`.claude/skills/seo-pitching/SKILL.md`) + per-tab references.
- `CLAUDE.md` guardrails; team-facing `README.md`.
- Working zero-dependency scripts:
  - `forecast.mjs` (deterministic, `--self-test` passes),
  - `dataforseo.mjs` (6 commands, dry-run verified),
  - `geo-snapshot.mjs` (OpenAI + SerpApi; `--mock` pipeline verified),
  - `crawler.mjs` (SF-style; smoke-tested on a live site).
- `schema/` (pitch-input + copied proposal-data), Screaming Frog `issue-taxonomy.json`, input template.

## Phase 2 — Standardise the Google output template ◐ (mostly done)
- [x] **Master template created** — `MASTER - SEO/GEO Pitch Template`
      (`1eyPvoTidasCIzkO2QSATc3hhx59yRbCkG2-rDxSUUHE`, owned by tin@artemisdigital.com), a cleaned copy of the
      Sydney Lodges template. Id + sheet ids + full cell map recorded in `references/sheet-build.md`.
- [x] Cell ranges + formulas per tab locked (delta `=E−D` formula preserved; all refs in sheet-build.md).
- [x] **Forecast methodology = deterministic** — mapped onto the master's Historical/Conservative/Optimistic
      (Conservative = default run, Optimistic = higher-scenario run) + AI Visibility-% ramp.
- [x] **GEO-in-sheet = embed summary + link** — inline AI Visibility % + GEO Report link, plus a GEO embed
      block added to Overview (`D30↓`: competitor ranking, by-engine, cited sources, full-report link).
- [ ] Add native charts to the master: forecast (Historical/Conservative/Optimistic) line + AI-Visibility line
      already exist in the Sydney Lodges copy; add the GEO competitor bar chart to the master (currently the
      agent adds it at fill time).
- [x] `scripts/sf-import.mjs` — parse a Screaming Frog Issues CSV → Technical rows + grow the taxonomy
      (`--update-taxonomy`). Authoritative source for the full issue set (we don't scrape SF's bot-walled site).
- [ ] Semrush screenshot → native-chart rebuild recipe (concrete worked example).

## Phase 3 — Test on a live Asana pitch & iterate ◐ (run 1 done → continue on Desktop)
See **`docs/HANDOFF.md`** for the full Desktop agenda (artifacts, decisions, TODOs).
- [x] Run 1 (cloud, partial): JW Marriott Hotel Jakarta Dining — cloned master, filled General Information +
      Keywords skeleton + Overview Goals/Challenges; metric cells marked pending Desktop.
- [x] Caught & fixed the inherited merged-cell bug in the master.
- [x] Feedback captured: Keywords = Semrush-export-driven (filter, don't generate); competitors via SERP API;
      template needs a readability reformat → folded into references + `HANDOFF.md`.
- [ ] **On Desktop:** reformat the master template (readability), run JW Marriott end-to-end with real data
      (DataForSEO + Semrush export + GEO + crawler + forecast), tighten the skill, decide Asana write-back.
- [x] `scripts/sf-import.mjs` added. [ ] Add an `examples/` golden run once the real sheet is complete.
- [ ] Repeat until a consultant can run a pitch unattended and trust the result.

## Phase 4 — Parity & polish (optional)
- [ ] GEO: reuse ai-brand-mention prompt grouping + brand canonicalisation; optional Claude engine; styled
      HTML/PDF snapshot for the "link" option.
- [ ] Multi-market overview automation (AU/NZ/UK/US, VN).
- [ ] Shared team setup guide (connectors + keys) and a short Loom.
