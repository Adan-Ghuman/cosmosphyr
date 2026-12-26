import type { Capability } from "./types";

export const capabilities: Capability[] = [
  {
    id: "ai",
    title: "AI & Intelligent Systems",
    description:
      "Assistants that answer from your own documents and show where the answer came from. Models that help people decide, inside the tools they already use.",
    includes: "LLM agents, retrieval (RAG), applied machine learning",
  },
  {
    id: "software",
    title: "Software Engineering",
    description:
      "APIs and platforms made of clear, separate parts, so the next feature slots in instead of knocking something over.",
    includes: "Backend systems, APIs, architecture",
  },
  {
    id: "web-mobile",
    title: "Web & Mobile",
    description:
      "Products that load fast, read clearly and feel right under a thumb. One team designs and builds them for every screen.",
    includes: "Next.js, React, mobile apps, 3D on the web",
  },
  {
    id: "cloud",
    title: "Cloud & Automation",
    description:
      "Releases that ship themselves, servers that report their own problems, and a setup you can rebuild from scratch.",
    includes: "Infrastructure as code, CI/CD, monitoring",
  },
];
