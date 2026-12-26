"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projectTypeOptions, type Project } from "@/content";
import { goTo, pauseScroll } from "@/features/voyage/journey";

export type DialogOrigin = [x: number, y: number];

type ProjectDialogProps = { project: Project | null; origin: DialogOrigin; onClose: () => void };

/** Project details, opened through an iris that grows from where you pressed. */
export function ProjectDialog({ project, origin, onClose }: ProjectDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !project) return;
    dialog.showModal();
    window.dispatchEvent(new Event("cosmosphyr:dialog-open"));
    dialog.scrollTop = 0;
    pauseScroll(true);
    return () => {
      dialog.close();
      pauseScroll(false);
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="project"
      aria-labelledby="project-title"
      data-lenis-prevent
      style={{ "--ox": `${origin[0]}px`, "--oy": `${origin[1]}px` } as CSSProperties}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {project && <ProjectDetails key={project.id} project={project} onClose={onClose} />}
    </dialog>
  );
}

function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const views = [project.image, ...(project.gallery ?? [])].filter((src): src is string => Boolean(src));
  const [view, setView] = useState(0);

  const discuss = () => {
    onClose();
    const category = projectTypeOptions.find((option) => option === project.domain) ?? "Other";
    window.dispatchEvent(
      new CustomEvent("cosmosphyr:select-category", { detail: { category, projectTitle: project.title } }),
    );
    requestAnimationFrame(() => goTo("contact"));
  };

  return (
    <div className="project-body">
      <button type="button" className="project-close" onClick={onClose}>
        Close
      </button>
      <header className="project-head">
        <h2 id="project-title">{project.title}</h2>
        <p>
          {project.domain}
          {project.client ? `, for ${project.client}` : ""}
        </p>
      </header>

      <div className="project-media">
        <Image src={views[view]} alt={`${project.title}, view ${view + 1} of ${views.length}`} width={1440} height={810} sizes="(max-width: 900px) 100vw, 1100px" />
        {views.length > 1 && (
          <div className="project-thumbs">
            {views.map((src, i) => (
              <button key={src} type="button" aria-label={`Show view ${i + 1}`} aria-pressed={i === view} onClick={() => setView(i)}>
                <Image src={src} alt="" width={160} height={90} />
              </button>
            ))}
          </div>
        )}
      </div>

      {project.warningNotice && <p className="project-notice">{project.warningNotice}</p>}

      <div className="project-story">
        <section>
          <h3>The problem</h3>
          <p>{project.problem}</p>
        </section>
        <section>
          <h3>What we built</h3>
          <p>{project.solution}</p>
        </section>
        <section>
          <h3>How it turned out</h3>
          <p>{project.outcome}</p>
        </section>
      </div>

      {project.architectureHighlights && (
        <section className="project-inside">
          <h3>What&apos;s in it</h3>
          <ul>
            {project.architectureHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="fine">Made with {project.technology.join(", ")}.</p>
        </section>
      )}

      <footer className="project-actions">
        {project.demoUrl && !project.warningNotice && (
          <a className="button" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
            <span>See it live</span>
          </a>
        )}
        <button type="button" className="button button-line" onClick={discuss}>
          <span>Build something like this</span>
        </button>
      </footer>
    </div>
  );
}
