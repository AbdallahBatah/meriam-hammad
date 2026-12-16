import "server-only";
import { q } from "./db";

type Cache = { at: number; data: Record<string, string> };
const g = globalThis as unknown as { __swarmSettings?: Cache };

export async function getSettings(): Promise<Record<string, string>> {
  const c = g.__swarmSettings;
  if (c && Date.now() - c.at < 30_000) return c.data;
  const rows = await q<{ key: string; value: string }>("SELECT key, value FROM settings");
  const data: Record<string, string> = {};
  for (const r of rows) data[r.key] = r.value;
  g.__swarmSettings = { at: Date.now(), data };
  return data;
}
export function clearSettingsCache() {
  g.__swarmSettings = undefined;
}
export async function setSetting(key: string, value: string) {
  await q("INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value", [key, value]);
  clearSettingsCache();
}
export function siteUrl(s: Record<string, string>) {
  return (process.env.SITE_URL || s.site_url || "http://localhost:3000").replace(/\/$/, "");
}
