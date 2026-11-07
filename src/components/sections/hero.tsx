"use client";

import { useRef, type CSSProperties } from "react";
import { hero } from "@/config/site";
import { buttonClass } from "@/components/ui/button";
import { useScrollFrame } from "@/lib/use-scroll";
import { clamp, fadeWindow, ramp } from "@/lib/motion";

/**
 * Sticky, scroll-driven hero.
 * - 0 → 0.96vh: the landscape clip opens from 400px to full-bleed while the
 *   browser window scales 0.82 → 1 and rises.
 * - 0.33vh → 2.2vh: phrases cycle inside the window.
 * Timings were sampled from the reference at 1440 / 768 / 390.
 */
export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { y, vh } = useScrollFrame(ref);
  const t = y / vh;

  const pDemo = clamp(y / (0.96 * vh));
  const pHero = clamp(y / (0.8 * vh));
  const textHidden = y > 40;

  const vars = {
    "--hero-clip": `inset(0px ${32 * (1 - pHero)}px 0px ${32 * (1 - pHero)}px round ${12 * (1 - pHero)}px)`,
    "--demo-clip": `inset(${400 * (1 - pDemo)}px ${20 * (1 - pDemo)}px 0px ${20 * (1 - pDemo)}px)`,
    "--demo-clip-mobile": `inset(${400 * (1 - pDemo)}px 0px 0px 0px)`,
  } as CSSProperties;

  const scale = 0.82 + 0.18 * pDemo;
  const ty = 280 * (1 - pDemo);

  // phrase opacities
  const oWelcome = fadeWindow(t, 0.33, 0.4, 0.52, 0.58);
  const oBrand = fadeWindow(t, 0.62, 0.68, 0.82, 0.88);
  const oPlatform = fadeWindow(t, 0.92, 0.97, 1.05, 1.1);
  const oDev = fadeWindow(t, 1.1, 1.12, 1.33, 1.37);
  const oDesign = fadeWindow(t, 1.39, 1.47, 1.63, 1.7);
  const oCreatives = fadeWindow(t, 1.7, 1.76, 2.0, 2.08);
  const oProblem = ramp(t, 2.08, 2.15);
  const darken = ramp(t, 2.44, 2.72);

  const devChars = Math.round(ramp(t, 1.12, 1.3) * hero.phases.developers.length);
  const brandSpacing = 0.275 - 0.3 * ramp(t, 0.62, 0.74); // em, collapses as it fades in
  const designOffset = 100 - 95 * ramp(t, 1.408, 1.633); // % along the wave path

  return (
    <div className="relative z-10" ref={ref}>
      <div className="relative min-h-[320vh] bg-zinc-950">
        <div className="sticky top-0 h-screen overflow-hidden lg:[clip-path:var(--hero-clip)]" style={vars}>
          {/* Intro copy */}
          <div
            className="relative z-10 px-8 pb-4 pt-28 transition-[opacity,transform] duration-500 ease-out lg:px-10 lg:pb-8"
            style={{ opacity: textHidden ? 0 : 1, transform: textHidden ? "translateY(-45px)" : "none" }}
          >
            <div className="overflow-hidden">
              <h1 className="animate-in fill-mode-both slide-in-from-bottom-[100px] delay-100 duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] text-[clamp(1.75rem,4vw,2.625rem)] font-normal leading-[1.1] tracking-[-0.02em]">
                {hero.titleLine1[0]}
                <span className="font-pixel">{hero.titleLine1[1].pixel}</span>
                <br />
                {hero.titleLine2}
              </h1>
            </div>
            <p className="animate-in fade-in fill-mode-both slide-in-from-bottom-5 delay-500 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
              {hero.body}
            </p>
            <div className="animate-in fade-in fill-mode-both slide-in-from-bottom-5 delay-700 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] mt-8 flex flex-wrap gap-3">
              <a href="#" className={buttonClass("primary", "md")}>
                {hero.primaryCta}
              </a>
              <a href="#" className={buttonClass("outline", "md")}>
                {hero.secondaryCta}
              </a>
            </div>
          </div>

          {/* Landscape + window */}
          <div className="absolute inset-0 overflow-hidden bg-background [clip-path:var(--demo-clip-mobile)] lg:[clip-path:var(--demo-clip)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hero.landscape}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-background/5" />
            <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
              <div className="absolute inset-x-0 top-0 h-px bg-border" />
              <div className="absolute inset-y-0 left-0 w-px bg-border" />
              <div className="absolute inset-y-0 right-0 w-px bg-border" />
              <div className="absolute inset-x-0 bottom-0 h-px bg-border" />
            </div>

            <div
              className="relative flex h-full w-full origin-bottom items-center justify-center px-4 py-12 lg:px-8"
              style={{ transform: pDemo >= 1 ? "none" : `translateY(${ty}px) scale(${scale})` }}
            >
              <div className="animate-in fade-in fill-mode-both delay-[800ms] duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] w-full max-w-5xl overflow-hidden rounded-xs border border-border bg-card lg:bg-card/95 lg:backdrop-blur-sm">
                <div className="flex h-10 items-center justify-between border-b border-border bg-card px-4 lg:bg-card/20 lg:backdrop-blur-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-muted-foreground/40" />
                    <span className="h-3 w-3 rounded-full bg-muted-foreground/40" />
                    <span className="h-3 w-3 rounded-full bg-muted-foreground/40" />
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{hero.windowTitle}</span>
                  <div className="w-16" />
                </div>

                <div className="relative h-[400px] overflow-hidden bg-background lg:h-[480px]">
                  <div className="pointer-events-none absolute inset-0 bg-zinc-950" />

                  <Phase opacity={oWelcome}>
                    <p className="max-w-4xl text-center text-4xl font-normal leading-[1.1] tracking-tight text-foreground md:text-6xl">
                      {hero.phases.welcome}
                    </p>
                  </Phase>

                  <Phase opacity={oBrand}>
                    <p
                      className="max-w-4xl text-center text-4xl font-normal leading-[1.1] text-foreground md:text-6xl"
                      style={{ letterSpacing: `${brandSpacing}em` }}
                    >
                      {hero.phases.brand}
                    </p>
                  </Phase>

                  <Phase opacity={oPlatform}>
                    <p className="max-w-4xl text-center text-2xl font-normal leading-[1.1] tracking-tight text-muted-foreground md:text-3xl lg:text-4xl">
                      {hero.phases.platformFor}
                    </p>
                  </Phase>

                  <Phase opacity={oDev}>
                    <p className="max-w-4xl whitespace-pre text-center text-4xl font-medium leading-[1.1] tracking-tight text-white md:text-7xl lg:text-8xl">
                      {hero.phases.developers.slice(0, devChars)}
                      <span>_</span>
                    </p>
                  </Phase>

                  {/* "designers" on a wave path over a light panel */}
                  <div className="absolute inset-0" style={{ opacity: oDesign, visibility: oDesign > 0 ? "visible" : "hidden" }}>
                    <div className="absolute inset-0 bg-[#f7f7f7]" />
                    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 500">
                      <defs>
                        <path id="hero-wave" d="M -200 -30 C 0 80, 50 280, 280 320 S 750 180, 850 380 C 900 460, 1000 520, 1200 530" />
                      </defs>
                      <text className="fill-zinc-950 font-medium" style={{ fontSize: 96 }}>
                        <textPath href="#hero-wave" startOffset={`${designOffset}%`}>
                          {`${hero.phases.designers} ::: ${hero.phases.designers} ::: ${hero.phases.designers}`}
                        </textPath>
                      </text>
                    </svg>
                  </div>

                  <Phase opacity={oCreatives}>
                    <p className="max-w-4xl whitespace-pre-line text-center text-xl font-normal leading-[1.1] tracking-tight text-foreground md:text-2xl lg:text-3xl">
                      {hero.phases.creativesBefore}
                      <span className="font-pixel">{hero.phases.creativesPixel}</span>
                      {hero.phases.creativesAfter}
                    </p>
                  </Phase>

                  <Phase opacity={oProblem}>
                    <p className="max-w-4xl text-center text-xl font-normal leading-[1.1] tracking-tight text-white md:text-3xl lg:text-4xl">
                      {hero.phases.problem}
                    </p>
                  </Phase>
                </div>
              </div>
            </div>
          </div>
          {/* exit fade: whole hero (landscape, frame and text) goes to black */}
          <div className="pointer-events-none absolute inset-0 z-30 bg-zinc-950" style={{ opacity: darken }} />
        </div>
      </div>
    </div>
  );
}

function Phase({ opacity, children }: { opacity: number; children: React.ReactNode }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center px-6 md:px-12"
      style={{ opacity, visibility: opacity > 0 ? "visible" : "hidden" }}
    >
      {children}
    </div>
  );
}
