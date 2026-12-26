"use client";

import { useRef } from "react";
import { siteCopy } from "@/content";
import { Words } from "@/features/ui/Words";
import { NAME_MERGE, band, smooth } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";

const { leftNote, rightNote, statement } = siteCopy.name;

/** "cosmos" and "sphyr" travel in from opposite sides and lock on their shared s. */
export function Name() {
  const ref = useRef<HTMLDivElement>(null);

  useStage(1, (p) =>
    setVars(ref.current, {
      show: smooth(-0.12, 0.04, p),
      merge: smooth(NAME_MERGE[0], NAME_MERGE[1], p),
      note: band(p, -0.05, 0.04, 0.14, 0.2),
      lock: band(p, 0.38, 0.43, 0.44, 0.57),
      in: smooth(0.4, 0.54, p),
      out: smooth(0.6, 0.68, p),
    }),
  );

  return (
    <section id="cosmosphyr" className="stage name" aria-label="The name">
      <div ref={ref} className="stage-view name-view">
        <h2 className="sr-only">Cosmosphyr: cosmos and sphyr, joined at the s</h2>
        <div className="name-word leaves" aria-hidden="true">
          <span className="name-left">
            cosmo<b>s</b>
          </span>
          <span className="name-right">
            <b>s</b>phyr
          </span>
          <i className="name-flare" />
        </div>
        <p className="name-note name-note-left">{leftNote}</p>
        <p className="name-note name-note-right">{rightNote}</p>
        <Words text={statement} className="name-statement leaves" />
      </div>
    </section>
  );
}
