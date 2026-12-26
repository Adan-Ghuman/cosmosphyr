"use client";

import { useRef, useState } from "react";
import { capabilities, siteCopy } from "@/content";
import { goTo } from "@/features/voyage/journey";
import { SERVICE_STEPS, clamp, stepIndex } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";

export function Services() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useStage(2, (p) => {
    const next = stepIndex(SERVICE_STEPS, p);
    setActive(next);
    if (next >= 0) {
      const start = SERVICE_STEPS[next];
      setVars(ref.current, { fill: clamp((p - start) / (SERVICE_STEPS[next + 1] - start)) });
    }
  });

  return (
    <section id="capabilities" className="stage services" aria-label={siteCopy.services.heading}>
      <div ref={ref} className="stage-view services-view" data-live={active >= 0}>
        <h2 className="kicker">{siteCopy.services.heading}</h2>
        <div className="swap">
          {capabilities.map((item, i) => (
            <article
              key={item.id}
              className="swap-item"
              data-state={i === active ? "on" : i < active || active < 0 ? "before" : "after"}
            >
              <h3 className="display-title">{item.title}</h3>
              <p className="lede">{item.description}</p>
              <p className="fine">{item.includes}</p>
            </article>
          ))}
        </div>
        <nav className="step-nav" aria-label="Services">
          {capabilities.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-current={i === active ? "step" : undefined}
              onClick={() => goTo("capabilities", SERVICE_STEPS[i] + 0.06)}
            >
              <span className="step-bar" />
              <span className="step-label">{item.title}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
