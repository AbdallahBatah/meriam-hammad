import type { Metadata } from "next";
import WaButton from "@/components/site/WaButton";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { href, type Lang } from "@/lib/i18n";
import { inquiryLabels } from "@/lib/inquiry";
import PageHero from "@/components/site/PageHero";
import InquiryForm from "@/components/site/InquiryForm";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/community"); }

export default async function Community({ params }: P) {
  const { lang } = await params;
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (p: string) => href(lang, p);
  const options = [
    { value: "membership", label: t("contact.topic.membership"), type: "membership" },
    ...[1, 2, 3, 4].map((i) => ({ value: "c" + i, label: t(`community.c${i}.t`), type: "membership" })),
    { value: "other", label: t("inquiry.other"), type: "contact" },
  ];
  return (
    <>
      <PageHero label={t("community.hero.label")} title={t("community.hero.title")} text={t("community.hero.text")} image={t("img.community.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/community"), label: t("global.nav.community") }]}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}><a href="#enquire" className="btn btn--honey">{t("community.inquiry.title")} <Arrow /></a><WaButton topic={t("global.nav.community")} source="community-hero" /></div>
      </PageHero>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container media-split" style={{ alignItems: "start" }}>
          <div className="media-split__img" data-reveal style={{ aspectRatio: "4 / 4.4" }}><img src={t("img.community.side")} alt={t("community.hero.title")} loading="lazy" /></div>
          <div data-bee-stop="right">
            <span className="eyebrow">{t("community.benefits.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 8px" }} data-reveal>{t("community.benefits.title")}</h2>
            <ul className="benefits">
              {[1, 2, 3, 4].map((i) => (
                <li key={i}><b>{t(`community.c${i}.t`)}</b>{t(`community.c${i}.d`) && <span>{t(`community.c${i}.d`)}</span>}</li>
              ))}
            </ul>
            <div className="soon-list">
              <span className="eyebrow">{t("community.future.label")}</span>
              <ul className="sublist">{[1, 2, 3].map((i) => <li key={i}>{t(`community.future.${i}`)}</li>)}</ul>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
              <a href="#enquire" className="btn btn--honey">{t("community.inquiry.title")} <Arrow /></a>
              <WaButton topic={t("global.nav.community")} source="community-benefits" />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container"><p className="quote" data-reveal data-bee-stop="left">{t("about.quote")}</p></div>
      </section>

      <section className="section band" id="enquire">
        <div className="container inq">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("global.nav.community")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0" }}>{t("community.inquiry.title")}</h2>
            <p className="lead">{t("community.inquiry.text")}</p>
          </div>
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="community" options={options} showDate={false} showGroup={false} /></div>
        </div>
      </section>
    </>
  );
}
