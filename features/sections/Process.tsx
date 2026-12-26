"use client";

import { useRef, useState } from "react";
import { processSteps, siteCopy } from "@/content";
import { goTo } from "@/features/voyage/journey";
import { PROCESS_STEPS, clamp, stepIndex } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";

export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useStage(4, (p) => {
    const next = stepIndex(PROCESS_STEPS, p);
    setActive(next);
    if (next >= 0) {
      /* The first step is already showing when the section arrives. */
      const start = Math.max(0, PROCESS_STEPS[next]);
      setVars(ref.current, { fill: clamp((p - start) / (PROCESS_STEPS[next + 1] - start)) });
    }
  });

  return (
    <section id="process" className="stage process" aria-label={siteCopy.process.heading}>
      <div ref={ref} className="stage-view process-view" data-live={active >= 0}>
        <h2 className="kicker">{siteCopy.process.heading}</h2>
        <div className="swap">
          {processSteps.map((step, i) => (
            <article
              key={step.id}
              className="swap-item"
              data-state={i === active ? "on" : i < active || active < 0 ? "before" : "after"}
            >
              <h3 className="display-title">{step.label}</h3>
              <p className="lede">{step.description}</p>
              <p className="lede process-result">{step.deliverable}</p>
            </article>
          ))}
        </div>
        <nav className="step-nav" aria-label="Steps">
          {processSteps.map((step, i) => (
            <button
              key={step.id}
              type="button"
              aria-current={i === active ? "step" : undefined}
              onClick={() => goTo("process", Math.max(0.03, PROCESS_STEPS[i] + 0.07))}
            >
              <span className="step-bar" />
              <span className="step-label">
                {i + 1}. {step.label}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
