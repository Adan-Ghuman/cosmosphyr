"use client";

import { useEffect, useRef } from "react";

const HINTS = [
  { field: "name", text: "Your name goes here", side: "above" },
  { field: "email", text: "Your own email goes here, so we can reply", side: "below" },
] as const;

/** Start, then how long each hint stays, in milliseconds. */
const WAIT = 700;
const STAY = 2300;
const GAP = 250;

/* Once per visit is enough. */
let introduced = false;

/**
 * Small notes that make it clear the blanks are for the visitor's own details.
 * They show one after the other when the letter comes into view, and again
 * when someone points at or enters a blank that is still empty.
 */
export function BlankHints() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const letter = layer?.parentElement;
    if (!layer || !letter) return;
    const tips = Array.from(layer.children) as HTMLElement[];
    const fields = HINTS.map(({ field }) => letter.querySelector<HTMLInputElement>(`[name="${field}"]`));
    const timers: number[] = [];

    const show = (index: number) => {
      tips.forEach((tip, i) => {
        const input = fields[i];
        const on = i === index && input !== null && input.value === "";
        if (on) {
          const left = Math.min(input.offsetLeft, letter.clientWidth - tip.offsetWidth);
          const top = HINTS[i].side === "above" ? input.offsetTop - tip.offsetHeight - 4 : input.offsetTop + input.offsetHeight + 7;
          tip.style.left = `${Math.max(0, left)}px`;
          tip.style.top = `${top}px`;
        }
        tip.dataset.shown = String(on);
      });
    };
    const stop = () => {
      introduced = true;
      timers.splice(0).forEach((timer) => window.clearTimeout(timer));
    };
    const introduce = () => {
      HINTS.forEach((_, i) => {
        const start = WAIT + i * (STAY + GAP);
        timers.push(window.setTimeout(() => show(i), start), window.setTimeout(() => show(-1), start + STAY));
      });
      timers.push(window.setTimeout(() => (introduced = true), WAIT + 2 * STAY + GAP));
    };

    /* The last blank being on screen means the whole letter can be read. */
    const last = fields[fields.length - 1];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (introduced) return;
        if (entry.isIntersecting && timers.length === 0) introduce();
        else if (!entry.isIntersecting) {
          timers.splice(0).forEach((timer) => window.clearTimeout(timer));
          show(-1);
        }
      },
      { threshold: 1 },
    );
    if (last && !introduced) observer.observe(last);

    const indexOf = (target: EventTarget | null) => fields.findIndex((input) => input !== null && input === target);
    const onEnter = (event: Event) => {
      const isTouch = event instanceof PointerEvent && event.pointerType !== "mouse";
      const index = indexOf(event.target);
      if (isTouch || (index < 0 && event.type === "pointerover")) return;
      stop();
      show(index);
    };
    const onLeave = (event: Event) => {
      if (indexOf(event.target) >= 0) show(indexOf(document.activeElement));
    };
    const onInput = () => {
      stop();
      show(indexOf(document.activeElement));
    };
    letter.addEventListener("focusin", onEnter);
    letter.addEventListener("pointerover", onEnter);
    letter.addEventListener("pointerout", onLeave);
    letter.addEventListener("focusout", onLeave);
    letter.addEventListener("input", onInput);
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      letter.removeEventListener("focusin", onEnter);
      letter.removeEventListener("pointerover", onEnter);
      letter.removeEventListener("pointerout", onLeave);
      letter.removeEventListener("focusout", onLeave);
      letter.removeEventListener("input", onInput);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true">
      {HINTS.map(({ field, text, side }) => (
        <span key={field} className="blank-hint" data-side={side}>
          {text}
        </span>
      ))}
    </div>
  );
}
