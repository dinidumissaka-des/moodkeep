"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { testimonials } from "@/config/site";
import { AsciiCanvas } from "@/components/ui/ascii-canvas";
import { GenericSocialIcon } from "@/components/ui/icons";
import { useMediaQuery } from "@/lib/use-scroll";

const AUTOPLAY_MS = 6000;
const items = testimonials.items;
const N = items.length;

/**
 * Infinite, draggable carousel with autoplay progress bars.
 * Items are rendered three times; the index lives in the middle copy and is
 * silently re-centred after each transition.
 */
export function Testimonials() {
  const [index, setIndex] = useState(N);
  const [animate, setAnimate] = useState(true);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const isLg = useMediaQuery("(min-width: 1024px)");
  const visibleCount = isLg ? 2 : 1;
  const [cycle, setCycle] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);

  const go = useCallback((dir: number) => {
    setAnimate(true);
    setIndex((i) => i + dir);
    setCycle((c) => c + 1);
  }, []);

  const goTo = (k: number) => {
    setAnimate(true);
    setIndex(N + k);
    setCycle((c) => c + 1);
  };

  // autoplay
  useEffect(() => {
    const id = window.setTimeout(() => go(1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [cycle, go]);

  const onTransitionEnd = () => {
    if (index >= 2 * N || index < N) {
      setAnimate(false);
      setIndex((i) => ((i - N) % N + N) % N + N);
    }
  };

  useEffect(() => {
    if (!animate) {
      const id = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(id);
    }
  }, [animate]);

  const cardStep = () => {
    const el = trackRef.current?.children[0] as HTMLElement | undefined;
    if (!el) return 0;
    const cs = getComputedStyle(el);
    return el.offsetWidth + parseFloat(cs.marginRight || "0");
  };

  const onPointerDown = (e: React.PointerEvent) => {
    // Let links/buttons inside cards receive their own clicks.
    if ((e.target as HTMLElement).closest("a,button")) return;
    dragStart.current = e.clientX;
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    setDrag(e.clientX - dragStart.current);
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    const step = cardStep() || 1;
    const moved = Math.round(-drag / step) || (Math.abs(drag) > 60 ? (drag < 0 ? 1 : -1) : 0);
    dragStart.current = null;
    setDragging(false);
    setDrag(0);
    if (moved) go(moved);
  };

  const active = ((index % N) + N) % N;
  const all = [...items, ...items, ...items];

  return (
    <section className="border-t border-border">
      <div className="relative overflow-hidden py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0">
          <AsciiCanvas className="absolute inset-0 h-full w-full opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/0 to-transparent" />
        </div>

        <div className="relative z-20 mb-12 flex items-end justify-between px-5 lg:mb-16 lg:px-12">
          <div>
            <h2 className="font-pixel text-2xl font-normal tracking-tight lg:text-4xl">{testimonials.title}</h2>
            <div className="mt-4 flex items-center gap-2">
              {items.map((_, k) => (
                <button
                  key={k}
                  type="button"
                  aria-label={`Go to testimonial ${k + 1}`}
                  onClick={() => goTo(k)}
                  className="relative h-px w-8 overflow-hidden bg-foreground/25 transition-colors hover:bg-foreground/40"
                >
                  {k === active && (
                    <span
                      key={cycle}
                      className="absolute inset-y-0 left-0 bg-foreground"
                      style={{ animation: `progress-fill ${AUTOPLAY_MS}ms linear forwards` }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {[
              { dir: -1, Icon: ChevronLeft, label: "Previous" },
              { dir: 1, Icon: ChevronRight, label: "Next" },
            ].map(({ dir, Icon, label }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => go(dir)}
                className="flex h-10 w-10 items-center justify-center border border-border bg-background/50 text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>

        <div
          className="relative z-10 cursor-grab touch-pan-y select-none overflow-visible pl-5 [--card-gap:16px] [--card-w:85vw] active:cursor-grabbing lg:pl-12 lg:[--card-gap:24px] lg:[--card-w:42vw]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            ref={trackRef}
            className="flex"
            onTransitionEnd={onTransitionEnd}
            style={{
              transform: `translateX(calc(${-index} * (var(--card-w) + var(--card-gap)) + ${drag}px))`,
              transition: animate && !dragging ? "transform 700ms cubic-bezier(0.22,1,0.36,1)" : "none",
            }}
          >
            {all.map((it, k) => (
              <blockquote
                key={k}
                inert={k < index || k >= index + visibleCount}
                className="mr-[var(--card-gap)] w-[var(--card-w)] shrink-0 select-none"
              >
                <div className="group/card relative flex h-full min-h-[422px] flex-col md:min-h-[292px] lg:min-h-[340px] justify-between overflow-hidden rounded-xs border border-border/60 bg-background/25 p-6 backdrop-blur-md transition-all duration-300 lg:p-8">
                  <div className="pointer-events-none absolute right-7 top-3 select-none font-pixel text-[120px] leading-none text-foreground/[0.04] lg:text-[160px]">
                    ”
                  </div>
                  <div className="relative">
                    <span className="mb-6 block font-mono text-xs text-muted-foreground/40 lg:mb-10">
                      {String((k % N) + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
                    </span>
                    <p className="font-pixel text-xl leading-relaxed text-foreground/95">{it.quote}</p>
                  </div>
                  <div className="relative mt-8 flex items-center justify-between lg:mt-12">
                    <div className="flex items-center gap-3">
                      <div className="hidden h-10 w-10 items-center justify-center border border-border lg:flex">
                        <span className="font-mono text-sm text-muted-foreground">{it.initial}</span>
                      </div>
                      <div>
                        <span className="block font-mono text-sm font-medium">{it.name}</span>
                        <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{it.role}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {it.links > 1 && (
                        <a
                          href="#"
                          aria-label="Website"
                          className="flex h-10 w-10 items-center justify-center border border-border bg-background/50 text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground hover:text-foreground"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                      <a
                        href="#"
                        aria-label="Profile"
                        className="flex h-10 w-10 items-center justify-center border border-border bg-background/50 text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground hover:text-foreground"
                      >
                        <GenericSocialIcon className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
