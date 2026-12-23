import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../scripts/lib/cli.mjs";

export const temp = (name = "seo pitching ") => mkdtempSync(join(tmpdir(), name));

/** Run a script in a clean environment: no keys from the machine, a private config folder. */
export function run(script, args, { env = {}, cwd = temp(), fakes = false } = {}) {
  const r = spawnSync(process.execPath, [...(fakes ? ["--import", new URL("./fake-apis.mjs", import.meta.url).href] : []), join(ROOT, "scripts", script), ...args], {
    cwd,
    encoding: "utf8",
    env: { PATH: process.env.PATH, HOME: cwd, XDG_CONFIG_HOME: join(cwd, "config"), ...env },
  });
  return { code: r.status, out: r.stdout, err: r.stderr, cwd };
}

/** The subset of JSON Schema our schemas use. Returns a list of problems. */
export function validate(schema, value, path = "$") {
  const kind = value === null ? "null" : Array.isArray(value) ? "array" : Number.isInteger(value) ? "integer" : typeof value;
  const types = [schema.type ?? kind].flat();
  if (!types.includes(kind) && !(kind === "integer" && types.includes("number"))) return [`${path}: ${kind}, expected ${types.join("/")}`];
  const out = [];
  if (schema.enum && !schema.enum.includes(value)) out.push(`${path}: "${value}" is not one of ${schema.enum.join(", ")}`);
  if (typeof value === "number" && (value < (schema.minimum ?? -Infinity) || value > (schema.maximum ?? Infinity))) out.push(`${path}: ${value} is out of range`);
  if (kind === "array") {
    if (value.length < (schema.minItems ?? 0) || value.length > (schema.maxItems ?? Infinity)) out.push(`${path}: ${value.length} items`);
    value.forEach((v, i) => out.push(...validate(schema.items ?? {}, v, `${path}[${i}]`)));
  }
  if (kind === "object") {
    for (const k of schema.required ?? []) if (!(k in value)) out.push(`${path}.${k}: missing`);
    for (const [k, v] of Object.entries(value)) {
      const s = schema.properties?.[k] ?? (typeof schema.additionalProperties === "object" ? schema.additionalProperties : null);
      if (s) out.push(...validate(s, v, `${path}.${k}`));
      else if (schema.additionalProperties === false) out.push(`${path}.${k}: not allowed`);
    }
  }
  return out;
}
