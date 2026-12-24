---
name: pitch-setup
description: Set up or fix the SEO pitching tool on this computer. Checks Node, API keys and connectors, and says what each missing one unlocks. Use when someone is new to the tool, asks how to install or configure it, or a pitching script says a key is missing or rejected.
---

# Set up the pitching tool

Scripts are in `${CLAUDE_SKILL_DIR}/../../../scripts`.

1. Run `node "${CLAUDE_SKILL_DIR}/../../../scripts/doctor.mjs" --init --online`. It creates the person's key file if they have none, and tests each key with a free call.
2. Tell them, in their language, what already works and what each missing key would add. **`STUDIO_PASSWORD` alone is enough for most people:** the team's site then runs the GEO snapshot and the DataForSEO research on the team's accounts. The other keys are for working without the site.
3. For a missing key, give the key file's path and the page to get the key from (the site's password comes from the team, not from a page). They paste it into the file themselves. **Never ask for a key in chat, and never read or print the key file.** If a key turns up in the chat anyway, tell them to revoke it and create a new one.
4. Check which connectors you have: Google Drive and Google Sheets (needed for the pitch sheet) and Asana (optional: a written brief works too). DataForSEO is optional: `https://mcp.dataforseo.com/v3/mcp`. Say how to turn on a missing one: claude.ai → Settings → Connectors.
5. Run the check again after they save. When it passes, tell them the two things they can ask for: "run a pitch for <client>" and "GEO snapshot for <brand>".

If a service "can't be reached from here", the session is probably in the cloud with a restricted network. The same setup works in Claude Code on their own computer.
