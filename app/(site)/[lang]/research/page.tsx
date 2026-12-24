import Link from "next/link";
import WaButton from "@/components/site/WaButton";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, pick, type Lang } from "@/lib/i18n";
import { getProjects } from "@/lib/data";
import { md } from "@/lib/md";
import PageHero from "@/components/site/PageHero";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/research"); }

export default async function Research({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const projects = await getProjects();
  const focus = projects.filter((p) => p.kind === "focus");
  const real = projects.filter((p) => p.kind !== "focus");
  return (
    <>
      <PageHero label={t("research.hero.label")} title={t("research.hero.title")} text={t("research.hero.text")} image={t("img.research.hero")}
        crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/research"), label: t("research.hero.label") }]} />
      {focus.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="focus-grid" data-stagger>
              {focus.map((p, i) => (
                <div className="focus" key={p.id}>
                  <span className="hexmark" aria-hidden />
                  <span className="focus__n">0{i + 1}</span>
                  <h3>{pick(p, "title", lang)}</h3>
                  <p>{pick(p, "summary", lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      {real.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container" style={{ display: "grid", gap: 80 }}>
            <div className="shead" data-bee-stop="left" style={{ marginBottom: -30 }}><div><span className="eyebrow">{t("research.focus.label")}</span></div></div>
            {real.map((p, i) => (
              <article key={p.id} className="feature" data-bee-stop={i % 2 ? "left" : "right"}>
                <div className="feature__media" style={{ aspectRatio: "4/3" }}><img src={p.image || "/img/frame-closeup.jpg"} alt={pick(p, "title", lang)} loading="lazy" /></div>
                <div>
                  <span className="pill">{pick(p, "status", lang)}</span>
                  <h2 className="display d-m" style={{ margin: "16px 0" }}>{pick(p, "title", lang)}</h2>
                  <p className="lead">{pick(p, "summary", lang)}</p>
                  <div className="prose" dangerouslySetInnerHTML={{ __html: md(pick(p, "body", lang)) }} />
                  {pick(p, "partners", lang) && <p className="muted" style={{ marginTop: 16 }}>{pick(p, "partners", lang)}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="section ctaband">
        <div className="container" data-bee-stop="center">
          <h2 className="display d-l" data-reveal>{t("research.partner.title")}</h2>
          <p className="lead" data-reveal>{t("research.partner.text")}</p>
          <div className="ctaband__actions">
            <Link href={h("/contact?topic=research")} className="btn btn--honey">{t("global.cta.enquire")} <Arrow /></Link>
            <WaButton topic={t("global.nav.research")} source="research" />
          </div>
        </div>
      </section>
    </>
  );
}
