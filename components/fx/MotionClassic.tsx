"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window { __lenis?: Lenis }
}

/** Global motion runtime: smooth scroll, reveals, word-lighting, counters, parallax, magnetic buttons. */
export default function Motion() {
  const pathname = usePathname();

  // Smooth scroll (once)
  useEffect(() => {
    (window as unknown as { __swarmFx?: boolean }).__swarmFx = true;
    document.documentElement.classList.remove("fx-off");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.remove("no-js");
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); window.__lenis = undefined; };
  }, []);

  // Per-page effects
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    const cleanups: Array<() => void> = [];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Reveal on view
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    // Counters
    const co = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement; co.unobserve(el);
      const raw = el.dataset.count || el.textContent || "";
      const m = raw.match(/(\d+)/);
      if (!m || reduce) return;
      const target = parseInt(m[1], 10);
      const obj = { v: 0 };
      gsap.to(obj, { v: target, duration: 2.2, ease: "power3.out", onUpdate: () => { el.textContent = raw.replace(m[1], String(Math.round(obj.v))); } });
    }), { threshold: 0.6 });
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => co.observe(el));
    cleanups.push(() => co.disconnect());

    const ctx = gsap.context(() => {
      // Word-by-word lighting (manifesto)
      document.querySelectorAll<HTMLElement>("[data-words]").forEach((el) => {
        if (!el.dataset.split) {
          const hl = (el.dataset.highlight || "").split("|").filter(Boolean).map((s) => s.toLowerCase());
          el.innerHTML = el.textContent!.split(/(\s+)/).map((w) => {
            if (/^\s+$/.test(w)) return w;
            const clean = w.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");
            return `<span class="w${hl.includes(clean) ? " hl" : ""}">${w}</span>`;
          }).join("");
          el.dataset.split = "1";
        }
        const words = el.querySelectorAll(".w");
        if (reduce) { words.forEach((w) => w.classList.add("on")); return; }
        ScrollTrigger.create({
          trigger: el, start: "top 80%", end: "bottom 45%", scrub: true,
          onUpdate: (st) => { const n = Math.round(st.progress * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n)); },
        });
      });

      if (reduce) return;
      // Parallax
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = parseFloat(el.dataset.parallax || "12");
        gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: "none", scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // Hero mosaic drift
      document.querySelectorAll<HTMLElement>("[data-drift]").forEach((el) => {
        const d = parseFloat(el.dataset.drift || "40");
        gsap.to(el, { y: d, ease: "none", scrollTrigger: { trigger: el.closest("section") || el, start: "top top", end: "bottom top", scrub: true } });
      });
      // Album fan-out
      document.querySelectorAll<HTMLElement>("[data-album]").forEach((album) => {
        const cards = album.querySelectorAll<HTMLElement>(".album__card");
        const n = cards.length;
        const rtl = document.documentElement.dir === "rtl" ? -1 : 1;
        cards.forEach((c, i) => gsap.set(c, { rotate: (i - (n - 1) / 2) * 2, y: i * -6, zIndex: n - i }));
        const tl = gsap.timeline({ scrollTrigger: { trigger: album, start: "top 75%", end: "bottom 30%", scrub: 1 } });
        cards.forEach((c, i) => {
          const k = i - (n - 1) / 2;
          const f = window.innerWidth < 700 ? 0.45 : 1;
          tl.to(c, { rotate: k * 7 * rtl * (f < 1 ? 0.7 : 1), x: `${k * 13 * rtl * f}%`, y: Math.abs(k) * 18 * f, ease: "power2.out" }, 0);
        });
      });
      // Stagger children
      document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((wrap) => {
        gsap.from(wrap.children, { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: wrap, start: "top 82%" } });
      });
    });
    cleanups.push(() => ctx.revert());

    // Magnetic buttons + hover light position
    const mags = Array.from(document.querySelectorAll<HTMLElement>(".btn, [data-magnetic]"));
    const onMove = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      if (!reduce && el.matches("[data-magnetic], .btn--honey")) {
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.25, duration: 0.6, ease: "power3.out" });
      }
    };
    const onLeave = (e: PointerEvent) => gsap.to(e.currentTarget as HTMLElement, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.4)" });
    mags.forEach((m) => { m.addEventListener("pointermove", onMove); m.addEventListener("pointerleave", onLeave); });
    cleanups.push(() => mags.forEach((m) => { m.removeEventListener("pointermove", onMove); m.removeEventListener("pointerleave", onLeave); }));

    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    cleanups.push(() => { clearTimeout(t); window.removeEventListener("load", onLoad); });
    return () => cleanups.forEach((c) => c());
  }, [pathname]);

  return null;
}
