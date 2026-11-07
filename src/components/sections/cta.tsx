"use client";

import { useRef } from "react";
import { cta } from "@/config/site";
import { buttonClass } from "@/components/ui/button";
import { useInView } from "@/lib/use-scroll";

const PATTERN = ".+.--..:*:";
const COLORS = ["#f845fa", "#ad46fb", "#57f0e2"];

// Deterministic PRNG so server and client render the same field.
function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROWS = 30;
const COLS = 110;
const field = (() => {
  const r = mulberry(42);
  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => {
      const ch = PATTERN[(col + row * 9) % PATTERN.length];
      const tw = r() < 0.035;
      return { ch, tw, color: COLORS[Math.floor(r() * 3)], delay: (r() * 4).toFixed(2) };
    }),
  );
})();

export function Cta() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  return (
    <section className="relative flex min-h-[50vh] items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 select-none overflow-hidden whitespace-pre font-pixel text-[12px] leading-6 tracking-[14px]">
          {field.map((row, i) => (
            <div key={i}>
              {row.map((c, j) =>
                c.tw ? (
                  <span key={j} className="cta-twinkle" style={{ color: c.color, animationDelay: `${c.delay}s` }}>
                    {c.ch}
                  </span>
                ) : (
                  <span key={j} className="opacity-[0.07]">
                    {c.ch}
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 mx-auto w-full px-5 py-14 lg:py-20">
        <div
          ref={ref}
          className="mx-auto max-w-4xl transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ opacity: inView ? 1 : 0.3, transform: inView ? "none" : "translateY(16px)" }}
        >
          <div className="flex flex-col items-center text-center">
            <h2 className="text-[clamp(1.75rem,4vw,2.625rem)] font-normal leading-[1.1] tracking-[-0.02em]">
              {cta.titleA}
              <span className="font-pixel">{cta.titlePixelA}</span>
              {cta.titleB}
              <br />
              {cta.titleC}
              <span className="font-pixel">{cta.titlePixelB}</span>
              {cta.titleD}
            </h2>
            <p className="mb-8 mt-4 max-w-xl text-sm text-muted-foreground">{cta.body}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="#" className={buttonClass("primary", "md", "backdrop-blur-sm")}>
                {cta.button}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
