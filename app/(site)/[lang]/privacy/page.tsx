import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { type Lang } from "@/lib/i18n";
import { md } from "@/lib/md";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/privacy"); }

export default async function Legal({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  return (
    <section className="phero">
      <div className="container" style={{ maxWidth: 900 }} data-bee-stop="center" data-bee-x="0.5">
        <span className="eyebrow">The Swarm by Meriem</span>
        <h1 className="display d-l" style={{ margin: "20px 0 50px" }}>{t("legal.privacy.title")}</h1>
        <div className="prose" data-bee-stop="left" dangerouslySetInnerHTML={{ __html: md(t("legal.privacy.body")) }} />
      </div>
    </section>
  );
}
