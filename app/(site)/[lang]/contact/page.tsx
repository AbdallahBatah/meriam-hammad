import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { href, type Lang } from "@/lib/i18n";
import PageHero from "@/components/site/PageHero";
import InquiryForm from "@/components/site/InquiryForm";
import { inquiryLabels, programOptions, contactOptions } from "@/lib/inquiry";
import { getPrograms } from "@/lib/data";
import { Clock, Mail, Phone, Pin, WhatsApp } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ topic?: string; program?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/contact"); }

export default async function Contact({ params, searchParams }: P) {
  const { lang } = await params;
  const sp = await searchParams;
  const [t, s, programs] = await Promise.all([getT(lang), getSettings(), getPrograms()]);
  const h = (p: string) => href(lang, p);
  const ar = lang === "ar";
  // Topics from the site structure; a programme passed as ?program= is added and preselected.
  const prog = sp.program ? programOptions(programs, lang, t).find((o) => o.value === "p:" + sp.program) : undefined;
  const topics = contactOptions(t);
  const options = [...(prog ? [prog] : []), ...topics];
  const alias: Record<string, string> = { partnership: "research", relocation: "course", training: "course", event: "corporate", community: "membership" };
  const topic = sp.topic ? alias[sp.topic] || sp.topic : undefined;
  const initial = prog ? prog.value : topics.some((o) => o.value === topic) ? topic : undefined;
  return (
    <>
      <PageHero label={t("contact.hero.label")} title={t("contact.hero.title")} text={t("contact.hero.text")} crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/contact"), label: t("contact.hero.label") }]} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container contact">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("contact.details")}</span>
            <div className="lines" style={{ marginTop: 22 }} data-stagger>
              <a className="line-card" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener"><i><WhatsApp /></i><div><small>WhatsApp</small><b>{s.contact_phone}</b></div></a>
              <a className="line-card" href={`tel:${(s.contact_phone || "").replace(/\s/g, "")}`}><i><Phone /></i><div><small>{ar ? "الهاتف" : "Phone"}</small><b>{s.contact_phone}</b></div></a>
              <a className="line-card" href={`mailto:${s.contact_email}`}><i><Mail /></i><div><small>{ar ? "البريد" : "Email"}</small><b>{s.contact_email}</b></div></a>
              <div className="line-card"><i><Pin /></i><div><small>{ar ? "الموقع" : "Location"}</small><b style={{ direction: "inherit" }}>{ar ? s.address_ar : s.address_en}</b></div></div>
              <div className="line-card"><i><Clock /></i><div><small>{ar ? "ساعات العمل" : "Hours"}</small><b style={{ direction: "inherit", fontSize: 15 }}>{t("contact.hours")}</b></div></div>
            </div>
            {s.map_embed && (
              <div style={{ marginTop: 22, borderRadius: 18, overflow: "hidden", border: "1px solid var(--line)", aspectRatio: "4/3" }}>
                <iframe src={s.map_embed} title="Map" style={{ width: "100%", height: "100%", border: 0, filter: "grayscale(.3)" }} loading="lazy" />
              </div>
            )}
          </div>
          <div className="panel" data-bee-stop="right">
            <h2 className="display d-m" style={{ marginBottom: 26 }}>{t("contact.form.title")}</h2>
            <InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="contact" options={options} initial={initial} showOrg />
          </div>
        </div>
      </section>
    </>
  );
}
