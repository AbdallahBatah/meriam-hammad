import type { MetadataRoute } from "next";
import { q } from "@/lib/db";
import { getSettings, siteUrl } from "@/lib/settings";
import { href } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await getSettings();
  const base = siteUrl(s);
  const pages = await q("SELECT path, priority, changefreq FROM seo WHERE in_sitemap=TRUE AND noindex=FALSE ORDER BY priority DESC");
  const programs = await q("SELECT slug, created_at FROM programs WHERE published=TRUE");
  const posts = await q("SELECT slug, published_at FROM posts WHERE published=TRUE");
  const entry = (path: string, priority: number, changeFrequency: any, lastModified?: Date | string) => ({
    url: base + href("en", path),
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency,
    priority,
    alternates: { languages: { en: base + href("en", path), ar: base + href("ar", path) } },
  });
  const out: MetadataRoute.Sitemap = [];
  for (const p of pages) {
    out.push(entry(p.path, Number(p.priority), p.changefreq));
    out.push({ ...entry(p.path, Number(p.priority), p.changefreq), url: base + href("ar", p.path) });
  }
  for (const p of programs) for (const l of ["en", "ar"] as const) out.push({ ...entry("/programs/" + p.slug, 0.8, "weekly"), url: base + href(l, "/programs/" + p.slug) });
  for (const p of posts) for (const l of ["en", "ar"] as const) out.push({ ...entry("/blog/" + p.slug, 0.6, "monthly", p.published_at || undefined), url: base + href(l, "/blog/" + p.slug) });
  return out;
}
