"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * A bee flies down the page as you scroll, drawing a golden honey thread behind it.
 * The flight path is built from every element marked [data-bee-stop] inside <main>.
 *   data-bee-stop="left|right|center" (optional side)   data-bee-x="0.62" (optional x fraction)
 * At each stop a drop of honey appears once the bee has passed it.
 */
export default function BeeJourney() {
  const layer = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const ghost = useRef<SVGPathElement>(null);
  const line = useRef<SVGPathElement>(null);
  const bee = useRef<HTMLDivElement>(null);
  const drops = useRef<SVGGElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const main = layer.current?.parentElement as HTMLElement | null;
    if (!main || !svg.current || !line.current || !ghost.current || !bee.current || !drops.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rtl = document.documentElement.dir === "rtl";
    let total = 0, cur = 0, target = 0, raf = 0, t0 = performance.now();
    let samples: { len: number; y: number }[] = [];
    let stopLens: number[] = [];
    let dropEls: SVGCircleElement[] = [];
    let lastAngle = 90;

    const build = () => {
      const W = main.clientWidth;
      const H = main.scrollHeight;
      const mainTop = main.getBoundingClientRect().top + window.scrollY;
      layer.current!.style.height = H + "px";
      svg.current!.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.current!.style.height = H + "px";
      const els = Array.from(main.querySelectorAll<HTMLElement>("[data-bee-stop]")).filter((e) => e.offsetParent !== null);
      const narrow = W < 760;
      const side = narrow ? 12 : Math.max(W * 0.035, (W - 1360) / 2 - 20, 18);
      const pts = els.map((el, i) => {
        const r = el.getBoundingClientRect();
        const y = r.top + window.scrollY - mainTop + Math.min(r.height * 0.25, 120);
        let fx: number;
        const pos = el.dataset.beeStop;
        if (narrow) fx = W - side;
        else if (el.dataset.beeX) fx = parseFloat(el.dataset.beeX) * W;
        else if (pos === "center") fx = W / 2;
        else if (pos === "left") fx = side;
        else if (pos === "right") fx = W - side;
        else fx = i % 2 ? W - side : side;
        if (rtl) fx = W - fx;
        return { x: fx, y };
      }).sort((a, b) => a.y - b.y);
      if (pts.length < 2) { pts.splice(0, pts.length, { x: W - side, y: 140 }, { x: side, y: H - 200 }); }

      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const dy = b.y - a.y;
        // playful sway: lean the handles sideways, alternating
        const sway = (i % 2 ? 1 : -1) * (narrow ? W * 0.025 : Math.min(W * 0.1, 130));
        d += ` C ${a.x + sway * 0.4} ${a.y + dy * 0.55}, ${b.x - sway} ${b.y - dy * 0.45}, ${b.x} ${b.y}`;
      }
      line.current!.setAttribute("d", d);
      ghost.current!.setAttribute("d", d);
      total = line.current!.getTotalLength();
      line.current!.style.strokeDasharray = `${total} ${total}`;

      samples = [];
      const N = Math.max(200, Math.round(total / 12));
      for (let i = 0; i <= N; i++) {
        const len = (total * i) / N;
        samples.push({ len, y: line.current!.getPointAtLength(len).y });
      }
      // honey drops at the stops (skip the first)
      drops.current!.innerHTML = "";
      dropEls = [];
      stopLens = pts.slice(1).map((p) => {
        let best = 0, bd = Infinity;
        for (const s of samples) { const dd = Math.abs(s.y - p.y); if (dd < bd) { bd = dd; best = s.len; } }
        const ns = "http://www.w3.org/2000/svg";
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", String(p.x)); c.setAttribute("cy", String(p.y)); c.setAttribute("r", "5"); c.setAttribute("class", "drop");
        const ring = document.createElementNS(ns, "circle");
        ring.setAttribute("cx", String(p.x)); ring.setAttribute("cy", String(p.y)); ring.setAttribute("r", "6"); ring.setAttribute("class", "drop-ring");
        drops.current!.appendChild(c); drops.current!.appendChild(ring);
        dropEls.push(c);
        return best;
      });
      updateTarget();
      if (reduce) cur = target;
    };

    const lenAtY = (y: number) => {
      if (!samples.length) return 0;
      if (y <= samples[0].y) return 0;
      // samples are mostly increasing in y; find first sample past y
      let lo = 0, hi = samples.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (samples[mid].y < y) lo = mid + 1; else hi = mid; }
      return samples[lo].len;
    };
    const updateTarget = () => {
      const mainTop = main.getBoundingClientRect().top + window.scrollY;
      const y = window.scrollY + window.innerHeight * 0.42 - mainTop;
      target = window.scrollY < 20 ? 0 : lenAtY(y);
    };

    const frame = (now: number) => {
      cur += (target - cur) * (reduce ? 1 : 0.075);
      const p = line.current!.getPointAtLength(cur);
      const ahead = line.current!.getPointAtLength(Math.min(total, cur + 6));
      const behind = line.current!.getPointAtLength(Math.max(0, cur - 6));
      const moving = Math.abs(target - cur) > 0.8;
      let angle = lastAngle;
      if (moving) { angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI; lastAngle = angle; }
      const t = (now - t0) / 1000;
      // hover wobble when idle
      const wob = moving ? 0.35 : 1;
      const hx = Math.sin(t * 2.1) * 7 * wob + Math.sin(t * 5.3) * 2;
      const hy = Math.cos(t * 1.7) * 6 * wob + Math.sin(t * 7.1) * 1.5;
      const flip = angle > 90 || angle < -90;
      bee.current!.style.transform = `translate(${p.x + hx}px, ${p.y + hy}px) rotate(${angle}deg) scaleY(${flip ? -1 : 1})`;
      line.current!.style.strokeDashoffset = String(total - cur);
      for (let i = 0; i < dropEls.length; i++) dropEls[i].classList.toggle("on", cur >= stopLens[i] - 4);
      raf = requestAnimationFrame(frame);
    };

    build();
    raf = requestAnimationFrame(frame);
    const onScroll = () => updateTarget();
    window.addEventListener("scroll", onScroll, { passive: true });
    let rt: ReturnType<typeof setTimeout>;
    const rebuild = () => { clearTimeout(rt); rt = setTimeout(build, 150); };
    const ro = new ResizeObserver(rebuild);
    ro.observe(main);
    window.addEventListener("load", rebuild);
    const late = setTimeout(build, 1200);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(rt); clearTimeout(late); ro.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("load", rebuild);
    };
  }, [pathname]);

  return (
    <div className="bee-layer" ref={layer} aria-hidden>
      <svg className="trail" ref={svg} preserveAspectRatio="none">
        <defs>
          <linearGradient id="honeyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2c46a" />
            <stop offset="0.5" stopColor="#d9a441" />
            <stop offset="1" stopColor="#a8691a" />
          </linearGradient>
        </defs>
        <path ref={ghost} className="ghost" />
        <path ref={line} className="honeyline" />
        <g ref={drops} />
      </svg>
      <div className="bee" ref={bee}>
        <BeeSvg />
      </div>
    </div>
  );
}

/** Line-art bee in the brand's rounded stroke language, facing right. */
export function BeeSvg() {
  return (
    <svg viewBox="-32 -32 64 64">
      <g className="wing l">
        <path d="M-4 -6 C -14 -26, 6 -30, 4 -8 Z" fill="rgba(241,239,220,.55)" stroke="#f1efdc" strokeWidth="1.4" />
      </g>
      <g className="wing r">
        <path d="M2 -6 C 2 -28, 20 -24, 8 -6 Z" fill="rgba(241,239,220,.35)" stroke="#f1efdc" strokeWidth="1.4" />
      </g>
      <g className="body">
        <ellipse cx="0" cy="2" rx="15" ry="10" fill="#d9a441" stroke="#0a0b08" strokeWidth="1.5" />
        <path d="M-6 -7.5 Q -8 2 -6 11.5" stroke="#0a0b08" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M2 -8 Q 0 2 2 12" stroke="#0a0b08" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M-15 2 L -21 2" stroke="#0a0b08" strokeWidth="2" strokeLinecap="round" />
        <circle cx="15" cy="0" r="7" fill="#0a0b08" />
        <circle cx="17.5" cy="-2" r="1.6" fill="#f1efdc" />
        <path d="M18 -6 Q 22 -14 27 -13 M15 -6.5 Q 16 -15 20 -17" stroke="#0a0b08" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
