import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta, jsonLd } from "@/lib/seo";
import { getSettings, siteUrl } from "@/lib/settings";
import { href, pick, fmtDate, type Lang } from "@/lib/i18n";
import { getPost } from "@/lib/data";
import { md } from "@/lib/md";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  return buildMeta(lang, "/blog/" + slug, { title: `${pick(p, "title", lang)} | The Swarm by Meriem`, description: pick(p, "excerpt", lang), image: p.cover, type: "article" });
}

export default async function Post({ params }: P) {
  const { lang, slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (x: string) => href(lang, x);
  const base = siteUrl(s);
  return (
    <article>
      <section className="phero">
        <div className="container" style={{ maxWidth: 980 }} data-bee-stop="center" data-bee-x="0.5">
          <nav className="crumbs"><Link href={h("/")}>{t("global.brand")}</Link><span>/</span><Link href={h("/blog")}>{t("blog.hero.label")}</Link></nav>
          <div style={{ marginTop: 22 }}><time className="eyebrow" dateTime={p.published_at}>{fmtDate(p.published_at, lang)}</time></div>
          <h1 className="display d-l" style={{ margin: "20px 0" }} data-reveal>{pick(p, "title", lang)}</h1>
          <p className="lead" data-reveal>{pick(p, "excerpt", lang)}</p>
        </div>
      </section>
      <div className="container" style={{ maxWidth: 1180 }}>
        {p.cover && <div className="article-cover" data-reveal="scale"><img src={p.cover} alt="" data-parallax="10" /></div>}
        <div className="prose" style={{ margin: "0 auto 120px" }} data-bee-stop="left" dangerouslySetInnerHTML={{ __html: md(pick(p, "body", lang)) }} />
        <div style={{ margin: "-60px auto 120px", maxWidth: "70ch" }}><Link href={h("/blog")} className="link-arrow">{t("blog.hero.label")} <Arrow /></Link></div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org", "@type": "BlogPosting", headline: pick(p, "title", lang), description: pick(p, "excerpt", lang),
        datePublished: p.published_at, inLanguage: lang, image: p.cover ? base + p.cover : undefined, mainEntityOfPage: base + h("/blog/" + p.slug),
        author: { "@type": "Person", name: "Dr. Meriem Hammal" }, publisher: { "@type": "Organization", name: "The Swarm by Meriem", logo: { "@type": "ImageObject", url: base + "/brand/stacked-gold.svg" } },
      })} />
    </article>
  );
}
