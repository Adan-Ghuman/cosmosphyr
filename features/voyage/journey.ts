import Lenis from "lenis";

/**
 * The page is one continuous journey. Every section owns one unit of journey
 * time: 0–1 is the hero, 1–2 the name, and so on. The canvas and the DOM both
 * read the same value, so they can never drift apart.
 */
export const STAGES = [
  { id: "horizon", label: "Cosmos", landAt: 0 },
  { id: "cosmosphyr", label: "The name", landAt: 0.38 },
  { id: "capabilities", label: "Services", landAt: 0.14 },
  { id: "selected-work", label: "Work", landAt: 0.16 },
  { id: "process", label: "Process", landAt: 0.03 },
  { id: "contact", label: "Contact", landAt: 0 },
] as const;

export type StageId = (typeof STAGES)[number]["id"];

export type JourneyFrame = {
  /** Journey time, 0 to STAGES.length. */
  t: number;
  /** Fraction of the whole page scrolled, 0 to 1. */
  progress: number;
  time: number;
  delta: number;
};

type Listener = (frame: JourneyFrame) => void;

const listeners = new Set<Listener>();
const frame: JourneyFrame = { t: 0, progress: 0, time: 0, delta: 0 };

let lenis: Lenis | null = null;
let bounds: { top: number; height: number }[] = [];
let raf = 0;
let last = 0;

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function measure() {
  bounds = STAGES.map(({ id }) => {
    const el = document.getElementById(id);
    if (!el) return { top: 0, height: 1 };
    const rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: Math.max(1, rect.height) };
  });
}

function update(y: number) {
  let t = 0;
  for (let i = 0; i < bounds.length; i += 1) {
    const local = (y - bounds[i].top) / bounds[i].height;
    if (local >= 0) t = i + Math.min(local, 1);
  }
  frame.t = t;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  frame.progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
}

function tick(now: number) {
  raf = requestAnimationFrame(tick);
  frame.delta = Math.min(0.05, (now - last) / 1000);
  last = now;
  frame.time += frame.delta;
  lenis?.raf(now);
  update(window.scrollY);
  listeners.forEach((listener) => listener(frame));
}

export function startJourney() {
  if (!prefersReducedMotion()) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
  }
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  window.addEventListener("resize", measure);
  last = performance.now();
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    window.removeEventListener("resize", measure);
    lenis?.destroy();
    lenis = null;
  };
}

/** Where each stage begins, as a fraction of the whole scroll. */
export function stageStarts() {
  measure();
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return bounds.map(({ top }) => Math.min(1, top / max));
}

export function onFrame(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function scrollToY(y: number, immediate = false) {
  if (lenis) {
    const distance = Math.abs(y - window.scrollY) / window.innerHeight;
    lenis.scrollTo(y, {
      immediate,
      force: true,
      duration: Math.min(2.6, 0.7 + distance * 0.14),
      easing: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
    });
  } else {
    window.scrollTo(0, y);
  }
}

/** Scroll to a point inside a stage. `local` is 0–1 within that stage. */
export function goTo(id: StageId, local?: number) {
  const index = STAGES.findIndex((stage) => stage.id === id);
  const box = bounds[index];
  if (!box) return;
  scrollToY(box.top + box.height * (local ?? STAGES[index].landAt));
}

let pauses = 0;

/** Lock or unlock the page. Locks stack, so a dialog can open on top of the gallery. */
export function pauseScroll(paused: boolean) {
  pauses = Math.max(0, pauses + (paused ? 1 : -1));
  if (pauses > 0) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = pauses > 0 ? "hidden" : "";
}
