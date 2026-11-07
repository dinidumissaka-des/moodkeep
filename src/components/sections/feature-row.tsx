import type { Feature } from "@/config/site";
import { site } from "@/config/site";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { buttonClass } from "@/components/ui/button";
import { DemoScreen } from "@/components/ui/demo-screens";

/**
 * Two-column feature row. Column split lines up with the benefits grid:
 * the narrow column is `50vw - 80rem/6`, mirroring the reference.
 */
export function FeatureRow({ feature }: { feature: Feature }) {
  const mediaRight = feature.mediaSide === "right";
  return (
    <section className="relative border-t border-border">
      <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
        <span
          className="absolute top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-border bg-background"
          style={{ left: mediaRight ? "calc(50vw - 80rem / 6 - 1px)" : "calc(50vw + 80rem / 6 - 1px)" }}
        />
      </div>
      <div
        className={
          mediaRight
            ? "grid lg:grid-cols-[calc(50vw-80rem/6-1px)_1fr]"
            : "grid lg:grid-cols-[1fr_calc(50vw+80rem/6-1px)] lg:[direction:rtl]"
        }
      >
        <div
          className={`flex flex-col justify-center px-5 py-16 lg:py-24 lg:[direction:ltr] ${
            mediaRight ? "lg:pl-8 lg:pr-12" : "lg:pl-12 lg:pr-8"
          }`}
        >
          <h2 className="mb-6 font-pixel text-2xl font-normal tracking-tight lg:text-3xl">{feature.title}</h2>
          <div className="space-y-4 text-sm text-muted-foreground">
            {feature.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="leading-relaxed">
                {p}
              </p>
            ))}
          </div>
          {feature.cta && (
            <div className="mt-8">
              <a href="#" className={buttonClass("outline", "md")}>
                {feature.cta}
              </a>
            </div>
          )}
        </div>
        <div
          className={`relative bg-muted/30 lg:[direction:ltr] ${mediaRight ? "lg:border-l" : "lg:border-r"} border-border`}
        >
          <div className="relative flex aspect-[4/3] w-full items-center justify-center p-4 lg:aspect-auto lg:h-full lg:min-h-150 lg:p-8">
            <BrowserFrame title={site.domain}>
              <DemoScreen demo={feature.demo} caption={feature.caption} />
            </BrowserFrame>
          </div>
        </div>
      </div>
    </section>
  );
}
