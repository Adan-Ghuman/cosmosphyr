import type { ProcessStep } from "./types";

export const processSteps: ProcessStep[] = [
  {
    id: "curiosity",
    label: "Curiosity",
    description:
      "It starts as dust. We ask questions until we know what the real problem is, what it must connect to, and what can wait.",
    deliverable: "You get the problem and the scope, on one page.",
  },
  {
    id: "exploration",
    label: "Exploration",
    description:
      "Then a blueprint. We draw the whole system and argue with it on paper, where changing your mind is cheap.",
    deliverable: "You get a design document you can approve or reject.",
  },
  {
    id: "engineering",
    label: "Engineering",
    description:
      "Now the ground forms. We build against the approved design, with automated tests holding each piece in place.",
    deliverable: "You get working software to try as it grows.",
  },
  {
    id: "impact",
    label: "Impact",
    description:
      "Lights come on. We release it, watch how it behaves with real people, and fix what the real world finds.",
    deliverable: "You get a live product, and us still around.",
  },
];
