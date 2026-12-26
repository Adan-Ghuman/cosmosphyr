import type { Capability } from "./types";

export const capabilities: Capability[] = [
  {
    id: "ai",
    title: "AI & Automation",
    description:
      "Every business has work that eats the day: sorting enquiries, copying data, writing the same report again. We hand it to AI and automation, so your team can get on with the rest.",
    includes: "AI agents, workflow automation, chatbots, document processing",
  },
  {
    id: "data",
    title: "Data & Analytics",
    description:
      "You already have the numbers. They're just spread over ten spreadsheets. We bring them together and turn them into dashboards that answer the questions you actually ask.",
    includes: "Power BI dashboards, data cleaning, SQL, reporting",
  },
  {
    id: "software",
    title: "Custom Software",
    description:
      "When off-the-shelf tools don't fit the way you work, we build one that does. It can replace the spreadsheet everyone is afraid to touch, or connect systems that have never spoken to each other.",
    includes: "Internal tools, admin panels, customer portals, APIs",
  },
  {
    id: "web-mobile",
    title: "Web & Mobile",
    description:
      "Websites, online stores and apps that load fast and make sense the first time someone opens them. We design and build them together, so what you approve is what your customers get.",
    includes: "Websites, e-commerce, mobile apps, 3D and AR",
  },
  {
    id: "cloud",
    title: "Cloud & DevOps",
    description:
      "Launching is one day. Staying online is every day after it. We set up the hosting, backups, monitoring and updates that keep your product running.",
    includes: "Cloud setup, automated releases, monitoring, backups",
  },
];
