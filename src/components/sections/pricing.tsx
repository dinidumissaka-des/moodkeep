"use client";

import { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { pricing } from "@/config/site";
import { buttonClass } from "@/components/ui/button";
import { BulletIcon } from "@/components/ui/icons";

function Corner({ pos, pink = false }: { pos: string; pink?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 h-2.5 w-2.5 rotate-45 border bg-background ${
        pink ? "border-accent-pink" : "border-border"
      } ${pos}`}
    />
  );
}

const headOrder = ["order-1", "order-3", "order-5"];
const featOrder = ["order-2", "order-4", "order-6"];

export function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <section id="membership">
      <div className="px-5 pb-16 pt-16 lg:px-12 lg:pb-20 lg:pt-20">
        <div className="mb-8 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="font-pixel text-2xl font-normal tracking-tight lg:text-4xl">{pricing.title}</h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <div className="flex rounded-xs border border-border bg-background/80 p-0.5 backdrop-blur-md" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={!yearly}
                onClick={() => setYearly(false)}
                className={`flex-1 whitespace-nowrap rounded-xs px-3 py-2 text-sm font-semibold transition-colors sm:flex-none sm:px-4 ${
                  !yearly ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {pricing.monthly}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={yearly}
                onClick={() => setYearly(true)}
                className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xs px-3 py-2 text-sm font-semibold transition-colors sm:flex-none sm:px-4 ${
                  yearly ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {pricing.yearly}
                <span className="text-[10px] text-accent-pink">{pricing.yearlyBadge}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="relative grid grid-cols-1 grid-rows-[auto_auto] md:grid-cols-3">
          <Corner pos="-left-[5px] -top-[5px]" />
          <Corner pos="-right-[5px] -top-[5px]" />
          <Corner pos="-bottom-[5px] -left-[5px]" />
          <Corner pos="-bottom-[5px] -right-[5px]" />

          {pricing.plans.map((plan, i) => (
            <div
              key={plan.name}
              className={`relative flex flex-col gap-5 border p-6 backdrop-blur-md ${headOrder[i]} md:order-none md:min-h-[260px] md:p-7 ${
                plan.highlight ? "z-20 border-accent-pink bg-accent-pink/[0.06]" : "z-10 border-border bg-background/80"
              } ${i > 0 ? "md:-ml-px" : ""}`}
            >
              {plan.highlight && (
                <>
                  <Corner pink pos="-left-[5.5px] -top-[5.5px]" />
                  <Corner pink pos="-right-[5.5px] -top-[5.5px]" />
                </>
              )}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-pixel text-base leading-tight text-foreground md:text-2xl">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="shrink-0 rounded-xs bg-accent-pink px-2 py-0.5 font-mono text-xs text-white">
                      {pricing.popular}
                    </span>
                  )}
                </div>
                <p className="min-h-[36px] text-xs leading-relaxed text-muted-foreground md:text-sm">{plan.description}</p>
              </div>
              <div className="mt-auto flex items-baseline gap-1.5">
                <span className="font-pixel text-3xl leading-none text-foreground md:text-5xl">
                  {yearly ? plan.yearly : plan.monthly}
                </span>
                <span className="font-mono text-sm text-muted-foreground">{plan.unit}</span>
              </div>
              <a href="#" className={buttonClass(plan.highlight ? "pink" : "outline", "plan")}>
                {plan.cta}
              </a>
            </div>
          ))}

          {pricing.plans.map((plan, i) => (
            <div
              key={`${plan.name}-features`}
              className={`relative -mt-px border p-6 backdrop-blur-md md:order-none md:p-7 ${featOrder[i]} ${
                plan.highlight ? "z-20 border-accent-pink bg-accent-pink/[0.06]" : "z-10 border-border bg-background/80"
              } ${i > 0 ? "md:-ml-px" : ""}`}
            >
              {i === 0 && <Corner pos="-left-[5.5px] -top-[5.5px]" />}
              {plan.highlight && (
                <>
                  <Corner pink pos="-left-[5.5px] -top-[5.5px]" />
                  <Corner pink pos="-right-[5.5px] -top-[5.5px]" />
                  <Corner pink pos="-bottom-[5.5px] -left-[5.5px]" />
                  <Corner pink pos="-bottom-[5.5px] -right-[5.5px]" />
                </>
              )}
              {i === 2 && <Corner pos="-right-[5.5px] -top-[5.5px]" />}
              <ul className="flex flex-col gap-2.5">
                {plan.features.map((f, k) => (
                  <li key={k} className="flex items-start gap-2.5 text-sm leading-snug">
                    <BulletIcon className={`mt-1.5 shrink-0 ${plan.highlight ? "text-accent-pink" : "text-muted-foreground"}`} />
                    <span className="text-foreground/85">
                      {f.b && <span className="font-medium text-foreground">{f.b}</span>}
                      <span>{f.t}</span>
                      {"link" in f && f.link && (
                        <>
                          {" "}
                          <a href="#" className="inline-flex items-center gap-0.5 text-muted-foreground underline underline-offset-2 hover:text-foreground">
                            {f.link}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </>
                      )}
                      {"preview" in f && f.preview && (
                        <button
                          type="button"
                          className="ml-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-xs border border-border px-1.5 py-0.5 align-middle text-[11px] leading-none text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                        >
                          <Play className="h-2 w-2" />
                          {pricing.preview}
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="#"
            className="group inline-flex items-center gap-2 font-mono text-xs text-muted-foreground underline transition-colors hover:text-foreground"
          >
            {pricing.compare}
          </a>
        </div>
      </div>
    </section>
  );
}
