"use client";

import { useEffect, useRef } from "react";

const RAMP = " .:-=+*#%@0";

/**
 * Animated ASCII "image" drawn on a canvas from a procedural colour field
 * (stand-in for the reference's ASCII-rendered photo). Pauses off-screen.
 */
export function AsciiCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let visible = false;
    let last = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || time - last < 66) return;
      last = time;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = "9px ui-monospace, monospace";
      ctx.textBaseline = "top";
      const cw = 5.6;
      const ch = 9;
      const tt = reduce ? 0 : time / 4000;
      for (let y = 0; y < h; y += ch) {
        const ny = y / h;
        for (let x = 0; x < w; x += cw) {
          const nx = x / w;
          // soft blobs drifting slowly + horizontal banding
          const b1 = Math.exp(-((nx - 0.25 - 0.05 * Math.sin(tt)) ** 2 * 18 + (ny - 0.35) ** 2 * 10));
          const b2 = Math.exp(-((nx - 0.72 + 0.04 * Math.cos(tt * 1.3)) ** 2 * 14 + (ny - 0.3) ** 2 * 12));
          const band = 0.35 + 0.35 * Math.sin(nx * 9 + ny * 3 + tt * 2) * Math.cos(ny * 14 - tt);
          let v = Math.max(0, Math.min(1, band * (1 - ny) + b1 * 0.8 + b2 * 0.7));
          v *= 1 - ny * 0.7;
          const idx = Math.floor(v * (RAMP.length - 1));
          if (idx <= 0) continue;
          const pink = b2 > 0.4 ? Math.min(1, b2) : 0;
          const r = Math.round(150 + 100 * pink);
          const g = Math.round(150 - 60 * pink);
          const bl = Math.round(170 + 60 * pink);
          ctx.fillStyle = `rgba(${r},${g},${bl},${0.25 + v * 0.6})`;
          ctx.fillText(RAMP[idx], x, y);
        }
      }
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      last = 0;
    });
    io.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
