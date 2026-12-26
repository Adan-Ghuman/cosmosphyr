"use client";

import { useEffect, useRef } from "react";
import { siteCopy } from "@/content";
import { ContactSentence } from "@/features/contact/ContactSentence";
import { GravityWord } from "@/features/ui/GravityWord";
import { Words } from "@/features/ui/Words";
import { goTo } from "@/features/voyage/journey";
import { smooth } from "@/features/voyage/tracks";
import { setVars, useStage } from "@/features/voyage/useStage";

export function Landing() {
  const skyRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  useStage(5, (p) => setVars(skyRef.current, { in: smooth(-0.14, 0.015, p) }));

  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.dataset.seen = "true";
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* The page map steps aside for the big name at the very bottom. */
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      document.documentElement.dataset.footer = String(entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="contact" className="landing" aria-label="Contact">
      <div ref={skyRef} className="landing-sky">
        <Words as="h2" text={siteCopy.contact.heading} className="landing-title" />
      </div>
      <div ref={formRef} className="landing-ground">
        <p className="landing-note">{siteCopy.contact.note}</p>
        <ContactSentence />
      </div>
      <footer ref={footerRef} className="footer">
        <GravityWord text="cosmosphyr" />
        <div className="footer-row">
          <p>© {new Date().getFullYear()} Cosmosphyr</p>
          <button type="button" onClick={() => goTo("horizon")}>
            Back to the stars
          </button>
        </div>
      </footer>
    </section>
  );
}
