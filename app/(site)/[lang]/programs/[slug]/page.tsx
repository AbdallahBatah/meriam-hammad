import Link from "next/link";
import WaButton from "@/components/site/WaButton";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta, jsonLd } from "@/lib/seo";
import { href, pick, money, fmtRange, type Lang } from "@/lib/i18n";
import { getProgram, unitPrice } from "@/lib/data";
import { getSettings, siteUrl } from "@/lib/settings";
import { md, lines, plain } from "@/lib/md";
import { Arrow, WhatsApp } from "@/components/icons";
import InquiryForm from "@/components/site/InquiryForm";
import PhotoStrip from "@/components/site/PhotoStrip";
import { inquiryLabels, programOptions } from "@/lib/inquiry";
import { getPrograms } from "@/lib/data";

type P = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = await getProgram(slug);
  if (!p) return {};
  return buildMeta(lang, "/programs/" + slug, { title: `${pick(p, "title", lang)} | The Swarm by Meriem`, description: pick(p, "summary", lang), image: p.image });
}

export default async function ProgramPage({ params }: P) {
  const { lang, slug } = await params;
  const p = await getProgram(slug);
  if (!p) notFound();
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (x: string) => href(lang, x);
  const base = siteUrl(s);
  const first = p.sessions.find((x) => x.status === "open") || p.sessions[0];
  const pr = unitPrice(p, first);
  const ctaLabel = p.booking_mode === "book" ? t("global.cta.book") : p.booking_mode === "request" ? t("global.cta.brochure") : t("global.cta.enquire");
  const ctaHref = p.booking_mode === "enquire" ? "#enquire" : h(`/book?program=${p.slug}`);
  const allPrograms = await getPrograms();
  const photoSet = p.slug.includes("relocation") ? "relocation" : ["training", "tasting", "school", "workshop", "event"].includes(p.category) ? p.category : "training";
  const crumbParent = p.category === "workshop" || p.category === "event" ? ["/workshop", t("global.nav.workshop")] : ["/b-school", t("global.nav.bschool")];

  const ld = {
    "@context": "https://schema.org", "@type": "Course", name: pick(p, "title", lang), description: plain(pick(p, "summary", lang)),
    provider: { "@type": "Organization", name: "The Swarm by Meriem", sameAs: base }, inLanguage: lang,
    image: p.image ? base + p.image : undefined,
    offers: pr.unit != null ? { "@type": "Offer", price: pr.unit, priceCurrency: p.currency, availability: "https://schema.org/InStock", url: base + h(`/book?program=${p.slug}`), category: "Paid" } : undefined,
    hasCourseInstance: p.sessions.map((x) => ({ "@type": "CourseInstance", courseMode: "Onsite", startDate: x.start_date, endDate: x.end_date, location: { "@type": "Place", name: "United Arab Emirates", address: { "@type": "PostalAddress", addressCountry: "AE" } } })),
  };

  return (
    <>
      <section className="phero">
        <div className="container phero__grid">
          <div data-bee-stop="center" data-bee-x="0.5">
            <nav className="crumbs" aria-label="Breadcrumb"><Link href={h("/")}>{t("global.brand")}</Link><span>/</span><Link href={h(crumbParent[0])}>{crumbParent[1]}</Link></nav>
            <div style={{ marginTop: 22 }}><span className="eyebrow">{pick(p, "tagline", lang)}</span></div>
            <h1 className="display d-xl" data-reveal>{pick(p, "title", lang)}</h1>
            <p className="lead" data-reveal>{pick(p, "summary", lang)}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}>
              <Link href={ctaHref} className="btn btn--honey">{ctaLabel} <Arrow /></Link>
              <WaButton topic={pick(p, "title", lang)} source="program-hero" />
            </div>
          </div>
          <div className="phero__hex" data-reveal="scale"><img src={p.image || "/img/course-frame-held.jpg"} alt={pick(p, "title", lang)} /></div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container pdetail">
          <div data-bee-stop="left">
            <div className="prose" dangerouslySetInnerHTML={{ __html: md(pick(p, "body", lang)) }} />
            {lines(pick(p, "includes", lang)).length > 0 && (
              <div style={{ marginTop: 50 }}>
                <span className="eyebrow">{p.category === "training" || p.category === "tasting" ? t("programme.outcomes") : lang === "ar" ? "ماذا يتضمن" : "What's included"}</span>
                <ul className="ticks" style={{ marginTop: 24 }}>{lines(pick(p, "includes", lang)).map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            {p.sessions.length > 0 && (
              <div style={{ marginTop: 60 }}>
                <span className="eyebrow">{t("training.dates")}</span>
                <div className="cohorts">
                  {p.sessions.map((x) => {
                    const u = unitPrice(p, x);
                    const [, , d] = x.start_date.split("-");
                    return (
                      <Link key={x.id} href={h(`/book?program=${p.slug}&session=${x.id}`)} className="cohort">
                        <div className="cohort__date"><b>{Number(d)}</b><small>{fmtRange(x.start_date, "", lang).split(" ")[1]}</small></div>
                        <div>
                          <h4>{pick(x, "label", lang)}</h4>
                          <p>{pick(x, "schedule", lang) || fmtRange(x.start_date, x.end_date, lang)}</p>
                          {(x.status !== "open" || x.left <= 0) && <span className="seats low">{t("global.seats.full")}</span>}
                        </div>
                        <div className="price">
                          {u.disc != null && u.base != null && <s>{money(u.base, lang)}</s>}
                          {u.unit != null && <b>{money(u.unit, lang)}</b>}
                          {u.disc != null && <small>{pick(p, "discount_label", lang)}</small>}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <aside className="aside-card">
            <h4>{pick(p, "title", lang)}</h4>
            <dl className="kv">
              {pick(p, "duration", lang) && <div><dt>{lang === "ar" ? "المدة" : "Format"}</dt><dd>{pick(p, "duration", lang)}</dd></div>}
              {pick(p, "audience", lang) && <div><dt>{lang === "ar" ? "لمن" : "For"}</dt><dd>{pick(p, "audience", lang)}</dd></div>}
              {first && <div><dt>{lang === "ar" ? "الموعد القادم" : "Next date"}</dt><dd>{fmtRange(first.start_date, first.end_date, lang)}</dd></div>}
              {p.booking_mode === "book" && pr.unit != null && (
                <div><dt>{lang === "ar" ? "الرسوم" : "Fee"}</dt><dd>{pr.disc != null && pr.base != null && <s className="muted" style={{ marginInlineEnd: 8 }}>{money(pr.base, lang)}</s>}{money(pr.unit, lang)} <span className="muted" style={{ fontSize: 12 }}>{t("global.per.person")}</span></dd></div>
              )}
            </dl>
            {pr.disc != null && <p className="pill" style={{ marginBottom: 18 }}>{pick(p, "discount_label", lang)}</p>}
            <Link href={ctaHref} className="btn btn--honey" style={{ width: "100%", justifyContent: "center" }}>{ctaLabel} <Arrow /></Link>
            <WaButton topic={pick(p, "title", lang)} source="program-aside" style={{ width: "100%", justifyContent: "center", marginTop: 10 }} />
            <button type="button" className="link-arrow" style={{ marginTop: 18 }} data-open-chat>{t("global.mega.ask")}</button>
          </aside>
        </div>
      </section>
      {/* Photos from previous sessions of this kind of programme (editable in Admin → Content → img.prog.*) */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" data-bee-stop="right">
          <PhotoStrip label={t("programme.photos")} images={[1, 2, 3, 4].map((i) => ({ src: t(`img.prog.${photoSet}.${i}`) }))} />
        </div>
      </section>
      <section className="section band" id="enquire">
        <div className="container inq">
          <div>
            <span className="eyebrow">{pick(p, "title", lang)}</span>
            <h2 className="display d-l" style={{ margin: "18px 0" }}>{t("bschool.inquiry.title")}</h2>
            <p className="lead">{t("workshop.inquiry.text")}</p>
          </div>
          <div className="panel">
            <InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source={"program:" + p.slug}
              options={programOptions(allPrograms, lang, t)} initial={"p:" + p.slug} showGroup={p.category !== "training" && p.category !== "tasting"} showOrg={p.category === "school"} />
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
