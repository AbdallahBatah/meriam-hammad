"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow } from "../icons";

type Slide = { text: string; href: string; image: string };

/** Rotating promotional banner (home): wide photo beside the message. Slides come from Admin → Content → promo.*; pauses on hover. */
export default function PromoBanner({ label, cta, slides }: { label: string; cta: string; slides: Slide[] }) {
  const list = slides.filter((s) => s.text);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || list.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setI((n) => (n + 1) % list.length), reduce ? 9000 : 6000);
    return () => clearInterval(id);
  }, [paused, list.length]);
  if (!list.length) return null;
  return (
    <section className={"promo" + (paused ? " is-paused" : "")} aria-roledescription="carousel" aria-label={label} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="container">
        <div className="promo__stage">
          {list.map((s, k) => (
            <div key={k} className={"promo__slide" + (k === i ? " is-on" : "")} aria-hidden={k !== i}>
              <Link href={s.href} className="promo__media" tabIndex={-1}>{s.image && <img src={s.image} alt="" loading={k ? "lazy" : undefined} />}</Link>
              <div className="promo__body">
                <span className="promo__label">{label}</span>
                <p className="promo__text">{s.text}</p>
                <Link href={s.href} className="btn btn--honey promo__cta" tabIndex={k === i ? 0 : -1}>{cta} <Arrow /></Link>
              </div>
            </div>
          ))}
          {list.length > 1 && (
            <div className="promo__dots" role="tablist">
              {list.map((_, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`${k + 1} / ${list.length}`} className={k === i ? "is-on" : ""} onClick={() => setI(k)}><i /></button>)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
