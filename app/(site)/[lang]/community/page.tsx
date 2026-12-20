import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { href, type Lang } from "@/lib/i18n";
import { inquiryLabels } from "@/lib/inquiry";
import PageHero from "@/components/site/PageHero";
import InquiryForm from "@/components/site/InquiryForm";
import { Arrow, Leaf, Users, School, Gift } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/community"); }

export default async function Community({ params }: P) {
  const { lang } = await params;
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (p: string) => href(lang, p);
  const icons = [Leaf, Users, School, Gift];
  const options = [
    { value: "community", label: t("global.nav.community"), type: "community" },
    { value: "partnership", label: t("contact.topic.partnership"), type: "partnership" },
    { value: "csr", label: t("community.c4.t"), type: "partnership" },
    { value: "other", label: t("inquiry.other"), type: "contact" },
  ];
  return (
    <>
      <PageHero label={t("community.hero.label")} title={t("community.hero.title")} text={t("community.hero.text")} image={t("img.community.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/community"), label: t("global.nav.community") }]}>
        <div style={{ marginTop: 34 }}><a href="#enquire" className="btn btn--honey">{t("community.inquiry.title")} <Arrow /></a></div>
      </PageHero>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <span className="draft-tag" data-bee-stop="right">{t("community.draft")}</span>
          <div className="cards" style={{ marginTop: 26 }} data-stagger>
            {[1, 2, 3, 4].map((i) => {
              const I = icons[i - 1];
              return <div className="card" key={i}><i><I /></i><h3>{t(`community.c${i}.t`)}</h3><p>{t(`community.c${i}.d`)}</p></div>;
            })}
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
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="community" options={options} showDate={false} showGroup={false} showOrg /></div>
        </div>
      </section>
    </>
  );
}
