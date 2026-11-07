"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Lock, Play, RotateCw, Search, Star } from "lucide-react";
import { art, story } from "@/config/site";
import { AsciiField } from "@/components/ui/ascii-field";
import { buttonClass } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo";
import { useMediaQuery, useScrollFrame } from "@/lib/use-scroll";
import { easeInOutSine, easeOutCubic, fadeWindow, interp, ramp } from "@/lib/motion";

/**
 * 1300vh sticky "story" section. `t` = viewport heights scrolled into the
 * section; the stage is pinned for t ∈ [0, 12]. Keyframes were sampled from
 * the reference at 1440×900 (section top = 7814px).
 */

const typed = (s: string, p: number) => s.slice(0, Math.round(p * s.length));
/** Leading spaces → padding-left (each 2 spaces = `unit` px). */
const indent = (l: string, unit: number) => {
  const n = l.length - l.trimStart().length;
  return { text: l.trimStart(), pad: (n / 2) * unit };
};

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

function Caret({ className = "bg-foreground" }: { className?: string }) {
  return <span className={`animate-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] ${className}`} />;
}

/* ------------------------------------------------------------------ */
/* A — folder grid                                                     */
/* ------------------------------------------------------------------ */

function FolderTile({ f, i }: { f: (typeof story.folders)[number]; i: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-[110px] w-full overflow-hidden rounded-md border border-border bg-background/40">
        <div className="absolute left-[8%] top-3 h-[86px] w-[44%] -rotate-6 overflow-hidden border border-border bg-zinc-950 p-1.5 font-code text-[5px] leading-[1.6]">
          <div className="text-pink-400">{f.file}</div>
          {f.lines.map((l, k) => {
            const { text, pad } = indent(l, 4);
            return (
              <div key={k} className={`whitespace-pre ${k % 2 ? "text-cyan-400" : "text-zinc-400"}`} style={{ paddingLeft: pad }}>
                {text}
              </div>
            );
          })}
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

// per-column parallax amplitude (px), sampled from the reference
const COL_AMP = [40, -50, 30, -55, 35];

/* ------------------------------------------------------------------ */
/* B/C — search input + result modal                                   */
/* ------------------------------------------------------------------ */

function SearchBar({ text, showCaret, glow, focus }: { text: string; showCaret: boolean; glow: number; focus: number }) {
  return (
    <div className="w-full max-w-2xl">
      <div className="mb-2 font-code text-[10px] tracking-[0.2em] text-muted-foreground">{story.searchLabel}</div>
      <div className="relative flex h-[54px] items-center gap-3 rounded-xs border border-border bg-background px-5 py-4 lg:h-[62px]">
        <div
          className="pointer-events-none absolute -inset-px rounded-xs border border-accent-violet"
          style={{ opacity: focus }}
        />
        <div
          className="pointer-events-none absolute -bottom-px right-[10%] h-px w-1/3 bg-gradient-to-r from-transparent via-accent-pink to-transparent"
          style={{ opacity: glow * (1 - focus) }}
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

const MODAL_W = 987;
const MODAL_H = 539;

function TagChip({ tag, committed, size = "sm" }: { tag: string; committed: boolean; size?: "sm" | "lg" }) {
  return (
    <span
      className={`inline-flex items-center rounded-xs border font-code font-bold ${
        size === "lg" ? "px-2.5 py-1 text-sm" : "px-1.5 py-0.5 text-[10px]"
      } ${committed ? "border-accent-violet bg-accent-violet text-white" : "border-accent-violet text-foreground"}`}
    >
      {tag}
      {!committed && <Caret />}
    </span>
  );
}

/** Result detail modal. Wide two-column layout on lg, stacked below. */
function ResultModal({ tag, tagBox, committed, stacked }: { tag: string; tagBox: boolean; committed: boolean; stacked: boolean }) {
  const r = story.result;
  const image = (
    <div className="relative h-full w-full overflow-hidden bg-white">
      <div className="absolute left-3 top-2 font-code text-[9px] text-black">Some photos from daily life</div>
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
  );
  const info = (
    <div className="space-y-4 p-4 text-[10px] lg:space-y-5 lg:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="whitespace-nowrap font-mono text-sm text-foreground">{r.site}</span>
        <span className="whitespace-nowrap rounded-xs border border-border px-1.5 py-0.5 text-[9px] text-muted-foreground">
          {r.savedTo}
        </span>
      </div>
      <div className="flex items-center gap-4 border-b border-border pb-4">
        <span className="text-muted-foreground">{r.tagsLabel}</span>
        {tagBox ? (
          <span className="inline-flex min-w-12 items-center">
            <TagChip tag={tag} committed={committed} />
          </span>
        ) : (
          <span className="text-muted-foreground">+ Add</span>
        )}
      </div>
      <div className="grid grid-cols-[72px_1fr] gap-x-3 gap-y-4 lg:grid-cols-[88px_1fr]">
        <span className="text-muted-foreground">{r.titleLabel}</span>
        <span className="leading-relaxed text-foreground/80">{r.title}</span>
        <span className="text-muted-foreground">{r.descLabel}</span>
        <span className="leading-relaxed text-foreground/80">{r.desc}</span>
      </div>
    </div>
  );
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xs border border-border bg-background">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border px-3 text-[11px] text-muted-foreground">
        {r.crumbs.map((c, i) => (
          <span key={c} className="flex items-center gap-1 whitespace-nowrap">
            {i > 0 && <span className="text-muted-foreground/50">/</span>}
            <span className={i === r.crumbs.length - 1 ? "text-foreground" : ""}>{c}</span>
          </span>
        ))}
      </div>
      {stacked ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="h-[42%] shrink-0">{image}</div>
          {info}
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[608px_1fr]">
          {image}
          {info}
        </div>
      )}
      <div className="flex h-10 shrink-0 items-center justify-center gap-5 border-t border-border font-code text-[8px] tracking-wider text-muted-foreground">
        {r.footer.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* G — analysis                                                         */
/* ------------------------------------------------------------------ */

function AnalysisCard({ p }: { p: number }) {
  const a = story.analysis;
  const rowsShown = Math.ceil(ramp(p, 0, 0.45) * a.rows.length);
  const lines = Math.ceil(ramp(p, 0.35, 1) * a.log.length);
  return (
    <div className="w-[min(720px,90vw)]">
      <div className="mb-2 flex items-center gap-1.5 font-code text-[9px] tracking-wider text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-pink" /> {a.label}
      </div>
      <div className="rounded-xs border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="flex items-center gap-2 text-[11px]">
            <span className="h-3 w-3 rounded-full bg-accent-yellow" /> {a.site}
          </span>
          <span className="border border-border px-2 py-0.5 text-[9px] text-muted-foreground">{a.save}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr]">
          <div className="flex h-40 flex-col items-center justify-center border-b border-border bg-zinc-950 md:border-b-0 md:border-r">
            <span className="text-2xl text-white">Northwind</span>
            <span className="font-pixel text-3xl text-accent-yellow">Studio</span>
          </div>
          <div className="space-y-3 p-4">
            {a.rows.map((row, i) => (
              <div
                key={row.k}
                className="grid grid-cols-[90px_1fr] items-center transition-opacity duration-300"
                style={{ opacity: i < rowsShown ? 1 : 0.15 }}
              >
                <span className="font-code text-[9px] tracking-wider text-muted-foreground">{row.k}</span>
                <span className="text-xs">
                  {i < rowsShown
                    ? row.v.map((v, k) => (
                        <span key={v}>
                          {k > 0 && <span className="mx-2 text-muted-foreground/60">/</span>}
                          {v}
                        </span>
                      ))
                    : "…"}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="min-h-[124px] border-t border-border p-3 font-code text-[9px] leading-relaxed">
          <div className="mb-1 tracking-wider text-muted-foreground">DETECTION LOG</div>
          {a.log.slice(0, lines).map((l, i) => (
            <div key={l} className={i === a.log.length - 1 ? "text-accent-cyan" : "text-foreground/80"}>
              <span className="text-accent-pink">{">"} </span>
              {l}
            </div>
          ))}
          {lines < a.log.length && <Caret />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H — MCP                                                              */
/* ------------------------------------------------------------------ */

function McpWindow({ p }: { p: number }) {
  const step = (a: number) => ({ opacity: ramp(p, a, a + 0.06), transform: `translateY(${4 * (1 - ramp(p, a, a + 0.06))}px)` });
  return (
    <div className="relative">
      {/* neutral stand-ins for third-party app icons */}
      <span className="absolute -top-4 left-6 z-10 h-9 w-8 rotate-[-8deg] rounded-md border border-white/20 bg-zinc-600" />
      <span className="absolute -right-6 -top-4 z-10 h-16 w-16 rounded-full border border-white/20 bg-zinc-700" />
      <span className="absolute -left-14 top-[42%] z-10 h-24 w-24 rounded-full border border-white/20 bg-zinc-800" />
      <span className="absolute -bottom-6 left-14 z-10 h-11 w-[74px] rounded-md border border-white/20 bg-zinc-700" />
      <span className="absolute -bottom-6 right-8 z-10 h-16 w-12 rounded-md border border-white/20 bg-zinc-600" />
      <div className="w-[min(540px,90vw)] overflow-hidden rounded-md border border-border bg-background/30 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-3xl">
        <div className="flex h-9 items-center gap-2 border-b border-border px-3">
          <span className="h-2 w-2 rounded-full bg-[#d77655]" />
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">{story.mcpWindowTitle}</span>
        </div>
        <div className="flex h-[360px] flex-col gap-3 p-4 font-mono text-xs leading-relaxed">
          <div className="flex gap-3">
            <span className="w-14 shrink-0 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">You</span>
            <p className="text-foreground">
              {typed(story.mcpPrompt, ramp(p, 0, 0.3))}
              {p < 0.32 && <Caret />}
            </p>
          </div>
          <div className="flex gap-3" style={{ opacity: ramp(p, 0.34, 0.38) }}>
            <span className="w-14 shrink-0 text-[10px] uppercase tracking-[0.18em] text-[#d77655]">{story.mcpAssistant}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex w-fit items-center gap-1.5 rounded-xs border border-border bg-foreground/[0.03] px-2 py-1 font-code text-[10px] text-muted-foreground" style={step(0.38)}>
                <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan" /> {story.mcpTool}
              </div>
              <p style={step(0.48)}>{story.mcpReply}</p>
              <div className="flex flex-col gap-1.5">
                {story.mcpResults.map((r, i) => (
                  <div key={r} style={step(0.55 + i * 0.07)}>
                    <span className="text-foreground">{r}</span>
                    {i === 0 && (
                      <div className="mt-1.5 h-[88px] w-[156px] overflow-hidden rounded-xs border border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={art[4]} alt="" className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="pt-1 text-muted-foreground" style={step(0.8)}>
                {story.mcpFollowup}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function SearchStory() {
  const ref = useRef<HTMLElement>(null);
  const { t, vw, vh } = useScrollFrame(ref);
  const isLg = useMediaQuery("(min-width: 1024px)");
  const isMd = useMediaQuery("(min-width: 768px)");

  // A: folders + question (columns drift at different speeds)
  const oFolders = 0.4 * ramp(t, -0.35, 0.05) * (1 - ramp(t, 0.5, 0.9));
  const oFind = ramp(t, -0.3, 0.05) * (1 - ramp(t, 0.5, 0.85));
  const colK = -1 + 2 * easeInOutSine(ramp(t, -0.68, 0.87));

  // B: search input
  const oSearch = ramp(t, 0.78, 1.0) * (1 - ramp(t, 3.1, 3.48));
  const typedQuery = typed(story.searchQuery, ramp(t, 0.93, 1.71));
  const searchUp = easeInOutSine(ramp(t, 2.48, 3.31));
  const focus = fadeWindow(t, 2.45, 2.55, 3.0, 3.3);
  const oSearchDesc = ramp(t, 1.75, 2.05) * (1 - ramp(t, 2.9, 3.6) * 0.85) * (1 - ramp(t, 3.6, 3.75));

  // C: result modal (geometry in 1440×900 px, rescaled to the viewport)
  const sx = vw / 1440;
  const sy = vh / 900;
  const mW = interp(t, [[2.818, 264], [3.484, 687], [3.984, 987], [4.5, 1255], [4.65, 1276]]);
  const mCx = interp(t, [[2.818, 720], [3.484, 720], [3.65, 682], [3.817, 612], [3.984, 544], [4.15, 475], [4.317, 406], [4.48, 337], [4.65, 320]]);
  const mCy = interp(t, [[2.818, 450], [3.484, 450], [3.65, 467], [3.817, 502], [3.984, 538], [4.15, 573], [4.317, 607], [4.48, 643], [4.65, 652]]);
  const oModal = !isLg
    ? interp(t, [[2.95, 0], [3.1, 0.37], [3.4, 0.78], [3.69, 1]]) * interp(t, [[5.7, 1], [6.0, 0]])
    : interp(t, [[2.818, 0], [2.98, 0.15], [3.15, 0.4], [3.32, 0.6], [3.484, 0.85], [3.65, 1]]) *
    interp(t, [[5.65, 1], [5.82, 0.62], [5.98, 0.05], [6.0, 0]]);
  const tagBox = t > 4.62;
  const tag = typed(story.result.tagTyped, ramp(t, 4.72, 5.42));
  const committed = t > 5.5;

  // stacked (mobile/tablet) modal: small grow, no pan
  const stW = Math.min(vw - 40, isMd ? 380 : 320);
  // sampled at 390×844: 320px wide until t=4.52, then grows to 448px by t=5.7 while rising to the top
  const stScale = interp(t, [[3.1, 0.88], [3.85, 1], [4.52, 1], [4.82, 1.1125], [5.11, 1.228], [5.41, 1.34], [5.7, 1.4]]);
  const stY = interp(t, [[4.52, 0], [4.82, -52], [5.11, -103], [5.41, -154], [5.7, -180]]) * sy;

  // D: tags (fade in place); the committed chip stays where the modal chip was
  const oTags = fadeWindow(t, 5.85, 6.25, 6.5, 6.8);
  // E: breakdown
  const oBreakTitle = fadeWindow(t, 6.75, 7.2, 8.5, 8.72);
  const oBreakBody = fadeWindow(t, 7.0, 7.7, 8.5, 8.72);
  // F: analyze url
  const oAnalyze = fadeWindow(t, 8.72, 8.85, 9.3, 9.5);
  const typedUrl = typed(story.analyzeUrl, ramp(t, 8.8, 9.2));
  // G: analysis
  const oAnalysis = fadeWindow(t, 9.38, 9.6, 10.95, 11.15);
  const analysisP = ramp(t, 9.6, 10.5);
  const oAnalysisBody = ramp(t, 10.55, 10.8);
  // H: MCP
  const oMcp = ramp(t, 11.0, 11.25);
  const mcpP = ramp(t, 11.2, 12.0);

  const mobileTags: Record<string, [number, number]> = {
    "#brutalist": [25, 23.7],
    "#hero": [73, 21.4],
    "#fonts": [83, 38.4],
    "#3d": [17, 42.2],
    "#gradients": [21, 71],
    "#dark-mode": [78, 74],
    "#scroll": [23, 87],
    "#bento": [68, 87.8],
  };

  return (
    <section ref={ref} className="relative border-t border-border">
      <div className="relative min-h-[1300vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="relative flex h-full w-full items-center justify-center">
            <AsciiField className="absolute inset-0 opacity-[0.07]" rows={50} cols={140} />

            {/* A — folder grid with column parallax */}
            <Layer opacity={oFolders} className="pointer-events-none flex items-center justify-center overflow-hidden px-8">
              <div className="flex w-full max-w-5xl justify-center gap-2.5 lg:justify-start">
                {COL_AMP.map((amp, c) => (
                  <div
                    key={c}
                    className={`w-[180px] shrink-0 flex-col gap-2.5 lg:w-auto lg:flex-1 ${c > 2 ? "hidden lg:flex" : "flex"}`}
                    style={{ transform: `translateY(${amp * colK}px)` }}
                  >
                    {[0, 1, 2].map((r) => {
                      const i = c * 3 + r;
                      return <FolderTile key={i} f={story.folders[i]} i={i} />;
                    })}
                  </div>
                ))}
              </div>
            </Layer>
            <Layer opacity={oFind} className="flex items-center justify-center px-5 lg:px-12">
              <h2
                className="max-w-4xl text-center font-pixel text-4xl font-normal tracking-tight lg:text-6xl"
                style={{ transform: `scale(${1 - 0.05 * ramp(t, 0.5, 0.85)})` }}
              >
                {story.findTitle}
              </h2>
            </Layer>

            {/* B — natural search */}
            <Layer opacity={Math.max(oSearch, oSearchDesc)} className="pointer-events-none flex flex-col items-center justify-center gap-10 px-5 lg:px-12">
              <div
                className="w-full max-w-2xl"
                style={{ opacity: oSearch / Math.max(oSearch, oSearchDesc, 0.001), transform: `translateY(${-260 * sy * searchUp}px)` }}
              >
                <SearchBar text={typedQuery} showCaret={t < 2.2} glow={ramp(t, 1.7, 1.9)} focus={focus} />
              </div>
              <div
                className="flex w-full flex-col items-center gap-6"
                style={{ opacity: oSearchDesc / Math.max(oSearch, oSearchDesc, 0.001), transform: `translateY(${240 * sy * searchUp}px)` }}
              >
                <p className="max-w-xl text-center text-base leading-relaxed text-muted-foreground lg:text-lg">
                  <span className="font-pixel text-foreground">{story.searchBodyPixel}</span>
                  {story.searchBody}
                </p>
                <span className={buttonClass("outline", "md", "pointer-events-none px-3 backdrop-blur-md")}>
                  <Play className="h-3.5 w-3.5" />
                  {story.watchVideo}
                </span>
              </div>
            </Layer>

            {/* C — result modal */}
            <Layer opacity={oModal} className="pointer-events-none">
              {isLg ? (
                <div
                  className="absolute left-0 top-0 origin-center"
                  style={{
                    width: MODAL_W,
                    height: MODAL_H,
                    transform: `translate(${mCx * sx - MODAL_W / 2}px, ${mCy * sy - MODAL_H / 2}px) scale(${(mW / MODAL_W) * sx})`,
                  }}
                >
                  <ResultModal tag={tag} tagBox={tagBox} committed={committed} stacked={false} />
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div style={{ width: stW, height: stW * 1.47, transform: `translateY(${stY}px) scale(${stScale})`, transformOrigin: "50% 0%" }}>
                    <ResultModal tag={tag} tagBox={tagBox} committed={committed} stacked />
                  </div>
                </div>
              )}
            </Layer>

            {/* D — custom tags */}
            <Layer opacity={oTags} className="pointer-events-none">
              {story.tags.map((g) => {
                const pos = isMd ? ([g.x, g.y] as [number, number]) : mobileTags[g.label];
                if (!pos) return null;
                return (
                  <span
                    key={g.label}
                    className={`absolute inline-flex items-center whitespace-nowrap rounded-xs font-mono font-bold tracking-wider ${
                      g.size === "xs" ? "px-2 py-0.5 text-xs" : g.size === "sm" ? "px-2.5 py-1 text-sm" : "px-3 py-1.5 text-base"
                    }`}
                    style={{
                      left: `${pos[0]}%`,
                      top: `${pos[1]}%`,
                      background: g.bg,
                      color: g.color,
                      border: g.outline ? `1.5px solid ${g.color}` : undefined,
                      transform: `translate(-50%, -50%) rotate(${g.rot}deg)`,
                    }}
                  >
                    {g.label}
                  </span>
                );
              })}
              <div className="absolute left-1/2 top-1/2 w-[80vw] max-w-xl -translate-x-1/2 -translate-y-1/2">
                <p className="mt-14 text-center text-sm leading-relaxed text-muted-foreground lg:mt-20 lg:text-lg">
                  {story.tagsBodyBefore}
                  <span className="font-pixel text-foreground">{story.tagsBodyPixel}</span>
                  {story.tagsBodyAfter}
                </p>
              </div>
            </Layer>
            {/* committed chip persists from the modal into the tags step */}
            <Layer opacity={committed && t < 6.8 ? Math.max(oTags, 1 - oModal) : 0} className="pointer-events-none">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[calc(50%+24px)]">
                <TagChip tag={story.result.tagTyped} committed size="lg" />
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
                <div className="flex items-center gap-3 rounded-xs border border-accent-cyan/40 bg-background px-3 py-3">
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
                <div style={{ transform: `translateY(${-6 + 6 * (1 - easeOutCubic(ramp(t, 9.38, 9.7)))}vh)` }}>
                  <AnalysisCard p={analysisP} />
                </div>
              </div>
              <div className="absolute inset-x-0 top-[85%] px-5 lg:top-[79%] lg:px-12" style={{ opacity: oAnalysisBody }}>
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
            <Layer opacity={oMcp} className="flex justify-center px-5 pt-24 lg:items-center lg:px-12 lg:pt-0">
              <div className="flex w-full max-w-6xl flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
                <div
                  className="flex max-w-md shrink-0 flex-col gap-4 text-center lg:gap-6 lg:text-left"
                  style={{ transform: `translateY(${20 * (1 - easeOutCubic(oMcp))}px)` }}
                >
                  <h2 className="font-pixel text-2xl font-normal leading-[1.0] tracking-tight lg:text-5xl">
                    {story.mcpTitleA} {story.mcpTitleB}{" "}
                    <span className="text-accent-pink">{story.mcpTitleAccent}</span>.
                  </h2>
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground lg:text-base">
                    {story.mcpBodyBefore}
                    {story.mcpBodyPixel.map((w, i) => (
                      <span key={w}>
                        <span className="font-pixel text-foreground">{w}</span>
                        {i < story.mcpBodyPixel.length - 1 ? ", " : ""}
                      </span>
                    ))}
                    {story.mcpBodyAfter}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
                    <a href="#" className={buttonClass("primary", "lg", "pointer-events-auto")}>
                      {story.mcpPrimary}
                    </a>
                    <a href="#" className={buttonClass("outline", "lg", "pointer-events-auto backdrop-blur-md")}>
                      {story.mcpSecondary}
                    </a>
                  </div>
                </div>
                <div className="origin-top scale-[0.62] sm:scale-[0.78] md:scale-[0.9] lg:scale-100" style={{ transform: `translateY(${-24 * mcpP}px)` }}>
                  <McpWindow p={mcpP} />
                </div>
              </div>
            </Layer>
          </div>
        </div>
      </div>
    </section>
  );
}
