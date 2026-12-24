---
name: geo-snapshot
description: Measure how often AI answers (ChatGPT and Google AI Overview) name a brand compared with its competitors. Gives visibility %, share of voice, ranking, the questions where rivals are named instead, and the sites AI cites. Use for "GEO snapshot", "AI visibility", "does ChatGPT recommend us", or as one step of a full pitch.
---

# GEO snapshot

Script: `node "${CLAUDE_SKILL_DIR}/../../../scripts/geo-snapshot.mjs"`. Save everything for a client in `output/<client-slug>/` in the current folder.

## 1. What you need
Brand, website, market (city or country), country code and language. Read what you can from the request or the brief and ask only for what is missing. Add other names the brand goes by with `--aliases`.

## 2. Write the questions and have them checked
```bash
node "${CLAUDE_SKILL_DIR}/../../../scripts/geo-snapshot.mjs" --brand "<Brand>" --domain <domain> --market "<Market>" \
  --country <cc> --language <ll> --generate-prompts 30 --prompts-only --out output/<client-slug>/prompts.txt
```
Read the file. Remove questions that a buyer wouldn't ask, or whose answer wouldn't name businesses. Then show the list, say what running it costs in calls (30 questions = 30 ChatGPT answers, 30 short analysis calls and up to 60 SerpApi searches) and wait for a yes. The questions decide the result, so this check matters more than any other step.

## 3. Ask them
**On the team's site**, when `STUDIO_PASSWORD` is set. The result is saved there as a project the team can open, and no keys of your own are needed. It needs `output/<client-slug>/brief.json` with at least `client`, `website`, `domain` and `targetMarkets`:
```bash
node "${CLAUDE_SKILL_DIR}/../../../scripts/web.mjs" start output/<client-slug> --only answers --prompts output/<client-slug>/prompts.txt
node "${CLAUDE_SKILL_DIR}/../../../scripts/web.mjs" wait output/<client-slug>
```
**With your own keys:** the same command with `--prompts output/<client-slug>/prompts.txt --out output/<client-slug>/geo.json` in place of the last two flags. It takes a few minutes, so run it in the background.

The script says when it left something out: no SerpApi key means ChatGPT only, and failed calls are excluded. Pass those notes on. If it stops with an error, report the error. **Never fill in figures yourself, and never use `--mock` for a real client**: it makes the answers up.

## 4. Report back
Lead with the visibility % and rank, then who leads, then two or three questions where a rival is named instead. With a low number of answers, say that a few answers move the percentage a lot.

## 5. Give them something to send
- **Editable report:** after a run on the site, `wait` prints the link of the draft. Otherwise open the Studio (`studioUrl` in `${CLAUDE_SKILL_DIR}/../../../config/team.json`, then `/proposal-pitching?view=studio`), choose "Import from Claude Code" and pick `geo.json`. There they can edit it, publish it and copy a client link.
- **Part of a pitch:** the seo-pitching skill puts it in the Google Sheet and the proposal.
