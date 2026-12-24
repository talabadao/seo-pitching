// Loaded with --import: answers for OpenAI and SerpApi, so the real request path runs without keys or network.
// FAKE_FAIL=all makes every OpenAI call fail; FAKE_FAIL=one fails the call for question 2.
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url);
  const body = init.body ? JSON.parse(init.body) : {};
  if (u.pathname === "/v1/responses") {
    if (process.env.FAKE_FAIL === "all" || (process.env.FAKE_FAIL === "one" && /question 2/.test(body.input))) return reply({ error: { message: "bad request" } }, 400);
    const text = /question 1/.test(body.input) ? "Try St. Mark's Inn first, then HL." : "Most people pick St Marks Inn or Ocean View.";
    return reply({ error: null, output: [{ type: "message", content: [{ type: "output_text", text, annotations: [{ type: "url_citation", url: "https://www.example.com/a", title: "Harbour Lodge review" }] }] }] });
  }
  if (u.pathname === "/v1/chat/completions") {
    const user = body.messages[1].content;
    // The model wrongly flags the client in an answer that never names it; the script must not believe it.
    const brands = /first, then HL/.test(user) ? [{ name: "St. Mark's Inn", isTarget: false }, { name: "HL", isTarget: true }] : [{ name: "St Marks Inn", isTarget: false }, { name: "Ocean View", isTarget: false }, { name: "Harbour Lodge", isTarget: true }];
    return reply({ choices: [{ message: { content: JSON.stringify({ brands }) } }] });
  }
  if (u.hostname === "serpapi.com") return reply(/question 1/.test(u.searchParams.get("q")) ? { ai_overview: { text_blocks: [{ snippet: "Consider first, then HL." }], references: [{ link: "https://harbourlodge.com/x" }] } } : {});
  if (u.hostname === "site.example") {
    if (init.headers?.Authorization !== "Bearer team secret") return reply({ error: "Sign in with the team password first." }, 401);
    if (u.pathname === "/api/pitch/auto" && process.env.FAKE_SITE === "unready") return reply({ error: "The server still needs DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD." }, 409);
    if (u.pathname === "/api/pitch/auto") return reply({ projectId: "p_1", job: { steps: [] } });
    if (u.pathname === "/api/pitch/auto/p_1") {
      const done = (globalThis.looks = (globalThis.looks ?? 0) + 1) > 2;
      return reply({ job: { status: done ? "done" : "running", steps: [{ id: "answers", state: done ? "done" : "working", note: done ? "10 answers" : "4 of 10" }] } });
    }
    if (u.pathname === "/api/pitch/projects/p_1/export") return reply({ job: null, files: { geo: { meta: { reportDateIso: "2026-12-24" }, headline: { visibilityPct: 50, rank: 2, brandsNamed: 3, totalAnswers: 10 } }, keywords: { source: "DataForSEO", keywords: [] }, traffic: null, rankings: null } });
    if (u.pathname === "/api/reports/import") return reply({ id: `for-${body.projectId}` });
  }
  throw new Error(`unexpected call to ${url}`);
};
