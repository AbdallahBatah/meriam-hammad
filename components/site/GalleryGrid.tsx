"use client";
import { useEffect, useState } from "react";

type Item = { src: string; alt: string; cat: string };
export default function GalleryGrid({ items, cats, allLabel }: { items: Item[]; cats: [string, string][]; allLabel: string }) {
  const [f, setF] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const list = items.filter((i) => f === "all" || i.cat === f);
  useEffect(() => {
    if (open === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % list.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + list.length) % list.length));
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = prev; window.__lenis?.start(); };
  }, [open, list.length]);
  return (
    <>
      <div className="gfilters" role="tablist">
        <button data-cat="all" className={f === "all" ? "on" : ""} onClick={() => setF("all")}>{allLabel}</button>
        {cats.filter(([c]) => items.some((i) => i.cat === c)).map(([c, l]) => <button key={c} data-cat={c} className={f === c ? "on" : ""} onClick={() => setF(c)}>{l}</button>)}
      </div>
      <div className="ggrid" key={f}>
        {list.map((it, i) => (
          <button className="gitem" data-cat={it.cat} key={it.src} onClick={() => setOpen(i)} style={{ animation: `zoomin .8s ${i * 0.05}s both cubic-bezier(.22,1,.36,1)` }}>
            <figure style={{ margin: 0 }}>
              <img src={it.src} alt={it.alt} loading="lazy" />
              {it.alt && <figcaption>{it.alt}</figcaption>}
            </figure>
          </button>
        ))}
      </div>
      {open !== null && list[open] && (
        <div className="lightbox" data-lenis-prevent role="dialog" aria-label={list[open].alt} onClick={() => setOpen(null)}>
          <img src={list[open].src} alt={list[open].alt} onClick={(e) => e.stopPropagation()} />
          <button aria-label="Close" onClick={() => setOpen(null)}>×</button>
          <button className="nav-l" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + list.length) % list.length); }}>‹</button>
          <button className="nav-r" aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % list.length); }}>›</button>
        </div>
      )}
    </>
  );
}
