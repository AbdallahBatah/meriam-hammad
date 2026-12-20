import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { href, pick, type Lang } from "@/lib/i18n";
import { getPrograms } from "@/lib/data";
import { inquiryLabels, programOptions } from "@/lib/inquiry";
import { lines } from "@/lib/md";
import PageHero from "@/components/site/PageHero";
import InquiryForm from "@/components/site/InquiryForm";
import { Arrow, GLYPHS } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/workshop"); }

export default async function Workshop({ params }: P) {
  const { lang } = await params;
  const [t, s, all] = await Promise.all([getT(lang), getSettings(), getPrograms()]);
  const h = (p: string) => href(lang, p);
  const programs = all.filter((p) => p.category === "workshop" || p.category === "event");
  return (
    <>
      <PageHero label={t("workshop.hero.label")} title={t("workshop.hero.title")} text={t("workshop.hero.text")} image={t("img.workshop.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/workshop"), label: t("global.nav.workshop") }]}>
        <div style={{ marginTop: 34 }}><a href="#enquire" className="btn btn--honey">{t("workshop.inquiry.title")} <Arrow /></a></div>
      </PageHero>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split" style={{ alignItems: "start" }}>
          <div data-bee-stop="left">
            <span className="eyebrow">{t("workshop.what.label")}</span>
            <ul className="checks">{[1, 2, 3, 4].map((i) => <li key={i}>{t(`workshop.what.${i}`)}</li>)}</ul>
          </div>
          <div>
            <span className="eyebrow">{t("workshop.formats.label")}</span>
            <div className="cards" style={{ marginTop: 24 }} data-stagger>
              {programs.map((p) => {
                const G = GLYPHS[p.category] || GLYPHS.workshop;
                return (
                  <div className="card" key={p.id}>
                    <i><G /></i>
                    <h3>{pick(p, "title", lang)}</h3>
                    <p>{pick(p, "summary", lang)}</p>
                    {lines(pick(p, "includes", lang)).length > 0 && <ul className="checks" style={{ marginTop: 16 }}>{lines(pick(p, "includes", lang)).map((x) => <li key={x}>{x}</li>)}</ul>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section band" id="enquire">
        <div className="container inq">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("global.nav.workshop")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0" }}>{t("workshop.inquiry.title")}</h2>
            <p className="lead">{t("workshop.inquiry.text")}</p>
          </div>
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="workshop" options={programOptions(programs, lang, t)} /></div>
        </div>
      </section>
    </>
  );
}
