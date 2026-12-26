"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { siteCopy } from "@/content";
import { Magnet } from "@/features/ui/Magnet";
import { getEngine } from "@/features/voyage/VoyageCanvas";
import { goTo } from "@/features/voyage/journey";
import { smooth } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";

const { lines, intro, cta, hint, hintDone } = siteCopy.hero;

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const [gathered, setGathered] = useState(false);

  useStage(0, (p) => setVars(ref.current, { out: smooth(0.1, 0.42, p) }));

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    let timer = 0;
    const press = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target as Element).closest("a, button")) return;
      getEngine()?.pointer(event.clientX, event.clientY);
      getEngine()?.hold(true);
      timer = window.setTimeout(() => setGathered(true), 900);
    };
    const release = () => {
      window.clearTimeout(timer);
      getEngine()?.hold(false);
    };
    stage.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      release();
      stage.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, []);

  let word = 0;
  return (
    <section id="horizon" className="stage hero" aria-label="Introduction">
      <div ref={ref} className="stage-view hero-view">
        <h1 className="hero-title leaves">
          {lines.map((line) => (
            <span key={line} className="hero-line">
              {line.split(" ").map((text) => (
                <span key={text} className="hero-word" style={{ "--i": word++ } as CSSProperties}>
                  {text}{" "}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <div className="hero-side leaves">
          <p>{intro}</p>
          <Magnet onClick={() => goTo("contact")}>{cta}</Magnet>
        </div>
        <p className="hero-hint leaves" aria-hidden="true">
          <span className="hero-hint-ring" />
          {gathered ? hintDone : hint}
        </p>
      </div>
    </section>
  );
}
