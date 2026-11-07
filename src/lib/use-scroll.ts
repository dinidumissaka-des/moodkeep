"use client";

import { useEffect, useState, type RefObject } from "react";

export type ScrollFrame = {
  /** window.scrollY */
  y: number;
  /** viewport height / width */
  vh: number;
  vw: number;
  /** element progress in viewport heights: 0 when the element top hits the viewport top */
  t: number;
};

const initial: ScrollFrame = { y: 0, vh: 900, vw: 1440, t: 0 };

/**
 * rAF-throttled scroll listener. If `ref` is given, `t` is the number of
 * viewport heights the element's top has scrolled past the viewport top.
 */
export function useScrollFrame(ref?: RefObject<HTMLElement | null>): ScrollFrame {
  const [frame, setFrame] = useState<ScrollFrame>(initial);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const y = window.scrollY;
      let t = 0;
      if (ref?.current) t = -ref.current.getBoundingClientRect().top / vh;
      setFrame((prev) =>
        prev.y === y && prev.vh === vh && prev.vw === vw && prev.t === t ? prev : { y, vh, vw, t },
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);

  return frame;
}

/** Simple media-query hook (client only, defaults to desktop on first render). */
export function useMediaQuery(query: string, fallback = true) {
  const [matches, setMatches] = useState(fallback);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** Fires once when the element enters the viewport. */
export function useInView(ref: RefObject<HTMLElement | null>, rootMargin = "0px 0px -10% 0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, inView]);
  return inView;
}
