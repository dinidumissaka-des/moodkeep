import { footer, site } from "@/config/site";
import { buttonClass } from "@/components/ui/button";
import { LogoWordmark } from "@/components/ui/logo";

function WaveText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`wave-letters relative inline-block font-sans text-xs ${className}`}>
      {text.split("").map((ch, i) => (
        <span key={i} className="inline-block whitespace-pre" style={{ animationDelay: `${i * 30}ms` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="flex flex-col gap-10 px-5 py-8 md:flex-row md:justify-between md:gap-16 md:px-8 md:py-12">
        <div className="flex max-w-sm flex-col gap-4">
          <a href="#" className="w-fit" aria-label={site.name}>
            <LogoWordmark name={site.name} className="h-8" />
          </a>
          <p className="text-sm text-muted-foreground">{site.tagline}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <a href="#" className={buttonClass("primary", "sm", "px-4")}>
              {footer.start}
            </a>
            <a href="#" className={buttonClass("outline", "sm", "px-4")}>
              {footer.extension}
            </a>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {footer.questions}{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
            >
              {site.email}
            </a>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:flex md:gap-12 lg:gap-20">
          {footer.columns.map((col) => (
            <nav key={col.title} className="flex flex-col md:max-lg:min-h-[206px]">
              <span className="mb-1.5 text-sm font-medium text-foreground">{col.title}</span>
              {col.links.map((l) => (
                <a
                  key={l}
                  href="#"
                  className="block py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {l}
                </a>
              ))}
            </nav>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-5 px-5 pb-6 md:flex-row md:items-center md:justify-between md:px-8 md:pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs">{site.copyright}</span>
          <WaveText text={site.footerBadge} className="hidden md:inline-block" />
        </div>
        <div className="flex items-end justify-between">
          <a href="#" aria-label="Awards" className="flex items-center -space-x-2 transition-opacity hover:opacity-80">
            {Array.from({ length: footer.badges }).map((_, i) => (
              <span
                key={i}
                className="relative h-6 w-6 rounded-full border border-zinc-500 bg-zinc-800 ring-1 ring-background"
              />
            ))}
          </a>
          <WaveText text={site.footerBadge} className="md:hidden" />
        </div>
      </div>
    </footer>
  );
}
