"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow } from "../icons";

type Slide = { text: string; href: string; image: string };

/** Slim rotating promotional banner (home page). Slides come from Admin → Content → promo.*; pauses on hover. */
export default function PromoBanner({ label, cta, slides }: { label: string; cta: string; slides: Slide[] }) {
  const list = slides.filter((s) => s.text);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || list.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setI((n) => (n + 1) % list.length), reduce ? 9000 : 5500);
    return () => clearInterval(id);
  }, [paused, list.length]);
  if (!list.length) return null;
  return (
    <section className="promo" aria-roledescription="carousel" aria-label={label} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="container promo__in">
        <span className="promo__label">{label}</span>
        <div className="promo__stage">
          {list.map((s, k) => (
            <Link key={k} href={s.href} className={"promo__slide" + (k === i ? " is-on" : "")} aria-hidden={k !== i} tabIndex={k === i ? 0 : -1}>
              {s.image && <img src={s.image} alt="" />}
              <span className="promo__text">{s.text}</span>
              <span className="promo__cta">{cta} <Arrow /></span>
            </Link>
          ))}
        </div>
        {list.length > 1 && (
          <div className="promo__dots" role="tablist">
            {list.map((_, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`${k + 1} / ${list.length}`} className={k === i ? "is-on" : ""} onClick={() => setI(k)} />)}
          </div>
        )}
      </div>
    </section>
  );
}
