"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Frame, Plug, Puzzle } from "lucide-react";
import { nav } from "@/config/site";
import { LogoMark } from "@/components/ui/logo";
import { buttonClass } from "@/components/ui/button";

function ScanIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
      <path className="transition-transform duration-300 group-hover:translate-x-[1px] group-hover:translate-y-[1px]" d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path className="transition-transform duration-300 group-hover:-translate-x-[1px] group-hover:translate-y-[1px]" d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path className="transition-transform duration-300 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]" d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path className="transition-transform duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]" d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

const toolIcons = {
  frame: (c: string) => <Frame className={`${c} group-hover:-rotate-12`} />,
  plug: (c: string) => <Plug className={`${c} group-hover:-rotate-12`} />,
  puzzle: (c: string) => <Puzzle className={`${c} group-hover:rotate-12`} />,
  scan: (c: string) => <ScanIcon className={c} />,
} as const;

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // Horizontal offset/width that keep the menu inside the viewport (16px gutter), like the reference's collision handling.
  const [menuBox, setMenuBox] = useState({ left: 0, width: 320 });
  const toggleMenu = () => {
    const btn = menuRef.current;
    if (btn && !open) {
      const vw = document.documentElement.clientWidth;
      const width = Math.min(320, vw - 32);
      const x = btn.getBoundingClientRect().left;
      setMenuBox({ left: Math.min(0, vw - 16 - width - x), width });
    }
    setOpen((o) => !o);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 64);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Distance each side group travels to sit inside the centered pill.
  const shift = "calc((100cqw - min(680px, 100cqw - 2rem)) / 2)";

  return (
    <nav
      className={`@container fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out ${
        scrolled ? "translate-y-3 scale-[0.98]" : ""
      }`}
    >
      <div
        className={`absolute inset-y-0 left-1/2 w-[min(680px,calc(100%-2rem))] -translate-x-1/2 rounded-sm border border-zinc-700/50 bg-zinc-950/60 backdrop-blur-md transition-opacity duration-300 ease-out ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="relative flex h-16 items-center justify-between gap-2 px-4 md:px-6">
        <div
          className="flex flex-shrink-0 items-center gap-4 transition-[translate] duration-300 ease-out md:gap-6"
          style={{ translate: scrolled ? shift : "0" }}
        >
          <a href="#" aria-label="Home" className="relative flex flex-shrink-0 items-center gap-2">
            <LogoMark className="h-8 w-8 text-foreground" />
          </a>
          {nav.links.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              className={`${i === 0 ? "md:ml-4" : ""} ${
                l.hideOnMobile ? "hidden md:inline" : ""
              } text-xs text-muted-foreground transition-colors hover:text-foreground`}
            >
              {l.label}
            </a>
          ))}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={open}
              data-state={open ? "open" : "closed"}
              onClick={toggleMenu}
              className="group inline-flex items-center gap-1 rounded-xs text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:text-foreground"
            >
              {nav.toolsLabel}
              <ChevronDown className="h-3 w-3 transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </button>
            {open && (
              <div
                role="menu"
                style={{ left: menuBox.left, width: menuBox.width }}
                className="absolute top-12 z-[999] overflow-hidden rounded-xs border border-zinc-700/50 bg-zinc-950/90 p-1 text-popover-foreground backdrop-blur-md animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-150"
              >
                {nav.tools.map((t) => (
                  <a
                    key={t.title}
                    role="menuitem"
                    href="#"
                    className="group flex items-start gap-2.5 rounded-xs px-2 py-2 text-muted-foreground outline-none transition-colors hover:bg-accent/60 focus:bg-accent/60"
                  >
                    {toolIcons[t.icon as keyof typeof toolIcons](
                      "mt-0.5 size-3.5 shrink-0 text-zinc-500 transition duration-200 ease-out group-hover:text-zinc-300",
                    )}
                    <span className="flex flex-col items-start gap-0.5">
                      <span className="flex items-center gap-1 font-mono text-xs text-zinc-100">
                        {t.title}
                        {t.external && <ArrowUpRight className="h-3 w-3 text-zinc-500" />}
                      </span>
                      <span className="text-xs text-zinc-500">{t.description}</span>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        <div
          className="flex flex-shrink-0 items-center gap-2 transition-[translate] duration-300 ease-out md:gap-3"
          style={{ translate: scrolled ? `calc(-1 * ${shift})` : "0" }}
        >
          <span className="hidden md:contents">
            <a href="#" className={buttonClass("outlineZinc", "sm")}>
              {nav.submit}
            </a>
          </span>
          <a href="#" className={buttonClass("primary", "sm", "min-w-[84px]")}>
            {nav.login}
          </a>
        </div>
      </div>
    </nav>
  );
}
