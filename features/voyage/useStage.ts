"use client";

import { useEffect, useRef } from "react";
import { onFrame, type JourneyFrame } from "./journey";

/**
 * Runs `apply` with this stage's local progress. Values below 0 and above 1
 * mean the journey is before or past the stage. Skips frames far from it.
 */
export function useStage(index: number, apply: (p: number, frame: JourneyFrame) => void) {
  const latest = useRef(apply);
  useEffect(() => {
    latest.current = apply;
  });
  useEffect(() => {
    let previous = Number.NaN;
    return onFrame((frame) => {
      const p = Math.min(1.2, Math.max(-0.5, frame.t - index));
      if (p === previous) return;
      previous = p;
      latest.current(p, frame);
    });
  }, [index]);
}

export function setVars(el: HTMLElement | null, vars: Record<string, number>) {
  if (!el) return;
  for (const key in vars) el.style.setProperty(`--${key}`, vars[key].toFixed(4));
}
