"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects, siteCopy, type Project } from "@/content";
import { getEngine } from "@/features/voyage/VoyageCanvas";
import { goTo, onFrame, pauseScroll } from "@/features/voyage/journey";
import { WORK_RANGE, clamp, lerp, smooth } from "@/features/voyage/tracks";
import { setVars } from "@/features/voyage/useStage";
import { ProjectDialog, type DialogOrigin } from "./ProjectDialog";

const STAGE = 3;
const LAST = projects.length - 1;
const bound = (i: number) => clamp(i, 0, LAST);

/**
 * Scrolling through only gives a glimpse of the wall. The gallery opens in the
 * same room, holds the page still, and turns the wall one project at a time.
 */
export function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  /* `aim` is where the gallery should face, `shown` is where the wall is now. */
  const wall = useRef({ gallery: false, aim: 0, shown: 0, p: 0 });
  const [live, setLive] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<{ project: Project; origin: DialogOrigin } | null>(null);

  const face = useCallback((i: number) => {
    wall.current.aim = bound(i);
    setActive(bound(i));
  }, []);

  const enter = useCallback(
    (i: number) => {
      face(i);
      setGallery(true);
    },
    [face],
  );

  const leave = useCallback(() => setGallery(false), []);

  useEffect(
    () =>
      onFrame(({ t, delta }) => {
        const w = wall.current;
        const p = t - STAGE;
        w.p = p;
        if (p < -0.3 || p > 1) return;
        setLive(p > 0.03 && p < WORK_RANGE[1]);
        const goal = w.gallery ? w.aim : 2 * smooth(WORK_RANGE[0], WORK_RANGE[1] + 0.1, p);
        w.shown = lerp(w.shown, goal, 1 - Math.exp(-delta * 7));
        getEngine()?.aim(w.shown);
        setVars(ref.current, { heading: w.shown });
      }),
    [],
  );

  /* Hold the page while the gallery is open, and keep the keyboard inside it. */
  useEffect(() => {
    wall.current.gallery = gallery;
    if (!gallery) return;
    const root = document.documentElement;
    const others = Array.from(document.querySelectorAll<HTMLElement>("main > section:not(#selected-work)"));
    const opener = openRef.current;
    const { p } = wall.current;
    if (p < WORK_RANGE[0] + 0.01 || p > WORK_RANGE[1] - 0.06) goTo("selected-work", 0.2);
    pauseScroll(true);
    root.dataset.gallery = "true";
    others.forEach((el) => (el.inert = true));
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const w = wall.current;
      if (event.key === "Escape") leave();
      else if (event.key === "ArrowRight") face(Math.round(w.aim) + 1);
      else if (event.key === "ArrowLeft") face(Math.round(w.aim) - 1);
      else if (event.key === "Home") face(0);
      else if (event.key === "End") face(LAST);
    };
    /* One turn per swipe of the wheel, however long its momentum lasts. */
    let travel = 0;
    let quietUntil = 0;
    const onWheel = (event: WheelEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (event.timeStamp < quietUntil) return;
      travel += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(travel) < 40) return;
      face(Math.round(wall.current.aim) + Math.sign(travel));
      travel = 0;
      quietUntil = event.timeStamp + 550;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("cosmosphyr:select-category", leave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("cosmosphyr:select-category", leave);
      others.forEach((el) => (el.inert = false));
      delete root.dataset.gallery;
      pauseScroll(false);
      opener?.focus({ preventScroll: true });
    };
  }, [gallery, face, leave]);

  useEffect(() => {
    const view = ref.current;
    if (!view) return;
    let start: { x: number; y: number; from: number } | null = null;
    let dragged = false;

    const isControl = (event: Event) => (event.target as Element).closest("button, a");
    /** Drag distance in projects. */
    const turned = (x: number) => (start ? (start.x - x) / Math.max(260, window.innerWidth * 0.5) : 0);
    const down = (event: PointerEvent) => {
      if (isControl(event) || event.button !== 0) return;
      start = { x: event.clientX, y: event.clientY, from: Math.round(wall.current.aim) };
      dragged = false;
    };
    const move = (event: PointerEvent) => {
      const w = wall.current;
      if (start) {
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) dragged = true;
        if (dragged && w.gallery) w.aim = clamp(start.from + turned(event.clientX), -0.3, LAST + 0.3);
      }
      const hit = isControl(event) ? -1 : (getEngine()?.pick(event.clientX, event.clientY) ?? -1);
      if (event.pointerType === "mouse") getEngine()?.hover(hit);
      const facing = hit >= 0 && (!w.gallery || hit === Math.round(w.aim));
      view.dataset.cursor = dragged && start && w.gallery ? "dragging" : facing ? "open" : w.gallery ? "drag" : "";
    };
    const up = (event: PointerEvent) => {
      if (!start) return;
      const w = wall.current;
      const { from } = start;
      const distance = turned(event.clientX);
      start = null;
      if (dragged) {
        if (w.gallery) face(Math.abs(distance) < 0.08 ? from : from + Math.sign(distance) * Math.max(1, Math.round(Math.abs(distance))));
        return;
      }
      const hit = getEngine()?.pick(event.clientX, event.clientY) ?? -1;
      if (hit < 0) return;
      if (!w.gallery) {
        if (w.p > 0.03 && w.p < WORK_RANGE[1]) enter(hit);
      } else if (hit === from) setOpen({ project: projects[hit], origin: [event.clientX, event.clientY] });
      else face(hit);
    };
    const cancel = () => {
      if (start && dragged && wall.current.gallery) face(start.from);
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
  }, [enter, face]);

  return (
    <section id="selected-work" className="stage work" aria-label="Selected work">
      <div ref={ref} className="stage-view work-view" data-live={live} data-gallery={gallery}>
        <button ref={closeRef} type="button" className="gallery-close" onClick={leave}>
          {siteCopy.work.close}
        </button>
        <div className="work-caption swap">
          <div className="swap-item work-intro" data-state={gallery ? "before" : live ? "on" : "after"}>
            <div>
              <h2 className="work-title">{siteCopy.work.heading}</h2>
              <p>{siteCopy.work.note}</p>
            </div>
            <button
              ref={openRef}
              type="button"
              className="button"
              onClick={() => enter(Math.round(wall.current.shown))}
            >
              <span>{siteCopy.work.all}</span>
            </button>
          </div>
          {projects.map((project, i) => (
            <article
              key={project.id}
              className="swap-item"
              data-state={gallery && i === active ? "on" : gallery && i < active ? "before" : "after"}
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
                className="button"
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
              onClick={() => face(i)}
            />
          ))}
          <i className="compass-needle" aria-hidden="true" />
        </nav>
        <div className="gallery-turn">
          <p aria-live="polite">
            {active + 1} of {projects.length}
          </p>
          <button type="button" aria-label="Previous project" disabled={active === 0} onClick={() => face(active - 1)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M12.5 4 6.5 10l6 6" />
            </svg>
          </button>
          <button type="button" aria-label="Next project" disabled={active === LAST} onClick={() => face(active + 1)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m7.5 4 6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      <ProjectDialog
        project={open?.project ?? null}
        origin={open?.origin ?? [0, 0]}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
