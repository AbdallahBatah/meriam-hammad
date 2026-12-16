import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, type Lang } from "@/lib/i18n";
import { getPrograms } from "@/lib/data";
import PageHero from "@/components/site/PageHero";
import ProgramCard from "@/components/site/ProgramCard";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/training"); }

export default async function Training({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const programs = await getPrograms({ category: "training" });
  return (
    <>
      <PageHero label={t("training.hero.label")} title={t("training.hero.title")} text={t("training.hero.text")} image={t("img.training.hero")}
        crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/training"), label: t("training.hero.label") }]} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="left"><div><span className="eyebrow">{t("training.dates")}</span></div></div>
          <div className="pgrid">{programs.map((p) => <ProgramCard key={p.id} p={p} lang={lang} t={t} h={h} />)}</div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right"><div><span className="eyebrow">{t("training.how.label")}</span></div></div>
          <ol className="how" style={{ padding: 0, margin: 0 }} data-stagger>{[1, 2, 3, 4].map((i) => <li key={i}>{t(`training.how.${i}`)}</li>)}</ol>
        </div>
      </section>
    </>
  );
}
