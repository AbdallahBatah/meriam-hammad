"use client";
import WaButton from "./WaButton";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Arrow, Chevron, GLYPHS, Calendar, Leaf } from "../icons";
import { basePath, href as hrefFor } from "@/lib/i18n";

type ProgLink = { href: string; title: string; tagline: string; category: string; group?: string };
export type HeaderProps = {
  lang: "en" | "ar";
  L: Record<string, string>;
  programs: ProgLink[];
  next: null | { href: string; title: string; when: string; price: string; image: string };
  links: { home: string; about: string; bschool: string; workshop: string; rnd: string; giftshop: string; community: string; contact: string; npc: string };
  dark?: boolean;
};

export default function Header(p: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [npc, setNpc] = useState(false);
  const pathname = usePathname() || "/";
  const closeT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { setOpen(false); setMobile(false); setNpc(false); }, [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMobile(false); setNpc(false); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => { document.documentElement.style.overflow = mobile ? "hidden" : ""; }, [mobile]);

  const L = p.L;
  const other = p.lang === "en" ? "ar" : "en";
  const switchHref = hrefFor(other, basePath(pathname));
  const here = basePath(pathname);
  const active = (h: string) => {
    const b = basePath(h);
    return b === "/" ? here === "/" : here === b || here.startsWith(b + "/") || (b === "/b-school" && here.startsWith("/programs/"));
  };
  const enter = () => { clearTimeout(closeT.current); setOpen(true); };
  const leave = () => { closeT.current = setTimeout(() => setOpen(false), 160); };

  const items: Array<[string, string]> = [
    [p.links.home, L.home], [p.links.about, L.about], ["#bschool", L.bschool],
    [p.links.workshop, L.workshop], [p.links.rnd, L.rnd], [p.links.giftshop, L.giftshop], [p.links.community, L.community],
  ];

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className={`hdr${scrolled ? " is-scrolled" : ""}${open ? " mega-open" : ""}`}>
        <div className="container hdr__in">
          <Link href={p.links.home} className="hdr__logo" aria-label="The Swarm by Meriem — home">
            <img src={p.dark ? "/brand/horizontal-cream.svg" : "/brand/horizontal-green.svg"} alt="The Swarm by Meriem" width={190} height={61} />
          </Link>
          <nav className="nav" aria-label="Main">
            {items.map(([h, label]) =>
              h === "#bschool" ? (
                <div className="nav__item" key={h} onMouseEnter={enter} onMouseLeave={leave}>
                  <button className={"nav__btn" + (active(p.links.bschool) ? " is-active" : "")} aria-expanded={open} onClick={() => setOpen(!open)}>
                    {label} <Chevron />
                  </button>
                </div>
              ) : (
                <Link key={h} href={h} className={"nav__btn" + (active(h) ? " is-active" : "")}>{label}</Link>
              )
            )}
            {/* Nature Positive Credit: icon right after Community & Membership, details on hover / tap */}
            <div className={"nav__item npc" + (npc ? " is-open" : "")} onMouseLeave={() => setNpc(false)}>
              <button type="button" className="npc__btn" aria-label={L.npcTitle} aria-expanded={npc} onClick={() => setNpc(!npc)}><Leaf width={18} height={18} /></button>
              <div className="npc__pop" role="dialog" aria-label={L.npcTitle}>
                <span className="npc__ico"><Leaf width={20} height={20} /></span>
                <strong>{L.npcTitle}</strong>
                <p>{L.npcText}</p>
                <Link href={p.links.npc} className="link-arrow">{L.npcCta} <Arrow /></Link>
              </div>
            </div>
          </nav>
          <div className="hdr__actions">
            <a href={switchHref} className="lang-switch" hrefLang={other} lang={other}>{L.switch}</a>
            <Link href={p.links.contact} className="btn btn--honey btn--sm hdr__contact">{L.contact}</Link>
            <button className="burger" aria-label="Menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}><span /><span /></button>
          </div>
        </div>
      </header>

      <div className={`mega${open ? " is-open" : ""}`} onMouseEnter={enter} onMouseLeave={leave}>
        <div className="container">
          <div className="mega__panel is-active">
            <div className="mega__intro">
              <span className="eyebrow">{L.bschool}</span>
              <h3 className="display">{L.programmesTitle}</h3>
              <p>{L.programmesIntro}</p>
              <Link href={p.links.bschool} className="link-arrow" style={{ marginTop: 14 }}>{L.overview} <Arrow /></Link>
            </div>
            <div className="mega__links">
              {p.programs.map((pr, k) => (
                <div key={pr.href} style={{ display: "contents" }}>
                {pr.group && pr.group !== p.programs[k - 1]?.group && <span className="mega__group">{pr.group}</span>}
                <Link href={pr.href} className="mega__link">
                  <i className="mega__glyph">{(GLYPHS[pr.category] || GLYPHS.training)({})}</i>
                  <div><strong>{pr.title}</strong><span>{pr.tagline}</span></div>
                </Link>
                </div>
              ))}
            </div>
            {p.next ? (
              <Link href={p.next.href} className="mega__feature">
                <img src={p.next.image} alt="" />
                <span className="tag">{L.next}</span>
                <h4>{p.next.title}</h4>
                <span className="mega__when"><Calendar width={16} /> {p.next.when}</span>
                <span className="pill" style={{ marginTop: 12, alignSelf: "flex-start" }}>{p.next.price}</span>
              </Link>
            ) : <div />}
            <div className="mega__ask">
              <span>{L.ask}</span>
              <button className="link-arrow" onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent("swarm:chat")); }}>{L.askCta} <Arrow /></button>
            </div>
          </div>
        </div>
      </div>
      <div className={`mega-scrim${open ? " is-open" : ""}`} onClick={() => setOpen(false)} aria-hidden />

      <div className={`mmenu${mobile ? " is-open" : ""}`} aria-hidden={!mobile}>
        <Link className="mmenu__top" href={p.links.home}>{L.home}</Link>
        <Link className="mmenu__top" href={p.links.about}>{L.about}</Link>
        <details>
          <summary>{L.bschool}</summary>
          <div>
            <Link href={p.links.bschool}>{L.overview}</Link>
            {p.programs.map((pr) => <Link key={pr.href} href={pr.href}>{pr.title}</Link>)}
          </div>
        </details>
        <Link className="mmenu__top" href={p.links.workshop}>{L.workshop}</Link>
        <Link className="mmenu__top" href={p.links.rnd}>{L.rnd}</Link>
        <Link className="mmenu__top" href={p.links.giftshop}>{L.giftshop}</Link>
        <Link className="mmenu__top" href={p.links.community}>{L.community}</Link>
        <details className="mmenu__npc">
          <summary><Leaf width={18} height={18} /> {L.npcTitle}</summary>
          <div><p>{L.npcText}</p><Link href={p.links.npc}>{L.npcCta} →</Link></div>
        </details>
        <div className="mmenu__foot">
          <Link href={p.links.contact} className="btn btn--honey">{L.contact} <Arrow /></Link>
          <WaButton source="mobile-menu" />
          <a href={switchHref} className="btn">{L.switch}</a>
        </div>
      </div>
    </>
  );
}
