# SEO/GEO pitching for Claude Code

Tell Claude which client you are pitching. It researches them, builds the pitch as a Google Sheet, measures how often
AI recommends them, and hands you a proposal you can edit and send.

**Tiếng Việt:** cài theo hai lệnh bên dưới, gõ `/seo-pitching:pitch-setup` để kiểm tra API key, rồi nói với Claude
bằng tiếng Việt, ví dụ: "chạy pitch cho khách sạn X" hoặc "làm GEO snapshot cho thương hiệu Y".

## Install

In Claude Code, on any computer:

```
/plugin marketplace add talabadao/seo-pitching
```
```
/plugin install seo-pitching@artemis
```

Then type `/seo-pitching:pitch-setup`. It creates your key file, tells you which keys to add and tests them.
You need [Node.js](https://nodejs.org) 18 or newer. There is nothing else to install.

**Prefer to clone it?** Clone the repo and open Claude Code in it. The same skills are there, as `/pitch-setup`,
`/geo-snapshot` and `/seo-pitching`. Use one way or the other, or every skill shows up twice.

## Use

| Say | You get |
| --- | --- |
| "Run a pitch", then choose one of the open Asana tasks | The same as below, with the brief from Asana |
| "Run a pitch for Harbour Lodge, harbourlodge.com, Australia" | A 6-tab Google Sheet in your agency's colours, a GEO snapshot and an editable proposal |
| "GEO snapshot for Harbour Lodge in Sydney" | How often ChatGPT and Google AI name the brand, against its competitors |
| "Forecast traffic from 310 visits a month and 5,180 searches we don't rank for" | A 12-month organic and AI traffic forecast |

Keyword data comes from the team's AI Brand Mention site, from DataForSEO, or from Semrush. Only Semrush needs work from
you: Claude tells you exactly which CSV files to export.

## Which keys do I need?

| Key | For |
| --- | --- |
| `STUDIO_PASSWORD` | **Start with this one.** The team's site then does the GEO snapshot and the DataForSEO research on the team's accounts, and keeps the result as a project |
| `OPENAI_API_KEY` | GEO snapshot without the site (ChatGPT) |
| `SERPAPI_KEY` | GEO snapshot without the site (Google AI Overview) |
| `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` | Competitors, rankings and search volumes without the site |

Ask the team for the password; the other keys are your own. For the Google Sheet, turn on the Google Drive and Google Sheets connectors in Claude.
Asana is optional. The site crawler and most keys need an open network, so use Claude Code on your own computer; a
cloud session may block them.

## The web edition

[`ai-brand-mention`](https://github.com/artemisconsole/ai-brand-mention) does the GEO snapshot and proposal in the browser, with nothing to
install. A pitch here can be linked to a project there:

- **GEO comes from the site.** Claude starts the run in the linked project and writes the result in the Sheet.
- **SEO goes to the site.** When the Sheet is done, Claude sends its data to the same project as an editable proposal.
- Edit it in the Studio, publish it, and copy the link for the client.

Nothing is sent by itself: each direction happens when you ask. Without the password, open **Studio → Import from Claude
Code** and pick `proposal-data.json` or `geo.json`.

## What it won't do

It doesn't guess numbers. Without a key it stops instead of making up answers, a figure nobody measured stays blank,
and every number names its source. The forecast is a fixed formula, the same one the web edition uses.

## For whoever maintains this

- `config/team.json`: the Sheet template and its tab ids, the shared Drive folder for new Sheets (`pitchFolderId`), Asana project and web
  app address. Change these to use it with another team.
- `npm test` runs the checks. No keys or network needed.
- `docs/architecture.md` explains how the parts fit; `docs/roadmap.md` lists what is next.
