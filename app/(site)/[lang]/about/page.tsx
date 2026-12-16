import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, type Lang } from "@/lib/i18n";
import PageHero from "@/components/site/PageHero";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/about"); }

export default async function About({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  return (
    <>
      <PageHero label={t("about.hero.label")} title={t("about.hero.title")} text={t("about.hero.text")} image={t("img.about.hero")}
        crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/about"), label: t("global.nav.about") }]} />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" data-bee-stop="left">
          <span className="eyebrow">{t("about.mission.label")}</span>
          <p className="manifesto__text" data-words data-highlight={lang === "ar" ? "الملقِّحات|النحل" : "pollinator|native|bee|hive-based"}>{t("about.mission.text")}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right"><div><span className="eyebrow">{t("about.values.label")}</span></div></div>
          <div className="values" data-stagger>
            {[1, 2, 3, 4].map((i) => (
              <div className="value" key={i}><b>0{i}</b><h3>{t(`about.v${i}.t`)}</h3><p>{t(`about.v${i}.d`)}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="founder">
        <div className="container founder">
          <div className="founder__frame" data-reveal="scale">
            <div className="ring" />
            <div className="hx"><img src={t("img.founder")} alt={t("home.founder.name")} data-parallax="10" /></div>
          </div>
          <div data-bee-stop="left">
            <span className="eyebrow">{t("about.founder.label")}</span>
            <h2 className="display d-xl" style={{ marginTop: 18 }} data-reveal>{t("home.founder.name")}</h2>
            <p className="founder__nick">{t("home.founder.nick")}</p>
            <div className="prose">
              <p data-reveal>{t("about.founder.bio1")}</p>
              <p data-reveal>{t("about.founder.bio2")}</p>
              <p data-reveal>{t("about.founder.bio3")}</p>
            </div>
            <ul className="creds" data-stagger>{[1, 2, 3, 4].map((i) => <li key={i}>{t(`home.founder.c${i}`)}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" data-bee-stop="center"><p className="quote" data-reveal>{t("about.quote")}</p></div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container split">
          <div data-bee-stop="right">
            <span className="eyebrow">{t("about.partners.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 22px" }} data-reveal>{t("home.research.title")}</h2>
            <p className="lead" data-reveal>{t("about.partners.text")}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
              <Link href={h("/contact?topic=partnership")} className="btn btn--honey">{t("research.partner.title")} <Arrow /></Link>
              <Link href={h("/research")} className="btn">{t("global.nav.research")}</Link>
            </div>
          </div>
          <div className="album" data-album>
            {[1, 2, 3].map((i) => <div className="album__card" key={i}><img src={t(`img.home.cube.${i}`)} alt="" loading="lazy" /></div>)}
          </div>
        </div>
      </section>
    </>
  );
}
