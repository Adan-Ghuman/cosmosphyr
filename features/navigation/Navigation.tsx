"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { STAGES, goTo, onFrame, type StageId } from "@/features/voyage/journey";

const LINKS: { id: StageId; label: string }[] = [
  { id: "capabilities", label: "Services" },
  { id: "selected-work", label: "Work" },
  { id: "process", label: "Process" },
];

/** Lit part of a moon that waxes from new (0) to full (1). */
function moonPath(k: number) {
  const r = 15;
  const rx = Math.abs(Math.cos(Math.PI * k)) * r;
  return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${k < 0.5 ? 0 : 1} 0 ${-r}Z`;
}

export function Navigation() {
  const moonRef = useRef<SVGPathElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(
    () =>
      onFrame(({ t, progress }) => {
        moonRef.current?.setAttribute("d", moonPath(progress));
        setStage(Math.min(STAGES.length - 1, Math.floor(t + 0.06)));
        const inside = document.documentElement.dataset.scene !== "off" && t > 2.957 && t < 3.93;
        document.documentElement.dataset.landed = String(t > 5.2);
        const tone = inside ? "day" : "night";
        if (document.documentElement.dataset.tone !== tone) document.documentElement.dataset.tone = tone;
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", dismiss);
    window.addEventListener("pointerdown", dismiss);
    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  return (
    <>
      <header className="topbar">
        <button type="button" className="brand" aria-label="Cosmosphyr, back to the start" onClick={() => goTo("horizon")}>
          <Image src="/logo.png" alt="" width={44} height={44} priority />
          <span>cosmosphyr</span>
        </button>
        <nav aria-label="Main">
          {LINKS.map(({ id, label }) => (
            <button key={id} type="button" aria-current={STAGES[stage].id === id ? "true" : undefined} onClick={() => goTo(id)}>
              {label}
            </button>
          ))}
          <button type="button" className="topbar-contact" onClick={() => goTo("contact")}>
            Start a project
          </button>
        </nav>
      </header>

      <div ref={menuRef} className="moon" data-open={open}>
        <ul id="moon-menu" className="moon-menu" inert={!open}>
          {STAGES.map(({ id, label }, i) => (
            <li key={id}>
              <button
                type="button"
                aria-current={i === stage ? "true" : undefined}
                onClick={() => {
                  setOpen(false);
                  goTo(id);
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="moon-button"
          aria-expanded={open}
          aria-controls="moon-menu"
          aria-label={`You are at ${STAGES[stage].label}. Open the map of this page`}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{STAGES[stage].label}</span>
          <svg viewBox="-17 -17 34 34" aria-hidden="true">
            <circle r="15" />
            <path ref={moonRef} d={moonPath(0)} />
          </svg>
        </button>
      </div>
    </>
  );
}
