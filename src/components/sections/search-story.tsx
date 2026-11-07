"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Lock, Play, RotateCw, Search, Star } from "lucide-react";
import { art, story } from "@/config/site";
import { AsciiField } from "@/components/ui/ascii-field";
import { buttonClass } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo";
import { useMediaQuery, useScrollFrame } from "@/lib/use-scroll";
import { easeInOutCubic, easeOutCubic, fadeWindow, ramp } from "@/lib/motion";

/**
 * 1300vh sticky "story" section. `t` = viewport heights scrolled into the
 * section; the sticky stage is pinned for t ∈ [0, 12].
 */

const typed = (s: string, p: number) => s.slice(0, Math.round(p * s.length));

function Layer({ opacity, className = "", style, children }: { opacity: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      className={`absolute inset-0 ${className}`}
      style={{ ...style, opacity, visibility: opacity > 0.001 ? "visible" : "hidden" }}
    >
      {children}
    </div>
  );
}

function Caret() {
  return <span className="animate-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-foreground" />;
}

function FolderTile({ f, i }: { f: (typeof story.folders)[number]; i: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-[110px] w-full overflow-hidden rounded-md border border-border bg-background/40">
        <div className="absolute left-[8%] top-3 h-[86px] w-[44%] -rotate-6 overflow-hidden border border-border bg-zinc-950 p-1.5 font-code text-[5px] leading-[1.6]">
          <div className="text-pink-400">{f.file}</div>
          {f.lines.map((l, k) => (
            <div key={k} className={`whitespace-pre ${k % 2 ? "text-cyan-400" : "text-zinc-400"}`}>
              {l}
            </div>
          ))}
        </div>
        <div className="absolute left-[38%] top-2 h-[78px] w-[36%] rotate-3 overflow-hidden border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art[i % art.length]} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="absolute left-[64%] top-4 h-[70px] w-[30%] rotate-6 border border-border bg-card p-1.5 text-[5px] text-muted-foreground">
          <div className="mb-0.5 text-foreground">Notes</div>
          <div>Spacing 8pt</div>
          <div>Mono labels</div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[45%] border-t border-border bg-background/70 backdrop-blur-sm" />
      </div>
      <h3 className="truncate font-mono text-xs font-medium leading-tight text-foreground">{f.title}</h3>
      <p className="font-mono text-[10px] leading-tight text-muted-foreground">{f.meta}</p>
    </div>
  );
}

function SearchBar({ text, showCaret, glow }: { text: string; showCaret: boolean; glow: number }) {
  return (
    <div className="w-full max-w-2xl">
      <div className="mb-2 font-code text-[10px] tracking-[0.2em] text-muted-foreground">{story.searchLabel}</div>
      <div className="relative flex items-center gap-3 border border-border bg-background/80 px-4 py-3 backdrop-blur-md">
        <div
          className="pointer-events-none absolute -top-px left-1/2 h-px w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent-pink to-transparent"
          style={{ opacity: glow }}
        />
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <span className="font-code text-xs text-foreground lg:text-lg">
          {text}
          {showCaret && <Caret />}
        </span>
      </div>
    </div>
  );
}

function ResultCard({ tag }: { tag: string }) {
  const r = story.result;
  return (
    <div className="w-[min(600px,90vw)] border border-border bg-background">
      <div className="flex items-center gap-1 border-b border-border px-3 py-2 text-[11px] text-muted-foreground">
        {r.crumbs.map((c, i) => (
          <span key={c} className="flex items-center gap-1">
            {i > 0 && <span className="text-muted-foreground/50">/</span>}
            <span className={i === r.crumbs.length - 1 ? "text-foreground" : ""}>{c}</span>
          </span>
        ))}
      </div>
      <div className="grid grid-cols-[1.6fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden bg-white">
          <div className="absolute left-3 top-2 font-code text-[8px] text-black">Some photos from daily life</div>
          <div className="absolute left-[8%] top-[22%] h-[55%] w-[60%] -rotate-12 overflow-hidden border-4 border-[#fbb591]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art[9]} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="absolute left-[30%] top-[30%] h-[55%] w-[60%] rotate-[-18deg] overflow-hidden border-4 border-[#f845fa]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art[2]} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="absolute left-[20%] top-[60%] h-[50%] w-[75%] rotate-[-14deg] overflow-hidden border-4 border-[#a8e1f4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art[10]} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
        <div className="space-y-3 p-3 text-[10px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-sm text-foreground">{r.site}</span>
            <span className="border border-border px-1.5 py-0.5 text-[9px] text-muted-foreground">{r.savedTo}</span>
          </div>
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <span className="text-muted-foreground">{r.tagsLabel}</span>
            {tag ? (
              <span className="rounded-xs border border-accent-violet px-1.5 py-0.5 font-code font-bold text-foreground">
                {tag}
                <Caret />
              </span>
            ) : (
              <span className="text-muted-foreground">+ Add</span>
            )}
          </div>
          <div className="grid grid-cols-[60px_1fr] gap-2">
            <span className="text-muted-foreground">{r.titleLabel}</span>
            <span className="text-foreground/80">{r.title}</span>
            <span className="text-muted-foreground">{r.descLabel}</span>
            <span className="text-foreground/80">{r.desc}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalysisCard({ logP }: { logP: number }) {
  const a = story.analysis;
  const lines = Math.ceil(logP * a.log.length);
  return (
    <div className="w-[min(720px,90vw)]">
      <div className="mb-2 flex items-center gap-1.5 font-code text-[9px] tracking-wider text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-pink" /> {a.label}
      </div>
      <div className="border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="flex items-center gap-2 text-[11px]">
            <span className="h-3 w-3 rounded-full bg-accent-yellow" /> {a.site}
          </span>
          <span className="border border-border px-2 py-0.5 text-[9px] text-muted-foreground">{a.save}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr]">
          <div className="flex h-36 flex-col items-center justify-center border-b border-border bg-zinc-950 md:border-b-0 md:border-r">
            <span className="text-2xl text-white">Northwind</span>
            <span className="font-pixel text-3xl text-accent-yellow">Studio</span>
          </div>
          <div className="space-y-3 p-4">
            {a.rows.map((row) => (
              <div key={row.k} className="grid grid-cols-[90px_1fr] items-center">
                <span className="font-code text-[9px] tracking-wider text-muted-foreground">{row.k}</span>
                <span className="text-xs">
                  {row.v.map((v, i) => (
                    <span key={v}>
                      {i > 0 && <span className="mx-2 text-muted-foreground/60">/</span>}
                      {v}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-border p-3 font-code text-[9px] leading-relaxed">
          <div className="mb-1 tracking-wider text-muted-foreground">DETECTION LOG</div>
          {a.log.slice(0, lines).map((l, i) => (
            <div key={l} className={i === a.log.length - 1 ? "text-accent-cyan" : "text-foreground/80"}>
              <span className="text-accent-pink">{">"} </span>
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function McpWindow({ p }: { p: number }) {
  return (
    <div className="relative h-[260px] w-full max-w-[540px] border border-border bg-background/90 p-4 font-code text-[11px] lg:h-[400px]">
      <div className="mb-4 flex items-center gap-2 text-[9px] tracking-wider text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-orange-500" /> {story.mcpWindowTitle}
      </div>
      <div className="grid grid-cols-[48px_1fr] gap-y-3">
        <span className="text-[9px] text-muted-foreground">YOU</span>
        <span className="text-foreground">
          {typed(story.mcpPrompt, ramp(p, 0, 0.5))}
          {p < 0.6 && <Caret />}
        </span>
        {p > 0.65 && (
          <>
            <span />
            <span className="text-foreground/80">
              {story.mcpReply}
              <br />
              <span className="text-accent-cyan">{story.mcpResult}</span>
            </span>
          </>
        )}
      </div>
      {/* generic placeholder badges for third-party AI tools */}
      <span className="absolute -right-6 -top-6 h-12 w-12 rounded-full border border-border bg-zinc-800" />
      <span className="absolute -left-6 top-1/4 h-12 w-12 rounded-full border border-border bg-zinc-700" />
      <span className="absolute -bottom-5 left-10 h-10 w-14 rounded-md border border-border bg-zinc-800" />
      <span className="absolute -bottom-6 right-8 h-12 w-9 rounded-md border border-border bg-zinc-700" />
    </div>
  );
}

export function SearchStory() {
  const ref = useRef<HTMLElement>(null);
  const { t } = useScrollFrame(ref);
  const isLg = useMediaQuery("(min-width: 1024px)");

  // A: folders + question
  const oFolders = 0.4 * ramp(t, -0.35, 0.05) * (1 - ramp(t, 0.45, 0.85));
  const oFind = ramp(t, -0.3, 0.05) * (1 - ramp(t, 0.55, 0.95));
  // B: search
  const oSearch = fadeWindow(t, 0.95, 1.1, 99, 100);
  const searchUp = easeInOutCubic(ramp(t, 2.9, 3.3));
  const searchFade = 1 - 0.75 * searchUp - ramp(t, 5.6, 5.9) * 0.25;
  const oSearchDesc = fadeWindow(t, 1.75, 2.05, 2.9, 3.3);
  const typedQuery = typed(story.searchQuery, ramp(t, 1.0, 1.6));
  // C: result card
  const oResult = fadeWindow(t, 3.0, 3.35, 5.7, 6.0);
  const grow = easeInOutCubic(ramp(t, 3.6, 4.3));
  const tag = typed(story.result.tagTyped, ramp(t, 4.6, 5.6));
  // D: tags
  const oTags = fadeWindow(t, 5.85, 6.15, 6.5, 6.85);
  const tagDrift = ramp(t, 5.8, 6.9);
  // E: breakdown
  const oBreakTitle = fadeWindow(t, 6.9, 7.4, 8.7, 9.0);
  const oBreakBody = fadeWindow(t, 7.1, 7.9, 8.7, 9.0);
  // F: analyze url
  const oAnalyze = fadeWindow(t, 9.0, 9.2, 9.85, 10.05);
  const typedUrl = typed(story.analyzeUrl, ramp(t, 9.1, 9.5));
  // G: analysis
  const oAnalysis = fadeWindow(t, 10.0, 10.25, 10.85, 11.05);
  const logP = ramp(t, 10.1, 10.7);
  // H: MCP
  const oMcp = ramp(t, 11.0, 11.3);
  const mcpP = ramp(t, 11.2, 11.9);

  return (
    <section ref={ref} className="relative border-t border-border">
      <div className="relative min-h-[1300vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="relative flex h-full w-full items-center justify-center">
            <AsciiField className="absolute inset-0 opacity-[0.07]" rows={50} cols={140} />

            {/* A — folder grid */}
            <Layer opacity={oFolders} className="pointer-events-none flex items-center justify-center overflow-hidden px-8">
              <div className="grid w-full max-w-[1040px] grid-cols-3 gap-x-8 gap-y-6 md:grid-cols-5">
                {story.folders.map((f, i) => (
                  <FolderTile key={f.title} f={f} i={i} />
                ))}
              </div>
            </Layer>
            <Layer opacity={oFind} className="flex items-center justify-center px-5 lg:px-12">
              <h2
                className="max-w-4xl text-center font-pixel text-4xl font-normal tracking-tight lg:text-6xl"
                style={{ transform: `scale(${1 - 0.05 * ramp(t, 0.55, 0.95)})` }}
              >
                {story.findTitle}
              </h2>
            </Layer>

            {/* B — natural search */}
            <Layer opacity={oSearch * searchFade} className="pointer-events-none flex flex-col items-center justify-center gap-10 px-5 lg:px-12">
              <div className="w-full max-w-2xl" style={{ transform: `translateY(calc(${-1 * searchUp} * (50vh - 110px)))` }}>
                <SearchBar text={typedQuery} showCaret={t < 2.9} glow={ramp(t, 1.6, 1.9)} />
              </div>
              <div
                className="flex w-full flex-col items-center gap-6"
                style={{ opacity: oSearchDesc, transform: `translateY(${40 * searchUp}px)` }}
              >
                <p className="max-w-xl text-center text-base leading-relaxed text-muted-foreground lg:text-lg">
                  <span className="font-pixel text-foreground">{story.searchBodyPixel}</span>
                  {story.searchBody}
                </p>
                <span className={buttonClass("outline", "md", "pointer-events-none backdrop-blur-md")}>
                  <Play className="h-3.5 w-3.5" />
                  {story.watchVideo}
                </span>
              </div>
            </Layer>

            {/* C — result card */}
            <Layer opacity={oResult} className="flex items-center justify-center">
              <div
                style={{
                  transform: isLg
                    ? `translate(${-16 * grow}vw, ${14 * grow}vh) scale(${1 + 0.7 * grow})`
                    : `translateY(${-14 * grow}vh) scale(${1 + 0.06 * grow})`,
                }}
              >
                <ResultCard tag={tag} />
              </div>
            </Layer>

            {/* D — custom tags */}
            <Layer opacity={oTags} className="pointer-events-none">
              {story.tags.map((g, i) => (
                <span
                  key={g.label}
                  className={`absolute inline-flex items-center whitespace-nowrap rounded-xs font-mono font-bold tracking-wider ${
                    g.size === "xs" ? "px-2 py-0.5 text-xs" : g.size === "sm" ? "px-2.5 py-1 text-sm" : "px-3 py-1.5 text-base"
                  }`}
                  style={{
                    left: `${g.x}%`,
                    top: `${g.y}%`,
                    background: g.bg,
                    color: g.color,
                    border: g.outline ? `1.5px solid ${g.color}` : undefined,
                    transform: `translate(-50%, ${(i % 2 ? -1 : 1) * 30 * tagDrift}px) rotate(${g.rot}deg)`,
                  }}
                >
                  {g.label}
                </span>
              ))}
              <div className="absolute left-1/2 top-1/2 flex w-[80vw] max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-6">
                <span className="rounded-xs bg-accent-violet px-3 py-1.5 font-mono text-base font-bold tracking-wider text-white">
                  {story.result.tagTyped}
                </span>
                <p className="text-center text-sm leading-relaxed text-muted-foreground lg:text-lg">
                  {story.tagsBodyBefore}
                  <span className="font-pixel text-foreground">{story.tagsBodyPixel}</span>
                  {story.tagsBodyAfter}
                </p>
              </div>
            </Layer>

            {/* E — breakdown */}
            <Layer opacity={Math.max(oBreakTitle, oBreakBody)} className="pointer-events-none flex flex-col items-center justify-center gap-6 px-5 lg:px-12">
              <div className="md:hidden">
                {[
                  "left-[8%] top-[22%] h-12 w-12 rounded-full",
                  "left-[60%] top-[18%] h-10 w-10 rotate-12 rounded-md",
                  "right-[8%] top-[34%] h-8 w-8 -rotate-6 rounded-md",
                  "left-[12%] top-[72%] h-14 w-14 -rotate-12 rounded-xl",
                  "right-[12%] top-[70%] h-9 w-12 rotate-6 rounded-md",
                  "left-[42%] top-[82%] h-10 w-20 -rotate-6 rounded-full",
                ].map((c) => (
                  <span key={c} className={`absolute border-2 border-white/80 bg-zinc-700 shadow-lg ${c}`} />
                ))}
              </div>
              <h2
                className="max-w-4xl text-center font-pixel text-2xl font-normal tracking-tight lg:text-5xl lg:leading-none"
                style={{ opacity: oBreakTitle / Math.max(oBreakTitle, oBreakBody, 0.001) }}
              >
                {story.breakdownTitleA}
                <br />
                {story.breakdownTitleB}
                <span className="text-accent-cyan">{story.breakdownTitleAccent}</span>
                {story.breakdownTitleC}
              </h2>
              <p
                className="max-w-2xl text-center text-base leading-relaxed text-muted-foreground lg:text-lg"
                style={{ opacity: oBreakBody / Math.max(oBreakTitle, oBreakBody, 0.001) }}
              >
                {story.breakdownBodyBefore}
                {story.breakdownStack.map((s) => (
                  <span key={s}>
                    <span className="font-pixel text-foreground">{s}</span>,{" "}
                  </span>
                ))}
                {story.breakdownBodyAfter}
              </p>
            </Layer>

            {/* F — analyze input */}
            <Layer opacity={oAnalyze} className="pointer-events-none flex flex-col items-center justify-center gap-5 px-5 lg:px-12">
              <div className="w-full max-w-2xl">
                <div className="mb-2 font-code text-[10px] tracking-[0.2em] text-muted-foreground">{story.analyzeLabel}</div>
                <div className="flex items-center gap-3 border border-accent-cyan/40 bg-background/80 px-3 py-3">
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  <RotateCw className="h-3.5 w-3.5 text-muted-foreground" />
                  <div className="flex flex-1 items-center gap-2 rounded-full bg-zinc-900 px-3 py-1">
                    <Lock className="h-3 w-3 text-muted-foreground" />
                    <span className="font-mono text-xs text-muted-foreground/50 lg:text-lg">https://</span>
                    <span className="font-code text-xs text-foreground lg:text-lg">
                      {typedUrl}
                      <Caret />
                    </span>
                  </div>
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <LogoMark className="h-4 w-4 text-foreground" />
                </div>
              </div>
              <p className="max-w-md text-center text-sm text-muted-foreground">{story.analyzeHint}</p>
            </Layer>

            {/* G — analysis result */}
            <Layer opacity={oAnalysis} className="pointer-events-none">
              <div className="absolute inset-0 flex items-center justify-center px-5 lg:px-12">
                <div style={{ transform: `translateY(${-6 + 6 * (1 - easeOutCubic(ramp(t, 10.0, 10.3)))}vh)` }}>
                  <AnalysisCard logP={logP} />
                </div>
              </div>
              <div className="absolute inset-x-0 top-[85%] px-5 lg:top-[77%] lg:px-12" style={{ opacity: ramp(t, 10.45, 10.7) }}>
                <p className="mx-auto max-w-xl text-center text-sm leading-relaxed text-muted-foreground lg:text-lg">
                  {story.analysisBodyBefore}
                  <span className="font-pixel text-foreground">{story.analysisBodyPixel}</span>
                  {story.analysisBodyAfter}
                </p>
                <div className="mt-4 flex justify-center">
                  <span className={buttonClass("outline", "md", "backdrop-blur-md")}>{story.analysisCta}</span>
                </div>
              </div>
            </Layer>

            {/* H — MCP */}
            <Layer
              opacity={oMcp}
              className="flex flex-col items-center justify-start gap-6 px-5 pt-24 lg:flex-row lg:justify-between lg:gap-10 lg:px-16 lg:pt-0"
            >
              <div className="w-full max-w-md lg:max-w-[448px]" style={{ transform: `translateY(${20 * (1 - easeOutCubic(oMcp))}px)` }}>
                <h2 className="font-pixel text-2xl font-normal leading-none tracking-tight lg:text-5xl">
                  {story.mcpTitleA} {story.mcpTitleB}{" "}
                  <span className="text-accent-pink">{story.mcpTitleAccent}</span>.
                </h2>
                <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground lg:text-base">
                  {story.mcpBodyBefore}
                  {story.mcpBodyPixel.map((w, i) => (
                    <span key={w}>
                      <span className="font-pixel text-foreground">{w}</span>
                      {i < story.mcpBodyPixel.length - 1 ? ", " : ""}
                    </span>
                  ))}
                  {story.mcpBodyAfter}
                </p>
                <div className="mt-8 flex gap-3">
                  <a href="#" className={buttonClass("primary", "lg", "pointer-events-auto")}>
                    {story.mcpPrimary}
                  </a>
                  <a href="#" className={buttonClass("outline", "lg", "pointer-events-auto backdrop-blur-md")}>
                    {story.mcpSecondary}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
              <div className="flex w-full justify-center lg:w-auto lg:flex-1 lg:justify-end">
                <McpWindow p={mcpP} />
              </div>
            </Layer>
          </div>
        </div>
      </div>
    </section>
  );
}
