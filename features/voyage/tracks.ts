export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const smooth = (a: number, b: number, v: number) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** Rises over [a, b], holds, falls over [c, d]. */
export const band = (v: number, a: number, b: number, c: number, d: number) =>
  smooth(a, b, v) * (1 - smooth(c, d, v));

export type Track = readonly (readonly [time: number, value: number])[];

/** Reads a keyframed track with eased interpolation between keys. */
export function read(track: Track, t: number) {
  if (t <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i += 1) {
    if (t < track[i][0]) {
      return lerp(track[i - 1][1], track[i][1], smooth(track[i - 1][0], track[i][0], t));
    }
  }
  return track[track.length - 1][1];
}

/* Local beats shared by the canvas and the DOM. All are 0–1 within a stage. */
export const NAME_MERGE = [0.06, 0.4] as const;
export const SERVICE_STEPS = [0.09, 0.27, 0.44, 0.61, 0.76] as const;
export const WORK_RANGE = [0.11, 0.765] as const;
/* The first step starts before its stage docks, so it scrolls in as Work leaves. */
export const PROCESS_STEPS = [-0.14, 0.21, 0.4, 0.58, 0.77] as const;

export function stepIndex(steps: readonly number[], p: number) {
  if (p < steps[0] || p >= steps[steps.length - 1]) return -1;
  let index = 0;
  for (let i = 1; i < steps.length - 1; i += 1) if (p >= steps[i]) index = i;
  return index;
}

/** Heading in units of projects, settling briefly on each one. */
export function workHeading(p: number, count: number) {
  const raw = clamp((p - WORK_RANGE[0]) / (WORK_RANGE[1] - WORK_RANGE[0])) * (count - 1);
  const base = Math.floor(raw);
  return base + smooth(0.2, 0.8, raw - base);
}
