/**
 * Original placeholder mark for "Moodkeep": a stack of three offset bars
 * with a pink pixel accent. Same footprint (32×32) as the reference logo.
 */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="6" y="4" width="20" height="6" fill="currentColor" />
      <rect x="6" y="13" width="14" height="6" fill="currentColor" />
      <rect x="12" y="22" width="14" height="6" fill="currentColor" />
      <rect x="6" y="22" width="5" height="6" fill="var(--accent-pink)" />
      <rect x="21" y="13" width="5" height="3" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function LogoWordmark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 ${className}`}>
      <LogoMark className="h-8 w-8 text-foreground" />
      <span className="font-pixel text-[17px] leading-[15px] tracking-tight text-foreground">{name}</span>
    </span>
  );
}
