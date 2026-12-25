import "@fontsource/cormorant-garamond/latin-300.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/cormorant-garamond/latin-300-italic.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "../../tajawal.css";
import "../../themes/calm.css";
import "../../themes/classic.css";
import "../../themes/shared.css";
import { notFound } from "next/navigation";
import type { Viewport } from "next";
import { isLang, dirOf, href, type Lang, fmtRange, money, pick } from "@/lib/i18n";
import { getT } from "@/lib/content";
import { getSettings, siteUrl } from "@/lib/settings";
import { getPrograms, nextSession } from "@/lib/data";
import { jsonLd } from "@/lib/seo";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { WaProvider } from "@/components/site/WaButton";
import WhatsAppFab from "@/components/site/WhatsAppFab";
import ChatWidget from "@/components/site/ChatWidget";
import Motion from "@/components/fx/Motion";
import MotionClassic from "@/components/fx/MotionClassic";
import HexField from "@/components/fx/HexField";
import Preloader from "@/components/fx/Preloader";
import Cursor from "@/components/fx/Cursor";
import BeeJourney from "@/components/fx/BeeJourney";
import { getTheme } from "@/lib/theme";

export const dynamic = "force-dynamic";
export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return { themeColor: theme === "classic" ? "#0a0b08" : theme === "white" ? "#ffffff" : "#f6f1e4", width: "device-width", initialScale: 1 };
}

const BSCHOOL = ["training", "tasting"]; // professional courses in the BeeSchool menu
const clean = (v: string, re: RegExp) => (v || "").replace(re, "");

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  if (!isLang(l)) notFound();
  const lang = l as Lang;
  const [t, s, programs, next, theme] = await Promise.all([getT(lang), getSettings(), getPrograms(), nextSession(), getTheme()]);
  const classic = theme === "classic";
  const h = (p: string) => href(lang, p);
  const base = siteUrl(s);

  const L = {
    home: t("global.nav.home"), about: t("global.nav.about"), bschool: t("global.nav.bschool"), workshop: t("global.nav.workshop"),
    rnd: t("global.nav.rnd"), giftshop: t("global.nav.giftshop"), community: t("global.nav.community"), contact: t("global.nav.contact"), switch: t("global.lang.switch"),
    npcTitle: t("npc.title"), npcText: t("npc.text"), npcCta: t("npc.cta"),
    programmesTitle: t("global.mega.programmes.title"), programmesIntro: t("global.mega.programmes.intro"), next: t("global.mega.next"),
    ask: t("global.mega.ask"), askCta: t("global.mega.askcta"), overview: lang === "ar" ? "نظرة على مدرسة النحل" : "BeeSchool overview",
  };

  const org = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "EducationalOrganization"], "@id": base + "/#org", name: "The Swarm by Meriem",
        alternateName: ["The Swarm", "ذا سوارم من مريم", "The Bees School UAE", "BeeSchool", "The Swarm BeeSchool"], url: base, logo: base + "/brand/stacked-green.svg",
        description: lang === "ar" ? s.org_description_ar : s.org_description_en, email: s.contact_email, telephone: s.contact_phone,
        areaServed: { "@type": "Country", name: "United Arab Emirates" },
        founder: { "@id": base + "/#meriem" },
        sameAs: [s.instagram, s.facebook, s.linkedin, s.youtube, s.tiktok].filter(Boolean),
        contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", telephone: s.contact_phone, email: s.contact_email, availableLanguage: ["English", "Arabic"] }],
      },
      {
        "@type": "Person", "@id": base + "/#meriem", name: "Dr. Meriem Hammal", alternateName: "Bee Fairy Lady",
        jobTitle: "Founder, veterinarian and professional beekeeper", worksFor: { "@id": base + "/#org" },
        knowsAbout: ["Beekeeping", "Royal jelly", "Queen breeding", "Pollinator science", "Veterinary medicine"],
        memberOf: [{ "@type": "Organization", name: "North Africa Youth Beekeeping Commission" }, { "@type": "Organization", name: "Apimondia Africa — Honey Quality Commission" }],
        image: base + t("img.founder"),
      },
      { "@type": "WebSite", "@id": base + "/#site", url: base, name: "The Swarm by Meriem", inLanguage: ["en", "ar"], publisher: { "@id": base + "/#org" } },
    ],
  };

  // Tracking IDs from Admin → SEO (each one only loads when filled in)
  const ga4 = clean(s.ga4_id, /[^A-Z0-9-]/gi), ads = clean(s.google_ads_id, /[^A-Z0-9-]/gi), adsLabel = clean(s.google_ads_label, /[^A-Za-z0-9_-]/g);
  const pixel = clean(s.meta_pixel_id, /\D/g), tiktok = clean(s.tiktok_pixel_id, /[^A-Z0-9]/gi);
  const gtagId = ga4 || ads;

  return (
    <html lang={lang} dir={dirOf(lang)} data-theme={theme} suppressHydrationWarning>
      <head>
        {gtagId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${ga4 ? `gtag('config','${ga4}');` : ""}${ads ? `gtag('config','${ads}');` : ""}${ads && adsLabel ? `window.__swarmAds={sendTo:'${ads}/${adsLabel}'};` : ""}` }} />
          </>
        ) : null}
        {pixel ? (
          <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');` }} />
        ) : null}
        {tiktok ? (
          <script dangerouslySetInnerHTML={{ __html: `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tiktok}');ttq.page();}(window,document,'ttq');` }} />
        ) : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
        <script dangerouslySetInnerHTML={{ __html: `(function(){var h=document.documentElement;setTimeout(function(){h.classList.add('is-ready');if(!window.__swarmFx)h.classList.add('fx-off');},${classic ? 3500 : 2500});})();` }} />
      </head>
      <body>
        <WaProvider value={{ number: s.whatsapp, label: t("global.cta.whatsapp"), message: t("whatsapp.msg") }}>
        {classic ? (
          <>
            <Preloader />
            <HexField />
            <div className="grain" aria-hidden />
            <Cursor />
            <MotionClassic />
          </>
        ) : <Motion />}
        <Header
          dark={classic}
          lang={lang}
          L={L}
          programs={[
            ...programs.filter((p) => BSCHOOL.includes(p.category)).map((p) => ({ href: h("/programs/" + p.slug), title: pick(p, "title", lang), tagline: pick(p, "tagline", lang), category: p.category, group: t("global.nav.courses") })),
            { href: h("/b-school") + "#schools", title: t("bschool.schools.label"), tagline: t("home.pillar.school.d"), category: "school", group: t("bschool.schools.label") },
            { href: h("/b-school") + "#host", title: t("global.nav.hosting"), tagline: t("bschool.host.1").split(":")[0], category: "community", group: t("bschool.schools.label") },
          ]}
          next={next ? {
            href: h("/programs/" + next.slug), title: lang === "ar" ? next.title_ar : next.title_en,
            when: fmtRange(next.start_date, next.end_date, lang),
            price: money(next.discount_price ?? next.price, lang) + (next.discount_price ? ` · ${lang === "ar" ? next.discount_label_ar : next.discount_label_en}` : ""),
            image: t("img.home.training"),
          } : null}
          links={{ home: h("/"), about: h("/about"), bschool: h("/b-school"), workshop: h("/workshop"), rnd: h("/research"), giftshop: h("/gift-shop"), community: h("/community"), contact: h("/contact"), npc: h("/contact?topic=nature-credit") }}
        />
        <main id="main">
          {classic && <BeeJourney />}
          {children}
        </main>
        <Footer dark={classic} lang={lang} t={t} s={s} programs={programs.map((p) => ({ slug: p.slug, title: pick(p, "title", lang) }))} />
        <WhatsAppFab number={s.whatsapp} label={t("whatsapp.fab")} message={t("whatsapp.msg")} />
        <ChatWidget
          lang={lang}
          whatsapp={s.whatsapp}
          L={{ title: t("chat.title"), subtitle: t("chat.subtitle"), welcome: t("chat.welcome"), placeholder: t("chat.placeholder"), s1: t("chat.s1"), s2: t("chat.s2"), s3: t("chat.s3"), human: t("chat.human"), tip: t("chat.tip") }}
        />
        </WaProvider>
      </body>
    </html>
  );
}
