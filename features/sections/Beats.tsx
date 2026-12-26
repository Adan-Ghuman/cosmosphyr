"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { siteCopy } from "@/content";
import { Words } from "@/features/ui/Words";
import { onFrame } from "@/features/voyage/journey";
import { smooth } from "@/features/voyage/tracks";
import { setVars } from "@/features/voyage/useStage";

type Beat = {
  text: string;
  /** Journey time: words start, words finished, starts leaving, gone. */
  time: readonly [number, number, number, number];
  /** Vertical position on wide screens. */
  at: string;
  className?: string;
};

const { gather, connect, enter, origin, yours } = siteCopy.beats;

const BEATS: Beat[] = [
  /* The galaxy starts to fold in. */
  { text: gather, time: [0.24, 0.42, 0.84, 0.95], at: "58%" },
  /* The sphere loosens, crosses the screen and becomes a network. */
  { text: connect, time: [1.63, 1.93, 2.02, 2.07], at: "50%" },
  /* The sphere grows until you are through its skin. */
  { text: enter, time: [2.785, 2.835, 2.9, 2.995], at: "50%", className: "beat-enter" },
  /* The opening shows the dust that everything is made from. */
  { text: origin, time: [3.545, 3.645, 3.755, 3.84], at: "36%" },
  /* The finished planet drops away beneath you. */
  { text: yours, time: [4.755, 4.82, 4.885, 4.94], at: "30%" },
];

/** Short lines that carry the story while one section turns into the next. */
export function Beats() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = Array.from(ref.current?.children ?? []) as HTMLElement[];
    return onFrame(({ t }) => {
      items.forEach((item, i) => {
        const [start, full, leave, gone] = BEATS[i].time;
        const on = t > start && t < gone;
        if (item.dataset.on !== String(on)) item.dataset.on = String(on);
        if (on) setVars(item, { in: smooth(start, full, t), out: smooth(leave, gone, t) });
      });
    });
  }, []);

  return (
    <div ref={ref} aria-hidden="true">
      {BEATS.map(({ text, at, className = "" }) => (
        <div key={text} className={`beat ${className}`} style={{ "--at": at } as CSSProperties}>
          <Words text={text} />
        </div>
      ))}
    </div>
  );
}
