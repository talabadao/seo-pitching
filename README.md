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
`/geo-snapshot`, `/site-audit` and `/seo-pitching`. Use one way or the other, or every skill shows up twice.

## Use

| Say | You get |
| --- | --- |
| "Run a pitch for Harbour Lodge, harbourlodge.com, Australia" or paste an Asana task | A 5-tab Google Sheet, a GEO snapshot and an editable proposal |
| "GEO snapshot for Harbour Lodge in Sydney" | How often ChatGPT and Google AI name the brand, against its competitors |
| "Audit harbourlodge.com" | What is wrong with the website, on which pages, why it matters and how to fix it |
| "Forecast organic traffic from 40 visits a month and 5,900 searches" | A 12-month organic and AI traffic forecast |

A pitch no longer needs a Semrush export: Claude looks up traffic, rankings, search volumes, competitors and backlinks,
tells you what that costs first (usually under $0.50), and builds the Google Sheet from the answers. If you would rather
use Semrush, send the export and it works from that.

## Which keys do I need?

| Key | For |
| --- | --- |
| `OPENAI_API_KEY` | GEO snapshot (ChatGPT) |
| `SERPAPI_KEY` | GEO snapshot (Google AI Overview) |
| `TREG_TOKEN` | Traffic, rankings, search volumes, competitors and backlinks. One token from [treg](https://treg.to), with some free calls every day; the rest is paid from the balance there |
| `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` | The same, if you already have a DataForSEO account |
| `PAGESPEED_API_KEY` | Loading speed in the site audit. Optional and free from Google |

Each person uses their own. For the Google Sheet, turn on the Google Drive and Google Sheets connectors in Claude.
Asana is optional. The site crawler and most keys need an open network, so use Claude Code on your own computer; a
cloud session may block them.

## The web edition

[`ai-brand-mention`](https://github.com/artemisconsole/ai-brand-mention) does the GEO snapshot and proposal in the browser, with nothing to
install. The two share one file format:

1. A pitch here ends with `proposal-data.json`. A GEO snapshot ends with `geo.json`.
2. In the web app, open **Studio → Import from Claude Code** and pick the file.
3. Edit it, publish it, and copy the link for the client.

## What it won't do

It doesn't guess numbers. Without a key it stops instead of making up answers, a figure nobody measured stays blank,
and every number names its source. The forecast is a fixed formula, the same one the web edition uses.

## For whoever maintains this

- `config/team.json`: the Sheet template, Asana project and web app address. Change these to use it with another team.
- `npm test` runs the checks. No keys or network needed.
- `docs/architecture.md` explains how the parts fit; `docs/roadmap.md` lists what is next.
