export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 → 1 progress of `t` through the window [a, b], clamped. */
export const progress = (t: number, a: number, b: number) =>
  clamp01((t - a) / (b - a));

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Smoothstep: eases in and out. */
export const ease = (x: number) => x * x * (3 - 2 * x);
export const easeIn = (x: number) => x * x;
export const easeOut = (x: number) => 1 - (1 - x) * (1 - x);

/** Overshoots slightly past 1 before settling (for "pop in" effects). */
export const backOut = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** Parabolic hop: 0 → h → 0 over [start, start + dur]. */
export const hop = (t: number, start: number, dur: number, h: number) => {
  const q = (t - start) / dur;
  return q > 0 && q < 1 ? h * 4 * q * (1 - q) : 0;
};
