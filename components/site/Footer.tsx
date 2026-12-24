import WaButton from "./WaButton";
import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import type { T } from "@/lib/content";
import { Facebook, Instagram, LinkedIn, Mail, Phone, TikTok, WhatsApp, YouTube } from "../icons";

export default function Footer({ lang, t, s, programs, dark = false }: { lang: Lang; t: T; s: Record<string, string>; programs: { slug: string; title: string }[]; dark?: boolean }) {
  const h = (p: string) => href(lang, p);
  const socials: Array<[string, React.ReactNode, string]> = [
    [s.instagram, <Instagram key="i" />, "Instagram"], [s.facebook, <Facebook key="f" />, "Facebook"], [s.linkedin, <LinkedIn key="l" />, "LinkedIn"],
    [s.youtube, <YouTube key="y" />, "YouTube"], [s.tiktok, <TikTok key="t" />, "TikTok"],
  ];
  return (
    <footer className="ftr">
      <div className="container">
        <div className="ftr__grid">
          <div className="ftr__about">
            <img src={dark ? "/brand/stacked-cream.svg" : "/brand/stacked-green.svg"} alt="The Swarm by Meriem" width={150} height={135} style={{ height: 96 }} />
            <p>{t("global.footer.line")}</p>
            <div className="socials">
              <a href={`https://wa.me/${s.whatsapp}`} aria-label="WhatsApp" target="_blank" rel="noopener"><WhatsApp /></a>
              {socials.filter(([u]) => u).map(([u, icon, n]) => <a key={n} href={u} aria-label={n} target="_blank" rel="noopener">{icon}</a>)}
            </div>
          </div>
          <div>
            <h5>{t("global.footer.programmes")}</h5>
            <ul>{programs.map((p) => <li key={p.slug}><Link href={h("/programs/" + p.slug)}>{p.title}</Link></li>)}</ul>
          </div>
          <div>
            <h5>{t("global.footer.explore")}</h5>
            <ul>
              <li><Link href={h("/")}>{t("global.nav.home")}</Link></li>
              <li><Link href={h("/about")}>{t("global.nav.about")}</Link></li>
              <li><Link href={h("/b-school")}>{t("global.nav.bschool")}</Link></li>
              <li><Link href={h("/workshop")}>{t("global.nav.workshop")}</Link></li>
              <li><Link href={h("/research")}>{t("global.nav.rnd")}</Link></li>
              <li><Link href={h("/gift-shop")}>{t("global.nav.giftshop")}</Link></li>
              <li><Link href={h("/community")}>{t("global.nav.community")}</Link></li>
              <li><Link href={h("/gallery")}>{t("global.link.gallery")}</Link></li>
              <li><Link href={h("/blog")}>{t("global.link.journal")}</Link></li>
              <li><Link href={h("/") + "#faq"}>{t("home.faq.label")}</Link></li>
              <li><Link href={h("/contact")}>{t("global.nav.contact")}</Link></li>
            </ul>
          </div>
          <div>
            <h5>{t("global.footer.reach")}</h5>
            <ul>
              <li><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" style={{ display: "flex", gap: 10, alignItems: "center" }}><WhatsApp width={16} /> <span dir="ltr">{s.contact_phone}</span></a></li>
              <li><a href={`tel:${(s.contact_phone || "").replace(/\s/g, "")}`} style={{ display: "flex", gap: 10, alignItems: "center" }}><Phone width={16} /> <span dir="ltr">{s.contact_phone}</span></a></li>
              <li><a href={`mailto:${s.contact_email}`} style={{ display: "flex", gap: 10, alignItems: "center" }}><Mail width={16} /> {s.contact_email}</a></li>
              <li className="muted">{lang === "ar" ? s.address_ar : s.address_en}</li>
            </ul>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 24 }}>
              <Link href={h("/contact")} className="btn btn--honey btn--sm">{t("global.nav.contact")}</Link>
              <WaButton source="footer" className="btn--sm" />
            </div>
          </div>
        </div>
        <div className="ftr__word" aria-hidden>The <span>Swarm</span></div>
        <div className="ftr__bar">
          <span>© {new Date().getFullYear()} The Swarm by Meriem. {t("global.footer.rights")}</span>
          <nav>
            <Link href={h("/privacy")}>{t("global.footer.privacy")}</Link>
            <Link href={h("/terms")}>{t("global.footer.terms")}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
