/** Small rotated square used as a grid-intersection marker. */
export function Diamond({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute h-2.5 w-2.5 rotate-45 border border-border bg-background ${className}`}
    />
  );
}
