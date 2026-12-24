# Reference: Tab 2 — Overview

The page people read first. Most of it is calculated from the other tabs. You decide two things: the challenges and the goals, in `summary.json`.

## Challenges
Up to 5: `{ "area": "Content", "text": "…", "evidence": "Keywords tab" }`.
- `area`: Content, Technical, AI visibility or Competition.
- `text`: one or two sentences, at most 250 characters, specific to this site and with its figure. "Family and group searches add up to 3,760 a month, and the site has no page for either."
- `evidence`: the tab or file the figure is in. A challenge without evidence is an opinion, so leave it out.

Look for them in this order: questions where a rival is named instead (`geo.json`), topics with demand and no matching page (`keywords.json`), P0 and P1 items (`tech.json`), the gap to the closest competitor (`traffic.json`).

## Goals
Up to 4, each a result the client would recognise as theirs, tied to a challenge above: being named first for a kind of question, page one for a topic, more direct bookings, less dependence on booking sites. No promise the forecast doesn't support.

## The rest
- **Markets**: `traffic.json` → `markets`. The main market's column is what the forecast starts from.
- **Demand by topic**: added up from the Keywords tab, 5 topics at most.
- **Where the client ranks today**: `sheet.mjs` picks the most searched keywords. Overwrite a name in that column with another keyword from the Keywords tab to show that one instead.
- **How we measure success** is the team's standard text.
