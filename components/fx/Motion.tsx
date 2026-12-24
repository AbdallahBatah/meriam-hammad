"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Calm motion: sections and cards fade in softly once as they enter the viewport.
 * No scroll-driven, looping or cursor-following animation.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    (window as unknown as { __swarmFx?: boolean }).__swarmFx = true;
    const root = document.documentElement;
    root.classList.remove("fx-off");
    requestAnimationFrame(() => root.classList.add("is-ready"));
  }, []);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Background videos: stay still (poster frame) for visitors who prefer reduced motion.
    if (reduce) document.querySelectorAll<HTMLVideoElement>("video[data-autoplay]").forEach((v) => { v.pause(); v.removeAttribute("autoplay"); });
    document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((w) =>
      Array.from(w.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--d", `${Math.min(i, 8) * 0.07}s`))
    );
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-stagger] > *"));
    if (reduce) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // Hover light position for buttons (static, no movement)
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.(".btn") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointerover", on, { passive: true });
    return () => document.removeEventListener("pointerover", on);
  }, []);

  return null;
}
