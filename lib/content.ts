import "server-only";
import { q } from "./db";
import { DEFAULTS } from "./content-defaults";
import type { Lang } from "./i18n";

type Cache = { at: number; rows: Record<string, { en: string; ar: string }> };
const g = globalThis as unknown as { __swarmContent?: Cache };

async function overrides() {
  const c = g.__swarmContent;
  if (c && Date.now() - c.at < 30_000) return c.rows;
  const rows = await q<{ key: string; en: string; ar: string }>("SELECT key,en,ar FROM content");
  const map: Cache["rows"] = {};
  for (const r of rows) map[r.key] = { en: r.en, ar: r.ar };
  g.__swarmContent = { at: Date.now(), rows: map };
  return map;
}
export function clearContentCache() {
  g.__swarmContent = undefined;
}

/** Returns a translator for a language. Images: slot value is stored in `en`. */
export async function getT(lang: Lang) {
  const o = await overrides();
  const t = (key: string): string => {
    const d = DEFAULTS[key];
    const ov = o[key];
    if (d?.type === "image") return (ov?.en || d.en || "").trim();
    const v = ov ? (lang === "ar" ? ov.ar : ov.en) : undefined;
    if (v && v.trim()) return v;
    if (d) return lang === "ar" ? d.ar || d.en : d.en;
    return key;
  };
  return t;
}
export type T = Awaited<ReturnType<typeof getT>>;

export async function allContent() {
  const o = await overrides();
  return Object.entries(DEFAULTS).map(([key, d]) => ({
    key,
    type: d.type || "text",
    def: d,
    en: o[key]?.en ?? "",
    ar: o[key]?.ar ?? "",
  }));
}
