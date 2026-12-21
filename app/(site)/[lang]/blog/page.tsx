import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, pick, fmtDate, type Lang } from "@/lib/i18n";
import { getPosts } from "@/lib/data";
import PageHero from "@/components/site/PageHero";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/blog"); }

export default async function Blog({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const posts = await getPosts();
  return (
    <>
      <PageHero label={t("blog.hero.label")} title={t("blog.hero.title")} crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/blog"), label: t("blog.hero.label") }]} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" data-bee-stop="right">
          {posts.length === 0 ? <p className="lead">{t("blog.empty")}</p> : (
            <div className="bgrid" data-stagger>
              {posts.map((p) => (
                <Link key={p.id} href={h("/blog/" + p.slug)} className="bcard">
                  <div className="bcard__img"><img src={p.cover || "/img/frame-closeup.jpg"} alt="" loading="lazy" /></div>
                  <time dateTime={p.published_at}>{fmtDate(p.published_at, lang)}</time>
                  <h3>{pick(p, "title", lang)}</h3>
                  <p>{pick(p, "excerpt", lang)}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
