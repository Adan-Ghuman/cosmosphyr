"use client";

import { useEffect, useRef } from "react";

/**
 * Letters widen and gain weight near the pointer, in the spirit of React Bits'
 * VariableProximity but driven by the width axis of Mona Sans.
 */
export function GravityWord({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(host.children) as HTMLElement[];
    const values = letters.map(() => 0);
    let pointer: [number, number] | null = null;
    let raf = 0;
    let visible = false;

    const loop = () => {
      const boxes = letters.map((letter) => letter.getBoundingClientRect());
      let moving = false;
      letters.forEach((letter, i) => {
        let goal = 0;
        if (pointer) {
          const box = boxes[i];
          const distance = Math.hypot(pointer[0] - box.left - box.width / 2, (pointer[1] - box.top - box.height / 2) * 0.8);
          goal = Math.max(0, 1 - distance / (window.innerWidth * 0.22));
        }
        const next = values[i] + (goal - values[i]) * 0.14;
        if (Math.abs(next - values[i]) > 0.0005) moving = true;
        values[i] = next;
        letter.style.fontStretch = `${75 + next * 50}%`;
        letter.style.fontWeight = `${Math.round(300 + next * 500)}`;
      });
      raf = visible && moving ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };
    const onMove = (event: PointerEvent) => {
      pointer = [event.clientX, event.clientY];
      wake();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(host);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <span ref={ref} className="gravity-word" aria-hidden="true">
      {Array.from(text).map((letter, i) => (
        <span key={i}>{letter}</span>
      ))}
    </span>
  );
}
