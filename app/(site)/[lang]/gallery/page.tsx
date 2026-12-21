import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, type Lang } from "@/lib/i18n";
import { getGallery } from "@/lib/data";
import PageHero from "@/components/site/PageHero";
import GalleryGrid from "@/components/site/GalleryGrid";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/gallery"); }

export default async function Gallery({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const items = await getGallery();
  const ar = lang === "ar";
  const cats: [string, string][] = [
    ["training", ar ? "الدورات" : "Courses"], ["events", ar ? "الورش والفعاليات" : "Workshops & events"], ["school", ar ? "الأطفال والمدارس" : "Kids & schools"],
    ["honey", ar ? "العسل" : "Honey"], ["apiaries", ar ? "المناحل" : "Apiaries"], ["community", ar ? "المجتمع" : "Community"], ["founder", ar ? "المؤسِّسة" : "Founder"],
  ];
  return (
    <>
      <PageHero label={t("gallery.hero.label")} title={t("gallery.hero.title")} crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/gallery"), label: t("gallery.hero.label") }]} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" data-bee-stop="left">
          <GalleryGrid allLabel={t("gallery.all")} cats={cats} items={items.map((m) => ({ src: `/media/${m.id}`, alt: (ar ? m.alt_ar : m.alt_en) || m.alt_en, cat: m.category }))} />
        </div>
      </section>
    </>
  );
}
