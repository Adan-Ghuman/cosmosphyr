"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects, siteCopy, type Project } from "@/content";
import { getEngine } from "@/features/voyage/VoyageCanvas";
import { goTo, nudge } from "@/features/voyage/journey";
import { WORK_RANGE, lerp, workHeading } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";
import { ProjectDialog, type DialogOrigin } from "./ProjectDialog";

/** Journey position at which project `i` faces the viewer. */
const facing = (i: number) =>
  Math.min(WORK_RANGE[1] - 0.004, lerp(WORK_RANGE[0], WORK_RANGE[1], i / (projects.length - 1)) + 0.004);

export function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [live, setLive] = useState(false);
  const [open, setOpen] = useState<{ project: Project; origin: DialogOrigin } | null>(null);

  useStage(3, (p) => {
    const heading = workHeading(p, projects.length);
    setActive(p < WORK_RANGE[0] - 0.02 ? -1 : Math.round(heading));
    setLive(p > 0.005 && p < 0.815);
    setVars(ref.current, { heading });
  });

  useEffect(() => {
    const view = ref.current;
    if (!view) return;
    let start: { x: number; y: number; last: number } | null = null;
    let dragged = false;

    const isControl = (event: Event) => (event.target as Element).closest("button, a");
    const down = (event: PointerEvent) => {
      if (isControl(event) || event.button !== 0) return;
      start = { x: event.clientX, y: event.clientY, last: event.clientX };
      dragged = false;
    };
    const move = (event: PointerEvent) => {
      const engine = getEngine();
      if (start) {
        if (Math.abs(event.clientX - start.x) > 8) dragged = true;
        if (dragged) nudge((start.last - event.clientX) * 1.7);
        start.last = event.clientX;
      }
      const hit = !isControl(event) && engine ? engine.pick(event.clientX, event.clientY) : -1;
      if (event.pointerType === "mouse") engine?.hover(hit);
      view.style.cursor = dragged && start ? "grabbing" : hit >= 0 ? "pointer" : "grab";
    };
    const up = (event: PointerEvent) => {
      if (!start) return;
      start = null;
      if (dragged) return;
      const hit = getEngine()?.pick(event.clientX, event.clientY) ?? -1;
      if (hit >= 0) setOpen({ project: projects[hit], origin: [event.clientX, event.clientY] });
    };
    const cancel = () => {
      start = null;
      getEngine()?.hover(-1);
    };
    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", cancel);
    view.addEventListener("pointerleave", cancel);
    return () => {
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", cancel);
      view.removeEventListener("pointerleave", cancel);
    };
  }, []);

  return (
    <section id="selected-work" className="stage work" aria-label="Selected work">
      <div ref={ref} className="stage-view work-view" data-live={live}>
        <div className="work-caption swap">
          <div className="swap-item work-intro" data-state={active >= 0 ? "before" : live ? "on" : "after"}>
            <div>
              <h2 className="work-title">{siteCopy.work.heading}</h2>
              <p>{siteCopy.work.note}</p>
            </div>
          </div>
          {projects.map((project, i) => (
            <article
              key={project.id}
              className="swap-item"
              data-state={live && i === active ? "on" : i < active ? "before" : "after"}
            >
              {project.image && (
                <Image className="work-still" src={project.image} alt="" width={1440} height={810} loading="lazy" />
              )}
              <div>
                <h3 className="work-title">{project.title}</h3>
                <p>{project.summary}</p>
              </div>
              <button
                type="button"
                className="button button-ink"
                aria-label={`${siteCopy.work.open}: ${project.title}`}
                onClick={(event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  setOpen({ project, origin: [box.left + box.width / 2, box.top + box.height / 2] });
                }}
              >
                <span>{siteCopy.work.open}</span>
              </button>
            </article>
          ))}
        </div>
        <nav className="compass" aria-label="Projects">
          {projects.map((project, i) => (
            <button
              key={project.id}
              type="button"
              aria-label={project.title}
              aria-current={i === active ? "true" : undefined}
              onClick={() => goTo("selected-work", facing(i))}
            />
          ))}
          <i className="compass-needle" aria-hidden="true" />
        </nav>
      </div>
      <ProjectDialog
        project={open?.project ?? null}
        origin={open?.origin ?? [0, 0]}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
