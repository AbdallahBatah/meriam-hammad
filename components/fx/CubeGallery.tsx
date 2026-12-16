"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-driven: six photos float scattered across the screen, gather into a cube,
 * then the cube turns while captions change.
 */
export default function CubeGallery({ images, captions, label }: { images: string[]; captions: string[]; label: string }) {
  const sec = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sec.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cube = el.querySelector<HTMLElement>(".cube")!;
    const faces = Array.from(el.querySelectorAll<HTMLElement>(".cube__face"));
    const inners = faces.map((f) => f.querySelector<HTMLElement>(".cube__inner")!);
    const caps = Array.from(el.querySelectorAll<HTMLElement>(".cube-captions span"));
    const size = () => cube.offsetWidth;
    // face orientation (outer wrapper) + push out (inner)
    const rot = [
      { rotationY: 0, rotationX: 0 }, { rotationY: 90, rotationX: 0 }, { rotationY: 180, rotationX: 0 },
      { rotationY: -90, rotationX: 0 }, { rotationY: 0, rotationX: 90 }, { rotationY: 0, rotationX: -90 },
    ];
    const scatter = [
      { x: -0.95, y: -0.55, z: -200, r: -8 }, { x: 1.05, y: -0.45, z: 80, r: 6 }, { x: -1.15, y: 0.55, z: 40, r: 5 },
      { x: 0.95, y: 0.6, z: -120, r: -6 }, { x: -0.1, y: -0.95, z: -300, r: 3 }, { x: 0.15, y: 0.95, z: 120, r: -4 },
    ];

    if (reduce) {
      faces.forEach((f, i) => gsap.set(f, rot[i]));
      inners.forEach((n) => gsap.set(n, { z: size() / 2 }));
      gsap.set(cube, { rotationX: -18, rotationY: -32 });
      caps[0] && gsap.set(caps[0], { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const s = size();
      const vw = Math.min(window.innerWidth, 1400);
      faces.forEach((f, i) => gsap.set(f, { rotationY: 0, rotationX: 0 }));
      inners.forEach((n, i) => gsap.set(n, { x: scatter[i].x * vw * 0.42, y: scatter[i].y * window.innerHeight * 0.36, z: scatter[i].z, rotation: scatter[i].r, scale: 0.78 }));
      gsap.set(cube, { rotationX: 0, rotationY: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1.1 },
      });
      tl.to(inners, { x: 0, y: 0, z: s / 2, rotation: 0, scale: 1, duration: 1, stagger: 0.04 }, 0)
        .to(faces, { rotationY: (i) => rot[i].rotationY, rotationX: (i) => rot[i].rotationX, duration: 1, stagger: 0.04 }, 0)
        .to(cube, { rotationX: -16, rotationY: -28, duration: 0.6 }, 0.55)
        .to(cube, { rotationY: -28 - 270, rotationX: 22, duration: 2.2, ease: "none" }, 1.2)
        .to(cube, { scale: 0.86, duration: 0.6 }, 2.8);
      caps.forEach((c, i) => {
        const at = 0.9 + i * 0.85;
        tl.to(c, { opacity: 1, y: 0, duration: 0.25 }, at);
        if (i < caps.length - 1) tl.to(c, { opacity: 0, y: -30, duration: 0.25 }, at + 0.65);
      });
      tl.fromTo(el.querySelector(".cube-glow"), { scale: 0.4, opacity: 0 }, { scale: 1.1, opacity: 1, duration: 1.4 }, 0.3);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section className="cubesec" ref={sec} aria-label={label} data-bee-stop="right">
      <div className="cubesec__sticky">
        <div className="cubesec__head"><span className="eyebrow">{label}</span></div>
        <div className="cube-glow" aria-hidden />
        <div className="cube">
          {images.slice(0, 6).map((src, i) => (
            <div className="cube__face" key={i}>
              <div className="cube__inner"><img src={src} alt="" loading="lazy" /></div>
            </div>
          ))}
        </div>
        <div className="cube-captions" aria-live="polite">
          {captions.map((c, i) => <span key={i}>{c}</span>)}
        </div>
      </div>
    </section>
  );
}
