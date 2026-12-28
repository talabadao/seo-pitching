# SEO/GEO pitching

This repo is both a project to open in Claude Code and a plugin others install. To run a pitch or a GEO snapshot, use
the skills in `.claude/skills/`; they hold the workflow and the rules on figures and sources.

When changing the tool:

- The skills must work in both forms. Refer to files through `${CLAUDE_SKILL_DIR}`; `${CLAUDE_PLUGIN_ROOT}` only exists
  in the plugin. Plugin users never load this file, so a rule about pitches belongs in a skill.
- Scripts use Node 18+ and no packages. Shared helpers are in `scripts/lib/cli.mjs`.
- A script that lacks a key or data stops and says so. It never falls back to sample output.
- `schema/proposal-data.schema.json` is the contract with the web edition, and `scripts/forecast.mjs` must give the same
  numbers as `src/lib/pitch/forecast.ts` there. Change both repos together.
- Run `npm test`. After changing `.claude-plugin/`, also run `claude plugin validate .`, and raise the version so
  installed copies update.
- No client names, client data or personal emails in this repo. A pitch's files stay in the gitignored `output/`.
- Work on a `claude/<topic>-<timestamp>` branch and ask before merging.
