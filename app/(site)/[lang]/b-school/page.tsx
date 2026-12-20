import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { getTheme } from "@/lib/theme";
import { href, type Lang } from "@/lib/i18n";
import { getPrograms, getFaqs } from "@/lib/data";
import { inquiryLabels, programOptions } from "@/lib/inquiry";
import PageHero from "@/components/site/PageHero";
import ProgramCard from "@/components/site/ProgramCard";
import InquiryForm from "@/components/site/InquiryForm";
import Faq from "@/components/site/Faq";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/b-school"); }

const BSCHOOL = ["training", "tasting", "school"];

export default async function BSchool({ params }: P) {
  const { lang } = await params;
  const [t, s, all, faqs, theme] = await Promise.all([getT(lang), getSettings(), getPrograms(), getFaqs(), getTheme()]);
  const h = (p: string) => href(lang, p);
  const programs = all.filter((p) => BSCHOOL.includes(p.category));
  const relevantFaqs = faqs.filter((f) => ["training", "school", "booking", "relocation"].includes(f.category));
  return (
    <>
      <PageHero label={t("bschool.hero.label")} title={t("bschool.hero.title")} text={t("bschool.hero.text")} image={t("img.bschool.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/b-school"), label: t("global.nav.bschool") }]}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}>
          <a href="#programmes" className="btn btn--honey">{t("bschool.programmes.label")} <Arrow /></a>
          <a href="#enquire" className="btn">{t("bschool.inquiry.title")}</a>
        </div>
      </PageHero>

      <section className="section" id="programmes" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right">
            <div>
              <span className="eyebrow">{t("bschool.programmes.label")}</span>
              <h2 className="display d-l" data-reveal>{t("bschool.programmes.title")}</h2>
            </div>
          </div>
          <div className="pgrid" data-stagger>{programs.map((p) => <ProgramCard key={p.id} p={p} lang={lang} t={t} h={h} />)}</div>
        </div>
      </section>

      <section className="section band">
        <div className="container split">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("bschool.schools.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 22px" }} data-reveal>{t("home.school.title")}</h2>
            <p className="lead" data-reveal>{t("school.p1")}</p>
            <p className="lead" data-reveal>{t("school.p2")}</p>
            <div className="formats">
              {[1, 2, 3].map((i) => (
                <div className="format" key={i}><span>0{i}</span><div><h4>{t(`school.f${i}.t`)}</h4><p>{t(`school.f${i}.d`)}</p></div></div>
              ))}
            </div>
            <Link href={h("/programs/bees-school-visit")} className="btn btn--honey" style={{ marginTop: 30 }}>{t("home.school.cta")} <Arrow /></Link>
          </div>
          <div className="album" data-album={theme === "classic" ? "" : undefined}>
            {[1, 2, 3, 4].map((i) => <div className="album__card" key={i}><img src={t(`img.home.school.${i}`)} alt="" loading="lazy" /></div>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="eyebrow" data-bee-stop="right">{t("training.how.label")}</span>
          <ol className="how" style={{ padding: 0, margin: "30px 0 0" }} data-stagger>{[1, 2, 3, 4].map((i) => <li key={i}>{t(`training.how.${i}`)}</li>)}</ol>
        </div>
      </section>

      {relevantFaqs.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container faqwrap">
            <div><span className="eyebrow">{t("home.faq.label")}</span><h2 className="display d-l" style={{ marginTop: 18 }}>{t("home.faq.title")}</h2></div>
            <Faq items={relevantFaqs} lang={lang} />
          </div>
        </section>
      )}

      <section className="section band" id="enquire">
        <div className="container inq">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("global.nav.bschool")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0" }}>{t("bschool.inquiry.title")}</h2>
            <p className="lead">{t("workshop.inquiry.text")}</p>
          </div>
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="b-school" options={programOptions(programs, lang, t)} /></div>
        </div>
      </section>
    </>
  );
}
