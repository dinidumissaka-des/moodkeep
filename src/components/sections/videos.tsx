"use client";

import { useEffect, useRef } from "react";
import { site, videos } from "@/config/site";
import { LogoMark } from "@/components/ui/logo";
import { PlayBadge } from "@/components/ui/icons";

/** Auto-scrolling, draggable shorts strip (JS marquee so drag and auto-scroll compose). */
function ShortsMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const state = useRef({ x: 0, drag: false, startX: 0, startOffset: 0, hover: false });

  useEffect(() => {
    let raf = 0;
    let prev = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = now - prev;
      prev = now;
      const el = trackRef.current;
      const s = state.current;
      if (el) {
        const half = el.scrollWidth / 2;
        if (!s.drag && !s.hover && !reduce) s.x -= dt * 0.03;
        if (half > 0) {
          if (s.x <= -half) s.x += half;
          if (s.x > 0) s.x -= half;
        }
        el.style.transform = `translate3d(${s.x}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const items = [...videos.shorts, ...videos.shorts];

  return (
    <div
      className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerEnter={() => (state.current.hover = true)}
      onPointerLeave={() => {
        state.current.hover = false;
        state.current.drag = false;
      }}
      onPointerDown={(e) => {
        state.current.drag = true;
        state.current.startX = e.clientX;
        state.current.startOffset = state.current.x;
      }}
      onPointerMove={(e) => {
        if (state.current.drag) state.current.x = state.current.startOffset + (e.clientX - state.current.startX);
      }}
      onPointerUp={() => (state.current.drag = false)}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {items.map((s, i) => (
          <a
            key={i}
            href="#"
            draggable={false}
            onClick={(e) => e.preventDefault()}
            className="group mr-4 flex w-40 shrink-0 flex-col gap-2 lg:w-48"
          >
            <span className="relative block aspect-9/16 overflow-hidden rounded-xs border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt=""
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
              <span className="absolute inset-x-3 top-[18%] font-pixel text-lg leading-tight text-white/90">
                {s.title.split(" ").slice(0, 3).join(" ")}
              </span>
              <PlayBadge className="absolute left-1/2 top-1/2 w-10 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 group-hover:scale-110" />
            </span>
            <span className="whitespace-normal text-xs leading-snug">{s.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function Videos() {
  return (
    <section className="overflow-hidden border-t border-border py-16 lg:py-24">
      <div>
        <div className="mb-10 flex flex-col gap-6 px-5 lg:mb-14 lg:flex-row lg:items-end lg:justify-between lg:px-12">
          <div>
            <h2 className="font-pixel text-2xl font-normal tracking-tight lg:text-4xl">{videos.title}</h2>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">{videos.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <a href="#" className="group flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background">
                <LogoMark className="h-6 w-6 text-foreground" />
              </span>
              <span className="flex flex-col">
                <span className="text-sm group-hover:underline">{videos.channelName}</span>
                <span className="font-mono text-xs text-muted-foreground">{site.handle}</span>
              </span>
            </a>
            <a
              href="#"
              className="ml-2 flex h-9 items-center gap-2 rounded-xs border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-foreground"
            >
              <PlayBadge className="h-[14px] w-[20px]" />
              {videos.subscribe}
            </a>
          </div>
        </div>

        <div className="grid gap-8 px-5 md:grid-cols-3 md:gap-5 lg:px-12">
          {videos.long.map((v) => (
            <div key={v.title} className="flex flex-col gap-3">
              <div className="relative aspect-video overflow-hidden rounded-xs border border-border bg-muted">
                <button type="button" aria-label={`Play: ${v.title}`} className="group absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={v.image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute bottom-[12%] left-[5%] font-pixel text-5xl leading-none text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.4)]">
                    {v.label}
                  </span>
                  <PlayBadge className="absolute left-1/2 top-1/2 w-[60px] -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 group-hover:scale-110" />
                  <span className="absolute bottom-2 right-2 rounded-xs bg-black/80 px-1.5 py-0.5 font-mono text-xs text-white">
                    {v.duration}
                  </span>
                </button>
              </div>
              <p className="text-sm leading-snug">{v.title}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 lg:mt-18">
          <div className="mb-4 flex items-center gap-2 px-5 lg:px-12">
            <svg viewBox="0 0 22 22" className="h-[22px] w-[22px]" aria-hidden="true">
              <path d="M7 2h8l-3 6h5L7 20l3-8H5z" fill="currentColor" />
            </svg>
            <h3 className="text-lg font-medium">{videos.shortsTitle}</h3>
          </div>
          <ShortsMarquee />
        </div>
      </div>
    </section>
  );
}
