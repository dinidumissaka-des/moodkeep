const PATTERN = ".+.--..:*:";

/** Static repeating ASCII texture rendered in the pixel font. */
export function AsciiField({
  rows = 60,
  cols = 160,
  className = "",
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  const lines = Array.from({ length: rows }, (_, r) => {
    const shift = (PATTERN.length - (r % PATTERN.length)) % PATTERN.length;
    const seq = PATTERN.slice(shift) + PATTERN.slice(0, shift);
    return seq.repeat(Math.ceil(cols / PATTERN.length)).slice(0, cols);
  });
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden whitespace-pre font-pixel text-[12px] leading-6 tracking-[14px] ${className}`}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}
