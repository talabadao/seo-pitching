// Where search data comes from: DataForSEO with your own login, or treg (https://treg.to), which resells DataForSEO at
// the same price with one token and answers some questions free of charge every day. treg is used when both are set.

export class ApiError extends Error {}

const DATAFORSEO = "https://api.dataforseo.com/v3";
const treg = () => (process.env.TREG_URL || "https://treg.to").replace(/\/$/, "");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** "treg", "dataforseo", or null when no key is set. */
export function provider() {
  if (process.env.TREG_TOKEN) return "treg";
  return process.env.DATAFORSEO_LOGIN && process.env.DATAFORSEO_PASSWORD ? "dataforseo" : null;
}
export const NO_KEY = "No key for search data. Add TREG_TOKEN, or DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD, to your key file (scripts/doctor.mjs --init shows where it is).";

async function send(url, headers, body) {
  let res;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(180_000) });
  } catch {
    throw new ApiError(`${new URL(url).host} can't be reached from here. In a cloud session, add it to the environment's allowed hosts, or run this on your own computer.`);
  }
  const json = await res.json().catch(() => null);
  return { res, json };
}

/** One call through treg. `id` is a catalogue id or "dataforseo/<path>". Returns { body, cost } in US dollars. */
async function viaTreg(id, body, maxCost) {
  const headers = { "X-Treg-Token": process.env.TREG_TOKEN, ...(process.env.TREG_ORG ? { "X-Treg-Org": process.env.TREG_ORG } : {}), ...(maxCost === undefined ? {} : { "X-Treg-Route-Max-Cost": String(maxCost) }) };
  for (let attempt = 1; ; attempt++) {
    const { res, json } = await send(`${treg()}/call/${id}`, headers, body);
    const pause = Number(res.headers.get("retry-after"));
    // Free calls may only run a few at a time; a long pause means the day's free calls are used up.
    if (res.status === 429 && pause > 0 && pause <= 30 && attempt < 4) {
      await wait(pause * 1000);
      continue;
    }
    if (!res.ok) {
      const e = new ApiError(`treg: ${json?.message ?? json?.detail ?? json?.error ?? `error ${res.status}`}`);
      e.refused = res.headers.get("x-treg-error") === "1";
      e.status = res.status;
      throw e;
    }
    return { body: json, cost: Number(res.headers.get("x-treg-cost-micro") ?? 0) / 1e6 };
  }
}

/** One DataForSEO question, whichever way it is reached. `path` starts after /v3. */
export async function askDataForSeo(path, task, { maxCost } = {}) {
  const via = provider();
  if (!via) throw new ApiError(NO_KEY);
  const answer =
    via === "treg"
      ? await viaTreg(`dataforseo${path}`, [task], maxCost)
      : await send(`${DATAFORSEO}${path}`, { Authorization: `Basic ${Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString("base64")}` }, [task]).then(({ res, json }) => {
          if (!res.ok && !json?.status_message) throw new ApiError(`DataForSEO answered with error ${res.status}`);
          return { body: json, cost: json?.cost ?? 0 };
        });
  const { body } = answer;
  if (!body || body.status_code >= 40000) throw new ApiError(`DataForSEO: ${body?.status_message ?? "no answer"}`);
  const first = body.tasks?.[0];
  // 40102 is "No Search Results": an answer, just an empty one.
  if (first?.status_code >= 40000 && first.status_code !== 40102) throw new ApiError(`DataForSEO: ${first.status_message}`);
  return answer;
}

/** A treg tool with a daily free allowance. Once it is used up, the same tool is paid for unless `freeOnly`. */
export async function askFree(id, params, { maxCost, freeOnly = false } = {}) {
  try {
    return { ...(await viaTreg(`${id}:free`, params)), cost: 0 };
  } catch (e) {
    if (!e.refused || freeOnly || !(maxCost > 0)) throw e;
    return viaTreg(id, params, maxCost);
  }
}

/* ---- Reading answers ---- */

/** "https://www.tiket.com > Hotel > Bali" → "tiket.com" */
export function hostOf(text) {
  const first = String(text ?? "").trim().split(/[\s>›]/)[0].replace(/^https?:\/\//i, "").split(/[/?#]/)[0].toLowerCase().replace(/^www\./, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/.test(first) ? first : null;
}
export const sameSite = (host, domain) => Boolean(host && domain) && (host === domain || host.endsWith(`.${domain}`));

/**
 * Google's organic results, best first: [{ rank, domain, url, title }]. Google sometimes hides the address behind
 * google.com/goto; the site then has to be read from the breadcrumb, or every result would count as google.com.
 */
export function readSerp(body) {
  if (Array.isArray(body?.result?.organicResults))
    return body.result.organicResults.flatMap((r) => {
      const domain = hostOf(r.link) ?? hostOf(r.displayedLink);
      return domain ? [{ rank: r.position, domain, url: r.link ?? null, title: r.title ?? null }] : [];
    });
  return (body?.tasks?.[0]?.result?.[0]?.items ?? [])
    .filter((it) => it.type === "organic")
    .flatMap((it) => {
      const hidden = /(^|\.)google\.[a-z.]+$/.test(it.domain ?? "") && /\/goto\b/.test(it.url ?? "/goto");
      const domain = hidden ? hostOf(it.breadcrumb) : hostOf(it.domain);
      return domain ? [{ rank: it.rank_group, domain, url: hidden ? null : (it.url ?? null), title: it.title ?? null }] : [];
    });
}

export const firstResult = (body) => body?.tasks?.[0]?.result?.[0] ?? null;
