"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(hover: none), (pointer: coarse)").matches) return;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${tx}px,${ty}px)`;
      const t = e.target as HTMLElement;
      ref.current?.classList.toggle("is-link", !!t.closest("a,button,summary,label,[data-cursor]"));
    };
    const loop = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      if (ref.current) ref.current.style.transform = `translate(${x}px,${y}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div className="cursor" ref={ref} aria-hidden><div className="cursor__hex" /></div>
      <div className="cursor" ref={dot} aria-hidden><div className="cursor__dot" /></div>
    </>
  );
}
