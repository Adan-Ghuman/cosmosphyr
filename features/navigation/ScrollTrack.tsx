"use client";

import { useEffect, useRef } from "react";
import { STAGES, onFrame, scrollToY, stageStarts } from "@/features/voyage/journey";

/**
 * The page's scrollbar for mouse users: a planet on a thin line, with a notch
 * where each section starts. Drag it, or click anywhere on the line. Touch
 * screens and the static layout keep the system scrollbar.
 */
export function ScrollTrack() {
  const trackRef = useRef<HTMLDivElement>(null);
  const planetRef = useRef<HTMLElement>(null);
  const tailRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const planet = planetRef.current;
    const tail = tailRef.current;
    if (!track || !planet || !tail) return;
    const notches = Array.from(track.querySelectorAll<HTMLElement>(".track-notch"));

    let length = 1;
    let shown = -1;
    let stretch = 0;
    let drawn = 0;
    let quiet = 0;
    let dragging = false;

    const measure = () => {
      length = track.clientHeight;
      shown = -1;
      stageStarts().forEach((at, i) => {
        if (notches[i]) notches[i].style.top = `${(at * 100).toFixed(2)}%`;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(document.body);

    const stopFrames = onFrame(({ progress, delta }) => {
      const moved = shown < 0 ? 0 : (progress - shown) * length;
      if (progress !== shown) {
        planet.style.transform = `translate3d(0, ${(progress * length).toFixed(1)}px, 0)`;
        shown = progress;
      }
      /* The planet leaves a tail while it moves. */
      stretch += (Math.max(-70, Math.min(70, moved * 9)) - stretch) * (1 - Math.exp(-delta * 10));
      if (Math.abs(stretch - drawn) > 0.2 || (drawn !== 0 && Math.abs(stretch) < 0.2)) {
        drawn = Math.abs(stretch) < 0.2 ? 0 : stretch;
        tail.style.transform = `scaleY(${(-drawn / 70).toFixed(3)})`;
      }
      quiet = moved === 0 ? quiet + delta : 0;
      const busy = String(quiet < 1.1);
      if (track.dataset.busy !== busy) track.dataset.busy = busy;
    });

    const seek = (event: PointerEvent, immediate: boolean) => {
      const box = track.getBoundingClientRect();
      const at = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
      scrollToY(at * (document.documentElement.scrollHeight - window.innerHeight), immediate);
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const onPlanet = Math.abs(event.clientY - planet.getBoundingClientRect().top) < 18;
      dragging = true;
      track.dataset.dragging = "true";
      track.setPointerCapture(event.pointerId);
      if (!onPlanet) seek(event, false);
    };
    const move = (event: PointerEvent) => {
      if (dragging) seek(event, true);
    };
    const up = () => {
      dragging = false;
      delete track.dataset.dragging;
    };
    track.addEventListener("pointerdown", down);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
    return () => {
      stopFrames();
      observer.disconnect();
      track.removeEventListener("pointerdown", down);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="track" aria-hidden="true">
      <div ref={trackRef} className="track-line">
        {STAGES.map(({ id }) => (
          <i key={id} className="track-notch" />
        ))}
        <b ref={planetRef} className="track-planet">
          <i ref={tailRef} />
        </b>
      </div>
    </div>
  );
}
