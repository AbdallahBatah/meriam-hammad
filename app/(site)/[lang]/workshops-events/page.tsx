import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, type Lang } from "@/lib/i18n";
import { getPrograms } from "@/lib/data";
import PageHero from "@/components/site/PageHero";
import ProgramCard from "@/components/site/ProgramCard";
import CubeGallery from "@/components/fx/CubeGallery";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/workshops-events"); }

export default async function Events({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const all = await getPrograms();
  const programs = all.filter((p) => p.category === "workshop" || p.category === "event");
  return (
    <>
      <PageHero label={t("events.hero.label")} title={t("events.hero.title")} text={t("events.hero.text")} image={t("img.events.hero")}
        crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/workshops-events"), label: t("events.hero.label") }]} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" data-bee-stop="left">
          <div className="pgrid">{programs.map((p) => <ProgramCard key={p.id} p={p} lang={lang} t={t} h={h} />)}</div>
        </div>
      </section>
      <CubeGallery label={t("home.cube.label")} images={[4, 5, 6, 1, 2, 3].map((i) => t(`img.home.cube.${i}`))} captions={[t("home.pillar.workshops.t"), t("home.pillar.events.t"), t("home.cube.c3")]} />
    </>
  );
}
