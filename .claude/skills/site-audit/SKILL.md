---
name: site-audit
description: Audit a website for technical SEO and AI search problems. Reads the site page by page and checks it against 328 issues (the whole Screaming Frog issue library plus four checks for AI search), then gives a score, the pages affected, why each issue matters and how to fix it. Use for "audit this website", "technical audit", "what is wrong with this site", to read a Screaming Frog export, or as one step of a full pitch.
---

# Site audit

Script: `node "${CLAUDE_SKILL_DIR}/../../../scripts/site-audit.mjs"`. Save everything for a client in `output/<client-slug>/` in the current folder.

## 1. Which site
Take the address from the request. For one hotel or branch of a chain, use its own page (`chain.com/hotels/lake-hotel`): the script then reads only the pages belonging to it, wherever they are on the site. The chain's home page gives the chain's numbers, not the client's.

If someone has a Screaming Frog export (*Bulk Export > Issues > Issues Overview*), ask for it too. It covers the whole site, so its counts win over ours.

## 2. Run it
```bash
node "${CLAUDE_SKILL_DIR}/../../../scripts/site-audit.mjs" https://<site> --max 200 --out output/<client-slug>/audit
```
It takes up to a few minutes, so run it in the background. It writes `report.md` to read, `audit.json` with the pages and elements concerned, and `issues.csv` with Screaming Frog's columns.

More issues are covered with:
- `--browser 12`: opens 12 pages in a real browser for JavaScript and layout. Needs Playwright.
- axe-core (`npm i --no-save axe-core`, with `--browser`): every accessibility rule.
- Loading speed is measured with a shared Google key. If Google says its daily limit is used up, the person can add their own free `PAGESPEED_API_KEY`; the pitch-setup skill shows where.

Go on without them if they aren't there, and say what wasn't checked. **Never fill in a speed or a count yourself.**

If the site turns the script away, stop. Ask the client to allow the user agent `HOPSiteAudit`, or use a Screaming Frog export. Don't try to get around the block. In a cloud session, "didn't answer" usually means the site isn't in the environment's network access.

## 3. Check before you believe it
Open two or three of the pages listed for every P1 issue and drop what isn't true. A `warning` can be on purpose, such as noindex on a thank-you page: call it "to confirm", not an error. When `complete` is false, say how many pages were read, not "the whole site".

## 4. Report back
Lead with the score, the number of pages read and the three jobs that matter most. Join issues with one cause into one job: missing, duplicate and long titles are "rewrite the titles of 24 pages". For each job give the evidence with a number and an example page, why it matters for this business, and the steps.

`${CLAUDE_SKILL_DIR}/../../../templates/screaming-frog/issue-library.md` explains every issue in full: why it matters, when it counts, an example, the steps and further reading. Search it for the issue's id, such as `### canonicals/canonicalised`; it is too long to read whole.

The score is the script's own, for comparing one run with the next. Don't call it Google's or Screaming Frog's.

## 5. Use it further
- **Part of a pitch:** `node "${CLAUDE_SKILL_DIR}/../../../scripts/sf-import.mjs" output/<client-slug>/audit/issues.csv --out output/<client-slug>/tech.json` makes the Technical tab's data. The seo-pitching skill puts it in the Sheet and the proposal.
- **After the fixes:** run it again and compare the two `audit.json` files.
