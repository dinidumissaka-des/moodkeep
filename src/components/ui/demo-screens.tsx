import { Search, X } from "lucide-react";
import { art, site } from "@/config/site";
import type { Feature } from "@/config/site";
import { LogoMark } from "./logo";

/**
 * Neutral mock UI compositions that stand in for the reference's product
 * videos. Same frame, similar density and color mood — no copied assets.
 */

function Tile({ i, className = "" }: { i: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={art[i % art.length]} alt="" draggable={false} className={`h-full w-full object-cover ${className}`} />
  );
}

function AppChrome({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full bg-black">
      <div className="flex w-[5%] min-w-[22px] flex-col items-center gap-3 border-r border-white/5 py-3">
        <LogoMark className="h-3.5 w-3.5 text-white" />
        <span className="h-2 w-2 rounded-[2px] bg-white/30" />
        <span className="h-2 w-2 rounded-[2px] bg-white/20" />
        <span className="h-2 w-2 rounded-[2px] bg-white/20" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[7%] min-h-[18px] items-center justify-between px-3">
          <div className="flex gap-3 font-code text-[6px] text-white/50">
            <span>Membership</span>
            <span>Extension</span>
          </div>
          <div className="flex items-center gap-2 font-code text-[6px] text-white/60">
            <span>Analyze</span>
            <span className="border border-white/20 px-1.5 py-0.5">Submit</span>
            <span className="bg-white px-1.5 py-0.5 text-black">+ Create</span>
          </div>
        </div>
        <div className="px-3 pb-2 pt-3">
          <div className="text-[9px] text-white">{title}</div>
          {sub && <div className="text-[6px] text-white/40">{sub}</div>}
        </div>
        <div className="min-h-0 flex-1 px-3 pb-3">{children}</div>
      </div>
    </div>
  );
}

function Caption({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[7%] flex justify-center px-6">
      <span className="text-center text-base font-semibold tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.8)] md:text-xl lg:text-[22px]">
        {text}
      </span>
    </div>
  );
}

function CanvasDemo() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ backgroundImage: "radial-gradient(var(--canvas-dot) 1.2px, transparent 1.2px)", backgroundSize: "20px 20px" }}
    >
      <div className="relative flex h-[70%] w-[68%] border border-white/10 bg-black/80">
        <div className="grid w-[30%] grid-cols-2 gap-1 border-r border-white/10 p-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[2px]">
              <Tile i={i + 2} />
            </div>
          ))}
        </div>
        <div className="relative flex-1">
          <span className="absolute left-[10%] top-[12%] font-code text-[9px] text-accent-violet">Vibe</span>
          <span className="absolute left-[58%] top-[12%] font-code text-[9px] text-orange-400">Motion</span>
          <div className="absolute left-[10%] top-[20%] h-[30%] w-[22%] overflow-hidden"><Tile i={4} /></div>
          <div className="absolute left-[34%] top-[48%] h-[26%] w-[20%] overflow-hidden"><Tile i={10} /></div>
          <div className="absolute left-[58%] top-[20%] h-[18%] w-[22%] overflow-hidden"><Tile i={5} /></div>
          <div className="absolute left-[72%] top-[42%] h-[16%] w-[20%] overflow-hidden"><Tile i={8} /></div>
          <div className="absolute left-[14%] top-[62%] h-[28%] w-[16%] overflow-hidden"><Tile i={2} /></div>
          <div className="absolute left-[60%] top-[66%] h-[24%] w-[18%] overflow-hidden"><Tile i={3} /></div>
        </div>
      </div>
    </div>
  );
}

function GalleryDemo({ elements = false }: { elements?: boolean }) {
  return (
    <div className="absolute inset-0">
      <AppChrome
        title={elements ? "The elements library" : "The website library"}
        sub={elements ? "10,000+ sections, interactions & motion, updated daily." : "Curated, updated daily."}
      >
        <div className="mb-2 flex items-center justify-between">
          <div className="flex gap-1 font-code text-[6px]">
            <span className={`px-1.5 py-0.5 ${elements ? "text-white/60" : "bg-white text-black"}`}>Websites</span>
            <span className={`px-1.5 py-0.5 ${elements ? "bg-white text-black" : "text-white/60"}`}>Elements</span>
          </div>
          {elements ? (
            <div className="flex w-[45%] items-center gap-1 border border-white/10 px-1.5 py-0.5 font-code text-[6px] text-white/40">
              <Search className="h-2 w-2" /> Search by meaning… e.g. dark minimal pricing
            </div>
          ) : (
            <div className="flex gap-1 font-code text-[6px] text-white/50">
              {["Shuffle", "Category", "Industry", "Platform", "Animation", "Framework"].map((f) => (
                <span key={f} className="border border-white/10 px-1 py-0.5">
                  {f}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="grid h-[88%] grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden">
              <Tile i={i + (elements ? 6 : 0)} />
            </div>
          ))}
        </div>
      </AppChrome>
    </div>
  );
}

function SaveDemo() {
  return (
    <div className="absolute inset-0 bg-black">
      <div className="grid h-full grid-cols-4 gap-3 p-4 opacity-70">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden bg-zinc-800">
            <Tile i={i + 3} className="grayscale-[40%]" />
          </div>
        ))}
      </div>
      <div className="absolute left-1/2 top-1/2 w-[34%] min-w-[180px] -translate-x-1/2 -translate-y-1/2 border border-white/10 bg-black p-4 font-code text-white shadow-2xl">
        <div className="mb-3 flex items-center justify-between text-[10px] tracking-wider">
          SAVE LINK <X className="h-3 w-3 text-white/50" />
        </div>
        <div className="mb-1 text-[7px] text-white/60">URL</div>
        <div className="mb-3 border border-white/40 px-2 py-1 text-[7px]">https://www.studio-example.com</div>
        <div className="mb-1 text-[7px] text-white/60">SAVE TO FOLDER(S):</div>
        <div className="mb-1 border border-white/10 px-2 py-1 text-[7px] text-white/40">Search folders…</div>
        <div className="space-y-1 text-[7px]">
          <div className="bg-white/10 px-2 py-1">☑ Clay studio site</div>
          <div className="px-2 py-0.5 text-white/70">☐ Harbor — energy dashboard</div>
          <div className="px-2 py-0.5 text-white/70">☐ Harbor — launch moodboard</div>
        </div>
        <div className="mt-3 flex gap-2 text-[7px]">
          <span className="flex-1 py-1 text-center text-white/60">Close</span>
          <span className="flex-1 bg-white/80 py-1 text-center text-black">SAVE URL</span>
        </div>
      </div>
    </div>
  );
}

function ExtensionDemo() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black p-[5%]">
      <div className="flex h-full w-full flex-col overflow-hidden rounded-md bg-zinc-800">
        <div className="flex h-[6%] items-center gap-1 px-2">
          <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
          <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
          <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
          <span className="ml-2 h-[60%] w-24 rounded-sm bg-zinc-700" />
        </div>
        <div className="mx-2 mb-1 h-[3%] rounded-full bg-zinc-900" />
        <div className="relative flex-1 overflow-hidden">
          <Tile i={4} />
          <div className="absolute inset-[8%] rounded-[40%] bg-orange-500/70 mix-blend-multiply" />
        </div>
      </div>
    </div>
  );
}

function EditorDemo() {
  return (
    <div className="absolute inset-0 bg-black">
      <div className="h-[9%] border-b border-white/10" />
      <div className="h-[12%] border-b border-white/10" />
      <div className="px-[22%] pt-[3%]">
        <span className="text-3xl font-bold text-white lg:text-4xl">
          Briefs<span className="animate-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[3px] bg-white" />
        </span>
      </div>
    </div>
  );
}

function FoldersDemo() {
  return (
    <div className="absolute inset-0 bg-black">
      <div className="grid h-full grid-cols-4 gap-3 p-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden">
            <Tile i={i + 1} />
          </div>
        ))}
      </div>
      <div className="absolute left-[46%] top-[45%] w-[40%] min-w-[180px] border border-white/10 bg-black p-4 text-white shadow-2xl">
        <div className="mb-3 flex items-center justify-between text-sm">
          Edit Folder <X className="h-3 w-3 text-white/50" />
        </div>
        <div className="mb-1 flex justify-between font-code text-[8px] text-white/70">
          <span>FOLDER NAME</span>
          <span>16/30</span>
        </div>
        <div className="mb-3 border border-white/10 px-2 py-1 text-[9px]">Clay studio site</div>
        <div className="mb-1 flex justify-between font-code text-[8px] text-white/70">
          <span>DESCRIPTION</span>
          <span>0/70</span>
        </div>
        <div className="border border-white/10 px-2 py-1 text-[9px] text-white/40">Add a description</div>
      </div>
    </div>
  );
}

export function DemoScreen({ demo, caption }: { demo: Feature["demo"]; caption: string }) {
  return (
    <div className="absolute inset-0">
      {demo === "canvas" && <CanvasDemo />}
      {demo === "gallery" && <GalleryDemo />}
      {demo === "elements" && <GalleryDemo elements />}
      {demo === "save" && <SaveDemo />}
      {demo === "extension" && <ExtensionDemo />}
      {demo === "editor" && <EditorDemo />}
      {demo === "folders" && <FoldersDemo />}
      <Caption text={caption} />
    </div>
  );
}

export const demoTitle = site.domain;
