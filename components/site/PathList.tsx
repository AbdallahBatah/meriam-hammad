"use client";
import Link from "next/link";
import { useRef } from "react";
import { Arrow } from "../icons";

/** Numbered path list. With `preview` (classic design) a photo follows the pointer while hovering a row. */
export default function PathList({ items, preview = false }: { items: { href: string; title: string; text: string; image: string }[]; preview?: boolean }) {
  const prev = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const move = (e: React.PointerEvent) => {
    if (prev.current) prev.current.style.translate = `${e.clientX + 30}px ${e.clientY - 150}px`;
  };
  return (
    <div className="paths" onPointerMove={preview ? move : undefined} onPointerLeave={preview ? () => prev.current?.classList.remove("on") : undefined}>
      {items.map((it, i) => (
        <Link key={i} href={it.href} className="path" onPointerEnter={preview ? () => { if (img.current) img.current.src = it.image; prev.current?.classList.add("on"); } : undefined}>
          <span className="path__n">0{i + 1}</span>
          <h3>{it.title}</h3>
          <p>{it.text}</p>
          <span className="path__go"><Arrow /></span>
        </Link>
      ))}
      {preview && <div className="path-preview" ref={prev} aria-hidden><img ref={img} alt="" /></div>}
    </div>
  );
}
