import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, type Lang } from "@/lib/i18n";
import { getFaqs } from "@/lib/data";
import PageHero from "@/components/site/PageHero";
import Faq from "@/components/site/Faq";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/bees-school"); }

export default async function School({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const faqs = await getFaqs("school");
  return (
    <>
      <PageHero label={t("school.hero.label")} title={t("school.hero.title")} text={t("school.hero.text")} image={t("img.school.hero")}
        crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/bees-school"), label: t("school.hero.label") }]}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}>
          <Link href={h("/book?program=bees-school-visit")} className="btn btn--honey">{t("home.school.cta")} <Arrow /></Link>
          <Link href={h("/contact?topic=school")} className="btn">{t("global.cta.brochure")}</Link>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split">
          <div className="album" data-album>
            {[1, 2, 3, 4].map((i) => <div className="album__card" key={i}><img src={t(`img.home.school.${i}`)} alt="" loading="lazy" /></div>)}
          </div>
          <div data-bee-stop="right">
            <div className="prose">
              <p className="lead" data-reveal>{t("school.p1")}</p>
              <p className="lead" data-reveal>{t("school.p2")}</p>
              <p className="lead" data-reveal>{t("school.p3")}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="left"><div><span className="eyebrow">{t("school.formats.label")}</span></div></div>
          <div className="comb" data-stagger>
            {[1, 2, 3].map((i) => (
              <div className="cell" key={i} style={{ minHeight: 300 }}>
                <span className="cell__num">0{i}</span>
                <div><h3>{t(`school.f${i}.t`)}</h3><p>{t(`school.f${i}.d`)}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {faqs.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container faqwrap">
            <div data-bee-stop="right"><span className="eyebrow">{t("home.faq.label")}</span><h2 className="display d-l" style={{ marginTop: 18 }}>{t("home.faq.title")}</h2></div>
            <Faq items={faqs} lang={lang} />
          </div>
        </section>
      )}
    </>
  );
}
