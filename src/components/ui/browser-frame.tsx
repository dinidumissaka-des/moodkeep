import { VolumeX } from "lucide-react";
import type { ReactNode } from "react";

/** Square-dotted "app window" chrome used around feature demos. */
export function BrowserFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col border border-border bg-background">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 border border-border" />
          <span className="h-3 w-3 border border-border" />
          <span className="h-3 w-3 border border-border" />
        </div>
        <span className="font-mono text-xs text-muted-foreground/50">{title}</span>
        <div className="flex w-16 justify-end">
          <button
            type="button"
            aria-label="Unmute"
            className="-m-2.5 flex items-center p-2.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <VolumeX className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
