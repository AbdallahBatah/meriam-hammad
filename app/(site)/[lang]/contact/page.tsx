import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { href, type Lang } from "@/lib/i18n";
import PageHero from "@/components/site/PageHero";
import ContactForm from "@/components/site/ContactForm";
import { Clock, Mail, Phone, Pin, WhatsApp } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ topic?: string; program?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/contact"); }

export default async function Contact({ params, searchParams }: P) {
  const { lang } = await params;
  const sp = await searchParams;
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const h = (p: string) => href(lang, p);
  const ar = lang === "ar";
  const topics: [string, string][] = [
    ["training", t("contact.topic.training")], ["school", t("contact.topic.school")], ["event", t("contact.topic.event")],
    ["relocation", t("contact.topic.relocation")], ["partnership", t("contact.topic.partnership")], ["contact", t("contact.topic.other")],
  ];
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
                <iframe src={s.map_embed} title="Map" style={{ width: "100%", height: "100%", border: 0, filter: "grayscale(.6) invert(.9) hue-rotate(180deg)" }} loading="lazy" />
              </div>
            )}
          </div>
          <div className="panel" data-bee-stop="right">
            <h2 className="display d-m" style={{ marginBottom: 26 }}>{t("contact.form.title")}</h2>
            <ContactForm lang={lang} topics={topics} initialTopic={sp.topic} program={sp.program}
              L={{ topic: t("contact.form.topic"), name: t("contact.form.name"), email: t("contact.form.email"), phone: t("contact.form.phone"), org: t("contact.form.org"), message: t("contact.form.message"), send: t("contact.form.send"), sent: t("contact.form.sent"), err: ar ? "تعذّر الإرسال. تأكد من البيانات أو راسلنا عبر واتساب." : "We couldn't send that. Please check your details or message us on WhatsApp." }} />
          </div>
        </div>
      </section>
    </>
  );
}
