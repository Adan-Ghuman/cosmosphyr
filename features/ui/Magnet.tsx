"use client";

import { useRef, type ComponentPropsWithoutRef, type PointerEvent } from "react";

/** A button with its own gravity: it leans toward a nearby mouse pointer. */
export function Magnet({ className = "", children, ...props }: ComponentPropsWithoutRef<"button">) {
  const ref = useRef<HTMLButtonElement>(null);

  const move = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "mouse" || !ref.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${(event.clientX - box.left - box.width / 2) * 0.28}px`);
    ref.current.style.setProperty("--my", `${(event.clientY - box.top - box.height / 2) * 0.32}px`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--mx", "0px");
    ref.current?.style.setProperty("--my", "0px");
  };

  return (
    <span className="magnet" onPointerMove={move} onPointerLeave={leave}>
      <button ref={ref} type="button" className={`button ${className}`} {...props}>
        <span>{children}</span>
      </button>
    </span>
  );
}
