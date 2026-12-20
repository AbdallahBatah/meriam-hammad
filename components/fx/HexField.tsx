"use client";
import { useEffect, useRef } from "react";

/**
 * Interactive honeycomb background.
 * - faint hex grid drifting with scroll (parallax)
 * - cells near the pointer glow honey-gold and slowly fade
 * - random cells "fill" like capped honey and breathe
 */
export default function HexField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, R = 34;
    let mx = -9999, my = -9999, tmx = -9999, tmy = -9999;
    let scrollY = window.scrollY;
    const heat = new Map<string, number>();
    const capped = new Map<string, { t: number; life: number }>();
    let raf = 0, running = true, last = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      R = W < 700 ? 24 : 34;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const hexPath = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    };

    const draw = (now: number) => {
      const dt = Math.min(64, now - last); last = now;
      mx += (tmx - mx) * 0.18; my += (tmy - my) * 0.18;
      ctx.clearRect(0, 0, W, H);
      const w = Math.sqrt(3) * R, h = 1.5 * R;
      const off = (scrollY * 0.18) % (h * 2);
      const rowStart = Math.floor((-off) / h) - 1;
      const rows = Math.ceil(H / h) + 3, cols = Math.ceil(W / w) + 2;

      // occasionally cap a random cell
      if (!reduce && Math.random() < 0.035) {
        const r = Math.floor(Math.random() * rows) + rowStart, c = Math.floor(Math.random() * cols);
        capped.set(r + ":" + c, { t: 0, life: 2600 + Math.random() * 2600 });
      }

      for (let r = rowStart; r < rowStart + rows; r++) {
        const y = r * h + off;
        const shift = (((r % 2) + 2) % 2) * (w / 2);
        for (let c = -1; c < cols; c++) {
          const x = c * w + shift;
          const key = r + ":" + c;
          const d = Math.hypot(x - mx, y - my);
          let hv = heat.get(key) || 0;
          if (d < 150) hv = Math.max(hv, 1 - d / 150);
          hv *= 0.965;
          if (hv < 0.01) heat.delete(key); else heat.set(key, hv);

          hexPath(x, y, R - 2);
          const cap = capped.get(key);
          if (cap) {
            cap.t += dt;
            const p = cap.t / cap.life;
            const a = Math.sin(Math.min(1, p) * Math.PI) * 0.09;
            ctx.fillStyle = `rgba(217,164,65,${a})`;
            ctx.fill();
            if (p >= 1) capped.delete(key);
          }
          if (hv > 0.01) {
            ctx.fillStyle = `rgba(217,164,65,${hv * 0.075})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(242,196,106,${0.06 + hv * 0.4})`;
          } else {
            ctx.strokeStyle = "rgba(241,239,220,0.035)";
          }
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      if (running && !reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onMove = (e: PointerEvent) => { tmx = e.clientX; tmy = e.clientY; if (mx < -9000) { mx = tmx; my = tmy; } };
    const onLeave = () => { tmx = tmy = -9999; };
    const onScroll = () => { scrollY = window.scrollY; if (reduce) requestAnimationFrame(draw); };
    const onVis = () => {
      running = !document.hidden;
      if (running && !reduce) { last = performance.now(); raf = requestAnimationFrame(draw); } else cancelAnimationFrame(raf);
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <>
      <div className="hexfield" aria-hidden><canvas ref={ref} /></div>
      <div className="vignette" aria-hidden />
    </>
  );
}
