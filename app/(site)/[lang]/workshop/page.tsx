import type { Metadata } from "next";
import WaButton from "@/components/site/WaButton";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { href, type Lang } from "@/lib/i18n";
import { inquiryLabels } from "@/lib/inquiry";
import PageHero from "@/components/site/PageHero";
import InquiryForm from "@/components/site/InquiryForm";
import PhotoStrip from "@/components/site/PhotoStrip";
import { Arrow, GLYPHS } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/workshop"); }

const IND = [1, 2, 3, 4, 5];
const CORP = [1, 2, 3, 4, 5];
const CORP_ICON = ["users", "community", "story", "event", "workshop"];

export default async function Workshop({ params }: P) {
  const { lang } = await params;
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (p: string) => href(lang, p);
  const indType = ["workshop", "workshop", "tasting", "workshop", "workshop"];
  const options = [
    ...IND.map((i) => ({ value: "ind" + i, label: t(`workshop.ind.${i}.t`), type: indType[i - 1] })),
    ...CORP.map((i) => ({ value: "corp" + i, label: `${t("workshop.corp.label")}: ${t(`workshop.corp.${i}.t`)}`, type: "event" })),
    { value: "other", label: t("inquiry.other"), type: "contact" },
  ];
  return (
    <>
      <PageHero label={t("workshop.hero.label")} title={t("workshop.hero.title")} text={t("workshop.hero.text")} image={t("img.workshop.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/workshop"), label: t("global.nav.workshop") }]}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}>
          <a href="#individual" className="btn btn--honey">{t("workshop.ind.label")} <Arrow /></a>
          <WaButton topic={t("global.nav.workshop")} source="workshop-hero" />
          <a href="#corporate" className="btn">{t("workshop.corp.label")}</a>
        </div>
      </PageHero>

      {/* Individual experiences */}
      <section className="section" id="individual" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right">
            <div>
              <span className="eyebrow">{t("workshop.ind.label")}</span>
              <h2 className="display d-l" data-reveal>{t("workshop.ind.title")}</h2>
            </div>
          </div>
          <div className="pcards" data-stagger>
            {IND.map((i) => (
              <a href="#enquire" className="pcard2" key={i} data-pick={"ind" + i}>
                <figure><img src={t(`img.workshop.ind.${i}`)} alt={t(`workshop.ind.${i}.t`)} loading="lazy" /></figure>
                <div><h3>{t(`workshop.ind.${i}.t`)}</h3><p>{t(`workshop.ind.${i}.d`)}</p></div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="container" style={{ display: "grid", gap: 56 }}>
          <div data-bee-stop="left"><PhotoStrip label={t("workshop.adult.label")} images={[1, 2, 3, 4].map((i) => ({ src: t(`img.workshop.adult.${i}`) }))} /></div>
          <div data-bee-stop="right"><PhotoStrip label={t("workshop.kids.label")} images={[1, 2, 3, 4].map((i) => ({ src: t(`img.workshop.kids.${i}`) }))} /></div>
        </div>
      </section>

      {/* Corporate events */}
      <section className="section" id="corporate">
        <div className="container media-split media-split--rev" style={{ alignItems: "start" }}>
          <div className="media-split__img" data-reveal style={{ aspectRatio: "4 / 4.6" }}><img src={t("img.workshop.corp")} alt={t("workshop.corp.label")} loading="lazy" /></div>
          <div data-bee-stop="left">
            <span className="eyebrow">{t("workshop.corp.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 26px" }} data-reveal>{t("workshop.corp.title")}</h2>
            <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))" }} data-stagger>
              {CORP.map((i) => {
                const G = GLYPHS[CORP_ICON[i - 1]] || GLYPHS.workshop;
                return <div className="card" key={i}><i><G /></i><h3>{t(`workshop.corp.${i}.t`)}</h3><p>{t(`workshop.corp.${i}.d`)}</p></div>;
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
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="workshop" options={options} /></div>
        </div>
      </section>
    </>
  );
}
