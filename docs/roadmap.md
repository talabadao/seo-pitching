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

## Phase 2 — Standardise the Google output template ← next
- [ ] **Create/designate the master template** Sheet (model on `SEO/GEO Proposal - Sydney Lodges`), owned by
      an account the team's Claude Code can clone. Record its id in `references/sheet-build.md`.
- [ ] Lock the exact cell ranges + formulas per tab; add native charts (GEO competitor bar, forecast stacked).
- [ ] Decide & implement the **forecast methodology** for the Sheet (deterministic vs seasonality hybrid).
- [ ] Decide the **GEO-in-sheet** format (embed summary+chart and/or link full report) and wire it.
- [ ] `scripts/sf-import.mjs` — parse a Screaming Frog Issues CSV → tab rows.
- [ ] Semrush screenshot → native-chart rebuild recipe (concrete steps/example).

## Phase 3 — Test on a live Asana pitch & iterate
- [ ] Run end-to-end on one real task from *SEOGEO Pitching (Consultant & AEs)*.
- [ ] Review the produced Sheet with the team; collect feedback.
- [ ] Tighten SKILL.md + references from real output; add an `examples/` golden run.
- [ ] Repeat until a consultant can run a pitch unattended and trust the result.

## Phase 4 — Parity & polish (optional)
- [ ] GEO: reuse ai-brand-mention prompt grouping + brand canonicalisation; optional Claude engine; styled
      HTML/PDF snapshot for the "link" option.
- [ ] Multi-market overview automation (AU/NZ/UK/US, VN).
- [ ] Shared team setup guide (connectors + keys) and a short Loom.
