"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/content";
import { createEngine, type VoyageEngine } from "./gl/engine";
import { onFrame, prefersReducedMotion, startJourney } from "./journey";

let engine: VoyageEngine | null = null;

/** The running scene, or null where WebGL is unavailable. */
export const getEngine = () => engine;

export function VoyageCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const root = document.documentElement;
    const stopJourney = startJourney();

    /* A fresh canvas per mount: a lost context cannot be revived. */
    const canvas = document.createElement("canvas");
    host.append(canvas);
    try {
      engine = createEngine({
        canvas,
        images: projects.map((project) => project.image ?? ""),
        reducedMotion: prefersReducedMotion(),
      });
      root.dataset.scene = prefersReducedMotion() ? "off" : "on";
    } catch (error) {
      console.warn("[voyage] Falling back to the static layout.", error);
      canvas.remove();
      root.dataset.scene = "off";
      return stopJourney;
    }

    const scene = engine;

    /* Reduced motion gets a single still of the galaxy behind a plain page. */
    if (prefersReducedMotion()) {
      const still = () => {
        scene.resize();
        scene.frame({ t: 0, progress: 0, time: 0, delta: 0 });
      };
      still();
      window.addEventListener("resize", still);
      return () => {
        window.removeEventListener("resize", still);
        stopJourney();
        scene.dispose();
        canvas.remove();
        engine = null;
        delete root.dataset.scene;
      };
    }

    const stopFrames = onFrame((frame) => {
      if (!document.hidden) scene.frame(frame);
    });
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || event.buttons > 0) scene.pointer(event.clientX, event.clientY);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", scene.resize);

    return () => {
      stopFrames();
      stopJourney();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", scene.resize);
      scene.dispose();
      canvas.remove();
      engine = null;
      delete root.dataset.scene;
    };
  }, []);

  return <div ref={hostRef} className="voyage-canvas" aria-hidden="true" />;
}
