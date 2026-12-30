// A treg that runs on this machine, for tests. Prints its port, then one line per call it answers.
import { createServer } from "node:http";

const dfs = (result) => ({ status_code: 20000, cost: 0.02, tasks: [{ status_code: 20000, result: [result] }] });
const VOLUME = { "hotel surabaya": 22200, "hotel di surabaya": 9900, "hotel cirebon": 9900, "beach hotel": 500 };
const info = (keyword, volume) => ({ keyword, keyword_info: { search_volume: volume }, keyword_properties: { keyword_difficulty: 4 }, search_intent_info: { main_intent: "commercial" } });
const month = (etv) => [{ year: 2026, month: 11, etv: etv - 100, count: 9 }, { year: 2026, month: 12, etv, count: 10 }];

function answer(id, body) {
  const task = Array.isArray(body) ? body[0] : body;
  if (id.includes("domain_rank_overview")) return dfs({ items: [{ location_code: 2360, language_code: "id", metrics: { organic: { ...(task.target === "rival.com" ? { etv: 7000, count: 70 } : { etv: 1000.4, count: 50 }), pos_1: 3, pos_2_3: 4, pos_4_10: 5 } } }] });
  if (id.includes("ranked_keywords")) return dfs({ metrics: { organic: { etv: 300, count: 3 } }, items: [["sentra manado", 4400, 1, "/hotels/sentra", 200], ["hotel cirebon", 9900, 7, "/hotels/cirebon", 60]].map(([k, v, rank_group, relative_url, etv]) => ({ keyword_data: info(k, v), ranked_serp_element: { serp_item: { rank_group, relative_url, etv } } })) });
  if (id.includes("keyword_overview")) return dfs({ items: task.keywords.filter((k) => VOLUME[k]).map((k) => info(k, VOLUME[k])) });
  if (id.includes("historical_bulk")) return dfs({ items: [{ target: "lake-hotel.com", metrics: { organic: month(900) } }, { target: "rival.com", metrics: { organic: month(5000) } }] });
  if (id.startsWith("treg.google.keywords.ideas")) return { output: { keywords: [{ value: "hotel di surabaya" }, { value: "hotel di surabaya kamar hantu" }, { value: "lake hotel surabaya" }] } };
  if (id.startsWith("cloro.google.serp.organic")) return { result: { organicResults: [{ position: 1, link: "https://www.booking.com/x", displayedLink: "https://www.booking.com > x" }, { position: 4, displayedLink: "https://www.rival.com > Hotels" }, ...(body.query === "hotel cirebon" ? [{ position: 6, link: "https://www.lake-hotel.com/id/hotels/cirebon", displayedLink: "https://www.lake-hotel.com > ..." }] : [])] } };
  if (id.startsWith("serpstat.web.backlinks.summary")) return { result: { data: { sersptat_domain_rank: 40, referring_domains: 12, backlinks: 99 } } };
  return null;
}

const server = createServer((req, res) => {
  let text = "";
  req.on("data", (d) => (text += d));
  req.on("end", () => {
    const id = decodeURIComponent(req.url.replace("/call/", ""));
    const send = (status, body, headers = {}) => res.writeHead(status, { "content-type": "application/json", ...headers }).end(JSON.stringify(body));
    if (req.headers["x-treg-token"] !== "good-token") return send(401, { message: "Unknown token." }, { "x-treg-error": "1" });
    // The free backlink calls are used up today; the search result ones aren't.
    if (id.endsWith(":free") && id.includes("backlinks")) return send(429, { message: "No free calls left today." }, { "x-treg-error": "1", "retry-after": "40000" });
    const body = answer(id, JSON.parse(text));
    if (!body) return send(404, { message: `no tool ${id}` }, { "x-treg-error": "1" });
    console.log(`${id} max=${req.headers["x-treg-route-max-cost"] ?? "none"}`);
    send(200, body, { "x-treg-cost-micro": id.endsWith(":free") ? "0" : id.includes("backlinks") ? "2500" : "20000" });
  });
});
server.listen(0, "127.0.0.1", () => console.log(server.address().port));
