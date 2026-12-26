"use client";

import { useRef, useState, type CSSProperties } from "react";
import { processSteps, siteCopy } from "@/content";
import { goTo } from "@/features/voyage/journey";
import { PROCESS_STEPS, clamp, smooth, stepIndex } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";

export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [docked, setDocked] = useState(false);

  useStage(4, (p) => {
    setActive(stepIndex(PROCESS_STEPS, p));
    /* The orbit is drawn around the canvas planet, so it waits until both are at rest. */
    setDocked(p >= -0.005);
    /* The orbit advances one notch at each step and rests in between. */
    let turn = 0;
    for (let i = 1; i < processSteps.length; i += 1) {
      turn += smooth(PROCESS_STEPS[i] - 0.045, PROCESS_STEPS[i] + 0.035, p);
    }
    setVars(ref.current, {
      turn,
      fill: clamp((p - PROCESS_STEPS[0]) / (PROCESS_STEPS[4] - PROCESS_STEPS[0])),
    });
  });

  return (
    <section id="process" className="stage process" aria-label={siteCopy.process.heading}>
      <div ref={ref} className="stage-view process-view" data-live={active >= 0} data-docked={docked}>
        <h2 className="kicker">{siteCopy.process.heading}</h2>
        <ol className="orbit">
          {processSteps.map((step, i) => (
            <li key={step.id} style={{ "--i": i } as CSSProperties} data-active={i === active}>
              <button type="button" onClick={() => goTo("process", Math.max(0.03, PROCESS_STEPS[i] + 0.06))}>
                {step.label}
              </button>
            </li>
          ))}
        </ol>
        <div className="swap">
          {processSteps.map((step, i) => (
            <article
              key={step.id}
              className="swap-item"
              data-state={i === active ? "on" : i < active || active < 0 ? "before" : "after"}
            >
              <h3 className="display-title">
                <span className="step-number">{i + 1}</span>
                {step.label}
              </h3>
              <p className="lede">{step.description}</p>
              <p className="fine">{step.deliverable}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
