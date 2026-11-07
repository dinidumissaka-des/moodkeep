import { ArrowUpRight } from "lucide-react";
import { benefits } from "@/config/site";
import { NetworkIcon } from "@/components/ui/icons";

function BenefitIcon({ name }: { name: string }) {
  if (name === "network") return <NetworkIcon className="h-6 w-6" />;
  if (name === "code") return <span className="font-mono text-sm tracking-tight">{"</>"}</span>;
  return <ArrowUpRight className="h-5 w-5" strokeWidth={1.5} />;
}

export function Benefits() {
  return (
    <div className="relative z-10 border-t border-border bg-background">
      <div className="mx-auto max-w-screen-xl">
        <div className="relative">
          <div className="grid divide-y divide-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {benefits.map((b) => (
              <div key={b.title} className="flex items-start gap-5 p-6 lg:p-8">
                <div className="shrink-0 text-foreground">
                  <div className="flex h-14 w-14 items-center justify-center border border-border">
                    <BenefitIcon name={b.icon} />
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{b.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{b.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
            <span className="absolute bottom-0 left-1/3 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rotate-45 border border-border bg-background" />
            <span className="absolute bottom-0 left-2/3 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rotate-45 border border-border bg-background" />
          </div>
        </div>
      </div>
    </div>
  );
}
