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
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/gift-shop"); }

/** Gift shop: enquiry-based for now (no online checkout). Each card preselects its gift in the form. */
export default async function GiftShop({ params }: P) {
  const { lang } = await params;
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (p: string) => href(lang, p);
  const G = [1, 2, 3, 4];
  const options = [
    ...G.map((i) => ({ value: "g" + i, label: t(`giftshop.g${i}.t`), type: "gift" })),
    { value: "other", label: t("inquiry.other"), type: "gift" },
  ];
  return (
    <>
      <PageHero label={t("giftshop.hero.label")} title={t("giftshop.hero.title")} text={t("giftshop.hero.text")} image={t("img.giftshop.hero")}
        crumbs={[{ href: h("/"), label: t("global.nav.home") }, { href: h("/gift-shop"), label: t("global.nav.giftshop") }]}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}><a href="#enquire" className="btn btn--honey">{t("giftshop.inquiry.title")} <Arrow /></a><WaButton topic={t("global.nav.giftshop")} source="giftshop-hero" /></div>
      </PageHero>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right"><div><span className="eyebrow">{t("giftshop.label")}</span></div></div>
          <div className="pcards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))" }} data-stagger>
            {G.map((i) => (
              <a href="#enquire" className="pcard2" key={i} data-pick={"g" + i}>
                <figure><img src={t(`img.giftshop.g${i}`)} alt={t(`giftshop.g${i}.t`)} loading="lazy" /></figure>
                <div><h3>{t(`giftshop.g${i}.t`)}</h3><p>{t(`giftshop.g${i}.d`)}</p></div>
              </a>
            ))}
          </div>
          {t("giftshop.more") && <p className="muted" style={{ marginTop: 26 }} data-reveal>{t("giftshop.more")}</p>}
        </div>
      </section>

      <section className="section band" id="enquire">
        <div className="container inq">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("global.nav.giftshop")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0" }}>{t("giftshop.inquiry.title")}</h2>
            <p className="lead">{t("giftshop.inquiry.text")}</p>
          </div>
          <div className="panel"><InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="gift-shop" options={options} showGroup={false} showOrg /></div>
        </div>
      </section>
    </>
  );
}
