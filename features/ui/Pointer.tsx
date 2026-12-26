"use client";

import { useEffect, useRef } from "react";
import { onFrame, prefersReducedMotion } from "@/features/voyage/journey";

const SPARKS = 7;
const BURSTS = 3;
const CLICKABLE = "a, button, select, label, summary, [role='button']";

/**
 * A small orbit that trails the pointer, and a burst of dust on every click.
 * The arrow and hands themselves are CSS cursor images, drawn by the system,
 * so pointing never lags however busy the page is.
 */
export function Pointer() {
  const layerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const orbit = orbitRef.current;
    if (!layer || !orbit || prefersReducedMotion()) return;

    let x = 0;
    let y = 0;
    let atX = 0;
    let atY = 0;
    let seen = false;
    let resting = true;

    const setMode = (mode: string) => {
      if (orbit.dataset.mode !== mode) orbit.dataset.mode = mode;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      resting = false;
      if (!seen) {
        seen = true;
        atX = x;
        atY = y;
      }
      onOver(event);
    };
    /* Also fires when scrolling brings something new under a still pointer. */
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !seen) return;
      const target = event.target instanceof Element ? event.target : null;
      const wall = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      if (target?.closest("input, textarea")) setMode("text");
      else if (target?.closest(CLICKABLE)) setMode("link");
      else setMode(wall || "idle");
    };
    const onLeave = () => {
      seen = false;
      setMode("away");
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") orbit.dataset.down = "true";
    };
    const onUp = () => delete orbit.dataset.down;

    const stopFrames = onFrame(({ delta }) => {
      if (resting) return;
      const k = 1 - Math.exp(-delta * 16);
      atX += (x - atX) * k;
      atY += (y - atY) * k;
      if (Math.abs(x - atX) + Math.abs(y - atY) < 0.1) resting = true;
      orbit.style.transform = `translate3d(${atX.toFixed(1)}px, ${atY.toFixed(1)}px, 0)`;
    });

    /* Bursts are reused, and run on the compositor. */
    const bursts = Array.from(layer.querySelectorAll<HTMLElement>(".burst"));
    let turn = 0;
    const onClick = (event: MouseEvent) => {
      /* Keyboard clicks have no position. */
      if (event.detail === 0) return;
      const burst = bursts[turn];
      turn = (turn + 1) % BURSTS;
      burst.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      const [ring, ...sparks] = Array.from(burst.children);
      ring.animate(
        [
          { transform: "scale(0.15)", opacity: 1, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
          { transform: "scale(0.85)", opacity: 0.85, offset: 0.45, easing: "ease-out" },
          { transform: "scale(1)", opacity: 0 },
        ],
        { duration: 600 },
      );
      const start = Math.random() * 360;
      sparks.forEach((spark, i) => {
        const turnTo = `rotate(${start + (i / SPARKS) * 360 + Math.random() * 24}deg)`;
        const reach = 34 + Math.random() * 20;
        spark.animate(
          [
            { transform: `${turnTo} translateX(7px) scale(1)`, opacity: 1 },
            { transform: `${turnTo} translateX(${reach}px) scale(0.9)`, opacity: 1, offset: 0.5 },
            { transform: `${turnTo} translateX(${reach + 6}px) scale(0)`, opacity: 0 },
          ],
          { duration: 540 + Math.random() * 220, easing: "ease-out" },
        );
      });
    };

    /* An open dialog sits above everything else on the page, so rejoin on top of it. */
    const onRaise = () => {
      if (!layer.showPopover) return;
      if (layer.matches(":popover-open")) layer.hidePopover();
      layer.showPopover();
    };
    onRaise();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("click", onClick, { passive: true, capture: true });
    window.addEventListener("cosmosphyr:dialog-open", onRaise);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      stopFrames();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("cosmosphyr:dialog-open", onRaise);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={layerRef} className="pointer-layer" popover="manual" aria-hidden="true">
      <div ref={orbitRef} className="orbit" data-mode="away">
        <span className="orbit-ring">
          <i />
        </span>
        <span className="orbit-label" />
      </div>
      {Array.from({ length: BURSTS }, (_, i) => (
        <div key={i} className="burst">
          <span className="burst-ring" />
          {Array.from({ length: SPARKS }, (_, j) => (
            <span key={j} className="burst-spark" />
          ))}
        </div>
      ))}
    </div>
  );
}
