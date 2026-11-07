import { faq } from "@/config/site";

export function Faq() {
  return (
    <section className="border-b border-t border-border">
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
          <span className="absolute left-[calc(100vw/3+16px)] top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-border bg-background" />
          <span className="absolute bottom-0 left-[calc(100vw/3+16px)] h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rotate-45 border border-border bg-background" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[calc(100vw/3+16px)_1fr]">
          <div className="hidden border-r border-border lg:block">
            <div className="sticky top-[5rem] px-5 py-16 lg:py-24 lg:pl-8 lg:pr-12">
              <h2 className="font-pixel text-2xl font-normal tracking-tight lg:text-3xl">{faq.title}</h2>
            </div>
          </div>
          <div className="pt-6 lg:pt-16">
            <div className="mb-8 px-5 lg:hidden">
              <h2 className="font-pixel text-2xl font-normal tracking-tight">{faq.title}</h2>
            </div>
            <div className="divide-y divide-border border-t border-border lg:border-t-0">
              {faq.items.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between px-5 py-6 outline-none transition-colors hover:text-foreground/70 focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:px-12">
                    <span className="pr-4 text-sm font-medium underline-offset-4 group-hover:underline">{item.q}</span>
                    <span className="shrink-0 font-mono text-xl text-foreground/60 transition-transform duration-200 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="max-w-2xl px-5 pb-6 text-sm leading-relaxed text-muted-foreground lg:px-12">
                    <p>{item.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
