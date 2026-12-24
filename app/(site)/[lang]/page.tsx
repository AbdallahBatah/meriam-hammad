import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta, jsonLd } from "@/lib/seo";
import { href, type Lang, fmtDate, fmtRange, money, pick } from "@/lib/i18n";
import { getPrograms, getFaqs, getProjects, nextSession, unitPrice } from "@/lib/data";
import { Arrow, Calendar, GLYPHS } from "@/components/icons";
import CubeGallery from "@/components/fx/CubeGallery";
import Countdown from "@/components/site/Countdown";
import { getTheme } from "@/lib/theme";
import PathList from "@/components/site/PathList";
import PromoBanner from "@/components/site/PromoBanner";
import InquiryForm from "@/components/site/InquiryForm";
import { inquiryLabels, programOptions } from "@/lib/inquiry";
import { getSettings } from "@/lib/settings";
import Faq from "@/components/site/Faq";
import Drip from "@/components/site/Drip";

type P = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return buildMeta(lang, "/");
}

export default async function Home({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const [programs, faqs, projects, next, s, theme] = await Promise.all([getPrograms(), getFaqs(), getProjects(), nextSession(), getSettings(), getTheme()]);
  const fx = theme === "classic"; // classic design: scroll-driven effects
  const cert = programs.find((p) => p.booking_mode === "book");
  const ar = lang === "ar";

  const pillars: Array<[string, string, string, string]> = [
    ["training", "home.pillar.courses", "/b-school#courses", "img.pillar.courses"],
    ["community", "home.pillar.hosting", "/b-school#host", "img.pillar.hosting"],
    ["school", "home.pillar.school", "/b-school#schools", "img.pillar.school"],
    ["workshop", "home.pillar.workshops", "/workshop", "img.pillar.workshops"],
    ["research", "home.pillar.research", "/research", "img.pillar.research"],
    ["event", "home.pillar.gift", "/gift-shop", "img.pillar.gift"],
  ];

  return (
    <>
      {/* ───────── HERO */}
      <section className="hero">
        <div className="container hero__grid">
          <div data-bee-stop="center" data-bee-x="0.47">
            <span className="eyebrow">{t("home.hero.eyebrow")}</span>
            <h1 className="display d-xxl hero__title">
              <span className="line"><span>{t("home.hero.title.1")}</span></span>
              <span className="line"><span><em>{t("home.hero.title.2")}</em></span></span>
            </h1>
            <p className="lead hero__sub">{t("home.hero.sub")}</p>
            <div className="hero__ctas">
              <Link href={cert ? h("/book?program=" + cert.slug) : h("/book")} className="btn btn--honey">{t("home.hero.cta1")} <Arrow /></Link>
              <Link href={h("/b-school")} className="btn">{t("home.hero.cta2")}</Link>
            </div>
            {next && (
              <Link href={h("/programs/" + next.slug)} className="hero__chip">
                <span className="pulse"><Calendar /></span>
                <span>{t("home.hero.chip")} · <b>{fmtRange(next.start_date, next.end_date, lang)}</b></span>
              </Link>
            )}
          </div>
          {fx ? (
            <div className="mosaic" aria-hidden>
              {/* honeycomb flower: logo in the centre, six photos around it */}
              {([
                [19, 5.8, "img.home.hero.1", -30, ".15s"], [51, 5.8, "img.home.hero.2", -60, ".25s"],
                [3, 33, "img.home.hero.5", -15, ".35s"], [67, 33, "img.home.hero.3", -45, ".45s"],
                [19, 60.2, "img.founder", -25, ".55s"], [51, 60.2, "img.home.hero.4", -70, ".65s"],
              ] as const).map(([l, tp, k, d, dl]) => (
                <div key={k} className="mosaic__cell" style={{ top: `${tp}%`, insetInlineStart: `${l}%`, transitionDelay: dl }} data-drift={fx ? d : undefined}>
                  <img src={t(k)} alt="" style={{ objectPosition: "50% 30%" }} />
                </div>
              ))}
              <div className="mosaic__cell mosaic__cell--logo" style={{ top: "33%", insetInlineStart: "35%", transitionDelay: ".05s" }} data-drift={fx ? "-40" : undefined}><img src="/brand/mark-cream.svg" alt="" /></div>
            </div>
          ) : (
            <div className="hero-media">
              <div className="hero-media__main">
                <video src={t("video.home.hero")} poster={t("video.home.poster")} autoPlay muted loop playsInline preload="metadata" aria-label={t("home.founder.name")} data-autoplay />
              </div>
              <figure className="hero-media__pic hero-media__pic--a"><img src={t("img.home.hero.1")} alt="" /></figure>
              <figure className="hero-media__pic hero-media__pic--b"><img src={t("img.home.hero.5")} alt="" /></figure>
            </div>
          )}
        </div>
        {fx && <div className="scroll-cue"><i />{t("global.scroll")}</div>}
      </section>

      {/* ───────── ROTATING PROMO BANNER */}
      <PromoBanner label={t("promo.label")} cta={t("promo.cta")} slides={[1, 2, 3].map((i) => ({ text: t(`promo.${i}.t`), href: h(t(`promo.${i}.link`) || "/"), image: t(`img.promo.${i}`) }))} />

      {/* ───────── MARQUEE */}
      <div className="marquee" aria-hidden>
        <div className="marquee__track">
          {(fx ? [0, 1] : [0]).map((k) => t("home.marquee").split("|").map((w, i) => <span className="marquee__item" key={k + "-" + i}>{w}</span>))}
        </div>
      </div>

      {/* ───────── MANIFESTO */}
      <section className="section">
        <div className="container" data-bee-stop="left">
          <span className="eyebrow">{t("home.intro.label")}</span>
          {fx
            ? <p className="manifesto__text" data-words data-highlight={ar ? "الملقِّحات|النحل|الخلية" : "pollinator|native|bee|hive-based"}>{t("home.intro.text")}</p>
            : <p className="manifesto__text" data-reveal>{t("home.intro.text")}</p>}
          <div className="stats">
            {[1, 2, 3].map((i) => (
              <div className="stat" key={i} data-reveal style={{ ["--d" as string]: `${i * 0.12}s` }}>
                <div className="stat__n" data-count={fx ? t(`home.stat${i}.n`) : undefined}>{t(`home.stat${i}.n`)}</div>
                <div className="stat__l">{t(`home.stat${i}.l`)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── PILLARS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right">
            <div>
              <span className="eyebrow">{t("home.pillars.label")}</span>
              <h2 className="display d-l" data-reveal>{t("home.pillars.title")}</h2>
            </div>
          </div>
          <div className="comb" data-stagger>
            {pillars.map(([g, k, link, img], i) => {
              const G = GLYPHS[g];
              return (
                <Link href={h(link)} className="cell" key={k}>
                  <div className="cell__bg" aria-hidden><img src={t(img)} alt="" loading="lazy" /></div>
                  <span className="cell__num">0{i + 1}</span>
                  <div>
                    <i className="cell__glyph"><G /></i>
                    <h3>{t(k + ".t")}</h3>
                    <p>{t(k + ".d")}</p>
                  </div>
                  <span className="cell__go"><Arrow /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── TRAINING FEATURE */}
      {cert && (
        <section className="section">
          <div className="container feature">
            <div className="feature__media" data-reveal="scale">
              <img src={t("img.home.training")} alt={pick(cert, "title", lang)} data-parallax={fx ? "14" : undefined} loading="lazy" />
              {next && (
                <div className="feature__badge">
                  <span className="eyebrow">{t("home.training.countdown")}</span>
                  <Countdown to={next.start_date} labels={ar ? ["يوم", "ساعة", "دقيقة", "ثانية"] : ["days", "hrs", "min", "sec"]} />
                </div>
              )}
            </div>
            <div data-bee-stop="right">
              <span className="eyebrow">{t("home.training.label")}</span>
              <h2 className="display d-l" style={{ margin: "18px 0 22px" }} data-reveal>{t("home.training.title")}</h2>
              <p className="lead" data-reveal>{t("home.training.text")}</p>
              <div className="cohorts">
                {cert.sessions.slice(0, 3).map((s) => {
                  const pr = unitPrice(cert, s);
                  const [, m, d] = s.start_date.split("-");
                  return (
                    <Link href={h(`/book?program=${cert.slug}&session=${s.id}`)} className="cohort" key={s.id} data-reveal>
                      <div className="cohort__date"><b>{Number(d)}</b><small>{fmtDate(s.start_date, lang).split(" ")[1]}</small></div>
                      <div>
                        <h4>{pick(s, "label", lang)}</h4>
                        <p>{fmtRange(s.start_date, s.end_date, lang)}</p>
                        {s.left <= 0 && <span className="seats low">{t("global.seats.full")}</span>}
                      </div>
                      <div className="price">
                        {pr.disc != null && pr.base != null && <s>{money(pr.base, lang)}</s>}
                        <b>{money(pr.unit, lang)}</b>
                        {pr.disc != null && <small>{pick(cert, "discount_label", lang)}</small>}
                      </div>
                    </Link>
                  );
                })}
              </div>
              <Link href={h("/programs/" + cert.slug)} className="link-arrow">{t("global.cta.discover")} <Arrow /></Link>
            </div>
          </div>
        </section>
      )}

      {/* ───────── GALLERY: 3D cube (classic) or photo strip (calm) */}
      {fx ? (
        <CubeGallery
          label={t("home.cube.label")}
          images={[1, 2, 3, 4, 5, 6].map((i) => t(`img.home.cube.${i}`))}
          captions={[t("home.cube.c1"), t("home.cube.c2"), t("home.cube.c3")]}
        />
      ) : (
        <section className="section band">
          <div className="container">
            <div className="shead" data-bee-stop="right">
              <div>
                <span className="eyebrow">{t("home.cube.label")}</span>
                <h2 className="display d-l" data-reveal>{t("home.gallery.title")}</h2>
              </div>
              <Link href={h("/gallery")} className="link-arrow">{t("global.link.gallery")} <Arrow /></Link>
            </div>
            <div className="gstrip" data-stagger>
              {([[1, "home.cube.c1"], [3, "home.cube.c2"], [5, "home.cube.c3"], [2, ""], [4, ""]] as const).map(([i, c]) => (
                <figure key={i}><img src={t(`img.home.cube.${i}`)} alt={c ? t(c) : ""} loading="lazy" />{c && <figcaption>{t(c)}</figcaption>}</figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────── BEES SCHOOL */}
      <section className="section">
        <div className="container split">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("home.school.label")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0 22px" }} data-reveal>{t("home.school.title")}</h2>
            <p className="lead" data-reveal>{t("home.school.text")}</p>
            <div className="formats">
              {[1, 2, 3].map((i) => (
                <div className="format" key={i} data-reveal style={{ ["--d" as string]: `${i * 0.08}s` }}>
                  <span>0{i}</span>
                  <div><h4>{t(`school.f${i}.t`)}</h4><p>{t(`school.f${i}.d`)}</p></div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 34 }}>
              <Link href={h("/programs/bees-school-visit")} className="btn btn--honey">{t("home.school.cta")} <Arrow /></Link>
              <Link href={h("/b-school")} className="btn">{t("global.cta.discover")}</Link>
            </div>
          </div>
          <div className="album" data-album={fx ? "" : undefined}>
            {[1, 2, 3, 4].map((i) => (
              <div className="album__card" key={i}><img src={t(`img.home.school.${i}`)} alt="" loading="lazy" /></div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── FOUNDER */}
      <section className="section" id="founder">
        <div className="container founder">
          <div className="founder__frame" data-reveal="scale">
            <div className="ring" />
            <div className="hx"><img src={t("img.founder")} alt={t("home.founder.name")} data-parallax={fx ? "10" : undefined} loading="lazy" /></div>
          </div>
          <div data-bee-stop="right">
            <span className="eyebrow">{t("home.founder.label")}</span>
            <h2 className="display d-xl" style={{ marginTop: 18 }} data-reveal>{t("home.founder.name")}</h2>
            <p className="founder__nick">{t("home.founder.nick")}</p>
            <p className="lead" data-reveal>{t("home.founder.text")}</p>
            <ul className="creds" data-stagger>
              {[1, 2, 3, 4].map((i) => <li key={i}>{t(`home.founder.c${i}`)}</li>)}
            </ul>
            <Link href={h("/about")} className="link-arrow" style={{ marginTop: 30 }}>{t("global.cta.readmore")} <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* ───────── PATHS */}
      <section className="section">
        <div className="container">
          <div className="shead" data-bee-stop="left">
            <div>
              <span className="eyebrow">{t("home.paths.label")}</span>
              <h2 className="display d-l" data-reveal>{t("home.paths.title")}</h2>
            </div>
          </div>
          <PathList preview={fx} items={[
            { href: h("/b-school#courses"), title: t("home.path1.t"), text: t("home.path1.d"), image: t("img.bschool.hero") },
            { href: h("/b-school#schools"), title: t("home.path2.t"), text: t("home.path2.d"), image: t("img.home.school.1") },
            { href: h("/workshop"), title: t("home.path3.t"), text: t("home.path3.d"), image: t("img.workshop.hero") },
            { href: h("/b-school#host"), title: t("home.path4.t"), text: t("home.path4.d"), image: t("img.bschool.host") },
            { href: h("/community"), title: t("home.path5.t"), text: t("home.path5.d"), image: t("img.community.hero") },
          ]} />
        </div>
      </section>

      {/* ───────── RESEARCH */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shead" data-bee-stop="right">
            <div>
              <span className="eyebrow">{t("home.research.label")}</span>
              <h2 className="display d-l" data-reveal>{t("home.research.title")}</h2>
            </div>
            <p className="lead" style={{ maxWidth: "48ch" }} data-reveal>{t("home.research.text")}</p>
          </div>
          <div className="focus-grid" data-stagger>
            {projects.slice(0, 6).map((p, i) => (
              <Link href={h("/research")} className="focus" key={p.id}>
                <span className="hexmark" aria-hidden />
                <span className="focus__n">0{i + 1}</span>
                <h3>{pick(p, "title", lang)}</h3>
                <p>{pick(p, "summary", lang)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── FAQ */}
      <section className="section" id="faq" style={{ paddingTop: 0 }}>
        <div className="container faqwrap">
          <div data-bee-stop="left">
            <span className="eyebrow">{t("home.faq.label")}</span>
            <h2 className="display d-l" style={{ marginTop: 18 }} data-reveal>{t("home.faq.title")}</h2>
          </div>
          <Faq lang={lang} items={faqs} />
        </div>
      </section>

      {/* ───────── CTA + INQUIRY */}
      <section className="section ctaband band" id="enquire">
        <Drip />
        <div className="container inq" style={{ textAlign: "start" }}>
          <div data-bee-stop="left">
            <span className="eyebrow">{t("global.nav.contact")}</span>
            <h2 className="display d-l" style={{ margin: "18px 0" }} data-reveal>{t("home.cta.title")}</h2>
            <p className="lead" data-reveal>{t("home.cta.text")}</p>
          </div>
          <div className="panel">
            <InquiryForm lang={lang} L={inquiryLabels(t, lang)} whatsapp={s.whatsapp} source="home" options={programOptions(programs, lang, t)} />
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: pick(f, "q", lang), acceptedAnswer: { "@type": "Answer", text: pick(f, "a", lang) } })),
      })} />
    </>
  );
}
