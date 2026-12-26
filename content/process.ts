import type { ProcessStep } from "./types";

export const processSteps: ProcessStep[] = [
  {
    id: "curiosity",
    label: "Curiosity",
    description:
      "At first it's all dust. We ask a lot of questions until we understand what's slowing you down and what a good result looks like.",
    deliverable: "You get the problem and the plan, on one page.",
  },
  {
    id: "exploration",
    label: "Exploration",
    description:
      "Then it takes shape. We design the whole thing before building any of it, because changing your mind is still cheap here.",
    deliverable: "You get a design to approve, question or send back.",
  },
  {
    id: "engineering",
    label: "Engineering",
    description:
      "Now it gets solid. We build it piece by piece and test as we go, so you see real progress and problems show up early.",
    deliverable: "You get working software to try along the way.",
  },
  {
    id: "impact",
    label: "Impact",
    description:
      "The lights come on. We launch, watch how people really use it, and fix what only shows up in real life.",
    deliverable: "You get a live product, and we're still around after launch.",
  },
];
