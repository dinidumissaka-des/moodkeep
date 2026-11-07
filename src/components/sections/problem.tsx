"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { Play } from "lucide-react";
import { art, problem } from "@/config/site";
import { AsciiField } from "@/components/ui/ascii-field";
import { useMediaQuery, useScrollFrame } from "@/lib/use-scroll";
import { easeInOutCubic, easeOutCubic, ramp } from "@/lib/motion";
import { Benefits } from "./benefits";

type CardKind =
  | { kind: "image"; label: string; src: string }
  | { kind: "video"; label: string; src: string }
  | { kind: "code"; lines: [string, string][] }
  | { kind: "todo" }
  | { kind: "details" };

type FloatCard = {
  x: number; // % of viewport width
  y: number; // % of viewport height
  w: number;
  h: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
  m: { dx: number; dy: number; rz: number; s: number }; // mobile overrides (vw / vh / deg)
  from: number; // entry offset in vw
  content: CardKind;
};

const pink = "text-pink-400";
const fuchsia = "text-fuchsia-400";
const zinc = "text-zinc-400";
const amber = "text-yellow-300";

const cards: FloatCard[] = [
  { x: 9, y: 20, w: 130, h: 175, rx: 3, ry: 15, rz: -7, s: 1.05, m: { dx: -14, dy: 0, rz: -7, s: 1 }, from: -24, content: { kind: "image", label: "mood-ref.png", src: art[0] } },
  { x: 20, y: 18, w: 190, h: 150, rx: 9, ry: 11, rz: -13, s: 0.85, m: { dx: -13, dy: -9, rz: -5, s: 1 }, from: -35, content: { kind: "image", label: "shots.example/1042", src: art[1] } },
  { x: 8, y: 44, w: 220, h: 160, rx: -6, ry: 20, rz: 2, s: 1, m: { dx: -33, dy: -4, rz: 39, s: 1 }, from: -23, content: { kind: "code", lines: [["// motion.tsx", pink], ["export const Card = () => {", fuchsia], ["  return (", zinc], ["    <motion.div", pink], ["      animate={{ y: 0 }}", amber], ["    />", pink], ["  )", zinc], ["}", fuchsia]] } },
  { x: 82, y: 24, w: 190, h: 150, rx: 4, ry: -21, rz: 8, s: 0.9, m: { dx: -4, dy: 0, rz: 6, s: 1 }, from: 33, content: { kind: "image", label: "gallery.example/site", src: art[8] } },
  { x: 8, y: 68, w: 170, h: 210, rx: 4, ry: 8, rz: -4, s: 0.9, m: { dx: -16, dy: 20, rz: 32, s: 1.4 }, from: -30, content: { kind: "todo" } },
  { x: 18, y: 54, w: 190, h: 150, rx: -2, ry: 25, rz: 6, s: 0.95, m: { dx: -33, dy: 6, rz: 2, s: 1 }, from: -32, content: { kind: "video", label: "teaser_cut.mp4", src: art[9] } },
  { x: 68, y: 16, w: 195, h: 115, rx: -4, ry: -8, rz: 5, s: 0.95, m: { dx: -18, dy: -4, rz: 5, s: 1 }, from: 30, content: { kind: "image", label: "terrain-study.glsl", src: art[4] } },
  { x: 82, y: 38, w: 170, h: 210, rx: -3, ry: -5, rz: -2, s: 1, m: { dx: -3, dy: -3, rz: -26, s: 1 }, from: 33, content: { kind: "details" } },
  { x: 85, y: 58, w: 190, h: 150, rx: -8, ry: -16, rz: -4, s: 1, m: { dx: -5, dy: -4, rz: -22, s: 1 }, from: 30, content: { kind: "image", label: "landing_v3.fig", src: art[5] } },
  { x: 72, y: 65, w: 220, h: 160, rx: 0, ry: -25, rz: 11, s: 0.85, m: { dx: -10, dy: 0, rz: 6, s: 1 }, from: 28, content: { kind: "code", lines: [["// shader.glsl", pink], ["const render = () => {", fuchsia], ["  return <Canvas>", zinc], ["    <mesh />", pink], ["  </Canvas>", zinc], ["}", fuchsia]] } },
  { x: 20, y: 74, w: 220, h: 160, rx: 6, ry: 13, rz: -8, s: 0.75, m: { dx: -12, dy: -4, rz: -6, s: 1.2 }, from: -35, content: { kind: "code", lines: [["// utils.ts", pink], ["const render = () => {", fuchsia], ["  return <Canvas>", zinc], ["    <mesh />", pink], ["  </Canvas>", zinc], ["}", fuchsia]] } },
  { x: 65, y: 75, w: 190, h: 150, rx: -10, ry: -3, rz: 7, s: 0.75, m: { dx: -23, dy: 0, rz: 9, s: 1 }, from: 26, content: { kind: "video", label: "intro-reel.tsx", src: art[6] } },
];

function CardBody({ c }: { c: CardKind }) {
  switch (c.kind) {
    case "image":
    case "video":
      return (
        <div className="relative h-full w-full overflow-hidden rounded-xs bg-zinc-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.src} alt="" className="h-full w-full rounded-xs object-cover" draggable={false} />
          {c.kind === "video" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-8 w-10 items-center justify-center rounded-xs border border-white/40 bg-black/30 backdrop-blur-sm">
                <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
              </div>
            </div>
          )}
          <div className="absolute inset-x-1 bottom-1 rounded-xs bg-background/70 px-1.5 py-0.5 backdrop-blur-sm">
            <span className="block truncate font-mono text-[8px] tracking-wider text-primary">{c.label}</span>
          </div>
        </div>
      );
    case "code":
      return (
        <div className="h-full w-full overflow-hidden rounded-xs border border-border bg-zinc-950 p-3 font-code text-[10px] leading-relaxed">
          {c.lines.map(([l, color], i) => {
            const n = l.length - l.trimStart().length;
            return (
              <div key={i} className={`${color} whitespace-pre`} style={{ paddingLeft: n * 4 }}>
                {l.trimStart()}
              </div>
            );
          })}
        </div>
      );
    case "todo":
      return (
        <div className="flex h-full w-full flex-col rounded-xs bg-card p-2.5">
          <div className="mb-2 font-mono text-[8px] font-medium text-foreground">To-do:</div>
          <div className="flex-1 space-y-1.5 text-[7px] text-muted-foreground">
            {["Polish hero motion", "Swap palette", "Team review", "Ship on Friday", "Write docs"].map((t, i) => (
              <div key={t} className="flex items-center gap-1.5">
                <div className={`h-2.5 w-2.5 border border-muted-foreground/40 ${i === 1 ? "bg-foreground/10" : ""}`} />
                <span className={i === 1 ? "line-through opacity-50" : ""}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case "details":
      return (
        <div className="flex h-full w-full flex-col rounded-xs bg-card p-3">
          <div className="mb-2 font-mono text-[11px] font-medium text-foreground">Project details:</div>
          <div className="flex-1 space-y-1.5 text-[9px] leading-relaxed text-muted-foreground">
            <p>Client: Example Co</p>
            <p>Deadline: Jan 15</p>
            <p>Stack: Next.js, Three.js</p>
            <p className="mt-1.5 border-t border-border pt-1.5">Notes: Still need to tune the shader pass...</p>
          </div>
        </div>
      );
  }
}

export function Problem() {
  const ref = useRef<HTMLElement>(null);
  const { t, vw, vh } = useScrollFrame(ref);
  const isMd = useMediaQuery("(min-width: 768px)");

  const h1Y = 100 * (1 - easeOutCubic(ramp(t, -1, -0.62)));
  const h1Op = 1 - ramp(t, 0.95, 1.2);
  const h2Op = ramp(t, 1.15, 1.4);
  const folderOp = ramp(t, 1.36, 1.53);
  const folderY = 88 * (1 - easeOutCubic(ramp(t, 1.0, 1.38)));
  const converge = ramp(t, 1.5, 1.8);
  const count = cards.filter((_, i) => ramp(converge, i * 0.025, 0.7 + i * 0.025) >= 0.95).length;

  return (
    <section ref={ref} className="relative -mt-[100vh]">
      <div className="relative min-h-[300vh]">
        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
          <AsciiField className="absolute inset-0 opacity-[0.07]" rows={50} cols={140} />

          {/* Headline 1 */}
          <div
            className="absolute left-1/2 top-1/2 z-20 w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 px-5 text-center"
            style={{ opacity: h1Op, visibility: h1Op > 0 ? "visible" : "hidden" }}
          >
            <div className="absolute -inset-x-8 -inset-y-6 hidden rounded-full bg-black/80 blur-3xl max-md:block" />
            <div className="relative overflow-hidden">
              <h2
                className="whitespace-pre-line text-3xl font-normal leading-tight tracking-tight sm:text-4xl lg:text-5xl"
                style={{ transform: `translateY(${h1Y}px)` }}
              >
                {problem.headline}
              </h2>
            </div>
          </div>

          {/* Headline 2 + workspace folder */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className="relative z-20 mb-8 px-5 text-center"
              style={{ opacity: h2Op, visibility: h2Op > 0 ? "visible" : "hidden" }}
            >
              <div className="absolute -inset-x-6 -inset-y-5 hidden rounded-full bg-black/70 blur-2xl max-md:block" />
              <h2 className="relative text-3xl font-normal leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {problem.followUp}
              </h2>
            </div>
            <div
              className="relative z-30"
              style={{ opacity: folderOp, transform: `translateY(${folderY}px)`, visibility: folderOp > 0 ? "visible" : "hidden" }}
            >
              <WorkspaceFolder count={count} fill={ramp(count, 0, 6)} />
            </div>
          </div>

          {/* Floating cards */}
          <div className="absolute inset-0 z-10" style={{ perspective: 1000 }}>
            {cards.map((c, i) => {
              const enter = easeOutCubic(ramp(t, -0.9 + i * 0.012, -0.5 + i * 0.012));
              const offX = (c.from / 100) * vw * (1 - enter);
              const cx = (c.x / 100) * vw + c.w / 2;
              const cy = (c.y / 100) * vh + c.h / 2;
              const local = easeInOutCubic(ramp(converge, i * 0.025, 0.7 + i * 0.025));
              const dx = (vw / 2 - cx) * local;
              const dy = (vh * 0.56 - cy) * local;
              const sc = (0.5 + 0.5 * enter) * (1 - 0.7 * local);
              const op = enter * (1 - ramp(local, 0.6, 1));
              const mobile = !isMd;
              const wrapStyle: CSSProperties = {
                left: `${c.x}%`,
                top: `${c.y}%`,
                width: c.w,
                height: c.h,
                opacity: op,
                transform: `translate(${offX + dx + (mobile ? (c.m.dx / 100) * vw : 0)}px, ${
                  dy + (mobile ? (c.m.dy / 100) * vh : 0)
                }px) scale(${sc * (mobile ? c.m.s : 1)})`,
              };
              const cardStyle: CSSProperties = {
                transform: mobile
                  ? `rotate(${c.m.rz * (1 - local)}deg)`
                  : `perspective(1000px) rotateX(${c.rx}deg) rotateY(${c.ry * (1 - local)}deg) rotateZ(${c.rz}deg) scale(${c.s})`,
              };
              return (
                <div key={i} className="absolute cursor-grab" style={wrapStyle}>
                  <div
                    className="h-full w-full overflow-hidden rounded-xs border border-border bg-card p-1 shadow-xl shadow-black/40"
                    style={cardStyle}
                  >
                    <CardBody c={c.content} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Benefits />
    </section>
  );
}

function MiniCard({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={`absolute overflow-hidden border border-border bg-card shadow-md ${className}`} style={style}>
      {children}
    </div>
  );
}

function WorkspaceFolder({ count, fill }: { count: number; fill: number }) {
  return (
    <div className="relative h-44 w-64">
      <div className="absolute inset-0 rounded-md border border-border bg-background/40" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center" style={{ opacity: fill, transform: `translateY(${12 * (1 - fill)}px)` }}>
        <div className="relative h-[150px] w-[210px]">
          <MiniCard className="left-[-10px] top-[18px] h-[124px] w-[120px]" style={{ transform: "rotate(-6deg)" }}>
            <div className="h-full w-full bg-zinc-950 p-3 font-code text-[6px] leading-relaxed">
              <div className="text-pink-400">{"// utils.ts"}</div>
              <div className="text-fuchsia-400">{"const render = () => {"}</div>
              <div className="pl-1 text-zinc-400">{"return <Canvas>"}</div>
              <div className="pl-2 text-pink-400">{"<mesh />"}</div>
            </div>
          </MiniCard>
          <MiniCard className="left-[62px] top-[10px] h-[118px] w-[104px]" style={{ transform: "rotate(3deg)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art[6]} alt="" className="h-full w-full object-cover" />
          </MiniCard>
          <MiniCard className="left-[114px] top-[22px] h-[103px] w-[88px]" style={{ transform: "rotate(5deg)" }}>
            <div className="flex h-full w-full flex-col bg-card p-2">
              <div className="mb-1 font-mono text-[7px] font-medium text-foreground">Project details:</div>
              <div className="space-y-0.5 text-[6px] leading-tight text-muted-foreground">
                <p>Client: Example Co</p>
                <p>Deadline: Jan 15</p>
                <p>Stack: Next.js</p>
              </div>
            </div>
          </MiniCard>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[70%] rounded-md border-t border-border bg-background/45 shadow-sm backdrop-blur-md">
        <div className="absolute bottom-4 left-4 right-4 cursor-default select-none">
          <h3 className="truncate font-mono text-sm font-medium text-foreground">{problem.folderTitle}</h3>
          <p className="font-mono text-xs text-muted-foreground">{problem.folderCount(count)}</p>
        </div>
      </div>
    </div>
  );
}
