export type ProjectStatus = "live" | "archived" | "nda";

export type ProjectDomain =
  | "Data & Analytics"
  | "AI & Intelligent Systems"
  | "Software Engineering"
  | "Enterprise Systems"
  | "Web & Mobile";

export type Project = {
  id: string;
  /** One line, shown on the wall of the sphere. */
  summary?: string;
  title: string;
  client?: string;
  domain: ProjectDomain;
  status: ProjectStatus;
  problem: string;
  solution: string;
  technology: string[];
  outcome: string;
  isNDA: boolean;
  demoUrl?: string;
  image?: string;
  metrics?: { label: string; value: string }[];
  architectureHighlights?: string[];
  archiveNotice?: string;
  confidentialityNotice?: string;
  warningNotice?: string;
  gallery?: string[];
};
export type Capability = {
  id: string;
  title: string;
  description: string;
  includes: string;
};

export type ProcessStep = {
  id: string;
  label: string;
  description: string;
  deliverable: string;
};

export type SiteCopy = {
  hero: { lines: string[]; intro: string; cta: string; hint: string; hintDone: string };
  name: { leftNote: string; rightNote: string; statement: string };
  beats: { gather: string; connect: string; enter: string; origin: string; yours: string };
  services: { heading: string };
  work: { heading: string; note: string; open: string };
  process: { heading: string };
  contact: { heading: string; note: string };
};

export type ProjectTypeOption =
  | "AI & Intelligent Systems"
  | "Software Engineering"
  | "Web & Mobile"
  | "Cloud & Automation"
  | "Data & Analytics"
  | "Other";

export const projectTypeOptions: ProjectTypeOption[] = [
  "AI & Intelligent Systems",
  "Software Engineering",
  "Web & Mobile",
  "Cloud & Automation",
  "Data & Analytics",
  "Other",
];
