import "server-only";
import type { Metadata } from "next";
import { one } from "./db";
import { getSettings, siteUrl } from "./settings";
import { href, type Lang } from "./i18n";

export async function buildMeta(
  lang: Lang,
  path: string,
  fallback?: { title?: string; description?: string; image?: string; type?: "website" | "article" }
): Promise<Metadata> {
  const s = await getSettings();
  const base = siteUrl(s);
  const row = await one("SELECT * FROM seo WHERE path=$1", [path]);
  const title = (row && (row[`title_${lang}`] || row.title_en)) || fallback?.title || "The Swarm by Meriem";
  const description = (row && (row[`desc_${lang}`] || row.desc_en)) || fallback?.description || "";
  const keywords = row ? row[`keywords_${lang}`] : "";
  const img = fallback?.image || row?.og_image || "/brand/og.jpg";
  const image = img.startsWith("http") ? img : base + img;
  return {
    metadataBase: new URL(base),
    title: { absolute: title },
    description,
    keywords: keywords || undefined,
    alternates: {
      canonical: base + href(lang, path),
      languages: { en: base + href("en", path), ar: base + href("ar", path), "x-default": base + href("en", path) },
    },
    robots: row?.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title, description, url: base + href(lang, path), siteName: "The Swarm by Meriem",
      locale: lang === "ar" ? "ar_AE" : "en_AE", alternateLocale: lang === "ar" ? "en_AE" : "ar_AE",
      type: fallback?.type || "website", images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    verification: s.gsc_verification ? { google: s.gsc_verification } : undefined,
  };
}

export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
