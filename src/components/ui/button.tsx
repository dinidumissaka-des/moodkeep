import type { AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline" | "outlineZinc" | "pink";
type Size = "sm" | "md" | "lg" | "plan";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-xs rounded-xs transition-all duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] shrink-0 [&_svg]:pointer-events-none [&_svg]:shrink-0";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-input bg-input/30 text-foreground hover:bg-input/50 hover:text-accent-foreground",
  outlineZinc: "border border-zinc-700/50 bg-input/30 text-foreground hover:bg-input/50",
  pink: "bg-accent-pink text-white hover:opacity-90",
};

const sizes: Record<Size, string> = {
  sm: "h-8 gap-1.5 px-3",
  md: "h-10 px-6 py-2",
  lg: "h-11 px-6 py-2",
  plan: "h-9 px-4 py-2 w-full",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href="#" className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}
