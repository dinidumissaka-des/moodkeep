import type { SVGProps } from "react";

/** Three-diamond bullet used in the pricing lists. */
export function BulletIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="7" height="10" viewBox="0 0 7 10" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M0 1.67 1.67 0l1.67 1.67-1.67 1.67z" />
      <path d="M0 8.33 1.67 6.66l1.67 1.67-1.67 1.67z" />
      <path d="M3.33 5 5 3.33 6.67 5 5 6.67z" />
    </svg>
  );
}

/** Generic play badge (rounded red rectangle + triangle) for video placeholders. */
export function PlayBadge({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 42" className={className} aria-hidden="true">
      <rect width="60" height="42" rx="11" fill="#e8262c" />
      <path d="M24 13v16l14-8z" fill="#fff" />
    </svg>
  );
}

export function GenericSocialIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="13" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <rect x="4" y="7" width="1.6" height="5" fill="currentColor" />
      <circle cx="4.8" cy="4.8" r="1" fill="currentColor" />
      <path d="M7.5 12V7h1.5v.8c.4-.6 1-.9 1.8-.9 1.3 0 2 .8 2 2.3V12h-1.6V9.5c0-.8-.3-1.2-.9-1.2-.7 0-1.1.5-1.1 1.3V12z" fill="currentColor" />
    </svg>
  );
}

export function NetworkIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="2" />
      <path d="M10.5 10.5 5 5M13.5 10.5 19 5M10.5 13.5 5 19M13.5 13.5 19 19" />
      <path d="M3 5h4M5 3v4M17 5h4M19 3v4M3 19h4M5 17v4M17 19h4M19 17v4" />
    </svg>
  );
}
