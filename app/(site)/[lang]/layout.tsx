import "@fontsource/cormorant-garamond/latin-300.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-300-italic.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "../../tajawal.css";
import "../../site.css";
import { notFound } from "next/navigation";
import type { Viewport } from "next";
import { isLang, dirOf, href, type Lang, fmtRange, money, pick } from "@/lib/i18n";
import { getT } from "@/lib/content";
import { getSettings, siteUrl } from "@/lib/settings";
import { getPrograms, nextSession } from "@/lib/data";
import { jsonLd } from "@/lib/seo";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import ChatWidget from "@/components/site/ChatWidget";
import HexField from "@/components/fx/HexField";
import Motion from "@/components/fx/Motion";
import Preloader from "@/components/fx/Preloader";
import Cursor from "@/components/fx/Cursor";
import BeeJourney from "@/components/fx/BeeJourney";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#0a0b08", width: "device-width", initialScale: 1 };

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  if (!isLang(l)) notFound();
  const lang = l as Lang;
  const [t, s, programs, next] = await Promise.all([getT(lang), getSettings(), getPrograms(), nextSession()]);
  const h = (p: string) => href(lang, p);
  const base = siteUrl(s);

  const L = {
    programmes: t("global.nav.programmes"), school: t("global.nav.school"), about: t("global.nav.about"),
    research: t("global.nav.research"), gallery: t("global.link.gallery"), contact: t("global.nav.contact"),
    switch: t("global.lang.switch"), book: t("global.nav.book"), programmesTitle: t("global.mega.programmes.title"),
    programmesIntro: t("global.mega.programmes.intro"), next: t("global.mega.next"), ask: t("global.mega.ask"),
    askCta: t("global.mega.askcta"), aboutTitle: t("global.mega.about.title"), aboutIntro: t("global.mega.about.intro"),
    story: t("global.link.story"), founder: t("global.link.founder"), journal: t("global.link.journal"), faq: t("global.link.faq"),
    aboutIntroShort: t("global.short.story"), founderShort: t("global.short.founder"), researchShort: t("global.short.research"),
    galleryShort: t("global.short.gallery"), journalShort: t("global.short.journal"), faqShort: t("global.short.faq"),
    founderTag: t("global.mega.founder.tag"), founderNick: t("home.founder.nick"),
  };

  const org = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "EducationalOrganization"], "@id": base + "/#org", name: "The Swarm by Meriem",
        alternateName: ["The Swarm", "ذا سوارم من مريم", "The Bees School UAE"], url: base, logo: base + "/brand/stacked-gold.svg",
        description: lang === "ar" ? s.org_description_ar : s.org_description_en, email: s.contact_email, telephone: s.contact_phone,
        areaServed: { "@type": "Country", name: "United Arab Emirates" },
        founder: { "@id": base + "/#meriem" },
        sameAs: [s.instagram, s.facebook, s.linkedin, s.youtube, s.tiktok].filter(Boolean),
        contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", telephone: s.contact_phone, email: s.contact_email, availableLanguage: ["English", "Arabic"] }],
      },
      {
        "@type": "Person", "@id": base + "/#meriem", name: "Dr. Meriem Hammal", alternateName: "Bee Fairy Lady",
        jobTitle: "Founder, veterinarian, entomologist and professional beekeeper", worksFor: { "@id": base + "/#org" },
        knowsAbout: ["Beekeeping", "Royal jelly", "Queen breeding", "Pollinator science", "Entomology", "Veterinary medicine"],
        memberOf: [{ "@type": "Organization", name: "North Africa Youth Beekeeping Commission" }, { "@type": "Organization", name: "Apimondia Africa — Honey Quality Commission" }],
        image: base + t("img.founder"),
      },
      { "@type": "WebSite", "@id": base + "/#site", url: base, name: "The Swarm by Meriem", inLanguage: ["en", "ar"], publisher: { "@id": base + "/#org" } },
    ],
  };

  return (
    <html lang={lang} dir={dirOf(lang)} suppressHydrationWarning>
      <head>
        {s.ga4_id ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${s.ga4_id}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${s.ga4_id.replace(/[^A-Z0-9-]/gi, "")}');` }} />
          </>
        ) : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
        <script dangerouslySetInnerHTML={{ __html: `(function(){var h=document.documentElement;setTimeout(function(){if(!window.__swarmFx){h.classList.add('is-ready','fx-off');}},3500);})();` }} />
      </head>
      <body>
        <Preloader />
        <HexField />
        <div className="grain" aria-hidden />
        <Cursor />
        <Motion />
        <Header
          lang={lang}
          home={h("/")}
          switchHref={lang === "en" ? "/ar" : "/"}
          L={L}
          programs={programs.map((p) => ({ href: h("/programs/" + p.slug), title: pick(p, "title", lang), tagline: pick(p, "tagline", lang), category: p.category }))}
          next={next ? {
            href: h("/programs/" + next.slug), title: lang === "ar" ? next.title_ar : next.title_en,
            when: fmtRange(next.start_date, next.end_date, lang),
            price: money(next.discount_price ?? next.price, lang) + (next.discount_price ? ` · ${lang === "ar" ? next.discount_label_ar : next.discount_label_en}` : ""),
            image: t("img.home.training"),
          } : null}
          links={{ about: h("/about"), founder: h("/about") + "#founder", research: h("/research"), gallery: h("/gallery"), blog: h("/blog"), faq: h("/") + "#faq", school: h("/bees-school"), contact: h("/contact"), book: h("/book") }}
          aboutImage={t("img.founder")}
        />
        <main id="main">
          <BeeJourney />
          {children}
        </main>
        <Footer lang={lang} t={t} s={s} programs={programs.map((p) => ({ slug: p.slug, title: pick(p, "title", lang) }))} />
        <ChatWidget
          lang={lang}
          whatsapp={s.whatsapp}
          L={{ title: t("chat.title"), subtitle: t("chat.subtitle"), welcome: t("chat.welcome"), placeholder: t("chat.placeholder"), s1: t("chat.s1"), s2: t("chat.s2"), s3: t("chat.s3"), human: t("chat.human"), tip: t("chat.tip") }}
        />
      </body>
    </html>
  );
}
