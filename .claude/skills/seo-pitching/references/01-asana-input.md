# Reference: Asana input → client brief

The pitch input lives in the Asana project **SEOGEO Pitching (Consultant & AEs)**
(`asanaProjectId` and `asanaWorkspaceId` in `config/team.json`). Each client/pitch is one task. Read the task
with the Asana connector (`get_task` with `opt_fields` including `custom_fields.name`,
`custom_fields.display_value`, `notes`, `attachments`, `permalink_url`).

## Sections (pipeline stages)
`Client's discovery` · `Pitching Preparing` · `Win lead` · `Lost lead` · `Waiting on client` · `Research`.
Pitches in flight are usually in **Client's discovery** or **Pitching Preparing**.

To list pitches to work on, get the tasks of those two sections that aren't completed (`get_tasks`), and show client,
website, main market and due date. Mark the ones with several properties.

## Several properties or countries in one task
- **Several websites or properties** (a group with three hotels): one folder, brief, Sheet and web project each. For a branch
  of a chain on one website, use its own page as the website (`https://chain.com/bangkok`), so only that page's section counts.
- **Several "Location to target"**: those are the guests' or buyers' countries. Ask which one is the main market and put it
  first in `targetMarkets`; the next three are compared on traffic. The rest stay in the General Information tab only.
- **Markets without data**: DataForSEO doesn't cover every country. If the main one is missing, choose the next most important.

## Custom field → brief mapping

| Asana custom field | Brief field | Used in tab |
| --- | --- | --- |
| Client name | Client | General Information |
| Client website | Website (normalise to the live https URL) | all |
| Client Industry | Industry | General Information |
| Primary Location(s) | Location | General Information, GEO market |
| Location to target | Target Markets, main one first | General Information, keyword market |
| Languages to target | Target Languages | General Information, GEO language |
| Audiences to target | Target Customers | General Information |
| Potential SEO Scope of Work | Scope (informs Keywords + Roadmap) | Keywords, hand-off |
| Estimated Budget | Budget (internal; keep off the client Sheet unless asked) | — |
| Potential tiers / Potential leads | Lead quality (internal) | — |
| Sales PIC / AM | Owner (who's pitching) | hand-off, Asana comment |
| Pitching File | Existing/target Sheet URL. The final Sheet link goes here, once the member agrees | hand-over |
| [SEO] Priority / [SEO] Task Status | Workflow status (internal) | — |

Also read the task **notes** and **attachments**: the notes often contain a Drive/Sheet link and context
in Vietnamese; attachments may include **Semrush screenshots** and **Screaming Frog exports** — download
and process these (see `data-sources.md`).

## Filling gaps with research
Asana fields are frequently blank (e.g. a "checking data" task). When a field is empty:
1. Derive from the **client website** (about/positioning/locations/services) via web fetch/search.
2. Infer **Industry** and **Positioning** from the site; confirm with the member if ambiguous.
3. Discover **competitors** with `scripts/dataforseo.mjs competitors <domain>` and/or the member's input.
Record which fields came from Asana vs research so the General Information tab can cite sources.

## Minimal brief object (reuse across all tabs)
```json
{
  "client": "", "website": "", "domain": "", "industry": "", "positioning": "",
  "location": "", "targetMarkets": [], "targetLanguages": [], "targetCustomers": [],
  "competitors": [{ "name": "", "domain": "", "sessionsPerMonth": null }],
  "market": { "country": "au", "language": "en" },
  "seedKeywords": [], "scope": [], "owner": "", "asanaTaskUrl": "", "pitchingFileUrl": ""
}
```
Save this as `output/<client-slug>/brief.json` (gitignored) so a run can resume.
