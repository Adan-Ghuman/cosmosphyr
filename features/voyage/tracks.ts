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
export const NAME_MERGE = [0.17, 0.42] as const;
export const SERVICE_STEPS = [0.08, 0.22, 0.36, 0.5, 0.64, 0.77] as const;
/* Where the glimpse of the work wall is at rest and the gallery can open. */
export const WORK_RANGE = [0.12, 0.54] as const;
/* The first step starts before its stage docks, so it scrolls in as Work leaves. */
export const PROCESS_STEPS = [-0.34, 0.19, 0.37, 0.55, 0.74] as const;

export function stepIndex(steps: readonly number[], p: number) {
  if (p < steps[0] || p >= steps[steps.length - 1]) return -1;
  let index = 0;
  for (let i = 1; i < steps.length - 1; i += 1) if (p >= steps[i]) index = i;
  return index;
}
