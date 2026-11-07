export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 → 1 as t goes from a → b (clamped). */
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Fade in over [a,b], hold, fade out over [c,d]. */
export const fadeWindow = (t: number, a: number, b: number, c: number, d: number) =>
  Math.min(ramp(t, a, b), 1 - ramp(t, c, d));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export const EASE_OUT = "cubic-bezier(0.22,1,0.36,1)";

/** Piecewise-linear interpolation through [t, value] keyframes (clamped at both ends). */
export function interp(t: number, pts: [number, number][]) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i];
    if (t <= t1) {
      const [t0, v0] = pts[i - 1];
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0 || 1);
    }
  }
  return pts[pts.length - 1][1];
}

export const easeInOutSine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
