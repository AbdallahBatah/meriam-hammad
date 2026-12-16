import type { MetadataRoute } from "next";
import { getSettings, siteUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings();
  const base = siteUrl(s);
  const extraDisallow = (s.robots_extra || "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l.startsWith("/"));
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/book/thanks", "/ar/book/thanks", ...extraDisallow] },
      { userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Google-Extended", "ClaudeBot", "Claude-SearchBot", "Applebot-Extended"], allow: "/", disallow: ["/admin", "/api/"] },
    ],
    sitemap: base + "/sitemap.xml",
    host: base,
  };
}
