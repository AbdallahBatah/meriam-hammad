"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Arrow, Chevron, GLYPHS, Calendar } from "../icons";
import { basePath, href as hrefFor } from "@/lib/i18n";

type ProgLink = { href: string; title: string; tagline: string; category: string };
export type HeaderProps = {
  lang: "en" | "ar";
  home: string;
  switchHref: string;
  L: Record<string, string>;
  programs: ProgLink[];
  next: null | { href: string; title: string; when: string; price: string; image: string };
  links: Record<string, string>;
  aboutImage: string;
};

export default function Header(p: HeaderProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const closeT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { setOpen(null); setMobile(false); }, [pathname]);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMobile(false); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    if (mobile) window.__lenis?.stop(); else window.__lenis?.start();
  }, [mobile]);

  const enter = (k: string) => { clearTimeout(closeT.current); setOpen(k); };
  const leave = () => { closeT.current = setTimeout(() => setOpen(null), 180); };

  const L = p.L;
  const other = p.lang === "en" ? "ar" : "en";
  const switchHref = hrefFor(other, basePath(pathname || "/"));
  const progLinks = p.programs.map((pr) => (
    <Link key={pr.href} href={pr.href} className="mega__link">
      <i className="mega__glyph">{(GLYPHS[pr.category] || GLYPHS.training)({})}</i>
      <div><strong>{pr.title}</strong><span>{pr.tagline}</span></div>
    </Link>
  ));
  const aboutLinks: Array<[string, string, string, string]> = [
    [p.links.about, L.story, L.aboutIntroShort, "story"],
    [p.links.founder, L.founder, L.founderShort, "founder"],
    [p.links.research, L.research, L.researchShort, "research"],
    [p.links.gallery, L.gallery, L.galleryShort, "gallery"],
    [p.links.blog, L.journal, L.journalShort, "journal"],
    [p.links.faq, L.faq, L.faqShort, "faq"],
  ];

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className={`hdr${scrolled ? " is-scrolled" : ""}${hidden && !open && !mobile ? " is-hidden" : ""}${open ? " mega-open" : ""}`}>
        <div className="container hdr__in">
          <Link href={p.home} className="hdr__logo" aria-label="The Swarm by Meriem — home">
            <img src="/brand/horizontal-cream.svg" alt="The Swarm by Meriem" width={190} height={61} />
          </Link>
          <nav className="nav" aria-label="Main">
            <div className="nav__item" onMouseEnter={() => enter("programmes")} onMouseLeave={leave}>
              <button className="nav__btn" aria-expanded={open === "programmes"} onClick={() => setOpen(open === "programmes" ? null : "programmes")}>
                {L.programmes} <Chevron />
              </button>
            </div>
            <Link className="nav__btn" href={p.links.school}>{L.school}</Link>
            <div className="nav__item" onMouseEnter={() => enter("about")} onMouseLeave={leave}>
              <button className="nav__btn" aria-expanded={open === "about"} onClick={() => setOpen(open === "about" ? null : "about")}>
                {L.about} <Chevron />
              </button>
            </div>
            <Link className="nav__btn" href={p.links.research}>{L.research}</Link>
            <Link className="nav__btn" href={p.links.gallery}>{L.gallery}</Link>
            <Link className="nav__btn" href={p.links.contact}>{L.contact}</Link>
          </nav>
          <div className="hdr__actions">
            <a href={switchHref} className="lang-switch" hrefLang={other} lang={other}>{L.switch}</a>
            <Link href={p.links.book} className="btn btn--honey btn--sm">{L.book} <Arrow /></Link>
            <button className="burger" aria-label="Menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}><span /><span /></button>
          </div>
        </div>
      </header>

      <div className={`mega${open ? " is-open" : ""}`} onMouseEnter={() => open && enter(open)} onMouseLeave={leave}>
        <div className="container">
          <div className={`mega__panel${open === "programmes" ? " is-active" : ""}`}>
            <div className="mega__intro">
              <span className="eyebrow">{L.programmes}</span>
              <h3 className="display">{L.programmesTitle}</h3>
              <p>{L.programmesIntro}</p>
            </div>
            <div className="mega__links">{progLinks}</div>
            {p.next ? (
              <Link href={p.next.href} className="mega__feature">
                <img src={p.next.image} alt="" />
                <span className="tag">{L.next}</span>
                <h4>{p.next.title}</h4>
                <span style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--cream-2)", fontSize: 14 }}><Calendar width={16} /> {p.next.when}</span>
                <span className="pill" style={{ marginTop: 12, alignSelf: "flex-start" }}>{p.next.price}</span>
              </Link>
            ) : <div />}
            <div className="mega__ask">
              <span>{L.ask}</span>
              <button className="link-arrow" onClick={() => { setOpen(null); window.dispatchEvent(new CustomEvent("swarm:chat")); }}>{L.askCta} <Arrow /></button>
            </div>
          </div>
          <div className={`mega__panel${open === "about" ? " is-active" : ""}`}>
            <div className="mega__intro">
              <span className="eyebrow">{L.about}</span>
              <h3 className="display">{L.aboutTitle}</h3>
              <p>{L.aboutIntro}</p>
            </div>
            <div className="mega__links">
              {aboutLinks.map(([href, t, d, g]) => (
                <Link key={t} href={href} className="mega__link">
                  <i className="mega__glyph">{GLYPHS[g]({})}</i>
                  <div><strong>{t}</strong><span>{d}</span></div>
                </Link>
              ))}
            </div>
            <Link href={p.links.founder} className="mega__feature">
              <img src={p.aboutImage} alt="" style={{ objectPosition: "50% 20%" }} />
              <span className="tag">{L.founderTag}</span>
              <h4>{L.founder}</h4>
              <span style={{ color: "var(--cream-2)", fontSize: 14 }}>{L.founderNick}</span>
            </Link>
          </div>
        </div>
      </div>
      <div className={`mega-scrim${open ? " is-open" : ""}`} onClick={() => setOpen(null)} aria-hidden />

      <div className={`mmenu${mobile ? " is-open" : ""}`} aria-hidden={!mobile} data-lenis-prevent>
        <details>
          <summary>{L.programmes}</summary>
          <div>{p.programs.map((pr) => <Link key={pr.href} href={pr.href}>{pr.title}</Link>)}</div>
        </details>
        <Link className="mmenu__top" href={p.links.school} style={{ borderBottom: "1px solid var(--line)" }}>{L.school}</Link>
        <details>
          <summary>{L.about}</summary>
          <div>{aboutLinks.map(([href, t]) => <Link key={t} href={href}>{t}</Link>)}</div>
        </details>
        <Link className="mmenu__top" href={p.links.contact} style={{ borderBottom: "1px solid var(--line)" }}>{L.contact}</Link>
        <div className="mmenu__foot">
          <Link href={p.links.book} className="btn btn--honey">{L.book} <Arrow /></Link>
          <a href={switchHref} className="btn">{L.switch}</a>
        </div>
      </div>
    </>
  );
}
