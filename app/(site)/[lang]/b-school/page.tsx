import Link from "next/link";
import WaButton from "@/components/site/WaButton";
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
import PhotoStrip from "@/components/site/PhotoStrip";
import Faq from "@/components/site/Faq";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/b-school"); }

/** Professional courses = training + tasting programmes; school visits sit under School Education. */
const COURSES = ["training", "tasting"];

export default async function BSchool({ params }: P) {
  const { lang } = await params;
  const [t, s, all, faqs, theme] = await Promise.all([getT(lang), getSettings(), getPrograms(), getFaqs(), getTheme()]);
  const h = (p: string) => href(lang, p);
  const courses = all.filter((p) => COURSES.includes(p.category));
  const school = all.filter((p) => p.category === "school");
  const relevantFaqs = faqs.filter((f) => ["training", "school", "booking", "relocation"].includes(f.category));
  const options = [
    ...programOptions([...courses, ...school], lang, t).filter((o) => o.value !== "other"),
    { value: "hosting", label: t("contact.topic.hosting"), type: "hosting" },
    { value: "other", label: t("inquiry.other"), type: "contact" },
  ];
  return (
    <>
      <PageHero label={t("bschool.hero.label")} title={t("bschool.hero.title")} text={t("bschool.hero.text")} image={t("img.bschool.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/b-school"), label: t("global.nav.bschool") }]}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}>
          <a href="#courses" className="btn btn--honey">{t("bschool.courses.label")} <Arrow /></a>
          <WaButton topic={t("global.nav.bschool")} source="bschool-hero" />
          <a href="#schools" className="btn">{t("bschool.schools.label")}</a>
          <a href="#host" className="btn">{t("bschool.host.label")}</a>
        </div>
      </PageHero>

      {/* Professional courses */}
      <section className="section" id="courses" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right">
            <div>
              <span className="eyebrow">{t("bschool.courses.label")}</span>
              <h2 className="display d-l" data-reveal>{t("bschool.courses.title")}</h2>
              <p className="lead" style={{ maxWidth: 720, marginTop: 14 }} data-reveal>{t("bschool.courses.text")}</p>
            </div>
          </div>
          <div className="pgrid pgrid--5" data-stagger>{courses.map((p) => <ProgramCard key={p.id} p={p} lang={lang} t={t} h={h} />)}</div>
          <div style={{ marginTop: 56 }}>
            <PhotoStrip label={t("bschool.photos.label")} images={[1, 2, 3, 4].map((i) => ({ src: t(`img.bschool.course.${i}`) }))} />
          </div>
        </div>
      </section>

      {/* School education */}
      <section className="section band" id="schools">
        <div className="container split">
          <div data-bee-stop="right">
            <span className="eyebrow">{t("bschool.schools.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 22px" }} data-reveal>{t("bschool.schools.title")}</h2>
            <p className="lead" data-reveal>{t("bschool.schools.text")}</p>
            <div className="formats">
              {[1, 2, 3].map((i) => (
                <div className="format" key={i}><span>0{i}</span><div><h4>{t(`school.f${i}.t`)}</h4><p>{t(`school.f${i}.d`)}</p></div></div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
              {school[0] && <Link href={h("/programs/" + school[0].slug)} className="btn btn--honey">{t("home.school.cta")} <Arrow /></Link>}
              <WaButton topic={t("bschool.schools.label")} source="bschool-schools" />
              <Link href={h("/contact?topic=school")} className="btn">{t("contact.topic.schoolbooking")}</Link>
            </div>
          </div>
          <div className="album" data-album={theme === "classic" ? "" : undefined}>
            {[1, 2, 3, 4].map((i) => <div className="album__card" key={i}><img src={t(`img.home.school.${i}`)} alt="" loading="lazy" /></div>)}
          </div>
        </div>
      </section>

      {/* Host beehives */}
      <section className="section" id="host">
        <div className="container media-split">
          <div className="media-split__img" data-reveal><img src={t("img.bschool.host")} alt={t("bschool.host.label")} loading="lazy" /></div>
          <div data-bee-stop="left">
            <span className="eyebrow">{t("bschool.host.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 20px" }} data-reveal>{t("bschool.host.title")}</h2>
            <p className="lead" data-reveal>{t("bschool.host.text")}</p>
            <ul className="sublist">{[1, 2, 3].map((i) => <li key={i}>{t(`bschool.host.${i}`)}</li>)}</ul>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
              <Link href={h("/contact?topic=hosting")} className="btn btn--honey">{t("bschool.host.cta")} <Arrow /></Link>
              <WaButton topic={t("bschool.host.label")} source="bschool-host" />
            </div>
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="container">
          <span className="eyebrow" data-bee-stop="left">{t("training.how.label")}</span>
          <ol className="how" style={{ padding: 0, margin: "30px 0 0" }} data-stagger>{[1, 2, 3, 4].map((i) => <li key={i}>{t(`training.how.${i}`)}</li>)}</ol>
        </div>
      </section>

      {relevantFaqs.length > 0 && (
        <section className="section">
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
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="b-school" options={options} /></div>
        </div>
      </section>
    </>
  );
}
